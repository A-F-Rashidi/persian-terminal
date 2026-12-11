const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHost, until } = require('./host.cjs');
const { TerminalOutput } = require('../out/terminal-output');

test('native startup parser preserves shell diagnostics if the startup marker never arrives', () => {
  const output = new TerminalOutput('__PT_BEGIN_test__');
  assert.equal(output.write('bash: syntax error near unexpected token\n'), '');
  assert.match(output.end(), /syntax error/);
  assert.equal(output.end(), '');
});
test('stop cancels a file run during delayed Python interpreter selection', async () => {
  const h = createHost();
  try {
    const uri = h.mock.Uri.file(h.root + '/cancel.py'); uri.scheme = 'file';
    h.mock.workspace.openTextDocument = async () => ({ uri, languageId:'python', isDirty:false });
    h.mock.workspace.getWorkspaceFolder = () => undefined;
    let unblock, selecting = false;
    h.mock.extensions = { getExtension: () => ({ activate: async () => {
      selecting = true;
      await new Promise(resolve => { unblock = resolve; });
      return { settings:{ getExecutionDetails: () => ({ execCommand:['python3'] }) } };
    } }) };
    let launched = false;
    h.provider.executeRun = async () => { launched = true; };
    const pending = h.provider.runPythonFile(uri);
    await until(() => selecting);
    const state = h.sent.filter(x => x.type === 'state').at(-1);
    await h.provider.receive({ type:'stop', tabId:h.provider.active.key });
    unblock();
    await pending;
    assert.equal(launched, false);
    assert.equal(state.busy, true);
    assert.equal(state.preparing, true);
    assert.equal(h.sent.filter(x => x.type === 'state').at(-1).busy, false);
  } finally { h.dispose(); }
});
test('stop during shell discovery never starts a cancelled native terminal', async () => {
  const h = createHost(), { NativeSession } = require('../out/native-session');
  try {
    h.settings.sessionBackend = 'native';
    await h.provider.receive({ type:'newTab' });
    const tab = h.provider.active;
    let release, probing = false, readyCalls = 0;
    h.provider.prepareShell = async () => { probing = true; await new Promise(r => { release = r; }); return tab.shell; };
    const oldReady = NativeSession.prototype.ready;
    NativeSession.prototype.ready = async () => { readyCalls++; };
    try {
      const pending = h.provider.receive({ type:'run', tabId:tab.key, command:'echo cancelled' });
      await until(() => probing);
      await h.provider.receive({ type:'stop', tabId:tab.key });
      release();
      await pending;
      assert.equal(readyCalls, 0);
      assert.equal(tab.id, 0);
      assert.equal(tab.preparing, false);
    } finally { NativeSession.prototype.ready = oldReady; }
  } finally { h.dispose(); }
});

test('latest file run wins if an earlier Python interpreter request completes last', async () => {
  const h=createHost();
  try {
    const uri=h.mock.Uri.file(h.root+'/latest.py'); uri.scheme='file';
    h.mock.workspace.openTextDocument=async()=>({uri,languageId:'python',isDirty:false});
    h.mock.workspace.getWorkspaceFolder=()=>undefined;
    const pending=[];
    h.mock.extensions={getExtension:()=>({activate:()=>new Promise(resolve=>pending.push(resolve))})};
    const launches=[];
    h.provider.executeRun=async(_,tab,title,cwd,program)=>launches.push(program.executable);
    const first=h.provider.runPythonFile(uri); await until(()=>pending.length===1);
    const second=h.provider.runPythonFile(uri); await until(()=>pending.length===2);
    pending[1]({settings:{getExecutionDetails:()=>({execCommand:['new-python']})}});
    await second;
    pending[0]({settings:{getExecutionDetails:()=>({execCommand:['old-python']})}});
    await first;
    assert.deepEqual(launches,['new-python']);
    assert.equal(h.provider.active.pendingRun,undefined);
  }finally{h.dispose();}
});

test('available real shell sessions survive repeated commands, UTF-8, and nonzero exits', {skip:process.platform==='win32'}, async()=>{
  const {ShellSession}=require('../out/session');
  const {discoverShells}=require('../out/shells');
  const specs=(await discoverShells()).filter(s=>['bash','sh','zsh'].includes(s.kind));
  assert.ok(specs.length>0);
  const sessions=specs.map(spec=>{
    const kind=spec.kind;
    const events=[];const shell=new ShellSession(spec,process.cwd(),e=>events.push(e));
    return {shell,events,kind};
  });
  try {
    await Promise.all(sessions.map(async({shell,events,kind})=>{
      for(let n=0;n<12;n++){
        const start=events.length;
        shell.execute("printf 'سلام "+kind+" "+n+"'; "+(n%2?'false':'true'));
        await until(()=>!shell.busy);
        const slice=events.slice(start);
        assert.equal(slice.filter(e=>e.type==='data').map(e=>e.data).join(''),'سلام '+kind+' '+n);
        assert.equal(slice.filter(e=>e.type==='exit').length,1);
        assert.equal(slice.find(e=>e.type==='exit').code,n%2);
      }
    }));
  }finally{sessions.forEach(x=>x.shell.dispose());}
});
