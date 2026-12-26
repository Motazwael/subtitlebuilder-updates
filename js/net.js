// تبويب «شبكات» — تتبع المذيع وإبقاؤه بنص الكادر (ريل 9:16 من فيديو FHD مثلاً).
// بينزل مع التحديث التلقائي، والتبويب ظاهر للكل.
// SB_NET_V=10 (لما يتغير هالرقم وعدّاد NEED بآخر main.js، main.js بيعيد تنزيل ملفات شبكات بنفسه)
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
    // كيفريمات كل فريم على كليب طويل بتاخد أكتر من ٢٠ ثانية — المهلة القصيرة كانت تقول «فشل» وبريمير لسا شغّال، فالضغطة التانية بتطبّق مرتين
    var JSX_LONG = { sbn_apply: 1, sbn_cornerPin: 1, sbn_rigid: 1 };
    function jsx(fn, arg, ms) {
        ms = ms || (JSX_LONG[fn] ? 600000 : 0);
        return new Promise(function (res) {
            var done = false;
            var call = "$.evalFile(new File(" + esc(JSX_FILE) + "));" + fn + "(" + (arg === undefined ? "" : esc(arg)) + ")";
            var to = setTimeout(function () { done || (done = true, res({ ok: false, error: "لم يستجب بريمير خلال " + Math.round((ms || 20000) / 1000) + " ثانية." })); }, ms || 20000);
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
    // كل العمليات الحيّة: «إلغاء» بيوقفهم كلهم — قبل كانت عملية تانية (لقطة فريم مثلاً) بتاخد مكان التتبع فالإلغاء ما بيوقفه
    var procs = [];
    function killAll() { procs.slice().forEach(function (q) { try { q.kill(); } catch (e) {} }); }
    window.addEventListener("beforeunload", killAll);
    // حجم ونسبة تنزيل مكتبات pip (pip ما بيطبع شريط بدون طرفية): حجم الملف من سطر Downloading + كبر مجلد التنزيل المؤقت
    function mb(b) { b = (+b || 0) / 1048576; return b >= 1000 ? (b / 1024).toFixed(1) + " غيغا" : (b >= 10 ? Math.round(b) : b.toFixed(1)) + " ميغا"; }
    function dirSize(d) { var t = 0; try { fs.readdirSync(d, { withFileTypes: true }).forEach(function (x) { var q = path.join(d, x.name); t += x.isDirectory() ? dirSize(q) : x.isFile() ? fs.statSync(q).size : 0; }); } catch (e) {} return t; }
    function pipTrack(args, env, onLine) {
        if (!onLine || args.indexOf("pip") < 0 || args.indexOf("install") < 0) return null;
        var dir = path.join(os.tmpdir(), "sb_pip_" + Date.now()); try { fs.mkdirSync(dir, { recursive: true }); } catch (e) { return null; }
        env.TMPDIR = env.TEMP = env.TMP = dir;
        var cur = null, done = 0, U = { kB: 1024, KB: 1024, MB: 1048576, GB: 1073741824 };
        var tm = setInterval(function () {
            if (!cur) return;
            var v = dirSize(dir), g = v - done; if (g < 0) g = v; g = Math.min(g, cur.total);
            onLine("⬇️ " + cur.name + " — " + mb(g) + " من " + mb(cur.total) + " (" + Math.min(100, Math.floor(g / cur.total * 100)) + "%)");
        }, 1000);
        return {
            feed: function (ln) {
                var m = /^\s*Downloading\s+(\S+?)(?:-\d[^\s]*)?\.(?:whl|tar\.gz|zip)\s+\(([\d.]+)\s*(kB|KB|MB|GB)\)/.exec(ln);
                if (m) { if (cur) done += cur.total; cur = { name: m[1], total: Math.max(1, parseFloat(m[2]) * U[m[3]]) }; }
                else if (/^\s*Installing collected packages/.test(ln)) { if (cur) done += cur.total; cur = null; }
                return !!cur;
            },
            stop: function () { clearInterval(tm); try { fs.rmSync(dir, { recursive: true, force: true }); } catch (e) {} }
        };
    }
    function run(cmd, args, onLine) {
        return new Promise(function (resolve, reject) {
            var env = Object.assign({}, process.env, {
                PATH: (IS_WIN ? "" : "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:") + (process.env.PATH || ""),
                PYTHONIOENCODING: "utf-8", PIP_DISABLE_PIP_VERSION_CHECK: "1", HOMEBREW_NO_AUTO_UPDATE: "1"
            });
            var pt = pipTrack(args, env, onLine);
            var p;
            try { p = cp.spawn(cmd, args, { env: env, windowsHide: true }); } catch (e) { return reject(e); }
            running = p; procs.push(p);
            var drop = function () { var ix = procs.indexOf(p); ix > -1 && procs.splice(ix, 1); if (running === p) running = null; };
            var out = "", tail = "", part = "";
            function feed(chunk, isOut) {
                var s = chunk.toString();
                tail = (tail + s).slice(-2000);
                if (isOut) out += s;
                part += s;
                var lines = part.split(/\r?\n/); part = lines.pop();
                lines.forEach(function (ln) { ln && onLine && !(pt && pt.feed(ln)) && onLine(ln); });
            }
            p.stdout.on("data", function (c) { feed(c, true); });
            p.stderr.on("data", function (c) { feed(c, false); });
            p.on("error", function (e) { pt && pt.stop(); drop(); reject(e); });
            p.on("close", function (code) {
                pt && pt.stop();
                drop();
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
        if (!j) throw new Error("لم يُرجع محرك التتبع نتيجة.");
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
        if (!exists(PY_SCRIPT)) { setEnv("ملف المحرك js/sbtrack.py غير موجود في مجلد الإضافة. اضغط «تحقق من تحديث».", "e", false); return false; }
        if (!exists(VPY)) { setEnv("أداة التتبع (Python + OpenCV) غير مثبّتة على هذا الجهاز بعد.", "w", true); return false; }
        try {
            var j = await py(["check"]);
            engineOk = true;
            setEnv("✓ محرك التتبع جاهز (OpenCV " + j.cv + ")", "ok", false);
            return true;
        } catch (e) {
            setEnv("محرك التتبع موجود لكن فيه مشكلة: " + e.message.slice(0, 160) + " — أعد التثبيت.", "w", true);
            return false;
        }
    }
    function setEnv(msg, cls, showInstall) {
        var s = $("sn-env"); if (s) { s.textContent = msg; s.className = cls === "ok" ? "sn-ok" : cls === "e" ? "sn-e" : "sn-w"; }
        var b = $("sn-install"); if (b) b.hidden = !showInstall;
    }
    var installing = null;
    async function install() {
        if (installing) return installing;
        installing = install0().finally(function () { installing = null; });
        return installing;
    }
    async function install0() {
        var btn = $("sn-install");
        btn && (btn.disabled = true);
        var step = function (m) { setEnv("جارِ التثبيت: " + m, "w", true); };
        try {
            var broken = exists(VPY) && !(await pyVersionOk(VPY));
            if (!exists(VPY) || broken) {
                step("البحث عن Python…");
                // main.js بيلاقي/بينزّل Python متوافق (3.11/3.12) بلا Homebrew ولا winget — ونفس النسخة لكل المحركات
                var base = null;
                if (window.__sbPyGet) base = await window.__sbPyGet(step);
                else {
                    base = await findBasePython();
                    if (!base) throw new Error(IS_WIN ? "لم يُعثر على Python 3.9 أو أحدث. نزّله من python.org (فعّل خيار Add to PATH) ثم اضغط مرة أخرى." : "لم يُعثر على Python 3.9 أو أحدث. نزّله من python.org ثم اضغط مرة أخرى.");
                }
                step("إنشاء بيئة خاصة بالتتبع…");
                await run(base.cmd, (base.pre || []).concat(["-m", "venv", "--clear", VENV]));
            }
            step("تحضير pip…");
            await run(VPY, ["-m", "pip", "install", "--upgrade", "pip"]);
            step("تنزيل OpenCV (نحو 50 ميغابايت)…");
            await run(VPY, ["-m", "pip", "install", "--upgrade", "--prefer-binary", "numpy", "opencv-contrib-python-headless"], function (ln) { step(/^⬇️/.test(ln) ? ln : "OpenCV — " + ln.slice(0, 70)); });
            await checkEngine();
            engineOk && log("✓ تم تثبيت أداة التتبع.", "ok");
        } catch (e) {
            setEnv("فشل التثبيت: " + String(e.message || e).slice(0, 300), "e", true);
            throw e;
        } finally { btn && (btn.disabled = false); }
    }

    // ---------------------------------------------------------------- نماذج الوجه (محرك التتبع الأقوى)
    // كاشف وجوه YuNet (~0.2 ميغا) + بصمة وجه SFace (~10 ميغا) من OpenCV Zoo — بينزلوا مرة وحدة وبنتأكد من بصمتهم.
    var FACE_DIR = path.join(os.homedir(), ".subtitlebuilder", "models", "face");
    var FACE_FILES = [
        { key: "det", name: "face_detection_yunet_2023mar.onnx", zoo: "face_detection_yunet", sha: "8f2383e4dd3cfbb4553ea8718107fc0423210dc964f9f4280604804ed2552fa4" },
        { key: "rec", name: "face_recognition_sface_2021dec_int8.onnx", zoo: "face_recognition_sface", sha: "2b0e941e6f16cc048c20aee0c8e31f569118f65d702914540f7bfdc14048d78a" }
    ];
    function sha256(f) { try { return require("crypto").createHash("sha256").update(fs.readFileSync(f)).digest("hex"); } catch (e) { return ""; } }
    function httpGet(url, dst, onProg, hops) {
        return new Promise(function (res, rej) {
            if ((hops = hops || 0) > 6) return rej(new Error("تحويلات كثيرة"));
            var req = require("https").get(url, { headers: { "User-Agent": "SubtitleBuilder" } }, function (r) {
                if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) {
                    r.resume(); return httpGet(require("url").resolve(url, r.headers.location), dst, onProg, hops + 1).then(res, rej);
                }
                if (r.statusCode !== 200) { r.resume(); return rej(new Error("HTTP " + r.statusCode)); }
                var tot = +r.headers["content-length"] || 0, got = 0, out = fs.createWriteStream(dst);
                r.on("data", function (c) { got += c.length; tot && onProg && onProg(got / tot); });
                r.pipe(out);
                out.on("finish", function () { out.close(function () { res(dst); }); });
                out.on("error", rej); r.on("error", rej);
            });
            req.setTimeout(60000, function () { req.destroy(new Error("انتهى الوقت")); });
            req.on("error", rej);
        });
    }
    var faceWarned = false;
    async function faceModels(onProg) {
        var out = {};
        try { fs.mkdirSync(FACE_DIR, { recursive: true }); } catch (e) {}
        for (var i = 0; i < FACE_FILES.length; i++) {
            var m = FACE_FILES[i], dst = path.join(FACE_DIR, m.name);
            if (exists(dst) && sha256(dst) === m.sha) { out[m.key] = dst; continue; }
            var urls = (window.__sbBinUrls ? window.__sbBinUrls(m.name) : ["https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/bin/" + m.name])
                .concat(["https://media.githubusercontent.com/media/opencv/opencv_zoo/main/models/" + m.zoo + "/" + m.name]);
            var tmp = dst + ".part", ok = false;
            for (var u = 0; u < urls.length && !ok; u++) {
                try {
                    await httpGet(urls[u], tmp, function (p) { onProg && onProg(i, p); });
                    if (sha256(tmp) === m.sha) { fs.renameSync(tmp, dst); ok = true; }
                } catch (e) {}
                try { exists(tmp) && fs.unlinkSync(tmp); } catch (e) {}
            }
            if (ok) out[m.key] = dst;
            else if (m.key === "det") return null;   // بدون الكاشف ما في محرك وجه — منرجع للمحرك العادي
        }
        return out;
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
    // المجلد المؤقت (فريمات ومعاينات) بينمسح لما تتسكّر اللوحة
    window.addEventListener("beforeunload", function () { try { S.tmp && fs.rmSync(S.tmp, { recursive: true, force: true }); } catch (e) {} });
    function tmpDir() {
        if (!S.tmp) { S.tmp = path.join(os.tmpdir(), "sb_net_" + Date.now()); try { fs.mkdirSync(S.tmp, { recursive: true }); } catch (e) {} }
        return S.tmp;
    }

    // ---------------------------------------------------------------- الواجهة
    var CSS = "" +
        "#view-net .step .body>h2{display:flex;align-items:center;gap:8px}" +
        "#view-net .sn-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0}" +
        "#view-net .sn-row label{display:flex;gap:6px;align-items:center;font-size:12px}" +
        "#view-net .sn-grid{display:grid;grid-template-columns:auto 1fr auto;gap:8px 10px;align-items:center;font-size:12px;margin:8px 0}" +
        "#view-net .sn-grid input[type=range]{width:100%;accent-color:var(--accent)}" +
        "#view-net input[type=range]{accent-color:var(--accent)}" +
        "#view-net .sn-v{min-width:46px;text-align:center;color:var(--muted);font-variant-numeric:tabular-nums}" +
        "#view-net canvas{display:block;background:#000;border:1px solid var(--line);border-radius:12px;max-width:100%}" +
        "#view-net .pill.sm{padding:4px 12px;font-size:12px}" +
        "#view-net textarea.sn-title{width:100%;font:inherit;padding:8px 10px;border-radius:12px;min-height:72px}" +
        "#sn-draw{cursor:crosshair;width:100%}" +
        "#view-net .sn-stage{position:relative;background:var(--card2);border:1px solid var(--line);border-radius:14px;padding:8px}" +
        "#view-net .sn-stage canvas#sn-draw{border:0;border-radius:10px}" +
        "#sn-strip{width:100%;height:30px;margin-top:8px;border-radius:8px;cursor:pointer;background:#0d1015}" +
        "#view-net .sn-legend{display:flex;gap:10px;flex-wrap:wrap;font-size:11px;color:var(--muted);margin-top:6px}" +
        "#view-net .sn-legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-inline-end:4px;vertical-align:-1px}" +
        "#view-net .sn-nav{display:flex;align-items:center;gap:8px;margin-top:8px;padding:6px 8px;background:rgba(255,107,107,.08);border:1px solid rgba(255,107,107,.35);border-radius:999px}" +
        "#view-net .sn-nav.ok{background:rgba(61,214,140,.08);border-color:rgba(61,214,140,.35)}" +
        "#view-net .sn-nav span{flex:1;text-align:center;font-size:12px;font-variant-numeric:tabular-nums}" +
        "#view-net .sn-engine{display:inline-block;font-size:10px;padding:1px 8px;border-radius:999px;background:var(--card2);border:1px solid var(--line);color:var(--muted);font-weight:700}" +
        "#view-net .sn-engine.face{background:var(--accent);border-color:transparent;color:#fff}" +
        "#view-net details.sn-shots{margin-top:8px;background:var(--card2);border:1px solid var(--line);border-radius:12px;padding:6px 10px}" +
        "#view-net details.sn-shots summary{cursor:pointer;font-size:12px;font-weight:700;color:var(--text)}" +
        "#view-net .sn-list{max-height:180px;overflow:auto;margin-top:6px}" +
        "#view-net .sn-lr{display:grid;grid-template-columns:auto 1fr auto auto;gap:8px;align-items:center;font-size:12px;padding:4px 2px;border-top:1px solid var(--line)}" +
        "#view-net .sn-lr b{color:#fff;font-size:11px}#view-net .sn-lr select{padding:2px 6px;font-size:11px;border-radius:999px}" +
        "#view-net .sn-lr.cur{background:rgba(16,70,229,.18);border-radius:8px}" +
        "#view-net .sn-prev{display:flex;gap:8px;align-items:flex-start}" +
        "#sn-full{flex:1;min-width:0;width:100%}" +
        "#sn-out{width:30%;flex:none}" +
        "#view-net .sn-ok{color:var(--ok);font-size:12px}#view-net .sn-w{color:var(--warn);font-size:12px}#view-net .sn-e{color:var(--err);font-size:12px}" +
        "#sn-log{max-height:160px;overflow:auto;margin-top:8px;font-size:12px}#sn-log div{padding:3px 0;border-bottom:1px solid var(--line)}" +
        "#view-net .sn-hint{font-size:11px;color:var(--muted);margin:4px 0;line-height:1.6}" +
        // العرض المختصر: بس الخطوات اللي بتلزم كل مرة
        "#view-net.sn-simple .sn-adv,#view-net.sn-simple details.sn-shots,#view-net.sn-simple #sn-env.sn-ok,#view-net.sn-simple #sn-log div:nth-child(n+4){display:none!important}" +
        "#view-net .sn-modebar{display:flex;justify-content:flex-end;margin:0 0 8px}" +
        "#view-net .sn-tag{display:inline-block;font-size:10px;padding:1px 8px;border-radius:999px;background:var(--card2);border:1px solid var(--line);color:var(--muted);font-weight:700}";

    var HTML = '' +
        '<div class="sn-modebar"><button class="pill sm" id="sn-mode" type="button"></button></div>' +
        '<div class="step"><div class="num">٠</div><div class="body"><h2>شبكات جاهزة</h2>' +
        '<div class="sn-hint">يُنشئ سيكونسًا عموديًا جديدًا 1080×1920 بـ 25 فريم، فيه الفيديو واللوقو «Logo AJA» على طول الفيديو، والستراب «AJ - Text Strap» بالعنوان في أول 5 ثوانٍ (كسيكونس الشبكات). بعدها تتبّع المذيع أدناه وطبّق، ثم اضغط «اكسبورت».</div>' +
        '<div class="sn-row"><button class="pill" id="sn-nv">اختر الفيديو</button><span id="sn-nvname" class="muted">لم يُختَر فيديو</span></div>' +
        '<textarea id="sn-ntitle" class="sn-title" rows="3" dir="rtl" placeholder="مثال:&#10;النهاية الحزينة&#10;للقرد بانش"></textarea>' +
        '<div class="sn-row"><button class="pill primary" id="sn-nbuild">أنشئ السيكونس</button><button class="pill" id="sn-nexp" disabled>اكسبورت «شبكات»</button></div>' +
        '<div id="sn-nmsg" class="muted"></div>' +
        '</div></div>' +

        '<div class="step"><div class="num">١</div><div class="body"><h2>الكليب</h2>' +
        '<div class="sn-hint">حط فيديو المذيع (FHD) على سيكونس الريل، كليك عليه مرة على التايم لاين، وبعدين اضغط الزر.</div>' +
        '<div class="sn-row"><button class="pill primary" id="sn-read">اقرأ الكليب المحدد</button><span id="sn-clip" class="muted"></span></div>' +
        '<div class="sn-row"><span id="sn-env" class="muted">جارِ فحص محرك التتبع…</span><button class="pill sm" id="sn-install" hidden>ثبّت أداة التتبع</button></div>' +
        '</div></div>' +

        '<div class="step"><div class="num">٢</div><div class="body"><h2>حدد المذيع<span class="sn-engine" id="sn-eng" hidden></span></h2>' +
        '<div class="sn-hint sn-adv">اختر إطاراً واضحاً يظهر فيه وجه المذيع، وارسم مربعاً حول وجهه وكتفيه. تتعرّف الأداة على المذيع من وجهه، فتجده في كل اللقطات.</div>' +
        '<div class="sn-stage" id="sn-stage">' +
        '<canvas id="sn-draw" width="640" height="360"></canvas>' +
        '<div class="sn-grid"><span>الفريم</span><input type="range" id="sn-ft" min="0" max="1" step="0.04" value="0"><span class="sn-v" id="sn-ftv"></span></div>' +
        '<canvas id="sn-strip" width="600" height="30" title="انقر على الشريط لعرض هذه اللحظة في الصورة أعلاه"></canvas>' +
        '<div class="sn-legend" id="sn-legend" hidden><span><i style="background:var(--accent)"></i>المذيع</span><span><i style="background:#4a5160"></i>دون مذيع</span><span><i style="background:#ff6b6b"></i>فُقد التتبّع</span><span><i style="background:#f5c451"></i>انتقال (ديزولف)</span></div>' +
        '<div class="sn-nav" id="sn-nav" hidden><button class="pill sm" id="sn-prev">‹ السابق</button><span id="sn-navt"></span><button class="pill sm" id="sn-next">التالي ›</button></div>' +
        '</div>' +
        '<div class="sn-row sn-adv"><button class="pill sm" id="sn-ph">الفريم عند رأس التشغيل</button>' +
        '<label>الدقة <select id="sn-q"><option value="480">سريع</option><option value="640">متوازن</option><option value="960">دقيق</option></select></label></div>' +
        '<div class="sn-row"><button class="pill primary" id="sn-track">ابدأ التتبع</button><button class="pill" id="sn-fix" disabled title="يعيد تتبّع اللقطة التي يقع فيها هذا الإطار بالمربع الجديد">صحّح هذه اللقطة</button><button class="pill danger" id="sn-cancel" hidden>إلغاء</button></div>' +
        '<div class="pbar" id="sn-bar" hidden><div class="pbar-fill" id="sn-bar-fill" style="width:0"></div></div>' +
        '<div class="sn-hint" id="sn-barmsg" hidden></div>' +
        '<div id="sn-lost"></div>' +
        '</div></div>' +

        '<div class="step sn-adv"><div class="num">٣</div><div class="body"><h2>الإطار والحركة<button class="link" id="sn-optbtn" type="button" style="margin-inline-start:10px;font-size:12px"></button></h2>' +
        '<div class="sn-prev"><canvas id="sn-full" width="480" height="270"></canvas><canvas id="sn-out" width="135" height="240"></canvas></div>' +
        '<div class="sn-grid"><button class="pill sm" id="sn-play">▶</button><input type="range" id="sn-scrub" min="0" max="1" step="0.01" value="0"><span class="sn-v" id="sn-scrubv"></span></div>' +
        '<div id="sn-opts"><div class="sn-grid">' +
        '<span>زوم إضافي</span><input type="range" id="sn-zoom" min="100" max="250" step="1"><span class="sn-v" id="sn-zoomv"></span>' +
        '<span>مكان المذيع ↔</span><input type="range" id="sn-tx" min="20" max="80" step="1"><span class="sn-v" id="sn-txv"></span>' +
        '<span>مكان المذيع ↕</span><input type="range" id="sn-ty" min="20" max="80" step="1"><span class="sn-v" id="sn-tyv"></span>' +
        '<span>النعومة</span><input type="range" id="sn-smooth" min="0" max="2" step="0.05"><span class="sn-v" id="sn-smoothv"></span>' +
        '<span>منطقة الثبات</span><input type="range" id="sn-dz" min="0" max="25" step="0.5"><span class="sn-v" id="sn-dzv"></span>' +
        '</div>' +
        '<div class="sn-row"><label>اتجاه اللحاق <select id="sn-axes"><option value="xy">أفقي وعمودي</option><option value="x">أفقي فقط</option><option value="y">عمودي فقط</option></select></label>' +
        '<label>الكيفريمات <select id="sn-tol"><option value="f1">كل فريم (الأنعم)</option><option value="f2">كل فريمين</option><option value="rdp">مبسّطة (أقل عدد)</option></select></label>' +
        '<label>اهتزاز الكاميرا <select id="sn-stab"><option value="0">دون اهتزاز — كاميرا ستوديو/افتراضية (الأنعم)</option><option value="0.35">كاميرا محمولة: تثبيت خفيف</option><option value="0.7">كاميرا محمولة: تثبيت متوسط</option><option value="1.4">كاميرا محمولة: تثبيت قوي</option></select></label></div>' +
        '<div class="sn-hint">تثبيت الاهتزاز: بيلغي رجفة إيد المصوّر (الخلفية كلها بترجف)، لأن الزوم بيكبّر الرجفة. لو ظل في رجفة فوق وتحت، زيد الزوم الإضافي شوي (مثلاً 108%) عشان يصير في مساحة يتحرك فيها.</div><div class="sn-hint">النعومة: كل ما زادت، حركة الكاميرا بتصير أهدى وأبطأ. منطقة الثبات: الكادر ما بيتحرك إلا إذا طلع المذيع عن هالمسافة من النص (متل مصوّر حقيقي، مش لاحقه بكل حركة).</div></div>' +
        '<div class="sn-row muted" id="sn-stats"></div>' +
        '</div></div>' +

        '<div class="step"><div class="num" id="sn-num4">٤</div><div class="body"><h2>تطبيق</h2>' +
        '<div class="sn-row sn-adv"><label><input type="checkbox" id="sn-razor" checked> قص الكليب بين المذيع والفيديوهات (وإزالة الديزولف)</label></div>' +
        '<div class="sn-row" hidden><label><input type="checkbox" id="sn-dis" checked> إزالة فريمات الديزولف بين اللقطات وإبطاء الفيديو المعروض بالمقدار نفسه (الصوت لا يتغيّر)</label></div>' +
        '<div class="sn-row"><button class="pill primary" id="sn-apply" disabled>طبّق على الكليب</button><button class="pill" id="sn-reset" disabled>أعد الكليب إلى أصله</button></div>' +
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
        // مكان التتبع عند هالفريم (متقطّع): أخضر = ماسك، أحمر = ضايع — بتعرف وين لازم ترسم من جديد
        if (S.track && S.frameT != null && !drag) {
            var fr = S.track.frames, ti = nearestIdx(fr, S.frameT, "t"), f = ti > -1 ? fr[ti] : null;
            if (f && f.cx != null && f.st !== "skip" && Math.abs(f.t - S.frameT) < 0.2) {
                var W0 = drawCv.width, H0 = drawCv.height;
                dctx.save(); dctx.setLineDash([8, 6]); dctx.lineWidth = Math.max(2, W0 / 320);
                dctx.strokeStyle = f.st === "lost" ? "#ff6b6b" : "#7fa2ff";
                dctx.strokeRect((f.cx - f.bw / 2) * W0, (f.cy - f.bh / 2) * H0, f.bw * W0, f.bh * H0);
                dctx.restore();
            }
        }
        // مربع المستخدم بيبيّن بس على الفريم اللي انرسم عليه (قبل كان يضل على كل الفريمات ويلخبط)
        var b = drag ? drag.box : (S.box && S.boxT != null && Math.abs(S.boxT - S.frameT) < 1e-3 ? S.box : null);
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
            if (drag.box && drag.box[2] > 0.01 && drag.box[3] > 0.01) { S.box = drag.box; S.boxT = S.frameT; }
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
            drawFrame(); drawStrip();
        } catch (e) { log("تعذّر جلب الفريم: " + e.message, "e"); }
    }

    // ---------------------------------------------------------------- قراءة الكليب
    function clipMsg(msg, cls) {
        var el = $("sn-clip");
        el.textContent = msg; el.className = cls === "e" ? "sn-e" : cls === "w" ? "sn-w" : cls === "ok" ? "sn-ok" : "muted";
        cls && cls !== "muted" && log(msg, cls);
    }
    // ---------------------------------------------------------------- شبكات جاهزة
    var NET = { video: "", seqId: "" };
    function netMsg(t, cls) { var m = $("sn-nmsg"); if (m) { m.textContent = t; m.className = cls === "ok" ? "sn-ok" : cls === "e" ? "sn-e" : cls === "w" ? "sn-w" : "muted"; } }
    function netTitle() { return $("sn-ntitle").value.split(/\n/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 3); }
    function netPickVideo() {
        var r = window.cep.fs.showOpenDialog(false, false, "اختر فيديو الشبكات", "", ["mp4", "mov", "mxf", "m4v", "mkv"]);
        if (!r || r.err || !r.data || !r.data[0]) return;
        NET.video = r.data[0]; $("sn-nvname").textContent = path.basename(NET.video);
    }
    function netDayDir() {
        if (window.__sbDay) return window.__sbDay.dir();
        var d = new Date, today = d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
        var dir = localStorage.getItem("sb.day.dir") || "";
        return dir && localStorage.getItem("sb.day.date") === today && exists(dir) ? dir : "";
    }
    // بريسيت H.264 «Match Source - High bitrate» من بريمير نفسه
    function netPreset() {
        var roots = IS_WIN ? ["C:\\Program Files\\Adobe"] : ["/Applications"], found = [];
        roots.forEach(function (rt) {
            try {
                fs.readdirSync(rt).filter(function (x) { return /^Adobe Premiere Pro/i.test(x); }).forEach(function (pp) {
                    var base = path.join(rt, pp), cand = IS_WIN ? [path.join(base, "MediaIO", "systempresets", "4E49434B_48323634")] : fs.readdirSync(base).filter(function (x) { return /\.app$/.test(x); }).map(function (a) { return path.join(base, a, "Contents", "MediaIO", "systempresets", "4E49434B_48323634"); });
                    cand.forEach(function (dir) { ["00 - Match Source - High bitrate.epr", "01 - Match Source - High bitrate.epr"].forEach(function (n) { exists(path.join(dir, n)) && found.push(path.join(dir, n)); }); });
                });
            } catch (e) {}
        });
        return found.sort().pop() || "";
    }
    // الصوت + النافذة نفس الخام والاقتباس
    async function netBuild() {
        var N = window.SBNote, bad = await netBuild0();
        if (!N || !bad) return;
        bad.err ? N.fail("بناء الشبكات", bad.err, null, function () { $("sn-nbuild").click(); }) : N.done("بناء الشبكات", bad.items);
    }
    async function netBuild0() {
        if (!NET.video) return netMsg("اختر الفيديو أولًا.", "w");
        var title = netTitle();
        if (!title.length) return netMsg("اكتب العنوان.", "w");
        // الستراب واللوقو مش بالمشروع المفتوح؟ منجيبهم من ملف القوالب
        var has = await jsx("sbn_netHas", {}, 20000), mg = null, nl = window.SBTpl.last ? SBTpl.last() : "";
        if (nl && fs.existsSync(path.join(nl, "NET", "Logo AJA.mogrt"))) mg = { logo: path.join(nl, "NET", "Logo AJA.mogrt"), strap: path.join(nl, "NET", "AJ - Text Strap.mogrt") };
        if (has && has.ok && !(has.logo && has.strap)) try {
            var nd = path.join(await window.SBTpl.pack(function (m) { netMsg(m); }), "NET");
            mg = { logo: path.join(nd, "Logo AJA.mogrt"), strap: path.join(nd, "AJ - Text Strap.mogrt") };
        } catch (x) { var e1 = "تعذّر جلب موقرتات الشبكات: " + (x && x.message || x); netMsg(e1, "e"); return { err: e1 }; }
        netMsg("جارٍ إنشاء السيكونس…");
        var r = await jsx("sbn_netBuild", { video: NET.video, title: title, name: "شبكات - " + title.join(" "), mg: mg }, 120000);
        if (!r || !r.ok) { var e2 = r && r.error || "تعذّر التنفيذ"; netMsg(e2, "e"); return { err: e2 }; }
        NET.seqId = r.seqId; $("sn-nexp").disabled = false;
        window.SBTel && window.SBTel("net");
        netMsg("✓ " + r.name + " — " + r.w + "×" + r.h + " بـ " + Math.round(r.fps * 100) / 100 + " فريم" + (r.logo ? "، اللوقو" : "، ⚠️ بدون لوقو") + (r.strap ? "، الستراب 5 ث" : "، ⚠️ بدون ستراب") + ". الآن حدّد المذيع أدناه وابدأ التتبع، ثم طبّق، ثم «اكسبورت».", "ok");
        await readClip();
        return { items: [r.logo ? "" : "لم يُنزَّل اللوقو", r.strap ? "" : "لم يُنزَّل ستراب العنوان"].filter(Boolean) };
    }
    async function netExport() {
        var dir = netDayDir();
        if (!dir) return netMsg("لم يُحدَّد مجلد لليوم — اختره من «📁 مجلد اليوم» في الأعلى ثم اضغط مرة أخرى.", "w");
        var preset = netPreset();
        if (!preset) return netMsg("لم يُعثر على بريسيت H.264 الخاص ببريمير.", "e");
        var out = path.join(dir, "شبكات.mp4");
        for (var k = 2; exists(out); k++) out = path.join(dir, "شبكات " + k + ".mp4");
        netMsg("جارٍ تصدير «" + path.basename(out) + "» — لن يستجيب بريمير حتى ينتهي…");
        var r = await jsx("sbn_netExport", { seqId: NET.seqId, title: netTitle(), out: out, preset: preset }, 3600000);
        if (!r || !r.ok) return netMsg(r && r.error || "تعذّر الاكسبورت", "e");
        if (!exists(out)) return netMsg("انتهى بريمير لكن لم يُعثر على الملف: " + out, "e");
        netMsg("✓ أُنشئ: " + out, "ok"); log("⬆️ اكسبورت الشبكات: " + out, "ok");
    }

    async function readClip() {
        clipMsg("جارِ قراءة الكليب من بريمير…", "muted");
        if (!exists(JSX_FILE)) return clipMsg("ملف jsx/net.jsx غير موجود في مجلد الإضافة — اضغط «تحقق من تحديث».", "e");
        var c = await jsx("sbn_clipInfo");
        if (!c || !c.ok) return clipMsg(c && c.error || "تعذّر قراءة الكليب", "e");
        if (Math.abs(c.speed - 1) > 0.001 || c.reversed) return clipMsg("الكليب عليه تغيير سرعة (" + Math.round(c.speed * 100) + "%). يعمل التتبع حاليًا على الكليبات بسرعة 100% فقط.", "e");
        S.clip = c; S.track = null; S.calc = null; S.box = null; S.boxT = null; S.thumbImgs = {};
        // الأصل بينحفظ بس إذا الكليب لسا ما عليه تتبع (ما عليه كيفريمات) أو ما في أصل محفوظ — وإلا كنا نكتب قيم التتبع فوق الأصل
        var oldO = null; try { oldO = JSON.parse(ls("orig." + (c.nodeId || c.path), "null")); } catch (e0) {}
        S.orig = c.keyed && oldO ? oldO : { pos: c.pos, scale: c.scale };
        (!c.keyed || !oldO) && lsSet("orig." + (c.nodeId || c.path), JSON.stringify(S.orig));
        if (!c.mediaW || !c.mediaH) {
            try { var inf = await py(["info", c.path]); c.mediaW = inf.w; c.mediaH = inf.h; } catch (e) {}
        }
        clipMsg(c.name + " — " + c.mediaW + "×" + c.mediaH + " على " + c.seqW + "×" + c.seqH + " — مدته " + fmt(c.outPoint - c.inPoint), "ok");
        c.keyed && log("تنبيه: على الكليب كيفريمات Position سابقة، وستُمسح عند التطبيق.", "w");
        var ft = $("sn-ft");
        ft.min = c.inPoint; ft.max = Math.max(c.inPoint, c.outPoint - 1 / c.fps); ft.step = 1 / c.fps;
        var t = c.inPoint + (c.playhead - c.start);
        if (!(c.playhead >= c.start && c.playhead < c.end)) t = c.inPoint;
        ft.value = t;
        $("sn-apply").disabled = true; $("sn-fix").disabled = true; $("sn-reset").disabled = false;
        $("sn-lost").innerHTML = ""; S.issues = []; S.issueI = null; $("sn-nav").hidden = true; $("sn-legend").hidden = true; engTag();
        if (!engineOk) await checkEngine();
        await grabFrame(t);
        drawPreview();
    }

    // ---------------------------------------------------------------- التتبع
    async function doTrack(fromHere) {
        if (!S.clip) return log("اقرأ الكليب أولاً.", "w");
        if (!engineOk) return log("ثبّت أداة التتبع أولاً.", "w");
        if (!S.box || S.boxT == null) return log("ارسم مربع حوالين المذيع على الفريم أولاً.", "w");
        if (fromHere && Math.abs(S.boxT - S.frameT) > 1e-3) return log("ارسم مربعاً جديداً على الإطار المعروض حالياً، ثم اضغط «صحّح هذه اللقطة».", "w");
        var c = S.clip, t1 = c.outPoint - 1 / c.fps, t0 = c.inPoint;
        var out = path.join(tmpDir(), "track_" + Date.now() + ".json");
        var cfg = { video: c.path, t0: t0, t1: t1, tInit: S.boxT, box: S.box, analysis: Number($("sn-q").value), thumbs: path.join(tmpDir(), "th_" + Date.now()), thumbEvery: 0.2, out: out };
        var bar0 = $("sn-bar"), fill0 = $("sn-bar-fill"), bmsg = $("sn-barmsg");
        var fm = null;
        try {
            fm = await faceModels(function (i, p) { bar0.hidden = false; bmsg.hidden = false; bmsg.textContent = "جارٍ تنزيل نموذج الوجه (مرة واحدة، نحو 10 ميغابايت)…"; fill0.style.width = Math.round(((i + p) / FACE_FILES.length) * 100) + "%"; });
        } catch (e) { fm = null; }
        bmsg.hidden = true;
        if (fm && fm.det) cfg.faceModels = fm;
        else if (!faceWarned) { faceWarned = true; log("تعذّر تنزيل نموذج الوجه، لذا استُخدم التتبّع العادي (أقل دقة). تحقّق من الاتصال بالإنترنت وأعد المحاولة.", "w"); }
        if (fromHere && S.track && S.track.shots) {
            // تصحيح: منعيد تتبع اللقطة اللي فيها هالفريم بس، بالمربع الجديد
            var fpsV = S.track.fps;
            cfg.shots = S.track.shots.map(function (sh) { return [Math.round(sh.t0 * fpsV), Math.round(sh.t1 * fpsV)]; });
            cfg.only = true;
            // المحرك بيحافظ على التتبع القديم وين ما كان صح، وبيبدّل بس المكان اللي ضاع
            var osh = S.track.shots.filter(function (sh) { return S.boxT >= sh.t0 - 1e-3 && S.boxT <= sh.t1 + 1e-3; })[0];
            if (osh && osh.mode !== "skip") cfg.old = S.track.frames.filter(function (f) { return f.t >= osh.t0 - 1e-3 && f.t <= osh.t1 + 1e-3; });
            if (S.track.rel) cfg.rel = S.track.rel;
            if (S.track.gal) cfg.gal = S.track.gal;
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
                // دمج: منستبدل فريمات هاللقطة بس (المحرك ممكن يقسمها لأكتر من لقطة لو لقى قطع ما كان مكشوف)
                var ns = data.shots || [], a = ns[0].t0 - 1e-4, b = ns[ns.length - 1].t1 + 1e-4;
                S.track.frames = S.track.frames.filter(function (f) { return f.t < a || f.t > b; }).concat(data.frames).sort(function (x, y) { return x.t - y.t; });
                var oi = -1; S.track.shots.forEach(function (sh, i) { if (Math.abs(sh.t0 - ns[0].t0) < 1e-3) oi = i; });
                if (oi > -1) {
                    var old = S.track.shots[oi];
                    ns.forEach(function (sh, i) { sh.mode = "track"; sh.user = ""; if (!i && old.dis) sh.dis = old.dis; });
                    S.track.shots.splice.apply(S.track.shots, [oi, 1].concat(ns));
                }
                if (data.engine === "face") S.track.engine = "face";
                if (data.rel && !S.track.rel) S.track.rel = data.rel;
                if (data.gal) S.track.gal = data.gal;
            } else S.track = data;
            S.thumbImgs = {};
            log("✓ اكتمل التتبّع: " + j.count + " إطار في " + Math.round((Date.now() - t) / 1000) + " ث — " + (j.shots || 1) + " لقطة" + (j.skipped ? " (" + j.skipped + " منها دون المذيع)" : "") + (j.lost ? " — فُقد في " + j.lost + " إطار (راجع الشريط أسفل الصورة)." : "."), j.lost ? "w" : "ok");
            j.face === "nobox" && log("لم يُعثر على وجه داخل المربع، لذا استُخدم التتبّع العادي (أقل دقة). إن كان وجه المذيع ظاهراً، ارسم المربع حول وجهه وكتفيه وأعد التتبّع.", "w");
            j.face === "cv" && log("نسخة OpenCV لديك لا تدعم تتبّع الوجه، لذا استُخدم التتبّع العادي. أعد تثبيت أداة التتبّع من «الأدوات والنماذج».", "w");
            window.SBNote && SBNote.play(j.lost ? "review" : "ok");
            engTag();
            listLost();
            var fixedAt = S.frameT;
            if (cfg.only) { var nx = S.issues.filter(function (x) { return x.a > fixedAt + 0.05; })[0]; nx ? goIssue(S.issues.indexOf(nx)) : S.issues.length ? goIssue(0) : null; }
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
    // ---------------------------------------------------------------- الأماكن اللي بدها مراجعة + شريط اللقطات
    // بدل قائمة طويلة تحت الصورة: شريط ملوّن تحت الفريم مباشرة (كبسة عليه بتفتح اللحظة فوق)، وزرّين «السابق/التالي»
    // بيمشوا على الأماكن اللي ضاع فيها التتبع واحد واحد — الصورة بتضل قدّامك، ما في طلوع ونزول.
    function engTag() {
        var e = $("sn-eng"); if (!e) return;
        if (!S.track) { e.hidden = true; return; }
        var face = S.track.engine === "face";
        e.hidden = false; e.className = "sn-engine" + (face ? " face" : "");
        e.textContent = face ? "تتبّع بالوجه" : "تتبّع عادي";
    }
    function issueList() {
        var out = [];
        if (!S.track) return out;
        var fr = S.track.frames, cur = null, dz = [];
        // فريمات الديزولف بأول اللقطة مخلوطة (والمذيع فيها باهت) وبتنشال عند التطبيق — مش أماكن ضايعة
        (S.track.shots || []).forEach(function (sh) { sh.dis && dz.push([sh.t0 - 1e-4, sh.t0 + sh.dis + 1e-4]); });
        fr.forEach(function (f) {
            for (var q = 0; q < dz.length; q++) if (f.t >= dz[q][0] && f.t < dz[q][1]) return;
            if (f.st === "skip") { if (cur) { cur.n >= 3 && out.push(cur); cur = null; } return; }
            if (f.st === "lost") { if (!cur) cur = { a: f.t, b: f.t, n: 0, kind: "lost" }; cur.b = f.t; cur.n++; }
            else if (cur) { cur.n >= 3 && out.push(cur); cur = null; }
        });
        cur && cur.n >= 3 && out.push(cur);
        return out;
    }
    function showAt(t) {
        // بيفتح اللحظة بالصورة اللي فوق (اللي بترسم عليها) وبالمعاينة، وبينقل رأس التشغيل ببريمير
        if (!S.clip) return;
        $("sn-ft").value = t; grabFrame(t);
        $("sn-scrub").value = t; drawPreview(); drawStrip();
        jsx("sbn_seek", S.clip.start + (t - S.clip.inPoint));
        var st = $("sn-stage"); st && st.scrollIntoView && st.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    function goIssue(i) {
        var L = S.issues || [];
        if (!L.length) return;
        S.issueI = (i + L.length) % L.length;
        var r = L[S.issueI];
        showAt(r.a);
        navText();
    }
    function navText() {
        var nav = $("sn-nav"), L = S.issues || [];
        if (!S.track) { nav.hidden = true; return; }
        nav.hidden = false;
        nav.classList.toggle("ok", !L.length);
        $("sn-prev").hidden = $("sn-next").hidden = L.length < 1;
        if (!L.length) { $("sn-navt").textContent = "✓ لم يُفقد التتبّع في أي موضع"; return; }
        var i = S.issueI == null ? -1 : S.issueI, r = L[Math.max(0, i)];
        var cnt = L.length === 1 ? "موضع واحد" : L.length === 2 ? "موضعين" : L.length + (L.length <= 10 ? " مواضع" : " موضعاً");
        $("sn-navt").textContent = (i < 0 ? "فُقد التتبّع في " + cnt + " — أوّلها " : "الموضع " + (i + 1) + " من " + L.length + ": ") +
            fmt(r.a - S.clip.inPoint) + " ← " + fmt(r.b - S.clip.inPoint) + (i < 0 ? "" : " — ارسم مربعاً جديداً واضغط «صحّح هذه اللقطة»");
    }
    function drawStrip() {
        var cv = $("sn-strip"); if (!cv || !S.clip) return;
        var w = Math.max(200, Math.round(cv.clientWidth * (window.devicePixelRatio || 1))), h = Math.round(30 * (window.devicePixelRatio || 1));
        if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h;
        var g = cv.getContext("2d"), c = S.clip, T0 = c.inPoint, D = Math.max(1e-3, c.outPoint - c.inPoint);
        var X = function (t) { return Math.max(0, Math.min(w, (t - T0) / D * w)); };
        g.clearRect(0, 0, w, h); g.fillStyle = "#0d1015"; g.fillRect(0, 0, w, h);
        var tr = S.track;
        if (tr) {
            (tr.shots && tr.shots.length ? tr.shots : [{ t0: T0, t1: c.outPoint, mode: "track" }]).forEach(function (sh) {
                var mode = sh.user || sh.mode, x0 = X(sh.t0), x1 = X(sh.t1 + 1 / (tr.fps || 25));
                g.fillStyle = mode === "skip" ? "#4a5160" : "#1046e5";
                g.fillRect(x0, h * 0.25, Math.max(1, x1 - x0 - 1), h * 0.5);
                if (sh.dis) { g.fillStyle = "#f5c451"; g.fillRect(x0, h * 0.25, Math.max(2, X(sh.t0 + sh.dis) - x0), h * 0.5); }
            });
            (S.issues || []).forEach(function (r, i) {
                g.fillStyle = i === S.issueI ? "#fff" : "#ff6b6b";
                var x0 = X(r.a), x1 = X(r.b);
                g.fillRect(x0, 0, Math.max(3, x1 - x0), h * 0.25); g.fillRect(x0, h * 0.75, Math.max(3, x1 - x0), h * 0.25);
            });
        }
        if (S.frameT != null) { g.fillStyle = "#fff"; g.fillRect(X(S.frameT) - 1, 0, 2, h); }
    }
    function listLost() {
        var box = $("sn-lost"); box.innerHTML = "";
        S.issues = issueList(); S.issueI = null;
        $("sn-legend").hidden = !S.track;
        drawStrip(); navText();
        if (!S.track) return;
        var shots = S.track.shots || [];
        if (shots.length < 2) return;
        var nSkip = shots.filter(function (sh) { return (sh.user || sh.mode) === "skip"; }).length;
        var det = document.createElement("details"); det.className = "sn-shots";
        det.open = ls("shotsOpen", "0") === "1";
        det.addEventListener("toggle", function () { lsSet("shotsOpen", det.open ? "1" : "0"); });
        var sm = document.createElement("summary");
        sm.textContent = "اللقطات (" + shots.length + ")" + (nSkip ? " — " + nSkip + " دون مذيع" : "") + " — يُقصّ المقطع عند الانتقال بين المذيع والفيديوهات";
        det.appendChild(sm);
        var list = document.createElement("div"); list.className = "sn-list";
        shots.forEach(function (sh, k) {
            var row = document.createElement("div"); row.className = "sn-lr";
            row.innerHTML = '<b></b><span></span><select><option value="track">المذيع</option><option value="skip">دون مذيع (في الوسط)</option></select><button class="link">اعرض</button>';
            row.children[0].textContent = "لقطة " + (k + 1);
            row.children[1].textContent = fmt(sh.t0 - S.clip.inPoint) + " ← " + fmt(sh.t1 - S.clip.inPoint) + (sh.dis ? " · انتقال" : "");
            var sel = row.children[2];
            sel.value = sh.user || sh.mode;
            sel.onchange = function () {
                if (this.value === "track" && sh.mode === "skip") {
                    this.value = "skip";
                    log("لم تُتتبَّع هذه اللقطة. ارسم مربعاً حول المذيع عليها في الصورة أعلاه، ثم اضغط «صحّح هذه اللقطة».", "w");
                    showAt(sh.t0 + Math.min(0.5, (sh.t1 - sh.t0) / 2));
                    return;
                }
                sh.user = this.value; recalc(); drawStrip();
            };
            row.children[3].onclick = function () { showAt(sh.t0 + Math.min(0.2, (sh.t1 - sh.t0) / 2)); };
            list.appendChild(row);
        });
        det.appendChild(list); box.appendChild(det);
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
        // القص بس بين المذيع والفيديو: اللقطات ورا بعض بنفس الوضع (فيديو ← فيديو، مذيع ← مذيع) بتضل قطعة وحدة كاملة،
        // وطول الديزولف = تبع أول لقطة فيها (الديزولف اللي بيدخل منه). القطعة بدون مذيع بتضل بالسنتر بدون كيفريمات.
        var sgl = [];
        segs().forEach(function (sg) { var pv = sgl[sgl.length - 1], sh = (tr.shots || [])[sg.k] || {}; pv && pv.mode === sg.mode ? pv.i1 = sg.i1 : sgl.push({ i0: sg.i0, i1: sg.i1, mode: sg.mode, dis: Number(sh.dis) || 0 }); });
        var cuts = sgl.slice(1).map(function (sg) { return ts[sg.i0]; });
        var plan = sgl.map(function (sg) { return { mode: sg.mode, dis: sg.dis, pos: sg.mode === "skip" ? [px[sg.i0] / W, pyv[sg.i0] / H] : null }; });
        S.calc = { s: s, w: w, h: h, W: W, H: H, px: px, py: pyv, ts: ts, keys: keys, cuts: cuts, plan: plan };
        var stabNote = st.stab > 0 && AY > 1 && (ymax - ymin) < 2 * AY ? " — لا يمكن إزالة الاهتزاز العمودي عند هذا الزوم: زِد الزوم الإضافي إلى 108% تقريبًا" : "";
        stabNote += st.stab > 0 && AX > 1 && (xmax - xmin) < 2 * AX ? " — لا يمكن إزالة الاهتزاز الأفقي عند هذا الزوم: زِد الزوم الإضافي" : "";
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
        var r = await jsx("sbn_apply", { ref: { nodeId: c.nodeId, track: c.track, startAbs: c.startAbs }, span: [c.startAbs, c.startAbs + (c.end - c.start)], seqId: c.seqId, keys: k.keys, scale: Math.round(k.s * 10000) / 100, posPixels: posPixels, cuts: $("sn-razor").checked ? k.cuts : [], plan: $("sn-razor").checked ? k.plan : null });
        $("sn-apply").disabled = false;
        if (!r || !r.ok) return log("فشل التطبيق: " + (r && r.error || ""), "e");
        log("✓ وُضعت " + r.keys + " كيفريم" + (r.verify && r.verify !== r.keys ? " (رسالة بريمير: " + r.verify + ")" : "") + " و Scale " + (k.s * 100).toFixed(1) + "%" + (r.cuts ? " — قصّيت الكليب " + r.cuts + " مرة عند تغيير اللقطات" : "") + (r.pieces ? " — حدّثت كل القطع (" + r.pieces + ")" : "") + (r.dis ? " — أُزيل " + r.dis + " ديزولف وبطّأت الفيديو المعروض" : "") + (r.tint ? " — لُوّن " + r.tint + " مقطع بلا مذيع" : "") + ". شغّل السيكونس وتأكد.", "ok");
        r.tintErr && log("التلوين: " + r.tintErr, "w");
        r.tintSkip && log("لم يُلوَّن " + r.tintSkip + " مقطع بلا مذيع لوجود إفكت عليه.", "w");
        r.razorErr && log("القص: " + r.razorErr, "w");
        r.disNote && log(/^pieces/.test(r.disNote) ? "لم يُحذف الانتقال (الديزولف): عدد القطع على الخط الزمني لا يطابق اللقطات (" + r.disNote.replace(/^pieces\s*/, "") + "). أعِد المقطع إلى أصله ثم طبّق من جديد." : "الديزولف: " + r.disNote, "w");
        r.errors && r.errors.length && log("تعذّر وضع بعض الكيفريمات: " + r.errors.join(" | "), "w");
    }
    async function reset() {
        var c = S.clip; if (!c) return;
        var o = S.orig;
        try { o = JSON.parse(ls("orig." + (c.nodeId || c.path), "null")) || o; } catch (e) {}
        var r = await jsx("sbn_reset", { ref: { nodeId: c.nodeId, track: c.track, startAbs: c.startAbs }, seqId: c.seqId, pos: o && o.pos, scale: o && o.scale });
        r && r.ok ? log("✓ عاد الكليب كما كان قبل التتبع.", "ok") : log("تعذّر الإرجاع: " + (r && r.error || ""), "e");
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
        // خيارات الإطار والحركة: بتنخفى وبتبين بزر (وبنتذكّر آخر اختيار)
        var optSet = function (show) { $("sn-opts").hidden = !show; $("sn-optbtn").textContent = show ? "إخفاء الخيارات ▴" : "إظهار الخيارات ▾"; lsSet("opts", show ? "1" : "0"); };
        optSet(ls("opts", "0") === "1");
        $("sn-optbtn").onclick = function () { optSet($("sn-opts").hidden); };
        // «كل الخيارات» ↔ «عرض مختصر» (المختصر هو الأساس، وبنتذكّر آخر اختيار). الإعدادات المخفية بتضل شغّالة بقيمها
        var modeSet = function (simple) {
            $("view-net").classList.toggle("sn-simple", simple); $("sn-num4").textContent = simple ? "٣" : "٤";
            $("sn-mode").textContent = simple ? "⚙️ كل الخيارات" : "عرض مختصر ▴"; lsSet("simple", simple ? "1" : "0");
        };
        modeSet(ls("simple", "1") === "1");
        $("sn-mode").onclick = function () { modeSet(!$("view-net").classList.contains("sn-simple")); };
        $("sn-dis").checked = true;
        $("sn-dis").onchange = function () { lsSet("dis", this.checked ? "1" : "0"); };
        $("sn-nv").onclick = netPickVideo;
        $("sn-nbuild").onclick = function () { netBuild().catch(function (e) { netMsg("خطأ: " + (e && e.message || e), "e"); }); };
        $("sn-nexp").onclick = function () { netExport().catch(function (e) { netMsg("خطأ: " + (e && e.message || e), "e"); }); };
        // العنوان للجلسة بس (ما بيرجع بعد ما تسكّر الإضافة/بريمير)
        try { localStorage.removeItem("sb.net.ntitle"); } catch (x) {}
        try { $("sn-ntitle").value = sessionStorage.getItem("sb.net.ntitle") || ""; } catch (x) {}
        $("sn-ntitle").oninput = function () { try { sessionStorage.setItem("sb.net.ntitle", this.value); } catch (x) {} };
        $("sn-read").onclick = function () { readClip().catch(function (e) { clipMsg("خطأ: " + (e && e.message || e), "e"); }); };
        $("sn-install").onclick = function () { install().catch(function () {}); };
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
            if (t < S.clip.inPoint || t > S.clip.outPoint) return log("رأس التشغيل ليس فوق الكليب.", "w");
            $("sn-ft").value = t; grabFrame(t);
        };
        $("sn-prev").onclick = function () { goIssue(S.issueI == null ? (S.issues || []).length - 1 : S.issueI - 1); };
        $("sn-next").onclick = function () { goIssue(S.issueI == null ? 0 : S.issueI + 1); };
        var stripAt = function (e) {
            if (!S.clip) return;
            var r = this.getBoundingClientRect(), x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
            var t = S.clip.inPoint + x * (S.clip.outPoint - S.clip.inPoint);
            // كبسة قريبة من مكان ضايع = روح عليه (وصير هو «الحالي» بالأزرار)
            var L = S.issues || [], hit = -1;
            L.forEach(function (q, i) { if (t >= q.a - 0.3 && t <= q.b + 0.3) hit = i; });
            if (hit > -1) goIssue(hit); else showAt(t);
        };
        $("sn-strip").addEventListener("click", stripAt);
        window.addEventListener("resize", function () { drawStrip(); });
        $("sn-track").onclick = function () { doTrack(false); };
        $("sn-fix").onclick = function () { doTrack(true); };
        $("sn-cancel").onclick = function () { killAll(); };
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
        cx.setTransform(1, 0, 0, 1, 0, 0);
        if (!im) { cx.fillStyle = "#000"; cx.fillRect(0, 0, cv.width, cv.height); cx.fillStyle = "#777"; cx.font = "15px sans-serif"; cx.textAlign = "center"; cx.fillText("حدد كليب الفيديو واضغط «خذ المحدّد» (١)", cv.width / 2, cv.height / 2); return; }
        // نعرض اللي على الشاشة: فريم السيكونس نفسه (إذا قدرنا نصدّره)، وإلا الجزء الباين من الفيديو.
        // الرسم فوقه (المربع، المسار…) بإحداثيات الفيديو — منحوّلها لمكانها على الشاشة.
        var sv = PT.simg ? (PT.sview || ptView()) : null, W, H, cw, ch;
        if (sv) {
            cw = PT.simg.naturalWidth; ch = PT.simg.naturalHeight; cv.width = cw; cv.height = ch;
            cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(PT.simg, 0, 0);
            W = cw / (sv[2] - sv[0]); H = ch / (sv[3] - sv[1]);
            cx.setTransform(1, 0, 0, 1, -sv[0] * W, -sv[1] * H);
        } else {
            W = im.naturalWidth; H = im.naturalHeight;
            var cr = ptCrop(), cx0 = cr[0] * W, cy0 = cr[1] * H;
            cw = Math.max(1, Math.round((cr[2] - cr[0]) * W)); ch = Math.max(1, Math.round((cr[3] - cr[1]) * H));
            cv.width = cw; cv.height = ch;
            cx.setTransform(1, 0, 0, 1, -cx0, -cy0); cx.drawImage(im, 0, 0);
        }
        var lw = Math.max(2, Math.max(cw, ch) / 420);
        PT.vis = [cx0, cy0, cw, ch];
        if (PT.data && PT.foot && PT.data.frames[0] && PT.data.frames[0].x != null) {
            // مسار الحركة: خط متدرّج (باهت بالبداية، قوي بالآخر)، والأماكن اللي كان فيها الشي مخفي متقطّعة
            var fr = PT.data.frames, sx = W / PT.data.w, sy = H / PT.data.h, nF = fr.length;
            cx.lineCap = "round"; cx.lineJoin = "round";
            for (var i = 1; i < nF; i++) {
                var a0 = fr[i - 1], a1 = fr[i], hid = a0.st === "lost" || a1.st === "lost";
                cx.globalAlpha = 0.35 + 0.65 * i / nF;
                cx.setLineDash(hid ? [2 * lw, 2 * lw] : []);
                cx.strokeStyle = hid ? "rgba(255,255,255,.55)" : "#38e1a1"; cx.lineWidth = hid ? lw : 1.6 * lw;
                cx.beginPath(); cx.moveTo(a0.x * sx, a0.y * sy); cx.lineTo(a1.x * sx, a1.y * sy); cx.stroke();
            }
            cx.setLineDash([]); cx.globalAlpha = 1;
            var fl = fr[nF - 1], ff = fr[0];
            [[ff, "rgba(255,255,255,.9)"], [fl, "#38e1a1"]].forEach(function (pp) {
                cx.beginPath(); cx.arc(pp[0].x * sx, pp[0].y * sy, 2.2 * lw, 0, 7); cx.fillStyle = pp[1]; cx.fill();
                cx.lineWidth = lw * 0.8; cx.strokeStyle = "rgba(0,0,0,.6)"; cx.stroke();
            });
        }
        if (PT.poly && !ptDrag) {
            cx.beginPath(); PT.poly.forEach(function (q, i) { i ? cx.lineTo(q[0] * W, q[1] * H) : cx.moveTo(q[0] * W, q[1] * H); }); cx.closePath();
            cx.fillStyle = "rgba(255,120,30,.45)"; cx.fill(); cx.strokeStyle = "#ffb070"; cx.lineWidth = lw; cx.stroke();
            ptGhost(cx, W, H, lw); ptPin(cx, W, H, lw);
            return;
        }
        var b = ptDrag ? ptDrag.box : PT.box;
        if (b) ptTarget(cx, W, H, lw, b);
        if (b) ptGhost(cx, W, H, lw);
        if (b) ptPin(cx, W, H, lw);
    }
    var ptDrag = null;
    // نقطة العنصر (نسبة من صورة الفيديو): نص الشي، أو الدبوس اللي اختاره المستخدم
    // علامة الشي اللي بنتبعه: تعتيم خفيف برّاه + زوايا بدل المربع + دائرة تصويب بالنص + اسم صغير فوقه
    // علامة الشي اللي بنتبعه: زوايا رفيعة + نقطة صغيرة بالنص (بدون مربع كامل ولا كتابة فوق الصورة)
    function ptTarget(cx, W, H, lw, b) {
        var x = b[0] * W, y = b[1] * H, w = b[2] * W, h = b[3] * H, col = "#38e1a1";
        cx.save();
        cx.fillStyle = "rgba(56,225,161,.07)"; cx.fillRect(x, y, w, h);
        var c = Math.max(5 * lw, Math.min(w, h) * 0.18);
        cx.lineWidth = 1.6 * lw; cx.strokeStyle = col; cx.lineCap = "round"; cx.lineJoin = "round";
        cx.shadowColor = "rgba(0,0,0,.65)"; cx.shadowBlur = 2.5 * lw;
        cx.beginPath();
        cx.moveTo(x, y + c); cx.lineTo(x, y); cx.lineTo(x + c, y);
        cx.moveTo(x + w - c, y); cx.lineTo(x + w, y); cx.lineTo(x + w, y + c);
        cx.moveTo(x + w, y + h - c); cx.lineTo(x + w, y + h); cx.lineTo(x + w - c, y + h);
        cx.moveTo(x + c, y + h); cx.lineTo(x, y + h); cx.lineTo(x, y + h - c);
        cx.stroke();
        var mx = x + w / 2, my = y + h / 2, t = 2.6 * lw;
        cx.lineWidth = 1.1 * lw;
        cx.beginPath(); cx.moveTo(mx - t, my); cx.lineTo(mx + t, my); cx.moveTo(mx, my - t); cx.lineTo(mx, my + t); cx.stroke();
        cx.restore();
    }
    // مربع «العنصر هون»: وين رح يقعد العنصر على الشي (تقريبي) — بيبيّن إنو العنصر مربوط
    function ptGhost(cx, W, H, lw) {
        var a = ptAnchor(), e = PT.elem; if (!a || !e) return;
        var w = Math.min(W * 0.26, Math.max(W * 0.1, (PT.box ? PT.box[2] * W : W * 0.2) * 1.1)), h = Math.max(w * 0.42, 10 * lw), x = a[0] * W - w / 2, y = a[1] * H - h / 2;
        cx.save(); cx.setLineDash([5 * lw, 3 * lw]); cx.lineWidth = 1.3 * lw; cx.strokeStyle = "#ffb020"; cx.fillStyle = "rgba(255,176,32,.14)";
        cx.beginPath(); cx.rect(x, y, w, h); cx.fill(); cx.stroke(); cx.setLineDash([]);
        cx.fillStyle = "#ffd488"; cx.font = Math.round(7 * lw) + "px sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle";
        cx.fillText("✨ " + String(e.name || "العنصر").slice(0, 22), x + w / 2, y + h / 2); cx.restore();
    }
    function ptAnchor() {
        if (PT.place === "spot" && PT.spot) return PT.spot;
        if (PT.place !== "keep" && PT.box) return [PT.box[0] + PT.box[2] / 2, PT.box[1] + PT.box[3] / 2];
        return null;
    }
    // الجزء من الفيديو اللي باين فعلاً بالسيكونس (نسبة من صورة الفيديو) — الباقي برّا الكادر
    function ptView() {
        var f = PT.foot; if (!f || !f.mediaW || !f.mediaH || !f.seqW || !f.seqH || !f.pos) return null;
        var P = f.pos; if (!(Math.abs(P[0]) > 2 || Math.abs(P[1]) > 2)) P = [P[0] * f.seqW, P[1] * f.seqH];
        var ks = (Number(f.scale) || 100) / 100, x0 = P[0] - ks * f.mediaW / 2, y0 = P[1] - ks * f.mediaH / 2;
        return [(-x0) / (ks * f.mediaW), (-y0) / (ks * f.mediaH), (f.seqW - x0) / (ks * f.mediaW), (f.seqH - y0) / (ks * f.mediaH)];
    }
    // باين على الشاشة؟ إذا معروض فريم السيكونس، منعتمد على المطابقة مع الشاشة (أدق من إعدادات الكليب لأنها بتمسك الإفكتات)
    function ptVisible(a) { if (PT.simg && !PT.sview) return true; var v = PT.simg ? PT.sview : ptView(); return !v || !a || (a[0] >= v[0] && a[0] <= v[2] && a[1] >= v[1] && a[1] <= v[3]); }
    function ptShade(cx, W, H, lw) {
        var v = ptView(); if (!v) return;
        var x0 = Math.max(0, v[0]) * W, y0 = Math.max(0, v[1]) * H, x1 = Math.min(1, v[2]) * W, y1 = Math.min(1, v[3]) * H;
        if (x0 <= 0 && y0 <= 0 && x1 >= W && y1 >= H) return;
        cx.fillStyle = "rgba(0,0,0,.6)";
        cx.fillRect(0, 0, W, y0); cx.fillRect(0, y1, W, H - y1); cx.fillRect(0, y0, x0, y1 - y0); cx.fillRect(x1, y0, W - x1, y1 - y0);
        cx.setLineDash([6 * lw, 4 * lw]); cx.strokeStyle = "rgba(255,255,255,.85)"; cx.lineWidth = lw; cx.strokeRect(x0, y0, x1 - x0, y1 - y0); cx.setLineDash([]);
        cx.fillStyle = "#fff"; cx.font = Math.round(13 * lw / 2) + "px sans-serif"; cx.textAlign = "left"; cx.fillText("الظاهر في السيكونس", x0 + 4 * lw, y0 + 9 * lw);
    }
    // مكان العنصر: بس إذا اخترت مكان غير نص الشي (بالنص علامة التصويب بتكفي) — حلقة صغيرة مع خط رفيع للشي
    function ptPin(cx, W, H, lw) {
        if (PT.place !== "spot" || !PT.spot) return;
        var a = PT.spot, x = a[0] * W, y = a[1] * H, r = 3.2 * lw, b = PT.box;
        cx.save();
        if (b) {
            cx.setLineDash([2 * lw, 2 * lw]); cx.lineWidth = lw * 0.7; cx.strokeStyle = "rgba(255,255,255,.7)";
            cx.beginPath(); cx.moveTo((b[0] + b[2] / 2) * W, (b[1] + b[3] / 2) * H); cx.lineTo(x, y); cx.stroke(); cx.setLineDash([]);
        }
        cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = 3 * lw;
        cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.fillStyle = "rgba(255,176,32,.25)"; cx.fill();
        cx.lineWidth = 1.4 * lw; cx.strokeStyle = "#ffb020"; cx.stroke();
        cx.beginPath(); cx.arc(x, y, r * 0.35, 0, 7); cx.fillStyle = "#fff"; cx.fill();
        cx.restore();
    }
    // يحط العنصر (Position) فوق نقطة الفيديو المختارة بفريم البداية — قبل حساب التتبع
    async function ptPlaceElem() {
        var a = ptAnchor(), e = PT.elem, f = PT.foot;
        if (!a || !e || !f) return true;
        var W = e.seqW || f.seqW, H = e.seqH || f.seqH, mw = f.mediaW || (PT.data && PT.data.w), mh = f.mediaH || (PT.data && PT.data.h);
        if (!mw || !mh) return true;
        var fp = await jsx("sbn_posAt", { ref: { nodeId: f.nodeId, track: f.track, startAbs: f.startAbs }, seqId: f.seqId, times: [PT.t] });
        var P = fp && fp.ok && fp.pos && fp.pos[0] ? fp.pos[0] : f.pos;
        if (!P) return true;
        if (!(Math.abs(P[0]) > 2 || Math.abs(P[1]) > 2)) P = [P[0] * W, P[1] * H];
        var ks = (Number(f.scale) || 100) / 100;
        var x = P[0] + ks * (a[0] * mw - mw / 2), y = P[1] + ks * (a[1] * mh - mh / 2);
        var pix = Math.abs(e.pos[0]) > 2 || Math.abs(e.pos[1]) > 2;
        e.pos = pix ? [x, y] : [x / W, y / H];
        return true;
    }
    // ===== 🔍 زوم على صورة التراك: منكبّر الكانفاس نفسه (CSS) — ptPt بيقرأ مكانه الحقيقي عالشاشة، فالكبسات بتضل دقيقة
    var PZ = { z: 1, x: 0, y: 0, pan: null };
    function ptZoomApply() {
        var cv = $("pt-cv"), w = $("pt-cvw"); if (!cv || !w) return;
        var W = cv.offsetWidth, H = cv.offsetHeight;
        PZ.z = Math.min(8, Math.max(1, PZ.z));
        PZ.x = Math.min(0, Math.max(W - W * PZ.z, PZ.x)); PZ.y = Math.min(0, Math.max(H - H * PZ.z, PZ.y));
        if (PZ.z <= 1.001) { PZ.z = 1; PZ.x = PZ.y = 0; }
        cv.style.transform = PZ.z === 1 ? "" : "translate(" + PZ.x + "px," + PZ.y + "px) scale(" + PZ.z + ")";
        $("pt-z0") && ($("pt-z0").hidden = PZ.z === 1);
    }
    function ptZoomAt(f, px, py) { // px/py: مكان الماوس جوّا الإطار — النقطة اللي تحته بتضل مكانها
        var z1 = Math.min(8, Math.max(1, PZ.z * f)), cx = (px - PZ.x) / PZ.z, cy = (py - PZ.y) / PZ.z;
        PZ.x = px - cx * z1; PZ.y = py - cy * z1; PZ.z = z1; ptZoomApply();
    }
    function ptZoomReset() { PZ.z = 1; PZ.x = PZ.y = 0; ptZoomApply(); }
    function ptZoomInit() {
        var w = $("pt-cvw"); if (!w) return; PZ.z = 1; PZ.x = PZ.y = 0;
        var mid = function () { return [w.clientWidth / 2, w.clientHeight / 2]; };
        w.addEventListener("wheel", function (e) {
            if (!PT.img) return; e.preventDefault();
            var r = w.getBoundingClientRect(); ptZoomAt(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0025)), e.clientX - r.left, e.clientY - r.top);
        }, { passive: false });
        // تحريك الصورة وهي مكبّرة: Alt + سحب، أو زر الماوس النص (قبل ما يوصل للكانفاس، فما بيرسم مربع)
        w.addEventListener("mousedown", function (e) {
            if (PZ.z === 1 || !(e.altKey || e.button === 1)) return;
            e.preventDefault(); e.stopPropagation(); PZ.pan = [e.clientX, e.clientY, PZ.x, PZ.y]; w.style.cursor = "grabbing";
        }, true);
        // كل فتحة للنافذة كانت تزيد مستمعين على window وما بينشالوا — منشيل القديمين أول
        PZ.mv && window.removeEventListener("mousemove", PZ.mv); PZ.up && window.removeEventListener("mouseup", PZ.up);
        PZ.mv = function (e) { if (!PZ.pan) return; PZ.x = PZ.pan[2] + e.clientX - PZ.pan[0]; PZ.y = PZ.pan[3] + e.clientY - PZ.pan[1]; ptZoomApply(); };
        PZ.up = function () { if (PZ.pan) { PZ.pan = null; w.style.cursor = ""; } };
        window.addEventListener("mousemove", PZ.mv); window.addEventListener("mouseup", PZ.up);
        $("pt-zi").onclick = function () { var m = mid(); ptZoomAt(1.6, m[0], m[1]); };
        $("pt-zo").onclick = function () { var m = mid(); ptZoomAt(1 / 1.6, m[0], m[1]); };
        $("pt-z0").onclick = ptZoomReset;
    }
    function ptPt(e) {
        // الكانفاس object-fit:contain — الصورة ممكن يكون حواليها أسود؛ منحسب على الصورة نفسها
        // والكانفاس بيعرض بس الجزء الباين بالسيكونس، فمنرجّع الإحداثيات لنسبة من الصورة الكاملة
        var cv = $("pt-cv"), r = cv.getBoundingClientRect(), iw = cv.width, ih = cv.height;
        var k = Math.min(r.width / iw, r.height / ih), dw = iw * k, dh = ih * k, ox = r.left + (r.width - dw) / 2, oy = r.top + (r.height - dh) / 2;
        var u = Math.min(1, Math.max(0, (e.clientX - ox) / dw)), v = Math.min(1, Math.max(0, (e.clientY - oy) / dh)), cr = ptCrop();
        return [Math.min(1, Math.max(0, cr[0] + u * (cr[2] - cr[0]))), Math.min(1, Math.max(0, cr[1] + v * (cr[3] - cr[1])))];
    }
    // الجزء الباين من الفيديو بالسيكونس (نسبة من الصورة) — كل الصورة إذا الفيديو كله باين
    function ptCrop() {
        var v = ptView(); if (!v && PT.simg && PT.sview) return PT.sview; if (!v) return [0, 0, 1, 1];
        if (PT.simg) return PT.sview || v; // فريم السيكونس: الكانفاس = الشاشة كلها (حتى لو فيها أجزاء برّا الفيديو)
        var c = [Math.max(0, v[0]), Math.max(0, v[1]), Math.min(1, v[2]), Math.min(1, v[3])];
        return c[2] - c[0] > 0.02 && c[3] - c[1] > 0.02 ? c : [0, 0, 1, 1];
    }
    async function ptFoot() {
        ptMsg("جارِ قراءة كليب الفيديو…");
        var c = await jsx("sbn_clipInfo");
        if (!c || !c.ok) return ptMsg(c && c.error || "تعذّر قراءة الكليب", "e");
        if (Math.abs(c.speed - 1) > 0.001 || c.reversed) return ptMsg("كليب الفيديو عليه تغيير سرعة (" + Math.round(c.speed * 100) + "%) — يعمل التتبع على سرعة 100% فقط.", "e");
        if (!engineOk) await checkEngine();
        if (!engineOk) return ptMsg("أداة التتبع (Python + OpenCV) غير مثبّتة — ثبّتها مرة واحدة من تبويب «شبكات» (زر التثبيت) ثم عد.", "e");
        if (!c.mediaW || !c.mediaH) { try { var inf = await py(["info", c.path]); c.mediaW = inf.w; c.mediaH = inf.h; } catch (e) {} }
        var t = c.inPoint + (c.playhead - c.start);
        if (!(c.playhead >= c.start && c.playhead < c.end)) { t = c.inPoint; ptMsg("رأس التشغيل ليس فوق الكليب — أُخذ أول فريم. ضع رأس التشغيل على الفريم الذي وضعت فيه العنصر وأعد «خذ المحدّد» (١).", "w"); }
        PT.foot = c; PT.t = t; PT.box = null; PT.data = null; PT.mask = null; PT.poly = null; PT.spot = null; PT.pick = false;
        $("pt-footn").textContent = c.name + " — " + (c.mediaW || "?") + "×" + (c.mediaH || "?");
        var f = path.join(tmpDir(), "pt_" + Date.now() + ".jpg");
        try { await py(["frame", c.path, String(t), f, "960"]); PT.img = await loadImg(f); ptZoomReset(); }
        catch (e) { return ptMsg("تعذّر جلب الفريم: " + e.message, "e"); }
        // نعرض الفريم متل ما هو على الشاشة (السيكونس كامل: الكليب بمكانه وحجمه + الكتابة والعناصر فوقه)
        PT.simg = null; PT.sview = null;
        if (c.playhead >= c.start && c.playhead < c.end) {
            try {
                // بريمير بيزيد «.png» لحاله على الاسم
                var sb = path.join(tmpDir(), "pt_seq_" + Date.now()), sp = sb + ".png";
                var r = await jsx("sbn_seqFrame", { path: sb });
                if (r && r.ok) {
                    for (var w = 0; w < 40 && !(fs.existsSync(sp) && fs.statSync(sp).size > 0); w++) await new Promise(function (ok) { setTimeout(ok, 150); });
                    if (fs.existsSync(sp)) {
                        await new Promise(function (ok) { setTimeout(ok, 200); });
                        PT.simg = await loadImg(sp);
                        // وين الفيديو بالزبط على الشاشة: مطابقة الصورتين (بتمسك أي Scale/Adjustment/Crop)، وإلا من إعدادات الكليب
                        try { var rg = await py(["register", f, sp]); PT.sview = rg && rg.view; } catch (eR) { PT.sview = null; }
                    }
                }
            } catch (eS) { PT.simg = null; }
        }
        ptDraw();
        /ليس فوق/.test($("pt-msg").textContent) || ptMsg("👆 اضغط على الجسم الذي تريد التثبيت عليه (المبنى، الرأس…) ليُحدَّد تلقائيًا، أو اسحب مربعًا يدويًا.");
    }
    // كبسة على الصورة ← MobileSAM بيحدد الشي كله (ينزل النموذج أول مرة ~40 ميغا)
    var segBusy = false;
    async function ptSeg(pt) {
        if (!PT.foot || !PT.img || segBusy) return;
        segBusy = true;
        try {
            var out = path.join(tmpDir(), "pt_mask_" + Date.now() + ".png"), r;
            ptMsg("🔍 جارِ تحديد العنصر…");
            try { r = await py(["segment", PT.foot.path, String(PT.t), String(pt[0]), String(pt[1]), out]); }
            catch (e) {
                if (!/مش منزّل|غير منزّل/.test(e.message)) throw e;
                ptMsg("⬇️ أول مرة: جارٍ تنزيل نموذج تحديد العناصر (نحو 40 ميغابايت، مرة واحدة فقط)…");
                $("pt-bar").hidden = false; $("pt-fill").style.width = "0";
                try { await py(["samget"], function (p) { $("pt-fill").style.width = Math.round(p * 100) + "%"; }); }
                catch (e2) { throw new Error("تعذّر تنزيل النموذج: " + e2.message + " — يمكنك رسم مربع يدويًا بالسحب."); }
                finally { $("pt-bar").hidden = true; }
                ptMsg("🔍 جارِ تحديد العنصر…");
                r = await py(["segment", PT.foot.path, String(PT.t), String(pt[0]), String(pt[1]), out]);
            }
            PT.box = r.box; PT.mask = r.mask; PT.poly = r.poly; PT.data = null;
            ptDraw();
            if (PT.place === "spot") { PT.spot = null; PT.pick = true; return ptMsg("✓ حُدّد الجسم (البرتقالي). الآن 📍 اضغط على المكان الذي تريد وضع العنصر فيه.", "ok"); }
            ptMsg("✓ حُدّد (البرتقالي). إذا لم يكن المقصود، فاضغط في مكان آخر. " + (PT.elem ? "اضغط «" + $("pt-go").textContent + "»." : "الآن حدد العنصر بالتايملاين واضغط «خذ المحدّد» (٣)."), "ok");
        } finally { segBusy = false; }
    }
    async function ptElem() {
        var e = await jsx("sbn_clipInfo", { any: true });
        if (!e || !e.ok) return ptMsg(e && e.error || "تعذّر قراءة العنصر", "e");
        if (PT.foot && (e.nodeId && e.nodeId === PT.foot.nodeId || e.track === PT.foot.track && Math.abs(e.startAbs - PT.foot.startAbs) < 0.001)) return ptMsg("هذا كليب الفيديو نفسه — حدّد العنصر الذي فوقه (الكلمة/الأيقونة) واضغط «خذ المحدّد» (٣).", "e");
        if (!e.hasMotion || !e.pos) return ptMsg("لا يوجد على العنصر Motion (Position)، فلا يمكن تحريكه.", "e");
        PT.elem = e;
        try { var kO = "sb.pt.orig." + (e.nodeId || e.startAbs); (!e.keyed || !localStorage.getItem(kO)) && localStorage.setItem(kO, JSON.stringify({ pos: e.pos, scale: e.scale, rot: e.rot || 0 })); } catch (x) {}
        $("pt-elemn").textContent = e.name + (e.keyed ? " (ستُستبدل كيفريمات Position القديمة)" : "");
        $("pt-reset").disabled = false;
        ptMsg("✓ العنصر: " + e.name + " — اضغط «🎯 تتبّع وطبّق».", "ok");
    }
    function ptRange() {
        var f = PT.foot, e = PT.elem, s0 = Math.max(e.start, f.start), s1 = Math.min(e.end, f.end);
        return s1 - s0 < 1 / (f.fps || 25) ? null : [s0, s1];
    }
    async function ptTrack() {
        if (!PT.foot) return ptMsg("حدّد كليب الفيديو واضغط «خذ المحدّد» (١) أولًا.", "w");
        if (!PT.box) return ptMsg("ارسم مربعًا حول الجسم الذي تريد تتبّعه.", "w");
        if (!PT.elem) return ptMsg("حدد العنصر واضغط «خذ المحدّد» (٣).", "w");
        var rg = ptRange();
        if (!rg) return ptMsg("العنصر ليس فوق كليب الفيديو على التايم لاين (لا يوجد وقت مشترك بينهما).", "e");
        if (PT.place !== "keep" && !ptVisible(ptAnchor())) return ptMsg("⚠️ المكان الذي اخترته خارج الشاشة في السيكونس، ولن يظهر العنصر. اختر موضعًا ظاهرًا في الصورة.", "e");
        var f = PT.foot, t0 = f.inPoint + (rg[0] - f.start), t1 = f.inPoint + (rg[1] - f.start);
        t0 = Math.min(t0, PT.t); t1 = Math.max(t1, PT.t);
        var out = path.join(tmpDir(), "pt_" + Date.now() + ".json"), cfgF = path.join(tmpDir(), "pt_cfg_" + Date.now() + ".json");
        var plane = !!($("pt-3d") && $("pt-3d").checked); PT.stab = false;
        // «يمشي مع شي»: المحرك الأقوى (SAM 2 بيعرف شكل الشي بكل فريم + نقاط جوّاه بس) — بيطلع المكان والحجم (الزوم)،
        // وبيتجاهل اللي بيعدّي من قدّامه. إذا فشل لأي سبب منرجع للمحرك القديم (مكان بس).
        fs.writeFileSync(cfgF, JSON.stringify({ video: f.path, t0: t0, t1: t1, tInit: PT.t, box: PT.box, mask: PT.mask || null, analysis: plane ? 1280 : 960, sam2: true, out: out }), "utf8");
        $("pt-bar").hidden = false; $("pt-fill").style.width = "0"; ptBusyBtns(true); $("pt-cancel").hidden = false;
        ptMsg("جارِ التتبع (" + fmt(t1 - t0) + ")…"); PT.cancelled = false;
        var tm = Date.now();
        try {
            var prog = function (p) { $("pt-fill") && ($("pt-fill").style.width = Math.round(p * 100) + "%"); }, j;
            if (plane) j = await py(["plane", cfgF], prog);
            else {
                // المحرك الأساسي: تتبع «جامد» (مكان + حجم + دوران لكل فريم، بدون تنعيم). إذا ما زبط ← SAM 2 ← العادي
                try { var cr = JSON.parse(fs.readFileSync(cfgF, "utf8")); cr.analysis = 1280; fs.writeFileSync(cfgF, JSON.stringify(cr), "utf8"); j = await py(["rigid", cfgF], prog); }
                catch (eR) { if (PT.cancelled) throw eR; j = null; ptMsg("جارٍ التتبع بمحرك آخر…"); }
                if (!j) try { j = await py(["follow", cfgF], prog); }
                catch (eF) {
                    if (PT.cancelled) throw eF;
                    var cf = JSON.parse(fs.readFileSync(cfgF, "utf8")); cf.analysis = 1920; fs.writeFileSync(cfgF, JSON.stringify(cf), "utf8");
                    ptMsg("تعذّر استخدام المحرك القوي (" + (eF.message || eF) + ") — جارِ التتبع بالطريقة العادية…");
                    j = await py(["point", cfgF], prog);
                }
            }
            PT.data = JSON.parse(fs.readFileSync(out, "utf8"));
            ptDraw();
            await ptApply("تتبّعت " + j.count + " فريم بـ " + Math.round((Date.now() - tm) / 1000) + " ث" + (j.lost ? " (" + j.lost + " فريم اختفى فيه الجسم أو تغيّر شكله، وقُدّر موضعه من الفريمات المجاورة)" : ""));
        } catch (e) { ptMsg("فشل التتبع: " + (e.message || e), "e"); }
        finally { $("pt-bar") && ($("pt-bar").hidden = true, ptBusyBtns(false), $("pt-cancel").hidden = true); }
    }
    // ===== 📎 تتبع ماسك بريمير (Object Mask): بريمير بيحفظ نتيجة التتبع بملفات ‎.prmf‎ بمجلد «<المشروع> Masks» جنب المشروع.
    // كل ملف فيه جدول (FlatBuffers) فيه لكل فريم: الوقت + مربع الشي (مكانه وحجمه). منقرأ المربع بس (صورة الماسك نفسها مضغوطة بصيغة خاصة).
    function pmReadPrmf(file) {
        var b = fs.readFileSync(file);
        if (b.length < 48 || b.toString("latin1", 0, 4) !== "prmf") throw new Error("ملف ماسك غير معروف");
        var to = Number(b.readBigUInt64LE(8)), T = b.subarray(to);
        var u32 = function (o) { return T.readUInt32LE(o); }, i32 = function (o) { return T.readInt32LE(o); };
        var fld = function (t, i) { var vt = t - i32(t), vl = T.readUInt16LE(vt); return 4 + 2 * i < vl ? T.readUInt16LE(vt + 4 + 2 * i) : 0; };
        var root = u32(0), fo = fld(root, 2); if (!fo) throw new Error("ملف ماسك فارغ");
        var vp = root + fo + u32(root + fo), n = u32(vp), fr = [];
        for (var k = 0; k < n; k++) {
            var p = vp + 4 + 4 * k, t = p + u32(p);
            var o1 = fld(t, 1), o3 = fld(t, 3), o4 = fld(t, 4), o7 = fld(t, 7), o8 = fld(t, 8);
            if (!o3 || !o4) continue;
            var tk = o1 ? Number(T.readBigInt64LE(t + o1)) : 0, dm = [i32(t + o4), i32(t + o4 + 4)];
            // نوعين: الماسك مقصوص حوالين الشي (منطقة القص + شبكة 512) — أو الفريم كامل (المربع بالبكسل مباشرة)
            var bx = [0, 1, 2, 3].map(function (q) { return i32(t + o3 + 4 * q); });
            var cr = o7 ? [0, 1, 2, 3].map(function (q) { return i32(t + o7 + 4 * q); }) : [0, 0, dm[0], dm[1]];
            var gw = o8 ? i32(t + o8) : dm[0], gh = o8 ? i32(t + o8 + 4) : dm[1];
            if (!(gw > 0 && gh > 0)) continue;
            var X = cr[0] + bx[0] * cr[2] / gw, Y = cr[1] + bx[1] * cr[3] / gh, W = bx[2] * cr[2] / gw, H = bx[3] * cr[3] / gh;
            fr.push({ t: tk / 254016000000, x: X + W / 2, y: Y + H / 2, bw: W, bh: H, dim: dm });
        }
        fr.sort(function (a, c) { return a.t - c.t; });
        return fr;
    }
    // الكليب بالمشروع: nodeId تبع ExtendScript (hex) = <Node><ID> (عشري) تبع VideoClipTrackItem بملف المشروع.
    // إذا مش موجود (سيكونس منسوخ أو كليب جديد ما انحفظ): منفتش عن كليب لنفس الملف بنفس نقطة البداية عليه ماسك
    function pmFindMasks(projPath, foot) {
        var raw = fs.readFileSync(projPath), x;
        try { x = require("zlib").gunzipSync(raw).toString("utf8"); } catch (e) { x = raw.toString("utf8"); }
        var idx = {}, mm, rid = / ObjectID="(\d+)"/g;
        while ((mm = rid.exec(x))) idx[mm[1]] = mm.index;
        var obj = function (id) {
            var i = idx[id]; if (i == null) return null;
            var s = x.lastIndexOf("<", i), tag = x.slice(s + 1, i), e = x.indexOf("</" + tag + ">", i);
            return e < 0 ? null : x.slice(s, e);
        };
        var refs = function (s, re) { var o = [], m; re.lastIndex = 0; while ((m = re.exec(s))) o.push(m[1]); return o; };
        var one = function (s, re) { var m = s && s.match(re); return m ? m[1] : null; };
        var dir = path.join(path.dirname(projPath), path.basename(projPath).replace(/\.prproj$/i, "") + " Masks");
        var masksOf = function (item, out) {
            var ch = obj(one(item, /<Components ObjectRef="(\d+)"/)); if (!ch) return;
            refs(ch, /<Component Index="\d+" ObjectRef="(\d+)"/g).forEach(function (cid) {
                var c = obj(cid); if (!c) return;
                refs(c, /<SubComponent Index="\d+" ObjectRef="(\d+)"/g).forEach(function (sid) {
                    var sc = obj(sid); if (!sc || sc.indexOf("AEMask2") < 0) return;
                    refs(sc, /<Param Index="\d+" ObjectRef="(\d+)"/g).forEach(function (pid) {
                        var pr = obj(pid); if (!pr || pr.indexOf("<Name>Tracker</Name>") < 0) return;
                        var b64 = one(pr, /<StartKeyframeValue[^>]*>([^<]+)</); if (!b64) return;
                        (Buffer.from(b64.trim(), "base64").toString("latin1").match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g) || []).forEach(function (u) {
                            var f = path.join(dir, u + ".prmf");
                            if (fs.existsSync(f) && !out.some(function (q) { return q.file === f; })) out.push({ file: f, mtime: fs.statSync(f).mtimeMs });
                        });
                    });
                });
            });
        };
        var items = refs(x, /<VideoClipTrackItem ObjectID="(\d+)"/g), out = [], dec = String(parseInt(foot.nodeId, 16));
        items.some(function (id) { var it = obj(id); if (it && one(it, /<Node Version="\d+">\s*<ID>(\d+)<\/ID>/) === dec) { masksOf(it, out); return true; } return false; });
        if (out.length) return { masks: out, exact: true };
        var un = function (s) { return String(s || "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&"); };
        var inT = (foot.inPoint || 0) * 254016000000, tol = 254016000000 / (foot.fps || 25), nm = String(foot.name || "");
        items.forEach(function (id) {
            var it = obj(id); if (!it || it.indexOf("<Components ObjectRef=") < 0) return;
            var sc = obj(one(it, /<SubClip ObjectRef="(\d+)"/)); if (!sc || un(one(sc, /<Name>([^<]*)<\/Name>/)) !== nm) return;
            var vc = obj(one(sc, /<Clip ObjectRef="(\d+)"/)), ip = Number(one(vc, /<InPoint>(-?\d+)<\/InPoint>/) || 0);
            if (Math.abs(ip - inT) <= tol) masksOf(it, out);
        });
        return { masks: out, exact: false };
    }
    async function ptPremMask() {
        if (!PT.foot) return ptMsg("حدّد كليب الفيديو الذي عليه الماسك واضغط «خذ المحدّد» (١) أولًا.", "w");
        if (!PT.elem) return ptMsg("حدد العنصر واضغط «خذ المحدّد» (٣).", "w");
        var rg = ptRange();
        if (!rg) return ptMsg("العنصر ليس فوق كليب الفيديو على التايم لاين (لا يوجد وقت مشترك بينهما).", "e");
        var pj = await jsx("sbn_projPath");
        if (!pj || !pj.ok || !pj.path) return ptMsg("احفظ المشروع أولًا (Cmd+S) — يُقرأ الماسك من ملف المشروع.", "e");
        ptMsg("جارِ قراءة ماسك بريمير…");
        var r = pmFindMasks(pj.path, PT.foot), best = null;
        r.masks.forEach(function (m) { try { m.frames = pmReadPrmf(m.file); } catch (e) { m.frames = []; } if (m.frames.length && (!best || m.frames.length > best.frames.length || m.frames.length === best.frames.length && m.mtime > best.mtime)) best = m; });
        if (!best && r.masks.length) return ptMsg("يوجد ماسك بريمير على الكليب لكن تعذّرت قراءة ملفه — أرسل اسم الكليب إلى المطوّر.", "e");
        if (!best) return ptMsg("لا يوجد ماسك متتبَّع على كليب الفيديو. في بريمير: Opacity ← Object Mask ← اضغط على الجسم ← Track (▶)، ثم احفظ المشروع (Cmd+S) واضغط هنا مرة أخرى.", "e");
        var fr = best.frames, dts = [];
        for (var i = 1; i < fr.length; i++) dts.push(fr[i].t - fr[i - 1].t);
        dts.sort(function (a, b) { return a - b; });
        var fps = dts.length ? Math.round(1 / dts[dts.length >> 1] * 1000) / 1000 : (PT.foot.fps || 25);
        var w = fr[0].dim ? fr[0].dim[0] : PT.foot.mediaW, h = fr[0].dim ? fr[0].dim[1] : PT.foot.mediaH;
        PT.data = { ok: true, fps: fps, w: w, h: h, rigid: true, prem: true, frames: fr.map(function (q) { return { t: q.t, x: q.x, y: q.y, s: q.bh > 0 ? q.bh : 1, r: 0, st: q.bw > 0 && q.bh > 0 ? "ok" : "lost" }; }) };
        // مربع الشي بفريم رأس التشغيل (لـ «بنص الشي» والرسمة)
        var near = fr.reduce(function (a, q) { return Math.abs(q.t - PT.t) < Math.abs(a.t - PT.t) ? q : a; }, fr[0]);
        PT.box = [(near.x - near.bw / 2) / w, (near.y - near.bh / 2) / h, near.bw / w, near.bh / h]; PT.mask = null; PT.poly = null; PT.stab = false;
        ptDraw();
        var t0 = fr[0].t, t1 = fr[fr.length - 1].t, ins = PT.foot.inPoint, outp = PT.foot.outPoint;
        var cov = t0 <= ins + 0.05 && t1 >= outp - 0.1 ? "" : " (بريمير تتبّع من " + fmt(t0) + " لـ " + fmt(t1) + " فقط — خارج ذلك يتوقف العنصر)";
        var mins = Math.round((Date.now() - best.mtime) / 60000);
        await ptApply("خدت تتبع ماسك بريمير (" + fr.length + " فريم" + (mins > 0 ? "، محفوظ قبل " + mins + " د" : "") + (r.exact ? "" : "، من كليب آخر للفيديو نفسه") + ")" + cov);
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
        await ptPlaceElem();
        if (d.frames[0] && d.frames[0].H) return ptApplyPlane(head);
        if (d.rigid) return ptApplyRigid(head);
        var fr = d.frames, ts = fr.map(function (x) { return x.t; }), xs = [], ys = [], ls = [];
        var zoom = !!d.follow && !($("pt-noscale") && $("pt-noscale").checked);
        // الفريمات الضايعة: خط مستقيم بين آخر مكان صح وأول مكان صح بعده
        var good = fr.map(function (x) { return x.st !== "lost"; });
        // الحجم منثق فيه بس من الفريمات اللي الشي فيها واضح (مش مغطّى جزئياً ولا مقدّر)
        var zGood = fr.map(function (x) { return x.st === "ok" || x.st === "init" || x.st === "mask" || x.st === "reacq"; });
        fr.forEach(function (x, i) {
            var L = function (z) { return Math.log(z && z.s > 0 ? z.s : 1); };
            if (good[i]) { xs.push(x.x); ys.push(x.y); ls.push(zGood[i] ? L(x) : NaN); return; }
            var a = i - 1, b = i + 1; while (a >= 0 && !good[a]) a--; while (b < fr.length && !good[b]) b++;
            if (a < 0 && b >= fr.length) { xs.push(x.x); ys.push(x.y); ls.push(L(x)); return; }
            if (a < 0) a = b; if (b >= fr.length) b = a;
            var q = b === a ? 0 : (i - a) / (b - a);
            xs.push(fr[a].x + (fr[b].x - fr[a].x) * q); ys.push(fr[a].y + (fr[b].y - fr[a].y) * q); ls.push(L(fr[a]) + (L(fr[b]) - L(fr[a])) * q);
        });
        var sig = Number($("pt-sm").value); xs = ptSmooth(xs, sig); ys = ptSmooth(ys, sig);
        (function () { // فراغات الحجم: خط مستقيم بين أقرب فريمين واضحين
            for (var i = 0; i < ls.length; i++) {
                if (!isNaN(ls[i])) continue;
                var a = i - 1, b = i + 1; while (a >= 0 && isNaN(ls[a])) a--; while (b < ls.length && isNaN(ls[b])) b++;
                ls[i] = a < 0 && b >= ls.length ? 0 : a < 0 ? ls[b] : b >= ls.length ? ls[a] : ls[a] + (ls[b] - ls[a]) * (i - a) / (b - a);
            }
        })();
        ls = ptSmooth(ls, Math.max(2, sig * 2)); // الحجم أنعم من المكان (الزوم الحقيقي ناعم، والرجفة بالحجم بتبيّن كتير)
        var xr = ptLerp(ts, xs, PT.t), yr = ptLerp(ts, ys, PT.t), lr = ptLerp(ts, ls, PT.t);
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
        // مع الزوم: العنصر بيكبر/بيصغر حوالين الشي نفسه — بُعده عن الشي بيتكبّر بنفس النسبة
        var ox0 = 0, oy0 = 0, es0 = Number(e.scale) || 100;
        if (zoom) {
            var Pf = f.pos || [W / 2, H / 2];
            try {
                var fp0 = await jsx("sbn_posAt", { ref: { nodeId: f.nodeId, track: f.track, startAbs: f.startAbs }, seqId: f.seqId, times: [PT.t] });
                if (fp0 && fp0.ok && fp0.pos && fp0.pos[0]) Pf = fp0.pos[0];
            } catch (eP) {}
            if (!(Math.abs(Pf[0]) > 2 || Math.abs(Pf[1]) > 2)) Pf = [Pf[0] * W, Pf[1] * H];
            var mw = f.mediaW || d.w, mh = f.mediaH || d.h;
            ox0 = ex0 - (Pf[0] + k * (xr - mw / 2)); oy0 = ey0 - (Pf[1] + k * (yr - mh / 2));
        }
        sts.forEach(function (st, ii) {
            var tsrc = f.inPoint + (st - f.start), tv = Math.floor(tsrc * vf + 1e-3) / vf;
            var sr = zoom ? Math.min(2, Math.max(0.5, Math.exp(ptLerp(ts, ls, tv) - lr))) : 1; // حد معقول للزوم
            var x = ex0 + (ptLerp(ts, xs, tv) - xr) * k + (fdx ? fdx[ii] : 0) + ox0 * (sr - 1), y = ey0 + (ptLerp(ts, ys, tv) - yr) * k + (fdy ? fdy[ii] : 0) + oy0 * (sr - 1);
            var kk = [e.inPoint + (st - e.start), x / W, y / H];
            if (zoom) kk.push(Math.round(es0 * sr * 100) / 100);
            keys.push(kk);
        });
        if (!keys.length) return ptMsg("لا توجد فريمات مشتركة بين العنصر والفيديو.", "e");
        ptMsg((head ? head + " — " : "") + "جارِ وضع " + keys.length + " كيفريم…");
        var r = await jsx("sbn_apply", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, keys: keys, posPixels: posPixels, keepScale: true, scaleKeys: zoom }); // نفس وحدة Position اللي على العنصر (نسبة 0-1 بالعادة) — بالبكسل كان العنصر يطير برّا الكادر
        if (!r || !r.ok) return ptMsg("فشل وضع الكيفريمات: " + (r && r.error || ""), "e");
        $("pt-redo").disabled = false;
        var zs = zoom ? keys.map(function (q) { return q[3] / es0; }) : null;
        var zTxt = zs ? " — يتغيّر الحجم مع الزوم بين " + Math.round(Math.min.apply(null, zs) * 100) + "٪ و" + Math.round(Math.max.apply(null, zs) * 100) + "٪" : "";
        ptMsg("✓ " + (head ? head + " — " : "") + "أصبح العنصر يتحرك مع الجسم (" + r.keys + " كيفريم)" + zTxt + ". شغّله للمراجعة؛ إذا ظهر اهتزاز فزِد «النعومة» واضغط «↻ طبّق من جديد».", "ok");
    }
    // ===== تتبع جامد: مكان + حجم + دوران (متل فكرة Motion Tracker) — وتثبيت الفيديو (Stabilize)
    function ptOpts() {
        var c = function (id, d) { var el = $(id); return el ? el.checked : d; };
        return { pos: c("pt-o-pos", true), scale: c("pt-o-scale", true), rot: c("pt-o-rot", true), blur: c("pt-o-blur", false) };
    }
    // السلسلة: مكان الشي (بكسل الفيديو)، لوغ الحجم، الدوران — الفريمات الضايعة خط مستقيم، والنعومة اختيارية (الافتراضي بدون)
    function ptRigidSeries(d) {
        var fr = d.frames, ts = fr.map(function (x) { return x.t; }), good = fr.map(function (x) { return x.st !== "lost"; });
        var xs = [], ys = [], ls = [], rs = [], prev = 0;
        fr.forEach(function (x) { var r = x.r; while (r - prev > 180) r -= 360; while (r - prev < -180) r += 360; prev = r; x._r = r; });
        fr.forEach(function (x, i) {
            var g = function (z) { return [z.x, z.y, Math.log(z.s > 0 ? z.s : 1), z._r]; }, v;
            if (good[i]) v = g(x);
            else {
                var a = i - 1, b = i + 1; while (a >= 0 && !good[a]) a--; while (b < fr.length && !good[b]) b++;
                if (a < 0 && b >= fr.length) v = g(x);
                else { if (a < 0) a = b; if (b >= fr.length) b = a; var q = b === a ? 0 : (i - a) / (b - a), A = g(fr[a]), B = g(fr[b]); v = A.map(function (u, n) { return u + (B[n] - u) * q; }); }
            }
            xs.push(v[0]); ys.push(v[1]); ls.push(v[2]); rs.push(v[3]);
        });
        var sig = Number($("pt-sm") ? $("pt-sm").value : 0);
        if (d.prem) sig = Math.max(2, sig); // مربع ماسك بريمير بيرجف شوي مع حركة الإيدين والإجرين — تنعيم خفيف بيشيله بدون تأخير
        return { ts: ts, xs: ptSmooth(xs, sig), ys: ptSmooth(ys, sig), ls: ptSmooth(ls, sig), rs: ptSmooth(rs, sig), lost: good.filter(function (g) { return !g; }).length };
    }
    function ptSeqTimes(rg, sf) { var o = []; for (var m = Math.ceil(rg[0] * sf - 1e-6); ; m++) { var t = m / sf; if (t >= rg[1] - 1e-6) break; o.push(t); } return o; }
    function rot2(v, deg) { var a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [c * v[0] - s * v[1], s * v[0] + c * v[1]]; }
    async function ptFootPos(times) {
        var f = PT.foot, W = f.seqW, H = f.seqH;
        var fp = await jsx("sbn_posAt", { ref: { nodeId: f.nodeId, track: f.track, startAbs: f.startAbs }, seqId: f.seqId, times: times });
        if (!fp || !fp.ok || !fp.pos || fp.pos.length !== times.length) return null;
        return fp.pos.map(function (v) { return Math.abs(v[0]) > 2 || Math.abs(v[1]) > 2 ? v : [v[0] * W, v[1] * H]; });
    }
    async function ptApplyRigid(head) {
        var d = PT.data, f = PT.foot, e = PT.elem, rg = ptRange(), o = ptOpts();
        if (!o.pos && !o.scale && !o.rot) return ptMsg("اختر خيارًا واحدًا على الأقل: المكان، الحجم أو الدوران.", "w");
        var S = ptRigidSeries(d), L = function (arr, t) { return ptLerp(S.ts, arr, t); };
        var W = e.seqW || f.seqW, H = e.seqH || f.seqH, k = (Number(f.scale) || 100) / 100, vf = d.fps, sf = f.fps || vf;
        var mw = f.mediaW || d.w, mh = f.mediaH || d.h;
        var posPixels = Math.abs(e.pos[0]) > 2 || Math.abs(e.pos[1]) > 2;
        var E0 = posPixels ? [e.pos[0], e.pos[1]] : [e.pos[0] * W, e.pos[1] * H], es0 = Number(e.scale) || 100, er0 = Number(e.rot) || 0;
        var tv0 = PT.t, c0 = [L(S.xs, tv0), L(S.ys, tv0)], l0 = L(S.ls, tv0), r0 = L(S.rs, tv0);
        var sts = ptSeqTimes(rg, sf), tsF = sts.map(function (st) { return f.inPoint + (st - f.start); });
        var fps = await ptFootPos(tsF.concat([PT.t]));
        var Pf0 = fps ? fps[fps.length - 1] : (f.pos ? (Math.abs(f.pos[0]) > 2 ? f.pos : [f.pos[0] * W, f.pos[1] * H]) : [W / 2, H / 2]);
        // نقطة العنصر جوّا صورة الفيديو (بكسل)، وبعدها عن مركز الشي
        var v0 = [(E0[0] - Pf0[0]) / k + mw / 2 - c0[0], (E0[1] - Pf0[1]) / k + mh / 2 - c0[1]];
        var keys = [], sMin = 9, sMax = 0, rMax = 0;
        sts.forEach(function (st, i) {
            var tv = Math.floor(tsF[i] * vf + 1e-3) / vf;
            var sr = o.scale ? Math.min(4, Math.max(0.25, Math.exp(L(S.ls, tv) - l0))) : 1, rr = o.rot ? L(S.rs, tv) - r0 : 0;
            var w = rot2(v0, rr), fd = fps ? [fps[i][0] - Pf0[0], fps[i][1] - Pf0[1]] : [0, 0];
            var x = E0[0], y = E0[1];
            if (o.pos) { x = E0[0] + k * (L(S.xs, tv) - c0[0] + sr * w[0] - v0[0]) + fd[0]; y = E0[1] + k * (L(S.ys, tv) - c0[1] + sr * w[1] - v0[1]) + fd[1]; }
            sMin = Math.min(sMin, sr); sMax = Math.max(sMax, sr); rMax = Math.max(rMax, Math.abs(rr));
            keys.push([e.inPoint + (st - e.start), x, y, o.scale ? sr : null, o.rot ? rr : null]);
        });
        if (!keys.length) return ptMsg("لا توجد فريمات مشتركة بين العنصر والفيديو.", "e");
        var spec = { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, posPixels: posPixels };
        try { await jsx("sbn_cornerPin", { ref: spec.ref, seqId: e.seqId, reset: true }); } catch (xc) {} // لو كان عليه تثبيت 3D قديم
        var tfKey = "sb.pt.tf." + (e.nodeId || e.startAbs), hadTf = localStorage.getItem(tfKey) === "1";
        if (o.blur && Math.abs(er0) < 0.01) {
            // الموشن بلور: الحركة على إفكت Transform (فيه Shutter Angle)، وMotion بيضل ثابت على مكان البداية
            var Ls = e.mediaW > 0 && e.mediaH > 0 ? [e.mediaW, e.mediaH] : [W, H], A = e.anchor || [0.5, 0.5];
            if (Math.abs(A[0]) > 2 || Math.abs(A[1]) > 2) A = [A[0] / Ls[0], A[1] / Ls[1]];
            spec.target = "transform"; spec.shutter = 180; spec.base = { pos: e.pos, scale: es0, rot: er0 };
            spec.keys = keys.map(function (q) {
                var s1 = q[3] == null ? 1 : q[3], r1 = q[4] == null ? 0 : q[4], g = rot2([(0.5 - A[0]) * Ls[0], (0.5 - A[1]) * Ls[1]], r1);
                return [q[0], A[0] + ((q[1] - E0[0]) * 100 / es0 + s1 * g[0]) / Ls[0], A[1] + ((q[2] - E0[1]) * 100 / es0 + s1 * g[1]) / Ls[1], q[3] == null ? null : 100 * s1, q[4]];
            });
            spec.keys.forEach(function (q) { if (!o.pos && q[3] == null && q[4] == null) q[1] = q[2] = null; });
        } else {
            spec.target = "motion"; spec.clearTf = hadTf;
            spec.keys = keys.map(function (q) { return [q[0], o.pos ? q[1] / W : null, o.pos ? q[2] / H : null, q[3] == null ? null : Math.round(es0 * q[3] * 100) / 100, q[4] == null ? null : er0 + q[4]]; });
            if (!o.pos) { try { await jsx("sbn_rigid", { ref: spec.ref, seqId: e.seqId, reset: { pos: e.pos } }); } catch (x0) {} }
        }
        ptMsg((head ? head + " — " : "") + "جارِ وضع " + keys.length + " كيفريم…");
        var r = await jsx("sbn_rigid", spec);
        if (!r || !r.ok) return ptMsg("فشل وضع الكيفريمات: " + (r && r.error || ""), "e");
        try { spec.target === "transform" ? localStorage.setItem(tfKey, "1") : localStorage.removeItem(tfKey); } catch (x1) {}
        // منتذكّر شو انحطّ عليه فعلاً، حتى «إعادة الضبط» ترجّع بس هدول (مش الدوران أو الحجم اللي ما لمسناهم)
        try { localStorage.setItem("sb.pt.applied." + (e.nodeId || e.startAbs), JSON.stringify({ scale: !!o.scale, rot: !!o.rot })); } catch (x2) {}
        $("pt-redo").disabled = false;
        var parts = [];
        if (o.scale && sMax - sMin > 0.02) parts.push("الحجم بين " + Math.round(sMin * 100) + "٪ و" + Math.round(sMax * 100) + "٪");
        if (o.rot && rMax > 0.5) parts.push("الدوران لحد " + Math.round(rMax) + "°");
        if (o.blur && Math.abs(er0) >= 0.01) parts.push("لم يُضَف الموشن بلور لأن على العنصر دورانًا في Motion");
        else if (spec.target === "transform") parts.push("مع موشن بلور 💨");
        ptMsg("✓ " + (head ? head + " — " : "") + "أصبح العنصر يتحرك مع الجسم (" + r.keys + " كيفريم)" + (parts.length ? " — " + parts.join("، ") : "") + ".", "ok");
    }
    // ===== 🧷 تثبيت الفيديو: الحركة بالعكس على كليب الفيديو نفسه، فالشي بيضل ثابت بالكادر
    async function ptStab() {
        if (!PT.foot) return ptMsg("حدّد كليب الفيديو واضغط «خذ المحدّد» (١) أولًا.", "w");
        if (!PT.box) return ptMsg("ارسم مربعًا (أو اضغط) على الجسم الذي تريد أن يبقى ثابتًا.", "w");
        var f = PT.foot, out = path.join(tmpDir(), "pt_" + Date.now() + ".json"), cfgF = path.join(tmpDir(), "pt_cfg_" + Date.now() + ".json");
        fs.writeFileSync(cfgF, JSON.stringify({ video: f.path, t0: f.inPoint, t1: f.outPoint, tInit: PT.t, box: PT.box, mask: PT.mask || null, analysis: 1280, out: out }), "utf8");
        $("pt-bar").hidden = false; $("pt-fill").style.width = "0"; ptBusyBtns(true); $("pt-cancel").hidden = false;
        ptMsg("🧷 جارِ التتبع للتثبيت (" + fmt(f.outPoint - f.inPoint) + ")…"); PT.cancelled = false;
        try {
            var j = await py(["rigid", cfgF], function (p) { $("pt-fill") && ($("pt-fill").style.width = Math.round(p * 100) + "%"); });
            PT.data = JSON.parse(fs.readFileSync(out, "utf8")); PT.stab = true; ptDraw();
            await ptApplyStab("تتبّعت " + j.count + " فريم" + (j.lost ? " (" + j.lost + " فريم اختفى فيه العنصر أو تغيّر شكله — ثُبّتت آخر حركة صحيحة)" : ""));
        } catch (e) { ptMsg("فشل التتبع: " + (e.message || e), "e"); }
        finally { $("pt-bar") && ($("pt-bar").hidden = true, ptBusyBtns(false), $("pt-cancel").hidden = true); }
    }
    async function ptApplyStab(head) {
        var d = PT.data, f = PT.foot, o = ptOpts(), S = ptRigidSeries(d), L = function (arr, t) { return ptLerp(S.ts, arr, t); };
        var W = f.seqW, H = f.seqH, k0 = (Number(f.scale) || 100) / 100, vf = d.fps, sf = f.fps || vf, mw = f.mediaW || d.w, mh = f.mediaH || d.h;
        var oKey = "sb.pt.stab." + (f.nodeId || f.startAbs), orig = null;
        try { orig = JSON.parse(localStorage.getItem(oKey) || "null"); } catch (x) {}
        if (!orig) { orig = { pos: f.pos, scale: f.scale, rot: f.rot || 0 }; try { localStorage.setItem(oKey, JSON.stringify(orig)); } catch (x2) {} }
        var posPixels = Math.abs(orig.pos[0]) > 2 || Math.abs(orig.pos[1]) > 2, P0 = posPixels ? orig.pos : [orig.pos[0] * W, orig.pos[1] * H];
        k0 = (Number(orig.scale) || 100) / 100;
        var c0 = [L(S.xs, PT.t), L(S.ys, PT.t)], l0 = L(S.ls, PT.t), r0 = L(S.rs, PT.t), fr0 = Number(orig.rot) || 0;
        var C0 = [P0[0] + k0 * (c0[0] - mw / 2), P0[1] + k0 * (c0[1] - mh / 2)];
        var keys = ptSeqTimes([f.start, f.end], sf).map(function (st) {
            var tsrc = f.inPoint + (st - f.start), tv = Math.floor(tsrc * vf + 1e-3) / vf;
            var sr = o.scale ? Math.exp(L(S.ls, tv) - l0) : 1, rr = o.rot ? L(S.rs, tv) - r0 : 0, k = k0 / sr;
            var w = rot2([L(S.xs, tv) - mw / 2, L(S.ys, tv) - mh / 2], -rr);
            return [tsrc, (C0[0] - k * w[0]) / W, (C0[1] - k * w[1]) / H, o.scale ? Math.round(k * 10000) / 100 : null, o.rot ? fr0 - rr : null];
        });
        ptMsg((head ? head + " — " : "") + "جارِ تثبيت الفيديو…");
        var r = await jsx("sbn_rigid", { ref: { nodeId: f.nodeId, track: f.track, startAbs: f.startAbs }, seqId: f.seqId, posPixels: posPixels, target: "motion", keys: keys });
        if (!r || !r.ok) return ptMsg("فشل التثبيت: " + (r && r.error || ""), "e");
        $("pt-redo").disabled = false; $("pt-reset").disabled = false;
        ptMsg("✓ " + (head ? head + " — " : "") + "ثبّتت الفيديو (" + r.keys + " كيفريم): يبقى الجسم في مكانه. ستظهر حواف سوداء عند حركة الفيديو — حوّله إلى Nest وكبّر النِست قليلًا لإخفائها.", "ok");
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
        if (!keys.length) return ptMsg("لا توجد فريمات مشتركة بين العنصر والفيديو.", "e");
        ptMsg((head ? head + " — " : "") + "جارِ وضع " + keys.length + " كيفريم Corner Pin…");
        var r = await jsx("sbn_cornerPin", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, keys: keys, pos: e.pos });
        if (!r || !r.ok) return ptMsg("فشل وضع الـ Corner Pin: " + (r && r.error || ""), "e");
        $("pt-redo").disabled = false; PT.planeApplied = true;
        ptMsg("✓ " + (head ? head + " — " : "") + (d.persp === false
            ? "لا يوجد في اللقطة ميلان منظور، فالعنصر يتحرك مع الجسم (إزاحة + دوران + تكبير) دون تشويه"
            : "أصبح العنصر ملتصقًا بالسطح ويدور ويميل معه") + " (" + r.keys + " كيفريم). شغّله للمراجعة.", "ok");
    }
    // وقت التتبع أو التثبيت: كل أزرار التشغيل مطفية (ضغطة تانية كانت تشغّل محرك تاني على نفس الملف)
    function ptBusyBtns(on) { ["pt-go", "pt-stab", "pt-pm"].forEach(function (id) { var b = $(id); b && (b.disabled = !!on); }); }
    async function ptReset() {
        var f = PT.foot, wasStab = !1;
        if (PT.stab && f) {
            wasStab = !0; // رجّع كليب الفيديو متل ما كان قبل التثبيت
            var oK = "sb.pt.stab." + (f.nodeId || f.startAbs), so = null; try { so = JSON.parse(localStorage.getItem(oK) || "null"); } catch (x0) {}
            var rs = await jsx("sbn_rigid", { ref: { nodeId: f.nodeId, track: f.track, startAbs: f.startAbs }, seqId: f.seqId, reset: { pos: so ? so.pos : f.pos, scale: so ? so.scale : f.scale, rot: so ? so.rot : (f.rot || 0) } });
            try { localStorage.removeItem(oK); } catch (x1) {}
            PT.stab = false;
            if (!PT.elem) return rs && rs.ok ? ptMsg("✓ عاد الفيديو كما كان (دون تثبيت).", "ok") : ptMsg("تعذّر الإرجاع: " + (rs && rs.error || ""), "e");
        }
        var e = PT.elem; if (!e) return;
        var apK = "sb.pt.applied." + (e.nodeId || e.startAbs), ap = null; try { ap = JSON.parse(localStorage.getItem(apK) || "null"); } catch (xa) {}
        // بعد تثبيت بس، والعنصر ما انعمله تتبع: ما منلمسه
        if (wasStab && !ap) return ptMsg("✓ عاد الفيديو كما كان (دون تثبيت).", "ok");
        ap = ap || { scale: !0, rot: !0 }; // تتبع من نسخة أقدم (ما منعرف شو انحط): متل قبل
        var o = null; try { o = JSON.parse(localStorage.getItem("sb.pt.orig." + (e.nodeId || e.startAbs)) || "null"); } catch (x) {}
        await jsx("sbn_cornerPin", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, reset: true });
        var tfK = "sb.pt.tf." + (e.nodeId || e.startAbs);
        var r = await jsx("sbn_rigid", { ref: { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs }, seqId: e.seqId, reset: { pos: o ? o.pos : e.pos, scale: ap.scale ? (o ? o.scale : e.scale) : null, rot: ap.rot ? (o && o.rot != null ? o.rot : (e.rot || 0)) : null }, clearTf: localStorage.getItem(tfK) === "1" });
        try { localStorage.removeItem(tfK), localStorage.removeItem(apK); } catch (x2) {}
        r && r.ok ? ptMsg("✓ عاد العنصر كما كان (دون تتبع).", "ok") : ptMsg("تعذّر الإرجاع: " + (r && r.error || ""), "e");
    }
    // ===== واجهة الخطوات: صناديق ١ الفيديو ٢ الشي ٣ العنصر — بتتلوّن حسب اللي خلص، والسطر اللي تحتها بيقول شو الخطوة الجاية =====
    function ptHow() {
        var how = $("pt-how"); if (!how) return;
        var f = !!PT.foot, t = !!(PT.box || PT.poly), e = !!PT.elem, m3 = !!PT.m3, go = $("pt-go");
        var step = !f ? 1 : !t ? 2 : !e ? 3 : 4;
        var T = {
            1: "حدّد <b>كليب الفيديو</b> على التايم لاين وضع رأس التشغيل على فريم البداية، ثم اضغط «خذ المحدّد» (أو انتظر ليُؤخذ تلقائيًا).",
            2: m3 ? "اضغط على <b>المبنى أو السطح</b> في الصورة، وسيُحدَّد تلقائيًا بالبرتقالي." : "اضغط على <b>الجسم الذي تريد تتبّعه</b> (رأس، شخص، سيارة…) في الصورة، وسيُحدَّد تلقائيًا، أو اسحب مربعًا.",
            3: "حدّد <b>العنصر</b> (كلمة، أيقونة، صورة) على التايم لاين ليُؤخذ تلقائيًا بعد ثانيتين، أو اضغط «خذ المحدّد».",
            4: "كل شيء جاهز ✓ — اضغط الزر الكبير أدناه."
        };
        how.innerHTML = T[step];
        [1, 2, 3].forEach(function (n) {
            var el = $("pt-bx" + n); if (!el) return;
            var done = n === 1 ? f : n === 2 ? t : e;
            el.classList.toggle("ok", done); el.classList.toggle("on", step === n);
        });
        $("pt-tgn") && ($("pt-tgn").textContent = t ? (PT.poly ? "✓ تحدد الشي" : "✓ ارتسم المربع") : "اضغط عليه في الصورة أدناه");
        $("pt-foot") && ($("pt-foot").textContent = f ? "غيّر الكليب" : "خذ المحدّد");
        $("pt-elem") && ($("pt-elem").textContent = e ? "غيّر العنصر" : "خذ المحدّد");
        go && go.classList.toggle("rdy", step === 4);
    }
    var ptWatch = { iv: null, busy: false, last: "" };
    // بيراقب تحديدك بالبريمير: لما تحدد عنصر جديد بيتعبّى صندوق ٣ لحاله (قراءة بس، ما بيغيّر شي)
    function ptWatchStart() {
        ptWatch.iv && clearInterval(ptWatch.iv);
        var n = 0;
        ptWatch.iv = setInterval(function () {
            if (!$("pt-modal")) { clearInterval(ptWatch.iv); ptWatch.iv = null; return; }
            ptHow();
            if (ptWatch.busy || (++n % 4)) return;
            var prog = $("pt-bar") && !$("pt-bar").hidden;
            if (prog || !PT.foot || PT.elem) return;
            ptWatch.busy = true;
            jsx("sbn_clipInfo", { any: true }).then(function (e) {
                if (!$("pt-modal") || PT.elem || !e || !e.ok) return;
                if (e.nodeId && e.nodeId === PT.foot.nodeId || e.track === PT.foot.track && Math.abs(e.startAbs - PT.foot.startAbs) < 0.001) return;
                var key = e.track + ":" + e.startAbs;
                if (key === ptWatch.last) return; ptWatch.last = key;
                if (e.hasMotion && e.pos) return ptElem();
            }).catch(function () {}).then(function () { ptWatch.busy = false; });
        }, 500);
    }
    function ptOpen() {
        var old = $("pt-modal"); old && old.remove();
        PT = { foot: null, elem: null, box: null, img: null, t: null, data: null };
        var box = document.createElement("div");
        box.id = "pt-modal"; box.setAttribute("dir", "rtl");
        box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center";
        box.innerHTML = '<style>#pt-modal .ptw{background:var(--card);color:#eee;border:1px solid #444;border-radius:16px;padding:14px;width:94%;max-width:600px;max-height:94vh;overflow:auto;box-shadow:0 12px 40px rgba(0,0,0,.55)}' +
            '#pt-modal .pth{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}#pt-modal .pth h2{margin:0;font-size:18px;color:var(--accent-t)}' +
            '#pt-modal .ptm{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:10px}#pt-modal .ptm .pill{padding:8px 6px;line-height:1.4}' +
            '#pt-modal .pt-steps{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:8px}' +
            '#pt-modal .pt-bx{position:relative;display:flex;flex-direction:column;gap:5px;align-items:stretch;padding:10px 8px 8px;border:2px dashed rgba(255,255,255,.18);border-radius:12px;background:rgba(255,255,255,.03);min-height:92px;transition:border-color .2s,background .2s,box-shadow .2s}' +
            '#pt-modal .pt-bx .n{position:absolute;top:-10px;right:10px;width:20px;height:20px;border-radius:50%;background:#444;color:#fff;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center}' +
            '#pt-modal .pt-bx b{font-size:13px}#pt-modal .pt-bx .v{font-size:11px;opacity:.7;line-height:1.5;min-height:17px;word-break:break-word}#pt-modal .pt-bx .pill{padding:5px 6px;font-size:12px}' +
            '#pt-modal .pt-bx.on{border-color:var(--accent);background:rgba(16,70,229,.12);box-shadow:0 0 0 4px rgba(16,70,229,.18);animation:ptp 1.6s ease-in-out infinite}' +
            '#pt-modal .pt-bx.on .n{background:var(--accent)}' +
            '#pt-modal .pt-bx.ok{border:2px solid #38e1a1;background:rgba(56,225,161,.08);animation:none;box-shadow:none}#pt-modal .pt-bx.ok .n{background:#38e1a1;color:#04261a}#pt-modal .pt-bx.ok .v{opacity:1;color:#9ff0cf}' +
            '@keyframes ptp{50%{box-shadow:0 0 0 8px rgba(16,70,229,.06)}}' +
            '#pt-modal #pt-how{font-size:13px;line-height:1.7;margin:2px 0 8px;padding:8px 10px;border-radius:10px;background:rgba(255,255,255,.05)}' +
            '#pt-modal #pt-go{width:100%;padding:12px;font-size:15px;font-weight:800;border-radius:12px;opacity:.55}#pt-modal #pt-go.rdy{opacity:1;box-shadow:0 0 0 4px rgba(16,70,229,.28)}' +
            '#pt-modal .pt-adv{margin-top:10px;border-top:1px dashed rgba(255,255,255,.14);padding-top:8px}#pt-modal .pt-adv summary{cursor:pointer;font-size:12px;opacity:.8}' +
            '</style>' +
            '<div class="ptw">' +
            '<div class="pth"><h2>🎯 تتبّع عنصر</h2><button id="pt-close" class="link" type="button">✕ إغلاق</button></div>' +
            '<div class="ptm"><button id="pt-m2" type="button" class="pill">🎯 يتحرك مع جسم<br><span style="font-size:11px;opacity:.75">رأس، شخص، سيارة</span></button><button id="pt-m3" type="button" class="pill">📐 يثبت على سطح<br><span style="font-size:11px;opacity:.75">مبنى، أرض، لافتة</span></button></div><input type="checkbox" id="pt-3d" hidden>' +
            '<div class="pt-steps">' +
            '<div class="pt-bx" id="pt-bx1"><span class="n">١</span><b>🎬 الفيديو</b><span class="v" id="pt-footn">حدّده بالتايم لاين</span><button id="pt-foot" class="pill" type="button">خذ المحدّد</button></div>' +
            '<div class="pt-bx" id="pt-bx2"><span class="n">٢</span><b>🎯 الجسم</b><span class="v" id="pt-tgn">اضغط عليه في الصورة أدناه</span></div>' +
            '<div class="pt-bx" id="pt-bx3"><span class="n">٣</span><b>✨ العنصر</b><span class="v" id="pt-elemn">حدّده بالتايم لاين</span><button id="pt-elem" class="pill" type="button">خذ المحدّد</button></div>' +
            '</div>' +
            '<div id="pt-how"></div>' +
            '<div id="pt-cvw" style="position:relative;overflow:hidden;border:1px solid #333;border-radius:10px;background:#000"><canvas id="pt-cv" width="640" height="360" style="display:block;width:100%;max-height:42vh;object-fit:contain;background:#000;cursor:crosshair;transform-origin:0 0"></canvas>' +
            '<div style="position:absolute;top:6px;left:6px;display:flex;gap:4px;direction:ltr"><button id="pt-zi" type="button" class="pill" style="padding:2px 9px" title="كبّر">＋</button><button id="pt-zo" type="button" class="pill" style="padding:2px 9px" title="صغّر">－</button><button id="pt-z0" type="button" class="pill" style="padding:2px 8px" title="عرض الصورة كاملة" hidden>⟲</button></div></div>' +
            '<div class="muted" style="font-size:11px;margin:3px 0 6px">🔍 زوم: عجلة الماوس (أو ＋/－) — وللتحريك وأنت مكبّر: اسحب مع Alt أو بالزر النص</div>' +
            '<div id="pt-bar" class="pbar" hidden><div id="pt-fill" class="pbar-fill"></div></div>' +
            '<div id="pt-msg" style="font-size:12px;min-height:16px;margin:6px 0"></div>' +
            '<div style="display:flex;gap:6px"><button id="pt-go" class="pill primary" type="button">🎯 ابدأ التتبّع</button><button id="pt-cancel" class="pill" type="button" hidden>إلغاء</button></div>' +
            '<details class="pt-adv"><summary>⚙️ خيارات متقدّمة</summary>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;align-items:center;font-size:12px">📍 مكان العنصر: <button id="pt-pl-obj" type="button" class="pill" style="padding:3px 10px">في وسط الجسم</button><button id="pt-pl-spot" type="button" class="pill" style="padding:3px 10px">في مكان أختاره</button><button id="pt-pl-keep" type="button" class="pill" style="padding:3px 10px">مكانه في بريمير</button></div>' +
            '<div id="pt-opts" style="display:flex;gap:10px;flex-wrap:wrap;margin:6px 0;align-items:center;font-size:12px">✅ طبّق: <label><input type="checkbox" id="pt-o-pos"> المكان</label><label><input type="checkbox" id="pt-o-scale"> الحجم</label><label><input type="checkbox" id="pt-o-rot"> الدوران</label><label title="يضع الحركة على إفكت Transform مع Shutter Angle، فيظهر على العنصر ضباب الحركة السريعة كالكاميرا"><input type="checkbox" id="pt-o-blur"> 💨 موشن بلور</label></div>' +
            '<label style="display:flex;gap:6px;align-items:center;font-size:12px;margin-bottom:8px" title="صفر = ملتصق تمامًا مع اهتزاز الكاميرا (الأفضل عادةً). زِدها فقط إذا كان العنصر يهتز وحده">النعومة <input id="pt-sm" type="range" min="0" max="6" step="0.5" style="flex:1;direction:ltr"><span id="pt-smv" style="min-width:24px"></span></label>' +
            '<div style="display:flex;gap:6px;flex-wrap:wrap"><button id="pt-pm" class="pill" type="button" title="في بريمير: Opacity ← Object Mask ← اضغط على الجسم ← Track (▶)، واحفظ المشروع (Cmd+S). يؤخذ هنا التتبع الجاهز (المكان والحجم) ويُطبَّق على العنصر دون رسم أو تحديد">📎 استخدم ماسك بريمير الجاهز</button><button id="pt-redo" class="pill" type="button" disabled title="التتبع نفسه بالخيارات الجديدة (النعومة، المكان/الحجم/الدوران، البلور) دون إعادة التتبع">↻ طبّق من جديد</button><button id="pt-stab" class="pill" type="button" title="يثبّت كليب الفيديو نفسه حول الجسم الذي حدّدته (دون عنصر)، فيبقى الجسم ثابتًا في الكادر">🧷 ثبّت الفيديو</button><button id="pt-reset" class="pill" type="button" disabled>↩️ إرجاع العنصر</button></div>' +
            '</details></div>';
        document.body.appendChild(box);
        var setMode = function (m3) {
            $("pt-3d").checked = m3; lsSet("pt.3d", m3 ? "1" : "0"); PT.data = null;
            $("pt-m3").classList.toggle("primary", m3); $("pt-m2").classList.toggle("primary", !m3);
            PT.m3 = m3; ptHow();
            $("pt-go").textContent = m3 ? "📐 ثبّت على السطح" : "🎯 ابدأ التتبّع";
            $("pt-opts").style.display = m3 ? "none" : "flex"; $("pt-stab").hidden = m3; $("pt-pm").hidden = m3;
        };
        $("pt-m2").onclick = function () { setMode(false); }; $("pt-m3").onclick = function () { setMode(true); };
        setMode(ls("pt.3d", "0") === "1");
        var setPlace = function (m) {
            PT.place = m; lsSet("pt.place", m); PT.pick = m === "spot" && !PT.spot;
            ["obj", "spot", "keep"].forEach(function (k) { $("pt-pl-" + k).classList.toggle("primary", k === m); });
            if (m === "spot" && PT.img) ptMsg("📍 اضغط في الصورة على المكان الذي تريد وضع العنصر فيه (الجسم المتتبَّع يبقى نفسه).");
            ptDraw();
        };
        $("pt-pl-obj").onclick = function () { setPlace("obj"); };
        $("pt-pl-spot").onclick = function () { PT.spot = null; setPlace("spot"); };
        $("pt-pl-keep").onclick = function () { setPlace("keep"); };
        setPlace(ls("pt.place", "obj"));
        var sm = $("pt-sm"); sm.value = ls("pt.sm0", "0"); $("pt-smv").textContent = sm.value;
        sm.addEventListener("input", function () { $("pt-smv").textContent = this.value; lsSet("pt.sm0", this.value); });
        [["pos", "1"], ["scale", "1"], ["rot", "1"], ["blur", "0"]].forEach(function (q) {
            var el = $("pt-o-" + q[0]); el.checked = ls("pt.o." + q[0], q[1]) === "1";
            el.addEventListener("change", function () { lsSet("pt.o." + q[0], this.checked ? "1" : "0"); });
        });
        var cv = $("pt-cv");
        ptZoomInit();
        cv.addEventListener("mousedown", function (e) { if (PT.img) ptDrag = { a: ptPt(e), box: null }; });
        var mv = function (e) { if (!ptDrag) return; var p = ptPt(e), a = ptDrag.a; ptDrag.box = [Math.min(a[0], p[0]), Math.min(a[1], p[1]), Math.abs(p[0] - a[0]), Math.abs(p[1] - a[1])]; ptDraw(); };
        var up = function () {
            if (!ptDrag) return;
            if ((!ptDrag.box || ptDrag.box[2] < 0.008 || ptDrag.box[3] < 0.008) && !ptVisible(ptDrag.a)) { ptDrag = null; ptDraw(); return ptMsg("⚠️ هذا المكان خارج الشاشة في السيكونس — اضغط على موضع ظاهر في الصورة.", "w"); }
            if ((!ptDrag.box || ptDrag.box[2] < 0.008 || ptDrag.box[3] < 0.008) && PT.pick && PT.box) { PT.spot = ptDrag.a; PT.pick = false; ptDrag = null; ptDraw(); ptMsg("✓ سيوضع العنصر عند الدبوس 📍. " + (PT.elem ? "اضغط «" + $("pt-go").textContent + "»." : "الآن حدد العنصر واضغط «خذ المحدّد» (٣)."), "ok"); return; }
            if (!ptDrag.box || ptDrag.box[2] < 0.008 || ptDrag.box[3] < 0.008) { var a0 = ptDrag.a; ptDrag = null; ptDraw(); ptSeg(a0).catch(function (e) { ptMsg("خطأ: " + (e && e.message || e), "e"); }); return; }
            if (ptDrag.box && ptDrag.box[2] > 0.008 && ptDrag.box[3] > 0.008) { PT.box = ptDrag.box; PT.mask = null; PT.poly = null; PT.data = null; if (PT.place === "spot") { PT.spot = null; PT.pick = true; ptDrag = null; ptDraw(); return ptMsg("✓ الآن 📍 اضغط على المكان الذي تريد وضع العنصر فيه.", "ok"); } ptMsg(PT.elem ? "✓ تم — اضغط «🎯 تتبّع وطبّق»." : "✓ تم — الآن حدّد العنصر على التايم لاين واضغط «خذ المحدّد» (٣).", "ok"); }
            ptDrag = null; ptDraw();
        };
        window.addEventListener("mousemove", mv); window.addEventListener("mouseup", up);
        var wrap = function (fn) { return function () { fn().catch(function (e) { ptMsg("خطأ: " + (e && e.message || e), "e"); }); }; };
        $("pt-foot").onclick = wrap(ptFoot); $("pt-elem").onclick = wrap(ptElem); $("pt-go").onclick = wrap(ptTrack);
        $("pt-redo").onclick = wrap(function () { return PT.stab ? ptApplyStab("") : ptApply(""); }); $("pt-reset").onclick = wrap(ptReset);
        $("pt-stab").onclick = wrap(ptStab); $("pt-pm").onclick = wrap(ptPremMask);
        $("pt-cancel").onclick = function () { PT.cancelled = true; killAll(); };
        $("pt-close").onclick = function () { ptWatch.iv && (clearInterval(ptWatch.iv), ptWatch.iv = null); window.removeEventListener("mousemove", mv); window.removeEventListener("mouseup", up); PZ.mv && window.removeEventListener("mousemove", PZ.mv); PZ.up && window.removeEventListener("mouseup", PZ.up); box.remove(); };
        ptDraw();
        ptWatchStart(); ptHow();
        // لو في كليب فيديو محدد أصلاً بالتايم لاين: نأخذه فوراً (بدون كبسة)
        jsx("sbn_clipInfo").then(function (c) { if ($("pt-modal") && !PT.foot && c && c.ok) return ptFoot(); }).catch(function () {});
        engineOk || checkEngine(true);
    }
    // الزر بشريط تبويب الفيديوغراف (بيبين بالواجهة المبسّطة والكاملة)
    (function ptButton() {
        var tries = 0, iv = setInterval(function () {
            var bar = document.querySelector("#view-vg .history-bar");
            if (bar && !$("vg-ptrack")) {
                var b = document.createElement("button");
                b.id = "vg-ptrack"; b.type = "button"; b.className = "pill"; b.textContent = "🎯 تراك عنصر";
                b.title = "عنصر (كلمة، أيقونة، صورة) يتحرك مع جسم في الفيديو، مثل Track في أفتر إفكتس";
                b.onclick = ptOpen; bar.appendChild(b);
            }
            if ($("vg-ptrack") || ++tries > 40) clearInterval(iv);
        }, 500);
    })();

    // ---------------------------------------------------------------- 🎯 تتبّع (مبسّط) — من الخام
    // نافذة فيها ٣ خيارات واضحة: عنصر بيلحق شي / عنصر ثابت على سطح (أداة «تراك عنصر») / الكاميرا بتلحق الشخص (تتبّع «شبكات»)
    function trkChoose() {
        var old = $("trk-modal"); old && old.remove();
        var box = document.createElement("div");
        box.id = "trk-modal"; box.setAttribute("dir", "rtl");
        box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center";
        var card = function (id, ic, t, d) { return '<button type="button" id="' + id + '" class="trk-c"><span class="trk-i">' + ic + '</span><span class="trk-t">' + t + '</span><span class="trk-d">' + d + '</span></button>'; };
        box.innerHTML = '<style>#trk-modal .trk-c{display:flex;flex-direction:column;align-items:center;gap:4px;padding:14px 8px;border-radius:14px;background:var(--card2);border:1px solid rgba(255,255,255,.08);color:#eef1f7;cursor:pointer;font:inherit;text-align:center}#trk-modal .trk-c:hover{border-color:var(--accent2);background:rgba(16,70,229,.16)}#trk-modal .trk-i{font-size:28px;line-height:1.1}#trk-modal .trk-t{font-weight:700;font-size:13.5px}#trk-modal .trk-d{font-size:11.5px;opacity:.7;line-height:1.5}</style>' +
            '<div style="background:var(--card);color:#eee;border:1px solid #444;border-radius:14px;padding:16px;width:94%;max-width:560px;box-shadow:0 8px 30px rgba(0,0,0,.5)">' +
            '<h2 style="margin:0 0 4px;font-size:17px;color:var(--accent-t)">🎯 تتبّع</h2><div style="font-size:12px;opacity:.75;margin-bottom:12px">ماذا تريد أن تفعل؟</div>' +
            '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px">' +
            card("trk-obj", "🎯", "عنصر يتبع شخصًا أو سيارة", "كلمة أو أيقونة أو صورة تتحرك مع الجسم") +
            card("trk-plane", "🏢", "عنصر ثابت على مبنى أو جدار", "يلتصق بالسطح ويتحرك معه") +
            card("trk-cam", "🎥", "الكاميرا تلحق الشخص", "الكادر يتبع الشخص ويُبقيه في المنتصف") +
            '</div><div style="text-align:left;margin-top:12px"><button type="button" class="link" id="trk-x">إغلاق</button></div></div>';
        document.body.appendChild(box);
        var close = function () { box.remove(); };
        box.onclick = function (e) { e.target === box && close(); };
        $("trk-x").onclick = close;
        $("trk-obj").onclick = function () { close(); ptOpen(); $("pt-m2") && $("pt-m2").click(); };
        $("trk-plane").onclick = function () { close(); ptOpen(); $("pt-m3") && $("pt-m3").click(); };
        $("trk-cam").onclick = function () { close(); camOpen(); };
    }
    // الكاميرا تلحق الشخص: خطوات التتبّع نفسها تبعت «شبكات» (اقرأ الكليب ← ارسم مربع ← تتبّع ← طبّق) بنافذة لحالها،
    // ولما تتسكّر بترجع الخطوات لمكانها بتبويب «شبكات»
    function camOpen() {
        var view = $("view-net"); if (!view) return;
        var old = $("cam-modal"); old && old.remove();
        var steps = Array.prototype.filter.call(view.querySelectorAll(".step"), function (st) { return st.querySelector("#sn-read,#sn-draw,#sn-full,#sn-apply"); });
        if (!steps.length) return;
        var box = document.createElement("div");
        box.id = "cam-modal"; box.setAttribute("dir", "rtl");
        box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center";
        box.innerHTML = '<div id="cam-in" style="background:var(--card);color:#eee;border:1px solid #444;border-radius:14px;padding:14px;width:96%;max-width:640px;max-height:94vh;overflow:auto;box-shadow:0 8px 30px rgba(0,0,0,.5)">' +
            '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:6px"><h2 style="margin:0;font-size:17px;color:var(--accent-t)">🎥 الكاميرا تلحق الشخص</h2><button type="button" class="link" id="cam-x">إغلاق</button></div>' +
            '<div style="font-size:12px;opacity:.85;line-height:1.8;margin-bottom:8px">١. كليك مرة على كليب الفيديو بالتايم لاين ← «اقرأ الكليب المحدد».<br>٢. ارسم مربع حوالين الشخص (وجهه وكتافه) ← «▶ ابدأ التتبع».<br>٣. «طبّق على الكليب».</div>' +
            '<div id="cam-steps"></div></div>';
        document.body.appendChild(box);
        var holder = $("cam-steps"), back = [];
        steps.forEach(function (st) { back.push({ el: st, parent: st.parentNode, next: st.nextSibling }); holder.appendChild(st); });
        var close = function () {
            for (var i = back.length - 1; i >= 0; i--) { var b = back[i]; b.next && b.next.parentNode === b.parent ? b.parent.insertBefore(b.el, b.next) : b.parent.appendChild(b.el); }
            box.remove();
        };
        $("cam-x").onclick = close;
        engineOk || checkEngine(true);
    }
    // زر «🎯 تتبّع» بقسم «بعد البناء» بالخام
    (function trkButton() {
        var tries = 0, iv = setInterval(function () {
            var host = document.querySelector("#view-raw .actions-special");
            if (host && !$("trk-open-raw")) {
                var b = document.createElement("button");
                b.id = "trk-open-raw"; b.type = "button"; b.className = "pill"; b.textContent = "🎯 تتبّع";
                b.title = "عنصر يتبع شخصًا أو سيارة، أو يثبت على مبنى، أو كاميرا تتبع الشخص";
                b.onclick = trkChoose; host.appendChild(b);
            }
            var qh = $("q-build") && $("q-build").parentNode;
            if (qh && !$("trk-open-q")) {
                var bq = document.createElement("button");
                bq.id = "trk-open-q"; bq.type = "button"; bq.className = "pill"; bq.textContent = "🎯 تتبّع";
                bq.title = "عنصر يتبع شخصًا أو سيارة، أو يثبت على مبنى، أو كاميرا تتبع الشخص";
                bq.onclick = trkChoose; qh.appendChild(bq);
            }
            if ($("trk-open-raw") && $("trk-open-q") || ++tries > 40) clearInterval(iv);
        }, 500);
    })();

    // لنافذة «الأدوات والنماذج» بـ main.js
    window.__sbNetEng = {
        check: function () { return checkEngine(true); },
        install: async function () { await install(); return engineOk; },
    };
    window.__sbNetDebug = { S: S, recalc: recalc, doTrack: doTrack, readClip: readClip, apply: apply, grabFrame: grabFrame, listLost: listLost, drawStrip: drawStrip, goIssue: goIssue, drawFrame: drawFrame, pt: function () { return { PT: PT, foot: ptFoot, elem: ptElem, track: ptTrack, open: ptOpen }; } };

    if (!mount()) {
        var tries = 0, iv = setInterval(function () {
            if (mount()) return clearInterval(iv);
            if (++tries > 8) { clearInterval(iv); try { mount(true); } catch (e) {} }
        }, 300);
    }
})();
