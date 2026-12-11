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

- If a runtime is not found, install it and make it available to the shell. For Python, check **Python: Select Interpreter** or `persianTerminal.pythonPath`.
- Use the native terminal for full-screen tools, hidden password entry and arrow-key interfaces. Advanced cursor-based output may not render fully in the Persian panel.
- Some programs ignore Ctrl+C. Close their tab or rerun the file to replace the session.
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

<h3>سایر مشکلات اجرا</h3>
<ul>
<li>اگر ابزار زبان پیدا نشد، نصب و دسترسی آن از شل را بررسی کنید. برای پایتون، <bdi dir="ltr">Python: Select Interpreter</bdi> یا تنظیم <code dir="ltr">persianTerminal.pythonPath</code> را بررسی کنید.</li>
<li>برای برنامه‌های تمام‌صفحه، ورود رمز مخفی و رابط‌های وابسته به کلیدهای جهت، از ترمینال اصلی استفاده کنید. خروجی‌هایی که مکان نشانگر را به شکل پیشرفته تغییر می‌دهند، ممکن است در پنل فارسی کامل نمایش داده نشوند.</li>
<li>بعضی برنامه‌ها درخواست توقف را نادیده می‌گیرند. بستن تب یا اجرای دوباره فایل، نشست آن‌ها را می‌بندد.</li>
<li>در حالت ترمینال اصلی، خروجی عادی و خطا در یک جریان دریافت می‌شوند.</li>
</ul>

<h2>توسعه و بازخورد</h2>

<pre dir="ltr" align="left"><code>npm ci
npm test
npm run package</code></pre>
<p>برای <a href="https://github.com/A-F-Rashidi/persian-terminal/issues">گزارش مشکل</a>، نام سیستم‌عامل، شل و نمونه کوتاهی از کدی که مشکل را نشان می‌دهد ارسال کنید.</p>
<p>این پروژه با مجوز MIT ارائه می‌شود.</p>

</div>
