// تبويب «شبكات» — تتبع المذيع وإبقاؤه بنص الكادر (ريل 9:16 من فيديو FHD مثلاً).
// بينزل مع التحديث التلقائي، والتبويب ظاهر للكل.
// SB_NET_V=4 (لما يتغير هالرقم وعدّاد NEED بآخر main.js، main.js بيعيد تنزيل ملفات شبكات بنفسه)
(function () {
    "use strict";
    if (window.__sbNet) return;
    window.__sbNet = 1;

    var fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
    var csi = new CSInterface();
    var IS_WIN = "win32" === process.platform;

    var extRoot = (function () {
        try {
            var p = decodeURIComponent(window.location.pathname);
            IS_WIN && /^\/[a-zA-Z]:/.test(p) && (p = p.slice(1));
            return path.dirname(p);
        } catch (e) { return ""; }
    })();
    var PY_SCRIPT = path.join(extRoot, "js", "sbtrack.py");
    var JSX_FILE = path.join(extRoot, "jsx", "net.jsx").replace(/\\/g, "/");
    var VENV = path.join(os.homedir(), ".sb_track_venv");
    var VPY = path.join(VENV, IS_WIN ? "Scripts" : "bin", IS_WIN ? "python.exe" : "python3");

    // ---------------------------------------------------------------- أدوات عامة
    function $(id) { return document.getElementById(id); }
    function ls(k, d) { try { var v = localStorage.getItem("sb.net." + k); return v == null ? d : v; } catch (e) { return d; } }
    function lsSet(k, v) { try { localStorage.setItem("sb.net." + k, String(v)); } catch (e) {} }
    function log(msg, cls) {
        var box = $("sn-log");
        if (!box) return;
        var d = document.createElement("div");
        d.className = cls === "e" ? "sn-e" : cls === "w" ? "sn-w" : cls === "ok" ? "sn-ok" : "muted";
        d.textContent = msg;
        box.insertBefore(d, box.firstChild);
        while (box.childNodes.length > 40) box.removeChild(box.lastChild);
    }
    function fmt(sec) {
        if (sec == null || !isFinite(sec)) return "";
        var m = Math.floor(sec / 60), s = sec - 60 * m;
        return m + ":" + (s < 10 ? "0" : "") + s.toFixed(1);
    }

    // بريمير بيخرب أي حرف مش إنجليزي بيمر بـ evalScript — منحوّله لـ \uXXXX (نفس طريقة main.js)
    function esc(v) {
        return JSON.stringify(v).replace(/[\u007f-\uffff]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); });
    }
    function jsx(fn, arg) {
        return new Promise(function (res) {
            var done = false;
            var call = "$.evalFile(new File(" + esc(JSX_FILE) + "));" + fn + "(" + (arg === undefined ? "" : esc(arg)) + ")";
            var to = setTimeout(function () { done || (done = true, res({ ok: false, error: "بريمير ما رد خلال 20 ثانية." })); }, 20000);
            try {
                csi.evalScript(call, function (r) {
                    if (done) return;
                    done = true; clearTimeout(to);
                    try { res(JSON.parse(r)); } catch (e) { res({ ok: false, error: "رد غير متوقع من بريمير: " + String(r).slice(0, 200) }); }
                });
            } catch (e) { done = true; clearTimeout(to); res({ ok: false, error: "evalScript: " + (e.message || e) }); }
        });
    }

    var running = null; // العملية الشغالة حالياً (عشان زر الإلغاء)
    function run(cmd, args, onLine) {
        return new Promise(function (resolve, reject) {
            var env = Object.assign({}, process.env, {
                PATH: (IS_WIN ? "" : "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:") + (process.env.PATH || ""),
                PYTHONIOENCODING: "utf-8", PIP_DISABLE_PIP_VERSION_CHECK: "1", HOMEBREW_NO_AUTO_UPDATE: "1"
            });
            var p;
            try { p = cp.spawn(cmd, args, { env: env, windowsHide: true }); } catch (e) { return reject(e); }
            running = p;
            var out = "", tail = "", part = "";
            function feed(chunk, isOut) {
                var s = chunk.toString();
                tail = (tail + s).slice(-2000);
                if (isOut) out += s;
                part += s;
                var lines = part.split(/\r?\n/); part = lines.pop();
                lines.forEach(function (ln) { ln && onLine && onLine(ln); });
            }
            p.stdout.on("data", function (c) { feed(c, true); });
            p.stderr.on("data", function (c) { feed(c, false); });
            p.on("error", function (e) { running = null; reject(e); });
            p.on("close", function (code) {
                running = null;
                if (code === 0) resolve(out);
                else { var e = new Error(code === null ? "انلغت العملية." : tail.split(/\r?\n/).filter(Boolean).slice(-4).join("\n")); e.out = out; reject(e); }
            });
        });
    }
    function lastJson(out) {
        var lines = String(out || "").split(/\r?\n/).filter(function (l) { return /^\s*\{/.test(l); });
        for (var i = lines.length - 1; i >= 0; i--) { try { return JSON.parse(lines[i]); } catch (e) {} }
        return null;
    }
    async function py(args, onProgress) {
        var out;
        try {
            out = await run(VPY, ["-u", PY_SCRIPT].concat(args), function (ln) {
                var m = /^PROGRESS\s+([\d.]+)/.exec(ln);
                if (m && onProgress) onProgress(Number(m[1]));
            });
        } catch (e) {
            var j0 = lastJson(e.out);
            throw new Error(j0 && j0.error ? j0.error : e.message);
        }
        var j = lastJson(out);
        if (!j) throw new Error("محرك التتبع ما رجّع نتيجة.");
        if (!j.ok) throw new Error(j.error || "فشل غير معروف");
        return j;
    }

    // ---------------------------------------------------------------- تثبيت المحرك
    function exists(p) { try { return fs.existsSync(p); } catch (e) { return false; } }
    async function pyVersionOk(cmd, pre) {
        try {
            var o = await run(cmd, (pre || []).concat(["-c", "import sys;print('%d.%d'%sys.version_info[:2])"]));
            var m = /(\d+)\.(\d+)/.exec(o);
            return m && (Number(m[1]) > 3 || (Number(m[1]) === 3 && Number(m[2]) >= 9));
        } catch (e) { return false; }
    }
    async function findBasePython() {
        var c = [];
        if (IS_WIN) {
            var la = process.env.LOCALAPPDATA || "";
            ["313", "312", "311", "310", "39"].forEach(function (v) {
                c.push({ cmd: path.join(la, "Programs", "Python", "Python" + v, "python.exe") });
                c.push({ cmd: "C:\\Program Files\\Python" + v + "\\python.exe" });
            });
            c.push({ cmd: "py", pre: ["-3"] });
            c.push({ cmd: "python" });
        } else {
            ["/opt/homebrew/bin/python3", "/usr/local/bin/python3"].forEach(function (p) { c.push({ cmd: p }); });
            try {
                var fw = "/Library/Frameworks/Python.framework/Versions";
                fs.readdirSync(fw).sort().reverse().forEach(function (v) { c.push({ cmd: path.join(fw, v, "bin", "python3") }); });
            } catch (e) {}
            c.push({ cmd: "/usr/bin/python3" });
        }
        for (var i = 0; i < c.length; i++) {
            if (path.isAbsolute(c[i].cmd) && !exists(c[i].cmd)) continue;
            if (await pyVersionOk(c[i].cmd, c[i].pre)) return c[i];
        }
        return null;
    }
    var engineOk = false;
    async function checkEngine(quiet) {
        engineOk = false;
        if (!exists(PY_SCRIPT)) { setEnv("ملف المحرك js/sbtrack.py مش موجود بمجلد الإضافة. اعمل «تحقق من تحديث».", "e", false); return false; }
        if (!exists(VPY)) { setEnv("أداة التتبع (Python + OpenCV) مش مثبتة على هاد الجهاز بعد.", "w", true); return false; }
        try {
            var j = await py(["check"]);
            engineOk = true;
            setEnv("✓ محرك التتبع جاهز (OpenCV " + j.cv + ")", "ok", false);
            return true;
        } catch (e) {
            setEnv("محرك التتبع موجود بس فيه مشكلة: " + e.message.slice(0, 160) + " — أعد التثبيت.", "w", true);
            return false;
        }
    }
    function setEnv(msg, cls, showInstall) {
        var s = $("sn-env"); if (s) { s.textContent = msg; s.className = cls === "ok" ? "sn-ok" : cls === "e" ? "sn-e" : "sn-w"; }
        var b = $("sn-install"); if (b) b.hidden = !showInstall;
    }
    async function install() {
        var btn = $("sn-install");
        btn.disabled = true;
        var step = function (m) { setEnv("جارِ التثبيت: " + m, "w", true); };
        try {
            step("البحث عن Python…");
            var base = await findBasePython();
            if (!base) {
                if (IS_WIN) {
                    step("تثبيت Python عبر winget (مرة واحدة)…");
                    try { await run("winget", ["install", "-e", "--id", "Python.Python.3.12", "--silent", "--accept-package-agreements", "--accept-source-agreements"]); } catch (e) {}
                } else {
                    var brew = ["/opt/homebrew/bin/brew", "/usr/local/bin/brew"].filter(exists)[0];
                    if (brew) { step("تثبيت Python عبر Homebrew (مرة واحدة)…"); await run(brew, ["install", "python@3.12"]); }
                }
                base = await findBasePython();
            }
            if (!base) throw new Error(IS_WIN ? "ما لقيت Python 3.9 أو أحدث. نزّله من python.org (فعّل خيار Add to PATH) وأعد الضغط." : "ما لقيت Python 3.9 أو أحدث. نزّله من python.org وأعد الضغط.");
            if (!exists(VPY)) {
                step("إنشاء بيئة خاصة بالتتبع…");
                await run(base.cmd, (base.pre || []).concat(["-m", "venv", VENV]));
            }
            step("تحضير pip…");
            await run(VPY, ["-m", "pip", "install", "--upgrade", "pip"]);
            step("تنزيل OpenCV (حوالي 50 ميغا)…");
            await run(VPY, ["-m", "pip", "install", "--upgrade", "numpy", "opencv-contrib-python-headless"], function (ln) { step("OpenCV — " + ln.slice(0, 70)); });
            await checkEngine();
            engineOk && log("✓ تم تثبيت أداة التتبع.", "ok");
        } catch (e) {
            setEnv("فشل التثبيت: " + String(e.message || e).slice(0, 300), "e", true);
        } finally { btn.disabled = false; }
    }

    // ---------------------------------------------------------------- الحالة
    var S = {
        clip: null,      // معلومات الكليب من بريمير
        frameImg: null,  // صورة الفريم المختار لرسم المربع
        frameT: null,    // وقته (ثواني ميديا)
        box: null,       // [x,y,w,h] نسبي
        track: null,     // نتيجة التتبع {fps,w,h,frames[],thumbs[]}
        thumbImgs: {},
        calc: null,      // نتيجة حساب المسار الحالي
        tmp: null,
        orig: null
    };
    function tmpDir() {
        if (!S.tmp) { S.tmp = path.join(os.tmpdir(), "sb_net_" + Date.now()); try { fs.mkdirSync(S.tmp, { recursive: true }); } catch (e) {} }
        return S.tmp;
    }

    // ---------------------------------------------------------------- الواجهة
    var CSS = "" +
        "#view-net .sn-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:6px 0}" +
        "#view-net .sn-row label{display:flex;gap:6px;align-items:center;font-size:12px}" +
        "#view-net .sn-grid{display:grid;grid-template-columns:auto 1fr auto;gap:6px 8px;align-items:center;font-size:12px;margin:6px 0}" +
        "#view-net .sn-grid input[type=range]{width:100%}" +
        "#view-net .sn-v{min-width:44px;text-align:center;color:var(--muted)}" +
        "#view-net canvas{display:block;background:#000;border:1px solid var(--line);border-radius:8px;max-width:100%}" +
        "#sn-draw{cursor:crosshair;width:100%}" +
        "#view-net .sn-prev{display:flex;gap:8px;align-items:flex-start}" +
        "#sn-full{flex:1;min-width:0;width:100%}" +
        "#sn-out{width:30%;flex:none}" +
        "#view-net .sn-ok{color:var(--ok);font-size:12px}#view-net .sn-w{color:var(--warn);font-size:12px}#view-net .sn-e{color:var(--err);font-size:12px}" +
        "#sn-log{max-height:160px;overflow:auto;margin-top:6px}#sn-log div{padding:2px 0;border-bottom:1px solid var(--line)}" +
        "#sn-lost .sn-lr{display:flex;gap:6px;align-items:center;font-size:12px;margin:3px 0}" +
        "#view-net .sn-hint{font-size:11px;color:var(--muted);margin:4px 0}" +
        "#view-net .sn-tag{display:inline-block;font-size:10px;padding:1px 6px;border-radius:6px;background:var(--accent);color:var(--on-accent);margin-inline-start:6px;vertical-align:middle}";

    var HTML = '' +
        '<div class="step"><div class="num">١</div><div class="body"><h2>الكليب<span class="sn-tag">تجريبي</span></h2>' +
        '<div class="sn-hint">حط فيديو المذيع (FHD) على سيكونس الريل، كليك عليه مرة على التايم لاين، وبعدين اضغط الزر.</div>' +
        '<div class="sn-row"><button class="pill primary" id="sn-read">اقرأ الكليب المحدد</button><span id="sn-clip" class="muted"></span></div>' +
        '<div class="sn-row"><span id="sn-env" class="muted">جارِ فحص محرك التتبع…</span><button class="pill" id="sn-install" hidden>⬇ ثبّت أداة التتبع</button></div>' +
        '</div></div>' +

        '<div class="step"><div class="num">٢</div><div class="body"><h2>حدد المذيع</h2>' +
        '<div class="sn-hint">اختار فريم واضح فيه المذيع، وارسم مربع حوالين وجهه وكتافه (مش الجسم كامل، ولا الخلفية).</div>' +
        '<div class="sn-grid"><span>الفريم</span><input type="range" id="sn-ft" min="0" max="1" step="0.04" value="0"><span class="sn-v" id="sn-ftv"></span></div>' +
        '<canvas id="sn-draw" width="640" height="360"></canvas>' +
        '<div class="sn-row"><button class="pill" id="sn-ph">الفريم عند رأس التشغيل</button>' +
        '<label>الدقة <select id="sn-q"><option value="480">سريع</option><option value="640">متوازن</option><option value="960">دقيق</option></select></label></div>' +
        '<div class="sn-row"><button class="pill primary" id="sn-track">▶ ابدأ التتبع</button><button class="pill" id="sn-fix" disabled title="يعيد تتبع اللقطة اللي فيها هالفريم بالمربع الجديد">صحّح هاللقطة من هالفريم</button><button class="pill danger" id="sn-cancel" hidden>إلغاء</button></div>' +
        '<div class="pbar" id="sn-bar" hidden><div class="pbar-fill" id="sn-bar-fill" style="width:0"></div></div>' +
        '<div id="sn-lost"></div>' +
        '</div></div>' +

        '<div class="step"><div class="num">٣</div><div class="body"><h2>الإطار والحركة</h2>' +
        '<div class="sn-prev"><canvas id="sn-full" width="480" height="270"></canvas><canvas id="sn-out" width="135" height="240"></canvas></div>' +
        '<div class="sn-grid"><button class="pill" id="sn-play">▶</button><input type="range" id="sn-scrub" min="0" max="1" step="0.01" value="0"><span class="sn-v" id="sn-scrubv"></span></div>' +
        '<div class="sn-grid">' +
        '<span>زوم إضافي</span><input type="range" id="sn-zoom" min="100" max="250" step="1"><span class="sn-v" id="sn-zoomv"></span>' +
        '<span>مكان المذيع ↔</span><input type="range" id="sn-tx" min="20" max="80" step="1"><span class="sn-v" id="sn-txv"></span>' +
        '<span>مكان المذيع ↕</span><input type="range" id="sn-ty" min="20" max="80" step="1"><span class="sn-v" id="sn-tyv"></span>' +
        '<span>النعومة</span><input type="range" id="sn-smooth" min="0" max="2" step="0.05"><span class="sn-v" id="sn-smoothv"></span>' +
        '<span>منطقة الثبات</span><input type="range" id="sn-dz" min="0" max="25" step="0.5"><span class="sn-v" id="sn-dzv"></span>' +
        '</div>' +
        '<div class="sn-row"><label>اتجاه اللحاق <select id="sn-axes"><option value="xy">أفقي وعمودي</option><option value="x">أفقي بس</option><option value="y">عمودي بس</option></select></label>' +
        '<label>الكيفريمات <select id="sn-tol"><option value="f1">كل فريم (الأنعم)</option><option value="f2">كل فريمين</option><option value="rdp">مبسّطة (أقل عدد)</option></select></label>' +
        '<label>اهتزاز الكاميرا <select id="sn-stab"><option value="0">ما في اهتزاز — كاميرا ستوديو/افتراضية (الأنعم)</option><option value="0.35">كاميرا محمولة: تثبيت خفيف</option><option value="0.7">كاميرا محمولة: تثبيت متوسط</option><option value="1.4">كاميرا محمولة: تثبيت قوي</option></select></label></div>' +
        '<div class="sn-hint">تثبيت الاهتزاز: بيلغي رجفة إيد المصوّر (الخلفية كلها بترجف)، لأن الزوم بيكبّر الرجفة. لو ظل في رجفة فوق وتحت، زيد الزوم الإضافي شوي (مثلاً 108%) عشان يصير في مساحة يتحرك فيها.</div><div class="sn-hint">النعومة: كل ما زادت، حركة الكاميرا بتصير أهدى وأبطأ. منطقة الثبات: الكادر ما بيتحرك إلا إذا طلع المذيع عن هالمسافة من النص (متل مصوّر حقيقي، مش لاحقه بكل حركة).</div>' +
        '<div class="sn-row muted" id="sn-stats"></div>' +
        '</div></div>' +

        '<div class="step"><div class="num">٤</div><div class="body"><h2>تطبيق</h2>' +
        '<div class="sn-row"><label><input type="checkbox" id="sn-razor" checked> قص الكليب عند كل تغيير لقطة</label></div>' +
        '<div class="sn-row"><button class="pill primary" id="sn-apply" disabled>طبّق على الكليب</button><button class="pill" id="sn-reset" disabled>رجّع الكليب لأصله</button></div>' +
        '<div class="sn-hint">بيحط كيفريمات Position (وقيمة Scale) على الكليب نفسه. لازم يكون «Scale to Frame Size» مطفي على الكليب.</div>' +
        '<div id="sn-log"></div>' +
        '</div></div>';

    // نسخ «الخام فقط» (كيمو القديمة) ما فيها شريط تبويبات (#modes) أصلاً — منبني شريط صغير فيه «خام» و«شبكات»
    var fbBar = null, fbHidden = [];
    function buildBar() {
        var hdr = document.querySelector("header");
        var bar = document.createElement("div");
        bar.id = "modes";
        var b0 = document.createElement("button");
        b0.setAttribute("data-mode", "main"); b0.textContent = "خام"; b0.className = "on";
        bar.appendChild(b0);
        if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(bar, hdr.nextSibling);
        else document.body.insertBefore(bar, document.body.firstChild);
        b0.addEventListener("click", function () {
            fbHidden.forEach(function (x) { x.el.style.display = x.d; }); fbHidden = [];
            Array.prototype.forEach.call(bar.querySelectorAll("button"), function (b) { b.classList.toggle("on", b === b0); });
        });
        try { document.documentElement.classList.add("sb-ready"); } catch (e) {}
        fbBar = bar;
        return bar;
    }
    function mount(fallback) {
        var modes = $("modes");
        if (!modes && !fallback) return false;
        if (!modes) modes = buildBar();
        var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
        var btn = document.createElement("button");
        btn.setAttribute("data-mode", "net");
        btn.textContent = "شبكات";
        var q = modes.querySelector('button[data-mode="quote"]');
        q && q.nextSibling ? modes.insertBefore(btn, q.nextSibling) : modes.appendChild(btn);

        var ref = fbBar ? null : ($("view-quote") || $("view-raw") || $("view-vg"));
        var view = document.createElement("section");
        view.id = "view-net"; view.hidden = true; view.innerHTML = HTML;
        if (ref && ref.parentNode) ref.parentNode.insertBefore(view, ref.nextSibling);
        else if (fbBar) fbBar.parentNode.appendChild(view);
        else document.body.appendChild(view);

        function others(show) {
            ["vg", "reel", "raw", "quote"].forEach(function (m) { var v = $("view-" + m); v && (v.hidden = true); });
            if (fbBar && !fbHidden.length) {
                // بدون تبويبات: منخبي كل محتوى الصفحة اللي تحت الشريط (وبيرجع لما يكبس «خام»)
                var sib = fbBar.nextElementSibling;
                for (; sib; sib = sib.nextElementSibling) {
                    if (sib === view || /^(SCRIPT|STYLE|LINK)$/.test(sib.tagName)) continue;
                    fbHidden.push({ el: sib, d: sib.style.display }); sib.style.display = "none";
                }
            }
            Array.prototype.forEach.call(modes.querySelectorAll("button"), function (b) { b.classList.toggle("on", b === btn); });
        }
        btn.addEventListener("click", function () { others(); view.hidden = false; });
        // ظاهر للكل (بدون كلمة سر ولا حركة تفعيل)
        btn.hidden = false;
        Array.prototype.forEach.call(modes.querySelectorAll("button"), function (b) {
            if (b !== btn) b.addEventListener("click", function () { view.hidden = true; btn.classList.remove("on"); });
        });
        bind();
        checkEngine(true);
        return true;
    }

    // ---------------------------------------------------------------- رسم المربع
    var drawCv, dctx, drag = null;
    function drawFrame() {
        if (!drawCv) return;
        var img = S.frameImg;
        if (img) {
            drawCv.width = img.naturalWidth; drawCv.height = img.naturalHeight;
            dctx.drawImage(img, 0, 0);
        } else {
            dctx.fillStyle = "#000"; dctx.fillRect(0, 0, drawCv.width, drawCv.height);
            dctx.fillStyle = "#777"; dctx.font = "16px sans-serif"; dctx.textAlign = "center";
            dctx.fillText("اقرأ الكليب أولاً", drawCv.width / 2, drawCv.height / 2);
            return;
        }
        var b = drag ? drag.box : S.box;
        if (b) {
            var W = drawCv.width, H = drawCv.height, lw = Math.max(2, W / 300);
            dctx.fillStyle = "rgba(0,0,0,.45)";
            dctx.fillRect(0, 0, W, b[1] * H); dctx.fillRect(0, (b[1] + b[3]) * H, W, H);
            dctx.fillRect(0, b[1] * H, b[0] * W, b[3] * H); dctx.fillRect((b[0] + b[2]) * W, b[1] * H, W, b[3] * H);
            dctx.strokeStyle = "#3dd68c"; dctx.lineWidth = lw;
            dctx.strokeRect(b[0] * W, b[1] * H, b[2] * W, b[3] * H);
            dctx.beginPath(); var cx = (b[0] + b[2] / 2) * W, cy = (b[1] + b[3] / 2) * H;
            dctx.moveTo(cx - 3 * lw, cy); dctx.lineTo(cx + 3 * lw, cy); dctx.moveTo(cx, cy - 3 * lw); dctx.lineTo(cx, cy + 3 * lw); dctx.stroke();
        }
    }
    function evPt(e) {
        var r = drawCv.getBoundingClientRect();
        return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))];
    }
    function bindDraw() {
        drawCv = $("sn-draw"); dctx = drawCv.getContext("2d");
        drawCv.addEventListener("mousedown", function (e) {
            if (!S.frameImg) return;
            var p = evPt(e); drag = { a: p, box: null };
        });
        window.addEventListener("mousemove", function (e) {
            if (!drag) return;
            var p = evPt(e), a = drag.a;
            drag.box = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.abs(p[0] - a[0]), Math.abs(p[1] - a[1])];
            drawFrame();
        });
        window.addEventListener("mouseup", function () {
            if (!drag) return;
            if (drag.box && drag.box[2] > 0.01 && drag.box[3] > 0.01) S.box = drag.box;
            drag = null; drawFrame();
        });
    }
    function loadImg(file) {
        return new Promise(function (res, rej) {
            var im = new Image();
            im.onload = function () { res(im); };
            im.onerror = function () { rej(new Error("تعذّر عرض الصورة")); };
            im.src = "file://" + (IS_WIN ? "/" : "") + file.replace(/\\/g, "/") + "?" + Date.now();
        });
    }
    var frameReq = 0;
    async function grabFrame(t) {
        if (!S.clip || !engineOk) return;
        var my = ++frameReq;
        var f = path.join(tmpDir(), "frame_" + my + ".jpg");
        $("sn-ftv").textContent = fmt(t - S.clip.inPoint);
        try {
            await py(["frame", S.clip.path, String(t), f, "960"]);
            if (my !== frameReq) return;
            S.frameImg = await loadImg(f); S.frameT = t;
            drawFrame();
        } catch (e) { log("تعذّر جلب الفريم: " + e.message, "e"); }
    }

    // ---------------------------------------------------------------- قراءة الكليب
    function clipMsg(msg, cls) {
        var el = $("sn-clip");
        el.textContent = msg; el.className = cls === "e" ? "sn-e" : cls === "w" ? "sn-w" : cls === "ok" ? "sn-ok" : "muted";
        cls && cls !== "muted" && log(msg, cls);
    }
    async function readClip() {
        clipMsg("جارِ قراءة الكليب من بريمير…", "muted");
        if (!exists(JSX_FILE)) return clipMsg("ملف jsx/net.jsx مش موجود بمجلد الإضافة — اعمل «تحقق من تحديث».", "e");
        var c = await jsx("sbn_clipInfo");
        if (!c || !c.ok) return clipMsg(c && c.error || "تعذّر قراءة الكليب", "e");
        if (Math.abs(c.speed - 1) > 0.001 || c.reversed) return clipMsg("الكليب عليه تغيير سرعة (" + Math.round(c.speed * 100) + "%). التتبع حالياً بيشتغل على كليبات بسرعة 100% بس.", "e");
        S.clip = c; S.track = null; S.calc = null; S.box = null; S.thumbImgs = {};
        S.orig = { pos: c.pos, scale: c.scale };
        lsSet("orig." + (c.nodeId || c.path), JSON.stringify(S.orig));
        if (!c.mediaW || !c.mediaH) {
            try { var inf = await py(["info", c.path]); c.mediaW = inf.w; c.mediaH = inf.h; } catch (e) {}
        }
        clipMsg(c.name + " — " + c.mediaW + "×" + c.mediaH + " على " + c.seqW + "×" + c.seqH + " — مدته " + fmt(c.outPoint - c.inPoint), "ok");
        c.keyed && log("تنبيه: الكليب عليه كيفريمات Position من قبل، رح تنمسح لما تطبّق.", "w");
        var ft = $("sn-ft");
        ft.min = c.inPoint; ft.max = Math.max(c.inPoint, c.outPoint - 1 / c.fps); ft.step = 1 / c.fps;
        var t = c.inPoint + (c.playhead - c.start);
        if (!(c.playhead >= c.start && c.playhead < c.end)) t = c.inPoint;
        ft.value = t;
        $("sn-apply").disabled = true; $("sn-fix").disabled = true; $("sn-reset").disabled = false;
        $("sn-lost").innerHTML = "";
        if (!engineOk) await checkEngine();
        await grabFrame(t);
        drawPreview();
    }

    // ---------------------------------------------------------------- التتبع
    async function doTrack(fromHere) {
        if (!S.clip) return log("اقرأ الكليب أولاً.", "w");
        if (!engineOk) return log("ثبّت أداة التتبع أولاً.", "w");
        if (!S.box) return log("ارسم مربع حوالين المذيع على الفريم أولاً.", "w");
        var c = S.clip, t1 = c.outPoint - 1 / c.fps, t0 = c.inPoint;
        var out = path.join(tmpDir(), "track_" + Date.now() + ".json");
        var cfg = { video: c.path, t0: t0, t1: t1, tInit: S.frameT, box: S.box, analysis: Number($("sn-q").value), thumbs: path.join(tmpDir(), "th"), thumbEvery: 0.2, out: out };
        if (fromHere && S.track && S.track.shots) {
            // تصحيح: منعيد تتبع اللقطة اللي فيها هالفريم بس، بالمربع الجديد
            var fpsV = S.track.fps;
            cfg.shots = S.track.shots.map(function (sh) { return [Math.round(sh.t0 * fpsV), Math.round(sh.t1 * fpsV)]; });
            cfg.only = true;
        }
        var cfgFile = path.join(tmpDir(), "cfg.json");
        fs.writeFileSync(cfgFile, JSON.stringify(cfg), "utf8");
        var bar = $("sn-bar"), fill = $("sn-bar-fill");
        bar.hidden = false; fill.style.width = "0";
        $("sn-track").disabled = true; $("sn-fix").disabled = true; $("sn-cancel").hidden = false;
        var t = Date.now();
        try {
            var j = await py(["track", cfgFile], function (p) { fill.style.width = Math.round(p * 100) + "%"; });
            var data = JSON.parse(fs.readFileSync(out, "utf8"));
            if (cfg.only && S.track) {
                // دمج: منستبدل فريمات هاللقطة بس
                var nsh = data.shots[0], a = nsh.t0 - 1e-4, b = nsh.t1 + 1e-4;
                S.track.frames = S.track.frames.filter(function (f) { return f.t < a || f.t > b; }).concat(data.frames).sort(function (x, y) { return x.t - y.t; });
                S.track.shots.forEach(function (sh) { if (Math.abs(sh.t0 - nsh.t0) < 1e-3) { sh.mode = "track"; sh.user = ""; } });
            } else S.track = data;
            S.thumbImgs = {};
            log("✓ خلص التتبع: " + j.count + " فريم في " + Math.round((Date.now() - t) / 1000) + " ث — " + (j.shots || 1) + " لقطة" + (j.skipped ? " (" + j.skipped + " منها بدون المذيع، تجاوزتها)" : "") + (j.lost ? " — ضاع بـ " + j.lost + " فريم (شوف القائمة)." : "."), j.lost ? "w" : "ok");
            listLost();
            var sc = $("sn-scrub"); sc.min = c.inPoint; sc.max = t1; sc.step = 0.04; sc.value = S.frameT;
            recalc();
            $("sn-apply").disabled = false; $("sn-fix").disabled = false;
        } catch (e) {
            log("فشل التتبع: " + e.message, "e");
        } finally {
            bar.hidden = true; $("sn-track").disabled = false; $("sn-cancel").hidden = true;
            if (S.track) $("sn-fix").disabled = false;
        }
    }
    function listLost() {
        var box = $("sn-lost"); box.innerHTML = "";
        if (!S.track) return;
        var shots = S.track.shots || [];
        if (shots.length > 1) {
            var hh = document.createElement("div"); hh.className = "muted";
            hh.textContent = "اللقطات (الكليب بينقص عند كل لقطة لما تطبّق). اللي بدون المذيع بيضل كادرها ثابت بالنص:";
            box.appendChild(hh);
            shots.forEach(function (sh, k) {
                var row = document.createElement("div"); row.className = "sn-lr";
                row.innerHTML = '<b></b><span></span><select><option value="track">تتبع المذيع</option><option value="skip">تجاوز (ثابت بالنص)</option></select><button class="link">روح لهون</button>';
                row.children[0].textContent = "لقطة " + (k + 1);
                row.children[1].textContent = fmt(sh.t0 - S.clip.inPoint) + " ← " + fmt(sh.t1 - S.clip.inPoint) + (sh.mode === "skip" ? " — ما لقيت المذيع" : "");
                var sel = row.children[2];
                sel.value = sh.user || sh.mode;
                sel.onchange = function () {
                    if (this.value === "track" && sh.mode === "skip") {
                        this.value = "skip";
                        log("هاللقطة ما انتتبعت. روح عليها، ارسم مربع حوالين المذيع، واضغط «صحّح من هالفريم».", "w");
                        $("sn-ft").value = sh.t0; grabFrame(sh.t0);
                        return;
                    }
                    sh.user = this.value; recalc();
                };
                row.children[3].onclick = function () { $("sn-ft").value = sh.t0; grabFrame(sh.t0); $("sn-scrub").value = sh.t0; drawPreview(); };
                box.appendChild(row);
            });
        }
        var fr = S.track.frames, ranges = [], cur = null;
        fr.forEach(function (f) {
            if (f.st === "skip") { if (cur) { cur.n >= 3 && ranges.push(cur); cur = null; } return; }
            if (f.st === "lost") { if (!cur) cur = { a: f.t, b: f.t, n: 0 }; cur.b = f.t; cur.n++; }
            else if (cur) { cur.n >= 3 && ranges.push(cur); cur = null; }
        });
        cur && cur.n >= 3 && ranges.push(cur);
        if (!ranges.length) return;
        var h = document.createElement("div"); h.className = "sn-w";
        h.textContent = "أماكن ضاع فيها التتبع (الحركة فيها مقدّرة). ارسم مربع جديد عندها واضغط «صحّح»:";
        box.appendChild(h);
        ranges.slice(0, 12).forEach(function (r) {
            var row = document.createElement("div"); row.className = "sn-lr";
            row.innerHTML = '<span></span><button class="link">روح لهون</button>';
            row.firstChild.textContent = fmt(r.a - S.clip.inPoint) + " ← " + fmt(r.b - S.clip.inPoint);
            row.lastChild.onclick = function () {
                $("sn-ft").value = r.a; grabFrame(r.a);
                jsx("sbn_seek", S.clip.start + (r.a - S.clip.inPoint));
            };
            box.appendChild(row);
        });
    }

    // ---------------------------------------------------------------- حساب المسار
    function settings() {
        return {
            zoom: Number($("sn-zoom").value) / 100,
            tx: Number($("sn-tx").value) / 100, ty: Number($("sn-ty").value) / 100,
            smooth: Number($("sn-smooth").value), dz: Number($("sn-dz").value) / 100,
            axes: $("sn-axes").value, tol: $("sn-tol").value, stab: Number($("sn-stab").value)
        };
    }
    function interpMissing(a, ok) {
        var n = a.length, i, j, k, out = a.slice();
        var first = -1; for (i = 0; i < n; i++) if (ok[i]) { first = i; break; }
        if (first < 0) return out;
        for (i = 0; i < first; i++) out[i] = a[first];
        for (i = first; i < n;) {
            if (ok[i]) { i++; continue; }
            j = i; while (j < n && !ok[j]) j++;
            var L = out[i - 1];
            if (j >= n) { for (k = i; k < n; k++) out[k] = L; break; }
            var R = a[j];
            for (k = i; k < j; k++) out[k] = L + (R - L) * (k - i + 1) / (j - i + 1);
            i = j;
        }
        return out;
    }
    function median(a, r) {
        var n = a.length, out = new Array(n);
        for (var i = 0; i < n; i++) {
            var w = a.slice(Math.max(0, i - r), Math.min(n, i + r + 1)).sort(function (x, y) { return x - y; });
            out[i] = w[w.length >> 1];
        }
        return out;
    }
    function gauss(a, sigma) {
        if (!(sigma > 0.3)) return a.slice();
        var r = Math.ceil(sigma * 3), k = [], i, j;
        for (i = -r; i <= r; i++) k.push(Math.exp(-(i * i) / (2 * sigma * sigma)));
        var n = a.length, out = new Array(n);
        for (i = 0; i < n; i++) {
            var s = 0, ws = 0;
            for (j = -r; j <= r; j++) { var q = i + j; if (q < 0 || q >= n) continue; s += a[q] * k[j + r]; ws += k[j + r]; }
            out[i] = s / ws;
        }
        return out;
    }
    function deadZone(a, dz) {
        if (!(dz > 0)) return a.slice();
        var c = a[0], out = new Array(a.length);
        for (var i = 0; i < a.length; i++) {
            var d = a[i] - c;
            if (d > dz) c = a[i] - dz; else if (d < -dz) c = a[i] + dz;
            out[i] = c;
        }
        return out;
    }
    // تبسيط المسار (Douglas–Peucker على الزمن): بيشيل الكيفريمات اللي الخط بين جيرانها بيمر قريب منها
    function simplify(ts, xs, ys, tol) {
        var n = ts.length, keep = new Uint8Array(n);
        keep[0] = keep[n - 1] = 1;
        var stack = [[0, n - 1]];
        while (stack.length) {
            var seg = stack.pop(), a = seg[0], b = seg[1], best = -1, bi = -1;
            for (var i = a + 1; i < b; i++) {
                var f = (ts[i] - ts[a]) / ((ts[b] - ts[a]) || 1);
                var d = Math.max(Math.abs(xs[a] + (xs[b] - xs[a]) * f - xs[i]), Math.abs(ys[a] + (ys[b] - ys[a]) * f - ys[i]));
                if (d > best) { best = d; bi = i; }
            }
            if (best > tol) { keep[bi] = 1; stack.push([a, bi], [bi, b]); }
        }
        var out = [];
        for (var k = 0; k < n; k++) keep[k] && out.push(k);
        return out;
    }
    function lerpAt(ts, a, t) {
        var lo = 0, hi = ts.length - 1;
        if (t <= ts[0]) return a[0];
        if (t >= ts[hi]) return a[hi];
        while (hi - lo > 1) { var m = (lo + hi) >> 1; ts[m] <= t ? lo = m : hi = m; }
        var f = (t - ts[lo]) / ((ts[hi] - ts[lo]) || 1);
        return a[lo] + (a[hi] - a[lo]) * f;
    }
    function recalc() {
        var tr = S.track, c = S.clip;
        var st = settings();
        ["zoom", "tx", "ty", "smooth", "dz"].forEach(function (k) { lsSet(k, $("sn-" + k).value); });
        lsSet("axes", st.axes); lsSet("tol2", st.tol); lsSet("stab3", st.stab);
        $("sn-zoomv").textContent = Math.round(st.zoom * 100) + "%";
        $("sn-txv").textContent = Math.round(st.tx * 100) + "%";
        $("sn-tyv").textContent = Math.round(st.ty * 100) + "%";
        $("sn-smoothv").textContent = st.smooth.toFixed(2) + "ث";
        $("sn-dzv").textContent = st.dz ? (st.dz * 100).toFixed(1) + "%" : "بدون";
        if (!tr || !c) return;

        var fr = tr.frames, N = fr.length;
        var W = c.seqW, H = c.seqH, w = c.mediaW || tr.w, h = c.mediaH || tr.h;
        var s = Math.max(W / w, H / h) * st.zoom;
        var xmin = W - s * w / 2, xmax = s * w / 2, ymin = H - s * h / 2, ymax = s * h / 2;
        function clx(x) { return xmin > xmax ? W / 2 : Math.min(xmax, Math.max(xmin, x)); }
        function cly(y) { return ymin > ymax ? H / 2 : Math.min(ymax, Math.max(ymin, y)); }
        function inset(a, lo, hi, m) { m = Math.min(m, Math.max(0, (hi - lo) / 2)); return lo > hi ? a : a.map(function (x) { return Math.min(hi - m, Math.max(lo + m, x)); }); }
        var AX = 0, AY = 0, lostN = 0;
        var px = new Array(N), pyv = new Array(N);

        // كل لقطة لحالها: النعومة والثبات والتثبيت ما بيعدّوا من لقطة للتانية (وإلا الكادر بيتحرك قبل القطع)
        segs().forEach(function (sg) {
            var f = fr.slice(sg.i0, sg.i1 + 1), n = f.length, i;
            if (sg.mode === "skip") {
                // لقطة بدون المذيع (فيديو منبثق): الكادر ثابت بالنص
                for (i = 0; i < n; i++) { px[sg.i0 + i] = clx(W / 2); pyv[sg.i0 + i] = cly(H / 2); }
                return;
            }
            var ok = f.map(function (x) { return x.st !== "lost" && x.cx != null; });
            lostN += ok.filter(function (x) { return !x; }).length;
            var u = median(interpMissing(f.map(function (x) { return x.cx == null ? 0.5 : x.cx; }), ok), 2);
            var v = median(interpMissing(f.map(function (x) { return x.cy == null ? 0.5 : x.cy; }), ok), 2);
            // حركة الكاميرا: مجموع إزاحة الخلفية من فريم لفريم. الرجفة = الحركة ناقص نسختها الناعمة.
            var jx = new Array(n), jy = new Array(n);
            if (st.stab > 0) {
                var dx = [], dy = [], ax = 0, ay = 0;
                f.forEach(function (x, k) { if (k) { ax += x.gx || 0; ay += x.gy || 0; } dx.push(ax); dy.push(ay); });
                var gsx = gauss(dx, st.stab * tr.fps), gsy = gauss(dy, st.stab * tr.fps);
                for (i = 0; i < n; i++) { jx[i] = dx[i] - gsx[i]; jy[i] = dy[i] - gsy[i]; }
            } else for (i = 0; i < n; i++) jx[i] = jy[i] = 0;
            // مكان المذيع بعد شيل الرجفة (هيك اللحاق ما بيتبع رجفة الكاميرا)
            u = u.map(function (x, k) { return x - jx[k]; });
            v = v.map(function (y, k) { return y - jy[k]; });
            var qx = u.map(function (q) { return clx(st.tx * W - s * (q * w - w / 2)); });
            var qy = v.map(function (q) { return cly(st.ty * H - s * (q * h - h / 2)); });
            var sig = st.smooth * tr.fps;
            qx = gauss(deadZone(qx, st.dz * W), sig);
            qy = gauss(deadZone(qy, st.dz * H), sig);
            if (st.axes === "x") { var my = qy.reduce(function (a, b) { return a + b; }, 0) / n; qy = qy.map(function () { return my; }); }
            if (st.axes === "y") { var mx = qx.reduce(function (a, b) { return a + b; }, 0) / n; qx = qx.map(function () { return mx; }); }
            // التثبيت: عكس الرجفة على الكليب كله، مع هامش عن الأطراف قد أكبر رجفة
            var ax2 = 0, ay2 = 0;
            for (i = 0; i < n; i++) { ax2 = Math.max(ax2, Math.abs(s * w * jx[i])); ay2 = Math.max(ay2, Math.abs(s * h * jy[i])); }
            AX = Math.max(AX, ax2); AY = Math.max(AY, ay2);
            qx = inset(qx, xmin, xmax, ax2); qy = inset(qy, ymin, ymax, ay2);
            for (i = 0; i < n; i++) { px[sg.i0 + i] = clx(qx[i] - s * w * jx[i]); pyv[sg.i0 + i] = cly(qy[i] - s * h * jy[i]); }
        });

        var ts = fr.map(function (f) { return f.t; });
        var keys = [], step = (st.tol === "f2" ? 2 : 1) / (c.fps || tr.fps), fdur = 1 / tr.fps;
        segs().forEach(function (sg) {
            var t0 = ts[sg.i0], tEnd = ts[sg.i1] + fdur - 1e-4;
            var sts = ts.slice(sg.i0, sg.i1 + 1), sx = px.slice(sg.i0, sg.i1 + 1), sy = pyv.slice(sg.i0, sg.i1 + 1);
            if (sg.mode === "skip" || st.tol === "rdp") {
                var idx = sg.mode === "skip" ? [0, sts.length - 1] : simplify(sts, sx, sy, 1.0);
                idx.forEach(function (i) { keys.push([sts[i], sx[i] / W, sy[i] / H]); });
                return;
            }
            // كيفريم على كل فريم من فريمات السيكونس بالضبط — مسافات متساوية بتعطي حركة ناعمة بدون تقطيع.
            // الأوقات محسوبة جوّا اللقطة بس، فما في خلط بين آخر فريم من لقطة وأول فريم من اللي بعدها.
            // الكيفريمات على فريمات السيكونس نفسها (محسوبة من بداية الكليب)، والقيمة = مكان الكادر للفريم
            // اللي بريمير بيعرضه من الفيديو بهاللحظة. لما يكون الفيديو 25 والسيكونس 30، بريمير بيكرر فريم كل 6؛
            // هيك الكادر كمان بيثبت على الفريم المكرر، بدل ما يتحرك والصورة واقفة (هاد اللي كان يعمل رجّة للخلف).
            var sf = c.fps || tr.fps, vf = tr.fps, base = c.inPoint || 0, sameRate = Math.abs(sf - vf) < 0.01;
            var kst = sameRate ? Math.round(step * sf) : 1;
            for (var m = Math.ceil((t0 - base) * sf - 1e-6); ; m += kst) {
                var tt = base + m / sf;
                if (tt >= tEnd) break;
                var tv = Math.floor(tt * vf + 1e-3) / vf;
                keys.push([tt, lerpAt(sts, sx, tv) / W, lerpAt(sts, sy, tv) / H]);
            }
            var lk = keys[keys.length - 1];
            if (lk[0] < ts[sg.i1] - 1e-6) keys.push([ts[sg.i1], sx[sx.length - 1] / W, sy[sy.length - 1] / H]);
        });
        var cuts = segs().slice(1).map(function (sg) { return ts[sg.i0]; });
        S.calc = { s: s, w: w, h: h, W: W, H: H, px: px, py: pyv, ts: ts, keys: keys, cuts: cuts };
        var stabNote = st.stab > 0 && AY > 1 && (ymax - ymin) < 2 * AY ? " — الرجفة العمودية ما بتنشال على هالزوم: زيد الزوم الإضافي لـ 108% تقريباً" : "";
        stabNote += st.stab > 0 && AX > 1 && (xmax - xmin) < 2 * AX ? " — الرجفة الأفقية ما بتنشال على هالزوم: زيد الزوم الإضافي" : "";
        var fpsNote = c.fps && Math.abs(c.fps - tr.fps) > 0.05 ? " — الفيديو " + tr.fps.toFixed(2) + " فريم/ث والسيكونس " + c.fps.toFixed(2) : "";
        $("sn-stats").textContent = "Scale " + (s * 100).toFixed(1) + "% — " + keys.length + " كيفريم — " + segs().length + " لقطة" + (lostN ? " — " + lostN + " فريم مقدّر" : "") + fpsNote + stabNote;
        drawPreview();
    }

    // اللقطات كفهارس بمصفوفة الفريمات، مع وضع كل لقطة (تتبع/تجاوز) بعد اختيار المستخدم
    function segs() {
        var tr = S.track, fr = tr.frames, out = [];
        if (!tr.shots || !tr.shots.length) return [{ i0: 0, i1: fr.length - 1, mode: "track", k: 0 }];
        tr.shots.forEach(function (sh, k) {
            var i0 = -1, i1 = -1;
            for (var i = 0; i < fr.length; i++) if (fr[i].t >= sh.t0 - 1e-4 && fr[i].t <= sh.t1 + 1e-4) { if (i0 < 0) i0 = i; i1 = i; }
            if (i0 < 0) return;
            var mode = sh.user || sh.mode;
            out.push({ i0: i0, i1: i1, mode: mode, k: k });
        });
        return out;
    }

    // ---------------------------------------------------------------- المعاينة
    function nearestIdx(arr, t, key) {
        var lo = 0, hi = arr.length - 1;
        if (hi < 0) return -1;
        while (hi - lo > 1) { var m = (lo + hi) >> 1; (key ? arr[m][key] : arr[m]) < t ? lo = m : hi = m; }
        var a = key ? arr[lo][key] : arr[lo], b = key ? arr[hi][key] : arr[hi];
        return Math.abs(a - t) <= Math.abs(b - t) ? lo : hi;
    }
    function thumbAt(t) {
        var th = S.track && S.track.thumbs;
        if (!th || !th.length) return null;
        var i = nearestIdx(th, t, "t"), o = th[i];
        var im = S.thumbImgs[o.file];
        if (!im) {
            im = S.thumbImgs[o.file] = new Image();
            im.onload = function () { drawPreview(); };
            im.src = "file://" + (IS_WIN ? "/" : "") + o.file.replace(/\\/g, "/");
        }
        return im.complete && im.naturalWidth ? im : null;
    }
    function drawPreview() {
        var full = $("sn-full"), outc = $("sn-out");
        if (!full || !outc) return;
        var c = S.clip, k = S.calc;
        if (c && c.seqW && c.seqH) { outc.width = Math.round(240 * c.seqW / c.seqH); outc.height = 240; }
        var fc = full.getContext("2d"), oc = outc.getContext("2d");
        fc.fillStyle = "#000"; fc.fillRect(0, 0, full.width, full.height);
        oc.fillStyle = "#000"; oc.fillRect(0, 0, outc.width, outc.height);
        if (!k || !S.track) return;
        var t = Number($("sn-scrub").value);
        $("sn-scrubv").textContent = fmt(t - c.inPoint);
        var im = thumbAt(t);
        if (im) {
            full.height = Math.round(full.width * im.naturalHeight / im.naturalWidth);
            fc.drawImage(im, 0, 0, full.width, full.height);
        }
        var i = nearestIdx(k.ts, t), f = S.track.frames[i];
        var FW = full.width, FH = full.height;
        // المنطقة اللي رح تبين بالسيكونس (بإحداثيات الميديا النسبية)
        var vx = ((0 - k.px[i]) / k.s + k.w / 2) / k.w, vy = ((0 - k.py[i]) / k.s + k.h / 2) / k.h;
        var vw = (k.W / k.s) / k.w, vh = (k.H / k.s) / k.h;
        fc.fillStyle = "rgba(0,0,0,.55)";
        fc.fillRect(0, 0, vx * FW, FH); fc.fillRect((vx + vw) * FW, 0, FW, FH);
        fc.fillRect(vx * FW, 0, vw * FW, vy * FH); fc.fillRect(vx * FW, (vy + vh) * FH, vw * FW, FH);
        fc.strokeStyle = "#fff"; fc.lineWidth = 2; fc.strokeRect(vx * FW, vy * FH, vw * FW, vh * FH);
        if (f && f.st === "skip") {
            fc.fillStyle = "#f5c451"; fc.font = "bold 14px sans-serif"; fc.textAlign = "center";
            fc.fillText("لقطة بدون المذيع — ثابتة", FW / 2, 20);
        } else if (f) {
            fc.strokeStyle = f.st === "lost" ? "#ff6b6b" : f.st === "reacq" ? "#f5c451" : "#3dd68c";
            fc.lineWidth = 1.5;
            fc.strokeRect((f.cx - f.bw / 2) * FW, (f.cy - f.bh / 2) * FH, f.bw * FW, f.bh * FH);
        }
        if (im) oc.drawImage(im, vx * im.naturalWidth, vy * im.naturalHeight, vw * im.naturalWidth, vh * im.naturalHeight, 0, 0, outc.width, outc.height);
        // خط الثلث العلوي كمرجع لمكان العيون
        oc.strokeStyle = "rgba(255,255,255,.25)"; oc.lineWidth = 1;
        oc.beginPath(); oc.moveTo(0, outc.height / 3); oc.lineTo(outc.width, outc.height / 3); oc.moveTo(outc.width / 2, 0); oc.lineTo(outc.width / 2, outc.height); oc.stroke();
    }
    var playT = null;
    function togglePlay() {
        var b = $("sn-play"), sc = $("sn-scrub");
        if (playT) { clearInterval(playT); playT = null; b.textContent = "▶"; return; }
        if (!S.calc) return;
        b.textContent = "❚❚";
        var last = Date.now();
        if (Number(sc.value) >= Number(sc.max) - 0.05) sc.value = sc.min;
        playT = setInterval(function () {
            var now = Date.now(), nv = Number(sc.value) + (now - last) / 1000; last = now;
            if (nv >= Number(sc.max)) { nv = Number(sc.max); togglePlay(); }
            sc.value = nv; drawPreview();
        }, 40);
    }

    // ---------------------------------------------------------------- التطبيق
    async function apply() {
        if (!S.calc || !S.clip) return;
        var c = S.clip, k = S.calc;
        var posPixels = !!(c.pos && (Math.abs(c.pos[0]) > 2 || Math.abs(c.pos[1]) > 2));
        $("sn-apply").disabled = true;
        log("جارِ وضع " + k.keys.length + " كيفريم…", "muted");
        var r = await jsx("sbn_apply", { ref: { nodeId: c.nodeId, track: c.track, startAbs: c.startAbs }, seqId: c.seqId, keys: k.keys, scale: Math.round(k.s * 10000) / 100, posPixels: posPixels, cuts: $("sn-razor").checked ? k.cuts : [] });
        $("sn-apply").disabled = false;
        if (!r || !r.ok) return log("فشل التطبيق: " + (r && r.error || ""), "e");
        log("✓ انحطّت " + r.keys + " كيفريم" + (r.verify && r.verify !== r.keys ? " (بريمير بيقول " + r.verify + ")" : "") + " و Scale " + (k.s * 100).toFixed(1) + "%" + (r.cuts ? " — قصّيت الكليب " + r.cuts + " مرة عند تغيير اللقطات" : "") + ". شغّل السيكونس وتأكد.", "ok");
        r.razorErr && log("القص: " + r.razorErr, "w");
        r.errors && r.errors.length && log("بعض الكيفريمات ما انحطت: " + r.errors.join(" | "), "w");
    }
    async function reset() {
        var c = S.clip; if (!c) return;
        var o = S.orig;
        try { o = JSON.parse(ls("orig." + (c.nodeId || c.path), "null")) || o; } catch (e) {}
        var r = await jsx("sbn_reset", { ref: { nodeId: c.nodeId, track: c.track, startAbs: c.startAbs }, pos: o && o.pos, scale: o && o.scale });
        r && r.ok ? log("✓ رجع الكليب متل ما كان قبل التتبع.", "ok") : log("تعذّر الإرجاع: " + (r && r.error || ""), "e");
    }

    // ---------------------------------------------------------------- الربط
    function bind() {
        bindDraw(); drawFrame();
        $("sn-zoom").value = ls("zoom", "100"); $("sn-tx").value = ls("tx", "50"); $("sn-ty").value = ls("ty", "50");
        $("sn-smooth").value = ls("smooth", "0.6"); $("sn-dz").value = ls("dz", "4");
        $("sn-axes").value = ls("axes", "xy"); $("sn-tol").value = ls("tol2", "f1"); $("sn-stab").value = ls("stab3", "0"); $("sn-q").value = ls("q", "640");
        ["sn-zoom", "sn-tx", "sn-ty", "sn-smooth", "sn-dz"].forEach(function (id) { $(id).addEventListener("input", recalc); });
        ["sn-axes", "sn-tol", "sn-stab"].forEach(function (id) { $(id).addEventListener("change", recalc); });
        $("sn-q").addEventListener("change", function () { lsSet("q", this.value); });
        $("sn-read").onclick = function () { readClip().catch(function (e) { clipMsg("خطأ: " + (e && e.message || e), "e"); }); };
        $("sn-install").onclick = install;
        var ftT = null;
        $("sn-ft").addEventListener("input", function () {
            var t = Number(this.value);
            S.clip && ($("sn-ftv").textContent = fmt(t - S.clip.inPoint));
            clearTimeout(ftT); ftT = setTimeout(function () { grabFrame(t); }, 250);
        });
        $("sn-ph").onclick = async function () {
            var c = await jsx("sbn_clipInfo");
            if (!c || !c.ok || !S.clip) return;
            var t = S.clip.inPoint + (c.playhead - S.clip.start);
            if (t < S.clip.inPoint || t > S.clip.outPoint) return log("رأس التشغيل مش فوق الكليب.", "w");
            $("sn-ft").value = t; grabFrame(t);
        };
        $("sn-track").onclick = function () { doTrack(false); };
        $("sn-fix").onclick = function () { doTrack(true); };
        $("sn-cancel").onclick = function () { try { running && running.kill(); } catch (e) {} };
        $("sn-scrub").addEventListener("input", drawPreview);
        $("sn-play").onclick = togglePlay;
        $("sn-apply").onclick = apply;
        $("sn-reset").onclick = reset;
        recalc();
    }

    // ================================================================ 🎯 تراك عنصر (تبويب الفيديوغراف)
    // أي عنصر (كلمة، أيقونة، صورة، موقرت) على تراك فوق الفيديو بيمشي مع شي بالفيديو (سيارة، وجه…) متل Track بالأفتر.
    // المستخدم بيحط العنصر بمكانه عند رأس التشغيل؛ منتتبع الشي ومنزيح العنصر بنفس حركته (كيفريم Position لكل فريم).
    var PT = { foot: null, elem: null, box: null, img: null, t: null, data: null };
    function ptMsg(t, cls) { var el = $("pt-msg"); if (!el) return; el.textContent = t; el.style.color = cls === "e" ? "#ff6b6b" : cls === "w" ? "#f5c451" : cls === "ok" ? "#7bd88f" : "#bbb"; }
    function ptDraw() {
        var cv = $("pt-cv"); if (!cv) return;
        var cx = cv.getContext("2d"), im = PT.img;
        if (!im) { cx.fillStyle = "#000"; cx.fillRect(0, 0, cv.width, cv.height); cx.fillStyle = "#777"; cx.font = "15px sans-serif"; cx.textAlign = "center"; cx.fillText("حدد كليب الفيديو واضغط «①»", cv.width / 2, cv.height / 2); return; }
        cv.width = im.naturalWidth; cv.height = im.naturalHeight; cx.drawImage(im, 0, 0);
        var W = cv.width, H = cv.height, lw = Math.max(2, W / 300);
        if (PT.data && PT.foot && PT.data.frames[0] && PT.data.frames[0].x != null) {
            var fr = PT.data.frames, sx = W / PT.data.w, sy = H / PT.data.h;
            cx.lineWidth = lw; cx.strokeStyle = "rgba(61,214,140,.9)"; cx.beginPath();
            fr.forEach(function (f, i) { i ? cx.lineTo(f.x * sx, f.y * sy) : cx.moveTo(f.x * sx, f.y * sy); }); cx.stroke();
            cx.fillStyle = "#ff6b6b"; fr.forEach(function (f) { f.st === "lost" && cx.fillRect(f.x * sx - lw, f.y * sy - lw, 2 * lw, 2 * lw); });
        }
        var b = ptDrag ? ptDrag.box : PT.box;
        if (b) {
            cx.strokeStyle = "#3dd68c"; cx.lineWidth = lw; cx.strokeRect(b[0] * W, b[1] * H, b[2] * W, b[3] * H);
            var mx = (b[0] + b[2] / 2) * W, my = (b[1] + b[3] / 2) * H;
            cx.beginPath(); cx.moveTo(mx - 4 * lw, my); cx.lineTo(mx + 4 * lw, my); cx.moveTo(mx, my - 4 * lw); cx.lineTo(mx, my + 4 * lw); cx.stroke();
        }
    }
    var ptDrag = null;
    function ptPt(e) { var r = $("pt-cv").getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; }
    async function ptFoot() {
        ptMsg("جارِ قراءة كليب الفيديو…");
        var c = await jsx("sbn_clipInfo");
        if (!c || !c.ok) return ptMsg(c && c.error || "تعذّر قراءة الكليب", "e");
        if (Math.abs(c.speed - 1) > 0.001 || c.reversed) return ptMsg("كليب الفيديو عليه تغيير سرعة (" + Math.round(c.speed * 100) + "%) — التتبع بيشتغل على سرعة 100% بس.", "e");
        if (!engineOk) await checkEngine();
        if (!engineOk) return ptMsg("أداة التتبع (Python + OpenCV) مش مثبتة — ثبّتها مرة وحدة من تبويب «شبكات» (زر التثبيت) وارجع.", "e");
        if (!c.mediaW || !c.mediaH) { try { var inf = await py(["info", c.path]); c.mediaW = inf.w; c.mediaH = inf.h; } catch (e) {} }
        var t = c.inPoint + (c.playhead - c.start);
        if (!(c.playhead >= c.start && c.playhead < c.end)) { t = c.inPoint; ptMsg("رأس التشغيل مش فوق الكليب — أخدت أول فريم. حط رأس التشغيل على الفريم اللي حطيت فيه العنصر وأعد «①».", "w"); }
        PT.foot = c; PT.t = t; PT.box = null; PT.data = null;
        $("pt-footn").textContent = c.name + " — " + (c.mediaW || "?") + "×" + (c.mediaH || "?");
        var f = path.join(tmpDir(), "pt_" + Date.now() + ".jpg");
        try { await py(["frame", c.path, String(t), f, "960"]); PT.img = await loadImg(f); }
        catch (e) { return ptMsg("تعذّر جلب الفريم: " + e.message, "e"); }
        ptDraw();
        /مش فوق/.test($("pt-msg").textContent) || ptMsg("ارسم مربع حوالين الشي اللي بدك تتبعه (اسحب بالماوس).");
    }
    async function ptElem() {
        var e = await jsx("sbn_clipInfo", { any: true });
        if (!e || !e.ok) return ptMsg(e && e.error || "تعذّر قراءة العنصر", "e");
        if (PT.foot && (e.nodeId && e.nodeId === PT.foot.nodeId || e.track === PT.foot.track && Math.abs(e.startAbs - PT.foot.startAbs) < 0.001)) return ptMsg("هاد كليب الفيديو نفسه — حدد العنصر اللي فوقه (الكلمة/الأيقونة) واضغط «②».", "e");
        if (!e.hasMotion || !e.pos) return ptMsg("العنصر ما عليه Motion (Position) — ما بقدر أحركه.", "e");
        PT.elem = e;
        try { localStorage.setItem("sb.pt.orig." + (e.nodeId || e.startAbs), JSON.stringify({ pos: e.pos, scale: e.scale })); } catch (x) {}
        $("pt-elemn").textContent = e.name + (e.keyed ? " (كيفريمات Position القديمة رح تتبدّل)" : "");
        $("pt-reset").disabled = false;
        ptMsg("✓ العنصر: " + e.name + " — اضغط «🎯 تتبّع وطبّق».", "ok");
    }
    function ptRange() {
        var f = PT.foot, e = PT.elem, s0 = Math.max(e.start, f.start), s1 = Math.min(e.end, f.end);
        return s1 - s0 < 1 / (f.fps || 25) ? null : [s0, s1];
    }
    async function ptTrack() {
        if (!PT.foot) return ptMsg("حدد كليب الفيديو واضغط «①» أول.", "w");
        if (!PT.box) return ptMsg("ارسم مربع حوالين الشي اللي بدك تتبعه.", "w");
        if (!PT.elem) return ptMsg("حدد العنصر واضغط «②».", "w");
        var rg = ptRange();
        if (!rg) return ptMsg("العنصر مش فوق كليب الفيديو بالتايملاين (ما في وقت مشترك بينهم).", "e");
        var f = PT.foot, t0 = f.inPoint + (rg[0] - f.start), t1 = f.inPoint + (rg[1] - f.start);
        t0 = Math.min(t0, PT.t); t1 = Math.max(t1, PT.t);
        var out = path.join(tmpDir(), "pt_" + Date.now() + ".json"), cfgF = path.join(tmpDir(), "pt_cfg.json");
        var plane = !!($("pt-3d") && $("pt-3d").checked);
        fs.writeFileSync(cfgF, JSON.stringify({ video: f.path, t0: t0, t1: t1, tInit: PT.t, box: PT.box, analysis: plane ? 1280 : 1920, out: out }), "utf8");
        $("pt-bar").hidden = false; $("pt-fill").style.width = "0"; $("pt-go").disabled = true; $("pt-cancel").hidden = false;
        ptMsg("جارِ التتبع (" + fmt(t1 - t0) + ")…");
        var tm = Date.now();
        try {
            var j = await py([plane ? "plane" : "point", cfgF], function (p) { $("pt-fill") && ($("pt-fill").style.width = Math.round(p * 100) + "%"); });
            PT.data = JSON.parse(fs.readFileSync(out, "utf8"));
            ptDraw();
            await ptApply("تتبّعت " + j.count + " فريم بـ " + Math.round((Date.now() - tm) / 1000) + " ث" + (j.lost ? " (" + j.lost + " فريم ضاع فيهم الشي — قدّرتهم من اللي حواليهم)" : ""));
        } catch (e) { ptMsg("فشل التتبع: " + (e.message || e), "e"); }
        finally { $("pt-bar") && ($("pt-bar").hidden = true, $("pt-go").disabled = false, $("pt-cancel").hidden = true); }
    }
    function ptSmooth(v, sig) {
        if (!(sig > 0)) return v.slice();
        var r = Math.ceil(3 * sig), w = [], o = [], i, k;
        for (k = -r; k <= r; k++) w.push(Math.exp(-k * k / (2 * sig * sig)));
        for (i = 0; i < v.length; i++) {
            var s = 0, n = 0;
            for (k = -r; k <= r; k++) { var j = i + k; if (j < 0 || j >= v.length) continue; s += v[j] * w[k + r]; n += w[k + r]; }
            o.push(s / n);
        }
        return o;
    }
    function ptLerp(ts, vs, t) {
        var n = ts.length; if (!n) return 0;
        if (t <= ts[0]) return vs[0]; if (t >= ts[n - 1]) return vs[n - 1];
        var lo = 0, hi = n - 1; while (hi - lo > 1) { var m = (lo + hi) >> 1; ts[m] <= t ? lo = m : hi = m; }
        var a = (t - ts[lo]) / Math.max(1e-9, ts[hi] - ts[lo]); return vs[lo] + (vs[hi] - vs[lo]) * a;
    }
    async function ptApply(head) {
        var d = PT.data, f = PT.foot, e = PT.elem, rg = ptRange();
        if (!d || !rg) return;
        if (d.frames[0] && d.frames[0].H) return ptApplyPlane(head);
        var fr = d.frames, ts = fr.map(function (x) { return x.t; }), xs = [], ys = [];
        // الفريمات الضايعة: خط مستقيم بين آخر مكان صح وأول مكان صح بعده
        var good = fr.map(function (x) { return x.st !== "lost"; });
        fr.forEach(function (x, i) {
            if (good[i]) { xs.push(x.x); ys.push(x.y); return; }
            var a = i - 1, b = i + 1; while (a >= 0 && !good[a]) a--; while (b < fr.length && !good[b]) b++;
            if (a < 0 && b >= fr.length) { xs.push(x.x); ys.push(x.y); return; }
            if (a < 0) a = b; if (b >= fr.length) b = a;
            var q = b === a ? 0 : (i - a) / (b - a);
            xs.push(fr[a].x + (fr[b].x - fr[a].x) * q); ys.push(fr[a].y + (fr[b].y - fr[a].y) * q);
        });
        var sig = Number($("pt-sm").value); xs = ptSmooth(xs, sig); ys = ptSmooth(ys, sig);
        var xr = ptLerp(ts, xs, PT.t), yr = ptLerp(ts, ys, PT.t);
        var k = (Number(f.scale) || 100) / 100, W = e.seqW || f.seqW, H = e.seqH || f.seqH;
        var posPixels = Math.abs(e.pos[0]) > 2 || Math.abs(e.pos[1]) > 2;
        var ex0 = posPixels ? e.pos[0] : e.pos[0] * W, ey0 = posPixels ? e.pos[1] : e.pos[1] * H;
        var sf = f.fps || d.fps, vf = d.fps, keys = [], sts = [];
        for (var m = Math.ceil(rg[0] * sf - 1e-6); ; m++) { var st0 = m / sf; if (st0 >= rg[1] - 1e-6) break; sts.push(st0); }
        // كليب الفيديو نفسه بيتحرك (عليه كيفريمات Position، مثلاً من تتبع المذيع): الشي بالفيديو بيتحرك معه عالشاشة،
        // فمنزيد حركة الكليب كمان (الفرق عن مكانه بفريم رأس التشغيل)
        var fdx = null, fdy = null;
        if (f.keyed) {
            var tsF = sts.map(function (st) { return f.inPoint + (st - f.start); });
            tsF.push(PT.t);
            var fp = await jsx("sbn_posAt", { ref: { nodeId: f.nodeId, track: f.track, startAbs: f.startAbs }, seqId: f.seqId, times: tsF });
            if (fp && fp.ok && fp.pos.length === tsF.length) {
                var fpx = function (v) { return Math.abs(v[0]) > 2 || Math.abs(v[1]) > 2 ? v : [v[0] * W, v[1] * H]; };
                var ref0 = fpx(fp.pos[fp.pos.length - 1]);
                fdx = fp.pos.slice(0, -1).map(function (v) { return fpx(v)[0] - ref0[0]; });
                fdy = fp.pos.slice(0, -1).map(function (v) { return fpx(v)[1] - ref0[1]; });
            }
        }
        sts.forEach(function (st, ii) {
            var tsrc = f.inPoint + (st - f.start), tv = Math.floor(tsrc * vf + 1e-3) / vf;
            var x = ex0 + (ptLerp(ts, xs, tv) - xr) * k + (fdx ? fdx[ii] : 0), y = ey0 + (ptLerp(ts, ys, tv) - yr) * k + (fdy ? fdy[ii] : 0);
            keys.push([e.inPoint + (st - e.start), x / W, y / H]);
        });
        if (!keys.length) return ptMsg("ما في فريمات مشتركة بين العنصر والفيديو.", "e");
        ptMsg((head ? head + " — " : "") + "جارِ وضع " + keys.length + " كيفريم…");
        var r = await jsx("sbn_apply", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, keys: keys, posPixels: posPixels, keepScale: true }); // نفس وحدة Position اللي على العنصر (نسبة 0-1 بالعادة) — بالبكسل كان العنصر يطير برّا الكادر
        if (!r || !r.ok) return ptMsg("فشل وضع الكيفريمات: " + (r && r.error || ""), "e");
        $("pt-redo").disabled = false;
        ptMsg("✓ " + (head ? head + " — " : "") + "العنصر صار يمشي مع الشي (" + r.keys + " كيفريم). شغّل وشوف؛ إذا في رجفة كبّر «النعومة» واضغط «↻ طبّق النعومة».", "ok");
    }
    // ===== تثبيت على سطح (منظور 3D): Homography من المحرك ← Corner Pin على العنصر
    // شاشة = A(t)·Hs(t)·A(ref)⁻¹ (A = مكان/حجم كليب الفيديو بالسيكونس). الـ Corner Pin بينطبق قبل Motion العنصر،
    // فزوايا الطبقة = M⁻¹·شاشة·M (M = Position/Scale/Anchor/Rotation تبع العنصر).
    function mmul(A, B) { var C = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) { var v = 0; for (var k = 0; k < 3; k++) v += A[i * 3 + k] * B[k * 3 + j]; C.push(v); } return C; }
    function mapP(Hm, x, y) { var w = Hm[6] * x + Hm[7] * y + Hm[8]; return [(Hm[0] * x + Hm[1] * y + Hm[2]) / w, (Hm[3] * x + Hm[4] * y + Hm[5]) / w]; }
    async function ptApplyPlane(head) {
        var d = PT.data, f = PT.foot, e = PT.elem, rg = ptRange();
        var W = e.seqW || f.seqW, H = e.seqH || f.seqH, vf = d.fps, sf = f.fps || d.fps;
        var mw = d.w, mh = d.h, ks = (Number(f.scale) || 100) / 100;
        var byIdx = {}; d.frames.forEach(function (x) { byIdx[Math.round(x.t * vf)] = x.H; });
        var idxs = Object.keys(byIdx).map(Number).sort(function (a, b) { return a - b; });
        function Hat(tv) { var i = Math.round(tv * vf); if (byIdx[i]) return byIdx[i]; return byIdx[i < idxs[0] ? idxs[0] : idxs[idxs.length - 1]]; }
        var sts = [];
        for (var m = Math.ceil(rg[0] * sf - 1e-6); ; m++) { var st0 = m / sf; if (st0 >= rg[1] - 1e-6) break; sts.push(st0); }
        // مكان كليب الفيديو بكل فريم (لو بيتحرك من تتبع المذيع مثلاً) + بفريم رأس التشغيل
        var tsF = sts.map(function (st) { return f.inPoint + (st - f.start); }); tsF.push(PT.t);
        var fp = await jsx("sbn_posAt", { ref: { nodeId: f.nodeId, track: f.track, startAbs: f.startAbs }, seqId: f.seqId, times: tsF });
        if (!fp || !fp.ok) return ptMsg("تعذّر قراءة مكان كليب الفيديو: " + (fp && fp.error || ""), "e");
        var px = function (v) { return Math.abs(v[0]) > 2 || Math.abs(v[1]) > 2 ? v : [v[0] * W, v[1] * H]; };
        var Aof = function (v) { var P = px(v); return [ks, 0, P[0] - ks * mw / 2, 0, ks, P[1] - ks * mh / 2, 0, 0, 1]; };
        var Ar = Aof(fp.pos[fp.pos.length - 1]), Pr = px(fp.pos[fp.pos.length - 1]);
        var ArI = [1 / ks, 0, -(Pr[0] - ks * mw / 2) / ks, 0, 1 / ks, -(Pr[1] - ks * mh / 2) / ks, 0, 0, 1];
        // Motion العنصر (بفريم رأس التشغيل)
        var posPixels = Math.abs(e.pos[0]) > 2 || Math.abs(e.pos[1]) > 2;
        var EP = posPixels ? e.pos : [e.pos[0] * W, e.pos[1] * H];
        var an = e.anchor || [0.5, 0.5], AN = Math.abs(an[0]) > 2 || Math.abs(an[1]) > 2 ? an : [an[0] * W, an[1] * H];
        var es = (Number(e.scale) || 100) / 100, rr = (Number(e.rot) || 0) * Math.PI / 180, co = Math.cos(rr), si = Math.sin(rr);
        var M = function (x, y) { var u = (x - AN[0]) * es, v = (y - AN[1]) * es; return [EP[0] + co * u - si * v, EP[1] + si * u + co * v]; };
        var Mi = function (x, y) { var u = x - EP[0], v = y - EP[1]; return [AN[0] + (co * u + si * v) / es, AN[1] + (-si * u + co * v) / es]; };
        var corners = [[0, 0], [W, 0], [0, H], [W, H]].map(function (c) { return M(c[0], c[1]); });
        var tracks = [[], [], [], [], [], [], [], []];
        sts.forEach(function (st, ii) {
            var tsrc = f.inPoint + (st - f.start), tv = Math.floor(tsrc * vf + 1e-3) / vf;
            var S = mmul(mmul(Aof(fp.pos[ii]), Hat(tv)), ArI);
            corners.forEach(function (q, ci) { var q2 = mapP(S, q[0], q[1]); tracks[ci * 2].push(q2[0]); tracks[ci * 2 + 1].push(q2[1]); });
        });
        var sig = Number($("pt-sm").value);
        tracks = tracks.map(function (v) { return ptSmooth(v, sig); });
        var keys = sts.map(function (st, ii) {
            var row = [e.inPoint + (st - e.start)];
            for (var ci = 0; ci < 4; ci++) { var c2 = Mi(tracks[ci * 2][ii], tracks[ci * 2 + 1][ii]); row.push(c2[0] / W, c2[1] / H); }
            return row;
        });
        if (!keys.length) return ptMsg("ما في فريمات مشتركة بين العنصر والفيديو.", "e");
        ptMsg((head ? head + " — " : "") + "جارِ وضع " + keys.length + " كيفريم Corner Pin…");
        var r = await jsx("sbn_cornerPin", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, keys: keys, pos: e.pos });
        if (!r || !r.ok) return ptMsg("فشل وضع الـ Corner Pin: " + (r && r.error || ""), "e");
        $("pt-redo").disabled = false; PT.planeApplied = true;
        ptMsg("✓ " + (head ? head + " — " : "") + "العنصر صار لازق عالسطح ويلف ويميل معه (" + r.keys + " كيفريم Corner Pin). شغّل وشوف.", "ok");
    }
    async function ptReset() {
        var e = PT.elem; if (!e) return;
        var o = null; try { o = JSON.parse(localStorage.getItem("sb.pt.orig." + (e.nodeId || e.startAbs)) || "null"); } catch (x) {}
        await jsx("sbn_cornerPin", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, reset: true });
        var r = await jsx("sbn_reset", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, pos: o ? o.pos : e.pos, scale: o ? o.scale : e.scale });
        r && r.ok ? ptMsg("✓ رجع العنصر متل ما كان (بدون تتبع).", "ok") : ptMsg("تعذّر الإرجاع: " + (r && r.error || ""), "e");
    }
    function ptOpen() {
        var old = $("pt-modal"); old && old.remove();
        PT = { foot: null, elem: null, box: null, img: null, t: null, data: null };
        var box = document.createElement("div");
        box.id = "pt-modal"; box.setAttribute("dir", "rtl");
        box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center";
        box.innerHTML = '<div style="background:#1f1f1f;color:#eee;border:1px solid #444;border-radius:10px;padding:14px;width:94%;max-width:560px;max-height:94vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.5)">' +
            '<h2 style="margin:0 0 6px;font-size:17px;color:#7cc4ff">🎯 تراك عنصر</h2>' +
            '<div style="font-size:12px;opacity:.85;line-height:1.7;margin-bottom:8px">١. حط العنصر (كلمة، أيقونة، صورة…) على تراك فوق الفيديو، بالمكان اللي بدك ياه جنب الشي، وخلي رأس التشغيل على هالفريم.<br>٢. حدد كليب الفيديو واضغط «①»، وارسم مربع حوالين الشي (سيارة، وجه، لافتة…).<br>٣. حدد العنصر واضغط «②»، وبعدين «🎯 تتبّع وطبّق».</div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;align-items:center"><button id="pt-foot" class="pill">① كليب الفيديو</button><span id="pt-footn" class="muted" style="font-size:12px"></span></div>' +
            '<canvas id="pt-cv" width="640" height="360" style="display:block;width:100%;background:#000;border:1px solid #333;border-radius:6px;cursor:crosshair"></canvas>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:6px 0;align-items:center"><button id="pt-elem" class="pill">② العنصر اللي بيمشي</button><span id="pt-elemn" class="muted" style="font-size:12px"></span></div>' +
            '<label style="display:flex;gap:6px;align-items:center;font-size:12px;margin-bottom:6px;cursor:pointer" title="للمباني والأرض واللافتات: العنصر بيلزق عالسطح وبيلف ويميل معه لما الكاميرا تلف (متل Mocha/Corner Pin بالأفتر). ارسم المربع على السطح نفسه."><input type="checkbox" id="pt-3d"> 📐 تثبيت على سطح — منظور 3D (مبنى، أرض، لافتة)</label>' +
            '<label style="display:flex;gap:6px;align-items:center;font-size:12px;margin-bottom:6px" title="أعلى = أنعم (بيشيل الرجفة) بس بيتأخر شوي عن الحركات السريعة">النعومة <input id="pt-sm" type="range" min="0" max="6" step="0.5" style="flex:1;direction:ltr"><span id="pt-smv" style="min-width:24px"></span></label>' +
            '<div id="pt-bar" class="pbar" hidden><div id="pt-fill" class="pbar-fill"></div></div>' +
            '<div id="pt-msg" style="font-size:12px;min-height:16px;margin:6px 0"></div>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="pt-go" class="pill primary">🎯 تتبّع وطبّق</button><button id="pt-redo" class="pill" disabled title="نفس التتبع بنعومة جديدة (بدون ما يعيد التتبع)">↻ طبّق النعومة</button><button id="pt-cancel" class="pill" hidden>إلغاء</button><button id="pt-reset" class="pill" disabled>↩️ رجّع العنصر</button><button id="pt-close" class="link">إغلاق</button></div></div>';
        document.body.appendChild(box);
        $("pt-3d").checked = ls("pt.3d", "0") === "1"; $("pt-3d").addEventListener("change", function () { lsSet("pt.3d", this.checked ? "1" : "0"); PT.data = null; });
        var sm = $("pt-sm"); sm.value = ls("pt.sm", "2"); $("pt-smv").textContent = sm.value;
        sm.addEventListener("input", function () { $("pt-smv").textContent = this.value; lsSet("pt.sm", this.value); });
        var cv = $("pt-cv");
        cv.addEventListener("mousedown", function (e) { if (PT.img) ptDrag = { a: ptPt(e), box: null }; });
        var mv = function (e) { if (!ptDrag) return; var p = ptPt(e), a = ptDrag.a; ptDrag.box = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.abs(p[0] - a[0]), Math.abs(p[1] - a[1])]; ptDraw(); };
        var up = function () {
            if (!ptDrag) return;
            if (ptDrag.box && ptDrag.box[2] > 0.008 && ptDrag.box[3] > 0.008) { PT.box = ptDrag.box; PT.data = null; ptMsg(PT.elem ? "✓ تمام — اضغط «🎯 تتبّع وطبّق»." : "✓ تمام — هلق حدد العنصر بالتايملاين واضغط «②».", "ok"); }
            ptDrag = null; ptDraw();
        };
        window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
        var wrap = function (fn) { return function () { fn().catch(function (e) { ptMsg("خطأ: " + (e && e.message || e), "e"); }); }; };
        $("pt-foot").onclick = wrap(ptFoot); $("pt-elem").onclick = wrap(ptElem); $("pt-go").onclick = wrap(ptTrack);
        $("pt-redo").onclick = wrap(function () { return ptApply(""); }); $("pt-reset").onclick = wrap(ptReset);
        $("pt-cancel").onclick = function () { try { running && running.kill(); } catch (e) {} };
        $("pt-close").onclick = function () { window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); box.remove(); };
        ptDraw();
        engineOk || checkEngine(true);
    }
    // الزر بشريط تبويب الفيديوغراف (بيبين بالواجهة المبسّطة والكاملة)
    (function ptButton() {
        var tries = 0, iv = setInterval(function () {
            var bar = document.querySelector("#view-vg .history-bar");
            if (bar && !$("vg-ptrack")) {
                var b = document.createElement("button");
                b.id = "vg-ptrack"; b.type = "button"; b.className = "pill"; b.textContent = "🎯 تراك عنصر";
                b.title = "عنصر (كلمة، أيقونة، صورة) بيمشي مع شي بالفيديو — متل Track بالأفتر";
                b.onclick = ptOpen; bar.appendChild(b);
            }
            if ($("vg-ptrack") || ++tries > 40) clearInterval(iv);
        }, 500);
    })();

    window.__sbNetDebug = { S: S, recalc: recalc, doTrack: doTrack, readClip: readClip, apply: apply, grabFrame: grabFrame, pt: function () { return { PT: PT, foot: ptFoot, elem: ptElem, track: ptTrack, open: ptOpen }; } };

    if (!mount()) {
        var tries = 0, iv = setInterval(function () {
            if (mount()) return clearInterval(iv);
            if (++tries > 8) { clearInterval(iv); try { mount(true); } catch (e) {} }
        }, 300);
    }
})();
