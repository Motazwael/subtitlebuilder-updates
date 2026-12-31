// «نقاش الساعة» — فيديو شاشة: هوكات (موسيقى + نص بموقرت الهايلايت) وبعدين مقاطع التايم كود،
// مقصوصة على اللقطات، واللي بيحكي دايماً بنص الشاشة. السؤال (العنوان) على أول قطعة طويلة بعد الهوك،
// واسم كل ضيف أول ما يبيّن. البناء من سيكونس القالب المفتوح ببريمير (مشروع «نقاش الساعة»).
// SB_DEB_V=36
(function (root) {
    "use strict";

    // ------------------------------------------------------------ قراءة السكربت
    // السكربتات بتيجي من محرّرين مختلفين وبأشكال مختلفة، فالقراءة مرنة: أسماء الأقسام بأكتر من صيغة وبأي ترتيب،
    // القيمة ممكن تكون بنفس سطر العنوان أو بالأسطر اللي بعده، الأوقات بأي فاصل أو كل وقت بسطر،
    // والضيوف بـ «الضيف الأول/الثاني» أو بأسمائهم، وممكن فيديو منفصل لكل ضيف.
    function digits(s) { return String(s == null ? "" : s).replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); }).replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace(/[：∶]/g, ":"); }
    function tsec(s) {
        var m = digits(s).trim().match(/^(?:(\d+):)?(\d{1,2}):(\d{2})(?::(\d{2}))?(?:[.,](\d+))?$/);
        if (!m) return null;
        // ٤ أجزاء = تايم كود بريمير (ساعة:دقيقة:ثانية:فريم) — الفريمات منهملها
        if (m[4] != null) return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]);
        return (+(m[1] || 0)) * 3600 + (+m[2]) * 60 + (+m[3]) + (m[5] ? +("0." + m[5]) : 0);
    }
    var TM = "(\\d{1,2}:\\d{2}(?::\\d{2}){0,2}(?:[.,]\\d+)?)";
    var RANGE = new RegExp(TM + "\\s*(.*?)\\s*(?:[-–—~]+|إلى|الى|to|>|→)\\s*" + TM + "\\s*(.*)$");   // «0:24 أول كلام - 1:34 آخر كلام»
    var DASH = /^[-–—_.•*|=]+$/;   // سطر فاضي بالسكربت («-») أو فاصل («—»)
    var ORD = { "أول": 0, "اول": 0, "ثاني": 1, "ثانى": 1, "ثالث": 2, "رابع": 3, "خامس": 4, "سادس": 5 };
    var GM = /^(?:ال)?ضيف\s*(?:ال)?(أول|اول|ثاني|ثانى|ثالث|رابع|خامس|سادس|\d+)\s*[|:\-–]?\s*(.*)$/;   // «الضيف الأول |»
    // «الأول» / «الثاني» لحالها بسطر = علامة ضيف كمان
    var OM = /^(?:ال)?(أول|اول|ثاني|ثانى|ثالث|رابع|خامس|سادس)\s*[:|\-–]?$/;
    // «2:07 أول كلام…»: الوقت والكلام بنفس السطر
    var INL = new RegExp("^(?:من\\s+|عند\\s+)?" + TM + "\\s*[-–—:|]?\\s*([^\\d\\s:].*)$");
    function inl(y) { if (rangeOf(y) || isTime(y)) return null; var m = INL.exec(y); return m && tsec(m[1]) != null ? { t: tsec(m[1]), w: m[2].trim() } : null; }
    // الأقسام: [اسم، نمط]. النمط بيتطابق مع أول السطر بعد ما نشيل الترقيم والرموز
    var SECT = [
        ["sub", /^(?:ال)?عنوان\s*(?:ال)?فرعي/],
        ["title", /^(?:ال)?(?:ثا?مبنيل|ثمبنيل)\s*(?:و\s*)?(?:ال)?عنوان(?:\s*(?:ال)?رئيسي)?|^(?:ال)?عنوان(?:\s*(?:ال)?رئيسي)?|^(?:ال)?سؤال(?:\s*(?:ال)?رئيسي)?|^(?:ال)?ثا?مبنيل/],
        ["src", /^(?:ال)?مصدر/], ["place", /^(?:ال)?(?:مكان|موقع)/],
        ["link", /^(?:ال)?(?:لينك|رابط|روابط|فيديو(?:هات)?)/],
        ["notes", /^(?:ال)?ملاحظ(?:ات|[ةه])/],
        ["guests", /^(?:ال)?[أا]سما?ء?\s*(?:ال)?(?:ضيوف|متحدثين)|^(?:ال)?ضيوف(?:\s*(?:ال)?حلقة)?|^(?:ال)?متحدثون|^(?:ال)?مشاركون|^(?:ال)?توصيف/],
        ["caption", /^(?:ال)?كا?بشن/],
        ["subs", /^(?:ال)?سا?بتا?يتل|^(?:ال)?ترجمة/],
        ["hook", /^(?:ال)?هو+ك/],
        ["ranges", /^(?:ال)?تا?يم\s*كود|^(?:ال)?كود\s*(?:ال)?زمني|^(?:ال)?توقيت(?:ات)?|^(?:ال)?مقاطع|^(?:ال)?تقطيع/],
        ["id", /^(?:ب)?(?:ال)?هوي[ةه]/],
        ["hash", /^#/]
    ];
    // «00.05-00.12» أو «00.28-»: سطر كله أوقات بنقطة = دقيقة.ثانية
    var DOTS = /^\s*(?:من\s*)?\d{1,2}(?:\.\d{2}){1,2}\s*(?:(?:[-–—~]+|إلى|الى)\s*(?:\d{1,2}(?:\.\d{2}){1,2})?)?\s*$/;
    function dots(y) { return DOTS.test(y) ? y.replace(/\./g, ":") : y; }
    // «فيديو 1» لحالها بسطر = رقم الفيديو بالمجلد
    var VM = /^(?:ال)?فيديو\s*(?:رقم\s*)?\(?(\d{1,2}|(?:ال)?(?:أول|اول|ثاني|ثانى|ثالث|رابع|خامس|سادس))\)?\s*[:|]?$/;
    function vnOf(y) { var m = VM.exec(y); return !m ? null : /^\d/.test(m[1]) ? +m[1] : ORD[m[1].replace(/^ال/, "")] + 1; }
    function clean(x) { return digits(x).replace(/[\u200f\u200e\u200b\u202a-\u202e\ufeff]/g, "").replace(/\u0640+/g, "").replace(/\s+/g, " ").trim(); }
    function isTime(y) { return tsec(y.replace(/^[^\d]{0,3}/, "").replace(/[^\d]{0,3}$/, "")) != null && /^\D{0,3}\d{1,2}:\d{2}(?::\d{2}){0,2}(?:[.,]\d+)?\D{0,3}$/.test(y); }
    function timeOf(y) { var m = /\d{1,2}:\d{2}(?::\d{2}){0,2}(?:[.,]\d+)?/.exec(y); return m ? tsec(m[0]) : null; }
    function rangeOf(y) {
        var m = RANGE.exec(String(y).replace(/^(?:من|from)\s*/, ""));
        if (!m) return null;
        var t0 = tsec(m[1]), t1 = tsec(m[3]);
        if (t0 == null || t1 == null || t1 <= t0) return null;
        var cw = function (w) { return w.replace(/^[:\s"«]+|[\s"»]+$/g, "").trim(); };
        return { t0: t0, w0: cw(m[2]), t1: t1, w1: cw(m[4]) };
    }
    function headOf(x) {
        if (GM.test(x)) return null;   // «الضيف الأول» = علامة ضيف جوّا القسم، مش قسم جديد
        var y = x.replace(/^[\s•*·▪◦●○>]+/, "").replace(/^\d+\s*[-.)]\s*/, "");
        for (var i = 0; i < SECT.length; i++) {
            var m = SECT[i][1].exec(y);
            if (!m) continue;
            var k = SECT[i][0], rest = y.slice(m[0].length);
            rest = rest.replace(/^\s*[:|｜\-–—(\[]+\s*/, "").replace(/[)\]]\s*$/, "").trim();
            // سطر كلام طويل بيبلّش بكلمة متل «العنوان» مش عنوان قسم (إلا لو فيه «:» بعد الكلمة)
            if (k !== "hook" && k !== "hash" && k !== "id" && rest && !/^[:|｜]/.test(y.slice(m[0].length).trim()) && rest.split(" ").length > 4) return null;
            if (k === "hook") { rest = rest.replace(/^\s*(?:\d+|الأول|الاول|الثاني|الثالث|الرابع|الخامس)\b\s*/, "").replace(/^\s*[:|｜\-–—(\[]+\s*/, "").trim(); }
            return { k: k, rest: rest };
        }
        return null;
    }
    function isName(n) { return !!n && n.split(/\s+/).length <= 5 && !/[\d:\/@?؟]/.test(n) && n.length <= 40; }
    function nkey(n) { return String(n || "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim(); }
    function parse(txt) {
        var raw = String(txt || "").replace(/\r/g, "");
        var L = [];
        raw.split("\n").forEach(function (x) {
            // جدول منسوخ: «العنوان ⇥ القيمة» بنفس السطر
            var c = x.split("\t"), a = clean(c[0]), hd = c.length > 1 && a && headOf(a);
            if (hd && !hd.rest) { L.push(a); L.push(dots(clean(c.slice(1).join(" ")))); } else L.push(dots(clean(x)));
        });
        var out = { title: "", ids: [], url: "", videos: [], guests: [], hooks: [], ranges: [], caption: "" };
        // نقسم السكربت لأقسام
        var secs = [], cur = { k: "top", rest: "", lines: [] };
        L.forEach(function (x, li) {
            var hd = x && headOf(x);
            // «فيديو 1» جوّا الهوك (بعده وقت وبعده كلام) = هوك من هالفيديو، مش قسم جديد
            if (hd && cur.k === "hook" && vnOf(x) != null && (cur.num || !cur.rest && !cur.lines.some(Boolean))) {
                var nx = L.slice(li + 1).filter(Boolean);
                if (nx[0] && (isTime(nx[0]) || rangeOf(nx[0])) && nx[1] && !isTime(nx[1]) && !rangeOf(nx[1]) && !headOf(nx[1])) { cur.num = true; hd = null; }
            }
            if (hd) { secs.push(cur); cur = { k: hd.k, rest: hd.rest, lines: [] }; }
            else cur.lines.push(x);
        });
        secs.push(cur);
        // الهوية: من سطر «هوية …»، وإلا من الأسطر قبل أول قسم
        var idT = secs.filter(function (s) { return s.k === "id"; }).map(function (s) { return s.rest + " " + s.lines.join(" "); }).join(" ");
        idT || (idT = secs[0].k === "top" ? secs[0].lines.join(" ") : "");
        /الآن|الان/.test(idT) && out.ids.push("now"); /الرئيسي/.test(idT) && out.ids.push("main");
        out.ids.length || out.ids.push("main");
        // ١) الضيوف: من «الضيوف»/«التوصيف»، وإلا من «ملاحظات»
        function addG(nm, ti, gi) {
            nm = nm.replace(/^\d+\s*[-.)]\s*/, "").replace(/[:：،,|]+$/, "").trim(); if (!isName(nm)) return;
            var k = nkey(nm), ex = out.guests.filter(function (g) { return nkey(g.name) === k; })[0];
            if (ex) { ex.title || (ex.title = ti); return; }
            var g = { name: nm, title: ti || "" };
            if (gi != null && gi >= out.guests.length) out.guests.push(g); else if (gi != null && !out.guests[gi]) out.guests[gi] = g; else out.guests.push(g);
        }
        function guestsFrom(lines, strict) {
            var grp = [], gi = null, any = false;
            var flush = function () {
                if (!grp.length) return;
                var g = grp; grp = [];
                var one = function (y) { return y.match(/^(.+?)\s+[-–—|،,:]\s*(.+)$/) || y.match(/^(.+?)[:،]\s*(.+)$/); };
                if (g.length > 1 && g.every(function (y) { var q = one(y); return q && isName(q[1]); })) { g.forEach(function (y) { var q = one(y); addG(q[1], q[2].trim()); any = true; }); return; }
                var q = g.length === 1 ? one(g[0]) : null;
                if (q && isName(q[1])) { addG(q[1], q[2].trim(), gi); any = true; gi = null; return; }
                if (isName(g[0].replace(/[:：،,|]+$/, "")) && (!strict || g.length >= 2 || gi != null) && g.length <= 4) { addG(g[0], g.slice(1).join(" ").trim(), gi); any = true; }
                gi = null;
            };
            lines.concat([""]).forEach(function (y) {
                if (/^https?:/.test(y)) return;
                var m = GM.exec(y) || OM.exec(y);
                if (m) { flush(); gi = ORD[m[1]] != null ? ORD[m[1]] : Math.max(0, +m[1] - 1); m[2] && !DASH.test(m[2]) && grp.push(m[2]); return; }
                if (!y || DASH.test(y)) return flush();
                if (isTime(y) || rangeOf(y) || inl(y)) return flush();
                grp.push(y);
            });
            flush();
            return any;
        }
        secs.forEach(function (s) { if (s.k === "guests") guestsFrom(s.rest ? [s.rest].concat(s.lines) : s.lines, false); });
        out.guests.length || secs.forEach(function (s) { if (s.k === "notes") guestsFrom(s.rest ? [s.rest].concat(s.lines) : s.lines, true); });
        out.guests = out.guests.filter(Boolean);
        function gIdx(label) {   // «الضيف الأول» أو اسم الضيف ← رقمه
            if (!label) return null;
            var m = GM.exec(label) || OM.exec(label); if (m) return ORD[m[1]] != null ? ORD[m[1]] : Math.max(0, +m[1] - 1);
            var k = nkey(label);
            for (var i = 0; i < out.guests.length; i++) if (nkey(out.guests[i].name) === k) return i;
            return null;
        }
        // ٢) الفيديو: كل رابط، ولو قبله «الضيف الأول» فهو فيديو هالضيف
        secs.forEach(function (s) {
            var g = null;
            (s.rest ? [s.rest] : []).concat(s.lines).forEach(function (y) {
                var gm = gIdx(y); if (gm != null && !/https?:/.test(y)) { g = gm; return; }
                var u = /https?:\/\/[^\s<>"]+/.exec(y);
                if (u && !out.videos.some(function (v) { return v.url === u[0]; })) { out.videos.push({ url: u[0], g: g }); g = null; }
            });
        });
        out.url = out.videos.length ? out.videos[0].url : "";
        // ٣) الهوكات: كل قسم «هوك» فيه هوك أو أكتر (واحد لكل ضيف): وقت (أو بداية ونهاية)، والنص
        secs.forEach(function (s) {
            if (s.k !== "hook") return;
            var item = null, hr = s.rest && rangeOf(s.rest);
            var push = function () {
                if (item && item.t != null && item.words.length) out.hooks.push({ t: item.t, t1: item.t1 != null && item.t1 > item.t ? item.t1 : null, lines: item.words, text: item.words.join(" "), g: item.g, vn: item.vn });
                item = null;
            };
            var start = function (g) { push(); item = { t: null, t1: null, words: [], g: g, hdr: false, ended: false, gap: false }; };
            start(s.rest && !hr && gIdx(s.rest) != null ? gIdx(s.rest) : null);
            if (hr) { item.t = hr.t0; item.t1 = hr.t1; item.hdr = true; }
            else if (s.rest && timeOf(s.rest) != null && !gIdx(s.rest)) { item.t = timeOf(s.rest); item.hdr = true; }
            s.lines.forEach(function (y) {
                if (s.num && vnOf(y) != null) { start(null); item.vn = vnOf(y); return; }
                var gi = gIdx(y);
                if (gi != null && (GM.test(y) || !item.words.length || item.ended || item.t != null)) { start(gi); return; }
                if (!y) { if (item.words.length && item.t != null && !item.hdr) item.ended = true; else if (item.words.length) item.gap = true; return; }
                if (DASH.test(y)) { if (item.words.length) item.ended = true; return; }
                // «2:07 نص الهوك»: كل سطر متل هيك هوك لحاله
                var iq = inl(y);
                if (iq) { if (item.t != null && item.words.length) start(null); item.t = iq.t; item.words.push(iq.w); return; }
                if (item.ended) return;
                var r = rangeOf(y);
                if (r && !/[^\d:\s\-–—~.,]/.test(y)) { if (item.t == null) { item.t = r.t0; item.t1 = r.t1; } return; }
                if (isTime(y)) { var t = timeOf(y); item.t == null ? item.t = t : item.t1 == null && (item.t1 = t); return; }
                item.words.push(y);
            });
            push();
        });
        // ٤) المقاطع: «وقت - وقت» بسطر، أو وقت البداية بسطر (وبعده أول كلمات) ووقت النهاية بسطر (وبعده آخر كلمات)،
        //    مع «الضيف الأول» أو اسم الضيف قبلها. منمرق على كل الأقسام إلا العنوان والهوك والكابشن والضيوف.
        out.badTimes = [];
        var ft = function (t) { return Math.floor(t / 60) + ":" + ("0" + Math.floor(t % 60)).slice(-2); };
        secs.forEach(function (s) {
            if (/^(title|hook|caption|guests|id)$/.test(s.k)) return;
            var lines = (s.rest ? [s.rest] : []).concat(s.lines), g = null, p = null, gap = false, n0 = out.ranges.length;
            var fin = function () { p && p.t1 != null && p.t1 <= p.t0 && out.badTimes.push(ft(p.t0) + " - " + ft(p.t1)); p && p.t1 != null && p.t1 > p.t0 && out.ranges.push({ t0: p.t0, w0: p.w0.join(" "), t1: p.t1, w1: p.w1.join(" "), g: p.g }); p = null; };
            for (var i = 0; i < lines.length; i++) {
                var y = lines[i];
                if (!y) { gap = true; continue; }
                if (DASH.test(y) || /^https?:/.test(y)) { gap = true; continue; }
                var gi = gIdx(y);
                if (gi != null && !isTime(y)) { fin(); g = gi; gap = false; continue; }
                var ry = y.replace(/^[^\d]*?(?=\d{1,2}:\d{2})/, ""), r = rangeOf(ry), rb = !r && RANGE.exec(ry);
                if (rb && /^\D{0,15}\d{1,2}:\d{2}/.test(y) && tsec(rb[1]) != null && tsec(rb[3]) != null) { fin(); out.badTimes.push(rb[1] + " - " + rb[3]); gap = false; continue; }
                if (r && /^\D{0,15}\d{1,2}:\d{2}/.test(y)) { fin(); r.g = g; out.ranges.push(r); gap = false; continue; }
                var iq = inl(y);
                if (iq || isTime(y)) {
                    var t = iq ? iq.t : timeOf(y);
                    if (!p || p.t1 != null) { fin(); p = { t0: t, t1: null, w0: [], w1: [], g: g }; }
                    else p.t1 = t;
                    iq && (p.t1 != null ? p.w1 : p.w0).push(iq.w);
                    gap = false; continue;
                }
                // نص: أول/آخر كلمات بعد الوقت مباشرة، وإلا اسم متحدّث قبل أوقاته
                if (p && !gap && !(p.t1 != null ? p.w1.length >= 2 : p.w0.length >= 2)) { (p.t1 != null ? p.w1 : p.w0).push(y); continue; }
                var nx = ""; for (var j = i + 1; j < lines.length && !nx; j++) nx = lines[j];
                if (isName(y) && nx && (isTime(nx) || inl(nx))) { fin(); g = gIdx(y); g == null && (g = y); gap = false; continue; }
                gap = true;
            }
            fin();
            if (s.k === "link" && /^\d{1,2}$/.test(s.rest)) out.ranges.slice(n0).forEach(function (r) { r.vn = +s.rest; });
        });
        // فيديوهات مرقّمة: مجلد فيه 1.mp4 و2.mp4 (أو رابط لكل رقم). الأرقام من الهوك ومن الأسطر تحت الرابط
        var nums = [];
        out.hooks.concat(out.ranges).forEach(function (h) { h.vn && nums.indexOf(h.vn) < 0 && nums.push(h.vn); });
        // المقاطع مكتوبة تحت «فيديو 1» و«فيديو 2» والهوك بلا أرقام: كمان مرقّمة (إلا لو الرابط واحد ومش مجلد)
        var rn = {}; out.ranges.forEach(function (r) { r.vn && (rn[r.vn] = 1); });
        var many = Object.keys(rn).length > 1 && (out.videos.length !== 1 || /\/folders?\/|\/sh\/|\/scl\/fo\//.test(out.videos[0].url || ""));
        var numbered = (many || out.hooks.some(function (h) { return h.vn; })) && !out.videos.some(function (v) { return v.g != null; });
        if (numbered) {
            secs.forEach(function (s) { s.k === "link" && s.lines.forEach(function (y) { /^\d{1,2}$/.test(y) && +y > 0 && nums.indexOf(+y) < 0 && nums.push(+y); }); });
            nums.sort(function (a, b) { return a - b; });
            var src = out.videos.slice(), sameG = out.guests.length === nums.length;
            out.videos = !src.length && nums.length < 2 ? [] : nums.map(function (n, i) { return { url: !src.length ? "" : (src.length > 1 ? src[n - 1] || src[0] : src[0]).url, n: n, g: sameG ? i : null }; });
            // بلا تايم كود: الفيديوهات مقصوصة جاهزة، فكل واحد بينحط كامل (نهايته منعرفها من الملف)
            out.ranges.length || out.videos.forEach(function (v) { out.ranges.push({ t0: 0, w0: "", t1: null, w1: "", g: null, vn: v.n, full: true }); });
        }
        function vNum(n) { for (var i = 0; i < out.videos.length; i++) if (out.videos[i].n === n) return i; return 0; }
        // ٥) كل هوك/مقطع لمين وبأي فيديو
        var perGuest = out.videos.filter(function (v) { return v.g != null; }).length > 1;
        function vOf(g) {
            if (!perGuest) return 0;
            for (var i = 0; i < out.videos.length; i++) if (out.videos[i].g === g) return i;
            return 0;
        }
        out.hooks.forEach(function (h, i) { typeof h.g === "string" && (h.g = null); h.v = numbered ? vNum(h.vn) : vOf(h.g); h.n = i; });
        out.ranges.forEach(function (r, i) { typeof r.g === "string" && (r.label = r.g, r.g = gIdx(r.g)); r.v = numbered ? vNum(r.vn) : vOf(r.g); r.n = i; });
        if (!perGuest && !numbered) out.videos = out.videos.slice(0, 1);
        secs.forEach(function (s) { if (s.k === "title" && !out.title) out.title = (s.rest ? [s.rest] : []).concat(s.lines).filter(function (y) { return y && !DASH.test(y); })[0] || ""; });
        secs.forEach(function (s) { if (s.k === "caption" && !out.caption) out.caption = (s.rest ? [s.rest] : []).concat(s.lines).filter(function (y) { return y && !/^#/.test(y) && !DASH.test(y); }).join(" "); });
        return out;
    }

    // ------------------------------------------------------------ جواب كلود ← نفس شكل parse
    // R = نتيجة القارئ العادي. كل قيمة لازم تكون مكتوبة بالسكربت، وما بينقبل جواب ضيّع هوك أو مقطع أو ضيف لقاه العادي
    function fromAI(d, raw, R) {
        var one = function (v) { return clean(String(v == null ? "" : v).replace(/\n/g, " ")); }, T = one(raw), bad = "";
        var val = function (v) { v = one(v); if (v && T.indexOf(v) < 0) { bad = bad || v; return ""; } return v; };
        var tm = function (v) { v = val(v).replace(/\s*[-–—~]+$/, ""); if (!v) return null; var t = tsec(dots(v)); t == null && (bad = bad || v); return t; };
        if (!d || !Array.isArray(d.hooks) || !Array.isArray(d.videos) || !Array.isArray(d.guests) || !Array.isArray(d.segments)) return { why: "جواب ناقص" };
        var x = { title: val(d.title), ids: R.ids, url: "", videos: [], guests: [], hooks: [], ranges: [], caption: R.caption || val(d.caption) };
        d.guests.forEach(function (g) { var nm = val(g.name); nm && x.guests.push({ name: nm, title: val(g.title) }); });
        var gi = function (nm) { nm = nkey(one(nm)); for (var i = 0; nm && i < x.guests.length; i++) if (nkey(x.guests[i].name) === nm) return i; return null; };
        d.videos.forEach(function (v) {
            var u = val(v.url), n = parseInt(digits(val(v.number)), 10);
            if (!/^https?:\/\//.test(u)) { bad = bad || "رابط"; return; }
            var o = { url: u, g: gi(v.guest) }; n > 0 && (o.n = n); x.videos.push(o);
        });
        var vi = function (n) { n = +n || 1; if (n < 1 || n > Math.max(1, x.videos.length)) { bad = bad || "رقم فيديو " + n; return 0; } return n - 1; };
        d.hooks.forEach(function (h, i) {
            var L = (h.lines || []).map(val).filter(Boolean), a = tm(h.from), b = tm(h.to);
            if (a == null || !L.length) { bad = bad || "هوك " + (i + 1); return; }
            x.hooks.push({ t: a, t1: b != null && b > a ? b : null, lines: L, text: L.join(" "), g: gi(h.guest), v: vi(h.video), n: i });
        });
        d.segments.forEach(function (r, i) {
            var a = tm(r.from), b = tm(r.to);
            if (a == null || b == null || b <= a) { bad = bad || "مقطع " + (i + 1); return; }
            x.ranges.push({ t0: a, w0: val(r.first_words), t1: b, w1: val(r.last_words), g: gi(r.guest), v: vi(r.video), n: i });
        });
        if (bad) return { why: "«" + bad.slice(0, 60) + "» غير مكتوب في السكربت" };
        if (!x.ranges.length) x.videos.forEach(function (v, i) { v.n && x.ranges.push({ t0: 0, w0: "", t1: null, w1: "", g: null, v: i, n: x.ranges.length, full: true }); });
        x.url = x.videos.length ? x.videos[0].url : "";
        var real = function (a) { return a.filter(function (r) { return !r.full; }).length; };
        if (!x.title || !x.hooks.length || x.hooks.length < R.hooks.length || real(x.ranges) < real(R.ranges) || x.guests.length < R.guests.length || x.videos.length < R.videos.length) return { why: "الجواب ناقص عن السكربت" };
        return { x: x };
    }
    function sameAs(a, b) {   // نفس الشغل؟ (العنوان والضيوف والأوقات والفيديوهات)
        var k = function (x) { return JSON.stringify([x.title, x.guests, x.videos.map(function (v) { return [v.url, v.n || 0]; }), x.hooks.map(function (h) { return [h.t, h.t1, h.text, h.v]; }), x.ranges.map(function (r) { return [r.t0, r.full ? "" : r.t1, r.v]; })]); };
        return k(a) === k(b);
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
    // ---- مطابقة مرنة: السمّيع بيكتب «وهناك» بدل «هناك» و«اليثوبية» بدل «الإثيوبية»، والمطابقة الحرفية كانت تاكل هالكلمات
    function fz(w) {
        return String(w || "").toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[^\p{L}\p{N}]/gu, "");
    }
    function lev(a, b) {
        var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
        for (i = 1; i <= a.length; i++) { var d = p[0]; p[0] = i; for (j = 1; j <= b.length; j++) { var t = p[j]; p[j] = Math.min(p[j] + 1, p[j - 1] + 1, d + (a[i - 1] === b[j - 1] ? 0 : 1)); d = t; } }
        return p[b.length];
    }
    function forms(w) {
        var o = [w], add = function (x) { x.length >= 2 && o.indexOf(x) < 0 && o.push(x); };
        /^[وفبلك]/.test(w) && w.length >= 4 && add(w.slice(1));
        o.slice().forEach(function (x) { /^ال/.test(x) && x.length >= 4 && add(x.slice(2)); /^لل/.test(x) && add(x.slice(2)); });
        return o;
    }
    // السمّيع بيكتب العامية فصحى («إحنا بنحكي» ← «نحن نتحدث»)
    var SAME = {};
    "احنا نحن|بنحكي نحكي نتحدث بنتكلم نتكلم|بحكي احكي اتحدث بتكلم|هاد هادا هدا هذا|هاي هادي هذه|مش مو ليس|بدنا نريد|بدي اريد|هلقيت هلا هلق الان|شو ايش ماذا|ليش لماذا|اللي الذي التي|كمان ايضا|هون هنا|لسا مازال|كتير كثيرا".split("|").forEach(function (g, i) { g.split(" ").forEach(function (w) { SAME[w] = i + 1; }); });
    function like(A, B) {   // 0..1
        var best = SAME[A[0]] && SAME[A[0]] === SAME[B[0]] ? .92 : 0;
        A.forEach(function (x, i) { B.forEach(function (y, j) { var v = 1 - lev(x, y) / Math.max(x.length, y.length) - (i || j ? .04 : 0); v > best && (best = v); }); });
        return best;
    }
    // أحسن مكان لجملة T بكلمات W كلها: محاذاة كاملة (بتسمح بكلمة ناقصة أو زايدة). t = الوقت المكتوب، بس لترجيح المتشابه
    function align(W, T, t, wt) {
        var n = T.length, m = W.length; if (!n || !m) return null;
        var TF = T.map(forms), WF = W.map(function (w) { return w.f || (w.f = forms(w.z)); }), H = [], B = [], i, j;
        for (i = 0; i <= n; i++) { H.push(new Float64Array(m + 1)); B.push(new Uint8Array(m + 1)); if (i) { H[i][0] = -.7 * i; B[i][0] = 2; } }
        for (j = 0; j <= m; j++) H[0][j] = t == null || j >= m ? 0 : -Math.min(.9, Math.abs(W[j].s - t) * (wt || .01));
        for (i = 1; i <= n; i++) for (j = 1; j <= m; j++) {
            var v = like(TF[i - 1], WF[j - 1]), gap = j > 1 && i > 1 ? Math.max(0, W[j - 1].s - W[j - 2].e - 1) * .15 : 0;
            var x = H[i - 1][j - 1] + (v >= .6 ? v : -1) - Math.min(.6, gap), y = H[i - 1][j] - .7, z = H[i][j - 1] - .3;
            var k = x >= y && x >= z ? 1 : y >= z ? 2 : 3; H[i][j] = k === 1 ? x : k === 2 ? y : z; B[i][j] = k;
        }
        var bj = 0; for (j = 1; j <= m; j++) if (H[n][j] > H[n][bj]) bj = j;
        var at = new Array(n).fill(-1), sum = 0; i = n; j = bj;
        while (i > 0) { var kk = B[i][j]; if (kk === 1) { var q = like(TF[i - 1], WF[j - 1]); if (q >= .6) { at[i - 1] = j - 1; sum += q; } i--; j--; } else if (kk === 2) i--; else j--; }
        var hit = at.filter(function (q) { return q >= 0; });
        return hit.length ? { at: at, first: hit[0], last: hit[hit.length - 1], cov: sum / n } : null;
    }
    // ---- القص على الهدوء: env = مستوى الصوت كل ١٠ ملي ثانية (ديسيبل). وقت السمّيع بيغلط ربع ثانية، والهدوء بين الكلمتين هو القص الصح
    function lvl(env, i) { var s = 0, c = 0; for (var k = i - 1; k <= i + 1; k++) if (env[k] != null) { s += env[k]; c++; } return c ? s / c : 0; }
    function calm(env, a, b) { var m = null, v = 1e9; for (var i = Math.max(0, Math.round(a * 100)); i <= Math.min(env.length - 1, Math.round(b * 100)); i++) { var q = lvl(env, i); if (q < v) { v = q; m = i; } } return m == null ? null : { i: m, v: v }; }
    function speech(env, a, b) { var L = env.slice(Math.max(0, Math.round(a * 100)), Math.round(b * 100)).sort(function (x, y) { return x - y; }); return L.length ? L[Math.floor(L.length * .8)] : -20; }
    // متى فعلًا طلعت الكلمة: السمّيع أحيانًا بيحط بدايتها بالسكتة اللي قبلها، فمنمشي لآخر السكتة
    function onset(env, W, k, back) {
        var s = W[k].s, e = W[k].e, pv = W[k - 1]; if (!env) return s;
        var thr = speech(env, s - .5, e + .4) - 18, run = 0, got = null;
        for (var i = Math.round(s * 100); i <= Math.round((e - .06) * 100); i++) { if (lvl(env, i) <= thr) run++; else { run >= 14 && (got = i); run = 0; } }
        if (got != null) return got / 100;
        var lo = Math.max(0, s - (back || .25), pv ? pv.s + (pv.e - pv.s) * .67 : 0), hi = Math.min(s + .12, (s + e) / 2), c = calm(env, Math.min(lo, hi - .05), hi);
        if (!c) return s;
        i = c.i; while (i < hi * 100 && lvl(env, i + 1) < c.v + 8) i++;
        return i / 100;
    }
    function snapStart(env, W, k) { return env ? Math.max(0, onset(env, W, k, .5) - .03) : cutBefore(W, k); }   // قبل أول كلمة بشعرة
    function snapEnd(env, W, k) {   // أول هدوء بعد آخر كلمة
        var e = W[k].e, nx = W[k + 1]; if (!env) return cutAfter(W, k);
        var lo = Math.max(e - .15, (W[k].s + e) / 2), hi = Math.min(e + .5, nx ? Math.max(e + .05, nx.s + (nx.e - nx.s) * .33) : e + .5), c = calm(env, lo, hi);
        if (!c) return cutAfter(W, k);
        var i = Math.round(lo * 100); while (i < c.i && lvl(env, i) > c.v + 6) i++;
        var stop = i + 12; while (i < stop && i < hi * 100 && lvl(env, i + 1) < c.v + 8) i++;   // شوية نفس بعد الكلمة
        return i / 100;
    }
    // ---- سطور الهوك على الشاشة متل ترتيب معتز: كل سطر من السكربت شاشة، ومقسوم صفين فوق بعض (الأول أطول شوي)،
    // والعبارة القصيرة («لدى الطرفين») صف واحد. السطر الطويل بينقسم شاشات
    var ROW_MAX = 15, ONE_MAX = 12, PREP = /^(في|من|عن|على|إلى|الى|أن|إن|ان|لا|ما|مع|لم|لن|قد|أو|او|ثم|هو|هي|كل)$/;
    function jl(a) { return a.join(" "); }
    function rows(ws) {
        if (ws.length < 2 || jl(ws).length <= ONE_MAX) return [jl(ws)];
        var best = null;
        for (var i = 1; i < ws.length; i++) {
            var a = jl(ws.slice(0, i)).length, b = jl(ws.slice(i)).length;
            var c = Math.abs(a - b) + (b > a ? 1.5 : 0) + Math.max(0, a - ROW_MAX) * 3 + Math.max(0, b - ROW_MAX) * 3 + (PREP.test(ws[i - 1]) && ws.length > 2 && i > 1 ? 4 : 0);
            (!best || c < best.c) && (best = { c: c, i: i });
        }
        return [jl(ws.slice(0, best.i)), jl(ws.slice(best.i))];
    }
    function screens(lines) {
        var out = [];
        lines.forEach(function (l) {
            var ws = String(l).split(/\s+/).filter(Boolean), cur = [];
            if (!ws.length) return;
            var L = jl(ws).length, n = Math.max(1, Math.ceil(L / 26), Math.ceil(ws.length / 5)), goal = L / n;
            if (n === 1) { out.push(ws); return; }
            ws.forEach(function (w, i) {
                cur.push(w); var len = jl(cur).length, left = ws.length - i - 1;
                if (left && !PREP.test(w) && (/[،,.؟?!:؛]$/.test(w) && cur.length > 1 || len >= goal - 3 && cur.length > 1 && left > 1 || len + 1 + ws[i + 1].length > 28)) { out.push(cur); cur = []; }
            });
            cur.length && out.push(cur);
        });
        return out;
    }
    // كشيدة للصف الأقصر (عسكـــــري، وتعسكــر) متل شغل معتز: بآخر مكان بيقبل المد بالكلمة
    function kashida(r) {
        if (r.length < 2 || /ـ/.test(r[0] + r[1])) return r;
        var d = r[0].length - r[1].length; if (d < 3 || /\s/.test(r[1])) return r;
        var w = r[1];
        var i = /لله$/.test(w) ? -1 : SubShape.bestPos(w); // آخر وصلة ممكنة: نفس قاعدة shape.js
        if (i > 0) return [r[0], w.slice(0, i + 1) + new Array(Math.min(5, d) + 1).join("ـ") + w.slice(i + 1)];
        return r;
    }
    function cook(Wraw) { return Wraw.map(function (w) { return { z: fz(w.t), t: w.t, s: w.s, e: w.e }; }).filter(function (w) { return w.z; }).sort(function (a, b) { return a.s - b.s; }); }
    function fzw(t) { return String(t || "").split(/\s+/).map(fz).filter(Boolean); }
    // قديش السمع مطابق للهوك (0..1): التاب بيستعملها ليقرر إذا لازم يسمع الفيديو كله
    function hear(Wraw, text, t) { var W = cook(Wraw), A = align(W, fzw(text), t, .01); return A ? { cov: A.cov, s: W[A.first].s, e: W[A.last].e } : { cov: 0 }; }
    // بيرجع {hooks:[{a, b, segs:[[a,b]..], scr:[{rows, s}]}], ranges:[{a, b}], warn:[]}
    var PAUSE = 1.2, PAD = .2;
    function locate(S, Wraw, env) {
        var W = cook(Wraw), out = { hooks: [], ranges: [], warn: [] }, cuts = [];
        S.hooks.forEach(function (h, hi) {
            var no = (h.n != null ? h.n : hi) + 1, SC = screens(h.lines), T = [], own = [];
            SC.forEach(function (ws, i) { ws.forEach(function (w) { var z = fz(w); if (z) { T.push(z); own.push(i); } }); });
            var A = align(W, T, h.t, .01), mk = function (tm) { return SC.map(function (ws, i) { return { rows: kashida(rows(ws)), s: tm ? tm[i] : null }; }); };
            if (!A || A.cov < .45) {
                out.warn.push("الهوك " + no + ": لم يُرصد في الفيديو، فوُضع حسب الوقت المكتوب. راجعه.");
                var b0 = h.t1 || h.t + 8; out.hooks.push({ a: h.t, b: b0, segs: [[h.t, b0]], scr: mk(), guess: true, v: h.v || 0 }); return;
            }
            A.cov < .75 && out.warn.push("الهوك " + no + ": سمعت " + Math.round(A.cov * 100) + "% من كلامه، راجع بدايته ونهايته");
            // كلمات بالأول أو بالآخر ما انسمعت: منترك مكانها
            var pre = A.at.findIndex(function (q) { return q >= 0; }), post = 0; while (A.at[A.at.length - 1 - post] < 0) post++;
            var k0 = A.first, k1 = A.last; for (var p = 0; p < pre && k0 > 0 && W[k0].s - W[k0 - 1].e < .4; p++) k0--;
            for (p = 0; p < post && k1 < W.length - 1 && W[k1 + 1].s - W[k1].e < .4; p++) k1++;
            var a = snapStart(env, W, k0), b = snapEnd(env, W, k1), segs = [], sa = a, used = {};
            A.at.forEach(function (q) { q >= 0 && (used[q] = 1); });
            // وقفة طويلة (أو كلام حدا تاني) بنص الهوك: منقصها
            for (var k = k0; k < k1; k++) if (W[k + 1].s - W[k].e >= PAUSE) {
                var c0 = snapEnd(env, W, k), c1 = snapStart(env, W, k + 1);
                if (c1 - c0 >= .8) { segs.push([sa, c0]); sa = c1; cuts.push([c0, c1]); }
            }
            segs.push([sa, b]);
            // وقت كل شاشة: بداية أول كلمة منها (الكلمة اللي ما انسمعت بتتقدّر من جاراتها)
            var tm = [], last = a;
            SC.forEach(function (ws, i) {
                var f = own.indexOf(i), s = null;
                if (f >= 0) for (var z = f; z < own.length && own[z] === i; z++) if (A.at[z] >= 0) { var wz = A.at[z], pe = z > f && wz > 0 ? W[wz - 1].e : 0; s = z > f ? Math.max(W[wz].s - (z - f) * .3, Math.min(pe, W[wz].s)) : env ? onset(env, W, wz) : W[wz].s; break; }
                if (s != null) s = Math.max(s, last + (i ? .3 : 0));
                tm.push(s); s != null && (last = s);
            });
            out.hooks.push({ a: a, b: b, segs: segs, scr: mk(tm), v: h.v || 0, cov: A.cov, moved: +(a - h.t).toFixed(2) });
        });
        S.ranges.forEach(function (r, ri) {
            var no = (r.n != null ? r.n : ri) + 1, near = function (t) { return W.filter(function (w) { return Math.abs(w.s - t) < 16; }); };
            var one = function (txt, t, end) {
                var T = fzw(txt); if (!T.length) return null;
                var N = near(t), A = align(N, T, end ? t : t, T.length < 3 ? .05 : .03); if (!A || A.cov < .55) { out.warn.push("المقطع " + no + ": لم يُرصد «" + txt + "» قرب " + Math.floor(t / 60) + ":" + ("0" + Math.floor(t % 60)).slice(-2) + "، فاعتمدت الوقت المكتوب"); return null; }
                return end ? snapEnd(env, W, W.indexOf(N[A.last])) : snapStart(env, W, W.indexOf(N[A.first]));
            };
            var a = one(r.w0, r.t0), b = r.full ? null : one(r.w1, r.t1, true);
            var soft = function (t) { var c = env && calm(env, t - .3, t + .4); return c ? c.i / 100 : t; };   // ما انسمعت: أهدى لحظة عند الوقت المكتوب
            a == null && (a = soft(r.t0)); b == null && (b = r.full ? r.t1 : soft(r.t1)); b = Math.max(a + 1, b);
            out.ranges.push({ a: a, b: b, segs: [[a, b]], v: r.v || 0 });
        });
        // نفس الوقفة اللي انقصت من الهوك بتنقص كمان من المقطع اللي فيه هالجملة
        out.ranges.forEach(function (r) {
            cuts.slice().sort(function (x, y) { return x[0] - y[0]; }).forEach(function (c) {
                var L = r.segs[r.segs.length - 1];
                if (c[0] > L[0] + .5 && c[1] < L[1] - .5) { r.segs.pop(); r.segs.push([L[0], c[0]], [c[1], L[1]]); }
            });
        });
        // ٥ فريم زيادة قبل وبعد كل قص، والصوت بيدخل وبيطلع فيها بالتدريج: آخر كلمة ما بتنقص. o = الحدود الأصلية
        out.hooks.concat(out.ranges).forEach(function (r) {
            r.o = r.segs.map(function (g) { return [g[0], g[1]]; });
            r.segs = r.segs.map(function (g) { return [Math.max(0, g[0] - PAD), g[1] + PAD]; });
            r.a = r.segs[0][0]; r.b = r.segs[r.segs.length - 1][1];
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
        var pieces = [], hl = [], bounds = [], fades = [], t = 0;
        var rid = 0;
        function addRange(a, b, R, v, o, rg) { // R = نتيجة المحرك لهالمدى: لقطات، v = رقم الفيديو (لما يكون فيديو لكل ضيف)
            var shots = (R && R.shots || []).filter(function (s) { return s.t1 > a + .04 && s.t0 < b - .04; });
            shots.length || (shots = [{ t0: a, t1: b, static: true, x: .5, keys: [] }]);
            // طرف القص وقع على آخر/أول كم فريم من لقطة تانية (بسبب الفريمات الزيادة): منتركها، بتبيّن رمشة
            if (o && shots.length > 1 && Math.min(b, shots[0].t1) - a <= 6.5 / fps) shots = shots.slice(1);
            if (o && shots.length > 1 && b - Math.max(a, shots[shots.length - 1].t0) <= 6.5 / fps) shots = shots.slice(0, -1);
            var out = [], r = rid++;   // r = رقم المقطع: صوته بيضل قطعة وحدة، والفيديو بينقص على اللقطات
            shots.forEach(function (s) {
                // كله على الفريمات، عشان ما يضل فراغ فريم بين القطع
                var sa = fr(Math.max(a, s.t0)), sb = fr(Math.min(b, s.t1));
                if (sb - sa < 1 / fps) return;
                // كيفريمات المحرك بتوقيت من أول اللقطة ← بتوقيت الفيديو الأصلي
                var keys = (s.static ? [] : (s.keys || []).map(function (q) { return [s.t0 + q[0], q[1]]; }).filter(function (q) { return q[0] >= sa - .5 && q[0] <= sb + .5; })).map(function (q) { return [+q[0].toFixed(3), pos(q[1])]; });
                var P = { at: fr(t), a: sa, b: sb, keys: keys.length > 1 ? keys : [], pos: pos(s.x != null ? s.x : .5), spk: s.spk, v: v || 0, r: r };
                rg != null && (P.rg = rg); P.trk = s.spk != null ? 1 : 0;
                pieces.push(P); out.push(P); t = fr(t + (sb - sa));
            });
            // الفيد جوّا الفريمات الزيادة بس، عشان ما يوطّي على الكلام
            if (o && out.length) { var f0 = out[0], f1 = out[out.length - 1], md = 2 / fps, mx = 6 / fps; fades.push({ at: f0.at, a: f0.a, b: f1.b, i: +Math.min(mx, Math.max(md, o[0] - f0.a)).toFixed(3), o: +Math.min(mx, Math.max(md, f1.b - o[1])).toFixed(3) }); }
            return out;
        }
        var nh = L.hooks.length;
        // المقطع ممكن يكون كذا قطعة (وقفة انقصت): كل قطعة لحالها، والوصلات بتنحفظ عشان نغطّيها بلقطة الاستوديو
        var joins = [];
        function addSegs(r, R, rg) {
            var out = [], M = [];
            (r.segs || [[r.a, r.b]]).forEach(function (g, i) { i && joins.push(fr(t)); M.push([g[0], g[1], t]); out = out.concat(addRange(g[0], g[1], R, r.v, (r.o || [])[i], rg)); });
            out.map = function (s) { for (var i = 0; i < M.length; i++) if (s <= M[i][1] + .02 || i === M.length - 1) return M[i][2] + Math.min(M[i][1], Math.max(M[i][0], s)) - M[i][0]; };
            return out;
        }
        L.hooks.forEach(function (h, i) {
            var t0 = t, hp = addSegs(h, D.ranges[i]);
            // نص الهوك متل ترتيب معتز: كل شاشة بتبلّش مع أول كلمة منها وبتضل لبداية اللي بعدها، والصف التاني ورا الأول بـ٠.٤ث
            var SC = h.scr || [], at = SC.map(function (q, j) { return !j ? t0 : q.s == null ? null : fr(Math.min(t - .3, Math.max(t0, hp.map(q.s) - .02))); });
            for (var j = 1; j < at.length; j++) if (at[j] == null) { for (var z = j; z < at.length && at[z] == null; z++); at[j] = fr(at[j - 1] + ((z < at.length ? at[z] : t) - at[j - 1]) / (z - j + 1)); }
            for (j = 0; j < SC.length; j++) {
                var e = j + 1 < SC.length ? at[j + 1] : t, len = e - at[j]; if (len < .12) continue;
                hl.push({ text: SC[j].rows[0], at: at[j], end: e, row: 1 });
                SC[j].rows[1] && hl.push({ text: SC[j].rows[1], at: fr(at[j] + (len < 1 ? Math.min(.16, len / 3) : .4)), end: e, row: 2 });
            }
            bounds.push(t);
        });
        var hookEnd = t, body = [];
        L.ranges.forEach(function (r, i) { body = body.concat(addSegs(r, D.ranges[nh + i], (S.ranges[i] || {}).g)); });
        // السؤال: على أول قطعة طويلة كفاية بعد الهوك (ما بيقطع على قطعتين)
        // الموقرت ٦ ثواني: حركة دخوله، ثبات، وآخره نفس الدخول معكوس (tail) بلا الفراغ اللي بأوله
        var QT = 1.2, QD = 5.8, q = null, busy = [];
        for (var bi = 0; bi < body.length && S.title; bi++) {
            var P = body[bi], len = P.b - P.a;
            if (len >= QD + .6) { var qa = fr(P.at + Math.min(1.0, len - QD - .3)); q = { text: S.title, at: qa, end: fr(qa + QD), tail: QT }; busy.push([q.at, q.end]); break; }
        }
        // كل اللقطات قصيرة: السؤال فوق كذا لقطة ورا بعض، أحسن ما يضيع
        if (!q && S.title && t - hookEnd >= QD + .6) { var qb = fr(hookEnd + Math.min(1, t - hookEnd - QD - .3)); q = { text: S.title, at: qb, end: fr(qb + QD), tail: QT }; busy.push([q.at, q.end]); }
        // اسم الضيف: أول ما يبيّن بلقطة طويلة كفاية، وما بيتداخل مع السؤال
        var ND = 5.05, names = [], noName = [];
        var putName = function (g, s, e0, min) {
            for (var z = 0; z < 4; z++) busy.forEach(function (q) { s < q[1] + 1.4 && s + ND > q[0] && (s = q[1] + 1.4); });
            if (s + min > e0) return false;
            var e = Math.min(s + ND, e0); names.push({ name: g.name, title: g.title, at: fr(s), end: fr(e) }); busy.push([s, e]); return true;
        };
        S.guests.forEach(function (g, gi) {
            var mine = body.filter(function (P) { return P.spk != null && who[P.spk] === gi; }), len = function (P) { return P.b - P.a; };
            if (mine.some(function (P) { return putName(g, P.at + 1, P.at + len(P) - .2, 3); })) return;
            // لقطاته قصيرة أو مشغولة بالسؤال: بنبلّش قريب من أول اللقطة، وبعدها منسمح للاسم يكمّل فوق لقطة الاستوديو اللي وراها
            if (mine.some(function (P) { return putName(g, P.at + .3, P.at + len(P) - .1, 2); })) return;
            if (mine.some(function (P) {
                var e = P.at + len(P), i = body.indexOf(P) + 1;
                for (; i < body.length && body[i].r === P.r && (body[i].spk == null || who[body[i].spk] === gi); i++) e = body[i].at + len(body[i]);
                return putName(g, P.at + .3, e - .1, 2);
            })) return;
            // وجهه ما انعرف: السكربت بيقول أي مقطع إله، فالاسم على أول هالمقطع
            var own = body.filter(function (P) { return P.rg === gi && P.spk == null; });
            if (own.some(function (P) { return putName(g, P.at + .5, P.at + len(P) - .1, 2); })) { names[names.length - 1].guess = 1; return; }
            noName.push(g.name);
        });
        // لقطة الاستوديو الواسعة (ما فيها متحدّث محدد): الأطول منها
        var wides = [];
        D.ranges.forEach(function (R, i) { var v = (i < nh ? L.hooks[i] : L.ranges[i - nh]).v || 0; (R && R.shots || []).forEach(function (s) { s.spk == null && s.t1 - s.t0 > 2 && wides.push({ a: s.t0, b: s.t1, pos: pos(s.x != null ? s.x : .5), v: v }); }); });
        wides.sort(function (a, b) { return (b.b - b.a) - (a.b - a.a); });
        var wide = function (len, na, nb, v) { return wides.filter(function (w) { return w.v === v && w.b - w.a >= len + .3 && (w.b <= na || w.a >= nb); })[0]; };
        // وصلة انقصت على نفس اللقطة الواسعة بتنط: منغطّيها بلقطة واسعة تانية
        var cover = [];
        joins.forEach(function (j) {
            var A = pieces.filter(function (P) { return Math.abs(P.at + P.b - P.a - j) < .03; })[0], B = pieces.filter(function (P) { return Math.abs(P.at - j) < .03; })[0];
            if (!A || !B || A.spk != null || B.spk != null) return;
            var c0 = Math.max(A.at, j - 1.6), c1 = Math.min(B.at + B.b - B.a, j + 1.6), w = wide(c1 - c0, A.a - 3, B.b + 3, A.v || 0);
            w && cover.push({ at: fr(c0), a: fr(w.b - (c1 - c0) - .1), len: fr(c1 - c0), pos: w.pos, v: w.v });
        });
        // تقسيم الشاشة متل معتز: على أطول لقطة للضيف، فوق المتحدّث وتحت الاستوديو. ما في لقطة واسعة = الموقرت آخر السيكونس
        // اللقطات الطويلة (٢١ث وفوق) أول، وإلا أطول لقطة بتوسعه مع ثانية قبله وبعده وبعيد عن السؤال والاسم
        var SL = 7.28, split = null, guestP = body.filter(function (P) { return P.spk != null && who[P.spk] !== -1; }).sort(function (a, b) { return (b.b - b.a) - (a.b - a.a); });
        var trySplit = function (big, sl, gap) {
            var len = big.b - big.a, sw = wide(sl, 0, 0, big.v || 0); if (!sw || len < sl + 2) return false;
            var lo = big.at + 1, hi = big.at + len - sl - 1, want = Math.min(hi, big.at + len * .62);
            var hit = function (s) { return busy.filter(function (z) { return s < z[1] + gap && s + sl > z[0] - gap; })[0]; }, s0 = want, z = hit(s0);
            if (z) { s0 = z[1] + gap; if (s0 > hi || hit(s0)) { s0 = z[0] - gap - sl; if (s0 < lo || hit(s0)) return false; } }
            s0 = fr(s0);
            var ix = pieces.indexOf(big), d0 = fr(s0 - big.at), cutP = function (x0, x1, on) { var q = Object.assign({}, big, { at: fr(big.at + x0), a: fr(big.a + x0), b: fr(big.a + x1) }); q.keys = big.keys.filter(function (k) { return k[0] >= q.a - .5 && k[0] <= q.b + .5; }); q.keys.length < 2 && (q.keys.length && (q.pos = q.keys[0][1]), q.keys = []); on && (q.split = 1); return q; };
            pieces.splice(ix, 1, cutP(0, d0), cutP(d0, d0 + sl, 1), cutP(d0 + sl, len));
            split = { at: s0, len: sl, a: fr(sw.a + .28), v: sw.v };
            return true;
        };
        [[SL, 14, 2], [SL, 2, 1.4], [5.6, 2, 1]].some(function (o) { return guestP.some(function (P) { return P.b - P.a > o[0] + o[1] && trySplit(P, o[0], o[2]); }); });
        pieces.forEach(function (P) { delete P.spk; delete P.rg; });
        return { tpl: o.tpl, tplId: o.tplId, name: o.name || S.title, fps: fps, video: o.video, videos: o.videos || [o.video], scale: scale, pieces: pieces, bounds: bounds, hookEnd: hookEnd, end: t, hl: hl, q: q, names: names, cover: cover, split: split, fades: fades, noName: noName };
    }

    // قفلة الموسيقى: آخر لحظة قبل ما المعزوفة توقف وتضل صداها (بتوطى ١٢ dB وأكتر بلحظة وبتضل واطية ثانية).
    // x = عينات مونو، need = قدّيش بدنا موسيقى قبلها. بترجع ثانية القفلة أو null
    function musicEnd(x, sr, need) {
        var h = Math.round(sr / 20), n = Math.floor(x.length / h), P = [], i, j;
        for (i = 0; i < n; i++) { var s = 0; for (j = i * h; j < (i + 1) * h; j++) s += x[j] * x[j]; P.push(s / h + 1e-10); }
        var avg = function (a, b) { var s = 0; for (var k = a; k < b; k++) s += P[k]; return 10 * Math.log10(s / (b - a)); }, best = null;
        for (i = Math.max(20, Math.ceil(need * 20)); i < n - 24; i++) {
            var before = avg(i - 20, i), drop = before - avg(i + 1, i + 24);
            if (before < -30 || drop < 12 || avg(i - 2, i) < before - 6 || avg(i + 1, i + 5) > before - 6) continue;
            if (!best || drop > best.d) best = { d: drop, t: i / 20 };
        }
        return best && best.t;
    }
    var API = { musicEnd: musicEnd, digits: digits, parse: parse, fromAI: fromAI, sameAs: sameAs, tsec: tsec, locate: locate, hear: hear, screens: screens, rows: rows, norm: norm, plan: plan };
    root.SBDebate = Object.assign(root.SBDebate || {}, API);
    if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : this);

// ================================================================ تاب «نقاش الساعة» باللوحة
// الشكل بهوية الإضافة (متل تاب «تحميل» و«شبكات»): شريط أزرق فوق، وأربع خطوات مرقّمة، وأزرار حبوب.
// الستايل كله هون (.sdb-*) عشان التاب يطلع صح حتى لو style.css عند حدا أقدم.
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
    // yt-dlp: الإضافة صارت تنزّل النسخة السريعة (مجلد yt-dlp-fast) بدل الملف الواحد bin/yt-dlp، فمنفتّش على كل الأماكن
    function ytBin() {
        var B = path.join(os.homedir(), ".subtitlebuilder", "bin"), F = path.join(B, "yt-dlp-fast");
        var ex = function (q) { try { return fs.existsSync(q); } catch (e) { return false; } };
        var L = [ex(path.join(F, "_internal")) ? path.join(F, IS_WIN ? "yt-dlp.exe" : "yt-dlp_macos") : "", path.join(B, IS_WIN ? "yt-dlp.exe" : "yt-dlp")]
            .concat(IS_WIN ? [] : ["/opt/homebrew/bin/yt-dlp", "/usr/local/bin/yt-dlp", path.join(os.homedir(), ".local", "bin", "yt-dlp")]);
        for (var i = 0; i < L.length; i++) if (L[i] && ex(L[i])) return L[i];
        return "";
    }
    // مسار ملف محلي: نافذة «اختر ملف» ببعض نسخ بريمير على ماك بترجّع المسار مشفّر (file://… و%20 و%D9…) لما يكون فيه عربي أو فراغات
    function fsPath(p) {
        p = String(p == null ? "" : p).trim();
        if (!p) return p;
        var ex = function (q) { try { return fs.existsSync(q); } catch (e) { return false; } };
        if (ex(p)) return p;
        var q = p.replace(/^file:(\/\/(localhost)?)?/i, "");
        if (/%[0-9a-f]{2}/i.test(q)) { try { q = decodeURIComponent(q); } catch (e) { try { q = decodeURI(q); } catch (e2) {} } }
        IS_WIN && /^\/[a-zA-Z]:/.test(q) && (q = q.slice(1));
        IS_WIN && (q = q.replace(/\//g, "\\"));
        if (ex(q)) return q;
        try { if (ex(q.normalize("NFC"))) return q.normalize("NFC"); if (ex(q.normalize("NFD"))) return q.normalize("NFD"); } catch (e3) {}
        return q;
    }
    function isLocal(u) { u = String(u || "").trim(); return /^file:/i.test(u) || /^\/(Users|Volumes|private|tmp|home)\//.test(u) || /^[a-zA-Z]:[\\\/]/.test(u) || /^\\\\/.test(u); }
    var TPL = { now: "نقاش الساعة الآن", main: "نقاش الساعة" }, IDN = { now: "الآن", main: "الرئيسية" };
    // قالب «نقاش الساعة» (بروجكت + ملفاته) على درايف: بينزل مرة وحدة، وبينستورد لأي مشروع مفتوح ما فيه القالب.
    // من سيرفر الأجهزة (window.SBTpl بـ main.js). لو السيرفر ما رد ومعنا نسخة قديمة بهالفولدر منستعملها.
    var TPL_DIR = path.join(os.homedir(), ".subtitlebuilder", "templates", "debate");
    var S = {};
    function $(id) { return document.getElementById(id); }
    function h(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function esc(v) { return JSON.stringify(v).replace(/[\u007f-\uffff]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); }); }
    function jsx(fn, arg, ms) {
        return new Promise(function (res) {
            var done = 0, call = JSXF.map(function (f) { return "$.evalFile(new File(" + esc(f) + "));"; }).join("") + fn + "(" + (arg === undefined ? "" : esc(arg)) + ")";
            var to = setTimeout(function () { done || (done = 1, res({ ok: false, error: "لم يستجب بريمير" })); }, ms || 30000);
            csi.evalScript(call, function (r) { if (done) return; done = 1; clearTimeout(to); try { res(JSON.parse(r)); } catch (e) { res({ ok: false, error: String(r).slice(0, 300) }); } });
        });
    }
    // ------------------------------------------------------------ أيقونات
    var IC = {
        mic: '<svg viewBox="0 0 24 24" width="WW" height="WW" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0"/><path d="M12 17.5V21"/><path d="M8.5 21h7"/></svg>',
        ok: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
        err: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 7v6"/><path d="M12 17h.01"/></svg>',
        dot: '<svg viewBox="0 0 24 24" width="9" height="9" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>'
    };
    function icon(k, w) { return IC[k].replace(/WW/g, w || 15); }
    // ------------------------------------------------------------ الحالة والسجل
    function setStep(n, state) { var s = $("sdb-s" + n); s && (s.classList.toggle("done", state === "done"), s.classList.toggle("sdb-run", state === "run")); }
    function st(m, kind) {
        var box = $("sdb-st"), tx = $("sdb-st-tx"), bar = $("sdb-bar"), fill = $("sdb-fill");
        if (!box) return;
        var ob = $("sdb-local"); ob && ob.remove();
        // وقت التحليل: كرت المراحل (نفس كرت الخام والاقتباس) بدل سطر الحالة
        if (S.fl) {
            var fp = /(\d+(?:\.\d+)?)%\s*$/.exec(m || "");
            box.hidden = true;
            if (kind === "run") { S.fl.note(m, fp ? +fp[1] : null); return; }
            if (kind === "ok" || kind === "err") { var fl = S.fl; S.fl = null; fl.end(kind, m); return; }
        }
        if (!m) { box.hidden = true; return; }
        box.hidden = false; box.className = "sdb-st" + (kind ? " is-" + kind : "");
        var pm = /(\d+(?:\.\d+)?)%\s*$/.exec(m);
        tx.textContent = pm ? m.replace(/\s*\d+(?:\.\d+)?%\s*$/, "") : m;
        $("sdb-pct").textContent = pm ? Math.round(+pm[1]) + "%" : "";
        bar.hidden = !pm && kind !== "run"; bar.classList.toggle("is-ind", !pm);
        fill.style.width = pm ? Math.min(100, +pm[1]) + "%" : "35%";
    }
    function log(m, c) {
        var b = $("sdb-log"); if (!b) return;
        var d = document.createElement("div"); d.className = "sdb-li " + (c === "e" ? "is-err" : c === "ok" ? "is-ok" : "");
        d.innerHTML = '<span class="sdb-li-ic">' + (c === "e" ? IC.err : c === "ok" ? IC.ok : IC.dot) + "</span><span></span>";
        d.lastChild.textContent = m; b.insertBefore(d, b.firstChild); $("sdb-logw").hidden = false;
    }
    function run(bin, args, onLine) {
        return new Promise(function (res, rej) {
            // ffmpeg تبع الأداة لازم يكون بالـ PATH (stable-ts بيقرا الصوت فيه)، والفاصل على ويندوز «;»
            var extra = (IS_WIN ? [] : ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/bin"]).concat(FF !== "ffmpeg" ? [path.dirname(FF)] : []);
            var env = Object.assign({}, process.env, { PATH: extra.concat([process.env.PATH || ""]).join(path.delimiter), PYTHONIOENCODING: "utf-8" });
            var p = cp.spawn(bin, args, { env: env }), out = "", err = "";
            p.stdout.on("data", function (d) { out += d; String(d).split(/\r|\n/).forEach(function (l) { l && onLine && onLine(l); }); });
            p.stderr.on("data", function (d) { err += d; String(d).split(/\r|\n/).forEach(function (l) { l && onLine && onLine(l); }); });
            p.on("error", rej);
            p.on("close", function (c) { c === 0 ? res(out) : rej(Object.assign(new Error((err || out).slice(-400) || ("exit " + c)), { full: err || out })); });
        });
    }
    // ------------------------------------------------------------ الشكل
    var CSS = [
        "#view-deb .sdb-hero{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:16px;border-radius:18px;color:#fff;background:linear-gradient(135deg,rgba(255,255,255,.08),rgba(0,0,0,.38)),var(--accent,#1046e5);box-shadow:0 8px 24px rgba(16,70,229,.25)}",
        "#view-deb .sdb-hero-ic{flex:none;width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;color:#fff}",
        "#view-deb .sdb-hero h2{margin:0 0 2px;font-size:16px;font-weight:800;color:#fff}",
        "#view-deb .sdb-hero p{margin:0;font-size:12px;line-height:1.6;color:rgba(255,255,255,.86)}",
        "#view-deb .step .body>h2{display:flex;align-items:center;gap:8px;margin-top:2px}",
        "#view-deb .step.sdb-run .num{animation:sdbPulse 1.4s ease-in-out infinite}",
        "@keyframes sdbPulse{0%,100%{box-shadow:0 0 0 4px rgba(16,70,229,.18)}50%{box-shadow:0 0 0 8px rgba(16,70,229,.06)}}",
        "#view-deb textarea#sdb-script{display:block;width:100%;box-sizing:border-box;min-height:150px;padding:10px 12px;font:inherit;font-size:12.5px;line-height:1.7;border-radius:12px;resize:vertical;direction:rtl}",
        "#view-deb .sdb-hint{margin:6px 2px 0;font-size:11.5px;line-height:1.6;color:var(--muted,#8c94a4)}",
        "#view-deb .sdb-sum{margin-top:8px;padding:10px 12px;border-radius:14px;background:var(--card2,#232833);border:1px solid var(--line,#2f3542)}",
        "#view-deb .sdb-sum-t{font-size:13px;color:#fff;line-height:1.6;margin-bottom:6px}",
        "#view-deb .sdb-hk{margin-top:8px;display:flex;flex-direction:column;gap:6px}",
        "#view-deb .sdb-hk-r{display:flex;align-items:flex-start;gap:8px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.04);border:1px solid var(--line,#2f3542)}",
        "#view-deb .sdb-hk-n{flex:none;font-size:11px;font-weight:700;color:var(--accent-t,#7fa2ff);padding-top:2px}",
        "#view-deb .sdb-hk-t{flex:1;font-size:12.5px;line-height:1.7;color:var(--text,#f4f5f7);user-select:text;-webkit-user-select:text}",
        "#view-deb .sdb-hk-c{flex:none;font-size:11px;padding:3px 10px}",
        "#view-deb .sdb-chips{display:flex;flex-wrap:wrap;gap:5px}",
        "#view-deb .sdb-chip{padding:1px 10px;border-radius:999px;font-size:11px;font-weight:700;color:var(--accent-t,#7fa2ff);border:1px solid rgba(127,162,255,.35)}",
        "#view-deb .sdb-chip.is-miss{color:var(--warn,#f5c451);border-color:rgba(245,196,81,.45)}",
        "#view-deb .sdb-chip.is-g{color:var(--text,#f4f5f7);background:rgba(255,255,255,.05);border-color:var(--line,#2f3542)}",
        "#view-deb .sdb-vid{display:flex;align-items:center;gap:8px}",
        "#view-deb .sdb-vid input{flex:1;min-width:0;box-sizing:border-box;height:34px;padding:6px 12px;font:inherit;font-size:12.5px;border-radius:999px}",
        "#view-deb .sdb-vid .sbe-btn{flex:none;flex-direction:row;gap:6px}",
        "#view-deb .sdb-req{display:flex;align-items:center;gap:8px;margin-top:8px;padding:8px 12px;border-radius:12px;font-size:11.5px;line-height:1.6;color:var(--muted,#8c94a4);background:rgba(16,70,229,.08);border:1px solid rgba(58,108,255,.3)}",
        "#view-deb .sdb-req b{color:var(--text,#f4f5f7)}",
        "#view-deb .sdb-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;font-size:14px}",
        "#view-deb .sdb-go:disabled{opacity:.45;cursor:default}",
        "#view-deb .sdb-st{margin-top:8px;padding:9px 12px;border-radius:12px;background:var(--card2,#232833);border:1px solid var(--line,#2f3542)}",
        "#view-deb .sdb-st-row{display:flex;align-items:center;gap:8px;font-size:12.5px;line-height:1.6;color:var(--text,#f4f5f7)}",
        "#view-deb .sdb-st-row span:first-child{flex:1;min-width:0}",
        "#view-deb #sdb-pct{flex:none;font-size:11.5px;font-weight:800;color:var(--accent-t,#7fa2ff)}",
        "#view-deb .sdb-st.is-ok{border-color:rgba(61,214,140,.45)}#view-deb .sdb-st.is-ok .sdb-st-row{color:var(--ok,#3dd68c)}",
        "#view-deb .sdb-st.is-err{border-color:rgba(255,107,107,.45)}#view-deb .sdb-st.is-err .sdb-st-row{color:var(--err,#ff6b6b)}",
        "#view-deb .sdb-bar{position:relative;height:5px;margin-top:7px;border-radius:999px;overflow:hidden;background:rgba(255,255,255,.08)}",
        "#view-deb .sdb-fill{position:absolute;top:0;right:0;bottom:0;width:0;border-radius:999px;background:var(--accent2,#3a6cff);transition:width .3s}",
        "#view-deb .sdb-bar.is-ind .sdb-fill{animation:sdbInd 1.2s ease-in-out infinite}",
        "@keyframes sdbInd{0%{right:-35%}100%{right:100%}}",
        "#view-deb .sdb-ppl-h{margin:12px 2px 6px;font-size:12px;color:var(--muted,#8c94a4)}",
        "#view-deb #sdb-ppl{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}",
        "#view-deb .sdb-p{padding:6px;border-radius:14px;background:var(--card2,#232833);border:1px solid var(--line,#2f3542);transition:border-color .15s}",
        "#view-deb .sdb-p.is-guest{border-color:rgba(58,108,255,.6);box-shadow:0 0 0 3px rgba(16,70,229,.12)}",
        "#view-deb .sdb-p img{display:block;width:100%;aspect-ratio:5/6;object-fit:cover;border-radius:10px;margin-bottom:6px;background:rgba(255,255,255,.04)}",
        "#view-deb .sdb-pick{display:flex;flex-direction:column;gap:4px}",
        "#view-deb .sdb-pick button{width:100%;box-sizing:border-box;padding:4px 8px;font:inherit;font-size:11.5px;border-radius:999px;border:1px solid var(--line,#2f3542);background:rgba(255,255,255,.04);color:var(--text,#f4f5f7);cursor:pointer}",
        "#view-deb .sdb-pick button.on{background:var(--accent,#2f6bff);border-color:var(--accent,#2f6bff);color:#fff;font-weight:700}",
        "#view-deb .sdb-p select{width:100%;box-sizing:border-box;height:30px;padding:2px 8px;font:inherit;font-size:12px;border-radius:999px}",
        "#view-deb .sdb-logw{margin-top:10px}",
        "#view-deb .sdb-logw summary{cursor:pointer;font-size:12px;color:var(--muted,#8c94a4);user-select:none;padding:2px}",
        "#view-deb #sdb-log{display:flex;flex-direction:column;gap:4px;max-height:200px;overflow:auto;margin-top:6px}",
        "#view-deb .sdb-li{display:flex;align-items:flex-start;gap:8px;padding:6px 10px;border-radius:10px;font-size:11.5px;line-height:1.6;color:var(--muted,#8c94a4);background:rgba(255,255,255,.03);border:1px solid var(--line,#2f3542)}",
        "#view-deb .sdb-li-ic{flex:none;width:18px;height:18px;margin-top:1px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.06)}",
        "#view-deb .sdb-li.is-ok{color:var(--text,#f4f5f7)}#view-deb .sdb-li.is-ok .sdb-li-ic{background:var(--ok,#3dd68c);color:#0b1f14}",
        "#view-deb .sdb-li.is-err{color:var(--err,#ff6b6b);border-color:rgba(255,107,107,.3)}#view-deb .sdb-li.is-err .sdb-li-ic{background:var(--err,#ff6b6b);color:#2a0b0b}",
        "#modes button.sdb-tab{display:inline-flex;align-items:center;justify-content:center;gap:5px}"
    ].join("");
    var HTML = '<div class="sdb-hero"><div class="sdb-hero-ic">' + icon("mic", 22) + '</div>' +
        '<div class="sdb-hero-tx"><h2>نقاش الساعة</h2><p>الصق السكربت واختر الفيديو، وسأقصّ المقاطع على اللقطات وأُبقي من يتحدّث في منتصف الشاشة، ثم أبني السيكونس من القالب.</p></div></div>' +
        '<section class="step" id="sdb-s1"><div class="num">١</div><div class="body"><h2>السكربت</h2>' +
        '<textarea id="sdb-script" rows="7" placeholder="الصق السكربت كاملًا هنا"></textarea>' +
        '<p class="sdb-hint">الهوية، والعنوان، والضيوف، والهوك، والتايم كود. أقرأ منه كل شيء تلقائيًا.</p>' +
        '<div id="sdb-sum" class="sdb-sum" hidden></div></div></section>' +
        '<section class="step" id="sdb-s2"><div class="num">٢</div><div class="body"><h2>الفيديو</h2>' +
        '<div class="sdb-vid"><input type="text" id="sdb-url" dir="auto" placeholder="رابط الفيديو على درايف"><button id="sdb-file" type="button" class="sbe-btn sbe-line">اختر من جهازك</button></div>' +
        '<p class="sdb-hint">يُملأ الرابط تلقائيًا إذا كان في السكربت، ويمكن أن يكون رابط ملف أو مجلد على درايف. إذا كان الفيديو على جهازك فاضغط «اختر من جهازك» ولن أنزّل شيئًا.</p>' +
        '<div class="sdb-req">' + IC.dot + '<span>افتح مشروعك في بريمير واحفظه قبل البدء.</span></div></div></section>' +
        '<section class="step" id="sdb-s3"><div class="num">٣</div><div class="body"><h2>التحليل</h2>' +
        '<button id="sdb-go" type="button" class="pill primary sdb-go">حلّل الفيديو</button><div id="sdb-fl"><i></i></div>' +
        '<div id="sdb-st" class="sdb-st" hidden><div class="sdb-st-row"><span id="sdb-st-tx"></span><span id="sdb-pct"></span></div><div id="sdb-bar" class="sdb-bar" hidden><div id="sdb-fill" class="sdb-fill"></div></div></div>' +
        '<div id="sdb-pplw" hidden><p class="sdb-ppl-h">من هذا الشخص؟ اضغط على اسم كل ضيف، والمذيع «المذيع / تجاهل».</p><div id="sdb-ppl"></div></div></div></section>' +
        '<section class="step" id="sdb-s4"><div class="num">٤</div><div class="body"><h2>بناء السيكونس</h2>' +
        '<button id="sdb-build" type="button" class="pill primary sdb-go" disabled>ابنِ السيكونس</button>' +
        '<p class="sdb-hint">أنسخ سيكونس القالب، وأضع المقاطع ونص الهوك والعنوان واسم كل ضيف وتقسيم الشاشة.</p>' +
        '<button id="sdb-now" type="button" class="pill danger sdb-go">حوّل إلى نسخة «الآن»</button>' +
        '<p class="sdb-hint">على السيكونس المفتوح: أنسخه باسم «الآن»، وأبدّل الشعار إلى «الآن»، وأجعل اسم الضيف والسؤال بالأحمر.</p></div></section>' +
        '<section class="step" id="sdb-s5"><div class="num">٥</div><div class="body"><h2>الثمبنيل</h2>' +
        '<button id="sdb-thumb" type="button" class="pill primary sdb-go">ثمبنيل النقاش</button>' +
        '<p class="sdb-hint">أختار أوضح لقطة لكل ضيف، وأجعلهما متقابلين، وأكتب العنوان من السكربت على قالب الثمبنيل.</p></div></section>' +
        '<details id="sdb-logw" class="sdb-logw" hidden open><summary>السجل</summary><div id="sdb-log"></div></details>';
    // ===== كلود بيفهم السكربت من نفس زر التحليل (المفتاح على سيرفر الأجهزة، مش هون). بيشتغل لحاله لما السيرفر يدعمه،
    // وأي مشكلة = بتضل نتيجة القارئ العادي. للإلغاء: امسح CLAUDE_KEY من السيرفر =====
    var AI_URL = "https://script.google.com/macros/s/AKfycbxm5RqFTRG5bfd2Bl9Lg--NOlheSj1UFZD-fknPVaeLd0iXDotcV1oXUHvRkFtQrVdY/exec", AI_MEM = {};
    function aiNet(u0, body0, ms) {   // Apps Script: الطلب POST والرد بتحويلة GET
        return new Promise(function (res) {
            var done = false, end = function (v) { if (!done) { done = true; clearTimeout(tm); res(v); } }, tm = setTimeout(function () { end({ error: "تأخّر الرد" }); }, ms);
            (function go(u, body, left) {
                try {
                    var U = new URL(u), data = body ? Buffer.from(body, "utf8") : null;
                    if (U.protocol !== "https:" || !/(^|\.)(google|googleusercontent)\.com$/.test(U.hostname)) return end({ error: "رابط غير معروف" });
                    var rq = require("https").request({ hostname: U.hostname, path: U.pathname + U.search, method: data ? "POST" : "GET", headers: data ? { "Content-Type": "text/plain;charset=utf-8", "Content-Length": data.length } : {} }, function (r) {
                        if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location && left) { r.resume(); return go(new URL(r.headers.location, u).href, null, left - 1); }
                        var b = []; r.on("data", function (c) { b.push(c); }); r.on("end", function () { try { end(JSON.parse(Buffer.concat(b).toString("utf8"))); } catch (e) { end({ error: "السيرفر لا يدعمه" }); } });
                    });
                    rq.on("error", function () { end({ error: "لا اتصال" }); }); rq.end(data || undefined);
                } catch (e) { end({ error: "لا اتصال" }); }
            })(u0, body0, 4);
        });
    }
    function aiId() {
        var ok = /^SB-[0-9A-F]{4}(-[0-9A-F]{4}){3}$/, L = window.SBLock;
        if (L && ok.test(L.id || "")) return L.id;
        try { var t = JSON.parse(fs.readFileSync(path.join(os.homedir(), ".subtitlebuilder", "device.json"), "utf8")).tok; if (ok.test(t.id)) return t.id; } catch (e) {}
        return "";
    }
    async function aiScript(text, R) {
        if (AI_MEM[text]) return;
        st("جارٍ فهم السكربت…", "run");
        var a = await aiNet(AI_URL + "?a=ai", null, 12000);
        if (!a || a.ai !== true || !(a.v >= 2)) return;   // السيرفر بلا كلود: القارئ العادي بس
        var why = "";
        for (var lv = 1; lv <= 2; lv++) {
            st(lv === 1 ? "كلود يقرأ السكربت ويتأكّد من الهوك والضيوف والأوقات…" : "فحص ثانٍ أدق للسكربت…", "run");
            var q = await aiNet(AI_URL, JSON.stringify({ a: "ai", kind: "debate", id: aiId(), text: text, lv: lv }), 90000);
            if (!q || !q.ok) { why = String(q && q.error || "لا رد"); if (q && q.error === "answer") continue; break; }
            var m = D.fromAI(q.data, text, R);
            if (m.x) { AI_MEM[text] = m.x; log(D.sameAs(m.x, R) ? "كلود راجع السكربت ووافق على القراءة" : "صحّح كلود قراءة السكربت، راجع الملخّص أعلاه", "ok"); return; }
            why = m.why;
        }
        log("تعذّر استخدام كلود (" + why.slice(0, 120) + ")، استُكمل بالقارئ العادي", "e");
    }
    function summary() {
        var tx0 = $("sdb-script").value, sameAn = !!S.L && S.anTxt === tx0;
        // رجع النص متل ما تحلّل بالظبط: منرجّع نفس القراءة اللي انبنى عليها القص
        var x = sameAn ? S.anX : AI_MEM[tx0] || D.parse(tx0); S.script = x;
        // سكربت جديد (عنوان أو رابط غير)؟ منبدّل الرابط اللي كنا عبّيناه من السكربت القديم، ومنفضّي الملفات المختارة
        // ونتيجة التحليل، عشان ما نشتغل على فيديو السكربت القديم
        var newUrl = x.videos.length > 1 ? x.videos.map(function (v) { return v.url; }).filter(function (u, i, a) { return a.indexOf(u) === i; }).join("  ") : (x.url || ""), key = (x.title || "") + "|" + newUrl;
        if (S.lastKey !== undefined && key !== S.lastKey) {
            var uv = $("sdb-url").value.trim();
            // نفس النص، بس كلود قرأه أحسن: الملفات اللي اختارها بإيده بتضل
            var sameTx = S.lastTx === tx0, hasLoc = !!(S.localFiles && S.localFiles.length);
            if (sameTx ? !hasLoc && newUrl && uv === S.autoUrl : newUrl || !uv || uv === S.autoUrl || hasLoc) { $("sdb-url").value = ""; S.localFiles = null; }
            S.L = S.R = null; S.videos = []; S.video = null; S.tpl = null;
            $("sdb-ppl").innerHTML = ""; $("sdb-pplw").hidden = true; $("sdb-build").disabled = true; setStep(3, ""); setStep(4, "");
        }
        S.lastKey = key; S.lastTx = tx0;
        // أي تعديل بالسكربت بعد التحليل بيقفل البناء لحد ما ينعاد التحليل (القص القديم ما بيعرف بالتعديل)
        if (S.L && S.anTxt != null) {
            $("sdb-build").disabled = !sameAn;
            if (!sameAn && !S.staleSaid) { S.staleSaid = true; st("عدّلت السكربت بعد التحليل. اضغط «حلّل» مرة ثانية قبل البناء.", "err"); }
            else if (sameAn && S.staleSaid) { S.staleSaid = false; st("السكربت مطابق للتحليل، ويمكنك البناء.", "ok"); }
        }
        if (newUrl && !$("sdb-url").value && !(S.localFiles && S.localFiles.length)) { $("sdb-url").value = newUrl; S.autoUrl = newUrl; }
        vidReady();
        var box = $("sdb-sum"), t = $("sdb-script").value.trim();
        if (!t) { box.hidden = true; setStep(1, ""); return; }
        var chip = function (txt, miss, cls) { return '<span class="sdb-chip' + (miss ? " is-miss" : "") + (cls ? " " + cls : "") + '">' + h(txt) + "</span>"; };
        box.innerHTML = '<div class="sdb-sum-t">' + (x.title ? h(x.title) : '<span style="color:var(--warn,#f5c451)">لم أجد العنوان الرئيسي</span>') + "</div>" +
            '<div class="sdb-chips">' + chip("الهوية: " + x.ids.map(function (i) { return IDN[i]; }).join(" + ")) +
            chip("هوك: " + x.hooks.length, !x.hooks.length) + chip(x.ranges.length && x.ranges[0].full ? "المقاطع: الفيديوهات كاملة" : "مقاطع: " + x.ranges.length, !x.ranges.length) + (x.badTimes || []).map(function (b) { return chip("وقت معكوس لن يُبنى: " + b, true); }).join("") +
            (x.videos.length > 1 ? chip((x.videos[0].n ? "فيديوهات: " : "فيديو لكل ضيف: ") + x.videos.length) : "") +
            (x.guests.length ? x.guests.map(function (g) { return chip(g.name, false, "is-g"); }).join("") : chip("لا ضيوف", true)) + "</div>" +
            // نصوص الهوك جاهزة للنسخ: المونتير بيعبّي موقرت الهوك بإيده
            (x.hooks.length ? '<div class="sdb-hk">' + x.hooks.map(function (hk, i) {
                return '<div class="sdb-hk-r"><span class="sdb-hk-n">الهوك ' + (i + 1) + '</span><span class="sdb-hk-t">' + h(hk.text) + '</span><button type="button" class="sbe-btn sbe-line sdb-hk-c" data-i="' + i + '">نسخ</button></div>';
            }).join("") + "</div>" : "");
        Array.prototype.forEach.call(box.querySelectorAll(".sdb-hk-c"), function (b) {
            b.onclick = function () {
                var tx = (S.script.hooks[+b.getAttribute("data-i")] || {}).text || "";
                copyText(tx); b.textContent = "نُسخ ✓"; setTimeout(function () { b.textContent = "نسخ"; }, 1500);
            };
        });
        box.hidden = false;
        setStep(1, x.title && x.hooks.length && x.ranges.length ? "done" : "");
    }
    function copyText(t) {
        try { var ta = document.createElement("textarea"); ta.value = t; ta.style.position = "fixed"; ta.style.opacity = "0"; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); } catch (e) {}
        try { navigator.clipboard && navigator.clipboard.writeText(t); } catch (e2) {}
    }
    function vidReady() { setStep(2, (S.localFiles && S.localFiles.length) || $("sdb-url").value.trim() ? "done" : ""); }
    // الفيديوهات المطلوبة: واحد، أو واحد لكل ضيف (لما السكربت فيه رابط تحت «الضيف الأول/الثاني»)
    function videoList() {
        var x = S.script || { videos: [] }, n = Math.max(1, x.videos.length);
        if (S.localFiles && S.localFiles.length) {
            // فيديوهات مرقّمة بالسكربت (1، 2): كل ملف حسب رقمه بالاسم، وإلا بالترتيب
            var LF = S.localFiles, no = function (f) { return (/^\D*0*(\d+)\D*$/.exec(D.digits(path.basename(f)).replace(/\.[^.]+$/, "")) || [])[1]; };
            var by = n > 1 && x.videos.map(function (v) { return v.n ? LF.filter(function (f) { return no(f) === String(v.n); })[0] : null; });
            return (by && by.every(Boolean) ? by : LF.slice(0, n)).map(function (f) { return { file: f }; });
        }
        var u0 = $("sdb-url").value.trim();
        if (n === 1 && isLocal(u0)) return [{ file: fsPath(u0) }];
        if (n > 1) return x.videos.map(function (v) { return { url: v.url || u0, g: v.g, n: v.n }; });
        var u = $("sdb-url").value.trim();
        return u ? [{ url: u, n: (x.videos[0] || {}).n || oneVid($("sdb-script").value) }] : [];
    }
    // فيديو واحد من مجلد فيه كذا فيديو: سطر «الفيديو 2» لحاله بالسكربت بيقول أي واحد
    function oneVid(t) {
        var L = [];
        D.digits(String(t || "")).split(/\n/).forEach(function (y) { var m = /^\s*(?:ال)?فيديو\s*(?:رقم\s*)?\(?(\d{1,2})\)?\s*[:|]?\s*$/.exec(y.replace(/[\u200f\u200e\u200b\u202a-\u202e\ufeff]/g, "")); m && L.indexOf(+m[1]) < 0 && L.push(+m[1]); });
        return L.length === 1 ? L[0] : undefined;
    }
    function pickLocal() {   // بلا فلتر امتدادات: ملفات درايف أحيانًا اسمها «1» بلا ‎.mp4 وما بتنختار
        var r = window.cep.fs.showOpenDialog(true, false, "اختر فيديو النقاش (أو كل الفيديوهات مع بعض)", "", []);
        if (!r || !r.data || !r.data.length) return false;
        var nm = function (f) { return path.basename(f); };
        S.localFiles = r.data.map(fsPath).sort(function (a, b) { return nm(a).localeCompare(nm(b), "en", { numeric: true }); });
        $("sdb-url").value = S.localFiles.map(nm).join("، "); vidReady(); return true;
    }
    // ملف بلا امتداد: بريمير ما بيستورده، فمنعمل منه نسخة ‎.mp4 بفولدر المشروع (الأصلي ما بينلمس)
    async function withExt(dir, f) {
        if (/\.[a-z0-9]{2,4}$/i.test(f)) return f;
        var o = path.join(dir, path.basename(f) + ".mp4"), z = fs.statSync(f).size;
        if (fs.existsSync(o) && fs.statSync(o).size === z && fs.statSync(o).mtimeMs >= fs.statSync(f).mtimeMs) return o;
        try { fs.unlinkSync(o); } catch (e) {}
        var tp = o + ".part"; await fs.promises.copyFile(f, tp); fs.renameSync(tp, o); return o;
    }
    // الرابط خاص أو ما نزل: زر تحت الخطأ يختار الفيديو من الجهاز ويكمّل لحاله
    function offerLocal() {
        var b = document.createElement("button"); b.type = "button"; b.id = "sdb-local"; b.className = "pill primary"; b.style.cssText = "width:100%;margin-top:8px";
        b.textContent = (S.script && S.script.videos.length > 1) ? "📁 اختر الفيديوهات من جهازك وأكمل" : "📁 اختر الفيديو من جهازك وأكمل";
        b.onclick = function () { pickLocal() && analyze(); };
        var fb = $("sbf-deb"); fb && $("sdb-st").hidden ? fb.parentNode.insertBefore(b, fb.nextSibling) : $("sdb-st").appendChild(b);
    }
    async function getVideo(dir, u, num, old) {
        if (!u) throw new Error("أضف رابط الفيديو أو اختر ملفًا من جهازك.");
        var fid = (/folders\/([\w-]{10,})/.exec(u) || [])[1], id = (/\/file\/d\/([\w-]{10,})/.exec(u) || /[?&]id=([\w-]{10,})/.exec(u) || [])[1];
        if (fid) {
            var r = await fetch("https://drive.google.com/embeddedfolderview?id=" + fid), b = await r.text();
            var parts = b.split('class="flip-entry"').slice(1).map(function (bl) { return { id: (/id="entry-([\w-]+)"/.exec(bl) || [])[1], name: (/flip-entry-title">([^<]*)/.exec(bl) || [])[1] || "", vid: /\/type\/video\//.test(bl) || /alt="Video"/i.test(bl) }; }).filter(function (q) { return q.id && (q.vid || /\.(mp4|mov|mxf|mkv|m4v)$/i.test(q.name)); });   // الاسم ممكن يكون بلا امتداد («1»، «2»): درايف نفسه بيقول إنه فيديو
            if (!parts.length) throw new Error("لم أجد فيديو في مجلد درايف، تأكّد أنه مشارك مع «أي شخص لديه الرابط»، أو نزّله واختره من جهازك.");
            var pick = parts[0];
            if (num && parts.length > 1) {
                var nm = function (q) { return D.digits(q.name).replace(/\.[^.]+$/, "").trim(); }, re1 = new RegExp("(^|\\D)0*" + num + "(\\D|$)");
                pick = parts.filter(function (q) { return nm(q).replace(/^0+/, "") === String(num); })[0] || parts.filter(function (q) { return re1.test(nm(q)); })[0];
                if (!pick) throw new Error("لم يُعثر على الفيديو رقم " + num + " في مجلد درايف. الموجود: " + parts.map(function (q) { return q.name; }).join("، "));
            }
            id = pick.id; log("في المجلد: " + pick.name);
        }
        if (!id) throw new Error("الرابط ليس رابط درايف معروفًا.");
        var out = path.join(dir, "drive_" + id + ".mp4");
        if (fs.existsSync(out) && fs.statSync(out).size > 1e6) return out;
        var was = old && path.join(old, path.basename(out)); if (was && fs.existsSync(was) && fs.statSync(was).size > 1e6) return was;   // نازل من قبل بالمكان القديم
        var lbl = "جارٍ تنزيل الفيديو" + (S.vtag || "") + "…";
        st(lbl, "run");
        // تنزيل مباشر من درايف (ما بيحتاج أي أداة)، وyt-dlp احتياط بس إذا موجود على الجهاز
        try { await driveGet(id, out, function (pc, got, tot, sp) {
            var mb = function (b) { b /= 1048576; return b >= 1024 ? (b / 1024).toFixed(1) + " غيغا" : Math.round(b) + " ميغا"; };
            S.fl && got ? S.fl.note((tot ? pc + "% · " + mb(got) + " من " + mb(tot) : mb(got)) + (sp ? " · " + (sp / 1048576).toFixed(1) + " ميغا/ث" + (tot ? " · باقي " + (function (z) { return z >= 60 ? Math.ceil(z / 60) + " د" : Math.ceil(z) + " ث"; })((tot - got) / sp) : "") : ""), tot ? pc : null)
                : tot && st(lbl + " " + pc + "%", "run");
        }); return out; }
        catch (e1) {
            var yt = ytBin();
            if (!yt) throw e1;
            log("تعذّر التنزيل المباشر من درايف (" + String(e1.message || e1).slice(0, 120) + ")، بجرّب yt-dlp", "e");
            try { fs.unlinkSync(out); } catch (e2) {}
            await run(yt, ["--ffmpeg-location", path.dirname(FF), "--newline", "-o", out, "https://drive.google.com/file/d/" + id + "/view"], function (l) { var m = /(\d+(?:\.\d+)?)%/.exec(l); m && st(lbl + " " + m[1] + "%", "run"); });
            return out;
        }
    }
    function vidDur(f) {   // ffmpeg -i بيكتب المدة وبيطلع بخطأ (ما في ملف خرج)، وهاد طبيعي
        return run(FF, ["-hide_banner", "-i", f]).catch(function (e) { return String(e.full || e.message || ""); }).then(function (o) { var m = /Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/.exec(o); return m ? +m[1] * 3600 + +m[2] * 60 + +m[3] : 0; });
    }
    // ملف درايف مشارك «أي شخص لديه الرابط»: صفحة التحذير تبع الملفات الكبيرة منتجاوزها بالكوكيز ورمز التأكيد
    function driveGet(id, dst, onPct) {
        return new Promise(function (res, rej) {
            var https = require("https"), U = require("url"), cookies = [], tmp = dst + ".part";
            function get(u, hops) {
                if (hops > 8) return rej(new Error("جوجل درايف: تحويلات كثيرة"));
                var req = https.get(u, { headers: { "User-Agent": "Mozilla/5.0", Cookie: cookies.join("; ") } }, function (r) {
                    (r.headers["set-cookie"] || []).forEach(function (c) { cookies.push(String(c).split(";")[0]); });
                    if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) { r.resume(); return get(U.resolve(u, r.headers.location), hops + 1); }
                    if (r.statusCode !== 200) { r.resume(); return rej(new Error("جوجل درايف: HTTP " + r.statusCode)); }
                    if (/text\/html/i.test(r.headers["content-type"] || "")) {
                        var body = "";
                        r.setEncoding("utf8"); r.on("data", function (c) { body.length < 2e6 && (body += c); });
                        r.on("end", function () {
                            var dl = /"downloadUrl":"([^"]+)"/.exec(body), cf = /name="confirm"\s+value="([^"]+)"/.exec(body) || /confirm=([0-9A-Za-z_-]+)/.exec(body), uu = /name="uuid"\s+value="([^"]+)"/.exec(body);
                            if (dl) return get(dl[1].replace(/\\u003d/g, "=").replace(/\\u0026/g, "&").replace(/\\\//g, "/"), hops + 1);
                            if (cf) return get("https://drive.usercontent.google.com/download?id=" + id + "&export=download&confirm=" + cf[1] + (uu ? "&uuid=" + uu[1] : ""), hops + 1);
                            rej(new Error(/permission|not found|access|quota|exceeded/i.test(body) ? "جوجل درايف: الملف غير متاح، تأكّد أن المشاركة «أي شخص لديه الرابط»." : "أعاد جوجل درايف صفحة بدل الفيديو."));
                        });
                        return;
                    }
                    var tot = +r.headers["content-length"] || 0, got = 0, last = -1, lt = 0, t00 = Date.now(), ws = fs.createWriteStream(tmp);
                    var fail = function (x) { try { ws.destroy(); } catch (e) {} try { fs.unlinkSync(tmp); } catch (e2) {} rej(x || new Error("جوجل درايف: انقطع التنزيل")); };
                    r.on("data", function (c) { got += c.length;
                        var now = Date.now(), pc = tot ? Math.min(99, Math.floor(100 * got / tot)) : 0;
                        if (pc !== last || now - lt > 700) { last = pc; lt = now; onPct && (tot || onPct.length > 1) && onPct(pc, got, tot, now - t00 > 1500 ? got / ((now - t00) / 1000) : 0); }
                    });
                    r.on("error", fail); r.on("aborted", function () { fail(); }); ws.on("error", fail);
                    r.pipe(ws); ws.on("finish", function () { ws.close(function () { try { fs.renameSync(tmp, dst); res(dst); } catch (e3) { rej(e3); } }); });
                });
                req.setTimeout(120000, function () { req.destroy(new Error("جوجل درايف: انتهت المهلة")); });
                req.on("error", rej);
            }
            get("https://drive.usercontent.google.com/download?id=" + id + "&export=download&confirm=t", 0);
        });
    }
    // ------------------------------------------------------------ قالب نقاش الساعة مع الأداة
    function findPrproj(d, depth) {
        var a = []; try { a = fs.readdirSync(d); } catch (e) { return null; }
        for (var i = 0; i < a.length; i++) if (/\.prproj$/i.test(a[i]) && !/^\._/.test(a[i])) return path.join(d, a[i]);
        if ((depth || 0) > 3) return null;
        for (i = 0; i < a.length; i++) { var f = path.join(d, a[i]); try { if (fs.statSync(f).isDirectory() && !/^(__MACOSX|\.)/.test(a[i])) { var r = findPrproj(f, (depth || 0) + 1); if (r) return r; } } catch (e2) {} }
        return null;
    }
    async function ensureTemplate() {
        var d = null;
        try { d = path.join(await window.SBTpl.pack(function (m) { st(m, "run"); }), "DEBATE"); } catch (e) {
            if (findPrproj(TPL_DIR, 0)) return findPrproj(TPL_DIR, 0);
            throw e;
        }
        var prj = window.SBTpl.find(d);
        if (!prj) throw new Error("ملف القوالب لا يحتوي على مشروع نقاش الساعة.");
        TPL_DIR = d;
        return window.SBTpl.local(prj, d);
    }
    // موقرتات نقاش الساعة من مكتبة الموظف (لما ما تكون بالقالب أو بتطلع أوفلاين): بالاسم بفولدر القالب،
    // ومكتبة الإضافة، وفولدرات Motion Graphics Templates تبع أدوبي
    var MG_NAMES = ["AJ _Highlight 05", "AJ - Question", "AJ - Name", "AJ - Split Screen", "Logo AJA"];
    // اسم الموقرت للمطابقة: بلا الامتداد، وبلا رقم الوقت اللي بتحطه مكتبة الإضافة قدّام النسخة («1734…_AJ - Question»)
    function mgKey(n) { return String(n || "").replace(/\.mogrt$/i, "").replace(/^\d{9,}_/, "").replace(/[\s_\-–—.]+/g, "").toLowerCase(); }
    var RED_RE = /red|now|[اأ]حمر|الان|الآن/i, BLUE_RE = /blue|[اأآ]زرق/i;
    // موقرتات مش موجودة بسيكونس القالب نفسه: لازم تيجي من ملف القوالب (فولدر MOGRT) أو من جهاز الموظف.
    // ناقص واحد منهم؟ منتأكد من ملف القوالب على السيرفر (بينزل لو في نسخة أحدث) ومندوّر كمان مرة
    async function getMogrts(say) {
        var m = findMogrts(), miss = ["AJ _Highlight 05", "AJ - Name", "Logo AJA"].some(function (n) { return !m[n]; });
        if (miss && window.SBTpl) { try { await window.SBTpl.pack(say); m = findMogrts(); } catch (e) { log("القوالب: " + (e.message || e), "e"); } }
        return m;
    }
    function findMogrts() {
        var home = os.homedir(), pk = window.SBTpl && SBTpl.last ? SBTpl.last() : "", roots = [TPL_DIR, path.join(home, ".subtitlebuilder", "mogrt")];
        if (IS_WIN) { var ad = process.env.APPDATA || path.join(home, "AppData", "Roaming"); roots.push(path.join(ad, "Adobe", "Common", "Motion Graphics Templates"), path.join(ad, "Adobe", "Common", "Essential Graphics")); }
        else roots.push(path.join(home, "Library", "Application Support", "Adobe", "Common", "Motion Graphics Templates"), path.join(home, "Library", "Application Support", "Adobe", "Common", "Essential Graphics"));
        var cands = [], lib = [], seen = {};
        pk && walk(path.join(pk, "MOGRT"), 0, seen);   // نسخة ملف القوالب أولًا
        try { lib = JSON.parse(localStorage.getItem("sb.lib") || "[]"); } catch (e) {}
        (lib || []).forEach(function (m) {
            if (!m || !m.file) return;
            try { if (!fs.existsSync(m.file)) return; } catch (e) { return; }
            [m.name, path.basename(m.file), m.src && path.basename(m.src)].forEach(function (n) { n && cands.push({ k: mgKey(n), raw: String(n), f: m.file, lib: m }); });
            roots.push(path.dirname(m.file));
        });
        function walk(d, depth, seen) {
            if (depth > 4 || seen[d]) return; seen[d] = 1;
            var a = []; try { a = fs.readdirSync(d); } catch (e) { return; }
            a.forEach(function (f) {
                var fp = path.join(d, f), st0; try { st0 = fs.statSync(fp); } catch (e) { return; }
                if (st0.isDirectory()) { /^(__MACOSX|\.)/.test(f) || walk(fp, depth + 1, seen); return; }
                /\.mogrt$/i.test(f) && !/^\._/.test(f) && cands.push({ k: mgKey(f), raw: f, f: fp });
            });
        }
        roots.forEach(function (r) { walk(r, 0, seen); });
        // بالاسم بالظبط أولًا، وإلا اسم فيه الاسم المطلوب (بلا نسخ الأحمر/«الآن»، والأزرق أولًا)
        var out = {}, info = {};
        MG_NAMES.forEach(function (n) {
            var k = mgKey(n), hit = cands.filter(function (c) { return c.k === k; })[0];
            if (!hit) {
                var near = cands.filter(function (c) { return c.k.indexOf(k) >= 0 && !RED_RE.test(c.raw); });
                near.sort(function (x, y) { return (BLUE_RE.test(y.raw) ? 1 : 0) - (BLUE_RE.test(x.raw) ? 1 : 0) || x.k.length - y.k.length; });
                hit = near[0];
            }
            if (hit) { out[n] = hit.f; info[n] = hit; }
        });
        out.__info = info;
        return out;
    }
    // رقم خيار الأزرق بقائمة «اللون» جوّا الموقرت (من مكتبة الإضافة، وإلا من definition.json تبع الملف)
    function readDef(f) {
        return new Promise(function (res) {
            var cb = function (e, o) { try { res(e ? null : JSON.parse(String(o).replace(/^\uFEFF/, ""))); } catch (x) { res(null); } };
            try { IS_WIN ? cp.execFile("tar", ["-xOf", f, "definition.json"], { maxBuffer: 3e7 }, cb) : cp.execFile("unzip", ["-p", f, "definition.json"], { maxBuffer: 3e7 }, cb); } catch (e) { res(null); }
        });
    }
    function strOf(t) { try { return t.strDB[0].str; } catch (e) { return typeof t === "string" ? t : ""; } }
    async function menuIdx(hit, labelRe, optRe) {
        var menus = hit && hit.lib && hit.lib.menus;
        if (!menus && hit) { var d = await readDef(hit.f); menus = d ? (d.clientControls || []).filter(function (c) { return c.type === 13; }).map(function (c) { return { label: strOf(c.uiName), options: (c.menucontent || []).map(strOf) }; }) : null; }
        var m = (menus || []).filter(function (x) { return !labelRe || labelRe.test(String(x.label || "")); })[0];
        if (!m) return -1;
        for (var i = 0; i < m.options.length; i++) if (optRe.test(m.options[i])) return i;
        return -1;
    }
    function blueIdx(hit) { return menuIdx(hit, /^\s*اللون|colou?r/i, BLUE_RE); }
    function lsNum(k, d) { try { var v = parseInt(localStorage.getItem(k), 10); return isFinite(v) ? v : d; } catch (e) { return d; } }
    // نسخة «الآن» من السيكونس المفتوح (متل زر الخام والاقتباس): نسخة باسم «الآن»، الشعار AJA Now، والاسم والسؤال بالأحمر
    async function toNow() {
        var b = $("sdb-now");
        try {
            b.disabled = true; st("جارٍ تحويل السيكونس إلى نسخة «الآن»…", "run");
            var mf = await getMogrts(function (m) { st(m, "run"); }), inf = mf.__info || {}, red = {};
            for (var n of ["AJ - Name", "AJ - Question"]) { var ri = inf[n] ? await menuIdx(inf[n], /^\s*اللون|colou?r/i, /red|[اأ]حمر/i) : -1; red[n] = ri >= 0 ? ri : lsNum("sb.raw-red", 0); }
            var li = inf["Logo AJA"] ? await menuIdx(inf["Logo AJA"], null, /now|الآن|الان/i) : -1;
            var r = await jsx("sbd_toNow", JSON.stringify({ red: red, logo: li >= 0 ? li : lsNum("sb.raw-logoidx", 1) }), 180000);
            if (!r.ok) throw new Error(r.error);
            log("نسخة «" + r.name + "»: " + r.red + " قالب بالأحمر" + (r.logo ? "، والشعار «الآن»" : "") + (r.nest ? "، ونهاية السؤال المعكوسة" : ""), "ok");
            r.logo || log("لم أجد «Logo AJA» على السيكونس لأبدّل الشعار.", "e");
            (r.log || []).forEach(function (l) { log(l, "e"); nBad.push(l); });
            st("اكتملت نسخة «الآن»، راجعها في بريمير.", "ok");
        } catch (e) { st(String(e.message || e), "err"); log(String(e.message || e), "e"); }
        b.disabled = false;
    }
    // مجلد المادة: جوّا مجلد اليوم. ما في مجلد يوم مختار؟ مجلد بتاريخ فوق ملف المشروع (متل 25-12)، وإلا جنب المشروع
    async function matDirs(title, projDir) {
        var k = title + "|" + projDir; if (S.mat && S.mat.k === k && fs.existsSync(S.mat.root)) return S.mat;
        var day = window.sbMat && sbMat.day() || "", out = null;
        for (var up = projDir, i = 0; !day && up && i < 6; i++, up = path.dirname(up)) if (/^[0-9٠-٩]{1,2}\s*-\s*[0-9٠-٩]{1,2}$/.test(path.basename(up))) day = up;
        if (day && window.sbMat) {
            var v = await sbMat.dir({ kind: "deb", title: title, src: "" }, "فيديو", day), e = await sbMat.dir({ kind: "deb", title: title, src: "" }, "اكسبورت", day);
            v && e && (out = { root: path.dirname(v), video: v, exp: e });
        }
        if (!out) {
            var r = path.join(projDir, "نقاش - " + String(title || "بلا عنوان").replace(/[\\\/:*?"<>|\n\r\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 70));
            out = { root: r, video: path.join(r, "فيديو"), exp: path.join(r, "اكسبورت") };
            fs.mkdirSync(out.video, { recursive: true }); fs.mkdirSync(out.exp, { recursive: true });
            log("لم يُحدَّد مجلد لليوم، فأُنشئ مجلد المادة بجانب المشروع. يمكنك اختياره من «📁 مجلد اليوم» في الأعلى.", "e");
        }
        out.k = k; return (S.mat = out);
    }
    // صوت الفيديو كله (خفيف): منه السمع والقص على الهدوء
    async function pcm(vid, wav) {
        if (!fs.existsSync(wav)) { await run(FF, ["-v", "error", "-y", "-i", vid, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", wav + ".tmp.wav"]); fs.renameSync(wav + ".tmp.wav", wav); }
        var b = fs.readFileSync(wav), i = b.indexOf("data") + 8, n = (b.length - i) >> 1, f = new Float32Array(n);
        for (var k = 0; k < n; k++) f[k] = b.readInt16LE(i + k * 2) / 32768;
        return { dur: n / 16000, env: window.SubOnset ? SubOnset.envelope(f, 16000) : null };
    }
    // تفريغ قطع من الصوت (كلها بتشغيلة وحدة، عشان الموديل يتحمّل مرة). بيرجع كلمات بتوقيت الفيديو
    async function listen(wav, base, WN, say) {
        if (!fs.existsSync(STS)) throw new Error("محرك التفريغ غير مثبّت، ثبّته من «🧰 الأدوات والنماذج».");
        var jobs = WN.map(function (w) { var g = base + ".h_" + Math.round(w[0] * 10) + "_" + Math.round(w[1] * 10); return { a: w[0], b: w[1], wav: g + ".wav", js: g + ".json" }; }), todo = jobs.filter(function (j) { return !fs.existsSync(j.js); });
        if (todo.length) {
            await Promise.all(todo.map(function (j) { return run(FF, ["-v", "error", "-y", "-ss", String(j.a), "-t", String(j.b - j.a), "-i", wav, "-c:a", "pcm_s16le", j.wav]); }));
            var tot = todo.reduce(function (s, j) { return s + j.b - j.a; }, 0), done = 0, last = 0, ix = 0;
            var pr = function (l) { var m = /(\d+)%\|.*frames/.exec(l); if (!m) return; var p = +m[1]; if (p < last && ix < todo.length - 1) { done += todo[ix].b - todo[ix].a; ix++; } last = p; say(Math.min(99, Math.round(100 * (done + (todo[ix].b - todo[ix].a) * p / 100) / tot))); };
            var mlx = !IS_WIN && "arm64" === os.arch(), args = todo.map(function (j) { return j.wav; }).concat(["--language", "ar", "--model", "large-v3"]), outs = ["-o"].concat(todo.map(function (j) { return j.js; }));
            // MLX بس على ماك Apple Silicon؛ إذا فشل (نسخة stable-ts بدون MLX) منعيد بالعادي
            window.__sbHear = (window.__sbHear || 0) + 1; // «الأدوات والنماذج» ما بتحذف المحرك وهو بيسمع
            try { try { await run(STS, args.concat(mlx ? ["--mlx_whisper"] : [], outs), pr); }
            catch (e1) { if (!mlx) throw e1; done = last = ix = 0; await run(STS, args.concat(outs), pr); } } finally { window.__sbHear--; }
            todo.forEach(function (j) { try { fs.unlinkSync(j.wav); } catch (e2) {} });
        }
        var W = [];
        jobs.forEach(function (j) { window.SubAlign.flatten(JSON.parse(fs.readFileSync(j.js, "utf8"))).forEach(function (w) { W.push({ t: w.t, s: w.s + j.a, e: w.e + j.a }); }); });
        return W;
    }
    function joinWin(L, dur) {
        var out = []; L.map(function (w) { return [Math.max(0, Math.floor(w[0])), Math.min(dur, Math.ceil(w[1]))]; }).filter(function (w) { return w[1] - w[0] > 1; }).sort(function (a, b) { return a[0] - b[0]; })
            .forEach(function (w) { var l = out[out.length - 1]; l && w[0] <= l[1] + 2 ? l[1] = Math.max(l[1], w[1]) : out.push(w); });
        return out;
    }
    // السمع نفسه: حوالين كل هوك وكل بداية ونهاية مقطع. الهوك اللي ما انسمع هناك = المحرر غلطان بالوقت، فمنسمع الفيديو كله ومندوّر عليه
    async function hearAll(sub, wav, base, dur, tag) {
        var say = function (p) { st("أسمع الهوك وأطراف المقاطع" + tag + "… " + p + "%", "run"); }, WN = [], est = function (h) { return (h.t1 || h.t + Math.max(12, String(h.text || "").split(/\s+/).length * .7 + 5)); };
        sub.hooks.forEach(function (h) { WN.push([h.t - 12, est(h) + 12]); });
        sub.ranges.forEach(function (r) { r.w0 && WN.push([r.t0 - 10, r.t0 + 12]); r.w1 && !r.full && WN.push([r.t1 - 10, r.t1 + 12]); });
        WN = joinWin(WN, dur); if (!WN.length) return [];
        st("أسمع الهوك وأطراف المقاطع" + tag + "…", "run");
        var W = await listen(wav, base, WN, say), lost = sub.hooks.filter(function (h) { return D.hear(W, h.text, h.t).cov < .7; });
        if (lost.length) {
            log(lost.length > 1 ? "توجد هوكات ليست عند الوقت المكتوب، وجارٍ تحليل الفيديو كاملًا للعثور عليها" : "الهوك " + (lost[0].n + 1) + " ليس عند الوقت المكتوب، وجارٍ تحليل الفيديو كاملًا للعثور عليه");
            var F = await listen(wav, base, [[0, Math.ceil(dur)]], function (p) { st("يُستمع إلى الفيديو كاملًا للعثور على الهوك" + tag + "… " + p + "%", "run"); });
            lost.forEach(function (h) {
                var a = D.hear(W, h.text, h.t), f = D.hear(F, h.text, h.t); if (f.cov <= a.cov + .05 || f.cov < .5) return;
                log("عُثر على الهوك " + (h.n + 1) + " عند " + Math.floor(f.s / 60) + ":" + ("0" + Math.floor(f.s % 60)).slice(-2) + " (المكتوب " + Math.floor(h.t / 60) + ":" + ("0" + Math.floor(h.t % 60)).slice(-2) + ")", "ok");
                h.t = f.s; h.t1 = null;
                var x0 = f.s - 5, x1 = f.e + 5; W = W.filter(function (w) { return w.e < x0 || w.s > x1; }).concat(F.filter(function (w) { return w.e >= x0 && w.s <= x1; }));
            });
        }
        return W;
    }
    async function analyze() {
        try {
            S.fl = null; S.anTxt = null; S.staleSaid = false; var of = $("sbf-deb"); of && of.remove();
            summary(); var x = S.script, txt0 = $("sdb-script").value;
            if (txt0.trim()) {
                $("sdb-go").disabled = true; setStep(1, "run");
                try { await aiScript(txt0, x); } catch (e0) { log("تعذّر استخدام كلود، واعتُمد القارئ العادي", "e"); }
                if ($("sdb-script").value !== txt0) throw new Error("تغيّر السكربت أثناء قراءته، اضغط الزر مرة ثانية.");
                summary(); x = S.script;
            }
            if (!x.title || !x.hooks.length || !x.ranges.length) throw new Error("السكربت ناقص: يلزم عنوان وهوك وتايم كود.");
            var pd = await jsx("sbd_projDir"); if (!pd.ok) throw new Error("افتح مشروعًا في بريمير واحفظه أولًا.");
            // سيكونسات القالب: بالاسم بالظبط، وإلا بأسماء قريبة («نقاش الساعة - الآن»، «نقاش الساعة الان»…).
            // الهوية اللي ما إلها قالب بالمشروع بنتخطاها بتنبيه، بدل ما يوقف كل شي
            var nz = function (t) { return String(t || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/[\s\-–—_|]+/g, "").toLowerCase(); };
            // بنبني الرئيسية بس؛ نسخة «الآن» بزر «حوّل إلى نسخة الآن» بعد البناء
            var IDS = ["main"];
            S.tpl = {}; S.tplId = {};
            // القالب الصح فيه السؤال وتقسيم الشاشة والموسيقى. سيكونس بنفس الاسم وناقصها واحد منهم = مش القالب، منستورد القالب الأصلي
            var pickTpl = async function (any) {
                var r = await jsx("sbd_tpls"), c = ((r && r.list) || []).filter(function (s) { var k = nz(s.name); return k.indexOf("نقاشالساعه") >= 0 && k.length <= 26 && !/الان|now/.test(k) && (any || s.ok); });
                c.sort(function (a, b) { return (b.name === TPL.main) - (a.name === TPL.main) || a.media - b.media || a.name.length - b.name.length; });
                return c[0] || null;
            };
            var tq = await pickTpl(false);
            if (!tq) {
                var old = await pickTpl(true), tp = null;
                old && log("السيكونس «" + old.name + "» في المشروع ليست القالب (ينقصها " + [old.q ? "" : "السؤال", old.split ? "" : "تقسيم الشاشة", old.music ? "" : "الموسيقى", old.media > 1 ? "أو فيها عمل سابق" : ""].filter(Boolean).join("، ") + ")، فاستُورد القالب الأصلي");
                try {
                    tp = await ensureTemplate();
                    if (tp) {
                        st("جارٍ استيراد قالب نقاش الساعة إلى المشروع…", "run");
                        var im = await jsx("sbd_importTpl", tp + "|" + TPL_DIR, 180000);
                        if (!im.ok) throw new Error("استيراد القالب: " + im.error);
                        log("استوردت القالب: " + (im.seqs || []).join("، ") + (im.relinked ? "، وربطت " + im.relinked + " ملفًا" : ""), "ok");
                        (im.missing || []).length && log("ملفات ناقصة بالقالب: " + im.missing.join("، "), "e");
                        tq = await pickTpl(false);
                    }
                } catch (eT) { if (!old) throw eT; log(String(eT.message || eT), "e"); }
                if (!tq && (tq = await pickTpl(true))) log("القالب المستخدم «" + tq.name + "» ناقص، وقد ينقص السيكونس: " + [tq.q ? "" : "السؤال", tq.split ? "" : "تقسيم الشاشة", tq.music ? "" : "الموسيقى"].filter(Boolean).join("، "), "e");
            }
            if (!tq) {
                var near = pd.seqs.filter(function (n) { return nz(n).indexOf("نقاش") >= 0; }).slice(0, 6);
                throw new Error("لم أجد سيكونس القالب «" + TPL.main + "» في المشروع المفتوح" + (near.length ? ". السيكونسات القريبة: " + near.join("، ") : "") + ".");
            }
            S.tpl.main = tq.name; S.tplId.main = tq.id; S.tplMus = tq.mus || "";
            // مجلد المادة جوّا مجلد اليوم («نقاش 1 - العنوان/فيديو» و«اكسبورت») متل باقي التابات
            var MT = await matDirs(x.title, pd.dir), dir = MT.video, data = path.join(dir, ".sb"), oldDir = path.join(pd.dir, "نقاش الساعة - ملفات"); fs.mkdirSync(data, { recursive: true });
            log("مجلد المادة: " + MT.root, "ok");
            $("sdb-go").disabled = true; $("sdb-build").disabled = true; $("sdb-ppl").innerHTML = ""; $("sdb-pplw").hidden = true;
            setStep(3, "run"); setStep(4, "");
            var VL = videoList(); if (!VL.length || VL.some(function (v) { return !v.file && !v.url; })) throw Object.assign(new Error(VL.length > 1 ? "السكربت فيه " + VL.length + " فيديوهات بلا روابط. اخترها كلها معًا من جهازك." : "أضف رابط الفيديو أو اختر ملفًا من جهازك."), { noVideo: true });
            if ((x.videos.length > 1) && VL.length < x.videos.length) throw Object.assign(new Error("السكربت فيه " + x.videos.length + " فيديوهات، واخترت " + VL.length + ". اخترهم كلهم مع بعض."), { noVideo: true });
            var nv = VL.length, L = { hooks: [], ranges: [], warn: [] }, R = { ranges: [], people: 0 }, people = [];
            S.videos = []; var TK = { tpl: S.tpl, id: S.tplId, vids: S.videos };
            var steps = [], go = function (k, t) { S.fl && S.fl.go(k, t); };
            VL.forEach(function (v, i) {
                var tg = nv > 1 ? " " + (i + 1) : "";
                v.file || steps.push({ k: "dl" + i, n: "تنزيل الفيديو" + tg, pre: 1 });
                steps.push({ k: "hear" + i, n: "سماع الهوك وأطراف المقاطع" + tg }, { k: "cut" + i, n: "كشف القطعات" + tg }, { k: "who" + i, n: "تحديد المتحدّث" + tg });
            });
            st(""); try { S.fl = window.SBFlow ? SBFlow("deb", $("sdb-fl").firstChild, "تحليل الفيديو", steps, "اكتمل التحليل", "وقف التحليل") : null; } catch (e5) { S.fl = null; }
            for (var vi = 0; vi < nv; vi++) {
                S.vtag = nv > 1 ? " " + (vi + 1) + " من " + nv : "";
                go(VL[vi].file ? "hear" + vi : "dl" + vi, VL[vi].file ? "" : "جارٍ التحقّق من الرابط…");
                var vid = VL[vi].file ? fsPath(VL[vi].file) : await getVideo(dir, VL[vi].url, VL[vi].n, oldDir).catch(function (e) { e = e instanceof Error ? e : new Error(String(e)); e.noVideo = true; throw e; });
                if (VL[vi].file && !fs.existsSync(vid)) throw Object.assign(new Error("لم يُعثر على ملف الفيديو على الجهاز: " + vid), { noVideo: true });
                if (VL[vi].file) vid = await withExt(dir, vid);
                TK.vids.push(vid);
                log("الفيديو" + S.vtag + ": " + path.basename(vid), "ok");
                // «الفيديو كامل»: نهايته من الملف نفسه
                if (x.ranges.some(function (r) { return r.full && (nv > 1 ? r.v : 0) === vi; })) {
                    var du = await vidDur(vid);
                    if (!du) throw new Error("تعذّرت معرفة مدة الفيديو: " + path.basename(vid));
                    x.ranges.forEach(function (r) { r.full && (nv > 1 ? r.v : 0) === vi && (r.t1 = Math.floor((du - .04) * 25) / 25); });
                }
                // الهوكات والمقاطع اللي من هالفيديو بس
                var sub = { hooks: x.hooks.filter(function (h) { return (nv > 1 ? h.v : 0) === vi; }), ranges: x.ranges.filter(function (r) { return (nv > 1 ? r.v : 0) === vi; }) };
                if (!sub.hooks.length && !sub.ranges.length) continue;
                // الكاش مربوط بالملف نفسه (مكانه وحجمه وتاريخه): فيديو تاني بنفس الاسم ما بياخد صوت القديم
                var vst = fs.statSync(vid), vkey = require("crypto").createHash("sha1").update([vid, vst.size, Math.round(vst.mtimeMs)].join("|")).digest("hex").slice(0, 8);
                var base = path.join(data, path.basename(vid).replace(/\.[^.]+$/, "") + "_" + vkey);
                go("hear" + vi, "");
                var wavF = base + ".wav", au = await pcm(vid, wavF);
                // نسخة من الهوكات: وقت الهوك اللي انلقى بمكان تاني ما بيغيّر السكربت نفسه
                sub.hooks = sub.hooks.map(function (h) { return Object.assign({}, h); });
                var W = await hearAll(sub, wavF, base, au.dur, S.vtag);
                var Lv = D.locate(sub, W, au.env);
                sub.ranges.forEach(function (r, j) { var q = Lv.ranges[j]; r.full && (q.a = r.t0, q.b = r.t1, q.segs.length === 1 && (q.segs = [[q.a, q.b]])); q.v = vi; q.b = Math.min(q.b, au.dur); });
                Lv.hooks.forEach(function (h, j) { h.v = vi; L.hooks[sub.hooks[j].n] = h; });
                Lv.ranges.forEach(function (r, j) { L.ranges[sub.ranges[j].n] = r; });
                Lv.warn.forEach(function (w) { log(w, "e"); });
                // قطعات بريمير
                // كشف القطعات تبع بريمير (أدق). نافذته ممكن تطوّل بفيديو طويل أو تعلق: الموظف بيضغط Cancel،
                // أو بعد ١٠ دقايق منكمّل لحالنا؛ وبالحالتين المحرك بيكشف القطعات بنفسه من الفيديو
                go("cut" + vi, "");
                st("جارٍ كشف القطعات في بريمير" + S.vtag + "… إذا علقت نافذة بريمير اضغط Cancel وأكمل بكشف الأداة", "run");
                var sc = await jsx("sbd_sceneStart", vid, 600000), cuts = [];
                if (sc.ok && sc.detected !== false) {
                    var last = -1, same = 0;
                    for (var k = 0; k < 120 && same < (last > 2 ? 2 : 14); k++) { await new Promise(function (r) { setTimeout(r, 3000); }); var rr = await jsx("sbd_sceneRead", sc.id); if (!rr.ok) break; cuts = rr.cuts; same = cuts.length === last ? same + 1 : 0; last = cuts.length; }
                }
                sc.id && jsx("sbd_sceneEnd", sc.id + "|" + (sc.orig || ""), 20000);
                if (cuts.length > 2) log("وجد بريمير " + Math.max(0, cuts.length - 2) + " قطعًا" + S.vtag, "ok");
                else { cuts = []; log("لم يكتمل كشف القطعات في بريمير" + S.vtag + "، وستكشفها الأداة تلقائيًا من الفيديو", "e"); }
                // المحرك: مين بيحكي ووين وجهه
                go("who" + vi, "");
                st("جارٍ تحديد المتحدّث في كل لقطة" + S.vtag + "…", "run");
                var ranges = Lv.hooks.map(function (q) { return [q.a, q.b]; }).concat(Lv.ranges.map(function (r) { return [r.a, r.b]; }));
                var thumbs = path.join(data, "people_" + Date.now() + "_" + vi), cfgP = base + ".deb.json", outP = base + ".deb.out.json";
                if (!fs.existsSync(PY)) throw new Error("أدوات التتبّع غير مثبّتة، افتح تبويب «شبكات» وثبّتها من هناك (مرة واحدة).");
                fs.writeFileSync(cfgP, JSON.stringify({ video: vid, ranges: ranges, cuts: cuts, fps: sc && sc.fps > 1 ? sc.fps : 0, people: nv > 1 ? 4 : x.guests.length + 1, auto: nv > 1, out: outP, thumbs: thumbs }));
                await run(PY, [TRK, "debate", cfgP], function (l) { var m = /^PROGRESS ([\d.]+)/.exec(l); m && st("جارٍ تحديد المتحدّث في كل لقطة" + S.vtag + "… " + Math.round(100 * +m[1]) + "%", "run"); });
                var Rv = JSON.parse(fs.readFileSync(outP, "utf8")), off = people.length;
                Rv.cutfix && log("صحّحت مكان " + Rv.cutfix + " من القطعات على أول فريم من اللقطة الجديدة" + S.vtag, "ok");
                var np = typeof Rv.people === "number" ? Rv.people : (Rv.people || []).length;
                for (var pp = 0; pp < np; pp++) people.push({ img: path.join(thumbs, "p" + pp + ".jpg"), v: vi });
                Rv.ranges.forEach(function (rg) { rg.shots.forEach(function (sh) { sh.spk != null && (sh.spk += off); }); });
                Rv.ranges.forEach(function (rg, j) { j < sub.hooks.length ? R.ranges[sub.hooks[j].n] = rg : R.ranges[x.hooks.length + sub.ranges[j - sub.hooks.length].n] = rg; });
                R.fps || (R.fps = Rv.fps, R.w = Rv.w, R.h = Rv.h, R.view = Rv.view);
                R.engine = R.engine === "classic" ? "classic" : Rv.engine;
            }
            S.vtag = ""; S.video = TK.vids[0]; setStep(2, "done");
            x.hooks.forEach(function (h, i) { L.hooks[i] || (L.hooks[i] = { a: h.t, b: h.t1 || h.t + 8, scr: D.screens(h.lines).map(function (q) { return { rows: D.rows(q), s: null }; }), guess: true, v: h.v || 0 }); });
            x.ranges.forEach(function (r, i) { L.ranges[i] || (L.ranges[i] = { a: r.t0, b: r.t1, v: r.v || 0 }); });
            R.people = people.length;
            if ($("sdb-script").value !== txt0) throw new Error("تغيّر السكربت أثناء التحليل، اضغط «حلّل» مرة ثانية.");
            S.tpl = TK.tpl; S.tplId = TK.id; S.videos = TK.vids; S.video = TK.vids[0]; S.L = L; S.R = R; S.anTxt = txt0; S.anX = x; S.script = x;
            log(S.R.engine === "face" ? "التتبّع بالوجه (مثل شبكات)" : "التتبّع بالمحرك القديم (تعذّر تنزيل نموذج الوجه)", S.R.engine === "face" ? "ok" : "e");
            // مين هالشخص: من السكربت لو المقطع مكتوب لمين (اسم الضيف أو «الضيف الأول»، أو فيديو الضيف)
            var vote = people.map(function () { return {}; });
            // فيديو الضيف ممكن يبيّن فيه المذيع كمان: اسم الضيف لأكتر واحد بيحكي بالفيديو، والباقي «المذيع / تجاهل»
            var talkers = {};
            var tally = function (list, rs, off2) {
                list.forEach(function (it, i) {
                    var g = it.g != null ? it.g : (nv > 1 && x.videos[it.v] ? x.videos[it.v].g : null); if (g == null) return;
                    if (it.g == null) {
                        var tk = talkers[it.v] || (talkers[it.v] = { g: g, w: {} });
                        ((R.ranges[off2 + i] || {}).shots || []).forEach(function (sh) { if (sh.spk != null) tk.w[sh.spk] = (tk.w[sh.spk] || 0) + (sh.t1 - sh.t0) * ((sh.talk || 0) + .02); });
                        return;
                    }
                    ((R.ranges[off2 + i] || {}).shots || []).forEach(function (sh) { sh.spk != null && vote[sh.spk] && (vote[sh.spk][g] = (vote[sh.spk][g] || 0) + (sh.t1 - sh.t0)); });
                });
            };
            tally(x.hooks, R.ranges, 0); tally(x.ranges, R.ranges, x.hooks.length);
            Object.keys(talkers).forEach(function (vk) {
                var tk = talkers[vk], top = null; Object.keys(tk.w).forEach(function (q) { (top == null || tk.w[q] > tk.w[top]) && (top = q); });
                top != null && vote[top] && (vote[top][tk.g] = (vote[top][tk.g] || 0) + tk.w[top]);
            });
            var nP = people.length;
            // مين لمين: لكل ضيف أكتر شخص بيحكي بمقاطعه (وشخص تاني بس لو قريب منه، ممكن يكون نفس الضيف من زاوية تانية)،
            // واللي بيبيّن شوي (المذيع أو ضيف بيسمع) تجاهل. ضيف ما إله مقاطع محددة بالسكربت: أكتر ناس ظهروا، بترتيب ظهورهم
            var air = people.map(function () { return 0; }), asg = people.map(function () { return -1; });
            R.ranges.forEach(function (r) { (r && r.shots || []).forEach(function (sh) { sh.spk != null && air[sh.spk] != null && (air[sh.spk] += sh.t1 - sh.t0); }); });
            var topV = x.guests.map(function (g, gi) { return vote.reduce(function (m, v) { return Math.max(m, v[gi] || 0); }, 0); });
            vote.forEach(function (v, pi) { var bg = -1, bw = 0; Object.keys(v).forEach(function (g) { v[g] > bw && (bw = v[g], bg = +g); }); bg >= 0 && bg < x.guests.length && bw >= .35 * topV[bg] && (asg[pi] = bg); });
            var freeG = x.guests.map(function (g, gi) { return gi; }).filter(function (gi) { return asg.indexOf(gi) < 0; });
            nv > 1 || asg.map(function (g, pi) { return pi; }).filter(function (pi) { return asg[pi] < 0 && air[pi] > 0; }).sort(function (a, b) { return air[b] - air[a]; }).slice(0, freeG.length).sort(function (a, b) { return a - b; }).forEach(function (pi, i) { asg[pi] = freeG[i]; });
            // صور الناس واختيار الأسماء
            var box = $("sdb-ppl"), opts = x.guests.map(function (g, gi) { return '<option value="' + gi + '">' + h(g.name) + "</option>"; }).join("") + '<option value="-1">المذيع / تجاهل</option>';
            people.forEach(function (p, pi) {
                var d = document.createElement("div"); d.className = "sdb-p";
                // أزرار بدل القائمة المنسدلة (القائمة كانت تنقص من تحت اللوحة فيختفي «المذيع / تجاهل»)
                d.innerHTML = '<img alt="" src="' + fu(p.img) + '"><select data-p="' + pi + '" hidden>' + opts + "</select>" +
                    '<div class="sdb-pick">' + x.guests.map(function (g, gi) { return '<button type="button" data-v="' + gi + '">' + h(g.name) + "</button>"; }).join("") + '<button type="button" data-v="-1">المذيع / تجاهل</button></div>';
                box.appendChild(d);
                var sel = d.querySelector("select"), mark = function () {
                    d.classList.toggle("is-guest", +sel.value >= 0);
                    Array.prototype.forEach.call(d.querySelectorAll(".sdb-pick button"), function (b) { b.classList.toggle("on", b.getAttribute("data-v") === String(sel.value)); });
                };
                Array.prototype.forEach.call(d.querySelectorAll(".sdb-pick button"), function (b) { b.onclick = function () { sel.value = b.getAttribute("data-v"); mark(); }; });
                sel.value = String(asg[pi]);
                sel.addEventListener("change", mark); mark();
            });
            $("sdb-pplw").hidden = !nP;
            st("اكتمل التحليل. تأكّد من اسم كل شخص، ثم ابنِ السيكونس.", "ok"); setStep(3, "done"); $("sdb-build").disabled = false;
        } catch (e) { setStep(3, ""); st(String(e.message || e), "err"); log(String(e.message || e), "e"); e && e.noVideo && offerLocal(); }
        $("sdb-go").disabled = false;
    }
    // الموسيقى: قفلتها على آخر الهوكات بالضبط، ومستواها أوطى من أوطى ضيف بالهوك بـ١٤ ديسيبل (صوت الضيوف بيختلف من فيديو لفيديو)
    var MUS_UNDER = 14;
    async function loud(file, a, len) {
        var v = null, args = ["-hide_banner", "-nostats"].concat(a > 0 ? ["-ss", String(a)] : [], ["-t", String(len), "-i", file, "-vn", "-ac", "2", "-af", "ebur128", "-f", "null", "-"]);
        await run(FF, args, function (l) { var m = /^\s*I:\s*(-?[\d.]+) LUFS/.exec(l); m && (v = +m[1]); });
        return v != null && v > -60 ? v : null;
    }
    async function musicPlan(spec, file) {
        if (!file || !fs.existsSync(file)) return null;
        var H = spec.hookEnd, wav = path.join(os.tmpdir(), "sb_deb_mus_" + Date.now() + ".wav"), E = null, dur = 0;
        try {
            await run(FF, ["-v", "error", "-y", "-i", file, "-vn", "-ac", "1", "-ar", "8000", "-c:a", "pcm_s16le", wav]);
            var b = fs.readFileSync(wav), i = b.indexOf("data") + 8, n = (b.length - i) >> 1, x = new Float32Array(n);
            for (var k = 0; k < n; k++) x[k] = b.readInt16LE(i + k * 2) / 32768;
            dur = n / 8000; E = D.musicEnd(x, 8000, H + .1);
        } finally { try { fs.unlinkSync(wav); } catch (e) {} }
        var tail = 1.2, a = E != null ? E - H : null;
        var m = { a: a, len: H + tail, fin: .3, hold: E != null ? H + .2 : H - .9, end: E != null ? H + tail : H + .1, ending: E != null };
        var sp = [], hk = spec.fades.filter(function (f) { return f.at < H - .05; });
        for (var q = 0; q < hk.length; q++) { var P = spec.pieces.filter(function (p) { return Math.abs(p.at - hk[q].at) < .03; })[0]; var l = await loud(spec.videos[P && P.v || 0], hk[q].a, hk[q].b - hk[q].a); l != null && sp.push(l); }
        var ml = await loud(file, a != null ? a : 2, Math.min(H, Math.max(1, dur - 2)));
        if (sp.length && ml != null) { m.speech = Math.min.apply(null, sp); m.db = +Math.max(-36, Math.min(-6, m.speech - MUS_UNDER - ml)).toFixed(1); }
        return m;
    }
    var nBad = [];
    async function build() {
        try {
            nBad = [];
            if (!S.L || !S.tpl || !S.tpl.main || S.anTxt !== $("sdb-script").value) throw new Error("السكربت تغيّر بعد التحليل. اضغط «حلّل» مرة ثانية ثم ابنِ.");
            $("sdb-build").disabled = true; setStep(4, "run");
            var who = {}; Array.prototype.forEach.call(document.querySelectorAll("#sdb-ppl select"), function (s) { who[+s.getAttribute("data-p")] = +s.value; });
            var BIDS = ["main"];
            for (var i = 0; i < BIDS.length; i++) {
                var idn = BIDS[i];
                if (!S.tpl || !S.tpl[idn]) continue;
                st("جارٍ بناء سيكونس " + IDN[idn] + "…", "run");
                var spec = D.plan(S.script, S.L, S.R, who, { tpl: S.tpl[idn], tplId: S.tplId && S.tplId[idn], video: S.video, videos: S.videos, name: S.script.title + " - " + IDN[idn] });
                var mf = await getMogrts(function (m) { st(m, "run"); }), inf = mf.__info; delete mf.__info;
                spec.mogrts = mf; spec.blue = {};
                for (var bn of ["AJ - Name", "AJ - Question"]) spec.blue[bn] = inf[bn] ? await blueIdx(inf[bn]) : -1;
                try { st("جارٍ ضبط الموسيقى على صوت الضيوف…", "run"); spec.music = await musicPlan(spec, S.tplMus); } catch (eM) { log("ضبط الموسيقى: " + String(eM.message || eM).slice(0, 160), "e"); }
                st("جارٍ بناء سيكونس " + IDN[idn] + "…", "run");
                var r = await jsx("sbd_build", JSON.stringify(spec), 600000);
                if (!r.ok) throw new Error(r.error);
                log("«" + r.name + "»: " + r.placed + " مقطعًا، و" + r.mg + " قالب نص" + (r.mgLib ? " (" + r.mgLib + " من مكتبة الموقرتات)" : ""), "ok");
                r.fpsFix === "ok" && log("غيّرت فريمات السيكونس إلى " + (+spec.fps).toFixed(3) + " مثل الفيديو، لتأتي القطعات على الفريم الصحيح.", "ok");
                r.split === "in" ? log("تقسيم الشاشة جاهز على التايم لاين: المتحدّث في الأعلى والاستوديو في الأسفل. حرّكه أو قصّه أو مدّه كما تريد.", "ok") : r.split && log("لا توجد لقطة واسعة للاستوديو، فوُضع قالب تقسيم الشاشة في آخر السيكونس، اسحبه إلى مكانه.", "ok");
                (spec.noName || []).forEach(function (n) { r.log = (r.log || []).concat("لم يُضَف اسم «" + n + "»: اختر اسمه تحت صورته في خطوة التحليل، ثم ابنِ مرة ثانية"); });
                spec.names.forEach(function (n) { n.guess && (r.log = (r.log || []).concat("اسم «" + n.name + "» وُضع حسب السكربت لأن وجهه لم يُحدَّد، راجع مكانه")); });
                r.lab && log("لون المقاطع: الأزرق مُتتبَّع، والوردي بلا تتبّع (لقطة واسعة أو أكثر من شخص) ويحتاج إلى ضبط الكادر يدويًا. ولكل هوك لون خاص يجمع الفيديو والموقرتات.", "ok");
                spec.q || (r.log = (r.log || []).concat("المقطع أقصر من مدة السؤال، فلم يُضَف السؤال"));
                (r.log || []).forEach(function (l) { log(l, "e"); nBad.push(l); });
            }
            st("اكتمل البناء، راجع السيكونس في بريمير.", "ok"); setStep(4, "done"); window.SBTel && window.SBTel("deb"); window.SBNote && SBNote.done("بناء نقاش الساعة", nBad); $("sdb-now").disabled = false;
            S.script.ids.indexOf("now") >= 0 && log("السكربت لنسخة «الآن»: اضغط «حوّل إلى نسخة الآن» والسيكونس مفتوح.", "ok");
        } catch (e) { setStep(4, ""); st(String(e.message || e), "err"); log(String(e.message || e), "e"); window.SBNote && SBNote.fail("بناء نقاش الساعة", String(e.message || e), nBad, function () { $("sdb-build").click(); }); }
        $("sdb-build").disabled = !(S.L && S.anTxt === $("sdb-script").value);
    }
    // ============================================================ ثمبنيل النقاش
    // صورتين الضيفين مقابل بعض على قالب «ثمبنيل النقاش»: اللقطات من الفيديو، القلب لحاله لو التنين لنفس الجهة،
    // تكملة فوق الراس (Generative Fill أو تعبئة مموّهة)، والعنوان من السكربت.
    var TH = null, TW = 1080, THH = 1920, TB = 1500;   // TB: لوين بتوصل صورة الضيف (تحتها التدرّج الأزرق)
    var SIDE = [{ cx: 338, want: 1, x0: 0, x1: 592 }, { cx: 761, want: -1, x0: 527, x1: 1080 }];   // يسار، يمين (مقاسات قالب معتز)
    var THCSS = [
        ".sdt-ov{position:fixed;inset:0;z-index:99990;background:rgba(8,10,14,.86);overflow:auto;padding:12px}",
        ".sdt-box{max-width:760px;margin:0 auto;padding:14px;border-radius:18px;background:var(--card,#171b22);border:1px solid var(--line,#2f3542);color:var(--text,#f4f5f7)}",
        ".sdt-hd{display:flex;align-items:center;gap:8px;margin-bottom:10px}.sdt-hd h2{flex:1;margin:0;font-size:16px}",
        ".sdt-main{display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;justify-content:center}",
        ".sdt-pv{position:relative;flex:none;width:252px;height:448px;border-radius:12px;overflow:hidden;background:#0b0e14;direction:ltr}",
        ".sdt-pv.busy{opacity:.55}",
        ".sdt-half{position:absolute;inset:0;overflow:hidden;cursor:grab}.sdt-half img{position:absolute;max-width:none;user-select:none;-webkit-user-drag:none}",
        ".sdt-gap{position:absolute;left:0;right:0;top:0;display:flex;align-items:center;justify-content:center;background:repeating-linear-gradient(45deg,#141922 0 8px,#1a202b 8px 16px);color:#8c94a4;font-size:10.5px;text-align:center;direction:rtl}",
        ".sdt-l{width:252px}@media(min-width:640px){.sdt-l{position:sticky;top:56px}}",
        ".sdt-tpl{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.sdt-tpl.old{opacity:.45}",
        ".sdt-wt{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);padding:3px 12px;border-radius:999px;font-size:11px;white-space:nowrap;background:rgba(0,0,0,.65);color:#fff;pointer-events:none;direction:rtl}",
        ".sdt-l button{font:inherit;cursor:pointer}.sdt-l button:disabled{opacity:.4;cursor:default}",
        ".sdt-seg{display:grid;grid-template-columns:1fr 1fr;gap:3px;margin-top:10px;padding:3px;border-radius:12px;background:var(--card2,#232833);border:1px solid var(--line,#2f3542)}.sdt-seg button{height:30px;border:0;border-radius:9px;background:none;color:var(--muted,#8c94a4);font-size:12.5px;font-weight:700}.sdt-seg button.on{background:var(--accent,#2f6bff);color:#fff}",
        "#sdt-go{display:block;width:100%;height:36px;margin:8px 0 0;border-radius:12px}",
        ".sdt-ov .sdt-hd{position:sticky;top:-12px;z-index:5;margin:-14px -14px 10px;padding:12px 14px;border-radius:18px 18px 0 0;background:var(--card,#171b22);border-bottom:1px solid var(--line,#2f3542)}.sdt-hd #sdt-save{flex:none;height:36px;padding:0 16px;font-size:13px}",
        ".sdt-tools{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px}.sdt-tools button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;height:50px;padding:0 2px;border-radius:12px;background:var(--card2,#232833);border:1px solid var(--line,#2f3542);color:var(--text,#f4f5f7);font-size:11px;white-space:nowrap}.sdt-tools button:not(:disabled):hover{border-color:var(--accent2,#3a6cff)}.sdt-tools i{font-style:normal;font-size:17px;line-height:1;direction:ltr}.sdt-tools i.ps{font-size:11px;font-weight:700;line-height:15px;padding:0 4px;border:1px solid currentColor;border-radius:4px}#sdt-mansave{display:block;width:100%;height:38px;margin-top:8px;border-radius:12px;border-color:var(--ok,#3dd68c);color:var(--ok,#3dd68c)}#sdt-mansave[hidden],.sdt-ft[hidden]{display:none}",
        ".sdt-ft{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:26px;margin-top:8px;font-size:12px}.sdt-ft label{display:flex;align-items:center;gap:6px;cursor:pointer}.sdt-ft button{padding:0;border:0;background:none;color:var(--accent2,#6b93ff);font-size:12px;text-decoration:underline}.sdt-ft [hidden]{display:none}",
        ".sdt-fin{position:absolute;inset:0;width:100%;height:100%}",
        ".sdt-side{flex:1;min-width:270px}",
        ".sdt-g{padding:8px 10px;margin-bottom:8px;border-radius:14px;background:var(--card2,#232833);border:1px solid var(--line,#2f3542)}",
        ".sdt-g-h{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-bottom:8px}.sdt-g-h b{flex:1 1 100%;font-size:14px;font-weight:700;line-height:1.5;overflow-wrap:anywhere}.sdt-g-h b i{display:inline-block;margin-inline-end:7px;padding:0 9px;border-radius:999px;background:var(--line,#2f3542);font-style:normal;font-size:11px;line-height:20px;vertical-align:1px}.sdt-g-h .pill{flex:1}",
        ".sdt-row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}",
        ".sdt-fr{display:grid;grid-template-columns:repeat(3,1fr);gap:5px}.sdt-fr img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:8px;border:2px solid transparent;cursor:pointer;box-sizing:border-box}.sdt-fr img.on{border-color:var(--accent2,#3a6cff)}",
        ".sdt-ov .pill.on{background:var(--accent,#2f6bff);border-color:var(--accent,#2f6bff);color:#fff}",
        ".sdt-ov textarea{width:100%;box-sizing:border-box;font:inherit;font-size:14px;font-weight:700;text-align:center;resize:vertical}",
        ".sdt-msg{margin-top:8px;font-size:12.5px;line-height:1.7;min-height:21px;color:var(--muted,#8c94a4)}.sdt-msg.ok{color:var(--ok,#3dd68c)}.sdt-msg.err{color:var(--err,#ff6b6b)}",
        ".sdt-ov input[type=range]{flex:1;min-width:60px}",
        ".sdt-vd{margin-bottom:8px;padding:8px;border-radius:12px;border:1px solid var(--line,#2f3542)}.sdt-vd[hidden]{display:none}.sdt-vd img{display:block;width:100%;height:170px;object-fit:contain;border-radius:8px;background:#000}.sdt-vd-r input{direction:ltr}.sdt-g-h .pill{flex:1 1 auto;padding:0 8px;white-space:nowrap}.sdt-vd-r .pill{flex:none;width:34px;padding:0}.sdt-vd-r{display:flex;align-items:center;gap:6px;margin:8px 0;font-size:11.5px}.sdt-vd .vs{min-width:48px;text-align:center}"
    ].join("");
    function fu(p, v) { return "file://" + (IS_WIN ? "/" : "") + encodeURI(String(p).replace(/\\/g, "/")).replace(/#/g, "%23").replace(/\?/g, "%3F") + (v ? "?" + v : ""); }
    // لقطات كل ضيف من التحليل: مين بيحكي بكل لقطة (spk) ← الضيف اللي المستخدم أكّد اسمه
    function thShots(g) {
        if (!S.R || !S.script) return null;
        var who = {}, x = S.script, by = {};
        Array.prototype.forEach.call(document.querySelectorAll("#sdb-ppl select"), function (s) { who[+s.getAttribute("data-p")] = +s.value; });
        (S.R.ranges || []).forEach(function (r, i) {
            var v = (i < x.hooks.length ? x.hooks[i].v : (x.ranges[i - x.hooks.length] || {}).v) || 0;
            ((r && r.shots) || []).forEach(function (sh) { if (sh.spk != null && who[sh.spk] === g) (by[v] = by[v] || []).push([sh.t0, sh.t1, sh.x]); });
        });
        // الفيديو اللي فيه أكتر وقت لهالضيف
        var best = null, len = function (L) { return L.reduce(function (a, s) { return a + s[1] - s[0]; }, 0); };
        Object.keys(by).forEach(function (v) { if (!best || len(by[v]) > len(best.shots)) best = { video: S.videos[v] || S.video, shots: by[v] }; });
        return best;
    }
    function thAuto(side, s) {   // مكان وحجم الصورة: وجه الضيف بنفس مكان وحجم الوجه بالقالب
        var f = s.f, D0 = SIDE[side], k, ex, ey;
        if (!f.box) { k = Math.max(TB / f.h, (D0.x1 - D0.x0) / f.w); ex = f.w / 2; ey = 660 / k; }
        else { k = 357 / f.box[3]; ex = f.box[0] + f.box[2] / 2; ey = f.ey; }
        if (s.flip) ex = f.w - ex;
        s.k = k; s.l = D0.cx - ex * k; s.t = 660 - ey * k; thClamp(side, s);
    }
    function thClamp(side, s) {   // الصورة لازم تغطّي نصها بالعرض، والفراغ مسموح بس فوق
        var D0 = SIDE[side], f = s.f, kmin = (D0.x1 - D0.x0) / f.w; if (s.k < kmin) s.k = kmin;
        s.l = Math.min(D0.x0, Math.max(D0.x1 - f.w * s.k, s.l));
        s.t = Math.max(1250 - f.h * s.k, Math.min(700, s.t));
    }
    function thFace() {   // مين يسار ومين يمين، ومين بينقلب، حتى يكونوا مقابل بعض
        var a = TH.s[0], b = TH.s[1], d = function (s) { return s.f && s.f.yaw != null && Math.abs(s.f.yaw) > .04 ? (s.f.yaw > 0 ? 1 : -1) : 0; };
        if (!TH.swapped && a.f && b.f && d(a) < 0 && d(b) > 0) { TH.s = [b, a]; }   // كل واحد أصلاً لبرا: منبدّل الجهات بدل ما نقلب التنين
        TH.s.forEach(function (s, i) { if (s.f) { s.userFlip == null && (s.flip = d(s) !== 0 && d(s) !== SIDE[i].want); thAuto(i, s); } });
    }
    function thMsg(m, c) { var e = $("sdt-msg"); if (e) { e.textContent = m || ""; e.className = "sdt-msg" + (c ? " " + c : ""); } }
    function thLines() { return $("sdt-title").value.split(/\n/).map(function (l) { return l.replace(/\s+/g, " ").trim(); }).filter(Boolean); }
    function thDirty() { if (TH) { TH.fin = ""; thDraw(); thMark(); } }
    // ---- تراجع: كل تغيير (لقطة، قلب، حجم، سحب، عنوان، هوية، توليد) خطوة لحالها؛ السحب والكتابة المتواصلة خطوة وحدة
    function thSnap() {
        var t = $("sdt-title").value, s = TH.s.map(function (x) { var c = Object.assign({}, x); c.gen = x.gen && Object.assign({}, x.gen); return c; });
        return { t: t, now: TH.now, sw: TH.swapped, s: s, id: JSON.stringify([t, !!TH.now, s.map(function (x) { return [x.name, x.f && x.f.file, !!x.flip, x.k, x.l, x.t, x.gen && x.gen.pick, x.frames.length]; })]) };
    }
    function thMark(now) {
        var me = TH; if (!me) return; clearTimeout(me.mkT);
        var go = function () { if (TH !== me) return; var n = thSnap(); if (me.cur && me.cur.id !== n.id) { me.un.push(me.cur); me.un.length > 60 && me.un.shift(); } me.cur = n; thUndoUi(); };
        if (now) go(); else { me.mkT = setTimeout(go, 350); $("sdt-undo").disabled = !!me.busy; }
    }
    function thUndoUi() { var b = $("sdt-undo"); if (b && TH) b.disabled = !!TH.busy || !TH.un.length; }
    function thUndo() {
        if (!TH || TH.busy) return; thMark(true);
        var p = TH.un.pop(); if (!p) return;
        $("sdt-title").value = p.t; TH.now = p.now; TH.swapped = p.sw; TH.s = p.s; TH.fin = ""; TH.cur = null; thDraw(); thMark(true);
        thMsg("رجعت خطوة. اضغط «احفظ الثمبنيل» لحفظها.");
    }
    function thDraw() {
        if (!TH) return;
        var pv = $("sdt-pv"), q = 252 / TW; 
        [0, 1].forEach(function (i) {
            var s = TH.s[i], el = $("sdt-h" + i); el.innerHTML = "";
            if (!s.f) return;
            var g = s.gen && s.gen.key === thKey(i) ? s.gen.pick : "";
            if (g) { var z = new Image(); z.src = fu(g); z.style.cssText = "left:0;top:0;width:252px"; el.appendChild(z); return; }
            if (s.t > 2) {   // فوق الراس فاضي لحد ما الفوتوشوب يولّده (بلا بلور)
                var gp = document.createElement("div"), D0 = SIDE[i]; gp.className = "sdt-gap"; gp.style.height = s.t * q + "px";
                gp.innerHTML = '<span style="position:absolute;left:' + D0.x0 * q + "px;width:" + (D0.x1 - D0.x0) * q + 'px;top:50%;transform:translateY(-50%)">يُولَّد مع<br>المعاينة أو الحفظ</span>'; el.appendChild(gp);
            }
            var im = new Image(); im.src = fu(s.f.file); im.style.cssText = "left:" + s.l * q + "px;top:" + s.t * q + "px;width:" + s.f.w * s.k * q + "px;" + (s.flip ? "transform:scaleX(-1)" : ""); el.appendChild(im);
        });
        thOverlay();
        var fin = $("sdt-fin"); fin.hidden = !TH.fin; if (TH.fin) fin.src = fu(TH.fin, Date.now());
        $("sdt-id0").classList.toggle("on", !TH.now); $("sdt-id1").classList.toggle("on", !!TH.now);
        [0, 1].forEach(function (i) {
            var s = TH.s[i], c = $("sdt-c" + i);
            c.querySelector("b").innerHTML = "<i>" + (i ? "يمين" : "يسار") + "</i>" + h(s.name || "ضيف");
            if (c.__slot && c.__slot !== s.name) c.querySelector(".sdt-vd").hidden = true;   // تبدّلت الجهات: الشريط كان للضيف التاني
            c.__slot = s.name;
            c.querySelector(".fl").classList.toggle("on", !!s.flip);
            var z = c.querySelector("input.sz"); z.disabled = !s.f; if (s.f) z.value = Math.round(s.k / s.k0() * 100);
            var fr = c.querySelector(".sdt-fr"); fr.innerHTML = "";
            (s.frames || []).forEach(function (f) { var im = new Image(); im.src = fu(f.file); im.className = f === s.f ? "on" : ""; im.onclick = function () { if (TH.busy) return; s.f = f; s.userFlip = null; TH.swapped = true; thFace(); thDirty(); }; fr.appendChild(im); });
            var vr = c.querySelector(".vr"); vr.innerHTML = "";
            if (s.gen && s.gen.key === thKey(i) && s.gen.all.length > 1) {
                vr.appendChild(document.createTextNode("نتائج التوليد:"));
                s.gen.all.forEach(function (p, n) { var b = document.createElement("button"); b.type = "button"; b.className = "pill sm" + (p === s.gen.pick ? " on" : ""); b.textContent = String(n + 1); b.onclick = function () { if (TH.busy) return; s.gen.pick = p; thDirty(); }; vr.appendChild(b); });
            }
        });
    }
    // القالب الحقيقي فوق الصور بالمعاينة: الفوتوشوب بيطلّعه شفاف بنفس العنوان والهوية، فما في إشي مرسوم من عندنا
    function thOverlay() {
        var me = TH, L = thLines(), key = JSON.stringify([L, !!me.now]), im = $("sdt-tp"), wt = $("sdt-wt"), M = me.ov || (me.ov = {}), show = function (o) { im.hidden = !o; if (o) { im.classList.toggle("old", !M[key]); var u = fu(o); im.getAttribute("src") !== u && (im.src = u); } };
        clearTimeout(me.ovT);
        if (M[key]) { me.ovLast = M[key]; wt.hidden = true; return show(M[key]); }
        show(me.ovLast); wt.hidden = !L.length;
        if (!L.length || L.length > 3 || !window.SBThumb || me.ovBad === key) { wt.hidden = true; return; }
        me.ovT = setTimeout(async function go() {
            if (TH !== me) return;
            if (me.ovBusy || me.busy) { me.ovT = setTimeout(go, 400); return; }
            me.ovBusy = true;
            try {
                var tpl = await thTpl(); if (TH !== me) return;
                var tmp = path.join(me.dir, "ov_" + Date.now()), o = path.join(me.dir, "ov_" + Date.now() + ".png");
                fs.mkdirSync(tmp, { recursive: true });
                var r = await SBThumb.call({ board: "debate", template: tpl, overlay: o, lines: L, now: !!me.now }, tmp);
                if (!r.ok) throw new Error(r.error || "لم يرجع الفوتوشوب المعاينة");
                if (TH !== me) return;
                await thPy("dover", { base: o, out: o }); M[key] = o;
            } catch (e) { me.ovBad = key; TH === me && thMsg(String(e.message || e), "err"); }
            me.ovBusy = false; TH === me && thDraw();
        }, me.ovLast ? 900 : 50);
    }
    function thKey(i) { var s = TH.s[i]; return s.f ? JSON.stringify([s.f.file, !!s.flip, Math.round(s.l), Math.round(s.t), Math.round(s.k * 1e3)]) : ""; }
    function thSlot(name, g) { return { name: name, g: g, frames: [], f: null, flip: false, userFlip: null, k: 1, l: 0, t: 0, gen: null, k0: function () { return this.f && this.f.box ? 357 / this.f.box[3] : this.f ? Math.max(TB / this.f.h, .5) : 1; } }; }
    function thBusy(b) { TH && (TH.busy = b, $("sdt-pv").classList.toggle("busy", b), ["sdt-go", "sdt-save", "sdt-swap", "sdt-ps", "sdt-mansave"].forEach(function (i) { $(i).disabled = b; }), thUndoUi()); }
    async function thPy(cmd, cfg) {
        if (!fs.existsSync(PY)) throw new Error("أدوات التتبّع غير مثبّتة، افتح تبويب «شبكات» وثبّتها من هناك (مرة واحدة).");
        var c = path.join(TH.dir, cmd + "_" + Date.now() + ".json"); fs.writeFileSync(c, JSON.stringify(cfg));
        var o = await run(PY, [TRK, cmd, c]), j = o.trim().split(/\r?\n/).filter(function (l) { return l[0] === "{"; }).pop();
        if (!j) throw new Error("أداة التحليل لم تُرجع نتيجة، جرّب مرة ثانية.");
        return JSON.parse(j);
    }
    async function thLoad() {
        var me = TH, items = [], map = [];
        TH.s.forEach(function (s, i) { var q = s.g != null ? thShots(s.g) : null; if (q && q.video) { items.push({ video: q.video, shots: q.shots }); map.push(i); } });
        if (!items.length) { thMsg("لا يوجد تحليل للفيديو بعد. حلّل الفيديو أولًا، أو اختر صورة لكل ضيف من جهازك."); return; }
        thBusy(true); thMsg("أختار أوضح اللقطات لكل ضيف…");
        try {
            var o = path.join(TH.dir, "frames.json"); await thPy("dthumb", { items: items, dir: TH.dir, n: 6, out: o });
            if (TH !== me) return;
            var r = JSON.parse(fs.readFileSync(o, "utf8")).items, no = [];
            r.forEach(function (it, k) { var s = TH.s[map[k]]; s.frames = it.frames; s.f = it.frames[0] || null; s.f || no.push(s.name); });
            thFace(); thDraw(); TH.un = []; TH.cur = null; thMark(true);
            thMsg(no.length ? "لم أجد وجهًا واضحًا لـ: " + no.join("، ") + ". اختر له صورة من جهازك." : "اسحب الصورة لتحريكها، واختر لقطة أخرى إن أردت.", no.length ? "err" : "");
        } catch (e) { TH === me && thMsg(String(e.message || e), "err"); }
        TH === me && thBusy(false);
    }
    // «لقطة من الفيديو»: شريط على مدة الفيديو، واللقطة المختارة بتصير صورة الضيف (نفس طريق «صورة من جهازك»)
    function thVid(i, c) {
        var me = TH, V = { file: "", dur: 0, fps: 25, run: false, next: null, slot: null }, q = function (x) { return c.querySelector(x); }, box = q(".sdt-vd"), vt = q(".vt");
        var tx = function (t) { return Math.floor(t / 60) + ":" + ("0" + (t % 60).toFixed(1)).slice(-4); };
        var cut = async function (t, out, vf) {
            for (var n = 0, T = [t, Math.max(0, t - .1), Math.max(0, t - .5)]; n < T.length && !fs.existsSync(out); n++)
                await run(FF, ["-v", "error", "-y", "-ss", T[n].toFixed(3), "-i", V.file, "-frames:v", "1", "-vf", vf, "-q:v", "2", "-update", "1", out]);
            if (!fs.existsSync(out)) throw new Error("تعذّر استخراج اللقطة");
        };
        var show = async function (t) {
            q(".vs").textContent = tx(t);
            if (V.run) { V.next = t; return; }
            V.run = true; var fl = path.join(me.dir, "pv" + i + "_" + Date.now() + ".jpg"), of = V.file;
            try { await cut(t, fl, "scale=trunc(iw*sar/2+0.5)*2:ih,setsar=1,scale=-2:340"); if (of === V.file) q(".sdt-vd img").src = "data:image/jpeg;base64," + fs.readFileSync(fl).toString("base64"); }
            catch (e) { TH === me && thMsg(String(e.message || e), "err"); }
            try { fs.unlinkSync(fl); } catch (e) {}
            V.run = false; var nx = V.next; V.next = null; if (nx != null && TH === me) show(nx);
        };
        var go = function (t) { vt.value = Math.min(+vt.max, Math.max(0, t)); show(+vt.value); };
        var load = async function (file, at) {
            var o = await run(FF, ["-hide_banner", "-i", file]).catch(function (e) { return String(e.full || e.message || ""); });
            if (TH !== me) return;
            var d = /Duration:\s*(\d+):(\d+):([\d.]+)/.exec(o), f = /([\d.]+) fps/.exec(o);
            if (!d) { thMsg("تعذّرت قراءة الفيديو: " + path.basename(file), "err"); return; }
            V.file = file; V.dur = 3600 * d[1] + 60 * d[2] + +d[3]; V.fps = f && +f[1] || 25;
            vt.max = Math.max(0, V.dur - 1 / V.fps).toFixed(3); vt.step = (1 / V.fps).toFixed(5); box.hidden = false; go(at || 0);
        };
        var shots = function () { var s = TH.s[i], g = s.g != null ? thShots(s.g) : null; return g && g.video === V.file ? g.shots : []; };
        var pick = function () { var r = window.cep.fs.showOpenDialog(false, false, "اختر الفيديو", "", ["mp4", "mov", "mxf", "m4v", "mkv"]); if (r && r.data && r.data.length) load(fsPath(r.data[0]), 0); };
        q(".vd").onclick = function () {
            if (TH.busy) return; if (!box.hidden && V.slot === TH.s[i]) { box.hidden = true; return; }
            var s = TH.s[i], g = s.g != null ? thShots(s.g) : null, v = g && g.video || S.video || (S.videos || [])[0]; V.slot = s;
            if (v && fs.existsSync(v)) load(v, s.f && s.f.t != null ? s.f.t : g && g.shots[0] ? (g.shots[0][0] + g.shots[0][1]) / 2 : 0); else pick();
        };
        vt.oninput = function () { show(+vt.value); };
        q(".vp").onclick = function () { go(+vt.value - 1 / V.fps); }; q(".vn").onclick = function () { go(+vt.value + 1 / V.fps); };
        q(".vf").onclick = pick;
        q(".vj").onclick = function () {   // نص اللقطة الجاية اللي بيحكي فيها هالضيف
            var L = shots().map(function (x) { return (x[0] + x[1]) / 2; }).sort(function (a, b) { return a - b; }), t = +vt.value;
            if (!L.length) { thMsg("لم تُحدَّد مواضع هذا الضيف في هذا الفيديو. حرّك الشريط إلى اللقطة المطلوبة."); return; }
            go(L.filter(function (x) { return x > t + .05; })[0] || L[0]);
        };
        q(".vg").onclick = async function () {
            if (TH.busy || !V.file) return; var t = +vt.value, fl = path.join(me.dir, "shot" + i + "_" + Date.now() + ".png"); thBusy(true); thMsg("جارٍ وضع اللقطة…");
            try { await cut(t, fl, "scale=trunc(iw*sar/2+0.5)*2:ih,setsar=1"); }
            catch (e) { if (TH === me) { thMsg(String(e.message || e), "err"); thBusy(false); } return; }
            TH === me && thImage(i, fl, t);
        };
    }
    async function thImage(i, file, t) {
        if (!file) { var r = window.cep.fs.showOpenDialog(false, false, "اختر صورة الضيف", "", ["jpg", "jpeg", "png"]); if (!r || !r.data || !r.data.length) return; file = fsPath(r.data[0]); }
        var me = TH, s = TH.s[i]; thBusy(true);
        try {
            var o = path.join(TH.dir, "img.json"); await thPy("dthumb", { items: [{ image: file, tag: i + "_" + Date.now() }], dir: TH.dir, out: o });
            if (TH !== me) return;
            var f = JSON.parse(fs.readFileSync(o, "utf8")).items[0].frames[0]; if (!f) throw new Error("تعذّرت قراءة هذه الصورة. اختر صورة أخرى."); if (t != null) f.t = t; s.frames = [f].concat(s.frames).slice(0, 9); s.f = f; s.userFlip = null; TH.swapped = true; thFace(); thDirty(); thMsg("");
        } catch (e) { TH === me && thMsg(String(e.message || e), "err"); }
        TH === me && thBusy(false);
    }
    // القالب: من ملف القوالب اللي بينزل من سيرفر الأجهزة (زي الخام)، وإلا اللي المستخدم اختاره من جهازه
    function thTplNow() {
        var t = window.SBThumb && SBThumb.debTpl() || ""; if (t && fs.existsSync(t)) return t;
        try { t = localStorage.getItem("sb.debthumbtpl") || ""; } catch (e) {}
        return t && fs.existsSync(t) ? t : "";
    }
    async function thTpl() {
        var t = thTplNow(), me = TH, why = ""; if (t) return t;
        try { await window.SBTpl.pack(function (m) { TH === me && thMsg(m); }); t = thTplNow(); } catch (e) { why = String(e.message || e) + " "; }
        if (t) { TH === me && (thMsg(""), $("sdt-tplw").hidden = true); return t; }
        TH === me && ($("sdt-tplw").hidden = false);
        throw new Error(why || "قالب ثمبنيل النقاش غير موجود في ملف القوالب بعد.");
    }
    function thTplPick() {
        var r = window.cep.fs.showOpenDialog(false, false, "اختر قالب «ثمبنيل النقاش» (PSD)", "", ["psd", "psb"]);
        if (!r || !r.data || !r.data.length || !TH) return;
        try { localStorage.setItem("sb.debthumbtpl", fsPath(r.data[0])); } catch (e) {}
        $("sdt-tplw").hidden = true; TH.ov = {}; TH.ovLast = TH.ovBad = ""; thMsg(""); thDraw();
    }
    // نسخة أحدث على السيرفر؟ بتنزل بالخلفية والمعاينة بتتجدد لحالها
    function thTplFresh() {
        var me = TH, was = thTplNow(); if (!was || !window.SBTpl) return;
        window.SBTpl.pack(function () {}).then(function () { if (TH === me && thTplNow() !== was) { me.ov = {}; me.ovBad = ""; thDraw(); } }).catch(function () {});
    }
    // الحفظ: المعاينة الجاهزة بتنتسخ لمجلد المادة. تغيّر إشي أو ما في معاينة؟ منجهّزها أولًا
    async function thSave() {
        if (!TH || TH.busy) return; var me = TH, want = $("sdt-psd").checked;
        if (!me.fin || !me.out || me.fin !== me.out.tmp || want && !me.out.psd) { if (!await thMake(false, true) || TH !== me) return; }
        try {
            var o = me.out, pd = o.jpg.replace(/\.jpg$/, ".psd"); fs.mkdirSync(path.dirname(o.jpg), { recursive: true });
            fs.copyFileSync(o.tmp, o.jpg); want && o.psd && fs.existsSync(o.psd) && fs.copyFileSync(o.psd, pd);
            me.jpg = o.jpg; $("sdt-open").hidden = false;
            thMsg("✓ حُفظ" + (want && o.psd ? " ومعه PSD" : "") + " في: " + path.basename(path.dirname(path.dirname(o.jpg))) + " / " + path.basename(path.dirname(o.jpg)), "ok");
            log("الثمبنيل: " + o.jpg, "ok"); window.SBNote && SBNote.play && SBNote.play("ok");
        } catch (e) { thMsg("تعذّر الحفظ: " + String(e.message || e), "err"); }
    }
    async function thMake(manual, quiet) {
        if (TH.busy) return;
        if (!window.SBThumb) return thMsg("أداة الثمبنيل غير جاهزة، أعد فتح اللوحة.", "err");
        if (!TH.s[0].f || !TH.s[1].f) return thMsg("اختر صورة لكل ضيف أولًا.", "err");
        var lines = thLines(); if (!lines.length) return thMsg("اكتب العنوان أولًا.", "err");
        if (lines.length > 3) return thMsg("القالب يتسع لثلاثة أسطر فقط.", "err");
        var me = TH, tmp = path.join(TH.dir, "ps_" + Date.now()); thBusy(true); TH.fin = ""; thDraw();
        try {
            var tpl = await thTpl(); if (TH !== me) return;
            thMsg("جارٍ تجهيز الصورتين…");
            var P = await thPy("dprep", { items: TH.s.map(function (s, i) { return { file: s.f.file, flip: !!s.flip, rect: { l: s.l, t: s.t, w: s.f.w * s.k, h: s.f.h * s.k }, W: TW, H: TB, src: path.join(me.dir, "src" + i + "_" + Date.now() + ".jpg"), full: path.join(me.dir, "full" + i + "_" + Date.now() + ".jpg") }; }) });
            var duo = [];
            for (var i = 0; i < 2; i++) {
                var s = me.s[i], key = thKey(i), out = P.items[i].full, has = s.gen && s.gen.key === key;
                if (has) out = s.gen.pick;
                else if (s.t > 2) {
                    var ex = path.join(me.dir, "gen" + i + "_" + Date.now() + ".jpg"), nm = s.name;
                    var r = await SBThumb.call({ frame: P.items[i].src, expand: { aw: TW, ah: TB, rect: { l: s.l, t: s.t, w: s.f.w * s.k, h: P.items[i].h }, out: ex, noFallback: true } }, tmp + "_g" + i, function (m) { TH === me && thMsg(nm + ": " + m); });
                    if (TH !== me) return;
                    if (r.ok && fs.existsSync(ex)) { s.gen = { key: key, pick: ex, all: [] }; (r.variants || []).forEach(function (v, n) { try { var d = ex.replace(/\.jpg$/, "_v" + (n + 1) + ".jpg"); path.resolve(v) !== path.resolve(d) && fs.copyFileSync(v, d); s.gen.all.push(d); } catch (e) {} }); s.gen.all.length && (s.gen.pick = s.gen.all[0]); out = s.gen.pick; }
                    else throw new Error("لم ينجح التوليد لصورة " + nm + ": " + String(r.error || "لا نتيجة").slice(0, 160) + " — جرّب مرة ثانية.");
                }
                else s.gen = { key: key, pick: out, all: [] };
                duo.push({ file: out, l: 0, t: 0, w: TW });
            }
            var base = (S.script && S.script.title || lines.join(" ")).replace(/[\\\/:*?"<>|\n\r\t]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);
            var pj = await jsx("sbd_projDir"), home = pj.ok ? (await matDirs(S.script && S.script.title || base, pj.dir)).exp : path.join(os.homedir(), "Desktop");
            var jpg = path.join(home, base + " - ثمبنيل" + (me.now ? " الآن" : "") + ".jpg"), wantPsd = $("sdt-psd").checked, tj = path.join(me.dir, "final_" + Date.now() + ".jpg");
            // المعاينة بتنكتب بمكان مؤقت، وبمكانها الحقيقي بس لما يضغط «احفظ»
            var q = { board: "debate", template: tpl, duo: duo, lines: lines, now: !!me.now, outJpg: manual ? jpg : tj }; wantPsd && !manual && (q.outPsd = tj.replace(/\.jpg$/, ".psd"));
            if (manual) { var hm = new Date(); q.manual = true; q.docName = base + " - تعديل " + hm.getHours() + "." + ("0" + hm.getMinutes()).slice(-2) + "." + ("0" + hm.getSeconds()).slice(-2); }
            var b = await SBThumb.call(q, tmp, function (m) { TH === me && thMsg(m); });
            if (!b.ok) throw new Error(b.error || "لم يكتمل الثمبنيل");
            if (manual) S.thMan = { doc: b.doc, jpg: jpg };
            if (TH !== me) return;
            if (manual) { thDraw(); thMark(true); thManUi(); thMsg("مفتوح في الفوتوشوب. عدّله ثم عد إلى هنا واضغط «احفظ تعديل الفوتوشوب».", "ok"); return thBusy(false); }
            me.fin = tj; me.out = { tmp: tj, psd: b.psdError ? "" : q.outPsd || "", jpg: jpg }; thDraw(); thMark(true);
            thMsg("هذه هي المعاينة النهائية. اضغط «💾 احفظ الثمبنيل» لحفظها." + (b.psdError ? " تنبيه: ملف الفوتوشوب (PSD) لم يُحفظ: " + b.psdError : ""), b.psdError ? "err" : "ok"); if (quiet) return thBusy(false), true;
            window.SBNote && SBNote.play && SBNote.play("ok");
        } catch (e) { if (TH === me) { thMsg(String(e.message || e), "err"); window.SBNote && SBNote.play && SBNote.play("fail"); } }
        TH === me && thBusy(false);
    }
    function thManUi() { var b = $("sdt-mansave"); if (b) b.hidden = !S.thMan; }
    async function thManSave() {
        if (!TH || TH.busy || !S.thMan) return;
        var me = TH, M = S.thMan, tmp = path.join(me.dir, "man_" + Date.now()); thBusy(true);
        try {
            fs.mkdirSync(tmp, { recursive: true });
            var r = await SBThumb.call({ board: "debate", exportOpen: M.doc, outJpg: M.jpg }, tmp, function (m) { TH === me && thMsg(m); });
            if (!r.ok) throw new Error(r.error || "لم يُحفظ التعديل");
            if (TH !== me) return;
            me.fin = me.jpg = M.jpg; thDraw(); $("sdt-open").hidden = false; thMsg("✓ حُفظ تعديلك: " + path.basename(M.jpg), "ok");
        } catch (e) { TH === me && thMsg(String(e.message || e), "err"); }
        TH === me && thBusy(false);
    }
    function thClose() { var o = $("sdt-ov"); o && o.remove(); TH = null; }
    function thOpen() {
        thClose();
        var x = S.script || {}, G = x.guests || [], dir = path.join(os.tmpdir(), "sb_dthumb_" + Date.now()); fs.mkdirSync(dir, { recursive: true });
        TH = { dir: dir, now: !!(x.ids && x.ids.length === 1 && x.ids[0] === "now"), s: [thSlot(G[1] && G[1].name || "الضيف الثاني", G[1] ? 1 : null), thSlot(G[0] && G[0].name || "الضيف الأول", G[0] ? 0 : null)], fin: "", busy: false, un: [], cur: null };
        if (!$("sdt-css")) { var c = document.createElement("style"); c.id = "sdt-css"; c.textContent = THCSS; document.head.appendChild(c); }
        var card = function (i) {
            return '<div class="sdt-g" id="sdt-c' + i + '"><div class="sdt-g-h"><b></b><button type="button" class="pill sm fl">اقلب</button><button type="button" class="pill sm vd">لقطة من الفيديو</button><button type="button" class="pill sm im">صورة من جهازك</button></div>' +
                '<div class="sdt-vd" hidden><img alt=""><div class="sdt-vd-r" dir="ltr"><button type="button" class="pill sm vp" title="الفريم السابق" aria-label="الفريم السابق">‹</button><input type="range" class="vt" min="0" max="1" step="0.04" value="0" aria-label="موضع اللقطة"><button type="button" class="pill sm vn" title="الفريم التالي" aria-label="الفريم التالي">›</button><span class="vs">0:00.0</span></div>' +
                '<div class="sdt-row"><button type="button" class="pill sm primary vg">استخدم هذه اللقطة</button><button type="button" class="pill sm vj" title="ينتقل إلى موضع آخر يتحدّث فيه هذا الضيف">موضع آخر لهذا الضيف</button><button type="button" class="pill sm vf">فيديو آخر</button></div></div>' +
                '<div class="sdt-fr"></div><div class="sdt-row" style="margin-top:6px;font-size:11.5px"><span>الحجم</span><input type="range" class="sz" min="60" max="200" value="100"></div><div class="sdt-row vr" style="margin-top:4px;font-size:11.5px"></div></div>';
        };
        var o = document.createElement("div"); o.id = "sdt-ov"; o.className = "sdt-ov"; o.dir = "rtl";
        o.innerHTML = '<div class="sdt-box"><div class="sdt-hd"><h2>ثمبنيل النقاش</h2><button type="button" class="pill primary" id="sdt-save">💾 احفظ الثمبنيل</button><button type="button" class="pill sm" id="sdt-x">إغلاق</button></div><div class="sdt-main">' +
            '<div class="sdt-l"><div class="sdt-pv" id="sdt-pv"><div class="sdt-half" id="sdt-h1" style="clip-path:polygon(54.4% 0,100% 0,100% 100%,46.8% 100%)"></div><div class="sdt-half" id="sdt-h0" style="clip-path:polygon(0 0,54.4% 0,46.8% 100%,0 100%)"></div>' +
            '<img class="sdt-tpl" id="sdt-tp" hidden><div class="sdt-wt" id="sdt-wt" hidden>جارٍ تجهيز القالب…</div><img class="sdt-fin" id="sdt-fin" hidden></div>' +
            '<div class="sdt-seg"><button type="button" id="sdt-id0">الرئيسية</button><button type="button" id="sdt-id1">الآن</button></div>' +
            '<button type="button" class="pill" id="sdt-go">👁️ معاينة نهائية</button>' +
            '<div class="sdt-tools"><button type="button" id="sdt-undo" title="التراجع عن آخر خطوة" disabled><i>↶</i>تراجع</button><button type="button" id="sdt-swap" title="بدّل الضيفين بين اليمين واليسار"><i>⇄</i>بدّل الجهتين</button><button type="button" id="sdt-ps" title="يفتح الثمبنيل بطبقاته في الفوتوشوب لتعدّله بيدك"><i class="ps">Ps</i>عدّل بالفوتوشوب</button></div>' +
            '<button type="button" class="pill" id="sdt-mansave" hidden>احفظ تعديل الفوتوشوب</button>' +
            '<div class="sdt-ft"><label><input type="checkbox" id="sdt-psd"> احفظ PSD أيضًا</label><button type="button" id="sdt-open" hidden>افتح المجلد</button></div>' +
            '<div class="sdt-msg" id="sdt-msg"></div><div class="sdt-ft" id="sdt-tplw" hidden><button type="button" id="sdt-tpl">اختر القالب من جهازي</button></div></div>' +
            '<div class="sdt-side"><textarea id="sdt-title" rows="3" placeholder="العنوان (سطران أو ثلاثة)"></textarea><div style="height:8px"></div>' + card(1) + card(0) +
            '</div></div></div>';
        document.body.appendChild(o);
        var T = x.title || ""; $("sdt-title").value = T ? (window.SBThumb ? SBThumb.split(T) : [T]).join("\n") : "";
        $("sdt-x").onclick = thClose; $("sdt-title").oninput = thDirty;
        $("sdt-swap").onclick = function () { if (TH.busy) return; TH.s.reverse(); TH.swapped = true; TH.s.forEach(function (s) { s.userFlip = null; }); thFace(); thDirty(); };
        $("sdt-id0").onclick = function () { if (!TH.busy) { TH.now = false; thDirty(); } }; $("sdt-id1").onclick = function () { if (!TH.busy) { TH.now = true; thDirty(); } };
        $("sdt-go").onclick = function () { thMake(); }; $("sdt-save").onclick = thSave; $("sdt-undo").onclick = thUndo;
        $("sdt-tpl").onclick = thTplPick; $("sdt-ps").onclick = function () { thMake(true); }; $("sdt-mansave").onclick = thManSave; thManUi();
        $("sdt-open").onclick = function () { if (TH && TH.jpg) (IS_WIN ? cp.spawn("explorer", ["/select,", TH.jpg]) : cp.spawn("open", ["-R", TH.jpg])).on("error", function () { thMsg("تعذّر فتح المجلد. الملف هنا: " + TH.jpg, "err"); }); };
        [0, 1].forEach(function (i) {
            var c = $("sdt-c" + i);
            c.querySelector(".fl").onclick = function () { var s = TH.s[i]; if (!s.f || TH.busy) return; s.l = (SIDE[i].x0 + SIDE[i].x1) - (s.l + s.f.w * s.k); s.flip = !s.flip; s.userFlip = 1; thAuto(i, s); thDirty(); };
            c.querySelector(".im").onclick = function () { TH.busy || thImage(i); };
            thVid(i, c);
            c.querySelector("input.sz").oninput = function () {   // التكبير حوالين مركز الوجه بالقالب
                var s = TH.s[i]; if (!s.f || TH.busy) return; var k = s.k0() * this.value / 100, r = k / s.k, cx = SIDE[i].cx, cy = 660; s.l = cx - (cx - s.l) * r; s.t = cy - (cy - s.t) * r; s.k = k; thClamp(i, s); thDirty();
            };
            var el = $("sdt-h" + i);
            el.onmousedown = function (e) {
                var s = TH.s[i]; if (!s.f || TH.busy) return; e.preventDefault();
                var x0 = e.clientX, y0 = e.clientY, l = s.l, t = s.t, q = TW / 252;
                var mv = function (v) { if (!TH) return; s.l = l + (v.clientX - x0) * q; s.t = t + (v.clientY - y0) * q; thClamp(i, s); thDirty(); }, up = function () { document.removeEventListener("mousemove", mv); document.removeEventListener("mouseup", up); };
                document.addEventListener("mousemove", mv); document.addEventListener("mouseup", up);
            };
        });
        $("sdt-fin").onclick = function () { TH.fin = ""; thDraw(); };
        thDraw(); thMark(true); thLoad(); thTplFresh();
    }
    function mount() {
        var modes = $("modes"); if (!modes) return false;
        var sty = document.createElement("style"); sty.textContent = CSS; document.head.appendChild(sty);
        var btn = document.createElement("button"); btn.type = "button"; btn.setAttribute("data-mode", "deb"); btn.className = "sdb-tab";
        btn.innerHTML = icon("mic", 15) + "<span>نقاش الساعة</span>"; modes.appendChild(btn);
        var ref = $("view-net") || $("view-quote") || $("view-raw");
        var view = document.createElement("section"); view.id = "view-deb"; view.hidden = true; view.innerHTML = HTML;
        ref && ref.parentNode ? ref.parentNode.insertBefore(view, ref.nextSibling) : document.body.appendChild(view);
        btn.addEventListener("click", function () {
            Array.prototype.forEach.call(document.querySelectorAll('[id^="view-"]'), function (v) { v.parentNode === view.parentNode && (v.hidden = v !== view); });
            Array.prototype.forEach.call(modes.querySelectorAll("button"), function (b) { b.classList.toggle("on", b === btn); });
        });
        Array.prototype.forEach.call(modes.querySelectorAll("button"), function (b) { b !== btn && b.addEventListener("click", function () { view.hidden = true; btn.classList.remove("on"); }); });
        $("sdb-script").addEventListener("input", function () { if (S.busy) { S.late = 1; return; } summary(); vidReady(); });
        $("sdb-file").addEventListener("click", function () {
            // فيديو واحد، أو فيديو لكل ضيف بنفس ترتيب السكربت (الضيف الأول أولاً)
            pickLocal();
        });
        $("sdb-url").addEventListener("input", function () { S.localFiles = null; vidReady(); });
        // شغل واحد بالمرة: التحليل والبناء و«الآن» بيستعملوا نفس البيانات ونفس السيكونس
        var one = function (fn) {
            return async function () {
                if (S.busy) return;
                S.busy = 1; var B = ["sdb-go", "sdb-build", "sdb-now"].map($); B.forEach(function (b) { b.disabled = true; });
                try { await fn(); } finally {
                    S.busy = 0; $("sdb-go").disabled = $("sdb-now").disabled = false; $("sdb-build").disabled = !(S.L && S.tpl && S.anTxt === $("sdb-script").value);
                    if (S.late) { S.late = 0; summary(); vidReady(); }
                }
            };
        };
        $("sdb-go").addEventListener("click", one(analyze));
        $("sdb-build").addEventListener("click", one(build));
        $("sdb-now").addEventListener("click", one(toNow));
        $("sdb-thumb").addEventListener("click", thOpen);
        return true;
    }
    var n = 0; (function tryMount() { if (!mount() && n++ < 40) setTimeout(tryMount, 500); })();
})();
