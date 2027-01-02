! function (g) {
    "use strict";

    var LABELS = [
        ["title", /^(?:(?:ال)?[ثت][اأ]?مب?ـ?ني?ل|الصورة\s*المصغرة|Thumb(?:nail)?)(?:\s*(?:و|and|&)?\s*(?:ال)?(?:عنوان\s*(?:ال)?رئيس[يى]|Main\s*title|Headline|Title)?)?$|^(?:العنوان\s*الرئيسي|العنوان\s*الرئيسى|عنوان\s*رئيسي|الرئيسي|العنوان|عنوان|Main\s*title|Headline|Title|H1)$/i],
        ["sub", /^(?:العنوان\s*الفرعي|العنوان\s*الفرعى|عنوان\s*فرعي|عنوان\s*ثانوي|الفرعي|Sub\s*-?\s*title|Sub\s*-?\s*heading|Subhead(?:ing)?|H2)$/i],
        ["src", /^(?:(?:ال)?مصدر|Source)$/i],
        ["loc", /^(?:الموقع|موقع|المكان|مكان|اللوكيشن|لوكيشن|المدينة|Location|Place)$/i],
        ["link", /^(?:رابط\s*الفيديو|الرابط|رابط|اللينك|لينك|الخامة|Video\s*link|Video|Link|URL)$/i],
        ["speaker", /^(?:المتحدثة|المتحدث|المتكلمة|المتكلم|الضيفة|الضيف|الاسم|الشخصية|اسم\s*(?:الضيف(?:ة)?|المتحدث(?:ة)?|الشخص|الشخصية)|Speaker|Guest(?:\s*name)?|Name)(?:\s*(?:و|and|&)\s*(?:ال)?(?:صفت?(?:ه|ها)?|صفة|منصب(?:ه|ها)?|وظيفت?(?:ه|ها)?|Title|Position))?$/i],
        ["gtitle", /^(?:الصفة|صفته|صفتها|صفة\s*(?:الضيف(?:ة)?|المتحدث(?:ة)?)|المنصب|منصبه|منصبها|الوظيفة|المسمى(?:\s*الوظيفي)?|التعريف|Position|Job\s*title|Role)$/i],
        ["desc", /^(?:ال)?(?:توصيف|ملاحظات|ملاحظ[ةه]|Description|Notes?)$/i],
        ["caption", /^(?:الكابشن|كابشن|Caption)$/i],
        ["sabtitle", /^(?:ال)?(?:سابتيتل|ساب\s*تايتل|سب\s*تايتل|سبتايتل)$|^Subtitle$/i]
    ];
    var HOOK_RE = /^هوك\s*:?\s*$|^Hook\s*:?\s*$/i;
    var BULLET_RE = /^[-–—]\s*$/;
    var SKIP = /^#?\s*(?:فيديو|Video)\s*#?$/i;
    // a "mm:ss – mm:ss" range header is sometimes followed, on the same line, by "— SpeakerName"
    // (e.g. "11:55 – 12:02 — المحاور") — that trailing bit is just who's talking, not part of the range.
    // The last cue of a clip sometimes has no real end timestamp and writes "نهاية المقطع"/"end" instead —
    // toSec() already returns null for that non-numeric text, so the normal "no explicit end, estimate
    // from word count" fallback below picks it up automatically.
    var RANGE_RE = /^(\d{1,2}(?::\d{2}){0,2})\s*(?:[-–—~]|الى|إلى|حتى)\s*(\d{1,2}(?::\d{2}){0,2}|نهاية(?:\s*(?:المقطع|الفيديو|السؤال))?|end(?:\s*of\s*(?:clip|video))?)(?:\s*[-–—]\s*\S.*)?$/i;
    var TS_RE = /^(\d{1,2}(?::\d{2}){1,2})(?:[.,]\d+)?$/;
    // some editors write "mm:ss <text>" on one line instead of the timestamp alone on its own line.
    var TS_TEXT_RE = /^(\d{1,2}(?::\d{2}){1,2})(?:[.,]\d+)?\s+(\S.*)$/;
    // "mm:ss - mm:ss: text" — a range and its already-translated Arabic text combined on one line (no
    // separate original-language line at all, since the editor typed the exact times by hand).
    var RANGE_TEXT_RE = /^(\d{1,2}(?::\d{2}){0,2})\s*(?:[-–—~]|الى|إلى|حتى)\s*(\d{1,2}(?::\d{2}){0,2})\s*[:：]\s*(\S.*)$/;
    // letters unique to Farsi/Urdu/Pashto (پ چ ژ گ) that never appear in standard Arabic — a line that
    // has them is the original spoken language, not the Arabic translation, even though it's written
    // in Arabic script too. Combined with a Latin-letter check this tells "original language line(s)
    // to discard" apart from "Arabic translation line(s) to keep" regardless of which language the
    // guest actually spoke (English, Farsi, or anything else).
    var FARSI_MARK_RE = /[پچژگ]/;


    // ===== تنظيف سطور السابتيتل: عربي بس، بدون تايم كود ولا اسم لغة =====
    // أرقام هندية/فارسية ← إنجليزية حتى التايم كود يتعرّف
    function normDigits(s) {
        return String(s).replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x660); })
            .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x6F0); });
    }
    // حروف موجودة بالفارسي/الأردو/الكردي ومش بالعربي الفصيح
    var NON_AR_ARABIC_SCRIPT = /[پچژگکیڈٹڑںےۀۓ‌]/;
    // حروف لغات تانية (لاتيني، عبري، كيريلي، يوناني، أرمني، هندي، صيني/ياباني/كوري…)
    var FOREIGN_LETTER = /[A-Za-zÀ-ɏͰ-ϿЀ-ӿ԰-֏֐-׿ऀ-ॿ぀-ヿ一-鿿가-힯]/;
    var AR_LETTER = /[ء-يٱ-ٳ]/g;
    // تايم كود: 0:12 / 00:12 / 1:02:03 / 00:00:14:12 (فريمات) / مع كسور ثواني، وممكن بين [] أو ()
    var TC = "\\d{1,2}(?::\\d{2}){1,3}(?:[.,]\\d{1,3})?";
    var TC_TOKEN_RE = new RegExp("[\\[(]?\\s*(" + TC + ")\\s*[\\])]?", "g");
    var TC_RANGE_RE = new RegExp("[\\[(]?\\s*(" + TC + ")\\s*[\\])]?\\s*(?:-->|->|=>|[→⟶⇒➝➔]|[-–—~]|الى|إلى|حتى|to)\\s*[\\[(]?\\s*(" + TC + "|نهاية(?:\\s*(?:المقطع|الفيديو|السؤال))?|end(?:\\s*of\\s*(?:clip|video))?)\\s*[\\])]?", "gi");
    // سطر توقيت بشكل ملفات الترجمة (SRT): «00:00:03,800 → 00:00:08,200» / «-->» — بداية جملة سابتيتل حتى لو ما في عنوان «السابتيتل»
    var CUE_RE = new RegExp("^[\\[(]?\\s*" + TC + "\\s*[\\])]?\\s*(?:-->|->|=>|[→⟶⇒➝➔])|^[\\[(]?\\s*\\d{1,2}(?::\\d{2}){2}[.,]\\d{1,3}\\s*[\\])]?\\s*[-–—~]");
    // ===== توحيد كتابات التايم كود عند المحررين قبل القراءة =====
    // «من 00 02 إلى 00 04» · «00.02 - 00.04» · «00،02» · «من الثانية 3 إلى 7» · «3ث - 7ث» · «(0:03 ← 0:07)» · «0:03 لـ 0:07»
    // كلها بتصير «00:02 - 00:04 » بأول السطر. نهاية ناقصة («إلى 00 أي…») = بداية بس.
    var TCN = "(\\d{1,2})(?:\\s*[:.،,٫]\\s*|\\s+)(\\d{2})(?:(?:\\s*[:.،,٫]\\s*)(\\d{2}))?";
    var TC_SEP = "(?:إلى|الى|إلي|حتى|لـ|لِ|to|-|–|—|~|→|←|-->|->|<-|\\/)";
    var TCN_RANGE_RE = new RegExp("^[\\[(«]?\\s*(?:من\\s*(?:ال)?(?:دقيقة|ثانية)?\\s*)?" + TCN + "\\s*[\\])»]?\\s*" + TC_SEP + "\\s*[\\[(«]?\\s*(?:(?:ال)?(?:دقيقة|ثانية)\\s*)?(\\d{1,2})(?:(?:\\s*[:.،,٫]\\s*|\\s+)(\\d{2})(?:(?:\\s*[:.،,٫]\\s*)(\\d{2}))?)?\\s*[\\])»]?(?=\\s|$|[:：\\-–—|｜])");
    var SEC_RANGE_RE = /^[\[(«]?\s*(?:من\s*)?(?:ال)?(?:ثانية|ث)?\s*(\d{1,3})\s*(?:ث|ثانية|ثواني|s|sec)?\s*(?:إلى|الى|حتى|لـ|-|–|—|~|→|←)\s*(?:ال)?(?:ثانية|ث)?\s*(\d{1,3})\s*(?:ث|ثانية|ثواني|s|sec)\s*[\])»]?(?=\s|$|[:：\-–—|｜])/i;
    // «من الثانية 3 إلى 7» (كلمة «الثانية» قبل الرقم بدل «ث» بعده)
    var SEC_RANGE2_RE = /^[\[(«]?\s*(?:من\s*)?(?:ال)?ثانية\s*(\d{1,3})\s*(?:إلى|الى|حتى|لـ|-|–|—|~|→|←)\s*(?:ال)?(?:ثانية\s*)?(\d{1,3})\s*[\])»]?(?=\s|$|[:：\-–—])/;
    function tc2(a, b, c) { var p2 = function (x) { return ("0" + x).slice(-2); }; return c != null ? p2(a) + ":" + b + ":" + c : p2(a) + ":" + b; }
    function normTcLine(ln) {
        var m = TCN_RANGE_RE.exec(ln);
        if (m) {
            var st = tc2(m[1], m[2], m[3]), en = m[5] != null ? tc2(m[4], m[5], m[6]) : null;
            // «إلى 00 أي…»: رقم واحد بعد «إلى» ووراه كلام = النهاية ناقصة
            return st + (en ? " - " + en : "") + " " + ln.slice(m[0].length).replace(/^[\s:：]+/, "");
        }
        var s2 = SEC_RANGE_RE.exec(ln) || SEC_RANGE2_RE.exec(ln);
        if (s2) return tc2(Math.floor(+s2[1] / 60), ("0" + (+s2[1] % 60)).slice(-2)) + " - " + tc2(Math.floor(+s2[2] / 60), ("0" + (+s2[2] % 60)).slice(-2)) + " " + ln.slice(s2[0].length).replace(/^[\s:：]+/, "");
        // «من 00:05» / «من الثانية 00:05» لحالها قبل النص
        return ln.replace(/^(?:من|منذ)\s*(?:(?:ال)?(?:دقيقة|ثانية)\s*)?(?=\d{1,2}\s*[:.]\s*\d{2})/, "");
    }
    function tcSec(s) {
        var p = String(s).replace(",", ".").split(":").map(Number);
        if (p.some(isNaN)) return null;
        if (p.length === 4) return p[0] * 3600 + p[1] * 60 + p[2] + p[3] / 25; // hh:mm:ss:ff
        return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p[0] * 60 + p[1];
    }
    // أسماء اللغات (عربي وإنجليزي) — سطر كله «اللغة» أو «بالفرنسية» أو «(English)» أو «الضيف يتحدث بالعبرية» مش ترجمة
    var LANG_AR = "(?:ال|بال|ب|لل)?(?:[اإ]نجليز|[اإ]نكليز|فرنس|عبر|فارس|ترك|روس|[أا]لمان|[إا]سبان|[إا]يطال|صين|يابان|كور|[أا]وكران|[أا]رد|كرد|هند|برتغال|يونان|عرب|عبران|بشتو|سويد|هولند|بولند|أذر|اذر|أرمن|ارمن|جورج|ملاو|[إا]ندونيس|سواحل|أمهر|امهر|صومال)(?:ي|ية|يه|ى|يّة)";
    var LANG_EN = "(?:English|French|Hebrew|Persian|Farsi|Turkish|Russian|German|Spanish|Italian|Chinese|Mandarin|Japanese|Korean|Ukrainian|Urdu|Kurdish|Hindi|Portuguese|Greek|Arabic|Pashto|Swedish|Dutch|Polish|Indonesian|Malay|Swahili|Amharic|Somali)";
    var LANG_FILLER = "(?:اللغة|لغة|باللغة|بلغة|الضيف|الضيفة|المتحدث|المتحدثة|يتحدث|تتحدث|يتكلم|تتكلم|يحكي|تحكي|الحديث|الكلام|النص|الأصلي|الاصلي|الأصل|الاصل|الترجمة|ترجمة|مترجم|مترجمة|من|عن|إلى|الى|language|original|translation|in|speaking|speaks|spoken|audio|lang)";
    var LANG_LINE_RE = new RegExp("^(?:\\s|[()\\[\\]:：\\-–—*#.،,/|]|" + LANG_FILLER + "|" + LANG_AR + "|" + LANG_EN + ")+$", "i");
    var LANG_HAS_RE = new RegExp(LANG_AR + "|\\b" + LANG_EN + "\\b|اللغة|لغة|language|original|الأصل|الاصل", "i");
    function isLangLine(s) { var t = String(s).trim(); return !!t && LANG_HAS_RE.test(t) && LANG_LINE_RE.test(t); }
    // «الترجمة:» / «العربية:» / «Arabic:» قبل النص العربي — منشيلها ومنخلّي النص
    var AR_PREFIX_RE = /^\s*(?:الترجمة|ترجمة|العربية|عربي|بالعربية|النص\s*العربي|Arabic|Translation)\s*[:：\-–—]\s*/i;
    // «إنگلترا» «گوتيريش» جوّا جملة عربية: حرف واحد دخيل بكلمة أو كلمتين مش لغة تانية
    var LOAN_CH = /[پچژگڤ]/g, FA_WORD = /(?:^|\s)(?:است|این|اين|که|كه|را|های|هاي|برای|براي|شما|ما|می|نمی|نمي|خود|یک|يک|آنها|اگر|هست|کرد|شده|بود|ہے|کے|کی|میں|اور)(?=\s|$)/;
    function loanLine(s) {
        var t = String(s);
        if (!NON_AR_ARABIC_SCRIPT.test(t) || NON_AR_ARABIC_SCRIPT.test(t.replace(LOAN_CH, "")) || FA_WORD.test(t)) return false;
        var ws = t.split(/\s+/).filter(function (w) { return /[\u0621-\u064A]/.test(w); }), k = ws.filter(function (w) { return NON_AR_ARABIC_SCRIPT.test(w); }).length;
        return ws.length >= 4 && k <= 2 && k / ws.length <= .3;
    }
    // «أعلنت شركة Microsoft عن…»: اسم لاتيني (كلمة أو كلمتين) جوّا جملة عربية بيضل. الجملة الأجنبية الكاملة بتنشال متل قبل
    function latinName(ws, i) {
        var f = [], ar = 0;
        for (var q = 0; q < ws.length; q++) { var k = wordKind(ws[q]); if (k === "f") f.push(q); else if (k === "a") ar++; }
        if (!f.length || f.length > 2 || f[f.length - 1] - f[0] >= 2 && f.length === 2 || ar < 3 || ar < 2 * f.length) return false;
        return /^[«"'(]*[A-Z]/.test(ws[f[0]]) && f[0] > 0 && wordKind(ws[f[0] - 1]) !== "n" && !/[:：\-–—|]$/.test(ws[f[0] - 1]) && !NON_AR_ARABIC_SCRIPT.test(ws[i]);
    }
    // كلمة عربي؟ (فيها حرف عربي ومش فارسي/أردو) — الكلمات اللاتينية القصيرة أو اللي فيها أرقام (F16، CNN) مسموحة جوّا الجملة العربية
    var loanOk = false;
    function wordKind(w) {
        if (NON_AR_ARABIC_SCRIPT.test(w) && !loanOk) return "f";
        var ar = (w.match(AR_LETTER) || []).length;
        if (ar) return "a";
        if (FOREIGN_LETTER.test(w)) return /\d/.test(w) || w.replace(/[^A-Za-z]/g, "").length <= 4 && /^[A-Z0-9\-.]+$/.test(w.replace(/[^\w\-.]/g, "")) ? "n" : "f";
        return "n"; // أرقام/رموز
    }
    // من سطر مخلوط: منرجّع النص العربي بس (منشيل أي مقطع بلغة تانية)
    function arabicPart(s) {
        var t = String(s).replace(AR_PREFIX_RE, "");
        var ws = t.split(/\s+/).filter(Boolean), keep = [], run = [], hasAr = false, flush = function () {
            if (run.length && hasAr) { while (run.length && wordKind(run[run.length - 1]) === "n" && !/\d/.test(run[run.length - 1])) run.pop(); keep.push(run.join(" ")); }
            run = []; hasAr = false;
        };
        for (var i = 0; i < ws.length; i++) {
            var k = wordKind(ws[i]);
            if (k === "f" && !latinName(ws, i)) { flush(); continue; }
            if (k === "a") hasAr = true;
            if (!run.length && k === "n" && !/\d/.test(ws[i])) continue; // رموز بأول المقطع
            run.push(ws[i]);
        }
        flush();
        return keep.join(" ").replace(/^[\s:：\-–—|،,]+/, "").replace(/\s+([،,.!?؟:])/g, "$1").trim();
    }

    function toSec(s) {
        var p = String(s).trim().replace(",", ".").split(":").map(Number);
        if (p.some(isNaN)) return null;
        return p.length === 3 ? p[0] * 3600 + p[1] * 60 + p[2] : p.length === 2 ? p[0] * 60 + p[1] : p[0];
    }

    function matchLabel(line) {
        var t = line.trim().replace(/[:：]\s*$/, "");
        for (var i = 0; i < LABELS.length; i++) if (LABELS[i][1].test(t)) return LABELS[i][0];
        return null;
    }

    // «لويس هاميلتون - سائق فورمولا 1» / «…، …» / «… | …» / «هانز فليك: مدرب برشلونة» بسطر واحد ← اسم + صفة
    var ROLE_FIRST = /^(?:ال)?(?:رئيس|رئيسة|وزير|وزيرة|متحدث|متحدثة|ناطق|ناطقة|قائد|سفير|سفيرة|مستشار|مستشارة|مدير|مديرة|نائب|نائبة|أمين|امين|أمينة|مرشد|مبعوث|مبعوثة|محلل|محللة|خبير|خبيرة|كاتب|كاتبة|صحفي|صحفية|مراسل|مراسلة|عضو|عضوة|زعيم|زعيمة|مندوب|مندوبة|مواطن|مواطنة|طبيب|طبيبة|باحث|باحثة)(?:\s|$)/;
    function splitNameTitle(v) {
        var t = String(v || "").trim(), m = /^(.{2,60}?)\s*(?:\s[-–—]\s|[،,|/:：]|\s[-–—]|[-–—]\s)\s*(.+)$/.exec(t);
        // «الرئيس الإيراني - مسعود بزشكيان»: الصفة مكتوبة قبل الاسم
        if (m && ROLE_FIRST.test(m[1].trim()) && !ROLE_FIRST.test(m[2].trim()) && /^\S+(?:\s+\S+){1,3}$/.test(m[2].trim())) return { name: m[2].trim(), title: m[1].trim() };
        if (m && m[1].trim().split(/\s+/).length <= 5) return { name: m[1].trim(), title: m[2].trim() };
        return { name: t, title: "" };
    }
    // ===== شخصين بالفيديو (محاور وضيف، أو ضيفين) =====
    // «مهدي حسن / إعلامي بريطاني / إيهود أولمرت / رئيس الوزراء الإسرائيلي الأسبق»: اسم وتحته صفته، مرتين أو أكتر
    var JOB_RE = /(?:^|\s)(?:ال|و|وال)?(?:رئيسة?|وزيرة?|نائبة?|سفيرة?|مبعوثة?|مندوبة?|أمين|أمينة|مديرة?|قائدة?|عضوة?|ناطقة?|متحدثة?|مستشارة?|إعلامية?|اعلامية?|صحفية?|صحافية?|مذيعة?|محاورة?|مقدمة?|مراسلة?|محررة?|كاتبة?|محللة?|خبيرة?|باحثة?|أستاذة?|استاذة?|ناشطة?|سياسية?|دبلوماسية?|محامية?|طبيبة?|لواء|عميد|عقيد|جنرال|ضابطة?|جندية?|سيناتور|حاكمة?|عمدة|ملكة?|أميرة?|شيخ|مؤسسة?|مرشحة?|زعيمة?|والدة?|ممثلة?|مخرجة?|مسؤولة?|شاهدة?|أسيرة?|مواطنة?|لاعبة?|مدربة?)(?=\s|$)/,
        HOST_RE = /(?:^|\s)(?:ال)?(?:إعلامية?|اعلامية?|صحفية?|صحافية?|مذيعة?|محاورة?|مقدمة?|مراسلة?)(?=\s|$)/;
    function pairGuests(L) {
        var nm = function (x) { return /^[ء-ي\u064B-\u0652.\-' ]+$/.test(x) && x.split(/\s+/).length >= 2 && x.split(/\s+/).length <= 5 && !JOB_RE.test(x); }, jb = function (x) { return JOB_RE.test(x) && x.length <= 80; }, g = [], k;
        L = L.map(function (x) { return String(x).trim(); }).filter(Boolean);
        // كل واحد بسطر: «مهدي حسن - إعلامي بريطاني»
        var one = L.map(splitNameTitle);
        if (L.length >= 2 && L.length <= 4 && one.every(function (z) { return z.title && nm(z.name) && jb(z.title); })) return one;
        if (L.length < 4 || L.length > 8 || L.length % 2) return [];
        for (k = 0; k < L.length; k += 2) { if (!nm(L[k]) || !jb(L[k + 1])) return []; g.push({ name: L[k], title: L[k + 1] }); }
        return g;
    }
    // مين بيحكي بكل سطر، ومين الأساسي (الأبيض = الأكتر كلام). الأساسي أسطره بلا spk، والتاني اسمه مكتوب على أسطره
    function duo(q) {
        var G = q.guests || [], L = q.lines || [], n = L.length;
        if (G.length < 2 || (q.links || []).length > 1 || !n) return q;
        var key = function (x) { return aiLoose(x); }, host = G.filter(function (g) { return HOST_RE.test(g.title); }), rest = G.filter(function (g) { return host.indexOf(g) < 0; });
        var who = function (s) {
            if (!s) return null;
            var k = key(s), z = G.filter(function (g) { return key(g.name) === k; })[0];
            if (z) return z;
            z = G.filter(function (g) { return (" " + key(g.name) + " ").indexOf(" " + k + " ") >= 0; });
            if (z.length === 1) return z[0];
            if (host.length === 1 && /(?:محاور|مذيع|صحفي|صحافي|سائل|مراسل|مقدم)/.test(k)) return host[0];
            return rest.length === 1 && /^(?:ال)?ضيفة?$/.test(k) ? rest[0] : null;
        };
        var W = L.map(function (l) { return who(l.spk); });
        delete q.spkGuess; delete q.spkUnknown;
        if (!L.some(function (l) { return l.spk; })) {
            // السكربت ما بيقول مين بيحكي: محاور واحد وضيف واحد، وسؤال واحد ← لحد السؤال محاور، وبعده الضيف
            var Q = [];
            L.forEach(function (l, k) { /[؟?]["»”'\s.]*$/.test(l.text || "") && Q.push(k); });
            var run = Q.length && Q[Q.length - 1] - Q[0] === Q.length - 1, e = run ? Q[Q.length - 1] : -1;
            if (G.length === 2 && host.length === 1 && run && e < n - 1) W = L.map(function (l, k) { return k <= e ? host[0] : rest[0]; }), q.spkGuess = true;
            else q.spkUnknown = true;
        } else W = W.map(function (w, k) { return w || L[k].spk ? w : who(q.guestName) || null; });
        var cnt = G.map(function (g) { return W.filter(function (w) { return w === g; }).length; }), m = 0;
        G.forEach(function (g, k) { (cnt[k] > cnt[m] || cnt[k] === cnt[m] && HOST_RE.test(G[m].title) && !HOST_RE.test(g.title)) && (m = k); });
        // ترتيب السكربت هو الحكم: أول اسم مكتوب = الأول والأبيض (إذا إله كلام). «مهدي حسن» قبل «أولمرت» ← مهدي أبيض
        cnt[0] && !q.spkUnknown && (m = 0);
        L.forEach(function (l, k) { if (W[k] === G[m]) delete l.spk; else if (W[k]) l.spk = W[k].name; });
        q.guestName = G[m].name; q.guestTitle = G[m].title || ""; q.whiteKey = q.guestName;
        q.speakers = [q.guestName].concat(q.speakers || [], G.map(function (g) { return g.name; })).filter(function (x, k, a) { return x && a.indexOf(x) === k; });
        return q;
    }
    // «المصدر: رويترز» — عنوان الحقل وقيمته بنفس السطر
    function inlineLabel(line) {
        var m = /^([^:：]{2,40}?)\s*[:：]\s*(\S.*)$/.exec(String(line || "").trim());
        if (!m) return null;
        var lab = matchLabel(m[1]);
        return lab ? { head: m[1].trim(), val: m[2].trim() } : null;
    }

    // «المصدر: رويترز» تحت السابتايتل بنفس السطر = حقل جديد، مش جملة ترجمة
    function endField(line) { var q = line && inlineLabel(line); return !!q && /^(src|loc)$/.test(matchLabel(q.head)) && q.val.split(/\s+/).length <= 8; }

    // ===== ملاحظات المحرر والتايم كود الغلط =====
    // بيمشي على السطور قبل القراءة: ملاحظات المونتير («استخدم موسيقى مناسبة»، «ملاحظات للمونتير: …») بتنشال من النص حتى ما تنزل
    // كترجمة أو كاسم ضيف، وبترجع لحالها لننبّه عليها. وكمان التايم كود اللي ما بينقرا أو المكتوب مرتين
    var NOTE_HEAD = /^[\s*#\-–—•]*(?:ال)?ملاحظ(?:ة|ات|ه)\s*(?:عام[ةه]|مهم[ةه]|هام[ةه]|ل?ل?ل?مونتير|للمونتاج|المونتير|المونتاج|ل?ل?محرر|المحرر)\s*[:：]?\s*(.*)$/,
        NOTE_INL = /^[\s*#\-–—•]*(?:(?:ال)?ملاحظ(?:ة|ات|ه)|تنويه|note)\s*[:：]\s*(\S.*)$/i,
        MUS_ADJ = "(?:مناسب|حزين|هادئ|هادي|حماسي|درامي|خفيف|مؤثر|تصويري|قوي|ملحمي|تشويقي|سريع|بطيئ)[ةه]",
        NOTE_START = new RegExp("^[\\s*#\\-–—•]*(?:رجاء|الرجاء|يرجى|يُرجى|نرجو|أرجو|ارجو|انتبه|استخدم|استخدام|نستخدم|أضف|اضف|إضافة|اضافة|ضع|حط|احذف|حذف|اكتم|كتم|تغطية|تمويه|تشويش|نقسم|تقسيم|قسم الشاشة|بدون موسيقى|موسيقى|مع موسيقى|بهوية)(?=[\\s:：]|$)"),
        NOTE_ANY = new RegExp("(?:ل?لل?مونتير|المونتير|للمونتاج|موسيقى\\s+" + MUS_ADJ + ")"),
        // جوّا الترجمة منشيل بس الأكيد (الضيف ممكن يحكي عن الموسيقى)
        NOTE_SUB = new RegExp("^[\\s*#\\-–—•(\\[]*(?:(?:استخدم|استخدام|أضف|اضف|إضافة|اضافة|ضع|حط|مع|بدون|يرجى|رجاء)\\s+(?:\\S+\\s+)?)?(?:ال)?موسيقى(?:\\s+" + MUS_ADJ + ")?(?:\\s+" + MUS_ADJ + ")?[\\s.)\\]]*$|ل?لل?مونتير|المونتير");
    // «نأخذ هذه الفقرة هوك مع مؤثرات وخط أبيض كبير» = تعليمات للمونتير جوّا السابتيتل، مش كلام
    var NOTE_HOOK = /(?:هذه|هاي|هذا|هاد|هالـ?)\s*(?:ال)?(?:فقرة|مقطع|جملة|جزء|كلام)(?:\s+\S+){0,2}\s+(?:ك|لل|ال)?(?:هوك|hook)(?=\s|$)|^(?:ال)?(?:هوك|hook)\s+(?:مع|بخط|وخط)\s|(?:هوك|مؤثرات)\s.*خط\s+(?:\S+\s+)?(?:كبير|عريض)/i;
    var SEC_HEAD = /^[\s*#\-–—•]*([^:：\d\/|]{2,30}?)\s*[:：][\s*]*$/;
    function takeNotes(lines) {
        var res = { notes: [], soft: [], tcLost: [], tcDup: [] }, who = "", sec = "", block = false, prevTc = null, first = -1, j;
        var add = function (l, t, t0) { t = String(t).replace(/^[\s*#\-–—•]+/, "").trim(); t && l.indexOf(t) < 0 && l.push(t); };
        var isTc = function (s) { return /\d{1,2}\s*[:.]\s*\d{2}/.test(s); };
        var bare = function (s) { return s.replace(new RegExp(TC_RANGE_RE.source, "gi"), " ").replace(new RegExp(TC_TOKEN_RE.source, "g"), " "); };
        for (j = 0; j < lines.length && first < 0; j++) (matchLabel(lines[j]) || inlineLabel(lines[j])) && (first = j);
        for (var x = 0; x < lines.length; x++) {
            var l = lines[x]; if (!l) continue;
            // «التايم كود: 1:10 - 1:40» ← التوقيت لحاله
            var d0 = normDigits(l), noLab = d0.replace(/^[\s*#\-–—•]*(?:ال)?(?:تايم\s*كود|تايمكود|توقيت|time\s*code)(?:\s*(?:المقطع|الفيديو))?\s*[:：\-–—]?\s*/i, "");
            if (noLab !== d0 && !/[ء-ي]{2}/.test(bare(noLab).replace(/من|إلى|الى|حتى/g, ""))) { lines[x] = l = noLab.trim(); if (!l) continue; }
            var lab = matchLabel(l), hm = NOTE_HEAD.exec(l), im = NOTE_INL.exec(l);
            if (hm) { block = true; hm[1] && add(res.notes, hm[1]); lines[x] = ""; continue; }
            // «ملاحظة: …» تعليمات، مش «ملاحظات: اسم الضيف - صفته»
            if (im && (sec === "sabtitle" || NOTE_START.test(im[1]) || NOTE_ANY.test(im[1]))) { add(res.notes, im[1]); lines[x] = ""; continue; }
            var il = lab ? null : inlineLabel(l);
            if (lab || il) { sec = lab || matchLabel(il.head); block = false; prevTc = null; if (lab || sec !== "link") continue; }
            var d = normDigits(l), url = /https?:\/\//i.test(l), nw = l.split(/\s+/).length;
            if (block) { if (url || /^[\s\[(«]*(?:من\s*)?\d{1,2}\s*[:.]\s*\d{2}/.test(d)) block = false; else { add(res.notes, l); lines[x] = ""; continue; } }
            if (sec === "sabtitle") {
                var sh0 = SEC_HEAD.exec(l); sh0 && (who = sh0[1].trim());
                if (nw <= 14 && NOTE_HOOK.test(l) && !/^[\s\[(«]*(?:من\s*)?\d{1,2}\s*[:.]\s*\d{2}/.test(d)) { add(res.notes, l + (who ? " (فقرة " + who + ")" : "")); lines[x] = ""; continue; }
                if (nw <= 9 && NOTE_SUB.test(l)) { add(res.notes, l); lines[x] = ""; continue; }
                // توقيتين ورا بعض بلا كلام بينهم (مدى كبير وتحته أجزاؤه = عادي)
                var nt = normTcLine(d), tm = new RegExp(TC_RANGE_RE.source, "gi").exec(nt) || new RegExp(TC_TOKEN_RE.source, "g").exec(nt);
                if (tm) {
                    var a = tcSec(tm[1]), b = tm[2] ? tcSec(tm[2]) : null;
                    if (prevTc && !(prevTc.b != null && a >= prevTc.a - .05 && (b == null ? a : b) <= prevTc.b + .05) && !(prevTc.a === a && prevTc.b === b)) res.tcDup.push([prevTc.t, l.slice(0, 40)]);
                    prevTc = /[^\s\d\[\]()|:：.,\-–—~]/.test(bare(nt)) ? null : { a: a, b: b, t: l.slice(0, 40) };
                } else prevTc = null;
                continue;
            }
            if (sec === "title" || sec === "sub" || sec === "caption") continue;
            if (url) continue;
            if (sec === "link" || !sec) {
                // «من 1:10 إلى 1:40»، «1.10 - 1.40»، ومديين بنفس السطر
                var rs = [], rm, rr = new RegExp(TC_RANGE_RE.source, "gi"), nl = normTcLine(d).trim();
                while ((rm = rr.exec(nl))) rs.push(rm[1] + " - " + rm[2]);
                if (rs.length && !RANGE_RE.test(d) && !/[^\s\d\[\]()|:：.,،\-–—~\/+&و]/.test(nl.replace(new RegExp(TC_RANGE_RE.source, "gi"), " "))) { lines.splice.apply(lines, [x, 1].concat(rs)); x += rs.length - 1; continue; }
            }
            if (isTc(d) && !RANGE_RE.test(d) && !CUE_RE.test(d) && sec !== "gtitle" && bare(d).split(/\s+/).filter(function (w) { return /[ء-يa-z]/i.test(w); }).length <= 3) { res.tcLost.push(l.slice(0, 60)); continue; }
            if (NOTE_START.test(l) || NOTE_ANY.test(l)) { add(res.notes, l); lines[x] = ""; continue; }
            // تعليمات تحت «الملاحظات» مش اسم ضيف: «قص الفيديو - …»، «الفيديو من البداية»
            if (sec === "desc" && /^[\s*#\-–—•]*(?:قصّ?|اقطع|شيل|ركّ?ز|الفيديو|فيديو|المقطع|الصوت|صوت|الترجمة|الشعار|اللوغو)\s+\S/.test(l)) { add(res.notes, l); lines[x] = ""; continue; }
            var words = nw >= 2 && /[ء-ي]{2}/.test(l) && !isTc(d);
            // كلام تحت اللينك، أو قبل أول عنوان، أو نقاط «-» تحت التوصيف = ملاحظة (بلا ما نشيله)
            if (words && (sec === "link" || !sec && x < first && nw <= 14 || sec === "desc" && /^[\-–—•*]\s*\S/.test(l) && nw >= 3)) add(res.soft, l);
        }
        return res;
    }
    // مراجعة السكربت بعد القراءة: { w: مشاكل لازم تنفحص، n: ملاحظات المحرر }
    function review(q) {
        var conf = null, w = [], n = [], mm = function (s) { s = Math.round(s); var h = Math.floor(s / 3600); return (h ? h + ":" + ("0" + Math.floor(s % 3600 / 60)).slice(-2) : Math.floor(s / 60)) + ":" + ("0" + s % 60).slice(-2); };
        var rg = function (r) { return mm(r.from) + (r.to != null ? " - " + mm(r.to) : ""); }, sh = function (t) { t = String(t || "").replace(/\s+/g, " ").trim(); return "«" + (t.length > 45 ? t.slice(0, 45) + "…" : t) + "»"; };
        var L = q.lines || [], T = L.filter(function (l) { return l.start != null; }), R = (q.ranges || []).filter(function (r) { return r.from != null; }), MV = q.videos && q.videos.length > 1;
        R.forEach(function (r) { r.to != null && r.to <= r.from && w.push("تايم كود الفيديو مقلوب: " + rg(r) + " (النهاية قبل البداية)."); });
        if (!MV && R.length > 1) {
            var ov = R.some(function (a, i) { return R.some(function (b, k) { return k > i && a.to != null && b.to != null && a.from < b.to && b.from < a.to; }); });
            var em = T.length ? R.filter(function (r) { return !T.some(function (l) { return l.start < (r.to != null ? r.to : Infinity) + 1.5 && (l.end != null ? l.end : l.start) > r.from - 1.5; }); }) : [];
            w.push("المحرر كاتب " + (R.length === 2 ? "٢ تايم كود" : R.length + " تايم كود") + " للفيديو: " + R.map(rg).join(" و ") + ". " + (em.length && em.length < R.length ? em.map(rg).join(" و ") + " لا يقابله أي سطر ترجمة، فقد يكون غير صحيح." : ov ? "التوقيتات متداخلة، فتأكد أيها الصحيح." : "رح ينزلوا مقطعين ورا بعض. إذا واحد غلط، احذفه من السكربت وحلّل من جديد.".replace("مقطعين", R.length === 2 ? "مقطعين" : "كمقاطع")));
        }
        (q.tcDup || []).slice(0, 3).forEach(function (d) { w.push("يوجد توقيتان متتاليان بلا كلام بينهما: «" + d[0] + "» و «" + d[1] + "». اعتُمد الثاني، فتأكد أيهما الصحيح."); });
        (q.tcLost || []).length && w.push("يوجد تايم كود تعذّر فهمه، فلم يُستخدم: " + q.tcLost.slice(0, 3).map(sh).join(" ، ") + ". اكتبه بصيغة 1:10 - 1:40.");
        (q.warn || []).length && w.push("في " + q.warn.length + " سطر ترجمة تعذّر فهم توقيته: " + q.warn.slice(0, 3).map(sh).join(" ، ") + ".");
        var bad = T.filter(function (l) { return l.end != null && l.end <= l.start; });
        bad.length && w.push("توقيت مقلوب بالترجمة (النهاية قبل البداية): " + bad.slice(0, 3).map(function (l) { return mm(l.start) + " - " + mm(l.end) + " " + sh(l.text); }).join(" ، "));
        var back = [], over = [], far = [];
        T.forEach(function (l, i) {
            var p = T[i - 1];
            if (p && (p.vid || 1) === (l.vid || 1) && bad.indexOf(l) < 0 && bad.indexOf(p) < 0) l.start < p.start - .5 ? back.push(l) : p.end != null && l.start < p.end - 1 && over.push(l);
            var nw = String(l.text || "").split(/\s+/).length; l.end != null && !l.estEnd && l.end - l.start > 25 && nw / (l.end - l.start) < .4 && far.push(l);
        });
        var ls = function (a) { return a.slice(0, 3).map(function (l) { return mm(l.start) + " " + sh(l.text); }).join(" ، ") + (a.length > 3 ? " وأيضًا " + (a.length - 3) : ""); };
        back.length && w.push("توقيت يعود إلى الخلف في الترجمة: " + ls(back));
        over.length && w.push("توقيت متداخل مع السطر السابق: " + ls(over));
        far.length && w.push("مدة طويلة لكلام قليل، وقد يكون الرقم غير صحيح: " + far.slice(0, 3).map(function (l) { return rg({ from: l.start, to: l.end }) + " " + sh(l.text); }).join(" ، "));
        if (!MV && R.length && T.length && R.every(function (r) { return r.to == null || r.to > r.from; })) {
            var out = T.filter(function (l) { return bad.indexOf(l) < 0 && !R.some(function (r) { return l.start >= r.from - 1.5 && (r.to == null || (l.end != null && !l.estEnd ? l.end : l.start) <= r.to + 1.5); }); });
            var dur = R.reduce(function (z, r) { return z + (r.to != null ? r.to - r.from : 0); }, 0), a0 = Math.min.apply(null, T.map(function (l) { return l.start; })), b0 = Math.max.apply(null, T.map(function (l) { return l.end != null ? l.end : l.start; }));
            // ولا سطر ترجمة جوّا وقت اللينك: واحد منهم غلط، والمستخدم بيقرّر (settle)
            if (out.length === T.length && T.every(function (l) { return !R.some(function (r) { return l.start < (r.to != null ? r.to : r.from + 5) && (l.end != null ? l.end : l.start) > r.from; }); }))
                conf = { subs: mm(a0) + " - " + mm(b0), link: R.map(rg).join(" و "), rec: a0 < 3 && R.length === 1 && dur && b0 <= dur + 4 ? "link" : "subs" };
            out.length && !conf && w.push((out.length === T.length ? "توقيت الترجمة (" + mm(T[0].start) + " - " + mm(T[T.length - 1].end || T[T.length - 1].start) + ") يختلف عن تايم كود الفيديو (" + R.map(rg).join(" و ") + ")" : "في " + out.length + " سطر ترجمة خارج تايم كود الفيديو (" + R.map(rg).join(" و ") + "): " + ls(out)) + ". سيُمدَّد الفيديو ليشملها، فتأكد أيهما الصحيح.");
        }
        var u = /[?&#](?:t|start)=(\d+)s?(?:&|$|#)/.exec(q.link || "");
        if (!MV && u && +u[1] > 0 && R.length && !R.some(function (r) { return +u[1] >= r.from - 60 && +u[1] <= (r.to != null ? r.to : r.from) + 60; })) w.push("الرابط نفسه يبدأ عند " + mm(+u[1]) + "، لكن المكتوب في السكربت " + R.map(rg).join(" و ") + ". سأعتمد المكتوب.");
        q.link || (q.links || []).length || w.push("لا يوجد رابط فيديو في السكربت.");
        L.length ? T.length || R.length || w.push("لا يوجد أي تايم كود، لا للفيديو ولا للترجمة.") : w.push("لا يوجد أي سطر ترجمة. تأكد من وجود عنوان «سابتيتل» فوقها.");
        q.title || w.push("لم يُعثر على العنوان الرئيسي.");
        /[^\s\-–—_.]/.test(q.guestName || "") || w.push("لم يُعثر على اسم الضيف.");
        q.spkUnknown && w.push("في السكربت أكثر من متحدث (" + q.guests.map(function (x) { return x.name; }).join("، ") + ")، لكنه لا يحدد من يقول كل جملة. حدّد جمل المتحدث الثاني من الدوائر بجانب أسطر الترجمة.");
        q.spkGuess && w.push("السكربت لا يحدد من يتكلم، فاعتُبر الكلام حتى السؤال للمحاور وما بعده للضيف. تأكد من ألوان الدوائر بجانب أسطر الترجمة.");
        var g = [q.guestName, q.guestTitle].concat((q.guests || []).map(function (x) { return x.name; }), (q.speakers || [])).filter(Boolean);
        n = (q.notes || []).concat((q.softNotes || []).filter(function (t) { return !g.some(function (x) { return t.indexOf(x) >= 0; }); }));
        return { w: w, n: n, conf: conf };
    }
    // التايم كود تحت اللينك والترجمة مش متطابقين: "subs" = الفيديو من توقيت الترجمة، "link" = الترجمة بتنزاح لوقت اللينك
    function settle(q, pick) {
        var L = q.lines || [], T = L.filter(function (l) { return l.start != null; }), R = (q.ranges || []).filter(function (r) { return r.from != null; });
        if (!T.length || !R.length) return q;
        // كلام قبل أول تايم كود: منقدّر بدايته من عدد الكلمات (وبعدين البناء بيحدّدها من الصوت)
        for (var i = L.indexOf(T[0]) - 1; i >= 0; i--) { var nx = L[i + 1].start, nw = String(L[i].text || "").split(/\s+/).length; L[i].end = nx; L[i].start = Math.max(0, nx - Math.max(2, nw / 2.3)); }
        if (pick === "link") {
            var d = R[0].from - L[0].start;
            L.forEach(function (l) { l.start != null && (l.start += d); l.end != null && (l.end += d); });
            return q;
        }
        var a = Math.min.apply(null, L.map(function (l) { return l.start; })), b = Math.max.apply(null, L.map(function (l) { return l.end != null ? l.end : l.start + 3; }));
        q.ranges = [{ from: a, to: b }]; q.timeRange = { from: a, to: b };
        return q;
    }

    // Parses one quote-video script block. Returns:
    // { title, source, location, link, timeRange:{from,to}|null, guestName, guestTitle, caption, lines:[{start,end,text}] }
    function parse(raw) {
        var rawLines = String(raw || "").replace(/\r\n?/g, "\n").split("\n");
        var lines = rawLines.map(function (l) { return l.trim(); });
        // الهوك («هوك:» / «هوك بخط كبير:» / «Hook») بيتعمل بإيد المونتير: منشيله هو ونصوصه من السكربت كلياً
        // (ما بيدخل بالترجمة ولا بالاسم ولا بالتوقيت)، ومنحفظ نصه عشان نذكّر فيه بعد البناء
        var hookNotes = [];
        for (var hk = 0; hk < lines.length; hk++) {
            var hm = /^[\s*#\-–—•]*(?:هوك|الهوك|hook)(?=[\s:：]|$)\s*([^:：]*)[:：]?\s*(.*)$/i.exec(lines[hk]);
            if (!hm || hm[1].split(/\s+/).filter(Boolean).length > 4) continue;
            var hTxt = [];
            hm[2] && hTxt.push(hm[2]), lines[hk] = "";
            for (var hj = hk + 1; hj < lines.length; hj++) {
                var hl = lines[hj];
                if (!hl || /^[\s\-–—_=ـ*•]+$/.test(hl) || matchLabel(hl)) break;
                /^\d{1,2}:\d{2}/.test(hl) || hTxt.push(hl), lines[hj] = "";
            }
            // الفاصل («-» / «—») اللي بعد الهوك تابع إله: منشيله عشان ما ينقرا اسم ضيف
            for (var hs = hj; hs < lines.length && (!lines[hs] || /^[\s\-–—_=ـ*•]+$/.test(lines[hs])); hs++) if (lines[hs]) { lines[hs] = ""; break; }
            hookNotes.push(hTxt.join(" ") || "—"), hk = hj - 1;
        }
        var tn = takeNotes(lines);
        var n = lines.length;
        var out = { title: "", source: "", location: "", link: "", links: [], timeRange: null, ranges: [], guestName: "", guestTitle: "", speakers: [], guests: [], caption: "", hook: null, hookNote: hookNotes.join(" | "), hookFound: hookNotes.length > 0 || false, lines: [], warn: [], notes: tn.notes, softNotes: tn.soft, tcLost: tn.tcLost, tcDup: tn.tcDup };
        // «الفيديو الأول / الفيديو الثاني / فيديو 2» جوّا السابتيتل = الكلام اللي بعده من هالفيديو (اقتباس من كذا رابط)
        var VID_RE = /^[\s*#\-–—•]*(?:ال)?(?:فيديو|مقطع|رابط|لينك)\s*(?:رقم\s*)?(?:ال)?(الأول|الاول|أول|اول|الثاني|التاني|ثاني|تاني|الثالث|التالت|ثالث|الرابع|رابع|الخامس|خامس|\d{1,2})\s*[:：.\-–—]*\s*$/i;
        var VID_N = { "الأول": 1, "الاول": 1, "أول": 1, "اول": 1, "الثاني": 2, "التاني": 2, "ثاني": 2, "تاني": 2, "الثالث": 3, "التالت": 3, "ثالث": 3, "الرابع": 4, "رابع": 4, "الخامس": 5, "خامس": 5 };
        function vidOf(s) { var vm = VID_RE.exec(String(s || "")); return vm ? VID_N[vm[1]] || +vm[1] || 0 : 0; }
        var curVid = 0;
        var subBlock = null, guestFromSub = null;
        var i = 0;

        function nextNonEmpty(from) {
            var j = from;
            while (j < n && !lines[j]) j++;
            return j;
        }

        // a pasted-from-doc line can keep its markdown link form "[label](url)" (e.g. an Instagram handle
        // that was a hyperlink in the source doc) instead of plain text. For most fields we want the
        // readable label ("ahmad_darawshe"); for the link field itself we want the url instead.
        var MD_LINK_RE = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/;

        function unwrapMdLink(s, wantUrl) {
            var mm = MD_LINK_RE.exec(String(s).trim());
            return mm ? mm[wantUrl ? 2 : 1].trim() : s;
        }

        // some fields (title especially) are written across several consecutive lines on purpose (each
        // line its own display line) rather than one single line — collect every non-empty line right
        // after the label, stopping at the first blank line, the next recognized label, or a time range.
        function collectValue(from, wantUrl) {
            var v1 = nextNonEmpty(from);
            if (v1 >= n || matchLabel(lines[v1]) || inlineLabel(lines[v1]) || SKIP.test(lines[v1])) return { val: "", next: v1 };
            var vals = [unwrapMdLink(lines[v1], wantUrl)], k = v1 + 1;
            while (k < n && lines[k] && !matchLabel(lines[k]) && !inlineLabel(lines[k]) && !SKIP.test(lines[k]) && !RANGE_RE.test(lines[k]) && !CUE_RE.test(normDigits(lines[k]))) { vals.push(unwrapMdLink(lines[k], wantUrl)), k++; }
            return { val: vals.join("\n"), next: k };
        }

        // ===== السابتيتل: كل تايم كود (لحاله، أو مع نص، أو مدى «من - لـ») بيبدأ جملة. النص = العربي بس:
        // سطور اللغة الأصلية (إنجليزي/عبري/فارسي/…) بتنشال، وسطور «اللغة: …»/«بالفرنسية» بتنشال،
        // وأي تايم كود جوّا السطر ما بيدخل بالنص. «— المحاور» بعد المدى أو «الاسم:» قبل النص = مين بيحكي.
        // مين بيحكي: بس اسم معروف (المتحدث/العنوان الفرعي — الاسم كامل أو أول/آخر كلمة) أو صفة متل «المحاور»/«المذيعة»/«الضيف ٢».
        // «قالتا لي: …» جوّا الكلام مش متحدث.
        var ROLE_RE = /^(?:ال)?(?:محاور|محاورة|مذيع|مذيعة|صحفي|صحفية|صحافي|صحافية|سائل|سائلة|مراسل|مراسلة|مقدم|مقدمة|ضيف|ضيفة|متحدث|متحدثة)(?:\s*(?:\d|الأول|الاول|الثاني|الأولى|الاولى|الثانية))?$/;
        function normName(x) { return String(x || "").replace(/[ً-ْٰـ]/g, "").replace(/[أإآ]/g, "ا").replace(/\s+/g, " ").trim(); }
        function knownSpeaker(x) {
            var t = normName(x);
            if (!t || t.split(" ").length > 4) return null;
            if (ROLE_RE.test(t)) return t;
            var names = out.speakers.slice();
            guestFromSub && guestFromSub.name && names.push(guestFromSub.name);
            for (var a = 0; a < names.length; a++) {
                var nm = normName(names[a]), parts = nm.split(" ");
                if (t === nm || parts.length > 1 && (t === parts[0] || t === parts[parts.length - 1])) return names[a];
            }
            return null;
        }
        function speakerOf(s) {
            var m0 = /^([^:：]{2,40})[:：]\s*(\S.*)?$/.exec(s);
            if (m0) { var w0 = knownSpeaker(m0[1]); if (w0) return { who: w0, rest: m0[2] || "" }; }
            var w1 = knownSpeaker(s);
            return w1 ? { who: w1, rest: "" } : null;
        }
        // ===== اسم بين قوسين بعد التوقيت «[00:00 - 00:11] (بنيامين نتنياهو)» = مين بيحكي بهالمقطع (مش من الكلام) =====
        // وإذا فيه أكتر من اسم «(ينون ماغال وبنيامين نتنياهو)»: كل سطر أصلي «ינון מגל: …» بيحدد مين بيحكي الجملة اللي بعده
        function splitNames(s) {
            var out0 = [];
            String(s).split(/\s*(?:[،,&+\/]|\band\b)\s*/i).forEach(function (x) {
                x = x.trim(); if (!x) return;
                var re = /\s+و\s*(?=[ء-ي])/g, mw, done = false;
                while (!done && (mw = re.exec(x))) {
                    var a = x.slice(0, mw.index).trim(), b = x.slice(re.lastIndex).trim();
                    if (knownSpeaker(b) || a.split(/\s+/).length >= 2 && b.split(/\s+/).length >= 2) { out0.push(a, b); done = true; }
                }
                done || out0.push(x);
            });
            return out0;
        }
        function parenSpeakers(s) {
            var pm = /^[\s\]\)]*[\(\[]\s*([^()\[\]]{2,90}?)\s*[\)\]]\s*$/.exec(s);
            if (!pm || !arabicPart(pm[1]) || NON_AR_ARABIC_SCRIPT.test(pm[1])) return null;
            var nm = splitNames(pm[1]);
            if (!nm.length || nm.length > 4 || nm.some(function (x) { return x.split(/\s+/).length > 4; })) return null;
            if (nm.length === 1 && !knownSpeaker(nm[0]) && nm[0].split(/\s+/).length < 2) return null; // «(يضحك)» مش اسم
            return nm.map(function (x) { return knownSpeaker(x) || x; });
        }
        // هيكل الحروف الساكنة (عبري/لاتيني/عربي) حتى نطابق «נתניהו:» مع «بنيامين نتنياهو»
        var HEB = { "ב": "ب", "ג": "G", "ד": "د", "ז": "ز", "ח": "ح", "ט": "ت", "כ": "G", "ך": "G", "ל": "ل", "מ": "م", "ם": "م", "נ": "ن", "ן": "ن", "ס": "س", "פ": "ف", "ף": "ف", "צ": "ص", "ץ": "ص", "ק": "G", "ר": "ر", "ש": "ش", "ת": "ت" };
        var LAT = { b: "ب", p: "ب", t: "ت", d: "د", g: "G", k: "G", q: "G", c: "G", j: "G", f: "ف", v: "ف", l: "ل", m: "م", n: "ن", r: "ر", s: "س", z: "ز", x: "Gس" };
        function skel(w) {
            w = String(w).toLowerCase().replace(/sh|ch/g, "ش").replace(/th/g, "ت").replace(/kh/g, "ح");
            var o = "";
            for (var ci = 0; ci < w.length; ci++) {
                var c = w[ci];
                if (HEB[c]) o += HEB[c];
                else if (LAT[c]) o += LAT[c];
                else if (/[جغقك]/.test(c)) o += "G";
                else if (c === "ط") o += "ت";
                else if (/[بتثحخدذرزسشصضظعفلمن]/.test(c)) o += c;
                else if (c === "ش") o += c;
            }
            return o;
        }
        function lcs(a, b) {
            var p0 = [], k1, k2;
            for (k2 = 0; k2 <= b.length; k2++) p0.push(0);
            for (k1 = 1; k1 <= a.length; k1++) { var p1 = [0]; for (k2 = 1; k2 <= b.length; k2++) p1.push(a[k1 - 1] === b[k2 - 1] ? p0[k2 - 1] + 1 : Math.max(p0[k2], p1[k2 - 1])); p0 = p1; }
            return p0[b.length];
        }
        function nameScore(pre, nm) {
            var best = 0;
            String(pre).split(/\s+/).forEach(function (a) {
                a = skel(a); if (a.length < 2) return;
                String(nm).split(/\s+/).forEach(function (b) { b = skel(b); b.length >= 2 && (best = Math.max(best, lcs(a, b) / Math.max(a.length, b.length))); });
            });
            return best;
        }
        function parseCues(bl) {
            var cur = null, spk = "", spkRange = false, multi = null, preMap = {}, preOrder = [];
            var close = function () { if (cur) { var pts = cur.text.map(function (x) { return String(x).replace(/\s+/g, " ").trim(); }).filter(Boolean); pts.length > 1 && (cur.parts = pts); cur.text = cur.text.join(" ").replace(/\s+/g, " ").trim(); cur.orig ? cur.orig = cur.orig.join(" ").replace(/\s+/g, " ").trim() : delete cur.orig; if (cur.text) out.lines.push(cur); } cur = null; };
            var open = function (st, en, sub) { var root = sub && cur ? cur.rg || cur : null; close(); cur = { start: st, text: [] }; curVid && (cur.vid = curVid); if (en != null) cur.end = en; if (spk) cur.spk = spk; if (root) { cur.rg = root; (root.kids = root.kids || []).push(cur); } };
            // مين من أسماء المقطع صاحب البادئة «ינון מגל:» — أقرب اسم بالحروف، وإذا ما بان: بترتيب ظهورهم
            var whoPre = function (pre) {
                var key = pre.replace(/\s+/g, " ").trim();
                if (preMap[key]) return preMap[key];
                var best = null, bs = 0;
                multi.forEach(function (nm) { var sc = nameScore(key, nm); sc > bs && (bs = sc, best = nm); });
                if (bs < 0.5) { preOrder.indexOf(key) < 0 && preOrder.push(key); best = multi[Math.min(multi.length - 1, preOrder.indexOf(key))]; }
                return preMap[key] = best;
            };
            for (var bi = 0; bi < bl.length; bi++) {
                var ln = normDigits(bl[bi] || "").trim();
                if (!ln || SKIP.test(ln)) continue;
                var vh = vidOf(ln);
                if (vh) { close(); cur = null; curVid = vh; spk = "", spkRange = false, multi = null; continue; }
                ln = normTcLine(ln);
                if (isLangLine(ln)) continue;
                // نقسم السطر على التايم كودات اللي فيه (مدى أو مفرد) — كل واحد بيفتح جملة جديدة
                var pieces = [], last = 0, mm, re = new RegExp(TC_RANGE_RE.source + "|" + TC_TOKEN_RE.source, "gi");
                while ((mm = re.exec(ln))) {
                    var before = ln.slice(last, mm.index);
                    // «الساعة 10:30» جوّا الكلام مش تايم كود
                    if (/(?:الساعة|ساعة)\s*$/.test(before)) continue;
                    // «بنتيجة 2:10» نتيجة مباراة
                    if (!mm[2] && /(?:نتيجة|نتيجه|بواقع|تعادل|سورة|الآية|آية|إنجيل|سفر)\s*[«"(]?$/.test(before)) continue;
                    pieces.push({ txt: before }), pieces.push({ st: tcSec(mm[1] || mm[3]), en: mm[2] ? tcSec(mm[2]) : null }), last = re.lastIndex;
                }
                pieces.push({ txt: ln.slice(last) });
                // سطر بيبلّش بشي شكله توقيت وما قدرنا نقراه ← تنبيه للمستخدم بدل ما يضيع بصمت
                pieces.some(function (pc0) { return pc0.st != null || "en" in pc0; }) || !/^[\[(«]?\s*(?:من\s*)?\d{1,2}\s*(?:[:.،,٫]|\s)\s*\d{2}\b/.test(ln) || out.warn.push(String(bl[bi]).trim().slice(0, 80));
                for (var pi = 0; pi < pieces.length; pi++) {
                    var pc = pieces[pi];
                    if (pc.st != null || pc.st === null && "en" in pc) {
                        // «— المحاور» مباشرة بعد المدى = المتحدث
                        var nx = pieces[pi + 1] && pieces[pi + 1].txt != null ? pieces[pi + 1].txt : "";
                        var sm = /^\s*[-–—]\s*([^\s].{0,40})$/.exec(nx);
                        // «— المحاور» بعد المدى لهاد المقطع بس؛ المقطع اللي بعده بلا اسم = رجع للضيف
                        var rsp = "";
                        if (sm && arabicPart(sm[1]) && sm[1].trim().split(/\s+/).length <= 4) { rsp = knownSpeaker(sm[1]) || sm[1].trim(); pieces[pi + 1].txt = ""; }
                        spkRange && (spk = ""), spkRange = !!rsp, rsp && (spk = rsp), multi = null, preMap = {}, preOrder = [];
                        open(pc.st, pc.en);
                        continue;
                    }
                    var tx = String(pc.txt || "").replace(/^[\s:：\-–—|]+/, "").trim();
                    if (!tx || isLangLine(tx)) continue;
                    // «(الاسم)» أول شي بعد التوقيت = المتحدث بهالمقطع
                    if (cur && cur.start != null && !cur.text.length && !cur.orig) {
                        var ps = parenSpeakers(tx);
                        if (ps) {
                            var gN = ps.filter(function (x) { return out.guestName && normName(x) === normName(out.guestName); })[0];
                            spk = gN || ps[0], spkRange = true, cur.spk = spk, multi = ps.length > 1 ? ps : null, preMap = {}, preOrder = [];
                            continue;
                        }
                    }
                    // مقطع فيه أكتر من متحدث: «ינון מגל: …» بالسطر الأصلي ← الجمل اللي بعده إله
                    var pf = multi && !arabicPart(tx) && /^([^:：]{2,30})[:：]\s*(.*)$/.exec(tx);
                    if (pf && pf[1].trim().split(/\s+/).length <= 3) {
                        spk = whoPre(pf[1]);
                        if (cur) { if (cur.text.length) open(null, null, !0); cur.spk = spk; }
                        tx = pf[2] || "";
                        if (!tx) continue;
                    }
                    var sp = speakerOf(tx);
                    if (sp) { spk = sp.who, spkRange = false; if (cur) { if (cur.text.length) open(null, null, !0); cur.spk = spk; } tx = sp.rest; if (!tx) continue; }
                    // سطر فيه حرف فارسي/أردو (ک ی پ چ گ…) = سطر اللغة الأصلية كامل — كلماته متل العربي فما منقسمه
                    // سطر اللغة الأصلية ما بيدخل بالنص العربي، بس منحفظه (orig) لنطابق الجملة مع كلام الضيف الفعلي
                    // كل جملة أصلية وترجمتها تحتها (أو العكس) = جملة لحالها، حتى لو كذا جملة تحت نفس التايم كود
                    var keepOrig = function () {
                        if (isLangLine(tx)) return;
                        if (!cur) { if (!/[^\s\d]{2,}\s+[^\s\d]{2,}/.test(tx)) return; open(null); }
                        if (cur.of && cur.text.length) open(null, null, !0);
                        cur.text.length || cur.orig || (cur.of = 1);
                        (cur.orig = cur.orig || []).push(tx);
                    };
                    var loan = loanLine(tx);
                    if (NON_AR_ARABIC_SCRIPT.test(tx) && !loan) { keepOrig(); continue; }
                    loanOk = loan;
                    var ar = arabicPart(tx);
                    loanOk = false;
                    if (!ar) { keepOrig(); continue; }
                    if (isLangLine(ar)) continue;
                    if (!cur) open(null);
                    if (!cur.of && cur.orig && cur.text.length && cur.orig.join(" ").split(/\s+/).length > 1) open(null, null, !0);
                    cur.text.push(ar);
                }
            }
            close();
            // جمل انقسمت جوّا مقطع واحد (كل متحدث جملته): منوزّع وقت المقطع عليهم حسب طول الكلام (المطابقة مع الصوت بتضبطه بعدين)
            out.lines.forEach(function (r0) {
                if (!r0.kids) return;
                var grp = [r0].concat(r0.kids.filter(function (k0) { return out.lines.indexOf(k0) >= 0; }));
                if (r0.start != null && grp.length > 1) {
                    // بلا نهاية مكتوبة: لحد التايم كود اللي بعده، وآخر مقطع تقدير من عدد الكلمات
                    var aft = out.lines[out.lines.indexOf(grp[grp.length - 1]) + 1], gEnd = r0.end;
                    if (gEnd == null && aft && aft.start > r0.start) gEnd = aft.start;
                    if (gEnd == null) gEnd = r0.start + Math.max(3, grp.map(function (x) { return x.text; }).join(" ").split(/\s+/).length / 2.6), grp[grp.length - 1].estEnd = true, grp[grp.length - 1].estGrp = grp.length > 2;
                    var tot = 0, acc = 0, dur = gEnd - r0.start;
                    grp.forEach(function (x) { tot += x.text.replace(/\s+/g, "").length || 1; });
                    grp.forEach(function (x) { var c0 = x.text.replace(/\s+/g, "").length || 1; x.start = r0.start + dur * acc / tot; acc += c0; x.end = r0.start + dur * acc / tot; });
                }
            });
            // كلام قبل أول تايم كود: من بداية مدى الفيديو إذا قريبة، وإلا تقدير من عدد الكلمات (الصوت بيضبطه بعدين)
            var f0 = 0; while (f0 < out.lines.length && out.lines[f0].start == null) f0++;
            if (f0 && f0 < out.lines.length && out.lines[f0].start > 0) {
                var hd = out.lines.slice(0, f0), t1 = out.lines[f0].start, wn = hd.map(function (x) { return String(x.text).split(/\s+/).length; }), sm = wn.reduce(function (a, b) { return a + b; }, 0), t0 = Math.max(0, t1 - Math.max(2, sm / 2.3)), ac0 = 0;
                out.ranges.forEach(function (rr) { rr.from != null && rr.from < t1 - .5 && rr.from > t1 - 60 && (rr.to == null || rr.to > t1 - 2) && (t0 = rr.from); });
                hd.forEach(function (x, k) { x.start = t0 + (t1 - t0) * ac0 / sm; ac0 += wn[k]; x.end = t0 + (t1 - t0) * ac0 / sm; });
            }
            out.lines.forEach(function (x) { delete x.rg; delete x.kids; delete x.of; });
            // جملة بدون وقت (بعد «الاسم:» بنص جملة) بتاخد وقت اللي قبلها كبداية مؤقتة
            for (var q = 0; q < out.lines.length; q++) if (out.lines[q].start == null && q > 0) out.lines[q].start = out.lines[q - 1].end != null ? out.lines[q - 1].end : out.lines[q - 1].start;
        }

        while (i < n) {
            var line = lines[i];
            if (!line) { i++; continue; }
            if (SKIP.test(line)) { i++; continue; }
            // سابتيتل بدون عنوان: أول سطر توقيت SRT بيبلّش البلوك لحد أول عنوان حقل
            if (CUE_RE.test(normDigits(line)) && !matchLabel(line)) {
                var cb = [];
                while (i < n && !(lines[i] && matchLabel(lines[i]) && matchLabel(lines[i]) !== "sabtitle" || endField(lines[i]))) { cb.push(lines[i]); i++; }
                subBlock = (subBlock || []).concat(cb);
                continue;
            }
            if (RANGE_RE.test(line)) {
                var m = RANGE_RE.exec(line);
                var rF = toSec(normDigits(m[1])), rT = toSec(normDigits(m[2]));
                if (rF != null) out.ranges.push({ from: rF, to: rT });
                i++; continue;
            }
            var lab = matchLabel(line);
            if (!lab) {
                var il = inlineLabel(line);
                if (il) { lines.splice(i, 1, il.head, il.val), n = lines.length, line = lines[i], lab = matchLabel(line); }
            }
            if (lab === "sabtitle") {
                // كل سطور البلوك لحد أول عنوان حقل تاني
                var bl = [];
                i++;
                while (i < n && !(lines[i] && matchLabel(lines[i]) && matchLabel(lines[i]) !== "sabtitle" || endField(lines[i]))) { bl.push(lines[i]); i++; }
                subBlock = (subBlock || []).concat(bl);
                continue;
            }
            if (lab) {
                var v1 = nextNonEmpty(i + 1);
                var val = v1 < n && !matchLabel(lines[v1]) && !SKIP.test(lines[v1]) ? lines[v1] : "";
                if (lab === "title") { var cvT = collectValue(i + 1); out.title = cvT.val; i = cvT.next; }
                // "العنوان الفرعي" is intentionally ignored for quote mode (no subtitle) — but when it has no
                // content under it, v1 is really the NEXT label (e.g. "المصدر" right after it with no blank
                // line in between); don't swallow that label's line, just move on to it.
                // «العنوان الفرعي» بالاقتباس = اسم الضيف (سطر) + صفته (سطر) — ما في موقرت عنوان فرعي
                else if (lab === "sub") {
                    // لو فيه اسم (سطرين اسم+صفة، أو «اسم - صفة»، أو اسم قصير) = الضيف. جملة طويلة = عنوان فرعي حقيقي، منتجاهله
                    var cvU = collectValue(i + 1);
                    if (cvU.val) {
                        var uu = cvU.val.split("\n"), st0 = uu.length > 1 ? { name: uu[0], title: uu.slice(1).join(" ") } : splitNameTitle(uu[0]);
                        st0.name.split(/\s+/).length <= 5 && (guestFromSub = st0);
                    }
                    i = cvU.next;
                }
                else if (lab === "gtitle") { var cvG = collectValue(i + 1); cvG.val && (out.guestTitle = cvG.val.replace(/\n/g, " ")); i = cvG.next; }
                else if (lab === "src") { var cvS = collectValue(i + 1); out.source = cvS.val; i = cvS.next; }
                else if (lab === "loc") { var cvL = collectValue(i + 1); out.location = cvL.val; i = cvL.next; }
                else if (lab === "link") {
                    // تحت اللينك: مدى أو أكتر (كل واحد مقطع من الفيديو) + الرابط — بأي ترتيب
                    var kL = i + 1;
                    while (kL < n && !(lines[kL] && matchLabel(lines[kL]))) {
                        var lk = unwrapMdLink(lines[kL], !0), rmL = RANGE_RE.exec(normDigits(lk));
                        if (rmL) { var lF = toSec(normDigits(rmL[1])); lF != null && out.ranges.push({ from: lF, to: toSec(normDigits(rmL[2])) }); }
                        else if (/https?:\/\//i.test(lk)) { var lku = (lk.match(/https?:\/\/\S+/i) || [lk])[0]; out.links.indexOf(lku) < 0 && out.links.push(lku); out.link || (out.link = lku); }
                        kL++;
                    }
                    i = kL;
                }
                else if (lab === "caption") { var cvC = collectValue(i + 1); out.caption = cvC.val; i = cvC.next; }
                else if (lab === "speaker") {
                    // a dedicated "المتحدثة/المتحدث" label — guest name then, on the next line, their title.
                    // Same care: don't step past the next label if either line has no real content under it.
                    var snt = splitNameTitle(val);
                    val = snt.name;
                    snt.title && !out.guestTitle && (out.guestTitle = snt.title);
                    val && out.speakers.push(val);
                    out.guestName = out.guestName || val;
                    if (v1 >= n || matchLabel(lines[v1]) || SKIP.test(lines[v1])) { i = v1; } else {
                        var sv2 = nextNonEmpty(v1 + 1);
                        if (sv2 < n && !matchLabel(lines[sv2]) && !inlineLabel(lines[sv2]) && !SKIP.test(lines[sv2]) && !RANGE_RE.test(lines[sv2])) { out.guestTitle = out.guestTitle || lines[sv2]; i = sv2 + 1; } else { i = sv2; }
                    }
                } else if (lab === "desc") {
                    // "ملاحظات"/"التوصيف" means different things per editor: sometimes it's empty (just a
                    // separator some editors leave in, with a dedicated "المتحدثة" label doing the actual
                    // name+title job right after it), sometimes it's guest name+title itself (two short
                    // lines), sometimes a hook block ("هوك:" + its own timestamp + quote lines, then
                    // free-form "-" bulleted production notes to ignore). Detect which shape this is by
                    // what follows.
                    if (v1 >= n || matchLabel(lines[v1])) {
                        // nothing under it — another label starts right away; don't swallow its content
                        i = v1;
                    } else if (HOOK_RE.test(lines[v1])) {
                        var hp = nextNonEmpty(v1 + 1);
                        if (hp < n && TS_RE.test(lines[hp])) {
                            var hStart = toSec(lines[hp]);
                            var hq = nextNonEmpty(hp + 1), hCollected = [];
                            while (hq < n && lines[hq] && !TS_RE.test(lines[hq]) && !RANGE_RE.test(lines[hq]) && !BULLET_RE.test(lines[hq]) && !/^[-–—•*]\s/.test(lines[hq]) && !matchLabel(lines[hq])) { if (!isLangLine(lines[hq]) && !NON_AR_ARABIC_SCRIPT.test(lines[hq])) { var hA = arabicPart(normDigits(lines[hq]).replace(TC_TOKEN_RE, " ")); hA && hCollected.push(hA); } hq = hq + 1; }
                            out.hook = { start: hStart, text: hCollected.join(" ") };
                            i = hq;
                        } else i = hp; // "هوك:" with no timestamp after it — bail out, skip past it
                        // skip any remaining free-form "-" bulleted production notes until the next label
                        while (i < n) {
                            var skipLn = nextNonEmpty(i);
                            if (skipLn >= n) { i = n; break; }
                            if (matchLabel(lines[skipLn]) || RANGE_RE.test(lines[skipLn]) || CUE_RE.test(normDigits(lines[skipLn]))) { i = skipLn; break; }
                            i = skipLn + 1;
                        }
                    } else {
                        // ضيوف مفصولين بخط «—------» (ضيف لكل فيديو): منحفظهم كلهم بالترتيب
                        var gq = v1, gGrp = [[]];
                        while (gq < n && !(lines[gq] && (matchLabel(lines[gq]) || RANGE_RE.test(lines[gq]) || CUE_RE.test(normDigits(lines[gq]))))) {
                            var gl = lines[gq];
                            if (gl && /^[\s\-–—_=ـ*•]{3,}$/.test(gl)) gGrp.push([]); else if (gl) gGrp[gGrp.length - 1].push(gl);
                            gq++;
                        }
                        gGrp = gGrp.filter(function (g0) { return g0.length && g0.length <= 2 && g0[0].split(/\s+/).length <= 5; });
                        gGrp.length > 1 && (out.guests = gGrp.map(function (g0) { var t0 = g0.length > 1 ? { name: g0[0], title: g0[1] } : splitNameTitle(g0[0]); return { name: t0.name, title: t0.title || "" }; }));
                        if (gGrp.length < 2) {
                            var gFlat = []; for (var gz = v1; gz < gq; gz++) lines[gz] && gFlat.push(lines[gz]);
                            var gP = pairGuests(gFlat);
                            gP.length > 1 && (out.guests = gP, gP.forEach(function (g1) { out.speakers.indexOf(g1.name) < 0 && out.speakers.push(g1.name); }));
                        }
                        var dnt = splitNameTitle(val);
                        out.guestName = out.guestName || dnt.name;
                        dnt.name && out.speakers.indexOf(dnt.name) < 0 && out.speakers.push(dnt.name);
                        var v2 = v1 < n ? nextNonEmpty(v1 + 1) : n, v2lab = v2 < n && (matchLabel(lines[v2]) || SKIP.test(lines[v2]) || RANGE_RE.test(lines[v2]) || CUE_RE.test(normDigits(lines[v2])));
                        dnt.title ? out.guestTitle = out.guestTitle || dnt.title : v2 < n && !v2lab && (out.guestTitle = out.guestTitle || lines[v2]);
                        i = v2 >= n ? n : v2lab || dnt.title ? v2 : v2 + 1;
                        // skip any remaining free-form "-" bulleted production notes until the next label
                        while (i < n) {
                            var skipLn2 = nextNonEmpty(i);
                            if (skipLn2 >= n) { i = n; break; }
                            if (matchLabel(lines[skipLn2]) || RANGE_RE.test(lines[skipLn2]) || CUE_RE.test(normDigits(lines[skipLn2]))) { i = skipLn2; break; }
                            i = skipLn2 + 1;
                        }
                    }
                } else i++;
                continue;
            }
            i++;
        }
        // المصدر: سطر فيه اسم المنصة بس (يوتيوب/فيسبوك/…) زايد — أيقونة موقرت المصدر بتبيّن المنصة
        // المصدر الملصوق من مستند فيه رابط: «dohaforum https://…» — الاسم بس (الرابط مش اسم مصدر)
        // «-» / «لا يوجد» تحت المصدر = ما في مصدر (مش اسم مصدر)
        if (out.source) out.source = out.source.split("\n").filter(function (x) { return !/^\s*(?:[-–—_.•*·:：|\/\\]+|لا\s*يوجد(?:\s*مصدر)?|بدون(?:\s*مصدر)?|لا\s*شيء|n\/?a|none)?\s*$/i.test(x); }).join("\n");
        if (out.source) out.source = out.source.split("\n").map(function (x) { var y = x.replace(/https?:\/\/\S+/gi, "").replace(/\s+/g, " ").trim(); return y || x.trim(); }).join("\n");
        if (out.source) {
            out.source = noPlat(out.source);
        }
        if (!out.guestName && guestFromSub) { out.guestName = guestFromSub.name; out.guestTitle = guestFromSub.title; }
        out.guestName && out.speakers.indexOf(out.guestName) < 0 && out.speakers.unshift(out.guestName);
        out.ranges = out.ranges.filter(function (r) { return r.from != null; });
        if (out.ranges.length) out.timeRange = { from: out.ranges[0].from, to: out.ranges[out.ranges.length - 1].to };
        // «السيدة:» وكلامها، بعدين «الرجل:» وكلامه، والروابط بعددهم: كل متحدث إله فيديوه. وكلامه ممكن يكون بلا توقيت (بيتحدد من الصوت)
        var secs = subBlock && speakerSecs(subBlock);
        function speakerSecs(bl) {
            if (out.links.length < 2 || bl.some(function (x) { return vidOf(x); })) return null;
            var S = [], tcL = /^[\s\[(«]*(?:من\s*)?\d{1,2}\s*[:.]\s*\d{2}/;
            for (var a = 0; a < bl.length; a++) {
                var t = String(bl[a] || "").trim(), h = SEC_HEAD.exec(t);
                if (h && h[1].trim().split(/\s+/).length <= 4 && arabicPart(h[1]) && !isLangLine(t)) S.push({ who: h[1].trim(), rows: [] });
                else if (t && !S.length) return null;
                else if (t) S[S.length - 1].rows.push(t);
            }
            if (S.length !== out.links.length || S.some(function (s, k) { return !s.rows.length || S.some(function (z, j) { return j < k && normName(z.who) === normName(s.who); }); })) return null;
            var pv = null, split = false;
            S.forEach(function (s) {
                var tc = s.rows.map(function (r) { return tcL.test(normDigits(r)) ? new RegExp(TC_TOKEN_RE.source, "g").exec(normTcLine(normDigits(r))) : null; }).filter(Boolean).map(function (m0) { return tcSec(m0[1]); }).filter(function (x) { return x != null; });
                s.timed = tc.length > 0;
                // بلا توقيت، أو التوقيت رجع من الأول: مش نفس الفيديو
                (!s.timed || pv != null && tc[0] < pv) && (split = true);
                tc.length && (pv = tc[tc.length - 1]);
            });
            return split ? S : null;
        }
        if (secs) {
            var allL = [];
            secs.forEach(function (s, k) {
                out.lines = [], curVid = k + 1;
                if (s.timed) parseCues(s.rows);
                else {
                    var og = [];
                    s.rows.forEach(function (r) {
                        r = normDigits(r);
                        if (isLangLine(r) || SKIP.test(r)) return;
                        var ar = NON_AR_ARABIC_SCRIPT.test(r) ? "" : arabicPart(r);
                        if (!ar) return void og.push(r);
                        var o = { start: null, end: null, text: ar.replace(/\s+/g, " ").trim() };
                        og.length && (o.orig = og.join(" "), og = []), out.lines.push(o);
                    });
                }
                out.lines.forEach(function (l) { l.vid = k + 1, l.who = s.who; });
                allL = allL.concat(out.lines);
            });
            out.lines = allL, out.vidGuess = true, out.secs = secs.map(function (s, k) { return { who: s.who, vid: k + 1, timed: s.timed }; });
        } else if (subBlock) parseCues(subBlock);
        // اقتباس من كذا فيديو: كل رابط إله مصدره (بالترتيب تحت «المصدر») وضيفه (بالترتيب تحت «التوصيف»)
        if (out.links.length > 1 && out.lines.some(function (l) { return l.vid; })) {
            var srcLs = String(out.source || "").split("\n").map(function (x) { return x.trim(); }).filter(Boolean);
            out.videos = out.links.map(function (u, k) {
                return { vid: k + 1, url: u, source: srcLs.length === out.links.length ? srcLs[k] : srcLs.join(" "), guest: out.guests[k] || null };
            });
            out.lines.forEach(function (l) { l.vid || (l.vid = 1); });
            out.videos.length === srcLs.length && (out.source = srcLs[0]);
        }
        // «الضيف:»/«الضيفة:» بالنص = نفس الضيف الأساسي (مش متحدث تاني)
        out.lines.forEach(function (l) { l.spk && /^(?:ال)?ضيفة?$/.test(l.spk) && (out.guestName ? l.spk = out.guestName : delete l.spk); });
        duo(out);
        // end time for each line = next line's start, last line gets +3s default
        // (range-block lines already carry their own explicit end — leave those as-is)
        out.lines.forEach(function (ln, idx) {
            if (ln.end != null) return;
            var nxt = out.lines[idx + 1];
            // آخر سطر بفيديو: نهايته مش بداية الفيديو اللي بعده
            if (out.secs && nxt && nxt.vid !== ln.vid) nxt = null;
            if (nxt) { ln.end = nxt.start; return; }
            if (ln.start == null) { ln.end = null; return; }
            // no next line to borrow a boundary from (last/only entry) — estimate from word count
            // instead of a flat +3s, since a multi-line block can run well past that.
            var wc = String(ln.text || "").trim().split(/\s+/).filter(Boolean).length;
            ln.end = ln.start + Math.max(3, wc / 2.6), ln.estEnd = true;
        });
        if (out.hook && out.hook.start != null && out.hook.text) {
            var hwc = out.hook.text.trim().split(/\s+/).filter(Boolean).length;
            out.hook.end = out.hook.start + Math.max(2, hwc / 2.6);
        }
        return out;
    }

    // ===== جواب كلود ← نفس شكل parse() =====
    // كل قيمة لازم تكون مكتوبة بالسكربت، وإلا منرفض الجواب كله. اللي طلع متل القارئ العادي بيضل متل ما هو
    // بيرجّع { q, miss:[…], lost:[…], diff:[…] } أو { why:"…" }
    // اسم المنصة لحاله بسطر، أو لازق بالاسم («اكس SenatorBaldwin»، «SenatorBaldwin - يوتيوب»، «على اكس: فلان») — المنصة بتبيّن من الأيقونة
    function noPlat(v) {
        var PW = "(?:facebook|فيسبوك|فيس\\s*بوك|instagram|[أإا]نست(?:ا|ا?[غجقك]رام)|twitter|تويتر|[اإ]كس|x|telegram|ت[يی]?ل[يی]?[غجقكگ]رام|youtube|يوتيوب|tiktok|تيك\\s*توك|تيكتوك|whatsapp|واتساب)",
            PLAT = new RegExp("^\\s*" + PW + "\\s*$", "i"),
            PRE = new RegExp("^\\s*(?:(?:على|عبر|من|حساب|قناة|صفحة|منصة)\\s+)?" + PW + "(?:\\s*[:：\\-–—|/،,]\\s*|\\s+)(?=\\S)", "i"),
            SUF = new RegExp("(\\S)(?:\\s+|\\s*[\\-–—|/،,(]\\s*)(?:(?:على|عبر)\\s+)?" + PW.replace("|x|", "|") + "\\s*\\)?\\s*$", "i"),
            L = String(v || "").split("\n"), M = L.filter(function (x) { return x.trim() && !PLAT.test(x); });
        return (M.length ? M : L).map(function (x) { var y = x.replace(PRE, "").replace(SUF, "$1").trim(); return y || x.trim(); }).join("\n");
    }
    function aiLoose(v) {
        return normDigits(String(v || "")).normalize("NFC").replace(/[\u064B-\u065F\u0670\u0640\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    }
    // «10:02» / «00.28» / «00 28» / «1:02:03» / «00:00:15,000» / «7»
    function aiSec(v) {
        var t = normDigits(String(v || "")).replace(/[\[\]()«»]/g, "").trim(), m = /^(\d{1,2}):(\d{2}):(\d{2})[.,](\d{1,3})$/.exec(t);
        if (m) return +m[1] * 3600 + +m[2] * 60 + +m[3] + +("0." + m[4]);
        var p = t.split(/\s*[:.,،٫]\s*|\s+/);
        if (!p.length || p.length > 4 || p.some(function (x) { return !/^\d{1,3}$/.test(x); })) return null;
        return p.length === 1 ? +p[0] : tcSec(p.join(":"));
    }
    function fromAI(data, raw, rule) {
        if (!data || !Array.isArray(data.lines)) return { why: "لم تُرجع ترجمة" };
        var hay = " " + aiLoose(raw) + " ", flat = normDigits(String(raw || "")).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\s+/g, " "), bad = [], secs = {};
        var inS = function (v) { var l = aiLoose(v); return !l || hay.indexOf(" " + l + " ") >= 0; };
        var val = function (v) { v = String(v || "").replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, "\n").trim(); return !v ? "" : inS(v) ? v : (bad.push(v.slice(0, 60)), ""); };
        var tre = /\d{1,2}(?:(?:\s*[:.,،٫]\s*|\s+)\d{2,3})+/g, tm;
        while ((tm = tre.exec(flat))) { var ps = tm[0].split(/\s*[:.,،٫]\s*|\s+/); for (var a0 = 0; a0 < ps.length; a0++) for (var b0 = a0 + 2; b0 <= Math.min(ps.length, a0 + 4); b0++) { var sv = aiSec(ps.slice(a0, b0).join(":")); sv != null && (secs[Math.floor(sv)] = 1); } }
        var time = function (v) {
            v = normDigits(String(v || "")).trim();
            if (!v) return null;
            var s0 = aiSec(v);
            if (s0 == null) { bad.push("توقيت " + v.slice(0, 20)); return null; }
            if (secs[Math.floor(s0)] || new RegExp("(^|\\D)" + v.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?!\\d)").test(flat)) return s0;
            bad.push("توقيت " + v.slice(0, 20)); return null;
        };
        // اللي عند القارئ العادي بيضل إذا نفس الكلام (فواصل الأسطر وتنظيف اسم المنصة) أو إذا كلود تركه فاضي
        var keep = function (v, old) { return !v || aiLoose(v) === aiLoose(old) ? old || "" : v; };
        // «يوتيوب dohaforum» ← القارئ العادي نظّفها لـ«dohaforum»: نفس المصدر
        var keepSrc = function (v, old) { return old && v && (" " + aiLoose(v) + " ").indexOf(" " + aiLoose(old) + " ") >= 0 ? old : keep(v, old); };
        var out = {}, k;
        for (k in rule) out[k] = rule[k];
        delete out.whiteKey; delete out._sb;
        out.title = keep(val(data.title), rule.title), out.location = keep(val(data.location), rule.location), out.caption = keep(val(data.caption), rule.caption);
        out.guestName = keep(val(data.guest_name), rule.guestName), out.guestTitle = keep(val(data.guest_title), rule.guestTitle);
        // الضيف تغيّر: صفة الضيف الغلط ما بتلزق بالاسم الجديد
        if (aiLoose(out.guestName) !== aiLoose(rule.guestName) && !String(data.guest_title || "").trim()) out.guestTitle = "";
        // المحرر كاتب «هالفقرة هوك» على كلام متحدث كامل: كلود بيحطه بخانة الهوك، بس هو كلام الفيديو ولازم يضل بالترجمة
        var hkR = (data.hook || []).map(val).filter(function (x) { return x && !(rule.notes || []).some(function (n0) { return aiLoose(n0).indexOf(aiLoose(x)) >= 0; }); });
        if (rule.secs) { var rt0 = " " + (rule.lines || []).map(function (l) { return aiLoose(l.text); }).join(" ") + " "; hkR = hkR.filter(function (x) { return rt0.indexOf(" " + aiLoose(x) + " ") < 0; }); }
        else (function () {
            var nv = (data.videos || []).length, used = {}, free = 0;
            (data.lines || []).forEach(function (d) { used[Math.round(+d.video) || 1] = 1; });
            for (var v0 = 1; v0 <= nv; v0++) used[v0] || (free = free ? -1 : v0);
            // رابط كامل بلا ولا سطر، والكلام كله بخانة الهوك: هاد كلام هالرابط
            if (nv < 2 || free < 1 || !hkR.length) return;
            var add = hkR.map(function (x) { return { video: free, from: "", to: "", speaker: "", text: [x], original: [] }; }), pos = data.lines.findIndex(function (d) { return (Math.round(+d.video) || 1) > free; });
            data = Object.assign({}, data, { lines: pos < 0 ? data.lines.concat(add) : data.lines.slice(0, pos).concat(add, data.lines.slice(pos)) }), hkR = [], out.vidGuess = true;
        })();
        var hk = hkR.join(" ");
        if (hk && !rule.hookNote && !rule.hook) out.hookNote = hk, out.hookFound = true;

        // الفيديوهات
        var vids = (data.videos || []).map(function (v) {
            var u = String(v.url || "").trim();
            if (!/^https?:\/\/\S+$/i.test(u) || !new RegExp(u.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?=$|[\\s)>\\]\"'،|])").test(flat)) { bad.push(u.slice(0, 60) || "رابط ناقص"); return null; }
            return { url: u, source: noPlat(val(v.source)), guest: v.guest_name ? { name: val(v.guest_name), title: val(v.guest_title) } : null };
        }).filter(Boolean);
        out.source = keepSrc(noPlat(val(data.source)) || (vids[0] ? vids[0].source : ""), rule.source);
        // أكتر من فيديو: الضيف الرئيسي هو ضيف الفيديو الأول، متل القارئ العادي (كل فيديو اسمه معه لحاله)
        if (vids.length > 1 && vids[0].guest && vids[0].guest.name) out.guestName = keep(vids[0].guest.name, rule.guestName), out.guestTitle = aiLoose(out.guestName) === aiLoose(rule.guestName) ? keep(vids[0].guest.title, rule.guestTitle) : vids[0].guest.title;
        var urls = vids.map(function (v) { return v.url; }), miss = (rule.links || []).filter(function (u) { return urls.indexOf(u) < 0; }), lost = [];
        if (urls.length) out.links = urls, out.link = urls[0];

        // المقاطع المكتوبة عند الرابط
        var rg = (data.ranges || []).map(function (r) { var a = time(r.from), b = time(r.to); a != null && b != null && b <= a && bad.push("توقيت " + r.from + " - " + r.to); return { from: a, to: b }; }).filter(function (r) { return r.from != null; });
        var rs = function (l) { return (l || []).map(function (r) { return r.from + "-" + r.to; }).join(); };
        if (!rg.length && (rule.ranges || []).length) lost.push("توقيت المقطع");
        else if (rg.length && rs(rg) !== rs(rule.ranges)) out.ranges = rg, out.timeRange = { from: rg[0].from, to: rg[rg.length - 1].to };

        // السبتايتل
        var L = data.lines.map(function (d) {
            var tx = [], og = [];
            (d.text || []).forEach(function (t) { t = val(t).replace(/\n/g, " "); t && (/[ء-ي]/.test(t) && !NON_AR_ARABIC_SCRIPT.test(t) ? tx : og).push(t); });
            (d.original || []).forEach(function (t) { t = val(t).replace(/\n/g, " "); t && og.push(t); });
            if (!tx.length) return null;
            var o = { start: time(d.from), text: tx.join(" ").replace(/\s+/g, " ").trim() }, en = time(d.to), sp = String(d.speaker || "").trim();
            if (en != null) { o.start != null && en <= o.start && bad.push("توقيت " + d.from + " - " + d.to); o.end = en; }
            tx.length > 1 && (o.parts = tx), og.length && (o.orig = og.join(" "));
            if (sp && inS(sp)) o.spk = aiLoose(sp) === aiLoose(out.guestName) || /^(?:ال)?ضيفة?$/.test(sp) ? out.guestName : sp, o.spk || delete o.spk;
            vids.length > 1 && (o.vid = Math.min(vids.length, Math.max(1, Math.round(+d.video) || 1)));
            return o;
        }).filter(Boolean);
        if (bad.length) return { why: "كُتب ما ليس موجودًا في السكربت: «" + bad[0] + "»" };
        // القارئ العادي وزّع كل متحدث على فيديوه، وكلود قرأ نفس الكلام (كله أو بعضه): التوزيع الكامل بيضل
        if (rule.secs && vids.length === rule.secs.length && urls.join("|") === (rule.links || []).join("|")) {
            var rt1 = " " + rule.lines.map(function (l) { return aiLoose(l.text); }).join(" ") + " ";
            L = L.filter(function (l) { return !(rule.notes || []).some(function (n0) { return aiLoose(n0).indexOf(aiLoose(l.text)) >= 0; }); });
            L.every(function (l) { return rt1.indexOf(" " + aiLoose(l.text) + " ") >= 0; }) ? L = rule.lines.map(function (l) { return Object.assign({}, l); }) : (delete out.secs);
        } else delete out.secs;
        // كل فيديو فيه متحدث واحد: كلهم أبيض (الأصفر للمحاور بنفس الفيديو)
        if (vids.length > 1 && L.some(function (l) { return l.start == null; })) vids.forEach(function (v, k) {
            var Z = L.filter(function (l) { return l.vid === k + 1; }), nm = Z.map(function (l) { return l.spk || ""; });
            nm.every(function (x) { return x === nm[0]; }) && Z.forEach(function (l) { l.spk && (l.who = l.spk, delete l.spk); });
        });
        if (!L.length && (rule.lines || []).length) return { why: "لم تُرجع ترجمة" };
        // سطر بلا توقيت بعد سطر إله بداية ونهاية: تكملة لنفس الجملة، ولو المتحدث غيره بيتقاسموا الوقت
        for (var u = 1; u < L.length; u++) {
            var pv = L[u - 1], cu = L[u];
            if (cu.start != null || cu.end != null || pv.start == null || pv.end == null || pv.vid !== cu.vid) continue;
            if ((pv.spk || "") !== (cu.spk || "")) { cu.start = pv.start, cu.end = pv.end; continue; }
            pv.parts = (pv.parts || [pv.text]).concat(cu.parts || [cu.text]), pv.text += " " + cu.text;
            if (cu.orig) pv.orig = (pv.orig ? pv.orig + " " : "") + cu.orig;
            L.splice(u--, 1);
        }
        // كم جملة بنفس المدى (كل متحدث جملة): منوزّع الوقت حسب طول الكلام، متل القارئ العادي
        for (var i = 0; i < L.length; i++) {
            var j = i;
            while (j + 1 < L.length && L[i].start != null && L[i].end != null && L[j + 1].start === L[i].start && L[j + 1].end === L[i].end && L[j + 1].vid === L[i].vid) j++;
            if (j > i) {
                var len = function (x) { return x.text.replace(/\s+/g, "").length || 1; }, S0 = L[i].start, D0 = L[i].end - S0, tot = 0, acc = 0, z;
                for (z = i; z <= j; z++) tot += len(L[z]);
                for (z = i; z <= j; z++) L[z].start = S0 + D0 * acc / tot, acc += len(L[z]), L[z].end = S0 + D0 * acc / tot;
            }
            i = j;
        }
        L.forEach(function (l, n0) { if (l.start == null && n0 > 0 && L[n0 - 1].vid === l.vid) l.start = L[n0 - 1].end != null ? L[n0 - 1].end : L[n0 - 1].start; });
        // كلود دمج جمل فصلها القارئ العادي (نفس الكلام ونفس الترتيب ونفس الوقت): منقسمها متل ما كانت
        (function () {
            var RR = rule.lines || [], o2 = [], k = 0;
            for (var a = 0; a < L.length; a++) {
                var want = aiLoose(L[a].text), g = [], acc = "";
                while (k < RR.length && acc.length < want.length) { acc = (acc ? acc + " " : "") + aiLoose(RR[k].text); g.push(RR[k++]); }
                if (acc !== want) return;
                var G = g[0], Z = g[g.length - 1];
                if (g.length < 2 || L[a].start != null && G.start != null && Math.abs(L[a].start - G.start) > .05 || L[a].end != null && Z.end != null && !Z.estEnd && Math.abs(L[a].end - Z.end) > .05) { o2.push(L[a]); continue; }
                g.forEach(function (x) { var c = {}; for (var y in x) c[y] = x[y]; L[a].spk ? c.spk = c.spk || L[a].spk : 0; L[a].vid && (c.vid = L[a].vid); o2.push(c); });
            }
            k === RR.length && (L = o2);
        })();
        // نفس الجملة عند القارئ العادي: مناخد نصها ونصها الأصلي وتقسيمها منه، وبس الوقت بيتغيّر لو اختلف
        var RL = rule.lines || [], used = {}, near = function (a, b) { return a == null ? b == null : b != null && Math.abs(a - b) < .05; }, timeCh = 0, spkCh = 0, origCh = 0, vidCh = 0, same = 0;
        L = L.map(function (l) {
            var best = -1;
            RL.forEach(function (r, n0) { if (!used[n0] && aiLoose(r.text) === aiLoose(l.text) && (best < 0 || Math.abs((r.start || 0) - (l.start || 0)) < Math.abs((RL[best].start || 0) - (l.start || 0)))) best = n0; });
            if (best < 0) return l;
            used[best] = 1, same++;
            var r0 = RL[best], o = {}, nx = RL[best + 1], x;
            for (x in r0) o[x] = r0[x];
            // نهاية مكتوبة بالسكربت (مش مستعارة من بداية اللي بعدها) وكلود نسيها
            var wrote = r0.end != null && !r0.estEnd && !(nx && near(nx.start, r0.end));
            if (l.end == null && !wrote) delete o.end, delete o.estEnd;
            if (!near(r0.start, l.start) && l.start != null) o.start = l.start, timeCh++;
            if (l.end != null && !near(r0.end, l.end)) o.end = l.end, delete o.estEnd, timeCh++;
            l.orig && !o.orig && (o.orig = l.orig, origCh++);
            var ks = function (s) { return !s || aiLoose(s) === aiLoose(out.guestName) || aiLoose(s) === aiLoose(rule.guestName) ? "" : aiLoose(s); };
            if (l.spk && ks(l.spk) !== ks(r0.spk)) o.spk = l.spk, spkCh++;
            else if (o.spk && rule.guestName && o.spk === rule.guestName) o.spk = out.guestName;
            (l.vid || 1) !== (r0.vid || 1) && vidCh++;
            l.vid ? o.vid = l.vid : delete o.vid;
            return o;
        });
        // جملة عند القارئ العادي وما طلعت عند كلود بأي شكل (ممكن قسّمها أو دمجها)
        var all = " " + L.map(function (l) { return aiLoose(l.text); }).join(" ") + " ";
        RL.forEach(function (r, n0) { used[n0] || all.indexOf(" " + aiLoose(r.text) + " ") >= 0 || miss.push(r.text.slice(0, 60)); });
        L.forEach(function (l, n0) {
            if (l.end != null) return;
            var nx = L[n0 + 1];
            if (nx && nx.vid === l.vid && nx.start != null && (l.start == null || nx.start > l.start)) { l.end = nx.start; return; }
            if (l.start == null) { l.end = null; return; }
            l.end = l.start + Math.max(3, l.text.split(/\s+/).length / 2.6), l.estEnd = true;
        });
        out.lines = L;
        delete out.videos;
        if (vids.length > 1 && L.length) {
            var old = rule.videos || [];
            out.videos = vids.map(function (v, n0) { var ov = old.filter(function (x) { return x.url === v.url; })[0] || {}; return { vid: n0 + 1, url: v.url, source: keepSrc(v.source, ov.source) || out.source, guest: v.guest || ov.guest || null }; });
            out.source = out.videos[0].source || out.source;
        }
        out.speakers = [out.guestName].concat(rule.speakers || []).filter(function (x, n0, a) { return x && a.indexOf(x) === n0; });
        if (vids.length < 2) {
            var gA = (data.guests || []).map(function (g0) { return { name: val(g0 && g0.name), title: val(g0 && g0.title) }; }).filter(function (g0) { return g0.name; });
            if (bad.length) return { why: "كُتب ما ليس موجودًا في السكربت: «" + bad[0] + "»" };
            // نفس ترتيب السكربت، مش ترتيب كلود
            var gI = function (g0) { var z = -1; (rule.guests || []).forEach(function (x, k) { z < 0 && aiLoose(x.name) === aiLoose(g0.name) && (z = k); }); return z < 0 ? 99 : z; };
            gA = gA.map(function (g0, k) { return { g: g0, k: k, o: gI(g0) }; }).sort(function (a, b) { return a.o - b.o || a.k - b.k; }).map(function (x) { return x.g; });
            out.guests = gA.length > 1 ? gA : (rule.guests || []).map(function (g0) { return { name: g0.name, title: g0.title }; });
            // «مين بيحكي» من كلود نفسه إذا كتبه، مش من تخمين القارئ العادي
            if (out.guests.length > 1) {
                var aiSp = data.lines.some(function (d) { return String(d && d.speaker || "").trim(); });
                aiSp && rule.spkGuess && (out.lines = L = L.map(function (l) { var d = data.lines.filter(function (z) { return (" " + aiLoose((z.text || []).join(" ")) + " ").indexOf(" " + aiLoose(l.text) + " ") >= 0; })[0], s = d && String(d.speaker || "").trim(); if (d) { if (s && inS(s)) l.spk = s; else l.spk = data.guest_name || rule.guestName; } return l; }));
                var wasG = (rule.lines || []).map(function (l) { return aiLoose(l.spk || rule.guestName); }).join("|");
                L.forEach(function (l) { l.spk || (l.spk = rule.guests && rule.guests.length > 1 && !aiSp ? rule.guestName : out.guestName); });
                duo(out), out.spkGuess = !aiSp && !!rule.spkGuess, out.spkUnknown = !aiSp && !!rule.spkUnknown;
                spkCh = L.map(function (l) { return aiLoose(l.spk || out.guestName); }).join("|") !== wasG ? 1 : 0;
            }
        }
        out.warn = [];
        var diff = [], F = [["title", "العنوان"], ["source", "المصدر"], ["location", "المكان"], ["guestName", "اسم الضيف"], ["guestTitle", "صفة الضيف"], ["link", "الرابط"]];
        F.forEach(function (f) { aiLoose(out[f[0]]) !== aiLoose(rule[f[0]]) && diff.push(f[1]); });
        rs(out.ranges) !== rs(rule.ranges) && diff.push("توقيت المقطع");
        var vk = function (l) { return (l || []).map(function (v) { return [v.url, aiLoose(v.source), aiLoose(v.guest && v.guest.name), aiLoose(v.guest && v.guest.title)].join("|"); }).join(); };
        (vidCh || vk(out.videos) !== vk(rule.videos)) && diff.push("الفيديوهات");
        var gk = function (l) { return (l || []).map(function (g0) { return aiLoose(g0.name) + "|" + aiLoose(g0.title); }).sort().join(); };
        vids.length < 2 && gk(out.guests) !== gk(rule.guests) && diff.push("الضيوف");
        out.hookNote !== rule.hookNote && diff.push("الهوك");
        if (same !== RL.length || same !== L.length) diff.push("أسطر الترجمة (" + RL.length + " ← " + L.length + ")");
        timeCh && diff.push("توقيت الترجمة"), spkCh && diff.push("مين بيحكي"), origCh && diff.push("النص الأصلي");
        return { q: out, miss: miss, lost: lost, diff: diff };
    }

    // ===== مطابقة الترجمة العربية مع كلام الضيف الفعلي =====
    // words: كلمات التفريغ ({t,s,e} بثواني المصدر). كل جملة إلها نص أصلي (orig) منطابقها كلمة بكلمة
    // مع التفريغ (محاذاة تسلسلية)، فبتاخد بداية أول كلمة ونهاية آخر كلمة انحكت فعلاً.
    // جملة بلا نص أصلي (أو ما تطابقت) بتنلصق على أقرب بداية كلام لوقتها بالسكربت.
    function rtNorm(w) { return String(w || "").normalize("NFKC").toLowerCase().replace(/[’']/g, "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/[^\p{L}\p{N}]/gu, ""); }
    // كلام الضيف عربي؟ (أغلب كلمات التفريغ بالحروف العربية) ← منطابق نص السكربت نفسه مع الكلام كلمة بكلمة
    function isArabicSpeech(words) {
        var n = 0, ar = 0, fa = 0;
        (words || []).forEach(function (w) { var t = String(w.t || w.n || "").trim(); if (!/\p{L}/u.test(t)) return; n++; if (NON_AR_ARABIC_SCRIPT.test(t) || /[ەێۆڵڕہھۋېټډړښځڅ]/.test(t) || /^(را|از|است|اند|بود|شد|های|ها|خواهد|نمی|برای)$/.test(t)) fa++; else /[\u0621-\u064A]/.test(t) && ar++; });
        // فارسي/أردو/كردي مكتوبين بالحرف العربي: أغلب كلماتهم بتشبه العربي، بس فيهم حروف (ی ک گ پ چ) ما بتيجي بتفريغ عربي
        return n >= 3 && ar / n >= 0.6 && !(fa >= 2 && fa / n >= 0.12);
    }
    function rtSim(a, b) {
        if (a === b) return 2;
        // حرف عطف/جر لازق: «والحكومة» = «الحكومة»، «بالقوة» = «القوة»
        if (a.length > 3 && b.length > 3 && (a.length === b.length + 1 && /^[وفبلك]/.test(a) && a.slice(1) === b || b.length === a.length + 1 && /^[وفبلك]/.test(b) && b.slice(1) === a)) return 1.5;
        if (a.length > 3 && b.length > 3 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) return 1;
        // مسافة تعديل صغيرة (أخطاء تفريغ/إملاء)
        if (Math.abs(a.length - b.length) > 2 || a.length < 4) return -1;
        var prev = [], cur, i, j;
        for (j = 0; j <= b.length; j++) prev[j] = j;
        for (i = 1; i <= a.length; i++) {
            cur = [i];
            for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
            prev = cur;
        }
        return prev[b.length] <= 1 + (a.length > 7 ? 1 : 0) ? 1 : -1;
    }
    function rtSpeech(L, W) {
        // كل كلمة مسموعة وحدة؛ القص بين جملتين بيفضّل السكتات (الضيف بياخد نفَس بين الجمل)
        // بداية مقطع عند Whisper = نهاية جملة؛ وقبل «و/and/et» مكان طبيعي للقص
        var CONJ = /^(?:و|وَ|and|et|und|y|ve|va|but|ولكن|لكن|اما|أما|ama|mais|aber|pero)$/;
        var U = W.map(function (w) { return { s: w.s, e: w.e, b: w.b, n: w.n }; });
        var cutPen = function (k) {
            if (k <= 0 || k >= U.length) return 0;
            var g = U[k].s - U[k - 1].e, p = g >= 0.3 ? 0 : 1.2 * (0.3 - Math.max(0, g)) / 0.3;
            if (U[k].b) p *= 0.15; else if (CONJ.test(U[k].n || "")) p *= 0.5;
            return p;
        };
        var n = L.length, m = U.length;
        if (!n || m < n) return;
        var anch = L.map(function (l, i) {
            var s0 = l.start, e0 = l.end;
            if (e0 == null || !(e0 > s0)) { var nx = L[i + 1]; e0 = nx && nx.start != null && nx.start > s0 ? nx.start : s0 != null ? s0 + 3 : null; }
            return { s: s0, e: e0 };
        });
        if (anch.filter(function (a) { return a.s != null; }).length < n / 2) return;
        // سرعة الحكي: طول الترجمة بالحروف مقابل مدة الكلام كلها — جملة طويلة بتاخد كلام أطول
        var chs = L.map(function (l) { return String(l.text || "").replace(/\s+/g, "").length || 1; }), sumC = 0, sumT = 0;
        // المدة = من أول كلمة لآخر كلمة (مع السكتات) — نفس وحدة طول الجملة (من بدايتها لنهايتها). قبل كانت مجموع الكلمات بس،
        // فجملة وحدة طويلة كانت «أرخص» إذا قصّت أول الكلام وآخره.
        chs.forEach(function (c) { sumC += c; }); sumT = U[m - 1].e - U[0].s;
        var rate = sumT > 0 ? sumC / sumT : 0;
        // التايم كود عند المحررين بالثواني المدوّرة: فرق لحد 0.6 ث ببلاش تقريباً
        var soft = function (d) { d = Math.abs(d); return Math.max(0, d - 0.6) + 0.1 * d; };
        var skip = function (u) { return 0.25 + (u.e - u.s); };
        var INF = 1e18, dp = [], fr = [];
        // أطول جملة ممكنة بالكلمات: جملة وحدة طويلة (تايم كود واحد لكل المقطع) لازم تقدر تاخد كل الكلام
        var WIN = Math.max(80, Math.ceil(3 * m / n));
        for (var i = 0; i <= n; i++) { dp.push(new Float64Array(m + 1).fill(INF)); fr.push(new Int32Array(m + 1).fill(-1)); }
        dp[0][0] = 0;
        for (var j = 1; j <= m; j++) dp[0][j] = dp[0][j - 1] + skip(U[j - 1]), fr[0][j] = -2;
        for (i = 1; i <= n; i++) {
            var a = anch[i - 1];
            for (j = 1; j <= m; j++) {
                // سكتة/كلام مش إله جملة (أو كلام شخص تالت) — ممكن بس بغرامة
                var best = dp[i][j - 1] + skip(U[j - 1]), bk = -2;
                for (var k = j - 1; k >= 0 && j - k <= WIN; k--) {
                    if (dp[i - 1][k] >= INF) continue;
                    var us = U[k].s, ue = U[j - 1].e, c0;
                    if (a.s != null) c0 = soft(us - a.s) + soft(ue - a.e) + 0.15 * Math.abs((ue - us) - (a.e - a.s));
                    else c0 = 0.3 * Math.abs((ue - us) - 2.5);
                    c0 += cutPen(k) + cutPen(j);
                    rate && (c0 += 0.35 * Math.abs((ue - us) - chs[i - 1] / rate));
                    var v = dp[i - 1][k] + c0;
                    v < best && (best = v, bk = k);
                }
                dp[i][j] = best, fr[i][j] = bk;
            }
        }
        var jj = 0, bv = INF;
        for (j = n; j <= m; j++) { var tail = 0; for (var t = j; t < m; t++) tail += skip(U[t]); dp[n][j] + tail < bv && (bv = dp[n][j] + tail, jj = j); }
        if (bv >= INF) return;
        var ii = n, out = [];
        while (ii > 0 && jj > 0) {
            var f0 = fr[ii][jj];
            if (f0 === -2) { jj--; continue; }
            if (f0 < 0) return;
            out[ii - 1] = { s: U[f0].s, e: U[jj - 1].e }, ii--, jj = f0;
        }
        if (ii > 0) return;
        L.forEach(function (l, li) { var o = out[li]; o && (l.start = o.s, l.end = o.e, l.how = "speech"); });
    }
    function retime(lines, words, opt) {
        opt = opt || {};
        var L = lines.map(function (l) { var o = {}; for (var k in l) o[k] = l[k]; o.how = "script"; delete o.wt; return o; });
        var W = (words || []).map(function (w) { return { n: rtNorm(w.t), s: +w.s, e: +w.e, b: w.b }; }).filter(function (w) { return w.n && isFinite(w.s) && isFinite(w.e); });
        if (!W.length || !L.length) return L;
        // الضيف بيحكي عربي ← نص السكربت العربي نفسه هو اللي انحكى: منطابقه كلمة بكلمة (وكل كلمة بتاخد وقتها → توقيت كل كابشن)
        var arSp = opt.arabic != null ? !!opt.arabic : isArabicSpeech(words);
        var T = [];
        L.forEach(function (l, li) {
            if (l.orig && String(l.orig).trim()) String(l.orig).split(/\s+/).forEach(function (w) { w = rtNorm(w); w && T.push({ n: w, li: li }); });
            else if (arSp) { l.wt = []; String(l.text || "").split(/\s+/).filter(Boolean).forEach(function (w, ti) { l.wt.push(null); w = rtNorm(w); w && T.push({ n: w, li: li, ti: ti }); }); }
        });
        if (T.length) {
            // محاذاة Needleman–Wunsch (بالذاكرة المختصرة: اتجاهات بس)
            var n = T.length, m = W.length, GAP = -0.6, sc = new Float64Array(m + 1), nx, dir = new Uint8Array((n + 1) * (m + 1)), i, j;
            for (j = 1; j <= m; j++) sc[j] = 0, dir[j] = 2; // كلام زيادة بأول التفريغ ببلاش
            for (i = 1; i <= n; i++) {
                nx = new Float64Array(m + 1);
                nx[0] = sc[0] + GAP, dir[i * (m + 1)] = 1;
                for (j = 1; j <= m; j++) {
                    var d0 = sc[j - 1] + rtSim(T[i - 1].n, W[j - 1].n), d1 = sc[j] + GAP, d2 = nx[j - 1] + (i === n ? 0 : GAP * 0.5);
                    d0 >= d1 && d0 >= d2 ? (nx[j] = d0, dir[i * (m + 1) + j] = 0) : d1 >= d2 ? (nx[j] = d1, dir[i * (m + 1) + j] = 1) : (nx[j] = d2, dir[i * (m + 1) + j] = 2);
                }
                sc = nx;
            }
            var hit = L.map(function () { return { s: null, e: null, k: 0 }; }), tok = L.map(function () { return 0; });
            T.forEach(function (t) { tok[t.li]++; });
            i = n, j = m;
            while (i > 0 && j > 0) {
                var dd = dir[i * (m + 1) + j];
                if (dd === 0) {
                    if (rtSim(T[i - 1].n, W[j - 1].n) > 0) {
                        var h = hit[T[i - 1].li], w = W[j - 1];
                        h.s = h.s == null ? w.s : Math.min(h.s, w.s), h.e = h.e == null ? w.e : Math.max(h.e, w.e), h.k++;
                        T[i - 1].ti != null && L[T[i - 1].li].wt && (L[T[i - 1].li].wt[T[i - 1].ti] = { s: w.s, e: w.e });
                    }
                    i--, j--;
                } else if (dd === 1) i--; else j--;
            }
            L.forEach(function (l, li) {
                var h = hit[li];
                if (tok[li] && h.k >= Math.max(1, Math.ceil(tok[li] * 0.3)) && h.e > h.s) l.start = h.s, l.end = h.e, l.how = "words";
                else if (l.wt) delete l.wt;
            });
        }
        // ما في نص أصلي بالسكربت (ترجمة عربية بس، والضيف بيحكي فارسي/عبري/…): ما منقدر نطابق كلمة بكلمة،
        // فمنقسم الكلام المسموع لمقاطع (عند كل سكتة) ومنوزّع الجمل عليها بالترتيب — كل جملة بتاخد المقاطع الأقرب
        // لوقتها بالسكربت ولطولها. هيك بتبلّش لما يبلّش الحكي وبتخلص لما يسكت، مش على الثانية المدوّرة تبع المحرر.
        if (!T.length) rtSpeech(L, W);
        // باقي الجمل: أقرب بداية كلام لوقت السكربت (±1.5 ث)
        var onsets = [];
        for (var q = 0; q < W.length; q++) (q === 0 || W[q].s - W[q - 1].e > 0.25) && onsets.push(W[q].s);
        L.forEach(function (l) {
            if (l.how === "words" || l.how === "speech" || l.start == null) return;
            var best = null, bd = 1.5;
            onsets.forEach(function (o) { var d = Math.abs(o - l.start); d <= bd && (bd = d, best = o); });
            if (best != null) { var dur = l.end != null ? l.end - l.start : null; l.start = best, dur != null && (l.end = best + dur), l.how = "snap"; }
        });
        // جملة بلا مطابقة بين جملتين متطابقتين: بتاخد الفراغ اللي بيناتهم
        for (var a = 0; a < L.length; a++) {
            if (L[a].how === "words" || L[a].how === "speech") continue;
            var pv = a > 0 ? L[a - 1] : null, nv = a + 1 < L.length ? L[a + 1] : null;
            if (pv && pv.end != null && L[a].start != null && L[a].start < pv.end) L[a].start = pv.end;
            if (nv && (nv.how === "words" || nv.how === "speech") && (L[a].end == null || L[a].end > nv.start)) L[a].end = nv.start;
        }
        // جملة طويلة فيها كذا سطر عند المحرر (تايم كود واحد لمقطع طويل) وما انطابقت كلمة بكلمة: كل سطر منلاقيله مكانه
        // على سكتات الضيف (نفس مطابقة المقاطع)، ومنحط بداية كل سطر كوقت لأول كلمة فيه (wt) ← الكابشنات بتنقص عندها
        L.forEach(function (l) {
            if (l.wt || !l.parts || l.parts.length < 2 || l.start == null || l.end == null || l.how === "words") return;
            var Ws = W.filter(function (w) { return w.s >= l.start - 0.05 && w.e <= l.end + 0.05; });
            if (Ws.length < l.parts.length + 1) return;
            var chs = l.parts.map(function (pt) { return String(pt).replace(/\s+/g, "").length || 1; }), tot = 0, cum = 0;
            chs.forEach(function (c) { tot += c; });
            var s0 = Ws[0].s, e0 = Ws[Ws.length - 1].e;
            var sub = l.parts.map(function (pt, pi) { var a0 = s0 + (e0 - s0) * cum / tot; cum += chs[pi]; return { text: pt, start: a0, end: s0 + (e0 - s0) * cum / tot, how: "script" }; });
            rtSpeech(sub, Ws);
            if (!sub.every(function (x) { return x.how === "speech"; })) return;
            var wt = [], toks = String(l.text || "").split(/\s+/).filter(Boolean), ti = 0;
            toks.forEach(function () { wt.push(null); });
            l.parts.forEach(function (pt, pi) {
                var n0 = String(pt).split(/\s+/).filter(Boolean).length;
                ti < wt.length && (wt[ti] = { s: sub[pi].start, e: sub[pi].start });
                ti += n0;
            });
            if (ti === toks.length) l.wt = wt;
        });
        // نهاية الجملة = آخر كلمة انحكت قبل الجملة اللي بعدها (إذا ما انعرفت من المطابقة)
        for (var b = 0; b < L.length; b++) {
            var nx2 = b + 1 < L.length ? L[b + 1].start : null;
            if (L[b].how !== "words" && L[b].how !== "speech") {
                var lastE = null, lim = L[b].end != null ? L[b].end + 1.0 : Infinity;
                W.forEach(function (w) { w.s >= L[b].start - 0.05 && w.e <= lim && (nx2 == null || w.e <= nx2 + 0.05) && (lastE = Math.max(lastE || 0, w.e)); });
                lastE != null && lastE > L[b].start && (L[b].end = lastE);
            }
            nx2 != null && L[b].end != null && L[b].end > nx2 && (L[b].end = nx2);
            (L[b].end == null || L[b].end <= L[b].start) && (L[b].end = nx2 != null ? nx2 : L[b].start + 2);
        }
        return L;
    }

    // ===== MMS: كلمات السكربت نفسها بأوقاتها (نفس ترتيب كلمات نص الجمل) =====
    // mmsW: [{s,e}] بثواني المصدر، وحدة لكل كلمة من نص الجمل (split على المسافات). منقارنها مع مطابقة Whisper:
    // جملة الطريقتين متفقين على بدايتها (±0.8 ث) ← MMS (حدوده أدق)؛ مختلفين ← Whisper (MMS بيزحط لما الصوت فيه كلام مش بالسكربت).
    function mergeMMS(lines, mmsW) {
        var k = 0, L = lines.map(function (l) { var o = {}; for (var x in l) o[x] = l[x]; return o; }), used = 0, tot = 0;
        var per = L.map(function (l) { var toks = String(l.text || "").split(/\s+/).filter(Boolean), wt = toks.map(function () { var w = mmsW[k++]; return w && isFinite(+w.s) && isFinite(+w.e) && +w.e > +w.s ? { s: +w.s, e: +w.e } : null; }); return wt; });
        if (k !== mmsW.length) return { lines: lines, used: 0, total: L.length };
        L.forEach(function (l, li) {
            var wt = per[li], ok = wt.filter(Boolean);
            if (!ok.length) return;
            tot++;
            var s0 = ok[0].s, e0 = ok[ok.length - 1].e;
            var agree = l.how === "words" ? Math.abs(s0 - l.start) <= 0.8 && Math.abs(e0 - l.end) <= 1.2 : l.how !== "speech" || Math.abs(s0 - l.start) <= 1.5;
            if (!agree) return;
            l.start = s0, l.end = e0, l.wt = wt, l.how = "mms", used++;
        });
        return { lines: L, used: used, total: tot };
    }
    // ===== أسطر بلا أي توقيت: أوقاتها من الصوت كله. W = كلمات التفريغ، mms = كلمات السكربت بأوقاتها، dur = طول الفيديو =====
    // بترجع { lines, fit } — fit = كم من الأسطر انسمع فعلاً (0..1)، أو null إذا ما في إشي نقارن فيه
    // فيديو واحد وترجمته بلا أي توقيت، بس تحت الرابط مكتوب «من - لـ»: الأسطر بتتوزع مبدئيًا على هالوقت حسب طولها،
    // والمطابقة مع الصوت بتضبطها بعدين. بلا هيك كل الترجمة كانت تنرمى بصمت
    function spreadLines(lines, ranges) {
        var R = (ranges || []).filter(function (r) { return r && r.from != null; }).map(function (r) { return { from: r.from, to: r.to }; }), len = function (l) { return String(l.text || "").replace(/\s+/g, "").length || 1; };
        if (!R.length || !lines.length) return false;
        var z = R[R.length - 1], open = z.to == null, tot = 0, T = 0, c = 0;
        if (open) z.to = z.from + Math.max(3, lines.map(function (l) { return l.text; }).join(" ").split(/\s+/).filter(Boolean).length / 2.6);
        R = R.filter(function (r) { return r.to > r.from; });
        if (!R.length) return false;
        R.forEach(function (r) { T += r.to - r.from; });
        lines.forEach(function (l) { tot += len(l); });
        lines.forEach(function (l) {
            var a = T * c / tot, b = T * (c += len(l)) / tot, k = 0;
            while (k < R.length - 1 && a >= R[k].to - R[k].from - .3) { var d = R[k].to - R[k].from; a = Math.max(0, a - d), b -= d, k++; }
            l.start = R[k].from + a, l.end = Math.min(R[k].to, Math.max(l.start + .3, R[k].from + b));
        });
        open && (lines[lines.length - 1].estEnd = true);
        return true;
    }
    function hearLines(lines, W, mms, dur, db) {
        W = (W || []).filter(function (w) { return w && isFinite(+w.s) && isFinite(+w.e); });
        var n = lines.length, len = function (l) { return String(l.text || "").replace(/\s+/g, "").length || 1; }, a0 = W.length ? W[0].s : 0, z0 = W.length ? W[W.length - 1].e : dur > 0 ? dur : lines.reduce(function (t, l) { return t + String(l.text || "").split(/\s+/).length / 2.3; }, 0);
        var ar = !W.length || isArabicSpeech(W), L, fit = null;
        var spread = function (A, s, e) { var t = 0, c = 0; A.forEach(function (l) { t += len(l); }); A.forEach(function (l) { l.start = s + (e - s) * c / t, c += len(l), l.end = s + (e - s) * c / t; }); };
        L = lines.map(function (l) { return Object.assign({}, l, { start: null, end: null }); });
        if (ar) {
            if (W.length) L = retime(L, W, { arabic: true }).map(function (l) { l.how !== "words" && (l.start = l.end = null, delete l.wt); return l; }), fit = L.filter(function (l) { return l.how === "words"; }).length / n;
            if (mms && mms.length && (fit == null || fit >= .5)) { var mg = mergeMMS(L, mms); mg.used && (L = mg.lines.map(function (l, k) { return W.length && L[k].start == null ? L[k] : l; })); }
        } else spread(L, a0, z0), L = retime(L, W, { arabic: false });
        // سطر ما انسمع: بياخد حصته من الوقت بين جيرانه
        for (var i = 0; i < n; i++) {
            if (L[i].start != null) continue;
            var j = i; while (j + 1 < n && L[j + 1].start == null) j++;
            var G = L.slice(i, j + 1), pv = L[i - 1], nx = L[j + 1], need = G.reduce(function (t, l) { return t + String(l.text || "").split(/\s+/).length * .42; }, 0);
            if (!pv && !nx) spread(G, a0, z0);
            else if (!pv) spread(G, Math.max(0, Math.min(nx.start, Math.max(a0, nx.start - need))), nx.start);
            else if (!nx) spread(G, pv.end, Math.max(pv.end + .3 * G.length, Math.min(pv.end + need, dur > 0 ? dur : 1e9)));
            else if (nx.start - pv.end >= .35 * G.length) spread(G, pv.end, Math.min(nx.start, pv.end + Math.max(need, .35 * G.length)));
            else { delete pv.wt; spread([pv].concat(G), pv.start, nx.start); }
            i = j;
        }
        for (i = 0; i < n; i++) {
            i && L[i].start < L[i - 1].end && (L[i].start >= L[i - 1].start + .2 ? L[i - 1].end = L[i].start : L[i].start = L[i - 1].end);
            L[i].end > L[i].start + .1 || (L[i].end = L[i].start + .3);
        }
        // أول الكلام وآخره: القص بيكون عند السكوت، مش بنص الكلمة
        if (W.length) {
            var near = function (t, k) { var b = 0; W.forEach(function (w, x) { Math.abs(w[k] - t) < Math.abs(W[b][k] - t) && (b = x); }); return b; }, ed = edges(W, near(L[0].start, "s"), near(L[n - 1].end, "e"), db);
            Math.abs(ed.from - L[0].start) <= .8 && (L[0].start = ed.from), Math.abs(ed.to - L[n - 1].end) <= 1.2 && ed.to > L[n - 1].start && (L[n - 1].end = ed.to);
        }
        return { lines: L, fit: fit };
    }
    // ===== Gemini: ربط الترجمة العربية بكلام الضيف بلغته (بالمعنى) =====
    function geminiPrompt(lines, W) {
        var src = W.map(function (w, i) { return i + ":" + String(w.t).trim(); }).join(" ");
        var ar = lines.map(function (l, li) { return "L" + li + ": " + String(l.text || "").split(/\s+/).filter(Boolean).map(function (w, i) { return i + ":" + w; }).join(" "); }).join("\n");
        return "عندك تفريغ كلام متحدث بلغته الأصلية، كل كلمة إلها رقم:\n" + src +
            "\n\nوعندك ترجمة عربية لكلامه مقسومة لجمل (L0، L1…)، كل كلمة عربية إلها رقم جوّا جملتها:\n" + ar +
            "\n\nالمطلوب لكل جملة عربية:\n" +
            "- from و to: رقم أول وآخر كلمة من التفريغ بتقابلها بالمعنى. الجمل بالترتيب وما بتتداخل. إذا جملة ما إلها مقابل بالكلام حط from و to = -1.\n" +
            "- anchors: لكل كلمة عربية إلها مقابل مباشر بالتفريغ زوج [رقم الكلمة العربية، رقم الكلمة بالتفريغ اللي بتقابلها]. " +
            "حاول تغطّي أكبر عدد من الكلمات، خصوصاً أول وآخر كلمة بالجملة والأسماء والأرقام والأفعال. أرقام التفريغ لازم تكون بين from و to وتزيد مع زيادة رقم الكلمة العربية.\n" +
            "- keep: الأسماء (أشخاص، أماكن، منظمات) والعبارات اللي ما بصير تنقسم على سطرين، مكتوبة بالعربي بالضبط زي ما هي بالجملة (كلمتين أو أكتر). إذا ما في حط [].\n" +
            "رجّع JSON بس بدون أي شرح: [{\"l\":0,\"from\":0,\"to\":12,\"anchors\":[[0,0],[1,2],[3,5]],\"keep\":[\"غادي آيزنكوت\"]}, ...]";
    }
    // معلومات للربط بالمعنى: وين كلمات كل جملة (إذا انطابقت مع كلام الضيف بالحرف)، وأسطر المحرر، والسكتات
    function alignHints(lines, W) {
        return {
            rng: lines.map(function (l) {
                if (l.how !== "words" || !l.orig) return null;
                var a = -1, b = -1;
                W.forEach(function (w, i) { var m = (+w.s + +w.e) / 2; m >= l.start - .02 && m <= l.end + .02 && (a < 0 && (a = i), b = i); });
                return a < 0 ? null : [a, b];
            }),
            parts: lines.map(function (l) { return l.parts && l.parts.length > 1 ? l.parts : null; }),
            gaps: W.map(function (w, i) { return i ? Math.round(1e3 * Math.max(0, w.s - W[i - 1].e)) / 1e3 : 0; })
        };
    }
    function applyAnchors(lines, W, resp, keepLineTimes) {
        var arr = resp;
        if (typeof arr === "string") { var m0 = /\[[\s\S]*\]/.exec(arr.replace(/```json|```/g, "")); try { arr = m0 ? JSON.parse(m0[0]) : null; } catch (e) { arr = null; } }
        if (!Array.isArray(arr)) return { lines: lines, used: 0, keep: [] };
        var L = lines.map(function (l) { var o = {}; for (var x in l) o[x] = l[x]; return o; }), used = 0, lastTo = -1, keep = [];
        arr.slice().sort(function (a, b) { return (+a.l) - (+b.l); }).forEach(function (r) {
            (Array.isArray(r.keep) ? r.keep : []).forEach(function (k) { k = String(k || "").trim(); k.split(/\s+/).length > 1 && k.length < 60 && keep.push(k); });
            var li = +r.l, l = L[li]; if (!l) return;
            var fr = Math.round(+r.from), to = Math.round(+r.to);
            if (!(fr >= 0 && to >= fr && to < W.length) || fr <= lastTo - 2) return;
            var s0 = +W[fr].s, e0 = +W[to].e;
            if (!(e0 > s0)) return;
            if (keepLineTimes && l.how === "words") { s0 = l.start, e0 = l.end; }
            lastTo = to;
            var toks = String(l.text || "").split(/\s+/).filter(Boolean), n = toks.length, wt = toks.map(function () { return null; });
            // نقاط الربط: [كلمة عربية، كلمة بالتفريغ] — مرتّبة ومتزايدة بالاتجاهين (اللي بيرجع لورا بينشال)
            var P = [[0, fr]];
            (Array.isArray(r.anchors) ? r.anchors : []).map(function (an) { return [Math.round(+an[0]), Math.round(+an[1])]; })
                .filter(function (an) { return an[0] > 0 && an[0] < n && an[1] >= fr && an[1] <= to; })
                .sort(function (a, b) { return a[0] - b[0]; })
                .forEach(function (an) { var lp = P[P.length - 1]; an[0] > lp[0] && an[1] >= lp[1] && P.push(an); });
            P[P.length - 1][0] < n - 1 && P.push([n - 1, Math.max(P[P.length - 1][1], to)]);
            // كل كلمة عربية بتاخد وقت كلمة من كلام الضيف: المربوطة مباشرة، والباقي بالنسبة بين أقرب ربطين
            // (على ترتيب كلمات الضيف مش على الوقت — هيك السكتات بالنص ما بتلخبط التقدير)
            for (var q = 0; q + 1 < P.length; q++) {
                var a = P[q], b = P[q + 1];
                for (var t = a[0]; t <= b[0]; t++) {
                    var si = Math.round(a[1] + (b[1] - a[1]) * (t - a[0]) / Math.max(1, b[0] - a[0]));
                    // «أنفسنا»=ourselves و«أين»=where: «إذن» اللي بينهم بعد ourselves، مش معها — القصّة قبلها ما بتاكل كلمة الجملة السابقة
                    t > a[0] && b[1] > a[1] && (si = Math.max(si, a[1] + 1));
                    wt[t] = { s: +W[si].s, e: +W[si].e, a: t === a[0] || t === b[0] };
                }
            }
            wt[0] = { s: s0, e: wt[0] ? wt[0].e : s0, a: true };
            // الأوقات لازم تزيد، وجوّا حدود الجملة
            var prev = s0;
            for (var u = 1; u < n; u++) { var w = wt[u]; if (!w) continue; w.s = Math.max(prev, Math.min(e0, w.s)); w.e = Math.max(w.s, Math.min(e0, w.e)); prev = w.s; }
            l.start = s0, l.end = e0, l.wt = wt, l.how = l.how === "words" ? "words" : "ai", used++;
        });
        return { lines: L, used: used, keep: keep };
    }

    // ===== الأذن التانية: مقارنة تفريغ Whisper مع تفريغ Qwen3-ASR لنفس الصوت =====
    // W = كلمات Whisper [{t,s,e}] (ثواني من بداية المقطع)، Q = {text, words:[{t,s,e}]} من Qwen (الأوقات إذا اللغة مدعومة للتوقيت)،
    // vad = مقاطع الكلام [{s,e}] (نفس المرجع). الخرج: كلمات مصلّحة + أماكن الشك.
    // القواعد: الكلمة اللي الاتنين سمعوها = أكيدة (وإذا Qwen إله وقت دقيق منوخده). كلام Whisper لحاله بمكان سكوت = هلوسة ← بينشال.
    // كلام كل واحد سمعه غير التاني = شك ← بيطلع بالمراجعة. كلام Qwen سمعه وWhisper فوّته (مع وقت) ← بينضاف.
    function secondEar(W, Q, vad) {
        W = (W || []).map(function (w) { var o = {}; for (var k in w) o[k] = w[k]; return o; });
        var qw = Q && Q.words && Q.words.length ? Q.words.slice() : String(Q && Q.text || "").split(/\s+/).filter(Boolean).map(function (t) { return { t: t }; }),
            timed = !!(Q && Q.words && Q.words.length), n = W.length, m = qw.length;
        var res = { words: W, doubts: [], agree: 0, retimed: 0, dropped: 0, added: 0, timed: timed, used: false };
        if (!n || !m || n * m > 2.5e7) return res; // مقابلة طويلة جداً (٥ آلاف كلمة × ٥ آلاف): المقارنة بتجمّد اللوحة، منكمّل بـ Whisper لحاله
        var A = W.map(function (w) { return rtNorm(w.t); }), B = qw.map(function (w) { return rtNorm(w.t); });
        // أطول تسلسل مشترك (مع تشابه الكلمات بدل التطابق الحرفي)
        var D = [], i, j;
        for (i = 0; i <= n; i++) { D[i] = new Int32Array(m + 1); }
        for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--)
            D[i][j] = A[i] && B[j] && rtSim(A[i], B[j]) > 0 ? D[i + 1][j + 1] + 1 : Math.max(D[i + 1][j], D[i][j + 1]);
        var pairs = []; i = 0; j = 0;
        while (i < n && j < m) {
            if (A[i] && B[j] && rtSim(A[i], B[j]) > 0 && D[i][j] === D[i + 1][j + 1] + 1) pairs.push([i, j]), i++, j++;
            else if (D[i + 1][j] >= D[i][j + 1]) i++; else j++;
        }
        var nWords = A.filter(Boolean).length;
        res.agree = nWords ? pairs.length / nWords : 0;
        // اللغة مش مدعومة أو Qwen سمع إشي تاني كلياً ← ما منعتمد عليه
        if (res.agree < 0.35) return res;
        res.used = true;
        var inSpeech = function (s, e) {
            if (!vad || !vad.length || !(e > s)) return 1;
            var ov = 0; vad.forEach(function (v) { ov += Math.max(0, Math.min(e, v.e) - Math.max(s, v.s)); });
            return ov / (e - s);
        };
        // الكلمات المتفق عليها: وقت Qwen (محاذاة إجبارية) أدق من تخمين Whisper — إذا معقول
        timed && pairs.forEach(function (pr) {
            var w = W[pr[0]], q = qw[pr[1]];
            if (!(q.e > q.s) || q.e - q.s > 3) return;
            if (Math.abs(q.s - w.s) > 0.12 || Math.abs(q.e - w.e) > 0.12) w.s = q.s, w.e = q.e, w.q = 1, res.retimed++;
            w.ok = 1;
        });
        timed || pairs.forEach(function (pr) { W[pr[0]].ok = 1; });
        // الفجوات بين الكلمات المتفق عليها
        var gaps = [], pi = -1, pj = -1;
        pairs.concat([[n, m]]).forEach(function (pr) {
            var wr = [], qr = [];
            for (var a = pi + 1; a < pr[0]; a++) A[a] && wr.push(a);
            for (var b = pj + 1; b < pr[1]; b++) B[b] && qr.push(b);
            (wr.length || qr.length) && gaps.push({ w: wr, q: qr, ps: pi >= 0 && pi < n ? W[pi].e : 0, ns: pr[0] < n ? W[pr[0]].s : (n ? W[n - 1].e : 0) });
            pi = pr[0], pj = pr[1];
        });
        var drop = {}, add = [];
        gaps.forEach(function (g0) {
            var wTxt = g0.w.map(function (k) { return W[k].t; }).join(" "), qTxt = g0.q.map(function (k) { return qw[k].t; }).join(" ");
            var s0 = g0.w.length ? W[g0.w[0]].s : g0.ps, e0 = g0.w.length ? W[g0.w[g0.w.length - 1]].e : g0.ns;
            if (g0.w.length && !g0.q.length) {
                // Whisper لحاله: إذا أغلبه بالسكوت = هلوسة
                if (inSpeech(s0, e0) < 0.3) { g0.w.forEach(function (k) { drop[k] = 1; }); res.dropped += g0.w.length; return; }
                g0.w.length >= 2 && res.doubts.push({ s: s0, e: e0, why: "whisper", w: wTxt, q: "" });
                return;
            }
            if (!g0.w.length && g0.q.length) {
                // Qwen سمع كلام Whisper فوّته
                if (timed && g0.q.length >= 1) {
                    var qa = g0.q.map(function (k) { return qw[k]; }).filter(function (q) { return q.e > q.s; });
                    if (qa.length && inSpeech(qa[0].s, qa[qa.length - 1].e) >= 0.5) { qa.forEach(function (q) { add.push({ t: q.t, s: q.s, e: q.e, q: 1, ok: 1 }); }); res.added += qa.length; return; }
                }
                g0.q.length >= 2 && res.doubts.push({ s: timed && qw[g0.q[0]].e > 0 ? qw[g0.q[0]].s : g0.ps, e: timed && qw[g0.q[g0.q.length - 1]].e > 0 ? qw[g0.q[g0.q.length - 1]].e : g0.ns, why: "qwen", w: "", q: qTxt });
                return;
            }
            // الاتنين سمعوا إشي مختلف بنفس المكان
            (g0.w.length + g0.q.length >= 3) && res.doubts.push({ s: s0, e: e0, why: "diff", w: wTxt, q: qTxt });
        });
        var out = W.filter(function (w, k) { return !drop[k]; }).concat(add).sort(function (a, b) { return a.s - b.s; });
        // الأوقات ما بتتداخل
        for (var u = 1; u < out.length; u++) if (out[u].s < out[u - 1].e) out[u - 1].e = Math.max(out[u - 1].s + 0.02, out[u].s);
        res.words = out;
        return res;
    }

    // ===== المراجعة قبل التطبيق: فحص كل كابشن (توقيت + نص) =====
    // cues = [{text,start,end,how}] (ثواني سيكونس)، doubts/vad بنفس المرجع. بيرجّع لكل كابشن فيه مشكلة سبب واضح.
    function reviewCues(cues, doubts, vad) {
        var out = [];
        (cues || []).forEach(function (c0, k) {
            var why = [], d = c0.end - c0.start;
            if (!(d > 0)) why.push("توقيته مقلوب أو صفر");
            else if (d < 0.6) why.push("قصير جدًا (" + d.toFixed(1) + " ث)");
            else if (d > 7.5) why.push("طويل جدًا (" + d.toFixed(1) + " ث)");
            if (c0.how === "script") why.push("لم يُربط بكلام الضيف — موضوع على توقيت السكربت");
            if (vad && vad.length) {
                var inS = vad.some(function (v) { return c0.start >= v.s - 0.25 && c0.start <= v.e + 0.1; });
                inS || why.push("يبدأ وقت سكوت");
            }
            (doubts || []).forEach(function (dd) {
                if (dd.e > c0.start && dd.s < c0.end) why.push(dd.why === "diff" ? "سمع المحركان كلامًا مختلفًا: «" + dd.w + "» / «" + dd.q + "»" : dd.why === "whisper" ? "سمع Whisper «" + dd.w + "» ولم يسمعه Qwen" : "سمع Qwen «" + dd.q + "» ولم يلتقطه Whisper");
            });
            k && c0.start < cues[k - 1].end - 0.05 && why.push("متداخل مع السابق");
            why.length && out.push({ i: k, start: c0.start, end: c0.end, text: c0.text, why: why });
        });
        return out;
    }

    // ===== قصّات الكابشن على حدود كلام الضيف =====
    // الربط بالمعنى بيحط القصّة على أول كلمة مربوطة — فممكن تيجي قبل آخر كلمة بالجملة («…are | spreading.») أو بعد
    // «and Mayor» لأنه ربط الاسم بس. إذا في قريب (≤ ٠.٩٥ ث) نهاية جملة/فاصلة بكلام الضيف أو سكتة واضحة، القصّة بتنزاح لعندها.
    // cues: [{start,end}] مرتبة، W: كلمات [{s,e,p(نقطة),c(فاصلة)}] بنفس المرجع. بيرجّع عدد القصّات اللي انزاحت.
    function snapCuts(cues, W, opt) {
        opt = opt || {};
        var MAXD = opt.maxDist || 0.95, MINC = opt.minDur || 0.8, LEAD = 0.08, moved = 0;
        if (!W || W.length < 2 || !cues || cues.length < 2) return 0;
        var B = [];
        for (var i = 0; i + 1 < W.length; i++) {
            var g0 = W[i + 1].s - W[i].e, st = W[i].p ? 3 : W[i].c ? 2 : 0;
            g0 >= 0.35 ? st += 2 : g0 >= 0.2 && (st += 1);
            st && B.push({ t: Math.max(W[i].e, W[i + 1].s - LEAD), st: st });
        }
        if (!B.length) return 0;
        for (var k = 0; k + 1 < cues.length; k++) {
            var a = cues[k], b = cues[k + 1], t = b.start;
            if (Math.abs(a.end - t) > 0.05) continue;
            // أول كلمة بالكابشن معروف وقتها بالحرف (ضيف عربي) ← القصّة صح، ما منسحبها على سكتة قبلها
            if (b.wx) continue;
            // القصّة أصلاً على حد قوي ← ما منلمسها
            if (B.some(function (x) { return x.st >= 2 && Math.abs(x.t - t) <= 0.15; })) continue;
            var best = null, bs = -1e9;
            B.forEach(function (x) {
                var d = Math.abs(x.t - t);
                if (d > MAXD || d < 0.15) return;
                var sc = x.st * 0.35 - d;
                sc > bs && (bs = sc, best = x);
            });
            if (!best || bs < -0.45) continue;
            var nt = best.t;
            // الكابشنين لازم يضلوا بينقروا
            if (nt - a.start < MINC || b.end - nt < MINC) continue;
            a.end = nt, b.start = nt, moved++;
        }
        return moved;
    }

    // ===== كل قصّات الجملة سوا =====
    // القصّة لحالها ما بتقدر توصل لسكتة بعيدة لأنها بتصغّر جارها، فمنختار أماكن كل قصّات الجملة مع بعض (برمجة ديناميكية).
    // المرشّحين: بدايات كلمات الضيف. الكلفة: البعد عن مكان الربط بالمعنى (al) − مكافأة السكتة + نقص وقت القراءة.
    // cues: [{start,end,text,ls,al}] مرتبة، W كلمات [{s,e,p,c}]، vad مقاطع الكلام [{s,e}] — كلهم بنفس المرجع. بيرجّع عدد اللي انزاح.
    function fitCuts(cues, W, vad, o) {
        o = o || {};
        var A = o.dist || .6, G = o.pause || 3.5, R = o.read || 1.5, ST = null == o.stay ? .4 : o.stay, T = null == o.th ? .15 : o.th, FEW = null == o.few ? 2 : o.few, MIN = o.min || .62, LEAD = .08, LATE = null == o.late ? .5 : o.late, REL = null == o.rel ? .6 : o.rel, moved = 0;
        if (!cues || cues.length < 2 || !W || W.length < 3) return 0;
        var C = W.map(function (w, i) {
            var sil = 0, t = w.s - LEAD;
            // السكتة قبل الكلمة: من الصوت نفسه (توقيت الكلمة ممكن يكون أبكر أو أأخر بشوي)
            for (var k = 1; k < (vad || []).length; k++) {
                var a = vad[k - 1].e, b = vad[k].s;
                // أول كلمة بعد السكتة مكتوب وقتها متأخر لحد LATE: الصوت رجع قبلها وما في كلمة غيرها، فبدايتها هي رجوع الصوت
                if (b - a >= .1 && w.s >= a - .05 && w.s <= b + LATE && (!i || W[i - 1].s < a)) { sil = b - a; t = Math.max(a, (w.s > b + .2 ? b : Math.max(w.s, b)) - LEAD); break; }
            }
            i && !sil && (t = Math.max(t, Math.min(W[i - 1].e, w.s)));
            return { t: t, b: Math.max(0, Math.min(.5, sil) - T) * G + (i && W[i - 1].p ? .3 : i && W[i - 1].c ? .15 : 0) };
        });
        var need = function (c) { return Math.min(1.6, Math.max(.85, String(c.text || "").replace(/[\u064B-\u0652\u0640]/g, "").length / 20)); };
        // بداية الجملة الجديدة ترجع لمكان الربط (خطوات القراءة قبلها ممكن تكون سحبتها على آخر الجملة السابقة)
        for (var r0 = 1; r0 < cues.length; r0++) { var cr = cues[r0], cp = cues[r0 - 1]; if (cr.ls && null != cr.al && Math.abs(cp.end - cr.start) < .05 && Math.abs(cr.al - cr.start) < .6 && cr.end - cr.al >= MIN && cr.al - cp.start >= MIN) cr.start = cp.end = cr.al; }
        for (var i0 = 0; i0 < cues.length;) {
            var i1 = i0 + 1;
            while (i1 < cues.length && !cues[i1].ls && cues[i1].start - cues[i1 - 1].end < 1.5) i1++;
            var S = cues[i0].start, E = cues[i1 - 1].end, n = i1 - i0;
            if (n > 1) {
                // مكان القصّة الحالي مرشّح كمان (وإله أفضلية ST): ما بتنزاح إلا لسبب واضح
                var old = cues.slice(i0, i1).map(function (x) { return x.start; }),
                    K = C.concat(old.slice(1).filter(function (t) { return !C.some(function (x) { return Math.abs(x.t - t) < .02; }); }).map(function (t) { return { t: t, b: 0 }; }))
                        .filter(function (x) { return x.t > S + MIN && x.t < E - MIN; }).sort(function (x, y) { return x.t - y.t; }), m = K.length;
                // جملة عربية من ٣-٤ كلمات فوق كلمة وحدة من كلام الضيف («and |») = قصّة بمكان غلط حتى لو بعدها سكتة
                var cnt = function (a, b) { var z0 = 0; W.forEach(function (w) { w.s >= a - .05 && w.s < b - .05 && z0++; }); return z0; };
                // per = كم كلمة من كلام الضيف لازم تمرق تحت كل كلمة عربية على الأقل (نص معدّل الجملة نفسها)
                var arN = 0; for (var qn = i0; qn < i1; qn++) arN += String(cues[qn].text || "").trim().split(/\s+/).length;
                var per = Math.max(.5, Math.min(1.25, cnt(S, E) / Math.max(1, arN) * REL));
                var durC = function (c, a, b) { var d = b - a; return d < MIN ? 1e6 : Math.max(0, need(c) - d) * R + Math.max(0, String(c.text || "").trim().split(/\s+/).length * per - cnt(a, b)) * FEW; };
                // f[j][x] = أقل كلفة لما القصّة رقم j تكون عند المرشّح x
                var f = [], bk = [];
                for (var j = 1; j < n; j++) {
                    f[j] = [], bk[j] = [];
                    var al = null == cues[i0 + j].al ? cues[i0 + j].start : cues[i0 + j].al;
                    for (var x = 0; x < m; x++) {
                        var c0 = Math.abs(K[x].t - al) * A - K[x].b - (Math.abs(K[x].t - old[j]) < .02 ? ST : 0), best = 1e9, bi = -1;
                        if (j === 1) best = durC(cues[i0], S, K[x].t);
                        else for (var y = 0; y < x; y++) { var v = f[j - 1][y] + durC(cues[i0 + j - 1], K[y].t, K[x].t); v < best && (best = v, bi = y); }
                        f[j][x] = best + c0, bk[j][x] = bi;
                    }
                }
                var be = 1e5, bx = -1;
                for (var z = 0; z < m; z++) { var v2 = f[n - 1][z] + durC(cues[i1 - 1], K[z].t, E); v2 < be && (be = v2, bx = z); }
                if (bx >= 0) for (var q = n - 1; q >= 1; q--) {
                    var c = cues[i0 + q], nt = K[bx].t;
                    Math.abs(c.start - nt) > .04 && moved++;
                    cues[i0 + q - 1].end = nt, c.start = nt, bx = bk[q][bx];
                }
            }
            i0 = i1;
        }
        return moved;
    }

    // ===== كل ترجمة على أول كلمة من كلامها بالزبط =====
    // st = رقم أول كلمة لكل كابشن (من xalign spot). القاعدة: الترجمة ما بتسبق كلامها أبداً، وبتطلع معه (فريم واحد قبله).
    // بعد سكتة: بداية الكلام من الصوت نفسه، لأن المحرك أحياناً بيبلّش الكلمة جوّا السكتة.
    // الترجمة السابقة بتضل ظاهرة لحد ما تطلع الجديدة. اللي ما بيلحق ينقرا بيندمج مع جاره، وما منزيح جاره عن كلامه
    function spotCues(cues, st, W, vad, o) {
        o = o || {};
        if (!st || st.length !== cues.length || !W) return null;
        var LEAD = .04, V = (vad || []).slice().sort(function (a, b) { return a.s - b.s; }), n = cues.length, i, k;
        var on = function (i0) {
            var w = W[i0], pv = W[i0 - 1], t = w.s;
            for (var q = 0; q < V.length; q++) {
                var a = q ? V[q - 1].e : 0, b = V[q].s;
                if (q && b - a < .1) continue;
                // الكلمة بلّشت جوّا سكتة، أو تأخر وقتها شوي عن رجوع الصوت (أكتر من 0.12 ث = نفَس قبل الكلمة)
                if (w.s >= a - .05 && w.s <= b + .3 && w.e > b && (!pv || pv.s < a)) { t = w.s < b || w.s - b <= .12 ? b : w.s; break; }
            }
            return Math.max(0, t - LEAD);
        };
        var C = cues.map(function (c, j) { var z = {}; for (var x in c) z[x] = c[x]; z.k = st[j]; z.start = on(st[j]); return z; });
        for (i = 1; i < n; i++) if (!(C[i].k > C[i - 1].k)) return null;
        for (i = 1; i < n; i++) if (C[i].start <= C[i - 1].start + .05) C[i].start = C[i - 1].start + .05;
        var endAll = null != o.end ? o.end : cues[n - 1].end, fix = function () { for (var j = 0; j < C.length; j++) C[j].end = j + 1 < C.length ? C[j + 1].start : Math.max(endAll, C[j].start + .5); };
        fix();
        var len = function (t) { return String(t || "").replace(/[\u064B-\u0652\u0640]/g, "").length; }, MAX = o.max || 32, merged = 0,
            need = function (c) { return Math.max(.7, Math.min(1.2, len(c.text) / 26)); };
        for (i = 0; i < C.length; i++) {
            var c = C[i], d = c.end - c.start;
            if (d >= need(c)) continue;
            var L = C[i - 1], N = C[i + 1], ok = function (a, b) { return a && b && (a.spk || "") === (b.spk || "") && len(a.text) + 1 + len(b.text) <= MAX; };
            // مع اللي بعده: بيطلعوا سوا على كلام الأول. مع اللي قبله: بيبيّن قبل كلامه، فبس إذا الفرق صغير
            var gN = ok(c, N) ? N.end - c.start : -1, gL = ok(L, c) ? c.end - L.start : -1;
            if (gN < 0 && gL < 0) continue;
            var early = L ? c.start - L.start : 9, late = N ? N.start - c.start : 9;
            // كل دمج بيبيّن نص قبل كلامه بمقدار: منختار الأقل، وبداية جملة جديدة ما بتلزق باللي قبلها إلا مضطرين
            var pN = gN < 0 ? 1e9 : late + (N.sb ? .6 : 0), pL = gL < 0 ? 1e9 : early + (c.sb ? .6 : 0);
            if (Math.min(pN, pL) > 1.3) continue;
            if (pN <= pL) { c.text = c.text + " " + N.text; C.splice(i + 1, 1); } else { L.text = L.text + " " + c.text; C.splice(i, 1); i--; }
            merged++, fix(), i--;
            i < -1 && (i = -1);
        }
        // لسا قصيرة وما اندمجت: اللي بعدها بتستنى شوي (لحد 0.4 ث). التأخير البسيط ما بيبيّن، التقديم بيبيّن
        for (i = 0; i + 1 < C.length; i++) {
            var lk = need(C[i]) - (C[i].end - C[i].start), z1 = C[i + 1], z2 = C[i + 2], sl = z1.end - z1.start - need(z1);
            // اللي بعدها ما عندها وقت زيادة: بتاخد من اللي وراها (الدور بيوصلها بالدورة الجاي)
            sl < .02 && z2 && (sl = Math.max(0, sl) + Math.min(.25, Math.max(0, z2.end - z2.start - need(z2))));
            lk > .02 && sl > .02 && (C[i + 1].start += Math.min(.4, lk, sl), fix());
        }
        C.forEach(function (x) { delete x.k; });
        return { cues: C, merged: merged };
    }

    // لغة ما إلها مودل توقيت بالمحرك التاني (فارسي، تركي، عبري…): MMS بيوقّت كلمات التفريغ نفسها على الصوت.
    // نفس الكلمات بنفس العدد، بس بأوقات أدق. null = الرد مش منطقي ومنضل على Whisper
    function wordTimes(W, M) {
        if (!W || !M || W.length < 3 || M.length !== W.length) return null;
        var d = [], i, out = [];
        for (i = 0; i < W.length; i++) {
            if (!(M[i].e >= M[i].s) || i && M[i].s < M[i - 1].s - .01) return null;
            d.push(Math.abs(M[i].s - W[i].s));
            out.push(Object.assign({}, W[i], { s: M[i].s, e: Math.max(M[i].e, M[i].s + .04) }));
        }
        var z = d.slice().sort(function (a, b) { return a - b; });
        return z[Math.floor(z.length / 2)] <= .6 && z[Math.floor(z.length * .9)] <= 3 ? out : null;
    }

    // ===== كلود بيقسّم الترجمة وبيربط كل سطر بأول كلمة من كلامه (أرقام بس، النص والوقت من عنا) =====
    // lines: [{ words: [كلمات عربية], brk: [أرقام الكلمات اللي المحرر كسر السطر عندها] }]، W: [{t,s,e}]
    function splitAsk(lines, W) {
        var cl = function (t) { return String(t || "").replace(/[<>|\r\n]/g, " ").replace(/\s+/g, " ").trim(); }, a = [];
        W.forEach(function (w, k) { k && w.s - W[k - 1].e >= .3 && a.push("---"); a.push(k + "|" + w.s.toFixed(1) + "|" + (cl(w.t) || "?")); });
        return "<speech>\n" + a.join("\n") + "\n</speech>\n<translation>\n" + lines.map(function (l, k) {
            return "L" + k + " " + l.words.map(function (w, j) { return (j && (l.brk || []).indexOf(j) >= 0 ? "/ " : "") + j + ":" + cl(w); }).join(" ");
        }).join("\n") + "\n</translation>";
    }
    // بيفحص الرد حرف حرف: كل كلمة عربية مرة وحدة وبالترتيب، والبدايات بتزيد. أي خلل = why، ومنكمّل بالنموذج المحلي
    // o.rng: [من،لـ] بالثواني لكل سطر (وقت المحرر بالسكربت) — ربط بعيد كتير عنه مرفوض
    function splitCheck(data, lines, W, o) {
        o = o || {};
        var S = data && data.subs, int = function (x) { return "number" === typeof x && isFinite(x) && Math.floor(x) === x; };
        if (!Array.isArray(S) || !S.length || S.length > 600) return { why: "رد فاضي" };
        var li = 0, at = 0, last = -1, out = [], far = 0;
        for (var k = 0; k < S.length; k++) {
            var z = S[k];
            if (!z || !int(z.line) || !int(z.from) || !int(z.to) || !int(z.start)) return { why: "رقم ناقص" };
            if (at >= lines[li].words.length) li++, at = 0;
            if (li >= lines.length || z.line !== li || z.from !== at || z.to < z.from || z.to >= lines[li].words.length) return { why: "الكلمات مش كاملة أو مش بالترتيب" };
            if (z.start <= last || z.start >= W.length) return { why: "ترتيب البدايات غلط" };
            var tx = lines[li].words.slice(z.from, z.to + 1).join(" ");
            if (tx.replace(/[\u064B-\u0652\u0640]/g, "").length > (o.max || 32) + 4 && z.to > z.from) return { why: "سطر أطول من المسموح" };
            var g = o.rng && o.rng[li], t = W[z.start].s;
            g && (t < g[0] - 4 || t > g[1] + 4) && far++;
            out.push({ line: li, sb: 0 === z.from || (lines[li].brk || []).indexOf(z.from) >= 0, ls: 0 === z.from, text: tx, start: z.start });
            at = z.to + 1, last = z.start;
        }
        if (li !== lines.length - 1 || at !== lines[li].words.length) return { why: "سطر ناقص" };
        if (far > Math.max(1, .15 * S.length)) return { why: "الربط بعيد عن توقيت السكربت" };
        var N = (Array.isArray(data.notes) ? data.notes : []).filter(function (x) { return x && int(x.line) && lines[x.line] && String(x.text || "").trim(); }).slice(0, 6)
            .map(function (x) { return { line: x.line, kind: x.kind, text: String(x.text).replace(/[<>\r\n]/g, " ").trim().slice(0, 220) }; });
        return { subs: out, notes: N };
    }

    // حدود المقابلة من الصوت بأي لغة: أقرب «بداية جملة» لوقت المحرر، وأقرب «نهاية جملة».
    // W = كلمات التفريغ [{t,s,e}]، db = مستوى الصوت كل 10ms (نفس المرجع). الخرج {from,to,k0,k1} أو null
    function sentenceSpan(W, from, to, db) {
        W = (W || []).filter(function (w) { return w && w.e >= w.s && String(w.t || "").trim(); });
        if (W.length < 3 || !(to > from)) return null;
        var END = /[.!?؟。…]["'”’»)\]]*$/, WIN = 3.5;
        // قوة الحد بين الكلمة k-1 والكلمة k: 0 = علامة نهاية جملة، 2 = سكتة واضحة بس، null = نص جملة
        function cost(k) {
            if (k <= 0 || k >= W.length) return 0;
            if (END.test(String(W[k - 1].t).trim())) return 0;
            return W[k].s - W[k - 1].e >= .35 ? 2 : null;
        }
        var k0 = -1, k1 = -1, b0 = 1e9, b1 = 1e9, k, c, d;
        for (k = 0; k < W.length; k++) {
            c = cost(k), d = Math.abs(W[k].s - from);
            c !== null && d <= WIN && d + c < b0 && (b0 = d + c, k0 = k);
            c = cost(k + 1), d = Math.abs(W[k].e - to);
            c !== null && d <= WIN && d + c < b1 && (b1 = d + c, k1 = k);
        }
        if (k0 < 0 || k1 < 0 || k1 <= k0) return null;
        return edges(W, k0, k1, db);
    }
    // وين بيخلص صوت آخر كلمة فعلاً. المحرك بيخلّص الكلمة قبل صوتها، وبيمدّ بداية الكلمة اللي بعدها على السكتة كلها،
    // فمنعتمد الصوت: أول سكتة حقيقية (0.18 ث) بعد الكلمة، ومنزيد نفَس صغير بدون ما ندخل بالكلام الجاي. null = الكلام ملزوق
    function tailEnd(W, k1, db) {
        if (!db || db.length < 50) return null;
        var z = W[k1], nx = W[k1 + 1], n = db.length, i, j;
        var srt = Array.prototype.slice.call(db).sort(function (x, y) { return x - y; }), fl = srt[Math.floor(.1 * n)], th = fl + .35 * (srt[Math.floor(.95 * n)] - fl);
        var sm = function (q) { var t = 0, c = 0; for (var h = q - 2; h <= q + 2; h++) h >= 0 && h < n && (t += db[h], c++); return c ? t / c : 0; };
        var lim = z.e + 1.2;
        nx && (lim = Math.min(lim, Math.max(nx.s, nx.e - (.12 + .09 * String(nx.t).trim().length))));
        for (i = Math.max(0, Math.round(100 * (z.e - .05))); i < n && i <= 100 * lim; i++) {
            if (sm(i) >= th) continue;
            for (j = i; j < n && sm(j) < th; j++);
            if (j - i >= 18 || j >= n) return i / 100 + (j >= n ? .35 : Math.min(.35, (j - i) / 200));
            i = j;
        }
        return null;
    }
    // الحافة الدقيقة من مستوى الصوت: Whisper بيخلّص الكلمة قبل ما يخلص صوتها فعلياً
    function edges(W, k0, k1, db) {
        var a = W[k0], z = W[k1], pv = W[k0 - 1], nx = W[k1 + 1], at = function (t) { return Math.max(0, Math.round(t * 100)); };
        var lo = pv ? pv.e : 0, hi = nx ? nx.s : 1e9, s0 = Math.max(lo, a.s - .15), e0 = Math.min(hi, z.e + .3), i;
        if (db && db.length > 50) {
            var srt = Array.prototype.slice.call(db).sort(function (x, y) { return x - y; }), fl = srt[Math.floor(.1 * srt.length)], th = fl + .35 * (srt[Math.floor(.95 * srt.length)] - fl);
            var sm = function (q) { var t = 0, n = 0; for (var j = q - 2; j <= q + 2; j++) j >= 0 && j < db.length && (t += db[j], n++); return n ? t / n : 0; };
            // البداية: أهدى نقطة بين الكلمة اللي قبل وأول كلمة، والأقرب لأول كلمة لما يكون في سكتة
            var from0 = at(Math.max(lo - .05, a.s - .4)), best = at(a.s), bv = 1e9;
            for (i = at(a.s); i >= from0; i--) { var v = sm(i); if (v < th) { best = i, bv = v; break; } v < bv && (bv = v, best = i); }
            s0 = bv < th ? Math.max(lo, best / 100 - .08) : best / 100;
            // النهاية: كمّل لحد ما الصوت يسكت فعلاً (بدون ما ندخل بالكلمة اللي بعدها)
            var lim = Math.min(db.length - 1, at(Math.min(hi - .03, z.e + .8)));
            for (i = at(z.e - .05); i < lim && sm(i) >= th; i++);
            e0 = Math.min(Math.max(z.e, hi - .03), Math.max(z.e, i / 100) + .1);
            var te = tailEnd(W, k1, db);
            te && te > s0 && (e0 = te);
        }
        return { from: Math.round(s0 * 100) / 100, to: Math.round(e0 * 100) / 100, k0: k0, k1: k1 };
    }

    // حدود المقابلة من النص الأصلي بالسكربت: من أول كلمة إلها ترجمة لآخر كلمة إلها ترجمة (كلام الضيف قبلها ما بيلزم).
    // null إذا أول سطر أو آخر سطر ما انطابق مع الكلام بوضوح
    function scriptSpan(W, lines, db) {
        W = (W || []).filter(function (w) { return w && w.e >= w.s && rtNorm(w.t); });
        var L = (lines || []).filter(function (l) { return l && l.text; });
        if (W.length < 3 || !L.length || !L[0].orig || !L[L.length - 1].orig) return null;
        var R = retime(L, W, { arabic: false }), a = R[0], z = R[R.length - 1], k0 = -1, k1 = -1, i;
        if (a.how !== "words" || z.how !== "words") return null;
        for (i = 0; i < W.length; i++) { k0 < 0 && W[i].s >= a.start - .001 && (k0 = i); W[i].e <= z.end + .001 && (k1 = i); }
        if (k0 < 0 || k1 <= k0) return null;
        // أول كلمات السطر المحرك ما سمعها مزبوط: منرجع قدّها لورا عشان ما ينقص كلام (ونفس الإشي بالآخر)
        var tk = function (l) { return String(l.orig).split(/\s+/).map(rtNorm).filter(Boolean); }, A = tk(a), Z = tk(z).reverse(), p = 0;
        while (p < A.length && !(rtSim(A[p], rtNorm(W[k0].t)) > 0)) p++;
        for (p = p < A.length ? p : 0; p > 0 && k0 > 0 && W[k0].s - W[k0 - 1].e < .6; p--) k0--;
        p = 0;
        while (p < Z.length && !(rtSim(Z[p], rtNorm(W[k1].t)) > 0)) p++;
        for (p = p < Z.length ? p : 0; p > 0 && k1 < W.length - 1 && W[k1 + 1].s - W[k1].e < .6; p--) k1++;
        return edges(W, k0, k1, db);
    }

    // النص الأصلي مش مكتوب والضيف بيحكي لغة تانية: أول/آخر أسطر الترجمة اللي منلاقيها بالمعنى بكلام الضيف (xalign.py edges)
    function meanAsk(W, lines, from, to) {
        var P = [];
        (lines || []).forEach(function (l) { if (l && l.text) (l.parts && l.parts.length ? l.parts : [l.text]).forEach(function (p) { p = String(p).trim(); p && P.push(p); }); });
        if (W.length < 3 || !P.length) return null;
        return { edges: 1, src: W.map(function (w) { return String(w.t).trim(); }), t: W.map(function (w) { return +w.s; }), from: from, to: to, head: P.slice(0, 3), tail: P.slice(-3), all: P,
            gaps: W.map(function (w, i) { return i ? Math.max(0, w.s - W[i - 1].e) : 0; }) };
    }
    // رد البحث بالمعنى → حدود المقابلة. الطرف اللي مش أكيد (تشابه قليل) بياخد أقرب جملة لوقت المحرر. sure = الطرفين أكيدين
    function meanSpan(W, R, from, to, db) {
        var MINS = .6, h = R && R.head && R.head[2] >= MINS ? R.head[0] : -1, t = R && R.tail && R.tail[2] >= MINS ? R.tail[1] : -1, k;
        if (h >= 0 && Math.abs(W[h].s - from) > 8) h = -1;
        if (t >= 0 && Math.abs(W[t].e - to) > 8) t = -1;
        if (h < 0 && t < 0) return null;
        // حد جملة/سكتة على بُعد كلمة أو كلمتين: هو الحد الصح (أحسن من نقص كلمة)
        var cut = function (i) { return i <= 0 || i >= W.length || /[.!?؟。…]["'”’»)\]]*$/.test(String(W[i - 1].t).trim()) || W[i].s - W[i - 1].e >= .35; };
        if (h >= 0 && !cut(h)) for (k = 1; k <= 2 && h - k >= 0; k++) if (cut(h - k)) { h -= k; break; }
        // الفارسي والأردو: الفعل آخر الجملة، فالمعنى ممكن يخلص قبل الفعل بكم كلمة ← منكمّل لآخر الجملة
        var sov = W.filter(function (w) { return /[یکگپچژہےڈٹ]/.test(w.t); }).length >= 2, far = sov ? 5 : 2;
        if (t >= 0 && !cut(t + 1)) for (k = 1; k <= far && t + k < W.length && (k <= 2 || W[t + k].e - W[t].e <= 2); k++) if (cut(t + k + 1)) { t += k; break; }
        var S = h < 0 || t < 0 ? sentenceSpan(W, from, to) : null, k0 = h >= 0 ? h : S ? S.k0 : -1, k1 = t >= 0 ? t : S ? S.k1 : -1;
        if (k0 < 0 || k1 <= k0) return null;
        var o = edges(W, k0, k1, db);
        o.sureA = h >= 0, o.sureZ = t >= 0;
        return o;
    }

    g.SubQuote = { spreadLines: spreadLines, hearLines: hearLines, meanAsk: meanAsk, meanSpan: meanSpan, scriptSpan: scriptSpan, sentenceSpan: sentenceSpan, wordTimes: wordTimes, splitAsk: splitAsk, splitCheck: splitCheck, spotCues: spotCues, spanEdges: edges, tailEnd: tailEnd, snapCuts: snapCuts, fitCuts: fitCuts, parse: parse, review: review, settle: settle, fromAI: fromAI, toSec: toSec, retime: retime, isArabicSpeech: isArabicSpeech, mergeMMS: mergeMMS, geminiPrompt: geminiPrompt, applyAnchors: applyAnchors, alignHints: alignHints, secondEar: secondEar, reviewCues: reviewCues };
    "undefined" != typeof module && module.exports && (module.exports = g.SubQuote);
}("undefined" != typeof window ? window : this);
