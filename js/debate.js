// «نقاش الساعة» — فيديو شاشة: هوكات (موسيقى + نص بموقرت الهايلايت) وبعدين مقاطع التايم كود،
// مقصوصة على اللقطات، واللي بيحكي دايماً بنص الشاشة. السؤال (العنوان) على أول قطعة طويلة بعد الهوك،
// واسم كل ضيف أول ما يبيّن. البناء من سيكونس القالب المفتوح ببريمير (مشروع «نقاش الساعة»).
// SB_DEB_V=2
(function (root) {
    "use strict";

    // ------------------------------------------------------------ قراءة السكربت
    function tsec(s) {
        var m = String(s).trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})(?:[.,](\d+))?$/);
        if (!m) return null;
        return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (m[4] ? +("0." + m[4]) : 0);
    }
    var HEAD = /^(الثامبنيل|الثمبنيل|العنوان|المصدر|المكان|اللينك|الرابط|ملاحظات|الضيوف|الضيف|الكابشن|سابتيتل|تايم\s*كود|هوك\s*\d*|#)/;
    function parse(txt) {
        var L = String(txt || "").replace(/\r/g, "").split("\n").map(function (x) { return x.replace(/[\u200f\u200e]/g, "").trim(); });
        var out = { title: "", ids: [], url: "", guests: [], hooks: [], ranges: [], caption: "" };
        var first = L.slice(0, 4).join(" ");
        /الآن/.test(first) && out.ids.push("now"); /الرئيسية/.test(first) && out.ids.push("main");
        out.ids.length || out.ids.push("main");
        var urlM = String(txt).match(/https?:\/\/\S+/); urlM && (out.url = urlM[0]);
        function block(i) { // الأسطر بعد عنوان لحد العنوان الجاي
            var r = [];
            for (var j = i + 1; j < L.length; j++) { if (HEAD.test(L[j]) && !/^-$/.test(L[j])) break; r.push(L[j]); }
            return r;
        }
        for (var i = 0; i < L.length; i++) {
            var x = L[i];
            if (/^(الثامبنيل|الثمبنيل).*العنوان|^العنوان\s*الرئيسي/.test(x) && !out.title) {
                out.title = block(i).filter(function (y) { return y && y !== "-"; })[0] || "";
            } else if (/^الضيوف|^الضيف\s*:/.test(x)) {
                block(i).forEach(function (y) {
                    var m = y.match(/^(.+?)\s*[-–:،]\s*(.+)$/);
                    y && y !== "-" && out.guests.push(m ? { name: m[1].trim(), title: m[2].trim() } : { name: y, title: "" });
                });
            } else if (/^هوك\s*\d*\s*:?$/.test(x)) {
                var b = block(i), t = null, words = [];
                for (var k = 0; k < b.length; k++) {
                    var y = b[k];
                    if (y === "-") break;
                    if (t == null && tsec(y) != null) { t = tsec(y); continue; }
                    y && words.push(y);
                }
                t != null && words.length && out.hooks.push({ t: t, lines: words, text: words.join(" ") });
            } else if (/^تايم\s*كود/.test(x)) {
                block(i).forEach(function (y) {
                    var m = y.match(/^(\d{1,2}:\d{2}(?::\d{2})?)\s*(.*?)\s*[–—-]\s*(\d{1,2}:\d{2}(?::\d{2})?)\s*(.*)$/);
                    m && out.ranges.push({ t0: tsec(m[1]), w0: m[2].trim(), t1: tsec(m[3]), w1: m[4].trim() });
                });
            } else if (/^الكابشن/.test(x)) {
                out.caption = block(i).filter(function (y) { return y && !/^#/.test(y); }).join(" ");
            }
        }
        return out;
    }

    // ------------------------------------------------------------ ربط السكربت بالصوت
    // W = كلمات Whisper [{t,s,e}] بتوقيت الفيديو كله
    function norm(w) {
        return String(w || "").toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
            .replace(/[^\p{L}\p{N}]/gu, "").replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/, "");
    }
    function sim(x, y) { return x === y || x.length >= 3 && y.length >= 3 && (x.indexOf(y) === 0 || y.indexOf(x) === 0 || x.slice(0, 3) === y.slice(0, 3) && Math.abs(x.length - y.length) <= 2); }
    function words(t) { return String(t || "").split(/\s+/).map(norm).filter(Boolean); }
    // أحسن مكان لسلسلة كلمات T حوالين الوقت t (أول كلمة منها)
    function findSeq(W, T, t, back, fwd) {
        var best = null;
        for (var k = 0; k < W.length; k++) {
            if (W[k].s < t - back || W[k].s > t + fwd) continue;
            var j = 0, hit = 0, kk = k;
            for (; kk < W.length && j < T.length && kk < k + T.length + 3; kk++) {
                for (var d = 0; d < 3 && j + d < T.length; d++) if (sim(W[kk].n, T[j + d])) { j += d + 1; hit++; break; }
            }
            if (!hit || !sim(W[k].n, T[0]) && !(T[1] && sim(W[k].n, T[1]))) continue;
            var sc = hit / T.length - Math.abs(W[k].s - t) * .01 + (W[k].n === T[0] ? .3 : 0); // الكلمة نفسها بالزبط أحسن من شبيهتها
            (!best || sc > best.sc) && (best = { k: k, sc: sc, hit: hit });
        }
        return best;
    }
    // من كلمة k لقدّام: بنمشي مع T لآخر كلمة — بيرجع رقم آخر كلمة مسموعة منها
    function walk(W, k, T) {
        var j = 0, last = -1;
        for (var q = k; q < W.length && j < T.length && q < k + T.length * 2 + 6; q++)
            for (var d = 0; d < 5 && j + d < T.length; d++) if (sim(W[q].n, T[j + d])) { j += d + 1; last = q; break; }
        return { last: last, got: j };
    }
    function cutAfter(W, q) { // بعد آخر كلمة بشوي، بس قبل ما تبلّش اللي بعدها
        var c = W[q].e + .35, nx = W[q + 1];
        nx && nx.s - .06 < c && (c = Math.max(W[q].e + .06, nx.s - .06));
        return c;
    }
    function cutBefore(W, k) {
        var c = W[k].s - .15, pv = W[k - 1];
        pv && pv.e + .04 > c && (c = Math.min(W[k].s - .02, pv.e + .04));
        return Math.max(0, c);
    }
    // بيرجع {hooks:[{a,b,lines:[{text,s}]}], ranges:[{a,b}], warn:[]}
    function locate(S, Wraw) {
        var W = Wraw.map(function (w) { return { n: norm(w.t), t: w.t, s: w.s, e: w.e }; }).filter(function (w) { return w.n; });
        var out = { hooks: [], ranges: [], warn: [] };
        S.hooks.forEach(function (h, hi) {
            var T = words(h.text), f = findSeq(W, T, h.t, 3, 8);
            if (!f) { out.warn.push("الهوك " + (hi + 1) + ": ما سمعت أوله حوالين " + h.t + "ث — حطيته من التايم كود"); out.hooks.push({ a: h.t, b: h.t + 8, lines: h.lines.map(function (x) { return { text: x, s: null }; }), guess: true }); return; }
            var wk = walk(W, f.k, T);
            wk.got < .7 * T.length && out.warn.push("الهوك " + (hi + 1) + ": سمعت " + wk.got + " من " + T.length + " كلمة بس");
            var a = cutBefore(W, f.k), b = cutAfter(W, wk.last >= 0 ? wk.last : f.k);
            // وقت كل سطر من أسطر الهوك (السطر بيبيّن مع أول كلمة فيه)
            var q = f.k, lines = h.lines.map(function (ln) {
                var LT = words(ln), s = null;
                for (var z = q; z < W.length && z <= (wk.last >= 0 ? wk.last : q) + 1; z++) if (LT[0] && sim(W[z].n, LT[0])) { s = W[z].s; q = z + LT.length; break; }
                return { text: ln, s: s };
            });
            out.hooks.push({ a: a, b: b, lines: lines });
        });
        S.ranges.forEach(function (r, ri) {
            var a = r.t0, b = r.t1, T0 = words(r.w0), T1 = words(r.w1);
            var f0 = T0.length ? findSeq(W, T0, r.t0, 4, 6) : null;
            f0 ? a = cutBefore(W, f0.k) : out.warn.push("المقطع " + (ri + 1) + ": ما لقيت «" + r.w0 + "» حوالين " + r.t0 + "ث");
            var f1 = null;
            if (T1.length) { // آخر كلمة: أقرب مرة بتنقال قبل/بعد التايم كود، وبنمشي لآخرها
                f1 = findSeq(W, T1, r.t1, 6, 6);
                if (f1) { var w1 = walk(W, f1.k, T1); b = cutAfter(W, w1.last >= 0 ? w1.last : f1.k); }
            }
            f1 || out.warn.push("المقطع " + (ri + 1) + ": ما لقيت «" + r.w1 + "» حوالين " + r.t1 + "ث");
            out.ranges.push({ a: a, b: Math.max(a + 1, b) });
        });
        return out;
    }

    // ------------------------------------------------------------ خطة السيكونس
    // S = السكربت، L = locate، D = نتيجة المحرك (ranges بنفس ترتيب: الهوكات وبعدين المقاطع)،
    // who = {رقم الشخص: رقم الضيف (0..) أو -1 للمذيع/تجاهل}، o = {video, tpl, srcW, seqW, scale, fps}
    function plan(S, L, D, who, o) {
        o = o || {};
        var fps = o.fps || D.fps || 25, fr = function (x) { return Math.round(x * fps) / fps; };
        var scale = o.scale || 177.78, k = (D.w || 1920) * scale / 100 / (o.seqW || 1080);
        var pos = function (x) { return +(0.5 + (0.5 - x) * k).toFixed(4); };
        var pieces = [], hl = [], bounds = [], t = 0;
        function addRange(a, b, R) { // R = نتيجة المحرك لهالمدى: لقطات
            var shots = (R && R.shots || []).filter(function (s) { return s.t1 > a + .04 && s.t0 < b - .04; });
            shots.length || (shots = [{ t0: a, t1: b, static: true, x: .5, keys: [] }]);
            var out = [];
            shots.forEach(function (s) {
                // كله على الفريمات، عشان ما يضل فراغ فريم بين القطع
                var sa = fr(Math.max(a, s.t0)), sb = fr(Math.min(b, s.t1));
                if (sb - sa < 1 / fps) return;
                // كيفريمات المحرك بتوقيت من أول اللقطة ← بتوقيت الفيديو الأصلي
                var keys = (s.static ? [] : (s.keys || []).map(function (q) { return [s.t0 + q[0], q[1]]; }).filter(function (q) { return q[0] >= sa - .5 && q[0] <= sb + .5; })).map(function (q) { return [+q[0].toFixed(3), pos(q[1])]; });
                var P = { at: fr(t), a: sa, b: sb, keys: keys.length > 1 ? keys : [], pos: pos(s.x != null ? s.x : .5), spk: s.spk };
                pieces.push(P); out.push(P); t = fr(t + (sb - sa));
            });
            return out;
        }
        var nh = L.hooks.length;
        L.hooks.forEach(function (h, i) {
            var t0 = t; addRange(h.a, h.b, D.ranges[i]);
            // نص الهوك: كل سطرين مع بعض — الأول بيبيّن مع أول كلمة فيه، والتاني لما تنقال أول كلمة منه
            // متل شغل المونتير بالقالب: الزوج الجاي بيبيّن بعد ما تبلّش أول كلمة فيه بـ٠.٣ث (فاللي قبله بيضل لآخر كلامه)،
            // والسطر التاني قبل كلمته بشوي
            var Ls = h.lines, toT = function (s, d) { return s == null ? null : fr(Math.min(t, Math.max(t0, t0 + s - h.a + d))); };
            for (var j = 0; j < Ls.length; j += 2) {
                var s1 = toT(Ls[j].s, .35), s2 = Ls[j + 1] ? toT(Ls[j + 1].s, -.1) : null, nx = Ls[j + 2] ? toT(Ls[j + 2].s, .35) : null;
                s1 == null && (s1 = fr(t0 + (t - t0) * j / Ls.length));
                var e = nx != null ? nx : t;
                j === 0 && (s1 = t0); // أول سطر من أول الهوك، والباقي ورا بعض بلا فراغ (متل القالب)
                hl.length && hl[hl.length - 1].end < s1 && j > 0 && (s1 = hl[hl.length - 1].end);
                hl.push({ text: Ls[j].text, at: s1, end: e, row: 1 });
                Ls[j + 1] && hl.push({ text: Ls[j + 1].text, at: s2 != null && s2 < e ? Math.max(s2, fr(s1 + .2)) : fr((s1 + e) / 2), end: e, row: 2 });
            }
            bounds.push(t);
        });
        var hookEnd = t, body = [];
        L.ranges.forEach(function (r, i) { body = body.concat(addRange(r.a, r.b, D.ranges[nh + i])); });
        // السؤال: على أول قطعة طويلة كفاية بعد الهوك (ما بيقطع على قطعتين)
        var QD = 6.6, q = null, busy = [];
        for (var bi = 0; bi < body.length && S.title; bi++) {
            var P = body[bi], len = P.b - P.a;
            if (len >= QD + .6) { var qa = fr(P.at + Math.min(1.0, len - QD - .3)); q = { text: S.title, at: qa, end: fr(qa + QD) }; busy.push([q.at, q.end]); break; }
        }
        // اسم الضيف: أول ما يبيّن بلقطة طويلة كفاية، وما بيتداخل مع السؤال
        var ND = 5.05, names = [];
        S.guests.forEach(function (g, gi) {
            for (var bi = 0; bi < body.length; bi++) {
                var P = body[bi]; if (P.spk == null || who[P.spk] !== gi) continue;
                var s = P.at + .3, e0 = P.at + (P.b - P.a) - .2;
                busy.forEach(function (z) { s < z[1] && s + ND > z[0] && (s = z[1] + .2); });
                if (s + Math.min(ND, 3) > e0) continue;
                names.push({ name: g.name, title: g.title, at: fr(s), end: fr(Math.min(s + ND, e0)) }); busy.push([s, s + ND]);
                break;
            }
        });
        pieces.forEach(function (P) { delete P.spk; });
        return { tpl: o.tpl, name: o.name || S.title, video: o.video, scale: scale, pieces: pieces, bounds: bounds, hookEnd: hookEnd, end: t, hl: hl, q: q, names: names };
    }

    var API = { parse: parse, tsec: tsec, locate: locate, norm: norm, plan: plan };
    root.SBDebate = Object.assign(root.SBDebate || {}, API);
    if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : this);

// ================================================================ تاب «نقاش الساعة» باللوحة
(function () {
    "use strict";
    if (typeof window === "undefined" || typeof CSInterface === "undefined" || window.__sbDeb) return;
    window.__sbDeb = 1;
    var D = window.SBDebate, fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process");
    var csi = new CSInterface(), IS_WIN = "win32" === process.platform;
    var root = (function () { var p = decodeURIComponent(window.location.pathname); IS_WIN && /^\/[a-zA-Z]:/.test(p) && (p = p.slice(1)); return path.dirname(p); })();
    var JSXF = [path.join(root, "jsx", "debate.jsx")].map(function (x) { return x.replace(/\\/g, "/"); });
    var PY = path.join(os.homedir(), ".sb_track_venv", IS_WIN ? "Scripts" : "bin", IS_WIN ? "python.exe" : "python3");
    var TRK = path.join(root, "js", "sbtrack.py");
    var STS = path.join(os.homedir(), "collectpro-env", IS_WIN ? "Scripts" : "bin", IS_WIN ? "stable-ts.exe" : "stable-ts");
    var FF = (IS_WIN ? [path.join(os.homedir(), ".subtitlebuilder", "bin", "ff", "ffmpeg.exe")] : ["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", path.join(os.homedir(), ".subtitlebuilder", "bin", "ff", "ffmpeg")]).filter(function (x) { try { return fs.existsSync(x); } catch (e) { return false; } })[0] || "ffmpeg";
    var YT = path.join(os.homedir(), ".subtitlebuilder", "bin", IS_WIN ? "yt-dlp.exe" : "yt-dlp");
    var TPL = { now: "نقاش الساعة الآن", main: "نقاش الساعة" }, IDN = { now: "الآن", main: "الرئيسية" };
    var S = {};
    function $(id) { return document.getElementById(id); }
    function esc(v) { return JSON.stringify(v).replace(/[\u007f-\uffff]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); }); }
    function jsx(fn, arg, ms) {
        return new Promise(function (res) {
            var done = 0, call = JSXF.map(function (f) { return "$.evalFile(new File(" + esc(f) + "));"; }).join("") + fn + "(" + (arg === undefined ? "" : esc(arg)) + ")";
            var to = setTimeout(function () { done || (done = 1, res({ ok: false, error: "بريمير ما رد" })); }, ms || 30000);
            csi.evalScript(call, function (r) { if (done) return; done = 1; clearTimeout(to); try { res(JSON.parse(r)); } catch (e) { res({ ok: false, error: String(r).slice(0, 300) }); } });
        });
    }
    function log(m, c) { var b = $("sd-log"); if (!b) return; var d = document.createElement("div"); d.className = c === "e" ? "sd-e" : c === "ok" ? "sd-ok" : "muted"; d.textContent = m; b.insertBefore(d, b.firstChild); }
    function st(m) { $("sd-st").textContent = m || ""; }
    function run(bin, args, onLine) {
        return new Promise(function (res, rej) {
            // ffmpeg تبع الأداة لازم يكون بالـ PATH (stable-ts بيقرا الصوت فيه)، والفاصل على ويندوز «;»
            var extra = (IS_WIN ? [] : ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/bin"]).concat(FF !== "ffmpeg" ? [path.dirname(FF)] : []);
            var env = Object.assign({}, process.env, { PATH: extra.concat([process.env.PATH || ""]).join(path.delimiter), PYTHONIOENCODING: "utf-8" });
            var p = cp.spawn(bin, args, { env: env }), out = "", err = "";
            p.stdout.on("data", function (d) { out += d; String(d).split(/\r|\n/).forEach(function (l) { l && onLine && onLine(l); }); });
            p.stderr.on("data", function (d) { err += d; String(d).split(/\r|\n/).forEach(function (l) { l && onLine && onLine(l); }); });
            p.on("error", rej);
            p.on("close", function (c) { c === 0 ? res(out) : rej(new Error((err || out).slice(-400) || ("exit " + c))); });
        });
    }
    var CSS = "#view-deb textarea{width:100%;min-height:150px;box-sizing:border-box;direction:rtl}#view-deb .sd-row{display:flex;gap:6px;align-items:center;margin:6px 0;flex-wrap:wrap}" +
        "#view-deb input[type=text]{flex:1;min-width:0}#sd-ppl{display:flex;flex-wrap:wrap;gap:8px;margin:6px 0}#sd-ppl .sd-p{width:110px;text-align:center}#sd-ppl img{width:110px;height:130px;object-fit:cover;border-radius:6px;display:block;margin-bottom:4px}" +
        "#sd-ppl select{width:100%}#view-deb .sd-e{color:#ff8a80}#view-deb .sd-ok{color:#3dd68c}#sd-log{max-height:180px;overflow:auto;font-size:11px;margin-top:6px}#sd-st{margin:6px 0;font-weight:600}#sd-sum{font-size:12px;line-height:1.6}";
    var HTML = '<div class="card"><h3>🎙️ نقاش الساعة</h3>' +
        '<div class="muted">الصق السكربت كامل (الهوية، العنوان، الضيوف، الهوك، التايم كود). لازم يكون مشروع قالب «نقاش الساعة» مفتوح ببريمير.</div>' +
        '<textarea id="sd-script" placeholder="الصق السكربت هون"></textarea>' +
        '<div class="sd-row"><input type="text" id="sd-url" placeholder="رابط الفيديو (درايف) — بيتعبّى لحاله من السكربت"><button id="sd-file">📁 من الجهاز</button></div>' +
        '<div id="sd-sum"></div>' +
        '<div class="sd-row"><button class="primary" id="sd-go">١) حلّل الفيديو</button></div>' +
        '<div id="sd-st"></div><div id="sd-ppl"></div>' +
        '<div class="sd-row"><button class="primary" id="sd-build" disabled>٢) ابني السيكونس</button></div>' +
        '<div id="sd-log"></div></div>';
    function summary() {
        var x = D.parse($("sd-script").value); S.script = x;
        x.url && !$("sd-url").value && ($("sd-url").value = x.url);
        $("sd-sum").innerHTML = x.title ? ("<b>" + x.title.replace(/</g, "&lt;") + "</b><br>الهوية: " + x.ids.map(function (i) { return IDN[i]; }).join(" + ") +
            " · الضيوف: " + x.guests.map(function (g) { return g.name; }).join("، ") + " · هوكات: " + x.hooks.length + " · مقاطع: " + x.ranges.length) : "";
    }
    async function getVideo(dir) {
        if (S.localFile) return S.localFile;
        var u = $("sd-url").value.trim(); if (!u) throw new Error("حط رابط الفيديو أو اختار ملف من جهازك.");
        var fid = (/folders\/([\w-]{10,})/.exec(u) || [])[1], id = (/\/file\/d\/([\w-]{10,})/.exec(u) || /[?&]id=([\w-]{10,})/.exec(u) || [])[1];
        if (fid) {
            var r = await fetch("https://drive.google.com/embeddedfolderview?id=" + fid), b = await r.text();
            var parts = b.split('class="flip-entry"').slice(1).map(function (bl) { return { id: (/id="entry-([\w-]+)"/.exec(bl) || [])[1], name: (/flip-entry-title">([^<]*)/.exec(bl) || [])[1] || "" }; }).filter(function (q) { return q.id && /\.(mp4|mov|mxf|mkv|m4v)$/i.test(q.name); });
            if (!parts.length) throw new Error("ما لقيت فيديو بفولدر الدرايف — تأكد إنه مشارك «أي شخص لديه الرابط».");
            id = parts[0].id; log("بالفولدر: " + parts[0].name);
        }
        if (!id) throw new Error("الرابط مش رابط درايف مفهوم.");
        var out = path.join(dir, "drive_" + id + ".mp4");
        if (fs.existsSync(out) && fs.statSync(out).size > 1e6) return out;
        st("⬇️ بنزّل الفيديو…");
        await run(YT, ["--ffmpeg-location", path.dirname(FF), "--newline", "-o", out, "https://drive.google.com/file/d/" + id + "/view"], function (l) { var m = /(\d+(?:\.\d+)?)%/.exec(l); m && st("⬇️ بنزّل الفيديو… " + m[1] + "%"); });
        return out;
    }
    async function analyze() {
        try {
            summary(); var x = S.script;
            if (!x.title || !x.hooks.length || !x.ranges.length) throw new Error("السكربت ناقص: لازم عنوان وهوك وتايم كود.");
            var pd = await jsx("sbd_projDir"); if (!pd.ok) throw new Error("افتح مشروع قالب نقاش الساعة ببريمير.");
            x.ids.forEach(function (i) { if (pd.seqs.indexOf(TPL[i]) < 0) throw new Error("ما لقيت سيكونس «" + TPL[i] + "» بالمشروع المفتوح."); });
            var dir = path.join(pd.dir, "نقاش الساعة - ملفات"); fs.mkdirSync(dir, { recursive: true });
            $("sd-go").disabled = true; $("sd-build").disabled = true; $("sd-ppl").innerHTML = "";
            var vid = await getVideo(dir); S.video = vid; log("الفيديو: " + path.basename(vid), "ok");
            // التفريغ بتوقيت الكلمات
            var base = path.join(dir, path.basename(vid).replace(/\.[^.]+$/, "")), wav = base + ".wav", js = base + ".words.json";
            if (!fs.existsSync(js)) {
                st("🎧 بجهّز الصوت…"); await run(FF, ["-v", "error", "-y", "-i", vid, "-ac", "1", "-ar", "16000", wav]);
                st("📝 بفرّغ الكلام (دقيقتين تقريباً)…");
                if (!fs.existsSync(STS)) throw new Error("محرك التفريغ غير مثبّت، ثبّته من «🧰 الأدوات والنماذج».");
                var stsP = function (l) { var m = /(\d+)%\|/.exec(l); m && st("📝 بفرّغ الكلام… " + m[1] + "%"); };
                // MLX بس على ماك Apple Silicon؛ إذا فشل (نسخة stable-ts بدون MLX) منعيد بالعادي
                var mlx = !IS_WIN && "arm64" === os.arch();
                try { await run(STS, [wav, "--language", "ar", "--model", "large-v3"].concat(mlx ? ["--mlx_whisper"] : []).concat(["-o", js]), stsP); }
                catch (e1) { if (!mlx) throw e1; await run(STS, [wav, "--language", "ar", "--model", "large-v3", "-o", js], stsP); }
            }
            var W = window.SubAlign.flatten(JSON.parse(fs.readFileSync(js, "utf8")));
            var L = D.locate(x, W); S.L = L;
            L.warn.forEach(function (w) { log("⚠ " + w, "e"); });
            // قطعات بريمير
            st("✂️ بريمير بيلاقي القطعات…");
            var sc = await jsx("sbd_sceneStart", vid, 120000); if (!sc.ok) throw new Error("كشف القطعات: " + sc.error);
            var last = -1, same = 0, cuts = [];
            for (var k = 0; k < 120 && same < 2; k++) { await new Promise(function (r) { setTimeout(r, 3000); }); var rr = await jsx("sbd_sceneRead", sc.id); if (!rr.ok) break; cuts = rr.cuts; same = cuts.length === last && cuts.length > 2 ? same + 1 : 0; last = cuts.length; }
            await jsx("sbd_sceneEnd", sc.id + "|" + (sc.orig || ""), 20000);
            log("بريمير لقى " + Math.max(0, cuts.length - 2) + " قطع", "ok");
            // المحرك: مين بيحكي ووين وجهه
            st("🧑 بلاقي مين بيحكي بكل لقطة…");
            var ranges = L.hooks.map(function (h) { return [h.a, h.b]; }).concat(L.ranges.map(function (r) { return [r.a, r.b]; }));
            var thumbs = path.join(dir, "people_" + Date.now()), cfgP = base + ".deb.json", outP = base + ".deb.out.json";
            if (!fs.existsSync(PY)) throw new Error("أدوات التتبّع غير مثبّتة، افتح تبويب «شبكات» وثبّتها من هناك (مرة واحدة).");
            fs.writeFileSync(cfgP, JSON.stringify({ video: vid, ranges: ranges, cuts: cuts, people: x.guests.length + 1, out: outP, thumbs: thumbs }));
            await run(PY, [TRK, "debate", cfgP], function (l) { var m = /^PROGRESS ([\d.]+)/.exec(l); m && st("🧑 بلاقي مين بيحكي… " + Math.round(100 * +m[1]) + "%"); });
            S.R = JSON.parse(fs.readFileSync(outP, "utf8"));
            log(S.R.engine === "face" ? "التتبّع بالوجه (مثل شبكات)" : "التتبّع بالمحرك القديم (تعذّر تنزيل نموذج الوجه)", S.R.engine === "face" ? "ok" : "e");
            // صور الناس واختيار الأسماء
            var box = $("sd-ppl"), opts = x.guests.map(function (g, gi) { return '<option value="' + gi + '">' + g.name.replace(/</g, "&lt;") + "</option>"; }).join("") + '<option value="-1">المذيع / تجاهل</option>';
            var nP = typeof S.R.people === "number" ? S.R.people : (S.R.people || []).length;
            Array.from({ length: nP }).forEach(function (p, pi) {
                var d = document.createElement("div"); d.className = "sd-p";
                d.innerHTML = '<img src="file://' + encodeURI(path.join(thumbs, "p" + pi + ".jpg").replace(/\\/g, "/")) + '"><select data-p="' + pi + '">' + opts + "</select>";
                box.appendChild(d); d.querySelector("select").value = String(pi < x.guests.length ? pi : -1);
            });
            st("✓ تأكد من اسم كل شخص، وبعدين ابني."); $("sd-build").disabled = false;
        } catch (e) { st(""); log(String(e.message || e), "e"); }
        $("sd-go").disabled = false;
    }
    async function build() {
        try {
            $("sd-build").disabled = true;
            var who = {}; Array.prototype.forEach.call(document.querySelectorAll("#sd-ppl select"), function (s) { who[+s.getAttribute("data-p")] = +s.value; });
            for (var i = 0; i < S.script.ids.length; i++) {
                var idn = S.script.ids[i];
                st("🎬 ببني سيكونس " + IDN[idn] + "…");
                var spec = D.plan(S.script, S.L, S.R, who, { tpl: TPL[idn], video: S.video, name: S.script.title + " - " + IDN[idn] });
                var r = await jsx("sbd_build", JSON.stringify(spec), 600000);
                if (!r.ok) throw new Error(r.error);
                log("✓ «" + r.name + "»: " + r.placed + " قطعة، " + r.mg + " موقرت", "ok");
                (r.log || []).forEach(function (l) { log(l, "e"); });
            }
            st("✓ خلصت — راجع السيكونس.");
        } catch (e) { st(""); log(String(e.message || e), "e"); }
        $("sd-build").disabled = false;
    }
    function mount() {
        var modes = $("modes"); if (!modes) return false;
        var sty = document.createElement("style"); sty.textContent = CSS; document.head.appendChild(sty);
        var btn = document.createElement("button"); btn.setAttribute("data-mode", "deb"); btn.textContent = "نقاش الساعة"; modes.appendChild(btn);
        var ref = $("view-net") || $("view-quote") || $("view-raw");
        var view = document.createElement("section"); view.id = "view-deb"; view.hidden = true; view.innerHTML = HTML;
        ref && ref.parentNode ? ref.parentNode.insertBefore(view, ref.nextSibling) : document.body.appendChild(view);
        btn.addEventListener("click", function () {
            Array.prototype.forEach.call(document.querySelectorAll('section[id^="view-"]'), function (v) { v.hidden = v !== view; });
            Array.prototype.forEach.call(modes.querySelectorAll("button"), function (b) { b.classList.toggle("on", b === btn); });
        });
        Array.prototype.forEach.call(modes.querySelectorAll("button"), function (b) { b !== btn && b.addEventListener("click", function () { view.hidden = true; btn.classList.remove("on"); }); });
        $("sd-script").addEventListener("input", summary);
        $("sd-file").addEventListener("click", function () {
            var r = window.cep.fs.showOpenDialog(false, false, "اختار فيديو النقاش", "", ["mp4", "mov", "mxf", "mkv", "m4v"]);
            r && r.data && r.data[0] && (S.localFile = r.data[0], $("sd-url").value = "📁 " + path.basename(r.data[0]));
        });
        $("sd-url").addEventListener("input", function () { S.localFile = null; });
        $("sd-go").addEventListener("click", analyze);
        $("sd-build").addEventListener("click", build);
        return true;
    }
    var n = 0; (function tryMount() { if (!mount() && n++ < 40) setTimeout(tryMount, 500); })();
})();
