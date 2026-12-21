// قارئ سكربت الفيديوغراف والقصة القصيرة (التاب الجديد).
// السكربت بالأصل جدول: [رقم] | النص | الخامة البصرية | ملاحظات. منقرا الجدول نفسه (ملف وورد، Google Doc، أو لصق من المستند)
// خانة خانة، ومناخد الروابط الحقيقية من المستند (النص المعروض للرابط كتير مرات مقطوع)، والألوان كإشارة للمصدر والضيف.
// اللصق كنص عادي حل أخير: منحاول نرجّع منه صفوف.
// الخرج: { title, caption, thumb, items:[…], mats:[…], extra:[…], warn:[…] }
(function (g) {
    "use strict";

    // ---------- أدوات صغيرة ----------
    var ZW = /[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF\u00AD]/g;
    function clean(s) { return String(s == null ? "" : s).replace(ZW, "").replace(/\u00A0/g, " ").replace(/\s+/g, " ").trim(); }
    function digits(s) { return String(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); }).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); }); }
    function arNorm(s) { return clean(s).replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه"); }
    function words(s) { return clean(s).split(/\s+/).filter(Boolean).length; }
    var URL_RE = /https?:\/\/[^\s<>"'«»]+/gi;
    function decodeGoogle(u) {
        u = String(u || "").replace(/&amp;/g, "&");
        var m = /^https?:\/\/(?:www\.)?google\.[^/]+\/url\?(?:.*&)?q=([^&]+)/i.exec(u);
        if (m) try { u = decodeURIComponent(m[1]); } catch (e) { u = m[1]; }
        return u.trim();
    }

    // ---------- التايم كود ----------
    // 01:10 · 1:08 · 00:01 - 00:13 · 0.05 (دقيقة.ثانية) · 2.51 · 0 · 00:00:12:05 (فريمات) · 30ث
    function tcOne(s) {
        s = digits(clean(s)).replace(/\s+/g, "");
        var m;
        if (/^\d{1,2}$/.test(s)) return { s: +s, guess: s !== "0" };
        if ((m = /^(\d{1,2}):(\d{2}):(\d{2})[:;](\d{2})$/.exec(s))) return { s: +m[1] * 3600 + +m[2] * 60 + +m[3] + +m[4] / 25 };
        if ((m = /^(\d{1,2}):(\d{2}):(\d{2})$/.exec(s))) return { s: +m[1] * 3600 + +m[2] * 60 + +m[3] };
        if ((m = /^(\d{1,3})[:：](\d{1,2})$/.exec(s))) return { s: +m[1] * 60 + +m[2], guess: m[2].length === 1 };
        if ((m = /^(\d{1,2})[.,](\d{2})$/.exec(s))) return { s: +m[1] * 60 + +m[2] };
        // «0.020» = غالباً 0.20 بزيادة صفر
        if ((m = /^(\d{1,2})[.,]0(\d{2})$/.exec(s))) return { s: +m[1] * 60 + +m[2], guess: !0 };
        if ((m = /^(\d{1,3})(?:ث|ثانية|ثواني|s|sec)$/.exec(s))) return { s: +m[1] };
        return null;
    }
    // سطر كامل: تايم كود واحد أو مدى «أ - ب» أو «من أ إلى ب»
    function tcLine(s) {
        var t = digits(clean(s)).replace(/^(?:من|التوقيت|توقيت|الوقت|tc)\s*[:：]?\s*/i, "");
        if (!t) return null;
        var parts = t.split(/\s*(?:[-–—~]|إلى|الى|حتى|to)\s*/i).filter(Boolean);
        if (parts.length === 2) {
            var a = tcOne(parts[0]), b = tcOne(parts[1]);
            if (a && b && b.s > a.s) return { list: [a.s], end: b.s, raw: s, guess: !!(a.guess || b.guess) };
        }
        if (parts.length === 1) { var o = tcOne(parts[0]); if (o) return { list: [o.s], raw: s, guess: !!o.guess }; }
        return null;
    }
    function fmtTc(x) { if (x == null) return ""; x = Math.round(x); return Math.floor(x / 60) + ":" + ("0" + (x % 60)).slice(-2); }

    // ---------- أنواع الأسطر ----------
    var TRANS_RE = /^[\[(]?\s*(?:فاصل|فواصل|ترا?نز[يى]?ش[نن]|ترانسيشن|ترانزيشن|ترنزيشن|ترنزشن|ترانزشن|transition|ستينغر|stinger|بامبر|bumper|sfx)\s*[\])]?\s*[:：.]?$/i;
    var INS_RE = /^[\[(*\s]*(?:(?:ان|إن|أن|اين|إين)س[يىئ]?رت|insert|sot|sound\s*bite|سوند\s*بايت|سوندبايت|ساوند(?:\s*بايت)?|مقابلة|مداخلة|تصريح|بايت|كلام\s*الضيف|صوت\s*الضيف)\s*\d*\s*[\])*]?\s*(?:[:：\-–—]\s*(.*))?$/i;
    var GNAME_RE = /^(?:اسم\s*الضيف|الضيف|الاسم|اسم|المتحدث)\s*[:：]\s*(.+)$/;
    var GTITLE_RE = /^(?:صفة\s*الضيف|الصفة|صفته|صفتها|المنصب|الوصف|اللقب|التعريف)\s*[:：]\s*(.+)$/;
    var GBOTH_RE = /^(?:تعريف\s*(?:الضيف|المتحدث)?)\s*[:：]\s*(.+?)\s*[-–—|،,]\s*(.+)$/;
    var ARCH_RE = /^(?:لقطات\s*|صور\s*|فيديو\s*)?(?:أرشيفية|ارشيفية|أرشيف|ارشيف|من\s*الأرشيف|archive)$/i;
    var CONT_RE = /^(?:متابعة|تابع|تكملة|يكمل|استكمال|نفسه|نفس\s*الخامة|نفس\s*اللقطة|مكرر|كمل)$/;
    // بداية ملاحظة محرر (عمود الملاحظات لما ينلصق كنص): ما بتنكتب
    var NOTE_START = /^(?:شوت|لقطة|مشهد|مشاهد|ومشهد|ومشاهد|المشهد|المشاهد|لقطات|هذه\s*(?:ال)?لقطات|ملاحظة|ملاحظات|نستخدم|استخدم|يمكن|يُمكن|ممكن|يفضل|يُفضل|نفضل|مع\s*مراعاة|الاستفادة|التقاط|العودة|الرجوع|خذ|ناخد|اختيار|اختر|لصعوبة|ليس\s*هناك|لا\s*مشكلة|بدون\s*صوت|مع\s*الصوت|صوت\s*طبيعي|أرشيف|ارشيف)/;
    var VIS_WORD_RE = /^(?:ذكاء\s*[اإ]صطناعي|ai|غرافيك|جرافيك|موشن(?:\s*(?:غرافيك|جرافيك))?|[اإ]نفو?[غج]رافي?ك|خريطة|خرائط|ستوك|stock|فيديو|صورة|صور)$/i;
    var SRC_LIST = [
        [/^(رويترز|رويتر|reuters)$/i, "رويترز"], [/^(فرانس\s*برس|فرانس\s*بريس|أ\s*ف\s*ب|ا\s*ف\s*ب|afp)$/i, "أ ف ب"],
        [/^(أسوشيتد\s*برس|اسوشيتد\s*برس|أسوشيتد|ap)$/i, "أسوشيتد برس"], [/^(الغارديان|ذا\s*غارديان|guardian)$/i, "الغارديان"],
        [/^(بي\s*بي\s*سي|bbc)$/i, "بي بي سي"], [/^(سي\s*[اإ]ن\s*[اإ]ن|cnn)$/i, "سي إن إن"], [/^(بلومبرغ|بلومبيرغ|bloomberg)$/i, "بلومبرغ"],
        [/^(أكسيوس|اكسيوس|axios)$/i, "أكسيوس"], [/^(بوليتيكو|politico)$/i, "بوليتيكو"], [/^(هآرتس|هارتس|haaretz)$/i, "هآرتس"],
        [/^(نيويورك\s*تايمز|new\s*york\s*times)$/i, "نيويورك تايمز"], [/^(واشنطن\s*بوست|washington\s*post)$/i, "واشنطن بوست"],
        [/^(وول\s*ستريت(\s*جورنال)?)$/i, "وول ستريت جورنال"], [/^(فاينانشال\s*تايمز|فايننشال\s*تايمز)$/i, "فاينانشال تايمز"],
        [/^(تايمز\s*أوف\s*إسرائيل|تايمز\s*اوف\s*اسرائيل|times\s*of\s*israel)$/i, "تايمز أوف إسرائيل"],
        [/^(سانا|وفا|الأناضول|الاناضول|الجزيرة|العربية|سكاي\s*نيوز|يورونيوز|دويتشه\s*فيله|التايمز|التلغراف|لوموند|إندبندنت|الإندبندنت|ميدل\s*إيست\s*آي)$/i, null]
    ];
    var ORG_RE = /^(ال)?(منظمة|مفوضية|هيئة|وكالة|صحيفة|مجلة|موقع|شبكة|قناة|مركز|مرصد|المرصد|مكتب|لجنة|مجلس|وزارة|الأمم|الامم|برنامج|صندوق|اتحاد|نقابة|جمعية|مؤسسة|معهد|جامعة|الهلال|الصليب|الدفاع\s*المدني|يونيسف|اليونيسف|الأونروا|الاونروا|هيومن|أمنستي|العفو)(\s|$)/i;
    // أول كلمة بصفة شخص (لتعريف الضيف: الاسم + الصفة تحت كلامه)
    var ROLE_RE = /^(?:ال)?(?:وزير|وزيرة|رئيس|رئيسة|نائب|نائبة|متحدث|متحدثة|ناطق|ناطقة|مدير|مديرة|عضو|سفير|سفيرة|قائد|قائدة|أمين|امين|مسؤول|مسؤولة|ناشط|ناشطة|طالب|طالبة|صحفي|صحفية|محلل|محللة|خبير|خبيرة|أستاذ|أستاذة|استاذ|استاذة|ممثل|ممثلة|مستشار|مستشارة|مفوض|مفوضة|محافظ|عمدة|زعيم|قيادي|قيادية|مؤسس|مؤسسة|باحث|باحثة|طبيب|طبيبة|مواطن|مواطنة|نازح|نازحة|لاجئ|لاجئة|مراسل|مراسلة|كاتب|كاتبة|محامي|محامية|مزارع|مزارعة|عامل|عاملة|ضابط|جندي|ملك|أمير|شيخ|بابا|مفتي|حاكم|نقيب|منسق|منسقة|رئيس\s*وزراء|أحد|إحدى|شاهد|شاهدة|والد|والدة|شقيق|شقيقة|ابن|ابنة|زوج|زوجة|صاحب|صاحبة|مالك|مالكة|موظف|موظفة|مهندس|مهندسة|معلم|معلمة|ممرض|ممرضة|مسعف|مسعفة)(?:\s|$)/;
    var PREP_FIRST = /^(?:في|من|على|إلى|الى|عن|مع|منذ|بعد|قبل|حتى|ثم|أو|او|لكن|لكنه|لكنها|إن|ان|أن|إنها|إنه|التي|الذي|الذين|كما|حيث|بينما|عندما|هذا|هذه|ذلك|تلك|لا|لم|لن|قد|ما)$/;
    function nameLike(s) { var w = s.split(/\s+/); return w.length >= 2 && w.length <= 4 && !/[.,،؛:!?؟"«»()\d٠-٩%]/.test(s) && !ROLE_RE.test(s) && !PREP_FIRST.test(w[0]) && !srcKnown(s) && !ORG_RE.test(s); }
    function titleLike(s) { return words(s) <= 9 && ROLE_RE.test(s) && !/[.!?؟]$/.test(s); }
    function srcKnown(s) {
        var t = clean(s).replace(/^[-–—•*\s]+|[:：.\s]+$/g, "");
        for (var i = 0; i < SRC_LIST.length; i++) if (SRC_LIST[i][0].test(t)) return SRC_LIST[i][1] || t;
        return "";
    }
    function isTrans(s) { return TRANS_RE.test(clean(s)); }
    function isUrlLine(s) { var t = clean(s); return /^https?:\/\/\S+$/i.test(t) || /^(?:www\.)\S+\.\S+$/i.test(t); }

    // ---------- نموذج الجدول ----------
    // line = { t, color, hl, bold, links:[] }   color/hl = لون غالب على السطر ("" = عادي)
    // cell = { lines:[line], links:[url] }
    // model = { tables:[{rows:[[cell]]}], outside:[line], kind }
    function lineFromRuns(runs, links) {
        var t = "", cnt = {}, best = { color: "", hl: "", bold: !1 }, tot = 0;
        runs.forEach(function (r) {
            t += r.t;
            var n = clean(r.t).length;
            if (!n) return;
            tot += n;
            var k = (r.color || "") + "|" + (r.hl || "") + "|" + (r.bold ? 1 : 0);
            cnt[k] = (cnt[k] || 0) + n;
        });
        var top = 0;
        Object.keys(cnt).forEach(function (k) { if (cnt[k] > top) { top = cnt[k]; var p = k.split("|"); best = { color: p[0], hl: p[1], bold: p[2] === "1" }; } });
        return { t: clean(t), color: best.color, hl: best.hl, bold: best.bold, links: links || [] };
    }
    function normColor(c) {
        c = String(c || "").trim().toLowerCase().replace(/^#/, "");
        if (!c || c === "auto" || c === "000000" || c === "000" || c === "black" || c === "windowtext" || c === "none" || c === "transparent") return "";
        var m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(c);
        if (m) c = [m[1], m[2], m[3]].map(function (x) { return ("0" + (+x).toString(16)).slice(-2); }).join("");
        if (/^[0-9a-f]{3}$/.test(c)) c = c.replace(/./g, "$&$&");
        if (c === "ffffff" || c === "white") return "";
        return c;
    }
    // لون الرابط الافتراضي (أزرق الروابط) ما بيحسب كتلوين من المحرر
    function isLinkBlue(c) { return /^(1155cc|0563c1|0000ee|0563c2|467886|0000ff)$/.test(c); }

    // ----- DOCX: ملف zip، منقرا word/document.xml و word/_rels/document.xml.rels
    function unzip(buf) {
        var zlib = require("zlib"), out = {}, eocd = -1;
        for (var i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (buf.readUInt32LE(i) === 0x06054b50) { eocd = i; break; }
        if (eocd < 0) throw new Error("الملف مش docx سليم");
        var n = buf.readUInt16LE(eocd + 10), off = buf.readUInt32LE(eocd + 16);
        for (var k = 0; k < n; k++) {
            if (buf.readUInt32LE(off) !== 0x02014b50) break;
            var meth = buf.readUInt16LE(off + 10), csz = buf.readUInt32LE(off + 20), nl = buf.readUInt16LE(off + 28), el = buf.readUInt16LE(off + 30), cl = buf.readUInt16LE(off + 32), lo = buf.readUInt32LE(off + 42);
            var name = buf.slice(off + 46, off + 46 + nl).toString("utf8");
            var lnl = buf.readUInt16LE(lo + 26), lel = buf.readUInt16LE(lo + 28), data = buf.slice(lo + 30 + lnl + lel, lo + 30 + lnl + lel + csz);
            if (/^word\/(document\.xml|_rels\/document\.xml\.rels)$/.test(name)) out[name] = meth === 8 ? zlib.inflateRawSync(data) : data;
            off += 46 + nl + el + cl;
        }
        return out;
    }
    function xmlUnesc(s) { return String(s).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, function (m, d) { return String.fromCharCode(+d); }).replace(/&#x([0-9a-f]+);/gi, function (m, h) { return String.fromCharCode(parseInt(h, 16)); }).replace(/&amp;/g, "&"); }
    // يقطع العناصر اللي بنفس المستوى (مع التداخل) لوسم معيّن
    function children(xml, tag, from, to) {
        var out = [], re = new RegExp("<(/?)" + tag + "(?=[\\s>/])[^>]*?(/?)>", "g"), depth = 0, start = -1, m;
        re.lastIndex = from || 0;
        while ((m = re.exec(xml)) && (to == null || m.index < to)) {
            if (m[2] === "/") { if (depth === 0) out.push(xml.slice(m.index, re.lastIndex)); continue; }
            if (!m[1]) { if (depth === 0) start = m.index; depth++; }
            else { depth--; if (depth === 0 && start >= 0) { out.push(xml.slice(start, re.lastIndex)); start = -1; } }
        }
        return out;
    }
    function docxParas(xml, rels) {
        // كل فقرة ممكن تنقسم لأسطر عند <w:br/>
        var lines = [];
        children(xml, "w:p").forEach(function (p) {
            var runs = [], links = [], cur = [];
            var push = function () { var ln = lineFromRuns(runs, links); if (ln.t || ln.links.length) cur.push(ln); runs = []; links = []; };
            // روابط: <w:hyperlink r:id> أو حقل HYPERLINK
            var re = /<w:hyperlink\b([^>]*)>([\s\S]*?)<\/w:hyperlink>|<w:r\b[^>]*>([\s\S]*?)<\/w:r>|<w:instrText[^>]*>([^<]*)<\/w:instrText>/g, m, inLink = null;
            var doRun = function (rx, href) {
                var rp = /<w:rPr>([\s\S]*?)<\/w:rPr>/.exec(rx), color = "", hl = "", bold = !1;
                if (rp) {
                    var c = /<w:color [^>]*w:val="([^"]+)"/.exec(rp[1]); c && (color = normColor(c[1]));
                    var h = /<w:highlight [^>]*w:val="([^"]+)"/.exec(rp[1]); h && h[1] !== "none" && (hl = h[1].toLowerCase());
                    var s = /<w:shd [^>]*w:fill="([^"]+)"/.exec(rp[1]); !hl && s && normColor(s[1]) && (hl = normColor(s[1]));
                    var b = /<w:b(?:\s+w:val="([^"]*)")?\s*\/>/.exec(rp[1]); b && !/^(0|false)$/.test(b[1] || "") && (bold = !0);
                }
                var pr = /<w:(t|tab|br|cr)\b[^>]*?(?:\/>|>([\s\S]*?)<\/w:t>)/g, q;
                while ((q = pr.exec(rx))) {
                    if (q[1] === "t") runs.push({ t: xmlUnesc(q[2] || ""), color: href && isLinkBlue(color) ? "" : color, hl: hl, bold: bold });
                    else if (q[1] === "tab") runs.push({ t: " " });
                    else { push(); }
                }
                href && links.indexOf(href) < 0 && links.push(href);
            };
            while ((m = re.exec(p))) {
                if (m[1] != null) {
                    var id = /r:id="([^"]+)"/.exec(m[1]), href = id && rels[id[1]] ? decodeGoogle(rels[id[1]]) : "";
                    var rr = /<w:r\b[^>]*>([\s\S]*?)<\/w:r>/g, x;
                    while ((x = rr.exec(m[2]))) doRun(x[1], href);
                } else if (m[3] != null) doRun(m[3], inLink);
                else if (m[4] != null) {
                    var hm = /HYPERLINK\s+"([^"]+)"/.exec(xmlUnesc(m[4]));
                    if (hm) inLink = decodeGoogle(hm[1]);
                }
            }
            push();
            if (!cur.length) cur.push({ t: "", color: "", hl: "", bold: !1, links: [] });
            lines = lines.concat(cur);
        });
        return lines;
    }
    function fromDocx(buf) {
        var z = unzip(buf), xml = String(z["word/document.xml"] || ""), relsXml = String(z["word/_rels/document.xml.rels"] || ""), rels = {};
        relsXml.replace(/<Relationship\b([^>]*)\/?>/g, function (m, a) {
            var id = /Id="([^"]+)"/.exec(a), tg = /Target="([^"]+)"/.exec(a);
            id && tg && (rels[id[1]] = xmlUnesc(tg[1]));
            return m;
        });
        var body = (/<w:body>([\s\S]*)<\/w:body>/.exec(xml) || [0, xml])[1];
        var model = { kind: "docx", tables: [], outside: [], before: [] };
        // عناصر المستوى الأول: فقرات وجداول بالترتيب
        var re = /<(w:p|w:tbl)\b/g, m, seenTable = !1;
        var tops = [];
        children(body, "w:tbl").forEach(function (t) { tops.push({ i: body.indexOf(t), t: t, k: "tbl" }); });
        // الفقرات اللي برّا الجداول
        var stripped = body, ph = [];
        tops.forEach(function (o, k) { stripped = stripped.replace(o.t, "<w:p><w:r><w:t>@@TBL" + k + "@@</w:t></w:r></w:p>"); });
        docxParas(stripped, rels).forEach(function (ln) {
            var mm = /^@@TBL(\d+)@@$/.exec(ln.t);
            if (mm) { seenTable = !0; var t = tops[+mm[1]].t; model.tables.push({ rtl: /<w:bidiVisual\b(?![^>]*w:val="(?:0|false)")/.test((/<w:tblPr>[\s\S]*?<\/w:tblPr>/.exec(t) || [""])[0]), rows: children(t, "w:tr").map(function (tr) { return children(tr, "w:tc").map(function (tc) { var ls = docxParas(tc, rels); return { lines: ls, links: uniq([].concat.apply([], ls.map(function (l) { return l.links; }))) }; }); }) }); return; }
            (seenTable ? model.outside : model.before).push(ln);
        });
        return model;
    }

    // ----- HTML: Google Docs (تصدير أو لصق)، لازمه DOMParser
    function fromHtml(html, DP) {
        DP = DP || (typeof DOMParser !== "undefined" ? DOMParser : null);
        if (!DP) throw new Error("DOMParser مش موجود");
        var doc = new DP().parseFromString(String(html || ""), "text/html"), cls = {};
        [].forEach.call(doc.querySelectorAll("style"), function (st) {
            var re = /\.([\w-]+)\s*\{([^}]*)\}/g, m;
            while ((m = re.exec(st.textContent))) cls[m[1]] = (cls[m[1]] || "") + ";" + m[2];
        });
        var styleOf = function (el) {
            var css = "";
            for (var e = el; e && e.nodeType === 1 && !/^(TD|TH|BODY|TR|TABLE)$/.test(e.tagName); e = e.parentElement) {
                var own = (e.getAttribute("style") || "") + ";" + [].map.call(e.classList || [], function (c) { return cls[c] || ""; }).join(";");
                css = own + ";" + css;
                if (e.tagName === "B" || e.tagName === "STRONG") css += ";font-weight:700";
            }
            var get = function (prop) { var re = new RegExp("(?:^|;)\\s*" + prop + "\\s*:\\s*([^;]+)", "gi"), m, v = ""; while ((m = re.exec(css))) v = m[1]; return v.trim(); };
            var fw = get("font-weight");
            return { color: normColor(get("color")), hl: normColor(get("background-color")), bold: /^(bold|[6-9]00)$/.test(fw) };
        };
        var linesOf = function (root) {
            var lines = [], runs = [], links = [];
            var push = function () { var ln = lineFromRuns(runs, links); lines.push(ln); runs = []; links = []; };
            var walk = function (nd, href) {
                [].forEach.call(nd.childNodes, function (c) {
                    if (c.nodeType === 3) {
                        if (!c.nodeValue) return;
                        var st = styleOf(c.parentElement);
                        runs.push({ t: c.nodeValue, color: href && isLinkBlue(st.color) ? "" : st.color, hl: st.hl, bold: st.bold });
                        href && links.indexOf(href) < 0 && links.push(href);
                        return;
                    }
                    if (c.nodeType !== 1 || /^(STYLE|SCRIPT|META|TITLE)$/.test(c.tagName)) return;
                    if (c.tagName === "BR") return void push();
                    if (c.tagName === "TABLE") return;
                    var h2 = href;
                    if (c.tagName === "A" && c.getAttribute("href")) h2 = decodeGoogle(c.getAttribute("href"));
                    var block = /^(P|DIV|LI|H[1-6])$/.test(c.tagName);
                    block && runs.length && push();
                    walk(c, h2);
                    block && push();
                });
            };
            walk(root, null);
            runs.length && push();
            return lines.filter(function (l, k) { return l.t || l.links.length || (k > 0 && k < lines.length - 1); });
        };
        var model = { kind: "html", tables: [], outside: [], before: [] };
        var tables = [].filter.call(doc.querySelectorAll("table"), function (t) { return !t.parentElement.closest("table"); });
        tables.forEach(function (t) {
            var rows = [].filter.call(t.querySelectorAll("tr"), function (tr) { return tr.closest("table") === t; }).map(function (tr) {
                return [].filter.call(tr.children, function (c) { return /^T[DH]$/.test(c.tagName); }).map(function (td) {
                    var ls = linesOf(td);
                    return { lines: ls, links: uniq([].concat.apply([], ls.map(function (l) { return l.links; }))) };
                });
            });
            var dirEl = t.closest("[dir]"), dir = dirEl ? String(dirEl.getAttribute("dir")).toLowerCase() : "";
            var ar = (t.textContent.match(/[\u0600-\u06FF]/g) || []).length, la = (t.textContent.match(/[A-Za-z]/g) || []).length;
            model.tables.push({ rtl: dir ? dir === "rtl" : ar >= la, rows: rows });
        });
        // النص اللي برّا الجداول (العنوان/الكابشن قبل، وروابط إضافية بعد)
        var body = doc.body;
        if (body) {
            var seen = !1;
            [].forEach.call(body.children, function walkTop(el) {
                if (el.tagName === "TABLE") { seen = !0; return; }
                if (el.querySelector && el.querySelector("table")) { [].forEach.call(el.children, walkTop); return; }
                linesOf(el).forEach(function (l) { l.t && (seen ? model.outside : model.before).push(l); });
            });
        }
        return model;
    }

    // ----- نص عادي (لصق بلا تنسيق): منرجّع صفوف من الشكل
    function fromText(text) {
        var raw = String(text || "").replace(/\r/g, "").split("\n").map(function (s) { return clean(s.replace(/&#34;/g, '"').replace(/&amp;/g, "&")); });
        var model = { kind: "text", tables: [{ rows: [], fixed: { num: 0, text: 1, vis: 2, note: 3, headRow: -1 } }], outside: [], before: [] };
        // بداية الجدول: سطر «النص» (والعناوين اللي بعده)
        var start = -1;
        for (var i = 0; i < raw.length; i++) if (/^(النص|نص|التعليق|التعليق الصوتي)$/.test(raw[i])) { start = i; break; }
        var head = start >= 0 ? raw.slice(0, start) : [];
        head.forEach(function (t) { t && model.before.push({ t: t, color: "", hl: "", bold: !1, links: [] }); });
        var i0 = start >= 0 ? start + 1 : 0;
        while (i0 < raw.length && /^(الخامة البصرية|خامة بصرية|المعادل البصري|الخامة|ملاحظات|ملاحظة|الملاحظات)$/.test(raw[i0])) i0++;
        var rows = model.tables[0].rows, cur = null, phase = 0, noteRun = !1; // 0 نص، 1 بعد الرابط/التايم كود
        var L = function (t) { return { t: t, color: "", hl: "", bold: !1, links: (t.match(URL_RE) || []).map(decodeGoogle) }; };
        var newRow = function (num) { noteRun = !1; cur = [{ lines: num ? [L(num)] : [], links: [] }, { lines: [], links: [] }, { lines: [], links: [] }, { lines: [], links: [] }]; rows.push(cur); phase = 0; };
        var meta = function (t) { return isUrlLine(t) || tcLine(t) || ARCH_RE.test(t) || CONT_RE.test(t); };
        var blank = 0;
        for (var k = i0; k < raw.length; k++) {
            var t = raw[k];
            if (!t) { blank++; continue; }
            // بعد آخر صف: نص مشكول أو قائمة روابط — بتروح برّا الجدول
            if (/^(النص المشكول|المصادر|مصادر|الروابط|روابط)\s*[:：]?$/.test(t)) { for (; k < raw.length; k++) raw[k] && model.outside.push(L(raw[k])); break; }
            var isNum = /^[\d٠-٩]{1,2}$/.test(t);
            if (isNum) { newRow(t); blank = 0; continue; }
            if (!cur) newRow("");
            if (isTrans(t)) { if (cur[1].lines.length || cur[2].lines.length) newRow(""); cur[1].lines.push(L(t)); newRow(""); blank = 0; continue; }
            if (meta(t)) {
                // روابط بعد صف كامل وفراغين = قائمة روابط برّا الجدول
                if (isUrlLine(t) && phase === 1 && blank >= 2 && cur[2].links.length) newRow("");
                phase = 1;
                var col = isUrlLine(t) ? 2 : 3;
                // تايم كود ملزوق تحت الرابط = عمود الخامة (متل سكربتات رويترز)، والباقي ملاحظات
                cur[col].lines.push(L(t)); isUrlLine(t) && cur[2].links.push(decodeGoogle(t.match(URL_RE) ? t.match(URL_RE)[0] : t));
                blank = 0; continue;
            }
            // سطر نص بعد ما خلص الصف (رابط/تايم كود): صف جديد إلا إذا قصير ولاصق (ملاحظة أو اسم قناة)
            if (phase === 1) {
                var lastUrl = cur[2].links[cur[2].links.length - 1] || "";
                if (!blank && lastUrl && lastUrl.indexOf(t) >= 0) { blank = 0; continue; } // اسم قناة تيليغرام تحت رابطها
                // ملاحظة، أو سطر لاصق تحت ملاحظة (بلا فراغ) = تكملتها
                if (NOTE_START.test(t) || noteRun && !blank) { cur[3].lines.push(L(t)); blank = 0; noteRun = !0; continue; }
                newRow("");
            }
            blank && cur[1].lines.length && cur[1].lines.push(L(""));
            cur[1].lines.push(L(t)); blank = 0;
        }
        rows.forEach(function (r) { r.forEach(function (c) { c.links = uniq([].concat.apply(c.links, c.lines.map(function (l) { return l.links; }))); }); });
        model.tables[0].rows = rows.filter(function (r) { return r.some(function (c) { return c.lines.some(function (l) { return l.t; }); }); });
        return model;
    }
    function uniq(a) { return a.filter(function (x, i) { return x && a.indexOf(x) === i; }); }

    // ---------- تفسير الجدول ----------
    var H_TEXT = /^(النص|نص|التعليق(?:\s*الصوتي)?|السكربت|text|script)$/i,
        H_VIS = /(خام|معادل|بصري|visual|footage|مواد)/i,
        H_NOTE = /(ملاحظ|notes?|توقيت|الوقت)/i,
        H_NUM = /^(#|رقم|م|الرقم|no\.?)$/i;
    function cellText(c) { return c ? c.lines.map(function (l) { return l.t; }).filter(Boolean).join(" ") : ""; }
    function pickTable(model) {
        var best = null, bs = -1;
        model.tables.forEach(function (t) {
            var sc = t.rows.length + t.rows.reduce(function (a, r) { return a + r.reduce(function (b, c) { return b + c.links.length; }, 0); }, 0) * 2;
            t.rows.slice(0, 3).some(function (r) { return r.some(function (c) { return H_TEXT.test(cellText(c)); }); }) && (sc += 100);
            sc > bs && (bs = sc, best = t);
        });
        return best;
    }
    // الأعمدة بالترتيب من اليمين (السكربت عربي: أول خانة بالجدول هي اليمين): عمود رقم الصف (إذا موجود) بيتخطّى،
    // وأول عمود بعده = النص والتعليق الصوتي (طلب علي ٢١ كانون الأول)، والباقي: عمود الروابط = الخامة، واللي بعده ملاحظات.
    function roles(t) {
        var ncol = 0;
        t.rows.forEach(function (r) { ncol = Math.max(ncol, r.length); });
        var R = { text: -1, vis: -1, note: -1, num: -1, headRow: -1 };
        for (var ri = 0; ri < Math.min(3, t.rows.length); ri++) {
            var ht = t.rows[ri].map(cellText);
            if (ht.some(function (s) { return H_TEXT.test(s) || H_VIS.test(s) && s.length < 25; })) { R.headRow = ri; break; }
        }
        var order = [];
        for (var c = 0; c < ncol; c++) order.push(c);
        t.rtl === !1 && order.reverse();
        var body = t.rows.slice(R.headRow + 1), st = order.map(function () { return { links: 0, num: 0, full: 0 }; });
        body.forEach(function (r) {
            r.forEach(function (cell, ci) {
                var s = cellText(cell);
                if (!s && !cell.links.length) return;
                st[ci].full++;
                st[ci].links += cell.links.length + ((s.match(URL_RE) || []).length);
                /^[\d٠-٩]{1,3}[.)-]?$/.test(s) && st[ci].num++;
            });
        });
        var rest = order.filter(function (ci) { var o = st[ci]; return !(o.full && o.num / o.full >= 0.6) && !(R.num < 0 && !o.full && ci === order[0] && ncol > 2); });
        order.forEach(function (ci) { rest.indexOf(ci) < 0 && R.num < 0 && (R.num = ci); });
        R.text = rest.length ? rest[0] : -1;
        var others = rest.slice(1), bv = -1;
        others.forEach(function (ci) { st[ci].links > bv && (bv = st[ci].links, R.vis = ci); });
        others.forEach(function (ci) { ci !== R.vis && R.note < 0 && (R.note = ci); });
        return R;
    }

    // مفتاح الخامة: نفس الفيديو بروابط مختلفة = خامة وحدة
    function matKey(u) {
        var d = String(u || "");
        try { d = decodeURIComponent(d); } catch (e) {}
        var keys = (g.SubStory && g.SubStory.urlKeys ? g.SubStory.urlKeys(u) : []).filter(function (k) { return String(k).length >= 6; });
        var m;
        if ((m = /doc-([a-z0-9]{5,})/i.exec(d))) keys.unshift("afp:" + m[1].toLowerCase());
        else if ((m = /doc\.afp\.com\/([A-Za-z0-9]{5,})/i.exec(d))) keys.unshift("afp:" + m[1].toLowerCase());
        if ((m = /instagram\.com\/(?:[^/]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]{5,})/i.exec(d))) keys.unshift("ig:" + m[1]);
        if ((m = /(?:twitter|x)\.com\/[^/]+\/status(?:es)?\/(\d{6,})/i.exec(d))) keys.unshift("x:" + m[1]);
        if ((m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/i.exec(d))) keys.unshift("yt:" + m[1]);
        if ((m = /t\.me\/(?:s\/)?([A-Za-z0-9_]+)\/(\d+)/i.exec(d))) keys.unshift("tg:" + m[1].toLowerCase() + "/" + m[2]);
        if ((m = /envato\.com\/stock-video\/([0-9a-f-]{20,})/i.exec(d))) keys.unshift("envato:" + m[1]);
        if (keys.length) return keys[0];
        return d.replace(/^https?:\/\//i, "").replace(/^(www\.|m\.|mobile\.)/i, "").replace(/[?&](utm_[^&]*|igsh[^&]*|si=[^&]*|share=true|s=\d+|a=[^&]*)/gi, "").replace(/[?&#]+$/, "").replace(/\/+$/, "").toLowerCase();
    }
    // رابط ناقص (الرابط الحقيقي مش موجود): ما بنزّله وما بندمجه مع غيره
    function urlBroken(u) {
        var d = String(u || "").replace(/[?#].*$/, "").replace(/\/+$/, "");
        return /^https?:\/\/(www\.)?[^/]*$/i.test(d) && !/\.(com|py|org|net)\/./.test(u) && !/t\.me|youtu\.be|afp\.com\//.test(u) ||
            /instagram\.com\/(p|reel|share)$/i.test(d) || /reutersconnect\.com(\/app\/item)?$/i.test(d) || /x\.com\/[^/]+\/status$/i.test(d) || /^https?:\/\/[^.]+$/i.test(d);
    }

    function interpret(model, opt) {
        opt = opt || {};
        var out = { title: "", caption: "", thumb: "", items: [], mats: [], extra: [], warn: [], kind: model.kind };
        // العنوان والكابشن من الفقرات قبل الجدول
        var lab = null, bucket = { caption: [], thumb: [], title: [] };
        model.before.forEach(function (l) {
            var t = l.t, m = /^(الكابشن|كابشن|الملخص(?:\s*\(?الكابشن\)?)?|ملخص|الوصف|عنوان\s*(?:ال)?ثا?مبنيل(?:\s*مقترح)?|(?:ال)?ثا?مبنيل|ثامب|ثمب|العنوان(?:\s*الرئيسي)?|عنوان)\s*[:：]?\s*(.*)$/.exec(t);
            if (m) { lab = /ثا?مب|ثمب/.test(m[1]) ? "thumb" : /عنوان/.test(m[1]) ? "title" : "caption"; m[2] && bucket[lab].push(m[2]); return; }
            if (!t) return;
            if (lab) bucket[lab].push(t); else if (!out.title) out.title = t;
        });
        out.caption = bucket.caption.join(" ");
        out.thumb = bucket.thumb.join(" / ") || bucket.title.join(" / ");
        bucket.title.length && (out.title = bucket.title.join(" "));
        var t = pickTable(model);
        if (!t) { out.warn.push("ما لقيت جدول بالسكربت."); return out; }
        var R = t.fixed || roles(t);
        if (R.text < 0) { out.warn.push("ما عرفت أي عمود فيه النص."); return out; }
        var rows = t.rows.slice(R.headRow + 1);

        // عدّ آخر سطر بكل خانة نص (المصادر بتتكرر)
        var lastCnt = {};
        rows.forEach(function (r) {
            var ls = (r[R.text] ? r[R.text].lines : []).filter(function (l) { return l.t; });
            if (ls.length >= 2) { var k = arNorm(ls[ls.length - 1].t); lastCnt[k] = (lastCnt[k] || 0) + 1; }
        });
        var styleKey = function (l) { return (l.color || "") + "|" + (l.hl || ""); };
        var isSrcLine = function (ls, j) {
            var l = ls[j], s = l.t;
            if (!s || words(s) > 6 || s.length > 45 || /[.!؟?،,:«»"]$/.test(s) || /^(في|من|على|إلى|الى|عن|مع|منذ|بعد|قبل|حتى|ثم|أو|او|و)\s/.test(s) || /^و/.test(s) && !srcKnown(s) && !ORG_RE.test(s) && !(l.color || l.hl)) return "";
            if (isUrlLine(s) || tcLine(s)) return "";
            var known = srcKnown(s);
            if (known) return known;
            // ستايل مختلف عن باقي أسطر الخانة (لون أو تظليل)
            var others = ls.filter(function (x, k) { return k !== j && x.t; });
            var diff = (l.color || l.hl) && others.length && others.every(function (x) { return styleKey(x) !== styleKey(l); });
            if (diff) return s;
            if (lastCnt[arNorm(s)] >= 2) return s;
            if (ORG_RE.test(s) && words(s) >= 2) return s;
            return "";
        };

        var lastMats = null, num = 0;
        rows.forEach(function (r, ri) {
            var get = function (ci) { return ci >= 0 && r[ci] ? r[ci] : { lines: [], links: [] }; };
            var tc = get(R.text), vc = get(R.vis), nc = get(R.note), numc = get(R.num);
            // صف دمج خانات (خانة وحدة عرض الجدول)
            if (r.length === 1 && R.text > 0) tc = r[0];
            var tl = tc.lines.filter(function (l) { return l.t; });
            var meta = [].concat(vc.lines, nc.lines).filter(function (l) { return l.t; });
            var links = uniq([].concat(vc.links, nc.links, tc.links).map(decodeGoogle).filter(function (u) { return /^https?:\/\//i.test(u); }));
            // روابط مكتوبة كنص بلا رابط حقيقي
            // رابط مكتوب كنص بلا رابط حقيقي وراه؛ ولو في رابط حقيقي ونصّه المعروض بيدل على خامة تانية = تنبيه
            var linkWarn = [];
            meta.concat(tl).forEach(function (l) {
                var shown = (l.t.match(URL_RE) || []).map(decodeGoogle);
                if (l.links.length) {
                    shown.forEach(function (u) { if (urlBroken(u)) return; var k = matKey(u); l.links.some(function (h) { return matKey(h) === k || h.indexOf(u.replace(/\/+$/, "")) === 0; }) || linkWarn.push(u); });
                    return;
                }
                shown.forEach(function (u) { links.some(function (x) { return x === u || matKey(x) === matKey(u); }) || links.push(u); });
            });
            if (!tl.length && !links.length && !meta.length) return;
            // صفوف روابط بس بآخر الجدول (بلا نص بعدها) = روابط إضافية
            if (!tl.length && links.length && !rows.slice(ri + 1).some(function (r2) { return r2[R.text] && r2[R.text].lines.some(function (l) { return l.t; }); })) { links.forEach(function (u) { out.extra.push({ url: u, key: matKey(u) }); }); return; }
            var rowNo = clean(cellText(numc));
            /^[\d٠-٩]{1,3}$/.test(rowNo) && (num = +digits(rowNo));
            // فاصل/ترانزيشن
            if (tl.length === 1 && isTrans(tl[0].t) && !links.length) { out.items.push({ kind: "trans", row: ri, no: rowNo, lines: [tl[0].t], mats: [], notes: "", raw: { vis: [], note: [] } }); return; }
            var it = { kind: "vo", row: ri, no: rowNo, lines: [], src: "", srcStyled: !1, mats: [], notes: "", guest: null, archive: !1, cont: !1, flags: [],
                // خانات الصف متل ما هي بالسكربت (للعرض بجدول)
                raw: { vis: vc.lines.map(function (l) { return l.t; }).filter(Boolean), note: nc.lines.map(function (l) { return l.t; }).filter(Boolean) } };
            // ---- خانة النص: ضيف؟ مصدر؟
            var insAt = -1, gAuto = null;
            for (var j = 0; j < tl.length; j++) if (INS_RE.test(tl[j].t) && words(tl[j].t) <= 8) { insAt = j; break; }
            // علامة «انسرت/مقابلة» بعمود الخامة أو الملاحظات
            var insMeta = insAt < 0 && meta.some(function (l) { return INS_RE.test(l.t) && words(l.t) <= 6; });
            // بلا علامة: كلام، وتحته اسم وصفة (بأي ترتيب)، ومفصولين عنه بسطر فاضي أو الكلام ملوّن غير لونهم
            if (insAt < 0 && tl.length >= 3) {
                var la = tl[tl.length - 2], lb = tl[tl.length - 1], pr = nameLike(la.t) && titleLike(lb.t) ? { name: la.t, title: lb.t } : titleLike(la.t) && nameLike(lb.t) ? { name: lb.t, title: la.t } : null;
                if (pr) {
                    var ia = tc.lines.indexOf(la), gap = ia > 0 && !tc.lines[ia - 1].t;
                    var sp = tl.slice(0, -2), cdiff = sp.length && sp.every(function (l) { return (l.color || l.hl) && styleKey(l) !== styleKey(la) && styleKey(l) !== styleKey(lb); });
                    (gap || cdiff || insMeta) && (gAuto = { lines: sp.map(function (l) { return l.t; }), name: pr.name, title: pr.title });
                }
            }
            if (!gAuto && insMeta && insAt < 0) gAuto = { lines: tl.map(function (l) { return l.t; }), name: "", title: "" };
            if (gAuto) {
                it.kind = "guest", it.lines = gAuto.lines, it.guest = { name: clean(gAuto.name), title: clean(gAuto.title) };
                !it.guest.name && it.flags.push("ضيف بلا اسم");
            } else if (insAt >= 0) {
                it.kind = "guest";
                var gl = [], first = INS_RE.exec(tl[insAt].t)[1], name = "", title = "";
                first && gl.push(first);
                var before = tl.slice(0, insAt).map(function (l) { return l.t; });
                tl.slice(insAt + 1).forEach(function (l) {
                    var s = l.t, m;
                    if ((m = GBOTH_RE.exec(s))) { name = m[1]; title = m[2]; return; }
                    if ((m = GNAME_RE.exec(s))) { name = m[1]; return; }
                    if ((m = GTITLE_RE.exec(s))) { title = m[1]; return; }
                    gl.push(s);
                });
                it.lines = gl;
                it.guest = { name: clean(name), title: clean(title) };
                // نص تعليق قبل علامة الانسرت بنفس الخانة: بيصير عنصر تعليق لحاله قبل الضيف
                if (before.length) out.items.push({ kind: "vo", row: ri, no: rowNo, lines: before, src: "", mats: [], notes: "", flags: ["قبل الضيف بنفس الخانة"], raw: { vis: [], note: [] } });
                !it.guest.name && it.flags.push("ضيف بلا اسم");
            } else {
                var ls = tl.slice();
                var s1 = ls.length >= 2 ? isSrcLine(ls, ls.length - 1) : "";
                if (s1) { it.src = s1; it.srcStyled = !!(ls[ls.length - 1].color || ls[ls.length - 1].hl); ls.pop(); }
                // سطر بداخل الخانة كلمة وحدة من نوع «خامة» (غرافيك، خريطة…) = ملاحظة
                ls = ls.filter(function (l) { if (VIS_WORD_RE.test(l.t) || ARCH_RE.test(l.t)) { it.notes += (it.notes ? " · " : "") + l.t; return !1; } return !0; });
                it.lines = ls.map(function (l) { return l.t; });
                if (!it.lines.length && it.src) { it.lines = [it.src]; it.src = ""; }
            }
            // ---- الخامة والتايم كود والملاحظات
            var tcs = [], notes = [];
            meta.forEach(function (l) {
                var s = l.t;
                if (isUrlLine(s) || (s.match(URL_RE) || []).length && words(s) <= 2) return;
                // اسم قناة تيليغرام تحت الرابط
                if (/^[A-Za-z0-9_]{6,}$/.test(s) && links.some(function (u) { return u.indexOf(s) >= 0; })) return;
                var tcx = tcLine(s);
                if (tcx) { tcs.push(tcx); return; }
                if (ARCH_RE.test(s)) { it.archive = !0; notes.push(s); return; }
                if (CONT_RE.test(s)) { it.cont = !0; return; }
                // «لقطات أرشيفية» بعد تايم كود، أو أي ملاحظة
                notes.push(s);
            });
            it.notes = [it.notes].concat(notes).filter(Boolean).join(" · ");
            // نفس الخامة مرتين بنفس الصف (رابط انلصق مرتين) = رابط واحد
            links = links.filter(function (u, k) { var kk = urlBroken(u) ? u : matKey(u); return links.findIndex(function (x) { return (urlBroken(x) ? x : matKey(x)) === kk; }) === k; });
            if (links.length) {
                var mats = links.map(function (u) { return { url: u, key: urlBroken(u) ? "broken:" + u : matKey(u), broken: urlBroken(u), tin: null, tout: null, tcGuess: !1 }; });
                if (tcs.length === mats.length) mats.forEach(function (m, k) { m.tin = tcs[k].list[0]; m.tout = tcs[k].end != null ? tcs[k].end : null; m.tcGuess = tcs[k].guess; });
                else if (mats.length === 1 && tcs.length === 2 && tcs[1].list[0] > tcs[0].list[0]) { mats[0].tin = tcs[0].list[0]; mats[0].tout = tcs[1].list[0]; mats[0].tcGuess = tcs[0].guess || tcs[1].guess; }
                else if (tcs.length) { mats[0].tin = tcs[0].list[0]; mats[0].tout = tcs[0].end != null ? tcs[0].end : null; mats[0].tcGuess = tcs[0].guess; tcs.length > 1 && it.flags.push("تايم كودات أكتر من الروابط"); }
                it.mats = mats;
                lastMats = mats;
            } else if (lastMats && (it.cont || !it.lines.length || tcs.length)) {
                // «متابعة» أو تايم كود بلا رابط: نفس خامة الصف اللي قبله
                it.mats = [{ url: lastMats[0].url, key: lastMats[0].key, broken: lastMats[0].broken, tin: tcs.length ? tcs[0].list[0] : null, tout: tcs.length && tcs[0].end != null ? tcs[0].end : null, cont: !0 }];
                it.cont = !0;
            } else if (lastMats) {
                it.flags.push("بلا خامة");
            }
            it.mats.forEach(function (m) { m.broken && it.flags.push("رابط ناقص"); });
            linkWarn.length && (it.flags.push("الرابط المكتوب غير الرابط الحقيقي"), it.shownUrls = linkWarn);
            if (!it.lines.length && it.kind !== "guest") { if (it.mats.length && out.items.length) { var prev = out.items[out.items.length - 1]; prev.mats = prev.mats.concat(it.mats); } return; }
            out.items.push(it);
        });
        // النص اللي بعد الجدول: روابط إضافية (مش مربوطة بنص)
        model.outside.forEach(function (l) {
            uniq(l.links.length ? l.links : (l.t.match(URL_RE) || []).map(decodeGoogle)).forEach(function (u) { out.extra.push({ url: u, key: matKey(u) }); });
        });
        // قائمة الخامات بلا تكرار
        var byKey = {};
        out.items.forEach(function (it, ii) {
            it.mats.forEach(function (m) {
                var e = byKey[m.key];
                if (!e) { e = byKey[m.key] = { key: m.key, url: m.url, urls: [], broken: m.broken, uses: [] }; out.mats.push(e); }
                e.urls.indexOf(m.url) < 0 && e.urls.push(m.url);
                // الرابط الأوضح (الأطول) هو اللي منحمّله
                !m.broken && (e.broken || m.url.length > e.url.length && !/#\/c\/https?:/.test(m.url)) && (e.url = m.url, e.broken = !1);
                e.uses.push({ item: ii, tin: m.tin, tout: m.tout });
                m.mat = out.mats.indexOf(e);
            });
        });
        out.extra = out.extra.filter(function (x) { return !byKey[x.key]; }).filter(function (x, i, a) { return a.findIndex(function (y) { return y.key === x.key; }) === i; });
        return out;
    }

    function parseAny(src, opt) {
        opt = opt || {};
        var model;
        if (typeof Buffer !== "undefined" && Buffer.isBuffer && Buffer.isBuffer(src)) model = fromDocx(src);
        else if (/<table[\s>]/i.test(String(src)) && /<\/t[dh]>/i.test(String(src))) model = fromHtml(src, opt.DOMParser);
        else model = fromText(src);
        return interpret(model, opt);
    }

    // سكربت مرتب بالشكل اللي بيفهمه قارئ القصة القصيرة (story.js): رقم البلوك، النص، المصدر، الرابط، التايم كود
    function toStoryText(out) {
        var L = [], no = 0;
        out.thumb && L.push("عنوان ثمبنيل", out.thumb.split(" / ").join("\n"), "");
        out.items.forEach(function (it) {
            if (it.kind === "skip") return;
            if (it.kind === "trans") { L.push(String(++no), "فاصل", ""); return; }
            L.push(String(++no));
            if (it.kind === "guest") {
                L.push("مقابلة");
                L = L.concat(it.lines);
                it.guest && it.guest.name && L.push("تعريف الضيف: " + it.guest.name + (it.guest.title ? " - " + it.guest.title : ""));
            } else {
                L = L.concat(it.lines);
                it.src && L.push("المصدر: " + it.src);
            }
            (it.mats.length ? it.mats : [{}]).forEach(function (m, k) {
                if (!m.url) return;
                var u = out.mats[m.mat] ? out.mats[m.mat].url : m.url;
                L.push(u + (m.cont ? " #متابعة" : ""));
                m.tin != null && L.push(fmtTc(m.tin) + (m.tout != null ? " - " + fmtTc(m.tout) : ""));
            });
            L.push("");
        });
        return L.join("\n");
    }

    var api = { toStoryText: toStoryText, parseAny: parseAny, fromDocx: fromDocx, fromHtml: fromHtml, fromText: fromText, interpret: interpret, tcLine: tcLine, fmtTc: fmtTc, matKey: matKey, urlBroken: urlBroken, srcKnown: srcKnown };
    g.SubVGX = api;
    if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : this);
