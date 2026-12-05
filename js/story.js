// قارئ سكربت «القصة القصيرة» (بدون تعليق صوتي): بلوكات مرقّمة، كل بلوك فيه مقطع أو أكتر،
// وكل مقطع = أسطر نص + (مصدر اختياري) + رابط خامة + تايم كود (نقطة البداية بالفيديو).
// أول مقطع بالبلوك = النص الأساسي (ستراب / تكست لاين بالتناوب)، والمقاطع اللي بعده بدون رقم = هايلايت.
// «فاصل» ما بينكتب ولا بيعمل شي. كل حقل بياخد قيمته من مكانه بس، بدون تخمين.
(function (g) {
    "use strict";
    var URL_RE = /^https?:\/\/\S+/i,
        TC_RE = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?$/,
        NUM_RE = /^[\d٠-٩]{1,3}[.)-]?$/,
        HEAD_RE = /^(النص|الخامة البصرية|الخامات البصرية|ملاحظات|الملاحظات)$/,
        SKIP_RE = /^فاصل$/,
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
    function toEn(s) { return String(s).replace(/[٠-٩]/g, function (c) { return c.charCodeAt(0) - 1632; }); }

    // مفاتيح الملف من رابط الوكالة (حتى نلاقيه بالمجلد)
    function urlKeys(u) {
        var k = [], m, d = u;
        try { d = decodeURIComponent(u); } catch (e) {}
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
        return k;
    }
    function agency(u) {
        var h = String(u).replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\./, "").toLowerCase();
        if (/(^|\.)afp\.com$/.test(h)) return "afp";
        if (/reutersconnect\.com$|reuters\.com$/.test(h)) return "reuters";
        if (/shutterstock\.com$/.test(h)) return "sstk";
        if (/newsroom\.ap\.org$/.test(h)) return "ap";
        return h;
    }

    function parse(text) {
        var raw = String(text || "").split(/\r?\n/), lines = [], i;
        for (i = 0; i < raw.length; i++) lines.push(clean(raw[i]));
        var out = { title: [], blocks: [], segs: [] }, body = 0;
        // عنوان الثمبنيل: الأسطر تحت «عنوان ثمبنيل» لحد أول عنوان جدول
        for (i = 0; i < lines.length; i++) {
            if (/^عنوان\s*(ال)?(ثمبنيل|ثمبنييل|الصورة|thumbnail)\s*:?$/i.test(lines[i])) {
                for (var j = i + 1; j < lines.length && !HEAD_RE.test(lines[j]) && !NUM_RE.test(toEn(lines[j])); j++) if (lines[j]) out.title.push(lines[j]);
            }
            if (HEAD_RE.test(lines[i])) body = i + 1;
        }
        // ما في عناوين جدول: من أول رقم لحاله
        if (!body) for (i = 0; i < lines.length; i++) if (NUM_RE.test(toEn(lines[i]))) { body = i; break; }
        var blk = null, seg = null;
        function newSeg() {
            seg = { block: blk.n, sub: blk.segs.length, lines: [], src: "", url: "", tc: null, tcText: "" };
            blk.segs.push(seg);
            return seg;
        }
        for (i = body; i < lines.length; i++) {
            var s = lines[i];
            if (!s || HEAD_RE.test(s)) continue;
            if (/^المصادر\s*:?$/.test(s)) break;
            if (NUM_RE.test(toEn(s))) { blk = { n: parseInt(toEn(s), 10), segs: [], skip: false }; out.blocks.push(blk); seg = null; continue; }
            if (!blk) continue;
            if (SKIP_RE.test(s)) { blk.skip = true; continue; }
            if (URL_RE.test(s)) {
                if (!seg || seg.url) newSeg();
                seg.url = s.split(/\s+/)[0];
                continue;
            }
            var tc = tcSec(toEn(s).replace(/\s+/g, ""));
            if (tc != null) {
                if (!seg) newSeg();
                if (seg.tc == null) { seg.tc = tc; seg.tcText = s; }
                continue;
            }
            var src = srcOf(s);
            if (src && seg && !seg.url && seg.tc == null && seg.lines.length) { seg.src = src; continue; }
            if (!seg || seg.url || seg.tc != null) newSeg();
            seg.lines.push(s);
        }
        var alt = 0, brk = false;
        out.blocks.forEach(function (b) {
            // «فاصل»: ما بينكتب، بس النص اللي بعده بيبلّش بفلاش الانتقال تبع القالب
            if (b.skip && !b.segs.some(function (x) { return x.lines.length; })) { brk = true; return; }
            b.segs.forEach(function (x, k) {
                if (!x.lines.length) return;
                x.role = k === 0 ? (alt++ % 2 === 0 ? "strap" : "line") : "hl";
                x.agency = x.url ? agency(x.url) : "";
                x.keys = x.url ? urlKeys(x.url) : [];
                x.text = x.lines.join(" ");
                if (brk) { x.brk = true; brk = false; }
                out.segs.push(x);
            });
        });
        return out;
    }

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

    // الهايلايت سطر واحد بالموقرت؛ سطرين = هايلايتين فوق بعض (متل شغل المحرر). أكتر من سطرين منوزّعهم على اتنين
    var HL_MAX = 22;
    function hlLines(lines) {
        var all = lines.join(" ");
        if (lines.length === 1 && all.length <= HL_MAX) return [all];
        if (lines.length === 2 && lines[0].length <= HL_MAX + 4 && lines[1].length <= HL_MAX + 4) return lines.slice();
        return balance(all.split(" "), 2);
    }
    // نص طويل ما بيساعه موقرت واحد → صفّين (لقطتين) متل ما المحرر بيعمل
    function needSplit(role, lines) {
        var all = lines.join(" ");
        if (role === "hl") return all.length > HL_MAX * 2;
        return all.length > 60 && lines.some(function (l) { return l.length > 24; });
    }
    function splitHalves(lines) {
        if (lines.length >= 2) {
            var best = 1, bd = 1e9, tot = lines.join(" ").length;
            for (var k = 1; k < lines.length; k++) { var d = Math.abs(lines.slice(0, k).join(" ").length - tot / 2); if (d < bd) { bd = d; best = k; } }
            return [lines.slice(0, best), lines.slice(best)];
        }
        var h = balance(lines[0].split(" "), 2);
        return [[h[0]], [h[1]]];
    }

    g.SubStory = { hlLines: hlLines, needSplit: needSplit, splitHalves: splitHalves, balance: balance,  parse: parse, readSec: readSec, strapLines: strapLines, urlKeys: urlKeys, agency: agency };
})(typeof window !== "undefined" ? window : this);
