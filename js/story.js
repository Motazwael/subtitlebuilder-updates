// قارئ سكربت «القصة القصيرة» (بدون تعليق صوتي): بلوكات مرقّمة، كل بلوك فيه مقطع أو أكتر،
// وكل مقطع = أسطر نص + (مصدر اختياري) + رابط خامة + تايم كود (نقطة البداية بالفيديو).
// أول مقطع بالبلوك = النص الأساسي (ستراب / تكست لاين بالتناوب)، والمقاطع اللي بعده بدون رقم = هايلايت.
// «فاصل» ما بينكتب ولا بيعمل شي. كل حقل بياخد قيمته من مكانه بس، بدون تخمين.
(function (g) {
    "use strict";
    var URL_RE = /^https?:\/\/\S+/i,
        TC_RE = /^(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?$/,
        // ملاحظات المحرر (عمود «ملاحظات» لما ينلصق كنص عادي): ما بتنكتب على الشاشة
        NOTE_RE = /^(لصعوبة|يمكن|يُمكن|ممكن|التقاط|العودة|الرجوع|استخدام|نستخدم|استخدم|خذ|ناخد|ناخذ|مع مراعاة|اختيار|اختر|تصوير|لقطة|لقطات|صورة من|صور من|الاستفادة|يفضل|يُفضل|نفضل|مراعاة|انتبه|ملاحظة\s*:|(?:الرجاء|رجاء|يرجى|من فضلك)(?:\s|$)|ووضع\s|\d+\s*(?:ثواني|ثانية|ثوان)(?:\s|$)|(?:حذف|احذف|إزالة|ازالة)\s+(?:ال)?(?:لوغو|لوجو|شعار))/,
        // «إنسيرت» لحاله بسطر = لقطة فيديو بصوتها بدون نص على الشاشة
        INSERT_RE = /^(?:إنسيرت|انسيرت|إنسرت|انسرت|insert)\s*[:：]?$/i,
        // تعريف الضيف تحت كلامه: «الاسم: …» / «الصفة: …» / «تعريف الضيف: الاسم - الصفة»
        GUEST_RE = /^(تعريف(\s*الضيف|\s*المتحدث)?|الضيف|المتحدث|الاسم|اسم\s*الضيف)\s*[:：]\s*(.+)$/,
        GTITLE_RE = /^(الصفة|صفته|صفتها|المنصب|التعريف)\s*[:：]\s*(.+)$/,
        INT_RE = /^[(\[]?\s*(مقابلة|ساوند|سوند|sot|صوت\s*الضيف|كلام\s*الضيف)\s*[)\]]?\s*:?$/i,
        NUM_RE = /^[\d٠-٩]{1,3}[.)-]?$/,
        HEAD_RE = /^(النص|الخامة البصرية|الخامات البصرية|ملاحظات|الملاحظات|ملاحظة|الملاحظة|معادل بصري|المعادل البصري|الخامة|الخامات)$/,
        SKIP_RE = /^(?:فاصل|ترانزيشن|ترنزيشن|ترانزشن|transition)\s*[:：]?$/i,
        SOURCES = [
            [/^(رويترز|رويتر|reuters)$/i, "رويترز"],
            [/^(فرانس\s*برس|أ\s*ف\s*ب|ا\s*ف\s*ب|afp)$/i, "أ ف ب"],
            [/^(أسوشيتد\s*برس|اسوشيتد\s*برس|أسوشيتد|ap)$/i, "أسوشيتد برس"],
            [/^(وول\s*ستريت\s*جورنال|وول\s*ستريت|wall\s*street\s*journal)$/i, "وول ستريت جورنال"],
            [/^(نيويورك\s*تايمز|new\s*york\s*times)$/i, "نيويورك تايمز"],
            [/^(واشنطن\s*بوست|washington\s*post)$/i, "واشنطن بوست"],
            [/^(فاينانشال\s*تايمز|فايننشال\s*تايمز|financial\s*times)$/i, "فاينانشال تايمز"],
            [/^(الغارديان|ذا\s*غارديان|guardian)$/i, "الغارديان"],
            [/^(بي\s*بي\s*سي|bbc)$/i, "بي بي سي"],
            [/^(سي\s*[اإ]ن\s*[اإ]ن|cnn)$/i, "سي إن إن"],
            [/^(بلومبرغ|بلومبيرغ|bloomberg)$/i, "بلومبرغ"],
            [/^(أكسيوس|اكسيوس|axios)$/i, "أكسيوس"],
            [/^(بوليتيكو|politico)$/i, "بوليتيكو"],
            [/^(هآرتس|هارتس|haaretz)$/i, "هآرتس"],
            [/^(دير\s*شبيغل|شبيغل|spiegel)$/i, "دير شبيغل"],
            [/^(بيلد|bild)$/i, "بيلد"],
            [/^(لوموند|le\s*monde)$/i, "لوموند"],
            [/^(التايمز|ذا\s*تايمز|the\s*times)$/i, "التايمز"],
            [/^(تلغراف|التلغراف|telegraph)$/i, "التلغراف"],
            [/^(الأناضول|الاناضول|anadolu)$/i, "الأناضول"],
            [/^(الوكالة\s*الوطنية\s*للإعلام(\s*اللبنانية)?|الوكالة\s*الوطنية\s*للاعلام(\s*اللبنانية)?)$/i, "الوكالة الوطنية للإعلام"],
            [/^(لايت\s*هاوس\s*ريبورتس|لايتهاوس\s*ريبورتس|lighthouse\s*reports)$/i, "لايت هاوس ريبورتس"],
            [/^(مواقع\s*التواصل(\s*الاجتماعي)?|منصة\s*إكس|إكس|تلغرام|تيليغرام)$/i, null]
        ];

    function clean(s) { return String(s || "").replace(/[​-‏‪-‮⁦-⁩﻿]/g, "").replace(/ /g, " ").replace(/\s+/g, " ").trim(); }
    function srcOf(s) {
        var t = s.replace(/^[-–—•*\s]+|[:：.\s]+$/g, "");
        for (var i = 0; i < SOURCES.length; i++) if (SOURCES[i][0].test(t)) return SOURCES[i][1] || t;
        // «صحيفة …» / «وكالة …» سطر لحاله بدون أي شي تاني
        if (/^(صحيفة|وكالة|موقع|قناة|مجلة)\s+\S+(\s+\S+){0,2}$/.test(t)) return t;
        return "";
    }
    function tcSec(s) {
        var m = TC_RE.exec(s);
        if (!m) return null;
        return m[3] != null ? (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) : (+m[1]) * 60 + (+m[2]);
    }
    // «00:28 - 00:34» / «من 00:28 إلى 00:34» / «00:28»
    function tcRange(s) {
        var t = toEn(String(s)).replace(/^من\s*/, "").trim(), one = tcSec(t.replace(/\s+/g, ""));
        if (one != null) return { s: one, e: null };
        var m = /^(\d{1,2}:\d{1,2}(?::\d{1,2})?)\s*(?:-|–|—|إلى|الى|لـ|ل|to)\s*(\d{1,2}:\d{1,2}(?::\d{1,2})?)$/i.exec(t);
        if (!m) return null;
        var a = tcSec(m[1]), b = tcSec(m[2]);
        return a == null ? null : { s: a, e: b != null && b > a ? b : null };
    }
    function toEn(s) { return String(s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }); }

    // مفاتيح الملف من رابط الوكالة (حتى نلاقيه بالمجلد)
    function urlKeys(u) {
        var k = [], m, d = u;
        try { d = decodeURIComponent(u); } catch (e) {}
        // رويترز كونكت: معرّف الكليب مرمّز base64 بالرابط (dGFn… = «tag:reuters.com,…:newsml_…»)
        var b64 = d.match(/\/(dGFn[A-Za-z0-9_-]{16,})/g) || [];
        b64.forEach(function (x) {
            try {
                var dec = typeof atob === "function" ? atob(x.slice(1).replace(/-/g, "+").replace(/_/g, "/")) : Buffer.from(x.slice(1), "base64").toString("binary");
                d += " " + dec;
            } catch (e) {}
        });
        if ((m = /newsml_([A-Za-z0-9]+)/.exec(d))) {
            k.push(m[1]);
            // ملف رويترز بيجي باسم تاني للبادئة (RW… → LWD…، VA… → LVA001…) بس الرقم نفسه: منطابق عالرقم
            var core = m[1].replace(/^[A-Za-z]+/, "");
            core.length >= 10 && /\d{8}/.test(core) && k.push(core);
        }
        if ((m = /clip-(\d{5,})/.exec(d))) k.push(m[1]);
        if ((m = /doc-([a-z0-9]{5,})/i.exec(d))) k.push("doc-" + m[1], m[1]);
        if ((m = /afp\.com\.(\d{8}T\d{6}Z)/i.exec(d))) k.push(m[1]);
        if ((m = /\/(\d{6,})(?:[\/?#]|$)/.exec(d))) k.push(m[1]);
        if ((m = /shutterstock\.com\/[^?#]*?-(\d{6,})(?:[\/?#]|$)/i.exec(d))) k.push(m[1]);
        if ((m = /newsroom\.ap\.org\/.*?\/([0-9a-f]{32})(?:[\/?#]|$)/i.exec(d))) k.push(m[1]);
        if ((m = /drive\.google\.com\/file\/d\/([A-Za-z0-9_-]{20,})/.exec(d))) k.push(m[1]);
        // بدون تكرار
        return k.filter(function (x, i) { return k.indexOf(x) === i; });
    }
    function agency(u) {
        var h = String(u).replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\./, "").toLowerCase();
        if (/(^|\.)afp\.com$/.test(h)) return "afp";
        if (/reutersconnect\.com$|reuters\.com$/.test(h)) return "reuters";
        if (/shutterstock\.com$/.test(h)) return "sstk";
        if (/newsroom\.ap\.org$/.test(h)) return "ap";
        return h;
    }

    // ===== سكربت بدون أرقام ولا جدول: بلوكات نص مفصولة بأسطر فاضية، والرابط بسطره بالفراغ بين النصوص =====
    // (جدول من مستند انلصق كنص: الرابط بيطلع بنص الخلية جنب النصوص اللي بيغطيها). منحوّله لنفس شكل البلوكات المرقّمة:
    // - الرابط بيروح للنص الأقرب إله (أقل أسطر فاضية بيناتهم؛ تساوي = اللي قبله)
    // - نص بلا رابط بيكمّل على لقطة النص الأقرب إله (نفس الرابط، الوقت بيكمّل من وين وقف)
    // - «الثامب» = عنوان الثمبنيل، «الملخص» و«** ملاحظة» و«تعليق انستا» ما بينكتبوا، «ترنزيشن» = فاصل
    // - «[اسم](رابط)» تحت النص = صاحب الكلام (مصدر)، وسطر قصير قبل الرابط بعد فقرة الكلام = المصدر («بلدية غرونوبل»)
    var FREE_TITLE = /^(?:ال)?(?:[ثت]ا?مب(?:ن[يى]+ل)?|thumb(?:nail)?|عنوان\s*(?:ال)?[ثت]ا?مب(?:ن[يى]+ل)?)\s*[:：]?$/i,
        FREE_SKIPHEAD = /^(?:قصة\s*قصيرة|القصة\s*القصيرة|short\s*story)\s*[:：]?$/i,
        FREE_SUMMARY = /^(?:ال)?(?:ملخص|خلاصة|الفكرة|summary)\s*[:：]?$/i,
        FREE_TRANS = /^(?:ترانزيشن|ترنزيشن|ترانزشن|transition|فاصل|انتقال)\s*[:：]?$/i,
        FREE_LABEL = /^(?:اقتباس|تصريح|quote)\s*[:：]?$/i,
        FREE_DROP = /^(?:تعليق\s*(?:انستا|انستغرام|إنستغرام|انستجرام|فيسبوك|فيس|اكس|إكس|تويتر|تيك\s*توك|يوتيوب)?|\*\*.*)$/i,
        MD_LINK = /^\[([^\]]{1,60})\]\((https?:\/\/[^)\s]+)\)$/;
    function freeForm(raw) {
        var L = raw.map(clean), n = L.length, k, title = [];
        // الراس: «قصة قصيرة»، «الملخص» + فقرته، «الثامب» + سطوره، «** ملاحظة»
        var body = 0, sawHead = false;
        for (k = 0; k < n; k++) {
            var s0 = L[k];
            if (!s0) continue;
            if (FREE_SKIPHEAD.test(s0)) { sawHead = true; body = k + 1; continue; }
            if (FREE_SUMMARY.test(s0)) { sawHead = true; k++; while (k < n && !L[k]) k++; while (k < n && L[k]) k++; body = k; continue; }
            if (FREE_TITLE.test(s0)) { sawHead = true; k++; while (k < n && !L[k]) k++; while (k < n && L[k] && !URL_RE.test(L[k])) title.push(L[k++]); body = k; continue; }
            if (/^\*\*/.test(s0)) { body = k + 1; continue; }
            break;
        }
        if (!sawHead && !title.length) {
            // لازم يكون شكل البلوكات واضح: روابط بأسطر لحالها وأكتر من بلوك نص
            var urlN = L.filter(function (x) { return URL_RE.test(x); }).length;
            if (urlN < 2) return null;
        }
        // مجموعات: أسطر مفصولة بسطرين فاضيين أو أكتر (سطر فاضي واحد = نفس الفقرة)
        var groups = [], cur = null, blanks = 0;
        for (k = body; k < n; k++) {
            if (!L[k]) { blanks++; continue; }
            if (!cur || blanks >= 2) { cur = { lines: [], paras: [[]], gapBefore: cur ? blanks : 99 }; groups.push(cur); }
            else if (blanks === 1) cur.paras.push([]);
            cur.lines.push(L[k]), cur.paras[cur.paras.length - 1].push(L[k]);
            blanks = 0;
        }
        groups.forEach(function (g, gi) { g.gapAfter = gi + 1 < groups.length ? groups[gi + 1].gapBefore : 99; });
        var items = [];
        groups.forEach(function (g) {
            var urls = g.lines.filter(function (x) { return URL_RE.test(x); }), txt = [], src = "";
            if (g.lines.length === 1 && FREE_TRANS.test(g.lines[0])) return items.push({ trans: true, gb: g.gapBefore, ga: g.gapAfter });
            var paras = g.paras.map(function (pa) {
                return pa.filter(function (x) {
                    if (URL_RE.test(x) || FREE_LABEL.test(x) || FREE_DROP.test(x)) return false;
                    var md = MD_LINK.exec(x);
                    if (md) { src = src || md[1].trim(); return false; }
                    return true;
                });
            }).filter(function (pa) { return pa.length; });
            // سطر/سطرين قصار بفقرة لحالهم بعد فقرة الكلام وقبل الرابط = المصدر
            if (!src && urls.length && paras.length >= 2) {
                var lp = paras[paras.length - 1], lj = lp.join(" ");
                lp.length <= 2 && lj.split(/\s+/).length <= 4 && !/[.،,؟?!:"«»]/.test(lj) && (src = lj, paras.pop());
            }
            paras.forEach(function (pa) { txt = txt.concat(pa); });
            items.push({ txt: txt, url: urls[0] || "", alts: urls.slice(1), src: src, gb: g.gapBefore, ga: g.gapAfter });
        });
        // رابط لحاله ← للنص الأقرب
        var T = items.filter(function (x) { return x.txt && x.txt.length; });
        items.forEach(function (it, ix) {
            if (it.trans || (it.txt && it.txt.length) || !it.url) return;
            var pv = null, nx = null, a, gp = it.gb, gn = it.ga;
            for (a = ix - 1; a >= 0; a--) if (items[a].txt && items[a].txt.length) { pv = items[a]; break; } else gp += 99;
            for (a = ix + 1; a < items.length; a++) if (items[a].txt && items[a].txt.length) { nx = items[a]; break; } else gn += 99;
            var cand = gn < gp ? [nx, pv] : [pv, nx];
            for (a = 0; a < 2; a++) if (cand[a] && !cand[a].url) { cand[a].url = it.url; cand[a].alts = it.alts; return; }
            cand[0] && (cand[0].alts = (cand[0].alts || []).concat([it.url]));
        });
        // نص بلا رابط ← لقطة النص الأقرب (المسافة = الأسطر الفاضية + أي رابط بالنص)
        var dist = function (i0, i1) { var d = 0, lo = Math.min(i0, i1), hi = Math.max(i0, i1); for (var q = lo + 1; q <= hi; q++) d += items[q].gb + (q < hi ? 1 : 0); return d; };
        items.forEach(function (it, ix) {
            if (!it.txt || !it.txt.length || it.url) return;
            var best = null, bd = 1e9;
            for (var a = 0; a < items.length; a++) if (a !== ix && items[a].txt && items[a].txt.length && items[a].url) { var d0 = dist(a, ix) + (a > ix ? 0.5 : 0); d0 < bd && (bd = d0, best = items[a]); }
            best && (it.url = best.url, it.share = true);
        });
        var out = [], no = 0;
        title.length && out.push("عنوان ثمبنيل", title.join("\n"), "");
        items.forEach(function (it) {
            if (it.trans) { out.push(String(++no), "فاصل"); return; }
            if (!it.txt || !it.txt.length) return;
            out.push(String(++no));
            out = out.concat(it.txt);
            it.src && out.push("المصدر: " + it.src);
            it.url && out.push(it.url + (it.share ? " #متابعة" : ""));
            (it.alts || []).forEach(function (u) { out.push(u); });
        });
        return no ? out.join("\n") : null;
    }

    function parse(text) {
        var raw0 = String(text || "").split(/\r?\n/);
        // ما في ولا رقم بلوك ولا عناوين جدول ← يمكن يكون الشكل الحر
        if (!raw0.some(function (x) { return NUM_RE.test(toEn(clean(x))); }) && !raw0.some(function (x) { return HEAD_RE.test(clean(x)); })) {
            var ff = freeForm(raw0);
            if (ff) { var P0 = parse(ff); P0.free = true; return P0; }
        }
        var rowsMode = raw0.some(function (x) { return clean(x) === "#صفوف"; });
        if (rowsMode) raw0 = raw0.filter(function (x) { return clean(x) !== "#صفوف"; });
        var raw = raw0, lines = [], i;
        for (i = 0; i < raw.length; i++) lines.push(clean(raw[i]));
        var out = { title: [], blocks: [], segs: [] }, body = 0;
        // عنوان الثمبنيل: الأسطر تحت «عنوان ثمبنيل» لحد أول عنوان جدول
        for (i = 0; i < lines.length; i++) {
            if (!out.title.length && (/^(ال)?عنوان\s*((ال)?(ثمبنيل|ثمبنييل|ثمبنال|الصورة|thumbnail))?\s*(ال)?(مقترح|المقترح)?\s*:?$/i.test(lines[i]) || FREE_TITLE.test(lines[i]))) {
                for (var j = i + 1; j < lines.length && !HEAD_RE.test(lines[j]) && !NUM_RE.test(toEn(lines[j])) && !/^(ال)?(كابشن|caption)\s*:?$/i.test(lines[j]) && !FREE_SUMMARY.test(lines[j]); j++) if (lines[j] && !/^\*\*/.test(lines[j])) out.title.push(lines[j]);
            }
            if (!out.caption && /^(ال)?(كابشن|caption)\s*:?$/i.test(lines[i])) {
                for (var j2 = i + 1; j2 < lines.length && !lines[j2]; j2++);
                lines[j2] && !/^(ال)?عنوان/.test(lines[j2]) && (out.caption = lines[j2]);
            }
            if (HEAD_RE.test(lines[i])) body = i + 1;
        }
        // ما في عناوين جدول: من أول رقم لحاله
        if (!body) for (i = 0; i < lines.length; i++) if (NUM_RE.test(toEn(lines[i]))) { body = i; break; }
        var blk = null, seg = null, tgt = null;
        function newSeg() {
            seg = { block: blk.n, sub: blk.segs.length, lines: [], src: "", url: "", tc: null, tcEnd: null, tcText: "", notes: [] };
            blk.segs.push(seg); tgt = seg;
            return seg;
        }
        for (i = body; i < lines.length; i++) {
            var s = lines[i];
            if (!s || HEAD_RE.test(s)) continue;
            if (/^المصادر\s*:?$/.test(s)) break;
            if (NUM_RE.test(toEn(s))) { blk = { n: parseInt(toEn(s), 10), segs: [], skip: false }; out.blocks.push(blk); seg = null; continue; }
            if (!blk) continue;
            if (SKIP_RE.test(s)) { blk.skip = true; continue; }
            if (INSERT_RE.test(s) && !blk.segs.length) { newSeg().insert = true; continue; }
            if (INT_RE.test(s)) { blk.int = true; continue; }
            var gm = GUEST_RE.exec(s), gt = GTITLE_RE.exec(s);
            if (gm || gt) {
                blk.guest = blk.guest || { name: "", title: "" };
                if (gt) blk.guest.title = gt[2].trim();
                else {
                    var gv = gm[3].trim(), sp = /^(.+?)\s+[-–—|]\s+(.+)$/.exec(gv);
                    sp ? (blk.guest.name = sp[1].trim(), blk.guest.title = blk.guest.title || sp[2].trim()) : (blk.guest.name = gv);
                }
                continue;
            }
            if (NOTE_RE.test(s) && blk.segs.length) {
                var nsg = seg || blk.segs[blk.segs.length - 1], nd = /^(\d+)\s*(?:ثواني|ثانية|ثوان)(?:\s|$)/.exec(toEn(s)), ns = /^(?:ووضع|وضع|ضع)\s+(?:قناة\s+|موقع\s+|صحيفة\s+)?(.+?)\s+(?:كمصدر|مصدر)$/.exec(s);
                nsg.notes.push(s), blk.noteLast = !0;
                nd && (nsg.durHint = +nd[1]);
                ns && !nsg.src && (nsg.src = ns[1].trim());
                continue
            }
            var srcLn = /^(?:ال)?مصدر\s*[:：]\s*(.+)$/.exec(s);
            if (srcLn && seg && seg.lines.length && !seg.url) { seg.src = srcLn[1].trim(); continue; }
            if (URL_RE.test(s)) {
                var shareU = /\s#متابعة$/.test(s);
                if (shareU && (!seg || seg.url)) { newSeg(); }
                if (shareU) { seg.url = s.split(/\s+/)[0]; seg.share = true; tgt = seg; continue; }
                // رابط بعد ملاحظة («يمكن الاستفادة من الصورة بهالرابط») = لقطة بديلة لنفس النص
                if (blk.noteLast && seg && seg.url && seg.lines.length) { blk.noteLast = false; (seg.alts = seg.alts || []).push(tgt = { url: s.split(/\s+/)[0], tc: null, tcEnd: null, tcText: "" }); continue; }
                // رابط تاني لنفس النص (بدون نص جديد بيناتهم) = لقطة تانية لنفس الجملة، مش مقطع فاضي
                if (seg && seg.url && seg.lines.length) { (seg.alts = seg.alts || []).push(tgt = { url: s.split(/\s+/)[0], tc: null, tcEnd: null, tcText: "" }); continue; }
                if (!seg || seg.url) newSeg();
                seg.url = s.split(/\s+/)[0]; tgt = seg;
                continue;
            }
            var tr = tcRange(s);
            if (tr) {
                if (!seg) newSeg();
                // التايم كود لآخر رابط قبله
                var tt = tgt || seg;
                if (tt.tc == null) { tt.tc = tr.s; tt.tcEnd = tr.e; tt.tcText = s; }
                // «00.16» بسطر و«00.26» بالسطر اللي بعده = من … لـ …
                else if (tt.tcEnd == null && tr.e == null && tr.s > tt.tc) { tt.tcEnd = tr.s; tt.tcText += " - " + s; }
                continue;
            }
            var src = srcOf(s);
            if (src && seg && !seg.url && seg.tc == null && seg.lines.length) { seg.src = src; continue; }
            blk.noteLast = false;
            if (!seg || seg.url || seg.tc != null || seg.alts) newSeg();
            seg.lines.push(s);
        }
        // صفوف جدول بلا ترقيم: نص بلا رابط بيكمّل لقطة النص اللي قبله (نفس الفيديو، من وين وقف)
        if (rowsMode) {
            out.free = true;
            var lastU = "";
            out.blocks.forEach(function (b) { b.segs.forEach(function (x) { if (x.url) lastU = x.url; else if (lastU && x.lines.length) { x.url = lastU; x.share = true; } }); });
        }
        var alt = 0, brk = false, prevMain = "", lastU = "";
        out.blocks.forEach(function (b) {
            // مقابلة: البلوك اللي قبله بيخلص بـ«:» («والرئيس أحمد الشرع يعلق بتأثر:») أو مكتوب «مقابلة»
            var m0 = b.segs.filter(function (x) { return x.lines.length; })[0];
            if (m0 && !b.skip && (b.int || /[:：]\s*$/.test(prevMain))) b.int = true;
            m0 && (prevMain = m0.lines.join(" "));
            // «فاصل»: ما بينكتب، بس النص اللي بعده بيبلّش بفلاش الانتقال تبع القالب
            if (b.skip && !b.segs.some(function (x) { return x.lines.length; })) { brk = true; return; }
            b.segs.forEach(function (x, k) {
                if (!x.lines.length && !(x.insert && x.url)) return;
                // نص بلا رابط وإله تايم كود = بيكمّل الفيديو اللي قبله (نفس الرابط من وين المحرر حدد)
                if (!x.url && x.tc != null && lastU) { x.url = lastU; x.inherited = !0 }
                x.url && !x.inherited && (lastU = x.url);
                if (x.insert) { x.role = "int"; x.guest = null; x.text = ""; x.agency = agency(x.url); x.keys = urlKeys(x.url); brk && (x.brk = !0, brk = !1); out.segs.push(x); return }
                x.role = k === 0 ? (b.int ? "int" : alt++ % 2 === 0 ? "strap" : "line") : "hl";
                if (k === 0 && b.int) { x.guest = b.guest && b.guest.name ? b.guest : null; x.lines = x.lines.map(function (l) { return l.replace(/^[«"“]+|[»"”]+$/g, ""); }); }
                x.agency = x.url ? agency(x.url) : "";
                x.keys = x.url ? urlKeys(x.url) : [];
                (x.alts || []).forEach(function (a) { a.agency = agency(a.url); a.keys = urlKeys(a.url); });
                x.text = x.lines.join(" ");
                if (brk) { x.brk = true; brk = false; }
                out.segs.push(x);
            });
            // «ترانزيشن» بعد نص البلوك = فلاش الانتقال قبل البلوك اللي بعده
            b.skip && b.segs.some(function (x) { return x.lines.length }) && (brk = true);
        });
        return out;
    }
    // ملاحظة: «#صفوف» بيحطها قارئ الجدول (gdoc.js) لما عمود الترقيم فاضي

    // مدة القراءة لمشاهد عادي: ثانية وشوي للدخول والخروج + كلمتين ونص بالثانية، أقل شي 3 ثواني
    function readSec(text) {
        var w = String(text || "").trim().split(/\s+/).filter(Boolean).length;
        return Math.max(3, Math.round((1.2 + w / 2.5) * 10) / 10);
    }

    // أسطر الستراب/اللاين: زي ما هي بالسكربت؛ إذا أكتر من 3 منوزّعها على 3 بالتوازن
    function strapLines(lines, max) {
        max = max || 3;
        var ls = lines.slice(), LONG = 24, all = ls.join(" ");
        // سطر أطول من عرض الستراب بينكسر لحاله بدون خلفية: منعيد توزيع النص كله
        if (ls.length <= max && !ls.some(function (l) { return l.length > LONG; })) return ls;
        return balance(all.split(" "), Math.min(max, Math.max(ls.length > max ? max : ls.length, Math.ceil(all.length / 22))));
    }
    // أفضل قسمة لـ n أسطر: أقل فرق بين أطول وأقصر سطر، وما منقص بعد حرف جر/عطف
    var WEAK = /^(في|من|إلى|الى|على|عن|مع|و|أو|او|لا|لم|لن|قد|أن|إن|ان|التي|الذي|بين|حتى|منذ)$/;
    function balance(words, n) {
        if (n <= 1 || words.length <= 1) return [words.join(" ")];
        n = Math.min(n, words.length);
        var best = null, bestScore = 1e9;
        function score(ls) {
            var lens = ls.map(function (l) { return l.length; });
            var sc = Math.max.apply(null, lens) - Math.min.apply(null, lens);
            ls.forEach(function (l, k) { if (k < ls.length - 1 && WEAK.test(l.split(" ").pop())) sc += 40; });
            return sc;
        }
        (function rec(start, left, acc) {
            if (left === 1) {
                var ls = acc.concat([words.slice(start).join(" ")]), sc = score(ls);
                if (sc < bestScore) { bestScore = sc; best = ls; }
                return;
            }
            for (var k = start + 1; k <= words.length - left + 1; k++) rec(k, left - 1, acc.concat([words.slice(start, k).join(" ")]));
        })(0, n, []);
        return best;
    }

    // الهايلايت قطعة وحدة دايماً (سطر واحد بالموقرت) — ما في هايلايتين فوق بعض.
    // النص الطويل بينقسم لهايلايتين ورا بعض (needSplit)، مش فوق بعض
    var HL_MAX = 22, HL_ONE = 32;
    function hlLines(lines) {
        return [lines.join(" ").replace(/\s+/g, " ").trim()];
    }
    // نص طويل ما بيساعه موقرت واحد → صفّين (لقطتين) متل ما المحرر بيعمل
    function needSplit(role, lines) {
        var all = lines.join(" ");
        if (role === "hl") return all.length > HL_ONE;
        // ستراب/لاين طويل أكتر من اللازم → سلايدين ورا بعض
        return all.replace(/\s+/g, " ").length > SPLIT_AT;
    }
    var SPLIT_AT = 50;
    // نص طويل → نصّين: أقرب قص للنص بمكان طبيعي («…وزارة الخزانة الأمريكية | إلى…»):
    // ما منقص بعد حرف جر/عطف، ولا بين اسم والمضاف إليه أو صفته، ولا بعد رقم. سطر جديد بالسكربت = مكان مفضّل
    function splitHalves(lines) {
        var words = [], brk = {};
        lines.forEach(function (l, li) { String(l).split(/\s+/).filter(Boolean).forEach(function (w) { words.push(w); }); li < lines.length - 1 && (brk[words.length] = 1); });
        if (words.length < 2) return [lines.slice(), []].filter(function (x) { return x.length; });
        var nrm = function (w) { return String(w || "").replace(/[ً-ْٰـ]/g, "").replace(/[أإآ]/g, "ا").replace(/[^؀-ۿA-Za-z0-9%]/g, ""); };
        var tot = words.join(" ").length, best = 1, bs = 1e9;
        for (var k = 1; k < words.length; k++) {
            var L = words.slice(0, k).join(" ").length, a = words[k - 1], b = words[k], al = nrm(a), bf = nrm(b), sc = Math.abs(L - (tot - L - 1));
            /[،,.؛;:!?؟]["»”]?$/.test(a) && (sc -= 14);
            WEAK.test(al) && (sc += 40);
            /^(اكثر|اقل|نحو|حوالي|بنسبة|لمن|ممن|كل|بعض|هذا|هذه|ذلك|تلك|عدد|ابرز)$/.test(al) && (sc += 30);
            /^\d/.test(al) && !/^(و|ب|ل|في|من|على|الى|عن)/.test(bf) && (sc += 30);
            // «وزارة | الخزانة»، «الخزانة | الأمريكية»: إضافة أو صفة
            /^ال/.test(bf) && !/^(التي|الذي|الذين|اللواتي|اللاتي)$/.test(bf) && (sc += /^ال/.test(al) || /ة$|ات$/.test(al) ? 30 : 12);
            /ة$/.test(al) && !/^ال/.test(bf) && /(ية|ة)$/.test(bf) && (sc += 30);
            /ً$|اً$/.test(b) && (sc += 24);
            // «ناقلة نفط | إيرانية»: صفة نسبة بتلحق الاسم
            !/^(ال|و|ب|ل|ف)/.test(bf) && /ية$/.test(bf) && (sc += 26);
            // «ناقلة | نفط»: إضافة نكرة
            /ة$/.test(al) && !/^(ال|و|ب|ل|ف|ك)/.test(bf) && !/^(في|من|على|الى|عن|مع|قبالة|بعد|قبل|خلال|منذ|حيث|التي|الذي)$/.test(bf) && (sc += 20);
            // بداية طبيعية للنص التاني
            /^(و\S{2,}|في|من|الى|على|عن|مع|بعد|قبل|خلال|منذ|حيث|التي|الذي|الذين|لكن|بينما|عندما|إلى)$/.test(bf) && (sc -= 8);
            brk[k] && (sc -= 10);
            sc < bs && (bs = sc, best = k);
        }
        var A = words.slice(0, best).join(" "), B = words.slice(best).join(" ");
        return [[A], [B]];
    }

    g.SubStory = { hlLines: hlLines, needSplit: needSplit, splitHalves: splitHalves, balance: balance,  parse: parse, readSec: readSec, strapLines: strapLines, urlKeys: urlKeys, agency: agency };
})(typeof window !== "undefined" ? window : this);
