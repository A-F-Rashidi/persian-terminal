import { NativeSession } from './native-session';
import * as vscode from 'vscode';
import { randomBytes } from 'node:crypto';
import { basename, dirname, join } from 'node:path';
import { homedir } from 'node:os';
import { stat } from 'node:fs/promises';
import { resolveShell, ShellSpec } from './runner';
import { ShellSession, invocation, shellQuote } from './session';
import { discoverShells, probeShell } from './shells';
import { Transcript } from './transcript';

export function activate(context: vscode.ExtensionContext): void {
  const provider = new PersianTerminalProvider(context.extensionUri, String(context.extension?.packageJSON?.version ?? ''));
  context.subscriptions.push(provider,
    vscode.window.registerWebviewViewProvider('persianTerminal.output', provider, { webviewOptions: { retainContextWhenHidden: true } }),
    vscode.commands.registerCommand('persianTerminal.open', async () => {
      await vscode.commands.executeCommand('workbench.view.extension.persianTerminal');
      await vscode.commands.executeCommand('persianTerminal.output.focus');
    }),
    vscode.commands.registerCommand('persianTerminal.runFile', async (uri?: vscode.Uri) => {
      try { await provider.runPythonFile(uri, true); }
      catch (error) { await vscode.window.showErrorMessage(String(error)); }
    }),
    vscode.commands.registerCommand('persianTerminal.runPythonFile', async (uri?: vscode.Uri) => {
      try { await provider.runPythonFile(uri); }
      catch (error) { await vscode.window.showErrorMessage(String(error)); }
    })
  );
}

interface Tab {
  key: number; name: string; cwd: string; shell: ShellSpec; session: ShellSession | NativeSession;
  log: Transcript; id: number; started: number; preparing: boolean; checked: boolean; generation: number; fileName?: string; fileKey?: string; filePath?: string; runRequest?: number; pendingRun?: number;
}
class PersianTerminalProvider implements vscode.WebviewViewProvider, vscode.Disposable {
  private view?: vscode.WebviewView;
  private readonly tabs = new Map<number, Tab>();
  private activeKey = 0;
  private nextKey = 0;
  private preferredShell?: ShellSpec;
  private readonly subscriptions: vscode.Disposable[] = [];
  private viewSubscriptions: vscode.Disposable[] = [];
  private lastSent = -1;
  private flushTimer?: NodeJS.Timeout;
  private disposed = false;
  private get active(): Tab { return this.tabs.get(this.activeKey)!; }
  constructor(private readonly extensionUri: vscode.Uri, private readonly version: string) {
    this.createTab();
    this.subscriptions.push(vscode.workspace.onDidChangeConfiguration(event => {
      if (event.affectsConfiguration('persianTerminal')) this.sendState();
    }));
  }
  private createTab(): Tab {
    if (this.tabs.size >= 8) throw new Error('هشت تب باز داری؛ برای تب تازه، یکی را ببند.');
    const config = vscode.workspace.getConfiguration('persianTerminal');
    const key = ++this.nextKey;
    const tab = { key, name: `ترمینال ${key}`, cwd: this.active?.cwd || vscode.workspace.workspaceFolders?.[0]?.uri.fsPath || homedir(),
      shell: this.active?.shell || this.preferredShell || resolveShell(config.get('shell', 'auto'), config.get('shellPath', '')),
      log: new Transcript(), id: 0, started: 0, preparing: false, checked: false, generation: 0 } as Tab;
    this.attach(tab); this.tabs.set(key, tab); this.activeKey = key; this.lastSent = -1;
    return tab;
  }
  private attach(tab: Tab): void {
    const Session = vscode.workspace.getConfiguration('persianTerminal').get<string>('sessionBackend', 'native') === 'legacy' ? ShellSession : NativeSession;
    tab.session = new Session(tab.shell, tab.cwd, event => {
      if (this.disposed || !this.tabs.has(tab.key)) return;
      if (event.type === 'cwd') tab.cwd = event.cwd;
      else if (event.type === 'closed') {
        if (tab.key === this.activeKey) this.post({ type: 'notice', text: 'این نشست بسته شد. با اجرای بعدی از نو شروع می‌کنی؛ متغیرهای قبلی حفظ نمی‌شوند.' });
      } else if (event.type === 'data') {
        for (let offset = 0; offset < event.data.length;) {
          let end = Math.min(offset + 16384, event.data.length);
          const code = event.data.charCodeAt(end - 1);
          if (code >= 0xd800 && code <= 0xdbff && end < event.data.length) end--;
          tab.log.append({ ...event, id: tab.id, data: event.data.slice(offset, end) }); offset = end;
        }
      } else if (event.type === 'error') tab.log.append({ ...event, id: tab.id });
      else tab.log.append({ ...event, id: tab.id, duration: Date.now() - tab.started });
      this.scheduleFlush();
    });
  }
  private readonly pendingShells = new WeakMap<ShellSpec, Promise<ShellSpec | undefined>>();
  private prepareShell(tab: Tab): Promise<ShellSpec | undefined> {
    const shell = tab.shell;
    const pending = this.pendingShells.get(shell);
    if (pending) return pending;
    const task = (async () => {
      if (tab.session instanceof NativeSession && (shell.kind === 'powershell' || shell.kind === 'sh')) {
        // Avoid starting Windows PowerShell when PowerShell 7 is ready.
        if (shell.kind === 'powershell' && process.platform === 'win32') {
          const pwsh = await probeShell({ kind: 'pwsh', executable: 'pwsh' });
          if (pwsh) return pwsh;
        }
        const choices = await discoverShells(shell);
        return choices.find(s => s.kind === 'pwsh') ||
          choices.find(s => s.kind === 'bash' || s.kind === 'zsh') ||
          await probeShell(shell);
      }
      return probeShell(shell);
    })();
    this.pendingShells.set(shell, task);
    const clear = () => this.pendingShells.delete(shell);
    void task.then(spec => { if (spec) setTimeout(clear, 5000).unref(); else clear(); }, clear);
    return task;
  }
  private async ensureAvailable(tab: Tab): Promise<void> {
    if (tab.checked) return;
    const initial = tab.shell, generation = tab.generation;
    const valid = () => !this.disposed && this.tabs.get(tab.key) === tab && tab.generation === generation && initial === tab.shell && !tab.checked;
    const verified = await this.prepareShell(tab);
    if (!valid()) return;
    if (verified && verified.kind !== initial.kind)
      this.post({ type: 'notice', text: 'برای ترمینال واقعی، ' + verified.kind + ' انتخاب شد.' });
    let spec = verified;
    if (!spec) {
      const available = await discoverShells();
      if (!valid()) return;
      spec = available.find(s => s.kind === (process.platform === 'win32' ? 'powershell' : 'bash')) || available[0];
      if (!spec) throw new Error('شل قابل اجرا پیدا نشد؛ مسیر شل را در تنظیمات بررسی کن.');
      const original = process.platform === 'win32' ? tab.shell.executable.toLowerCase() : tab.shell.executable;
      const replacement = process.platform === 'win32' ? spec.executable.toLowerCase() : spec.executable;
      if (tab.shell.kind !== spec.kind || original !== replacement) {
        this.post({ type: 'notice', text: `بررسی اولیه «${tab.shell.kind}» موفق نبود؛ برای این تب «${spec.kind}» انتخاب شد.` });
      }
    }
    if (!valid()) return;
    this.preferredShell = spec;
    tab.session.dispose(); tab.shell = spec; this.attach(tab); tab.checked = true;
  }
  resolveWebviewView(view: vscode.WebviewView): void {
    this.viewSubscriptions.forEach(item => item.dispose()); this.viewSubscriptions = []; this.view = view;
    const media = vscode.Uri.joinPath(this.extensionUri, 'media');
    view.webview.options = { enableScripts: true, localResourceRoots: [media] };
    view.webview.html = this.html(view.webview);
    this.viewSubscriptions.push(view.webview.onDidReceiveMessage((message: unknown) => {
      void this.receive(message).catch(error => { this.post({ type: 'notice', text: String(error) }); this.sendState(); });
    }), view.onDidChangeVisibility(() => { if (view.visible) { this.sendState(); this.flush(); } }),
    view.onDidDispose(() => { if (this.view === view) this.view = undefined; }));
  }
  async runPythonFile(uri?: vscode.Uri, allowOther = false): Promise<void> {
    if (!vscode.workspace.isTrusted) { throw new Error('برای اجرای دستور، ابتدا اعتماد به پوشه پروژه را در VS Code تایید کن.'); }

    const target = uri ?? vscode.window.activeTextEditor?.document.uri;
    if (!target) { throw new Error('فایل را باز کن و اجرا را بزن.'); }
    let document = await vscode.workspace.openTextDocument(target);
    const supported = ['python', 'go', 'javascript', 'php', 'ruby', 'java'];
    if (!supported.includes(document.languageId) || (!allowOther && document.languageId !== 'python')) throw new Error('اجرای مستقیم این نوع فایل پشتیبانی نمی‌شود.');
    const language = document.languageId;
    if (document.isUntitled) {
      await vscode.window.showTextDocument(document);
      await vscode.commands.executeCommand('workbench.action.files.save');
      const saved = vscode.window.activeTextEditor?.document;
      if (!saved || saved.isUntitled || saved.languageId !== language) { return; }
      document = saved;
    } else if (document.isDirty && !await document.save()) { return; }
    if (!['file', 'vscode-remote'].includes(document.uri.scheme)) { throw new Error('اول فایل را ذخیره کن، بعد اجرا را بزن.'); }
    const resource = document.uri;
    const fileKey = process.platform === 'win32' ? resource.toString().toLowerCase() : resource.toString();
    let tab = [...this.tabs.values()].find(t => t.fileKey === fileKey);
    if (!tab) {
      const empty = [...this.tabs.values()].find(t => !t.fileKey && !t.id && !t.preparing && !t.session.busy);
      tab = empty || this.createTab();
      tab.fileKey = fileKey; tab.filePath = resource.fsPath; tab.name = basename(resource.fsPath);
    }
    const request = tab.runRequest = (tab.runRequest || 0) + 1;
    tab.pendingRun = request;
    const valid = () => !this.disposed && this.tabs.get(tab.key) === tab && tab.runRequest === request;
    try {
      this.activeKey = tab.key; this.lastSent = -1; this.sendState(); this.flush();
      const opening = Promise.resolve(vscode.commands.executeCommand('persianTerminal.open'));
      void opening.catch(() => {});
      if (!tab.checked) void this.prepareShell(tab);
      const folder = vscode.workspace.getWorkspaceFolder(resource)?.uri.fsPath;
      const cwd = language === 'python' ? folder || dirname(resource.fsPath) : dirname(resource.fsPath);
      if (language === 'go' && /_test\.go$/i.test(resource.fsPath)) throw new Error('فایل تست Go را با go test اجرا کن. این گزینه برای فایل برنامه است.');
      const commands: Record<string, string[]> = { go: ['go', 'run'], javascript: ['node'], php: ['php'], ruby: ['ruby'], java: ['java'] };
      const custom = language === 'python' && vscode.workspace.getConfiguration('persianTerminal', resource).get<string>('pythonPath', '').trim();
      let execution: string[] | undefined = language !== 'python' ? commands[language] : custom ? [custom] : undefined;
      if (!execution) {
        const extension = vscode.extensions.getExtension('ms-python.python');
        if (extension) {
          const api = await extension.activate();
          execution = (await api.settings?.getExecutionDetails(resource))?.execCommand;
          if (!execution?.length) { throw new Error('از Python: Select Interpreter مفسر را انتخاب کن، یا Persian Terminal: Python Path را تنظیم کن.'); }
        }
      }
      if (!execution) {
        const candidate = join(cwd, '.venv', process.platform === 'win32' ? 'Scripts/python.exe' : 'bin/python');
        execution = await stat(candidate).then(s => s.isFile() ? [candidate] : undefined).catch(() => undefined);
        execution ??= [process.platform === 'win32' ? 'python' : 'python3'];
      }
      const args = [...execution.slice(1), ...(language === 'python' ? ['-u'] : []), resource.fsPath];
      if (!valid()) return;
      if (tab.id || tab.preparing || tab.session.busy) {
        tab.generation++;
        if (tab.session.busy && tab.id) tab.log.append({ type: 'exit', id: tab.id, code: null, signal: null, stopped: true, duration: Date.now() - tab.started });
        tab.session.dispose(); tab.preparing = false; this.attach(tab);
      }
      if (!vscode.workspace.getConfiguration('persianTerminal').get('preserveOutput', false)) {
        tab.log.clear(); this.lastSent = -1; this.flush();
      }
      await opening;
      if (!valid()) return;
      tab.pendingRun = undefined;
      await this.executeRun(shell => {
        const change = shell.kind === 'powershell' || shell.kind === 'pwsh'
          ? 'Set-Location -LiteralPath ' + shellQuote(cwd, shell) + ' -ErrorAction Stop; '
          : 'cd -- ' + shellQuote(cwd.replace(process.platform === 'win32' ? /\\/g : /$^/g, '/'), shell) + ' && ';
        return change + invocation(execution![0], args, shell);
      }, tab, basename(resource.fsPath), cwd, { executable: execution[0], args });
    } catch (error) {
      if (valid()) throw error;
    } finally {
      if (tab.pendingRun === request) { tab.pendingRun = undefined; this.sendState(); }
    }
  }

  private post(message: unknown): void { void this.view?.webview.postMessage(message); }
  private sendState(): void {
    const config = vscode.workspace.getConfiguration('persianTerminal'), tab = this.active;
    if (!tab) return;
    this.post({ type: 'state', shellChecking: this.checkingShell, tabId: tab.key, fileName: tab.fileName || '', cwd: tab.cwd, shell: tab.shell.kind, preparing: tab.preparing || tab.pendingRun !== undefined, busy: tab.preparing || tab.pendingRun !== undefined || tab.session.busy, runId: tab.id,
      tabs: [...this.tabs.values()].map(t => ({ id: t.key, name: t.name, filePath: t.filePath, shell: t.shell.kind, busy: t.preparing || t.pendingRun !== undefined || t.session.busy })),
      preserveOutput: config.get('preserveOutput', false), density: config.get('density', 'compact'), persianAlignment: config.get('persianAlignment', 'right'),
      persianFontFamily: config.get('persianFontFamily'), fontFamily: config.get('fontFamily'), fontSize: config.get('fontSize', 14), maxLines: config.get('maxLines', 2000) });
  }
  private checkingShell = false;
  private async checkShell(tab: Tab): Promise<void> {
    if (this.checkingShell || tab.pendingRun !== undefined || tab.preparing || tab.session.busy) return;
    if (!(tab.session instanceof NativeSession)) throw new Error('برای تست اتصال، حالت native را انتخاب کن و یک تب تازه باز کن.');
    this.checkingShell = true;
    const before = tab.session;
    const key = 'terminal.integrated.shellIntegration.enabled';
    const config = () => vscode.workspace.getConfiguration();
    let result = '';
    let changed: boolean | undefined;
    let original: boolean | undefined;
    let target = vscode.ConfigurationTarget.Global;
    let started = false, success = false;
    const valid = () => !this.disposed && this.active === tab && tab.session === before && tab.pendingRun === undefined && !tab.preparing && !tab.session.busy && vscode.workspace.isTrusted;
    const read = () => {
      const info = config().inspect<boolean>(key);
      return target === vscode.ConfigurationTarget.Workspace ? info?.workspaceValue : info?.globalValue;
    };
    try {
      if (!valid()) return;
      const info = config().inspect<boolean>(key);
      if (!info) throw new Error('تنظیم Shell Integration در دسترس نیست.');
      if (info.workspaceValue !== undefined) target = vscode.ConfigurationTarget.Workspace;
      original = read();
      started = true;
      this.post({type:'shellCheck', tabId:tab.key, text:'در حال بررسی اتصال شل…', pending:true});
      const write = async (value: boolean) => {
        await config().update(key, value, target);
        changed = value;
      };
      if (config().get(key, true)) await write(false);
      if (!valid()) return;
      await write(true);
      if (!valid()) return;
      if (!config().get(key, true)) throw new Error('تنظیم مؤثر هنوز خاموش است. تنظیمات Workspace و Remote را بررسی کن.');
      tab.preparing = true;
      const generation = ++tab.generation;
      this.sendState();
      try {
        if (!tab.checked) await this.ensureAvailable(tab);
        else { tab.session.dispose(); this.attach(tab); }
        if (generation !== tab.generation || !this.tabs.has(tab.key) || this.disposed) return;
        const session = tab.session;
        if (!(session instanceof NativeSession)) throw new Error('برای تست، حالت native را انتخاب کن و یک تب تازه باز کن.');
        await session.ready();
        if (tab.generation === generation && session === tab.session) {
          success = true;
          result = 'اتصال به ' + tab.shell.kind + ' برقرار شد.' + (original === false ? ' برای نشست‌های بعدی تیک تنظیم را روشن کن.' : '');
        }
      } finally {
        if (tab.generation === generation) tab.preparing = false;
      }
    } catch (error) {
      result = 'تست اتصال ناموفق بود. ' + String(error);
    } finally {
      try {
        if (changed !== undefined && read() === changed && original !== changed)
          await config().update(key, original, target);
      } catch (error) {
        success = false;
        result += ' بازگردانی تنظیم ناموفق بود. تنظیم را دستی بررسی کن. ' + String(error);
      }
      this.checkingShell = false;
      if (started || result) this.post({type:'shellCheck', tabId:tab.key, text:tab.name + ' — ' + (result || 'تست لغو شد.'), pending:false, success});
      this.sendState();
    }
  }
  private async receive(message: unknown): Promise<void> {
    if (!message || typeof message !== 'object' || !('type' in message)) return;
    const m = message as Record<string, unknown>;
    if (m.type === 'ready') { this.lastSent = -1; this.sendState(); this.flush(); return; }
    let tab = typeof m.tabId === 'number' ? this.tabs.get(m.tabId) : this.active;
    if (!tab) return;
    if (m.type === 'switchTab' && typeof m.target === 'number' && this.tabs.has(m.target)) {
      this.activeKey = m.target; this.lastSent = -1; this.sendState(); this.flush(); return;
    }
    if (m.type === 'clear') { tab.log.clear(); if (tab.key === this.activeKey) { this.lastSent = -1; this.flush(); } return; }
    if ((m.type === 'copy' || m.type === 'save') && typeof m.text === 'string') {
      if (m.text.length > 2_000_000) throw new Error('خروجی برای ذخیره یا کپی کامل بیش از حد طولانی است.');
      if (m.type === 'copy') { await vscode.env.clipboard.writeText(m.text); this.post({ type: 'notice', text: 'متن کپی شد.' }); }
      else {
        const uri = await vscode.window.showSaveDialog({ defaultUri: vscode.Uri.file(join(tab.cwd, `terminal-${tab.key}-${typeof m.runId === 'number' ? m.runId : 'output'}.txt`)), filters: { 'Text files': ['txt', 'log'] }, saveLabel: 'ذخیره خروجی' });
        if (uri) { await vscode.workspace.fs.writeFile(uri, Buffer.from(m.text, 'utf8')); this.post({ type: 'notice', text: 'خروجی ذخیره شد.' }); }
      }
      return;
    }
    if (m.type === 'display') {
      const allowed: Record<string, unknown[]> = { preserveOutput: [true, false], density: ['compact', 'comfortable'], persianAlignment: ['right', 'left', 'auto'] };
      const key = m.key, value = m.value;
      if (typeof key !== 'string' || !(key === 'fontSize' && Number.isInteger(value) && Number(value) >= 10 && Number(value) <= 32 || (Array.isArray(allowed[key]) && allowed[key].includes(value)))) return;
      await vscode.workspace.getConfiguration('persianTerminal').update(key, value, vscode.ConfigurationTarget.Global); this.sendState(); return;
    }
    if (!vscode.workspace.isTrusted) throw new Error('برای اجرای دستور، ابتدا اعتماد به پوشه پروژه را در VS Code تایید کن.');
    if (m.type === 'shellSettings') {
      await vscode.commands.executeCommand('workbench.action.openSettings', '@id:terminal.integrated.shellIntegration.enabled'); return;
    }
    if (m.type === 'checkShell' && m.confirmed === true && m.tabId === tab.key && tab === this.active) { await this.checkShell(tab); return; }
    if (m.type === 'newTab') { this.createTab(); this.sendState(); this.flush(); return; }
    if (m.type === 'closeTab') {
      tab.session.dispose(); this.tabs.delete(tab.key);
      if (!this.tabs.size) this.createTab();
      else if (this.activeKey === tab.key) this.activeKey = this.tabs.keys().next().value!;
      this.lastSent = -1; this.sendState(); this.flush(); return;
    }
    if (m.type === 'renameTab') {
      const name = await vscode.window.showInputBox({ value: tab.name, prompt: 'نام تب', validateInput: v => v.trim().length > 40 ? 'نام تب را در ۴۰ حرف یا کمتر بنویس.' : undefined });
      if (name?.trim() && this.tabs.has(tab.key)) { tab.name = name.trim().slice(0, 40); this.sendState(); } return;
    }
    if (m.type === 'stop') {
      tab.generation++; tab.runRequest = (tab.runRequest || 0) + 1; tab.pendingRun = undefined;
      if (tab.preparing && tab.session instanceof NativeSession && tab.session.waitingForIntegration) {
        tab.session.dispose(); this.attach(tab);
      } else if (tab.session.busy) tab.session.stop();
      tab.preparing = false; this.sendState(); return;
    }
    if (m.type === 'stdin' && typeof m.text === 'string') {
      if (!tab.session.busy || tab.pendingRun !== undefined || tab.preparing || m.text.length > 65536) return;
      if (!tab.session.input(m.text)) return;
      tab.log.append({ type: 'input', id: tab.id, text: m.text }); this.flush(); return;
    }
    if (m.type === 'native-terminal') { if (tab.session instanceof NativeSession) tab.session.show(); return; }
    if (m.type === 'eof') { if (tab.pendingRun === undefined && !tab.preparing) tab.session.eof(); return; }
    if (m.type === 'folder') {
      if (tab.session.busy || tab.pendingRun !== undefined || tab.preparing) return;
      const folders = await vscode.window.showOpenDialog({ canSelectFolders: true, canSelectFiles: false, canSelectMany: false, defaultUri: vscode.Uri.file(tab.cwd), openLabel: 'انتخاب پوشه' });
      if (folders?.[0] && this.tabs.has(tab.key)) {
        await this.executeRun(shell => (shell.kind === 'powershell' || shell.kind === 'pwsh' ? 'Set-Location -LiteralPath ' : 'cd ') + shellQuote(folders[0].fsPath.replaceAll('\\', '/'), shell), tab);
      }
      return;
    }
    if (m.type === 'shell') {
      if (tab.session.busy || tab.pendingRun !== undefined || tab.preparing) return;
      const available = await discoverShells(tab.shell);
      if (!available.length) throw new Error('شل قابل اجرا پیدا نشد.');
      const selected = await vscode.window.showQuickPick(available.map(shell => ({ label: shell.kind, description: shell.executable, shell })), { title: 'انتخاب شل — با تغییر شل، نشست این تب از نو شروع می‌شود' });
      if (selected && this.tabs.has(tab.key) && !tab.session.busy && tab.pendingRun === undefined && !tab.preparing) {
        this.preferredShell = selected.shell;
        tab.session.dispose(); tab.shell = selected.shell; this.attach(tab); tab.checked = true;
        this.sendState(); this.post({ type: 'notice', text: 'شل عوض شد؛ این تب با یک نشست تازه آماده اجراست.' });
      } return;
    }
    if (m.type !== 'run' || typeof m.command !== 'string' || tab.session.busy || tab.pendingRun !== undefined || tab.preparing) return;
    if (!m.command.trim() || m.command.length > 65536 || m.command.includes('\0')) throw new Error('یک دستور بنویس؛ طول آن نباید بیشتر از ۶۵۵۳۶ نویسه باشد.');
    if (/^(?:cls|clear|clear-host)$/i.test(m.command.trim())) { tab.log.clear(); if (tab.key === this.activeKey) { this.lastSent = -1; this.flush(); } return; }
    if (tab.fileKey) {
      tab = [...this.tabs.values()].find(t => !t.fileKey && !t.preparing && !t.session.busy) || this.createTab();
      tab.name = 'ترمینال';
      this.activeKey = tab.key; this.lastSent = -1; this.sendState(); this.flush();
    }
    await this.executeRun(m.command, tab);
  }
  private async executeRun(command: string | ((shell: ShellSpec) => string), tab: Tab, title?: string, workingDirectory?: string, program?: { executable: string; args: string[] }): Promise<void> {
    if (tab.session.busy || tab.pendingRun !== undefined || tab.preparing) throw new Error('این تب مشغول اجراست؛ منتظر بمان یا از تب تازه استفاده کن.');
    const generation = tab.generation;
    const valid = () => !this.disposed && this.tabs.get(tab.key) === tab && generation === tab.generation;
    tab.preparing = true; this.sendState();
    try {
      await this.ensureAvailable(tab);
      if (!valid()) return;
      if (tab.session instanceof NativeSession) await tab.session.ready();
      if (!valid()) return;
      if (!(await stat(workingDirectory || tab.cwd)).isDirectory()) throw new Error('پوشه اجرا در دسترس نیست؛ پوشه دیگری انتخاب کن.');
      if (!valid()) return;
      if (!vscode.workspace.isTrusted) throw new Error('برای اجرای دستور، ابتدا اعتماد به پوشه پروژه را در VS Code تایید کن.');
      const text = typeof command === 'function' ? command(tab.shell) : command;
      if (workingDirectory) tab.cwd = workingDirectory;
      tab.fileName = title;
      tab.id++; tab.started = Date.now();
      tab.log.append({ type: 'start', id: tab.id, command: text, title, cwd: tab.cwd, shell: tab.shell.kind, at: tab.started });
      try {
        if (program && tab.session instanceof ShellSession && (tab.shell.kind === 'powershell' || tab.shell.kind === 'pwsh')) tab.session.executeProgram(program.executable, program.args, tab.cwd);
        else if (tab.session instanceof NativeSession) tab.session.execute(text, workingDirectory);
        else tab.session.execute(text);
      }
      catch (error) {
        tab.log.append({ type: 'error', id: tab.id, message: String(error) });
        tab.log.append({ type: 'exit', id: tab.id, code: null, signal: null, stopped: false, duration: 0 });
      }
    } catch (error) {
      if (valid()) throw error;
    } finally { if (generation === tab.generation) tab.preparing = false; this.sendState(); this.scheduleFlush(); }
  }
  private scheduleFlush(): void {
    if (!this.flushTimer) this.flushTimer = setTimeout(() => { this.flushTimer = undefined; this.flush(); }, 40);
  }
  private flush(): void {
    if (!this.view?.visible || !this.active) return;
    const batch = this.active.log.readAfter(this.lastSent);
    this.post({ type: 'events', tabId: this.activeKey, reset: this.lastSent === -1 || batch.reset, entries: batch.entries });
    this.lastSent = batch.seq; this.sendState();
  }
  dispose(): void {
    this.disposed = true; if (this.flushTimer) clearTimeout(this.flushTimer);
    for (const tab of this.tabs.values()) tab.session.dispose();
    [...this.viewSubscriptions, ...this.subscriptions].forEach(item => item.dispose());
  }
  private html(webview: vscode.Webview): string {
    const nonce = randomBytes(24).toString('hex');
    const resource = (name: string) => webview.asWebviewUri(vscode.Uri.joinPath(this.extensionUri, 'media', name));
    return `<!DOCTYPE html>
<html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src ${webview.cspSource} 'unsafe-inline'; script-src 'nonce-${nonce}'; img-src ${webview.cspSource}; font-src ${webview.cspSource}; connect-src 'none'; base-uri 'none'; form-action 'none'">
<link rel="stylesheet" href="${resource('view.css')}"><title>Persian Terminal</title></head>
<body><header class="toolbar"><div class="identity"><span class="mark" aria-hidden="true">›_</span><strong>Persian Terminal</strong><span class="badge">${this.version.replace(/[^0-9A-Za-z.+-]/g, '')}</span></div>
<nav aria-label="ابزارها"><button id="shell" title="انتخاب شل" dir="ltr">shell</button><button id="folder" title="انتخاب پوشه اجرا">پوشه</button><button id="search-toggle" title="جست‌وجو — Ctrl+F">جست‌وجو</button><button id="settings-toggle" title="تنظیمات نمایش" aria-expanded="false">نمایش</button><button id="copy" title="کپی همه خروجی‌ها">کپی</button><button id="clear" title="پاک‌کردن خروجی — Ctrl+L">پاک‌کردن</button><button id="shell-help" aria-expanded="false" aria-controls="shell-tools">اتصال شل</button><button id="native-terminal" title="نمایش ترمینال اصلی برای برنامه‌های تمام‌صفحه">ترمینال اصلی</button><button id="stop" title="ارسال توقف به برنامه — Ctrl+C" disabled>توقف</button></nav></header>
<div class="tabs-bar"><div id="tabs" role="tablist" aria-label="نشست‌ها"></div><button id="new-tab" title="تب تازه" aria-label="تب تازه">＋</button></div>
<dialog id="reset-dialog" dir="rtl" lang="fa" aria-labelledby="reset-title" aria-describedby="reset-detail">
<div class="reset-head"><span class="reset-icon" aria-hidden="true">↻</span><div><small dir="ltr">Persian Terminal</small><h2 id="reset-title">اتصال شل بازنشانی شود؟</h2></div></div>
<p id="reset-detail">نشست فعلی تب «<bdi id="reset-tab"></bdi>» بسته می‌شود و متغیرهای شل از دست می‌روند. سپس اتصال یک نشست تازه را بررسی می‌کنیم.</p>
<div class="reset-info">تنظیم <bdi dir="ltr">Shell Integration</bdi> در سطح کاربر یا پروژه موقتاً تغییر می‌کند و ممکن است روی ترمینال‌های تازه اثر بگذارد. پس از تست، مقدار قبلی را برمی‌گردانیم.</div>
<div class="reset-actions"><button id="reset-yes">بازنشانی و تست</button><button id="reset-no" autofocus>انصراف</button></div>
</dialog>
<section class="display-settings" id="shell-tools" hidden aria-label="عیب‌یابی اتصال شل"><strong dir="ltr">Shell Integration</strong><button id="shell-settings">تنظیمات شل</button><button id="shell-check">بازنشانی و تست</button><span role="status" dir="auto" id="shell-result"></span></section>
<div id="display-settings" class="display-settings" hidden><label>اندازه متن <input id="font-size" type="number" min="10" max="32" value="14"></label><label>فاصله‌ها <select id="density"><option value="compact">فشرده</option><option value="comfortable">معمولی</option></select></label><label>چینش فارسی <select id="alignment"><option value="right">راست‌چین</option><option value="left">چپ‌چین</option><option value="auto">خودکار</option></select></label><label class="preserve-output"><input id="preserve-output" type="checkbox" role="switch">حفظ خروجی اجراهای قبلی</label></div>
<div id="search-bar" class="search-bar" hidden><input id="search-query" type="search" placeholder="جست‌وجو در خروجی این تب…" aria-label="جست‌وجو در خروجی" dir="auto"><span id="search-status" role="status"></span><button id="search-prev" aria-label="نتیجه قبلی">↑</button><button id="search-next" aria-label="نتیجه بعدی">↓</button><button id="search-close" aria-label="بستن جست‌وجو">×</button></div>
<div class="context"><div class="cwd-card"><svg class="cwd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M3 7V5a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/><path d="M3 9h18"/></svg><div class="cwd-details"><span class="cwd-label">پوشه اجرا</span><bdi id="cwd" dir="ltr" aria-label="پوشه اجرای دستورها"></bdi></div><div class="file-details" hidden><span class="file-label">فایل</span><span id="active-file" dir="auto" hidden></span></div></div><span class="dot" id="dot" hidden></span><span id="status" role="status" hidden></span></div>
<main id="output" tabindex="0" aria-label="خروجی دستورها"><div id="welcome" class="welcome"><div class="welcome-title">فارسی را همان‌طور که باید، بخوان.</div><p>دستور اجرا کن؛ فارسی را روان و با حروف متصل بخوان. (ویژه خروجی متنی.)</p></div></main>
<button id="latest" class="latest" hidden>آخرین خروجی ↓</button>
<div id="notice" hidden><span id="notice-text" role="status" aria-live="polite"></span><button id="notice-close" aria-label="بستن اعلان" title="بستن">×</button></div>
<form id="composer"><label id="input-label" for="command">دستور</label><div class="input-row"><span class="prompt" aria-hidden="true">❯</span><textarea id="command" rows="1" dir="ltr" spellcheck="false" autocomplete="off" autocapitalize="off" aria-describedby="hint" placeholder="دستورت را بنویس…"></textarea><button id="run" type="submit" class="primary">اجرا ↵</button><button id="eof" type="button" hidden title="پایان ورودی برنامه — Ctrl+D">EOF</button></div><div class="hint" id="hint"><span>Enter اجرا · Shift+Enter خط بعد · ↑↓ تاریخچه · Ctrl+C توقف</span><span>فارسی و انگلیسی، کنار هم</span></div></form>
<script nonce="${nonce}" src="${resource('ansi.js')}"></script><script nonce="${nonce}" src="${resource('view.js')}"></script></body></html>`;
  }
}
