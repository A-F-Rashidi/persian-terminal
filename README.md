# Persian Terminal

**[English](#english) · [فارسی](#persian)**

<a id="english"></a>

**Your commands. Persian you can read.**

Run programs, answer prompts and read Persian naturally inside VS Code. Persian Terminal brings connected Persian letters, right-to-left text and English commands together in a focused panel built for text output.

![Persian Terminal with display controls](media/screenshots/display-settings.png)

## Features

- **Readable Persian:** connected letters, adjustable alignment and the bundled Vazirmatn font, available offline.
- **Run files from the editor:** launch Python, Go, JavaScript, PHP, Ruby and Java files with a dedicated command.
- **One tab per file:** keep each file’s output separate. Running the same file again reuses its tab.
- **Restart without extra steps:** rerunning closes the previous session and starts fresh, even while the program is waiting for input.
- **Keep output for comparison:** turn on **Preserve previous output** in **Display** to retain earlier runs in the same tab.
- **Interactive input:** answer prompts from the panel and review submitted answers with compact input labels.
- **Independent shell sessions:** manual commands run in a general tab, where the working directory and environment persist between commands.
- **Search, copy and save:** find text in the current tab, copy a run’s output or export it to a file.
- **A display that fits your workflow:** adjust text size, compact or regular spacing, and Persian alignment.
- **Access to the native terminal:** switch to the underlying terminal when a program needs a full-screen interface or special keyboard input.

## Get started

1. Install **Persian Terminal** in VS Code. For a downloaded VSIX, use **Extensions: Install from VSIX**, then **Developer: Reload Window**.
2. Open the Command Palette and run **Persian Terminal: Open**.
3. Select an installed shell with Shell Integration enabled.
4. Run a supported file from the editor, or enter a command in the panel.

Try a simple command:

```sh
python -c "print('Hello from Persian Terminal!')"
```

Use `python3` if that is the Python command on your system. Language runtimes and compilers must be installed separately.

## Run files from the editor

### Python

Open a Python file and choose **Run Python File in Persian Terminal** from the editor’s run menu or context menu.

![Run Python File in Persian Terminal](media/screenshots/run-python.png)

The extension uses `persianTerminal.pythonPath` when configured; otherwise it checks the Python extension’s selected interpreter, then the project’s `.venv` or system Python where applicable. Python files run from the workspace folder, or their own folder when no workspace is open.

### JavaScript, Go and other languages

Choose **Run File in Persian Terminal** for Go, JavaScript, PHP, Ruby and Java files.

![Run JavaScript in Persian Terminal](media/screenshots/run-javascript.png)

![Run Go in Persian Terminal](media/screenshots/run-go.png)

| Language | Execution |
| --- | --- |
| Python | Selected Python interpreter with unbuffered output |
| JavaScript | `node file.js` |
| Go | `go run file.go` |
| PHP | `php file.php` |
| Ruby | `ruby file.rb` |
| Java | `java File.java` with a runtime that supports source-file execution |

These actions run the selected file. For a multi-file Go package, enter `go run .` in the appropriate folder; use `go test` for test files. Other build commands and languages can be run manually when their tools are installed. The panel is designed for text output.

## Tabs, reruns and output history

Each file gets a reusable tab named after it. Running another file keeps the previous file’s output in its own tab. Up to eight tabs can be open at once; close an unused tab to make room.

Rerunning a file starts a fresh session in the same tab. The old process is closed, and its environment changes are not carried over. Previous output is cleared by default.

To compare runs, open **Display** and enable **Preserve previous output**. This preference is saved and applies to subsequent runs. Switching it off does not immediately erase the current view. Output history is held in memory and has size limits; save important results to a file.

## Interactive input

![Answering a program prompt](media/screenshots/input.png)

While a program is running, the bottom field sends answers to that program. Enter your response and select **Send** or press **Enter**. To restart the file, use its editor run action again.

Submitted answers appear with a small input label. After execution ends, text following the last answer receives an output label. Labels follow the order of events; they do not interpret the meaning of the program’s text. Copy and export omit the display labels and separate input rows.

## Everyday controls

| Control | Action |
| --- | --- |
| Display | Text size, spacing, Persian alignment and output preservation |
| Folder | Change the working directory |
| Search | Find text in the current tab |
| Copy / Save beside a run | Copy or export that run’s output |
| Clear | Clear the view without closing the shell session |
| Stop | Send an interrupt to the running program |
| Native terminal | Open the underlying VS Code terminal |
| Double-click a tab name | Rename the tab |

**Keyboard shortcuts:** Enter runs a command or sends input; Shift+Enter adds a line; ↑/↓ browse history; Ctrl+F searches; Ctrl+L clears the view. Ctrl+C interrupts when no text is selected.

## Troubleshooting Shell Integration

1. Open **⚙️ → Settings** in the lower-left corner of VS Code.
2. Search for `terminal.integrated.shellIntegration.enabled` and check **Enabled**.
3. In an idle native tab, choose **اتصال شل → بازنشانی و تست**. Confirm and allow up to 10 seconds for the new shell to connect.

> [!IMPORTANT]
> Reset replaces the tab’s shell and clears its session variables. It temporarily changes the user or workspace setting, which can affect other newly opened terminals. The previous value is restored after the test. If restoration fails, check the setting manually.

If the test succeeds, rerun your command. If it fails, read the error in the panel and check the native terminal. Try PowerShell 7 or Git Bash on Windows, or Bash or Zsh on macOS and Linux. [Shell Integration guide](https://code.visualstudio.com/docs/terminal/shell-integration)

**Reset zoom** with <kbd>Ctrl</kbd> + <kbd>NumPad 0</kbd> on Windows and Linux, or choose **View → Appearance → Reset Zoom**.

### Other issues

[راهنمای گام‌به‌گام فارسی برای رفع مشکلات اجرا](#run-help-fa)

- If a runtime is not found, install it and make it available to the shell. For Python, check **Python: Select Interpreter** or `persianTerminal.pythonPath`.
- Use the native terminal for full-screen tools, hidden password entry and arrow-key interfaces. Advanced cursor-based output may not render fully in the Persian panel.
- Clear any text selection before pressing **Ctrl+C**. In native mode, an unresponsive session closes after two seconds. Unsaved state may be lost.
- In native terminal mode, standard output and errors arrive as a combined stream.

## Development and feedback

```sh
npm ci
npm test
npm run package
```

Found an issue? [Open a report](https://github.com/A-F-Rashidi/persian-terminal/issues) with your operating system, shell and a short example that reproduces it.

Licensed under MIT.

---

<a id="persian"></a>

<div dir="rtl" align="right">

<h1>ترمینال فارسی</h1>

<p><strong>فارسی را همان‌طور که باید، بخوان.</strong></p>

<p>دستور اجرا کنید، به پرسش‌های برنامه پاسخ دهید و خروجی فارسی را روان بخوانید. ترمینال فارسی، حروف متصل و چینش راست‌به‌چپ را در کنار دستورهای انگلیسی، در پنلی ساده داخل VS Code در اختیار شما می‌گذارد.</p>

<p><img src="media/screenshots/display-settings.png" alt="محیط ترمینال فارسی و تنظیمات نمایش"></p>

<h2>امکانات</h2>

<ul>
<li><strong>فارسی خوانا:</strong> نمایش حروف متصل، چینش قابل تنظیم و فونت وزیرمتن، بدون نیاز به اینترنت برای بارگذاری فونت.</li>
<li><strong>اجرای مستقیم فایل:</strong> اجرای فایل‌های Python، Go، JavaScript، PHP، Ruby و Java از منوی ویرایشگر.</li>
<li><strong>یک تب برای هر فایل:</strong> خروجی فایل‌ها جدا می‌ماند و اجرای دوباره، همان تب را به کار می‌گیرد.</li>
<li><strong>شروع دوباره با یک انتخاب:</strong> با اجرای مجدد فایل، نشست قبلی بسته می‌شود و برنامه از ابتدا اجرا می‌شود؛ حتی وقتی منتظر ورودی است.</li>
<li><strong>حفظ خروجی برای مقایسه:</strong> نگه‌داشتن نتیجه اجراهای قبلی با یک گزینه در بخش «نمایش».</li>
<li><strong>ورودی تعاملی:</strong> ارسال پاسخ از داخل پنل و مرور پاسخ‌ها با برچسب کوچک «ورودی».</li>
<li><strong>نشست‌های مستقل:</strong> دستورهای دستی در تب عمومی اجرا می‌شوند و مسیر و متغیرهای محیطی میان دستورها باقی می‌مانند.</li>
<li><strong>جست‌وجو، کپی و ذخیره:</strong> پیدا کردن متن در تب جاری و دریافت خروجی هر اجرا به صورت جداگانه.</li>
<li><strong>نمایش مطابق سلیقه شما:</strong> تنظیم اندازه متن، فاصله‌ها و چینش فارسی.</li>
<li><strong>دسترسی به ترمینال اصلی:</strong> ادامه کار با ابزارهایی که به محیط تمام‌صفحه یا کلیدهای ویژه نیاز دارند.</li>
</ul>

<h2>شروع کار</h2>

<ol>
<li>افزونه Persian Terminal را در VS Code نصب کنید. برای فایل VSIX، دستور <bdi dir="ltr">Extensions: Install from VSIX</bdi> و سپس <bdi dir="ltr">Developer: Reload Window</bdi> را اجرا کنید.</li>
<li>پنجره فرمان‌ها را باز کنید و <bdi dir="ltr">Persian Terminal: Open</bdi> را انتخاب کنید.</li>
<li>یک شل نصب‌شده با Shell Integration فعال انتخاب کنید. <a href="#shell-integration-fa">راهنمای رفع مشکل اتصال</a></li>
<li>فایل خود را از منوی ویرایشگر اجرا کنید یا دستور را در کادر پایین پنل بنویسید.</li>
</ol>

<p>برای شروع، این پیام کوتاه را امتحان کنید:</p>
</div>

<div dir="ltr" align="left">

```sh
python -c "print('سلام دنیا از طریق ترمینال فارسی')"
```

</div>

<div dir="rtl" align="right">
<p>اگر فرمان پایتون در سیستم شما <code dir="ltr">python3</code> است، همان را جایگزین کنید. مفسر یا کامپایلر هر زبان باید جداگانه نصب شده باشد.</p>

<h2>اجرای فایل از ویرایشگر</h2>

<h3>پایتون</h3>
<p>فایل پایتون را باز کنید و از منوی اجرا یا کلیک راست، گزینه <bdi dir="ltr">Run Python File in Persian Terminal</bdi> را انتخاب کنید.</p>
<p><img src="media/screenshots/run-python.png" alt="اجرای مستقیم فایل پایتون در ترمینال فارسی"></p>
<p>اگر <code dir="ltr">persianTerminal.pythonPath</code> تنظیم شده باشد، همان مفسر استفاده می‌شود. در غیر این صورت، مفسر انتخاب‌شده در افزونه Python بررسی می‌شود و در شرایط مناسب، محیط <code dir="ltr">.venv</code> یا پایتون سیستم به کار می‌رود. فایل پایتون از پوشه پروژه اجرا می‌شود؛ اگر پروژه‌ای باز نباشد، پوشه خود فایل مبنای اجراست.</p>

<h3>جاوااسکریپت، Go و زبان‌های دیگر</h3>
<p>برای فایل‌های Go، JavaScript، PHP، Ruby و Java از گزینه <bdi dir="ltr">Run File in Persian Terminal</bdi> استفاده کنید.</p>
<p><img src="media/screenshots/run-javascript.png" alt="اجرای فایل جاوااسکریپت از منوی ویرایشگر"></p>
<p><img src="media/screenshots/run-go.png" alt="اجرای فایل Go از منوی ویرایشگر"></p>

<table dir="rtl">
<tr><th>زبان</th><th>روش اجرا</th></tr>
<tr><td>Python</td><td>مفسر انتخاب‌شده با خروجی بدون بافر</td></tr>
<tr><td>JavaScript</td><td><code dir="ltr">node file.js</code></td></tr>
<tr><td>Go</td><td><code dir="ltr">go run file.go</code></td></tr>
<tr><td>PHP</td><td><code dir="ltr">php file.php</code></td></tr>
<tr><td>Ruby</td><td><code dir="ltr">ruby file.rb</code></td></tr>
<tr><td>Java</td><td><code dir="ltr">java File.java</code> با محیطی که اجرای مستقیم فایل سورس را پشتیبانی کند</td></tr>
</table>

<p>این گزینه‌ها فایل انتخاب‌شده را اجرا می‌کنند. برای پروژه چندفایلی Go، دستور <code dir="ltr">go run .</code> و برای تست‌ها <code dir="ltr">go test</code> را در پوشه مناسب وارد کنید. دستورهای ساخت و زبان‌های دیگر نیز با نصب ابزار مربوط، به صورت دستی قابل اجرا هستند. پنل فارسی برای خروجی متنی طراحی شده است.</p>

<h2>تب‌ها، اجرای دوباره و حفظ خروجی</h2>

<p>هر فایل یک تب با نام خودش دارد. با اجرای فایل دیگر، خروجی فایل قبلی در تب خودش باقی می‌ماند. حداکثر هشت تب می‌تواند هم‌زمان باز باشد؛ برای ایجاد تب بعدی، یکی از تب‌های بدون استفاده را ببندید.</p>
<p>اجرای دوباره فایل، نشست تازه‌ای در همان تب ایجاد می‌کند. برنامه قبلی بسته می‌شود و تغییرات محیطی آن به نشست جدید منتقل نمی‌شود. خروجی قبلی به صورت پیش‌فرض پاک می‌شود.</p>
<p>برای مقایسه نتیجه‌ها، از بخش <strong>نمایش</strong> گزینه <strong>حفظ خروجی اجراهای قبلی</strong> را روشن کنید. انتخاب شما ذخیره می‌شود و از اجرای بعدی اعمال می‌شود؛ خاموش‌کردن گزینه، خروجی موجود را فوراً پاک نمی‌کند. تاریخچه در حافظه و با ظرفیت محدود نگهداری می‌شود؛ نتیجه‌های مهم را در فایل ذخیره کنید.</p>

<h2>پاسخ‌دادن به برنامه</h2>

<p><img src="media/screenshots/input.png" alt="ارسال پاسخ به برنامه در ترمینال فارسی"></p>
<p>هنگام اجرای برنامه، کادر پایین برای ارسال پاسخ است. پاسخ را بنویسید و <strong>ارسال</strong> یا <bdi dir="ltr">Enter</bdi> را بزنید. برای شروع دوباره فایل، گزینه اجرای آن را از منوی ویرایشگر انتخاب کنید.</p>
<p>پاسخ‌ها با برچسب کوچک «ورودی» نمایش داده می‌شوند. پس از پایان اجرا، متن بعد از آخرین پاسخ با برچسب «خروجی» مشخص می‌شود. این برچسب‌ها بر اساس ترتیب رویدادها هستند و معنای متن برنامه را تشخیص نمی‌دهند. کپی و ذخیره شامل برچسب‌های نمایشی و ردیف‌های جداگانه ورودی نیست.</p>

<h2>ابزارهای روزمره</h2>

<ul>
<li><strong>نمایش:</strong> اندازه متن، فاصله‌ها، چینش فارسی و حفظ خروجی.</li>
<li><strong>پوشه:</strong> تغییر مسیر اجرای دستورها.</li>
<li><strong>جست‌وجو:</strong> پیدا کردن متن در تب جاری.</li>
<li><strong>کپی و ذخیره کنار اجرا:</strong> دریافت خروجی همان اجرا.</li>
<li><strong>پاک‌کردن:</strong> پاک‌کردن نمایش بدون بستن نشست شل.</li>
<li><strong>توقف:</strong> ارسال درخواست توقف به برنامه.</li>
<li><strong>ترمینال اصلی:</strong> بازکردن ترمینال زیرین در VS Code.</li>
<li><strong>دوبار کلیک روی نام تب:</strong> تغییر نام تب.</li>
</ul>

<p><strong>میانبرها:</strong> <bdi dir="ltr">Enter</bdi> برای اجرا یا ارسال، <bdi dir="ltr">Shift+Enter</bdi> برای خط بعد، کلیدهای بالا و پایین برای تاریخچه، <bdi dir="ltr">Ctrl+F</bdi> برای جست‌وجو و <bdi dir="ltr">Ctrl+L</bdi> برای پاک‌کردن نمایش. وقتی متنی انتخاب نشده باشد، <bdi dir="ltr">Ctrl+C</bdi> درخواست توقف می‌فرستد.</p>

<h2 id="shell-integration-fa">حل مشکل اتصال شل | Shell Integration</h2>

<p>اگر پنل پیام «اتصال شل به پنل آماده نشد» را نشان می‌دهد، ابتدا فعال بودن اتصال خودکار را بررسی کنید.</p>

<ol>
<li>پایین سمت چپ VS Code روی چرخ‌دنده ⚙️ کلیک کنید و <strong>Settings</strong> را باز کنید.</li>
<li>عبارت زیر را در کادر جست‌وجوی تنظیمات وارد کنید.
<pre dir="ltr" align="left"><code>terminal.integrated.shellIntegration.enabled</code></pre></li>
<li>تیک <strong dir="ltr">Terminal › Integrated › Shell Integration: Enabled</strong> را روشن کنید.</li>
<li>در پنل فارسی، <strong>اتصال شل ← بازنشانی و تست</strong> را بزنید. بعد از تأیید، تا ۱۰ ثانیه برای اتصال نشست جدید صبر کنید.</li>
</ol>

<blockquote><strong>قبل از بازنشانی</strong> • این تست در حالت <code>native</code> و روی تب آزاد اجرا می‌شود. متغیرهای نشست قبلی آن تب از بین می‌روند. افزونه تنظیم کاربر یا پروژه را موقتاً تغییر می‌دهد و در پایان مقدار قبلی را برمی‌گرداند. در این فاصله ممکن است ترمینال‌های تازه هم تحت تأثیر قرار بگیرند.</blockquote>

<table>
<tr><th>نتیجه</th><th>قدم بعدی</th></tr>
<tr><td>اتصال برقرار شد</td><td>دستور را دوباره اجرا کنید. اگر تنظیم قبلاً خاموش بود، برای نشست‌های بعدی آن را روشن کنید.</td></tr>
<tr><td>اتصال برقرار نشد</td><td>خطای ترمینال اصلی را بخوانید. در ویندوز PowerShell 7 یا Git Bash و در مک و لینوکس Bash یا Zsh را امتحان کنید.</td></tr>
<tr><td>خطای دیگری ظاهر شد</td><td>متن خطا در پنل می‌ماند. اگر بازگردانی تنظیم ناموفق بود، از «تنظیمات شل» مقدار آن را بررسی کنید. برای گزارش مشکل، متن خطا، نام شل و نسخه VS Code را بدون اطلاعات شخصی بفرستید.</td></tr>
</table>

<p>🔎 <strong>بازگرداندن اندازهٔ صفحه</strong> — در ویندوز و لینوکس <kbd>Ctrl</kbd> + <kbd>NumPad 0</kbd> را بزنید. اگر صفحه‌کلید عددی ندارید، از مسیر <bdi dir="ltr">View → Appearance → Reset Zoom</bdi> استفاده کنید.</p>
<p><a href="https://code.visualstudio.com/docs/terminal/shell-integration">راهنمای رسمی اتصال شل</a> · <a href="https://code.visualstudio.com/docs/configure/accessibility/accessibility">راهنمای بزرگ‌نمایی</a></p>

<h2 id="run-help-fa">سایر مشکلات اجرا</h2>
<p>برای دیدن مراحل رفع مشکل، روی عنوان مربوط به آن کلیک کنید.</p>

<details open>
<summary><strong>۱. دستور اجرای زبان پیدا نمی‌شود یا پایتون از محیط اشتباه اجرا می‌شود</strong></summary>
<p>اگر پیام <code dir="ltr">Command not found</code> یا <code dir="ltr">The term 'python' is not recognized</code> را می‌بینید، از منوی <bdi dir="ltr">Terminal → New Terminal</bdi> یک ترمینال با همان شل باز کنید. دستور مربوط به زبان خود را اجرا کنید.</p>
<table>
<tr><th>زبان</th><th>بررسی نسخه</th><th>دریافت ابزار</th></tr>
<tr><td>پایتون</td><td><code>python --version</code> یا در مک و لینوکس <code>python3 --version</code></td><td><a href="https://www.python.org/downloads/">Python</a></td></tr>
<tr><td>جاوااسکریپت</td><td><code>node --version</code></td><td><a href="https://nodejs.org/">Node.js</a></td></tr>
<tr><td>گو</td><td><code>go version</code></td><td><a href="https://go.dev/dl/">Go</a></td></tr>
<tr><td>جاوا</td><td><code>java -version</code></td><td><a href="https://adoptium.net/">JDK</a></td></tr>
<tr><td>پی‌اچ‌پی</td><td><code>php --version</code></td><td><a href="https://www.php.net/downloads.php">PHP</a></td></tr>
<tr><td>روبی</td><td><code>ruby --version</code></td><td><a href="https://www.ruby-lang.org/en/downloads/">Ruby</a></td></tr>
</table>
<p><strong>اگر شماره نسخه نمایش داده نشد،</strong> نصب ابزار و وجود پوشهٔ اجرایی آن در <code>PATH</code> را بررسی کنید. پس از تغییر مسیر، همهٔ پنجره‌های VS Code را ببندید و دوباره باز کنید.</p>
<p><strong>اگر پایتون نصب است اما فایل اجرا نمی‌شود،</strong> ابتدا فایل پایتون را باز کنید و مراحل زیر را انجام دهید.</p>
<ol>
<li>افزونهٔ <a href="https://marketplace.visualstudio.com/items?itemName=ms-python.python">Python از Microsoft</a> را نصب یا فعال کنید.</li>
<li>با <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd> پالت دستورات را باز کنید و <bdi dir="ltr">Python: Select Interpreter</bdi> را اجرا کنید.</li>
<li>مفسر پروژه را انتخاب کنید. اگر از محیط مجازی استفاده می‌کنید، مفسر داخل <code>.venv</code> را انتخاب کنید.</li>
<li>برای دیدن مسیر واقعی مفسر، کد زیر را در یک فایل پایتون با Persian Terminal اجرا کنید.</li>
</ol>
<pre dir="ltr" align="left"><code>import sys
print(sys.executable)</code></pre>
<p><strong>تعیین مسیر دستی در ویندوز</strong></p>
<p>اگر مفسر درست انتخاب نمی‌شود، در PowerShell مسیرهای موجود را پیدا کنید.</p>
<pre dir="ltr" align="left"><code>where.exe python</code></pre>
<p>در Settings عبارت <code>persianTerminal.pythonPath</code> را جست‌وجو کنید و مسیر کامل فایل اجرایی را وارد کنید. برای نمونه، اگر محیط مجازی پروژه در مسیر زیر است، در <code>settings.json</code> از این قالب استفاده کنید.</p>
<pre dir="ltr" align="left"><code>{
  "persianTerminal.pythonPath": "C:\Projects\MyApp\.venv\Scripts\python.exe"
}</code></pre>
<blockquote><strong>اولویت انتخاب مفسر</strong> — مسیر دستی برای اجرای فایل از طریق افزونه اولویت دارد. برای استفاده از مفسر انتخاب‌شده در افزونهٔ Python، مقدار مسیر دستی را پاک کنید. دستور <code>python</code> که خودتان در شل می‌نویسید همچنان به محیط همان شل وابسته است.</blockquote>
</details>

<details>
<summary><strong>۲. منوها به‌هم می‌ریزند، کلیدهای جهت کار نمی‌کنند یا برنامه رمز می‌خواهد</strong></summary>
<p>برای <code>print()</code> و <code>input()</code> معمولی از پنل فارسی استفاده کنید. برنامه‌هایی مانند Vim، Nano و رابط‌های مبتنی بر <code>curses</code> به کنترل مستقیم مکان‌نما و کلیدها نیاز دارند.</p>
<ol>
<li>در حالت <code>native</code> برنامه را اجرا کنید تا نشست شل ایجاد شود.</li>
<li>در نوار ابزار پنل فارسی روی <strong>ترمینال اصلی</strong> کلیک کنید.</li>
<li>داخل ترمینال بازشده کلیک کنید و تعامل با همان برنامه را ادامه دهید. نیازی به اجرای دوباره نیست.</li>
</ol>
<blockquote><strong>حریم خصوصی</strong> — پنل فارسی ممکن است پاسخ‌ها را در خروجی نمایش دهد. رمز یا توکن را فقط در ورودی مخفی خود برنامه در ترمینال اصلی وارد کنید. اگر برنامه ورودی را پنهان نمی‌کند، تغییر پنل به‌تنهایی آن را مخفی نمی‌کند.</blockquote>
</details>

<details>
<summary><strong>۳. برنامه با Ctrl+C متوقف نمی‌شود</strong></summary>
<ol>
<li>داخل کادر ورودی پنل فارسی کلیک کنید و انتخاب متن را بردارید. اگر متنی انتخاب شده باشد، <kbd>Ctrl</kbd> + <kbd>C</kbd> آن را کپی می‌کند.</li>
<li>با صفحه‌کلید فارسی یا انگلیسی <kbd>Ctrl</kbd> + <kbd>C</kbd> را بزنید. اگر میانبر عمل نکرد، از دکمهٔ <strong>توقف</strong> استفاده کنید.</li>
<li>در حالت <code>native</code> دو ثانیه صبر کنید. اگر برنامه به درخواست توقف پاسخ ندهد، افزونه نشست همان تب را می‌بندد. متغیرهای شل و داده‌های ذخیره‌نشده ممکن است از دست بروند.</li>
<li>اگر تب هنوز پاسخ نمی‌دهد، آن را ببندید و با دکمهٔ <kbd>+</kbd> یک تب تازه بسازید. اجرای دوبارهٔ همان فایل نیز نشست قبلی آن را جایگزین می‌کند.</li>
</ol>
<p><strong>آزمایش توقف</strong> — کد زیر را اجرا کنید و پس از دو یا سه پیام، میانبر توقف را بزنید.</p>
<pre dir="ltr" align="left"><code>import time

while True:
    print("برنامه در حال اجرا است...")
    time.sleep(1)</code></pre>
<p>چاپ پیام‌ها باید قطع شود. نمایش <code>KeyboardInterrupt</code> در این آزمایش طبیعی است و نشان می‌دهد پایتون درخواست توقف را دریافت کرده است.</p>
</details>

<details>
<summary><strong>۴. خطاها و خروجی معمولی با هم نمایش داده می‌شوند</strong></summary>
<p>برنامه‌ها معمولاً نتیجه را در <code>stdout</code> و خطا یا هشدار را در <code>stderr</code> می‌نویسند. در حالت <code>native</code> افزونه هر دو را در یک جریان دریافت می‌کند. رنگ متن به‌تنهایی مشخص نمی‌کند که پیام از کدام جریان آمده است.</p>
<p>نمونهٔ زیر را با نام <code>main.py</code> ذخیره کنید.</p>
<pre dir="ltr" align="left"><code>import sys

print("برنامه با موفقیت اجرا شد.")
print("یک هشدار آزمایشی!", file=sys.stderr)</code></pre>
<p>در PowerShell و در پوشهٔ فایل، برای ذخیرهٔ فقط خطاها و هشدارها دستور زیر را اجرا کنید. نتیجهٔ معمولی همچنان در ترمینال نمایش داده می‌شود.</p>
<pre dir="ltr" align="left"><code>python main.py 2&gt; errors.txt</code></pre>
<p>برای ذخیرهٔ هر دو جریان در فایل‌های جداگانه، به‌جای دستور بالا این دستور را اجرا کنید.</p>
<pre dir="ltr" align="left"><code>python main.py 1&gt; output.txt 2&gt; errors.txt</code></pre>
<p>اکنون در پوشهٔ جاری، <code>output.txt</code> شامل پیام موفقیت و <code>errors.txt</code> شامل هشدار آزمایشی است. وجود هشدار به‌تنهایی نشانهٔ شکست اجرا نیست.</p>
<blockquote><strong>توجه</strong> — این دستورها محتوای قبلی فایل‌های مقصد را بازنویسی می‌کنند. برای افزودن به انتهای فایل، از <code dir="ltr">1&gt;&gt;</code> و <code dir="ltr">2&gt;&gt;</code> استفاده کنید.</blockquote>
</details>

<h3>۵. مشکل همچنان ادامه دارد؟</h3>
<p>برای اینکه بتوانیم مشکل را بازسازی کنیم، در <a href="https://github.com/A-F-Rashidi/persian-terminal/issues/new">گزارش جدید در GitHub</a> موارد زیر را بنویسید.</p>
<ul>
<li>نسخهٔ Persian Terminal، نسخهٔ VS Code و نام و نسخهٔ سیستم‌عامل</li>
<li>نام شل، حالت <code>native</code> یا <code>legacy</code> و نسخهٔ زبان برنامه‌نویسی</li>
<li>مراحل بازسازی، کوتاه‌ترین کد نمونه، نتیجهٔ مورد انتظار و آنچه اتفاق افتاد</li>
<li>متن کامل خطا و در صورت نیاز تصویر یا ویدئوی کوتاه</li>
</ul>
<p>پیش از ارسال، رمزها، توکن‌ها، مسیرهای شخصی و اطلاعات خصوصی را از متن و تصاویر حذف کنید.</p>

<h2>توسعه و بازخورد</h2>

<pre dir="ltr" align="left"><code>npm ci
npm test
npm run package</code></pre>

<p>این پروژه با مجوز MIT ارائه می‌شود.</p>

</div>
