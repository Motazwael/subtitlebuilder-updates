!function (e) {
    "use strict";
    var t = /https?:\/\/[^\s<>"'،)\]]+/gi,
        // ─── قراءة الأوقات ───
        // رقم وقت: «1:20» «01:20» «1:02:03» «00:01:20:12» (تايم كود بريمير بالفريمات) «00;00;10;00»
        // «01.35» (دقيقة.ثانية) «12.5» «90»، وبعده (اختياري) وحدة: «ث/ثانية/د/دقيقة/s/sec/m/min».
        // الأرقام العربية (١٢٣) والفارسية والنقطتين العريضة «：» بتتحوّل قبل القراءة (norm).
        NUMS = "\\d{1,3}(?:\\s?[:;]\\s?\\d{1,2}){0,3}(?:[.,]\\d{1,3}){0,2}",
        UNITS = "(?:\\s*(?:ساعات|ساعة|ساعه|دقائق|دقايق|دقيقتين|دقيقة|دقيقه|د|ثواني|ثوان|ثانيتين|ثانية|ثانيه|ث|hours?|hrs?|h|minutes?|mins?|min|m|seconds?|secs?|sec|s)(?![\\u0600-\\u06FFA-Za-z]))",
        i = NUMS + UNITS + "?(?:\\s*(?:و\\s*)?" + NUMS + UNITS + ")*",
        r = "",
        // كلمات قبل وقت البداية: «من الدقيقة 1:20» «In 00:01:20» «البداية: 1:20» «من الثانية ٣»
        PRE = "(?:(?:من|from|start(?:ing)?|in|(?:ال)?بداي[ةه])\\s*[:：]?\\s*)?(?:(?:عند|at)\\s+)?(?:(?:ال)?(?:ثاني[ةه]|دقيق[ةه]|ساع[ةه]|وقت|زمن)\\s*|(?:timecode|tc)\\s*)?[:：]?\\s*",
        // الفاصل بين البداية والنهاية: «-» «–» «—» «~» «->» «→» «إلى» «حتى» «لغاية» «لحد» «لـ» «to» «Out» «النهاية»
        SEP = "\\s*[,،]?\\s*(?:-+\\s*>|=>|[→⟶➡]|-+|[–—~]|إلى|الى|إلي|الي|حتى|حتا|لغاي[ةه]|لحد|للـ?|لـ|ل(?=\\s*\\d)|to|till|until|thru|through|out|end|(?:ال)?نهاي[ةه])\\s*[:：]?\\s*",
        MID = "(?:(?:عند|at)\\s+)?(?:(?:ال)?(?:ثاني[ةه]|دقيق[ةه]|ساع[ةه])\\s*)?",
        RANGE = PRE + "(" + i + ")" + SEP + MID + "(" + i + ")",
        l = new RegExp(RANGE, "i"),
        // «00:35 - للنهاية» «0:35 لآخر الفيديو» «0:35 - end»: من هالوقت لنهاية الفيديو (مدى مقصود، مش بداية ناقصة)
        openRe = new RegExp("^[\\s(\\[]*" + PRE + "(" + i + ")\\s*(?:-+>?|[–—~→])?\\s*(?:إلى|الى|حتى|لغاي[ةه]|لحد|to|till|until)?\\s*(?:(?:لل|لـ?|ال)?\\s*نهاي[ةه]|(?:لل|لـ?|ال)?\\s*[آا]خر|(?:the\\s+)?end)(?:\\s*(?:ال)?(?:فيديو|مقطع|of\\s+(?:the\\s+)?video))?[\\s)\\].،]*$", "i"),
        n = new RegExp("(?:^|\\s)من\\s*(?:(?:ال)?(?:ثاني[ةه]|دقيق[ةه]))?\\s*(" + i + ")(?=\\s|$|[.,،)\\]])", "i"),
        // بداية لحالها بكلمة تانية («In: 1:20» «البداية 1:20» «Start 1:20») — بس بسطر قصير، مش بنص عادي
        nStart = new RegExp("^\\s*(?:from|start(?:ing)?|in|(?:ال)?بداي[ةه]|(?:توقيت|وقت)\\s*(?:ال)?بداي[ةه])\\s*[:：]?\\s*(?:(?:ال)?(?:ثاني[ةه]|دقيق[ةه])\\s*)?(" + i + ")\\s*$", "i"),
        // نهاية لحالها («إلى 1:45» «Out: 1:45» «النهاية 1:45») — بتكمّل آخر بداية انكتبت فوقها
        nEnd = new RegExp("^\\s*(?:إلى|الى|إلي|الي|حتى|لغاي[ةه]|لحد|to|till|until|out|end|(?:ال)?نهاي[ةه]|(?:توقيت|وقت)\\s*(?:ال)?نهاي[ةه])\\s*[:：]?\\s*" + MID + "(" + i + ")\\s*$", "i"),
        // سطر شكله محاولة كتابة وقت (فيه 1:20 أو «30 ثانية»…) — إذا ما انقرى بنطلع رسالة بدل ما نتجاهله
        timeLikeRe = /\d\s*[:;]\s*\d{2}|\d\s*(?:ث|ثانية|ثانيه|ثواني|د|دقيقة|دقيقه|دقائق|sec|secs|seconds?|min|mins|minutes?)(?![\u0600-\u06FFA-Za-z])/i,
        // سطر شكله مدى قص (رقمين بينهم فاصل) — بخانة اللينك ما منعتبر أي ساعة بجملة عادية غلط
        rangeLikeRe = /\d[\d:;.,\s]*(?:-+>?|[–—~→]|إلى|الى|حتى|لغاي[ةه]|to)\s*\d|^\s*(?:من|in|out|start|end|(?:ال)?بداي[ةه]|(?:ال)?نهاي[ةه])\s*[:：]?\s*\d/i,
        // قائمة الحقول المعروفة بالسكربت. كل حقل له اسم مفتاح (key) ونمط للعنوان (regex) يتعرف عليه.
        // القاعدة الثابتة: كل حقل ياخذ قيمته فقط من تحت عنوانه هو، وبس — بدون أي تخمين أو دمج من حقول تانية.
        o = [
            ["title", /^(?:(?:(?:ال)?[ثت][اأ]?مب?ـ?ني?ل|الصورة\s*المصغرة|Thumb(?:nail)?)(?:\s*(?:و|and|&)?\s*(?:ال)?(?:عنوان\s*(?:ال)?رئيس[يى]|Main\s*title|Headline|Title)?)?|العنوان\s*الرئيسي|العنوان\s*الرئيسى|عنوان\s*رئيسي|الرئيسي|العنوان|عنوان|Main\s*title|Headline|Title|H1)/i],
            ["sub", /^(?:سابتيتل|سب\s*تايتل|ساب\s*تايتل|سبتايتل|العنوان\s*الفرعي|العنوان\s*الفرعى|عنوان\s*فرعي|عنوان\s*ثانوي|الفرعي|المتحدث|Sub\s*-?\s*title|Sub\s*-?\s*heading|Subhead(?:ing)?|H2)/i],
            ["loc", /^(?:الموقع|المكان|مكان|اللوكيشن|لوكيشن|المدينة|Location|Place)/i],
            ["src", /^(?:المصدر|Source)/i],
            ["link", /^(?:رابط\s*الفيديو|الرابط|رابط|اللينك|اللينكات|لينك|الخامة|Video\s*link|Video|Link|URL)/i],
            // «توقيت البداية: 1:20» / «توقيت النهاية: 1:45» (أو In / Out، Start / End) كل واحد بسطر
            ["tin", /^(?:(?:توقيت|وقت|تايم\s*كود)\s*(?:ال)?بداي[ةه]|(?:ال)?بداي[ةه](?:\s*(?:ال)?مقطع)?(?=\s*(?:[:：=]|$))|Start(?:\s*time)?(?![A-Za-z])|In(?:\s*point)?(?![A-Za-z])(?!\s*\/?\s*Out))/i],
            ["tout", /^(?:(?:توقيت|وقت|تايم\s*كود)\s*(?:ال)?نهاي[ةه]|(?:ال)?نهاي[ةه](?:\s*(?:ال)?مقطع)?(?=\s*(?:[:：=]|$))|End(?:\s*time)?(?![A-Za-z])|Out(?:\s*point)?(?![A-Za-z]))/i],
            ["time", /^(?:تايم\s*كود|التوقيت|الوقت|الزمن|المقطع|المدة|Timecode|Time|TC|Range|In\s*\/?\s*Out)/i],
            ["caption", /^(?:الكابشن|كابشن|Caption)/i],
            // «التاريخ» كعنوان حقل لحاله (قيمته بالسطر اللي بعده)
            ["date", /^(?:التاريخ|Date)(?=\s*(?:[:：=\-–—]|$))/i],
            // «تايتل» لحاله (قالب سكربت تاني): محتواه بيروح للملاحظات بدل ما ينلزق بالحقل اللي قبله
            ["note", /^(?:ملاحظ(?:ات|ة|ه)?|السابتيتل|السبتايتل|Notes?|Description|تايتل(?=\s*(?:[:：=\-–—]|$)))/i]
        ],
        s = /(?:^|\.)(?:facebook\.com|fb\.watch|fb\.com|instagram\.com|twitter\.com|x\.com|t\.co|tiktok\.com|youtube\.com|youtu\.be|t\.me|telegram\.me|vimeo\.com)$/i,
        // بعض المحررين بيكتبوا اسم المنصة نفسها جنب "المصدر" بدل اسم القناة/الحساب الحقيقي (مثلاً "المصدر: تليجرام").
        // المنصة أصلاً ظاهرة من أيقونة موقرت المصدر، فقيمة مصدر هي بس اسم منصة (بدون أي شي تاني) زائدة ومحذوفة.
        platformWord = "facebook|فيسبوك|فيس بوك|فيس|instagram|انستغرام|إنستغرام|انستجرام|إنستجرام|ستوري\\s*انستغرام|twitter|تويتر|[اإ]كس|x|telegram|تيليغرام|تلغرام|تليجرام|تلجرام|تيليجرام|تلیگرام|[أإا]نست(?:ا|ا?[غجقك]رام)|ت[يی]?ل[يی]?[غجقكگ]رام|youtube|يوتيوب|tiktok|تيك\\s*توك|تيكتوك|whatsapp|واتساب|واتس\\s*اب",
        noSourceRe = /^(?:[\s\-–—_•*·.:：|\/\\،,؛؟?!]*|لا\s*يوجد(?:\s*مصدر)?|لا\s*شيء|لا\s*شي|بدون(?:\s*مصدر)?|بلا(?:\s*مصدر)?|غير\s*(?:متوفر|معروف|متاح)|مجهول|لا|n\/?a|none|null|nil|no\s*source|unknown|tbd|x+)$/i,
        platformOnly = new RegExp("^\\s*(?:" + platformWord + ")\\s*$", "i"),
        platformPrefix = new RegExp("^\\s*(?:(?:على|عبر|من|حساب|قناة|صفحة|منصة)\\s+)?(?:" + platformWord + ")(?:\\s*[:：\\-–—|/،,]\\s*|\\s+)(?=\\S)", "i"),
        platformSuffix = new RegExp("(\\S)(?:\\s+|\\s*[\\-–—|/،,(]\\s*)(?:(?:على|عبر)\\s+)?(?:" + platformWord.replace("|x|", "|") + ")\\s*\\)?\\s*$", "i"),
        mdLinkRe = /\[([^\]]+)\]\(https?:\/\/[^\s)]+\)/g,
        // رابط خام جنب اسم المصدر («YemenAFMedia https://x.com/YemenAFMedia») — الرابط مش جزء من الاسم.
        // إذا ما في غير الرابط، منطلع اسم الحساب منه (x.com/فلان ← فلان).
        srcClean = function (v) {
            var urls = [];
            var t = String(v || "").replace(/[(<\[]?\s*(?:https?:\/\/|www\.)(?:\[[^\s\]]*\]|[^\s)>\]])+\s*[)>\]]?/gi, function (u) { urls.push(u.replace(/^[(<\[\s]+|[)>\]\s]+$/g, "")); return " " }).replace(/\s+/g, " ").trim();
            if (t || !urls.length) return t;
            var u = urls[0], m = /^(?:https?:\/\/)?(?:www\.|m\.|mobile\.)?([^\/?#]+)\/@?([^\/?#]+)/i.exec(u);
            if (m && !/^(status|watch|reel|reels|p|share|video|videos|story|stories|posts|photo|channel|c|user|shorts|i)$/i.test(m[2])) try { return decodeURIComponent(m[2]) } catch (x) { return m[2] }
            var h = /^(?:https?:\/\/)?(?:www\.)?([^\/?#]+)/i.exec(u);
            return h ? h[1] : ""
        },
        // سطر عنوان فرعي داخل خانة اللينك نفسها بيقول "صور للثامبنيل" (أو شبيه) — أي رابط بعده مش رابط
        // الفيديو الأساسي، هو رابط صور مخصص بس لسحب الثامبنيل منه. لازم ننحفظ لحاله، مش نلخبط فيه رابط الفيديو
        // ولا نضيفه لأي حقل تاني (هاد بالضبط كان سبب ضياع/خربطة روابط فيديوهات تليجرام).
        // ملاحظة: كان فيها حرف تشكيل زايد (ُ) بعد "ص" بالنسخة القديمة من هالنمط، فكانت ما
        // بتنطبق أبداً على نص عادي متكتوب بدون تشكيل زي "صور للثامبنيل" — صلحناها.
        thumbLabelRe = /^(?:صور(?:ة)?\s*(?:لل?)?\s*(?:ال)?[ثت][اأ]?مب?ـ?ني?ل|thumbnail\s*(?:images?|photos?|pics?)?)\s*[:：]?\s*$/i,
        // سطر تاريخ الواقعة (مثلاً "كتابة تاريخ الواقعة .. 20 - 11 - 2026") فيه أرقام مفصولة بشرطة
        // زي 20 - 11 بالظبط متل صيغة مدى الوقت (من-لـ)، فكان عم ينلقط غلط كمدى قص وهمي (كليب رابع
        // زيادة من غير قصد). أي سطر فيه كلمة "تاريخ" أو سنة بصيغة ١٩xx/٢٠xx منستثنيه من فحص مدى الوقت.
        dateLikeRe = /تاريخ|\b(?:19|20)\d{2}\b/,
        // سطر "علامة الكاميرا" (أو شبيه) هو بس تسمية/label مش جزء من قيمة المصدر الفعلية —
        // زي platformOnly بالظبط، منتجاهله لحاله وما منضمّه لقيمة حقل "المصدر".
        creditLabelOnlyRe = /^\s*(?:علامة\s*ال?كاميرا|كاميرا\s*(?:المصدر)?|camera\s*(?:tag|mark|credit)?)\s*[:：]?\s*$/i,
        // تاريخ الواقعة بيتكتب عادةً بسطر واحد: "كتابة تاريخ الواقعة .. 20 - 11 - 2026" — العنوان
        // والقيمة سوا بنفس السطر، والفاصل عندهم نقطتين ".." مش ":" أو "-" (يلي الحقول التانية
        // بتستخدمها). بنلقطه كحالة خاصة قبل أي معالجة تانية — بدون ما نفتح/نسكر أي حقل عام — عشان
        // الأسطر يلي بعده (مواقيت القص مثلاً) تضل تنحسب عادي لنفس الحقل يلي كان شغال قبله (اللينك).
        dateInlineRe = /^(?:كتابة\s*)?تاريخ\s*(?:الواقعة|الحادث[ةه]|الحدث)?\s*(?:[:：=\-–—]|\.{2,}|…)\s*(\S.*)$/i,
        arMonths = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

    // "20 - 11 - 2026" أو "20/11/2026" (يوم-شهر-سنة، الأسلوب المعتاد بالتحرير العربي) → "20 نوفمبر 2026"
    // متل شكل نفس التاريخ الجاهز اللي الأداة أصلاً بتحطه تلقائياً (ue() بملف main.js). أي صيغة تانية
    // (تاريخ مكتوب نص عادي أصلاً) منسيبها متلما هي، ما منخمّن.
    function formatDateLike(v) {
        v = String(v || "").trim();
        var m = /^(\d{1,2})\s*[\/\-.]\s*(\d{1,2})\s*[\/\-.]\s*(\d{2,4})$/.exec(v);
        if (m) {
            var day = parseInt(m[1], 10), month = parseInt(m[2], 10), year = parseInt(m[3], 10);
            if (year < 100) year += 2000;
            if (month >= 1 && month <= 12 && day >= 1 && day <= 31) return day + " " + arMonths[month - 1] + " " + year
        }
        return v
    }

    function u(e) {
        return String(e).replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\./, "").toLowerCase()
    }

    // يتعرف إذا سطر هو "عنوان حقل" معروف، ويرجع {key, val} — val فاضي لو العنوان لحاله بسطره
    // (والقيمة جايّة بالسطر/السطور يلي بعده)، أو فيها نص لو كانت القيمة بنفس السطر بعد : أو - .
    function c(e) {
        for (var t = 0; t < o.length; t++) {
            var i = o[t][1].exec(e);
            if (i) {
                var r = e.slice(i[0].length),
                    l = /^\s*[:：=\-–—]\s*/.exec(r);
                if (l) return { key: o[t][0], val: r.slice(l[0].length).trim() };
                if (!r.trim()) return { key: o[t][0], val: "" };
                if (/^[A-Za-z]/.test(i[0]) && /^\s/.test(r) && !/^[A-Za-z]/.test(r.trim())) return { key: o[t][0], val: r.trim() }
            }
        }
        return null
    }

    // أرقام عربية/فارسية ← لاتينية، «٫» ← «.»، «：» ← «:»، وشيل علامات الاتجاه المخفية
    function norm(e) {
        return latinDigits(e).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\u00a0/g, " ").replace(/[٫]/g, ".").replace(/[：∶]/g, ":")
    }

    var unitSec = function (u) {
        u = String(u || "").toLowerCase();
        if (/^(?:ساعات|ساعة|ساعه|hours?|hrs?|h)$/.test(u)) return 3600;
        if (/^(?:دقائق|دقايق|دقيقتين|دقيقة|دقيقه|د|minutes?|mins?|min|m)$/.test(u)) return 60;
        if (/^(?:ثواني|ثوان|ثانيتين|ثانية|ثانيه|ث|seconds?|secs?|sec|s)$/.test(u)) return 1;
        return 0
    };

    // نص وقت ← ثواني (رقم)، أو null إذا ما انقرى. بيقبل كل الصيغ المكتوبة فوق عند NUMS.
    function a(e) {
        if (null == e) return null;
        if ("number" == typeof e) return isFinite(e) && e >= 0 ? e : null;
        e = norm(String(e)).trim()
            .replace(/^(?:(?:من|from|start(?:ing)?|in|out|end|إلى|الى|حتى|(?:ال)?بداي[ةه]|(?:ال)?نهاي[ةه]|عند|at|(?:ال)?(?:ثاني[ةه]|دقيق[ةه]|ساع[ةه]|وقت|زمن)|timecode|tc)(?![A-Za-z])\s*[:：]?\s*)+/i, "")
            .replace(/[\s.,،؛;:)\]]+$/, "").replace(/^[\s(\[]+/, "").trim();
        if (!e) return null;
        // «2 دقيقة و 30 ثانية» «1m30s» «1د30ث» «90 ثانية» «1.5 min» «1:20 دقيقة»
        if (/[^\d\s:;.,]/.test(e)) {
            var re = new RegExp("(" + NUMS + ")\\s*(ساعات|ساعة|ساعه|دقائق|دقايق|دقيقتين|دقيقة|دقيقه|د|ثواني|ثوان|ثانيتين|ثانية|ثانيه|ث|hours?|hrs?|h|minutes?|mins?|min|m|seconds?|secs?|sec|s)?(?![\\u0600-\\u06FFA-Za-z])", "gi"),
                mm, total = 0, lastU = 0, rest = e, n2 = 0;
            while ((mm = re.exec(e))) {
                if (!mm[0]) { re.lastIndex++; continue }
                n2++;
                var u0 = unitSec(mm[2]), v0;
                if (/[:;]/.test(mm[1])) { v0 = a(mm[1]); if (null == v0) return null; total += v0; lastU = 1; continue }
                v0 = Number(mm[1].replace(",", "."));
                if (!isFinite(v0)) return null;
                // جزء بدون وحدة بعد جزء إله وحدة: الوحدة الأصغر («2 دقيقة 30» = 2:30)
                if (!u0) u0 = lastU === 3600 ? 60 : lastU === 60 ? 1 : lastU ? 0 : 1;
                if (!u0) return null;
                total += v0 * u0, lastU = u0
            }
            rest = e.replace(re, " ").replace(/\s+|و/g, "");
            return n2 && !rest ? total : null
        }
        var x = e.replace(/\s*[:;]\s*/g, ":");
        // «01.35» من غير «:» وبرقمين بعد الفاصلة هو أسلوب الفريق بكتابة دقيقة:ثانية بنقطة بدل نقطتين
        // (مثلاً «00.00 - 01.35» يعني من 0:00 لـ 1:35) — نعتبرها دقيقة:ثانية مش كسر عشري من الثانية،
        // وإلا قصة لـ 1:35 بتصير غلط 1.35 ثانية بس.
        var mmss = /^(\d{1,3})[.,](\d{2})$/.exec(x);
        if (mmss) return Number(mmss[2]) < 60 ? 60 * Number(mmss[1]) + Number(mmss[2]) : null;
        // «1.02.03» = ساعة.دقيقة.ثانية
        var hms = /^(\d{1,2})[.](\d{2})[.](\d{2})$/.exec(x);
        if (hms) x = hms[1] + ":" + hms[2] + ":" + hms[3];
        if (/^\d+(?:[.,]\d+)?$/.test(x)) return Number(x.replace(",", "."));
        var pt = x.split(":");
        if (pt.length < 2 || pt.length > 4) return null;
        var last = pt[pt.length - 1].replace(",", ".");
        if (!/^\d+$/.test(pt.slice(0, -1).join("")) || !/^\d+(?:\.\d+)?$/.test(last)) return null;
        var nums = pt.slice(0, -1).map(Number).concat([Number(last)]);
        if (4 === pt.length) {
            // تايم كود بريمير HH:MM:SS:FF — الفريمات بالآخر (25 فريم بالثانية إذا أقل من 25)
            var ff = nums[3], fps = ff < 25 ? 25 : ff < 30 ? 30 : ff < 60 ? 60 : 0;
            if (!fps || nums[1] >= 60 || nums[2] >= 60) return null;
            return 3600 * nums[0] + 60 * nums[1] + nums[2] + Math.round(ff / fps * 100) / 100
        }
        if (3 === pt.length) return nums[1] >= 60 || nums[2] >= 60 ? null : 3600 * nums[0] + 60 * nums[1] + nums[2];
        return nums[1] >= 60 ? null : 60 * nums[0] + nums[1]
    }

    // مدى كامل بنص واحد («1:20 - 1:45»، «من 1:20 إلى 1:45») ← [من، إلى] أو null
    function parseRange(e) {
        var mr = new RegExp("^\\s*" + RANGE + "\\s*$", "i").exec(norm(String(e || "")));
        if (!mr) return null;
        var fr = a(mr[1]), to = a(mr[2]);
        if (null == fr || null == to || fr === to) return null;
        return fr < to ? [fr, to] : [to, fr]
    }

    function latinDigits(e) {
        return String(e || "").replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632) }).replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776) })
    }

    function f(e) {
        return String(e).replace(/[​-‏‪-‮⁦-⁩﻿]/g, "").replace(/ /g, " ").replace(/^[\s•▪◦●\-–*]+(?=\S)/, "").replace(/^\d{1,2}[.)]\s+(?=\D)/, "").trim()
    }

    function m(e) {
        return e.url || e.title || e.subtitle
    }

    function blank() {
        return { title: "", subtitle: "", url: "", thumbUrl: "", from: null, to: null, source: "", location: "", notes: "", caption: "", date: "", ranges: [], urls: [], urlIdx: [], srcBy: null, urlSrc: [], urlNotes: [], badTimes: [] }
    }

    // ملاحظات المحرر اللي لازم تنعمل باليد: منشيل منها اللي الأداة بتعمله لحالها (كتم الصوت، الصوت الأصلي، بقاء المصدر)
    function todoOf(notes, skip) {
        var out = [];
        String(notes || "").split("\n").forEach(function (x) {
            if (skip && skip.indexOf(x) >= 0) return;
            var v = x.replace(/ـ/g, "").replace(/(?:احذف|حذف|شيل|اكتم|كتم|إلغاء|الغاء)\s*(?:ال)?صوت(?:\s*(?:ال)?فيديو)?(?:\s*(?:ال)?[أا]صلي)?(?:\s+و(?=[\u0600-\u06FF]{3}))?/g, " ").replace(/(?:ال)?صوت\s*من\s*المصدر\s*ال[أا]صلي/g, " ").replace(/\s+/g, " ").replace(/^[\s\-–—_•*.،,؛:|+]+/, "").replace(/[\s\-–—_•*،,؛:|+]+$/, "").trim();
            if (!/[\u0600-\u06FFa-z]{3}/i.test(v) || /^#/.test(v) || srcKeepRe.test(v) || !doRe.test(v)) return;
            out.indexOf(v) < 0 && out.push(v.slice(0, 200))
        });
        return out.slice(0, 8)
    }
    // تعليمة للمونتير، مش اسم أو جملة من الخبر
    var doRe = /موسيق|مونتير|مونتاج|رجاء|يرجى|يُرجى|نرجو|[أا]رجو|انتبه|(?:^|\s)و?(?:استخد(?:م|ام)|نستخدم|[أا]ضف|[إا]ضاف[ةه]|ضع|نضع|حط|احذف|حذف|نحذف|قص|نقص|اقتطاع|تغطي[ةه]|غط[يِّ]|تمويه|تشويش|بلور|نا?[أا]?خذ|خذ|خد|التركيز|ركز|زوم|تكبير|[إا]براز|[إا]?[أا]?ظهار|تسريع|تبطيء|تبطي|مؤثر(?:ات)?|هايلايت|عدم|لا\s+(?:ن|ت)ستخدم|يمكن\s+(?:الاستفادة|استخدام)|نبد[أا]|ابد[أا]|ترتيب|كتم|اكتم)(?=\s|$|[.,،؛:!])/;
    // اسم المصدر بدون رابط وبدون اسم المنصة («تليجرام hadshot» ← «hadshot»). نفسه للأداة ولجواب كلود
    function srcName(v) {
        var t = srcClean(String(v || "").replace(mdLinkRe, "$1")).trim();
        if (platformOnly.test(t)) return t;
        t = t.replace(platformPrefix, "").replace(platformSuffix, "$1");
        return t.replace(/^[\s\-–—_•*·:：|\/\\.،,؛]+/, "").replace(/\s+/g, " ").trim()
    }
    function srcAI(v) {
        return String(v || "").split("\n").map(srcName).filter(function (x) { return x && !noSourceRe.test(x) && !platformOnly.test(x) && !creditLabelOnlyRe.test(x) }).join(" ")
    }
    var srcKeepRe = /المصدر[^\n]{0,30}(?:طوال|طيلة|طول |كامل |لآخر|لاخر|حتى )/;

    function p(e) {
        var lines = String(e || "").split(/\r?\n/).map(f),
            records = [],
            cur = blank(),
            field = null,
            buf = [],
            pendPick = null, pendZoom = !1,
            linkAt = null; // رقم الرابط اللي التوقيت مكتوب جنبه أو تحته (بخانة اللينك) — null = توقيت عام

        function pushRange(fr, to, open) {
            cur.ranges.push([fr, to, pendPick, pendZoom, linkAt, !!open]), pendPick = null, pendZoom = !1;
            if (null == cur.from) cur.from = fr, cur.to = to
        }

        // يحاول يلقط مدى وقت (من-لـ) بسطر؛ إذا لقى يرجع true. نفس منطق القديم، منستخدمه داخل خانة
        // اللينك (لو حطّ المحرر مدة القص تحت الرابط مباشرة) وداخل خانة "التوقيت/المدة" الصريحة لو موجودة.
        // نهاية لحالها: بتكمّل آخر بداية بدون نهاية؛ إذا ما في بداية = من أول الفيديو
        function setTo(to) {
            for (var k = cur.ranges.length - 1; k >= 0; k--) {
                var rr = cur.ranges[k];
                if (null != rr[0] && null == rr[1] && !rr[5] && rr[4] === linkAt) {
                    if (to <= rr[0]) return !1;
                    rr[1] = to, 0 === k && cur.from === rr[0] && (cur.to = to);
                    return !0
                }
            }
            return pushRange(0, to), !0
        }

        function bad(e) {
            var s0 = String(e || "").replace(/\s+/g, " ").trim().slice(0, 80);
            s0 && cur.badTimes.indexOf(s0) < 0 && cur.badTimes.push(s0)
        }

        // يحاول يلقط مدى وقت (من-لـ) بسطر — وكل المديات إذا انكتب أكتر من واحد بنفس السطر
        // («00:05 – 00:52 / 01:53 - 02:19»)؛ إذا لقى يرجع true. منستخدمه داخل خانة اللينك (لو حطّ
        // المحرر مدة القص تحت الرابط مباشرة) وداخل خانة «التوقيت/المدة» و«توقيت البداية/النهاية».
        // وقت مكتوب بس ما انقرى (مثلاً «1:75») بينحفظ بـ badTimes حتى يطلع للمستخدم رسالة بدل
        // ما ينزل الفيديو كامل بصمت.
        // «10-15 طفلا» «من 5 أيام»: عدد وبعده اسم الشي المعدود، مش توقيت (بلا نقطتين وبلا «ثانية/دقيقة»)
        function countLn(e) {
            var s = norm(e).replace(/[()\[\]«»"]/g, " ").trim(), m9 = /\d\s+([\u0621-\u064A]{3,})(?![\s\S]*\d)/.exec(s);
            return !!m9 && !/\d\s*[:;.,]\s*\d{2}/.test(s) && !timeLikeRe.test(s) && !/^(?:و|ثم|من|إلى|الى|حتى|لحد|للنهاي|لنهاي|لآخر|لاخر|زو|تكبير|كب|قر|فقط|بدون|بلا|مع|هنا|هذا|هذه|هاد|كامل|من|الفيديو|فيديو|المقطع|مقطع|صوت|الصوت|لقطة|اللقطة|ثاني|ثوان|دقي|دقا|ساع)/.test(m9[1])
        }
        function b(e) {
            var s0 = norm(e), found = 0, mm, rg = new RegExp(RANGE, "gi");
            while ((mm = rg.exec(s0))) {
                if (!mm[0]) { rg.lastIndex++; continue }
                var fr = a(mm[1]), to = a(mm[2]);
                found++;
                if (null == fr || null == to || fr === to) { bad(e); continue }
                to < fr ? pushRange(to, fr) : pushRange(fr, to)
            }
            // «00:35 - للنهاية» لحاله، أو بعد مدى تاني بنفس السطر («0:19 - 0:25 / 0:35 - للنهاية»)
            var op = null;
            (found ? s0.replace(new RegExp(RANGE, "gi"), "/") : s0).split(/[\/|،+&]|\sو\s?(?=\d)|\sثم\s/).forEach(function (x) {
                var o1 = openRe.exec(x), v1 = o1 ? a(o1[1]) : null;
                o1 && (op = 1, null == v1 ? bad(e) : pushRange(v1, null, !0))
            });
            if (found || op) return !0;
            var t2 = n.exec(s0) || nStart.exec(s0);
            if (t2) { var v = a(t2[1]); null == v ? bad(e) : pushRange(v, null); return !0 }
            var t3 = nEnd.exec(s0);
            if (t3) { var v2 = a(t3[1]); null != v2 && setTo(v2) || bad(e); return !0 }
            var r2 = new RegExp("^\\s*(" + i + ")\\s*$", "i").exec(s0);
            if (r2) {
                var v3 = a(r2[1]), lr = cur.ranges[cur.ranges.length - 1], tcx = /\d\s*[:.]\s*\d{2}/.test(r2[1]);
                if (null == v3) return bad(e), !0;
                // «00:16» وتحتها «00:26» = بداية ونهاية نفس المقطع
                if (tcx && !pendPick && lr && lr.bare && lr[4] === linkAt && null == lr[1] && v3 > lr[0]) return setTo(v3), !0;
                pushRange(v3, null), tcx && (cur.ranges[cur.ranges.length - 1].bare = 1);
                return !0
            }
            return !1
        }

        // مديات القص مكتوبة تحت «ملاحظات» («00:07 – 01:18» كل وحدة بسطر لحالها) والسكربت ما فيه ولا توقيت تاني = قص.
        // بس إذا السطور ورا بعض: وقت وتحته كلام وبعده وقت = ترجمة، مش قص
        function noteCuts() {
            var ls = cur.noteLs;
            if (!ls || cur.urls.length > 1 || !cur.url || null != cur.from || null != cur.to || cur.badTimes.length || cur.ranges.some(function (rr) { return null != rr[0] || null != rr[1] })) return;
            var at = [], n0 = [];
            ls.forEach(function (x) { /[^\s\-–—_•*.]/.test(x) && n0.push(x) });
            n0.forEach(function (x, k) { !dateLikeRe.test(x) && parseRange(x) && at.push(k) });
            if (!at.length || at[at.length - 1] - at[0] !== at.length - 1) return;
            linkAt = null, pendPick = null, pendZoom = !1;
            var cut = at.map(function (k) { return n0[k] });
            cut.forEach(function (x) { var g = parseRange(x); pushRange(g[0], g[1]) });
            cur.from = cur.ranges[0][0], cur.to = cur.ranges[0][1];
            cur.notes = cur.notes.split("\n").filter(function (x) { return cut.indexOf(x) < 0 }).join("\n").replace(/^[\s\-–—]+\n/, "").trim()
        }

        function flushRecord() {
            if (m(cur)) {
                noteCuts();
                // فولدر درايف: مدى وقت بدون رقم فيديو بياخد آخر رقم انكتب قبله (أو الرقم الوحيد لو في واحد بس)،
                // مثلاً «2» فوق الرابط و«تايم كود: 00:05 – 00:52 / 01:53 - 02:19» تحت بالملاحظات = فيديو 2 بمديين.
                if (isFolderUrl(cur.url) && cur.ranges.length) {
                    var uniq = [], last = null, used = {}, out = [];
                    cur.ranges.forEach(function (rr) { rr[2] && uniq.indexOf(rr[2]) < 0 && uniq.push(rr[2]) });
                    cur.ranges.forEach(function (rr) {
                        if (rr[2]) { last = rr[2]; out.push(rr); return }
                        var pk = null != rr[0] ? last || (1 === uniq.length ? uniq[0] : null) : null;
                        pk ? (used[pk] = 1, out.push([rr[0], rr[1], pk, rr[3], rr[4], rr[5]])) : out.push(rr)
                    });
                    cur.ranges = out.filter(function (rr) { return !(rr[2] && null == rr[0] && used[rr[2]]) });
                    cur.ranges.length && (cur.from = cur.ranges[0][0], cur.to = cur.ranges[0][1])
                }
                var full = cur.ranges.filter(function (rr) { return null != rr[0] && null != rr[1] || rr[2] || rr[5] });
                var rangeList = full.length ? full : [[cur.from, cur.to]];
                // أكتر من رابط فيديو حقيقي (مش ثامبنيل) تحت نفس السجل (نفس العنوان/المصدر/المكان):
                // كل رابط بياخد كليب لحاله بنفس بقية الحقول، بدون أي فلسفة — تماماً متل ما لو
                // المحرر كتبهم كسجلين منفصلين بـ"فيديو 1:"/"فيديو 2:".
                var urlList = cur.urls.length > 1 ? cur.urls : [cur.url];
                // «فيديو 1 / فيديو 2» تحت المصدر: كل رابط بياخد مصدره حسب رقمه (أو ترتيبه)
                var srcFor = function (ui) {
                    // «المصدر: …» مكتوب تحت كل رابط بخانة اللينك = مصدر هالرابط بالذات
                    if (cur.urlSrc[ui]) return cur.urlSrc[ui];
                    if (!cur.srcBy) return cur.source;
                    var ix = cur.urlIdx[ui] || ui + 1;
                    return cur.srcBy[ix] || cur.source
                };
                // أكتر من رابط: كل رابط بياخد التوقيت المكتوب جنبه أو تحته هو بس، والترتيب متل ترتيب الروابط بالسكربت.
                // التوقيت العام (بخانة «التوقيت» أو قبل أول رابط) بيضل لكل رابط ما إله توقيت خاص.
                var rangesFor = function (ui) {
                    if (urlList.length < 2) return rangeList;
                    var pickR = function (tag) {
                        var all = cur.ranges.filter(function (rr) { return rr[4] === tag }), fl = all.filter(function (rr) { return null != rr[0] && null != rr[1] || rr[2] || rr[5] });
                        return fl.length ? fl : all.slice(0, 1)
                    }, own = pickR(ui), gen = own.length ? own : pickR(null);
                    return gen.length ? gen : [[null, null]]
                };
                urlList.forEach(function (u, ui) {
                    rangesFor(ui).forEach(function (rr) {
                        var clone = {};
                        for (var k in cur) if ("ranges" !== k && "urls" !== k && "urlIdx" !== k && "srcBy" !== k && "urlSrc" !== k && "urlNotes" !== k && "noteLs" !== k && "subLs" !== k) clone[k] = cur[k];
                        // ملاحظة مكتوبة لفيديو معيّن («فيديو 2 (هنا نحذف الصوت)») بتروح إله هو بس
                        cur.urlNotes[ui] && (clone.notes = (clone.notes ? clone.notes + "\n" : "") + cur.urlNotes[ui]);
                        clone.todo = todoOf(clone.notes, cur.subLs);
                        clone.source = srcFor(ui);
                        clone.url = u, clone.from = rr[0], clone.to = rr[1], clone.pick = rr[2] || "", clone.zoom = !!rr[3], records.push(clone)
                    })
                })
            }
            cur = blank(), field = null, buf = []
        }

        // رابط فولدر درايف فيه مجموعة فيديوهات: المحرر بيكتب تحته اسم/رقم الفيديو («12») وبعده مدى القص
        // («00:25 - 00:35»)، أو بنفس السطر («١ من ثانية ٣ الى ثانية ١٩»). كل اسم بيصير كليب لحاله.
        function isFolderUrl(u) { return /drive\.google\.com\/(?:drive\/(?:u\/\d+\/)?)?folders\//i.test(u || "") }

        function parseLinkBlock(ls) {
            var mode = "video";
            ls = ls.map(latinDigits);
            // أرقام/أسماء الفيديوهات ممكن تنكتب قبل رابط الفولدر أو بعده — المهم إنه بنفس خانة اللينك
            var folderBlock = isFolderUrl(cur.url) || ls.some(function (x) { return isFolderUrl(x) });
            var pendIdx = 0;
            // توقيت بنفس سطر الرابط («https://… 00.00 - 00.16»). رقم لحاله («1») ترقيم مش وقت
            var inlineTime = function (s) {
                s = norm(s).replace(/[()\[\]<>|]/g, " ").trim();
                if (!s || dateLikeRe.test(s) || countLn(s)) return !1;
                if (l.test(s) || openRe.test(s) || n.test(s) || nStart.test(s) || nEnd.test(s) || /^\d{1,3}[:.]\d{2}(?:[:.]\d{2}){0,2}$/.test(s)) return b(s);
                return rangeLikeRe.test(s) && timeLikeRe.test(s) ? (bad(s), !0) : !1
            };
            // المحرر كاتب التوقيت فوق كل رابط (توقيت، رابط، توقيت، رابط): وقتها كل توقيت للرابط اللي تحته
            var seqT = ls.map(function (x) { var u0 = (t.lastIndex = 0, t.test(x)); t.lastIndex = 0; return u0 ? "u" : !dateLikeRe.test(x) && !countLn(x) && l.test(norm(x)) ? "t" : "" }).join("");
            var above = !folderBlock && /^t+u+t[tu]*u$/.test(seqT);
            // «فيديو 2 (هنا نحذف الصوت)» / «فيديو 2: 0:19 - 0:25»: رقم الفيديو لحاله، وباقي السطر إله
            if (!folderBlock) ls = ls.reduce(function (all, x) {
                var m2 = /^(?:فيديو|مقطع|video|clip)\s*(\d{1,2})(?!\d|[:.]\d)\s*[:：\-–—]?\s*(\S.*)$/i.exec(x);
                return all.concat(m2 ? ["\u0001" + m2[1], m2[2]] : [x])
            }, []);
            var hasUrl = function (x) { t.lastIndex = 0; var h0 = t.test(x); t.lastIndex = 0; return h0 }, isLab = function (x) { return /^\u0001\d+$/.test(x) };
            // جوّا قسم «فيديو N»: اللي مكتوب قبل رابطه إله هو، مش للرابط اللي فوق. before = لسا ما وصلنا رابط القسم
            var before = !1, inLab = !1;
            var noteFor = function (s, lx) {
                var own = inLab && (before || ls.slice(lx + 1).some(isLab) || /(?:^|[\s(])(?:هنا|هون|(?:ل?هذا|بهذا|لهاد|هاد)\s*(?:ال)?(?:فيديو|مقطع))/.test(s)), at0 = before ? cur.urls.length : cur.urls.length - 1;
                if (own && at0 >= 0) cur.urlNotes[at0] = (cur.urlNotes[at0] ? cur.urlNotes[at0] + "\n" : "") + s;
                else cur.notes = (cur.notes ? cur.notes + "\n" : "") + s
            };
            ls.forEach(function (ln, lx) {
                if (!ln) return;
                above && (linkAt = cur.urls.length);
                var lab = /^\u0001(\d+)$/.exec(ln);
                if (lab) {
                    pendIdx = +lab[1], inLab = !0, before = !1;
                    for (var lz = lx + 1; lz < ls.length && !isLab(ls[lz]); lz++) if (hasUrl(ls[lz])) { before = !0; break }
                    before && (linkAt = cur.urls.length);
                    return
                }
                // «المصدر: X» جوّا خانة اللينك: مصدر آخر رابط انكتب فوقه
                if ("\u0002" === ln.charAt(0)) {
                    var sv = srcName(ln.slice(1));
                    if (sv && !noSourceRe.test(sv) && !platformOnly.test(sv) && cur.urls.length) cur.urlSrc[cur.urls.length - 1] = sv, cur.source || (cur.source = sv);
                    return
                }
                // رقم لحاله (١-٢ خانة) والسطر الجاي رابط = رقم الفيديو، مش وقت قص
                if (!folderBlock && /^\d{1,2}$/.test(ln.trim())) {
                    for (var nx = lx + 1; nx < ls.length && !ls[nx]; nx++);
                    if (nx < ls.length && (t.lastIndex = 0, t.test(ls[nx]))) { t.lastIndex = 0; pendIdx = +ln.trim(); return }
                    t.lastIndex = 0
                }
                if (folderBlock && (t.lastIndex = 0, !t.test(ln)) && (t.lastIndex = 0, !dateLikeRe.test(ln))) {
                    var rm = l.exec(ln);
                    if (rm && rm.index > 0) {
                        var pre = ln.slice(0, rm.index).replace(/[\s:：\-–—.)،,]+$/, "").replace(/^(?:فيديو|مقطع|ملف|video|clip|file)\s*/i, "").trim();
                        if (pre) { pendPick && pushRange(null, null); pendPick = pre }
                        b(ln.slice(rm.index));
                        return
                    }
                    if (!rm && ln.length <= 40 && !n.test(ln)) {
                        pendPick && pushRange(null, null);
                        pendPick = ln.replace(/[\s:：\-–—.)،,]+$/, "").replace(/^(?:فيديو|مقطع|ملف|video|clip|file)\s*/i, "").trim() || null;
                        return
                    }
                }
                if (thumbLabelRe.test(ln.trim())) { mode = "thumb"; return }
                var urls = ln.match(t);
                if (urls && urls.length) {
                    urls.forEach(function (u2) {
                        u2 = u2.replace(/[.,;:!؟?)\]]+$/, "");
                        // الرابط بيصير thumbUrl بس لو انحط صراحة بعد تسمية "صور للثامبنيل" (thumbLabelRe).
                        // أي رابط إضافي (زي رابط الوكالة/المرجع) غير مصرَّح عنه هيك، منتجاهله بدل ما
                        // نخمّن إنه صورة ثامبنيل وهو مش هيك — القاعدة الثابتة: ما منخمّن قيمة حقل.
                        if ("thumb" === mode) { if (!cur.thumbUrl) cur.thumbUrl = u2 }
                        else { cur.urls.push(u2), cur.urlIdx.push(pendIdx || 0), pendIdx = 0; if (!cur.url) cur.url = u2 }
                    });
                    if ("thumb" !== mode) {
                        var segs = ln.split(t), base = cur.urls.length - urls.length, hit = !1;
                        t.lastIndex = 0;
                        for (var sg = 1; sg < segs.length; sg++) linkAt = base + sg - 1, inlineTime(segs[sg]) && (hit = !0);
                        // مكتوب قبل الرابط بنفس السطر
                        hit || (linkAt = base, inlineTime(segs[0]));
                        linkAt = cur.urls.length - 1, before = !1
                    }
                    return
                }
                // «00:30 - 00:36 (زووم أكثر على المشهد)»: المدى بياخد علامة زووم
                pendZoom = /زو+م|zoom|تكبير|كبّ?ر|قرّ?ب/i.test(ln);
                if (!dateLikeRe.test(ln) && !countLn(ln) && b(ln)) return;
                pendZoom = !1;
                // شكله مدى قص بس ما انقرى («1:20 - 1:75») — رسالة للمستخدم بدل ما نعتبره ملاحظة
                if (!dateLikeRe.test(ln) && rangeLikeRe.test(norm(ln)) && timeLikeRe.test(norm(ln))) { bad(ln); return }
                // تعليمات مكتوبة تحت اللينك («موسيقى - احذف صوت الفيديو الأصلي») = ملاحظات، مش ضايعة.
                // الفواصل («……»، «هـــوك»، «وبعدها ..») ما إلها معنى
                var plainLn = ln.replace(/ـ/g, "").replace(/[.…\s:：\-–—_*•]+/g, " ").trim();
                if (plainLn.length >= 4 && /[\u0600-\u06FF]/.test(plainLn) && !/^(هوك|hook|وبعدها|بعدها|ثم|بعدين|بعد ذلك|الفيديو|فيديو)$/i.test(plainLn)) noteFor(ln.trim(), lx)
                false && b(ln) // سطر وقت صريح (مدى قص) تحت خانة اللينك — أي شي تاني مش رابط ولا وقت ولا تاريخ، نتجاهله
            });
            pendPick && pushRange(null, null); // اسم فيديو بدون مدى = الفيديو كامل
            linkAt = null
        }

        var srcNoteRe = /^\s*(?:رجاء|الرجاء|يرجى|يُرجى|نرجو|ارجو|أرجو|ملاحظة|ملاحظه|تنويه|انتبه|مهم|please|note)(?:\s|[:：،,]|$)|(?:إ|ا)بقاء|طوال|طيلة|طول (?:مدة )?الفيديو|كامل الفيديو|(?:^|\s)(?:يجب|لازم|خلي|خلّي)\s/i;
        var srcFullRe = /طوال|طيلة|طول (?:مدة )?(?:ال)?فيديو|كامل (?:ال)?فيديو|(?:لآخر|لاخر|لأخر|حتى (?:نهاية|آخر|اخر)) (?:ال)?فيديو/i;
        function commitField() {
            if (!field || !buf.length) { buf = []; return }
            var key = field, v;
            if ("title" === key) {
                v = buf.join(" ").trim();
                // تعليمة للثمبنيل تحت «ثامنيل»: «كلمتان لكل سطر» = عدد كلمات كل سطر بالثمبنيل (مش جزء من العنوان)
                var wpl = 0;
                var v0 = v;
                v = v.replace(/(?:^|\s)(?:(كلم[ةه](?:\s*واحد[ةه])?)|(كلمتان|كلمتين)|(\d|ثلاث|ثلاثة|تلات|تلاتة|أربع|اربع|أربعة|اربعة)\s*كلمات)\s*(?:لكل|بكل|في\s*كل|بال|ب)\s*سطر\s*[.:：،\-–]*/, function (m0, a1, a2, a3) {
                    wpl = a1 ? 1 : a2 ? 2 : /^\d$/.test(a3) ? +a3 : /^(ثلاث|ثلاثة|تلات|تلاتة)$/.test(a3) ? 3 : 4; return " "
                });
                v = wpl ? v.replace(/\s+/g, " ").trim() : v0;
                // المحرر كاتب العنوان على أكتر من سطر (غير سطور التعليمة) = هاي سطور الثمبنيل نفسها
                var instrFrag = /^(?:(?:كلم[ةه](?:\s*واحد[ةه])?|كلمتان|كلمتين|(?:\d|ثلاث|ثلاثة|تلات|تلاتة|أربع|اربع|أربعة|اربعة)\s*كلمات)\s*)?(?:(?:لكل|بكل|في\s*كل|بال|ب)\s*سطر)?\s*[.:：،]?$/;
                var tLines = wpl ? buf.map(function (x) { return String(x).replace(/\s+/g, " ").trim(); }).filter(function (x) { return x && !instrFrag.test(x); }) : [];
                if (v) { cur.title && (cur.url || cur.subtitle || cur.location) && flushRecord(); cur.title = v; wpl && (cur.thumbWPL = wpl); tLines.length >= 2 && tLines.length <= 3 && (cur.thumbLines = tLines); titleThumb && (cur.thumbOnly = !0) }
            } else if ("sub" === key) {
                v = buf.join(" ").trim();
                if (v) { cur.subtitle && (cur.url || cur.title || cur.location) && flushRecord(); cur.subtitle = v }
            } else if ("loc" === key) {
                v = buf.join(" ").replace(/^[\s\-–—_•*·:：|]+/, "").trim();
                if (v && !noSourceRe.test(v)) cur.location = v
            } else if ("src" === key) {
                // تعليمات المحرر تحت المصدر («رجاء إبقاء المصدر طوال الفيديو») مش جزء من اسم المصدر — بتروح للملاحظات
                buf = buf.filter(function (ln) {
                    if (/^\u0001\d+$/.test(ln) || !srcNoteRe.test(ln)) return !0;
                    cur.notes = (cur.notes ? cur.notes + "\n" : "") + ln.trim();
                    // «إبقاء المصدر طوال الفيديو» تحت المصدر = موقرت المصدر لآخر الفيديو
                    srcFullRe.test(ln) && (cur.srcFull = !0);
                    return !1
                });
                // «فيديو 1   اسم الحساب» بنفس السطر (سطرين مرقّمين أو أكتر) = مصدر كل فيديو لحاله
                var sLab = /^(?:فيديو|مقطع|video|clip)\s*(\d{1,2})(?!\d)\s*[:：\-–—]?\s*(\S.*)$/i, sNum = buf.map(function (ln) { var q = sLab.exec(latinDigits(ln)) || /^\u0001(\d+)$/.exec(ln); return q ? q[1] : "" }).filter(Boolean);
                if (sNum.length > 1 && sNum.some(function (q) { return q !== sNum[0] })) buf = buf.reduce(function (all, ln) { var q = sLab.exec(latinDigits(ln)); return all.concat(q ? ["\u0001" + q[1], ln.slice(ln.length - q[2].length)] : [ln]) }, []);
                // «1» لحاله وتحته الحساب، «2» لحاله وتحته الحساب = مصدر كل فيديو
                var dig = buf.map(function (ln) { var q = /^\s*(\d{1,2})\s*[.)\-–:]?\s*$/.exec(latinDigits(ln)); return q ? +q[1] : 0 }), dn = dig.filter(Boolean);
                dn.length > 1 && dn.every(function (q, k) { return q === k + 1 }) && dig[0] && (buf = buf.map(function (ln, k) { return dig[k] ? "\u0001" + dig[k] : ln }));
                // مصادر مرقّمة: سطر «\u0001N» (من «فيديو N») أو رقم لحاله = بداية مصدر الفيديو N
                if (buf.some(function (ln) { return /^\u0001\d+$/.test(ln) })) {
                    var by = {}, curN = 0;
                    buf.forEach(function (ln) {
                        var lm = /^\u0001(\d+)$/.exec(ln);
                        if (lm) { curN = +lm[1]; return }
                        var vv = srcName(ln);
                        if (!vv || noSourceRe.test(vv) || platformOnly.test(vv) || creditLabelOnlyRe.test(vv)) return;
                        by[curN] = by[curN] ? by[curN] + " " + vv : vv
                    });
                    cur.srcBy = by;
                    var firstK = Object.keys(by).filter(function (k) { return +k > 0 }).sort(function (a, b) { return a - b })[0];
                    cur.source = by[0] || (firstK ? by[firstK] : "");
                    buf = [];
                    return
                }
                var parts = buf.map(function (ln) {
                    // المحرر أحياناً بيكتب «-» (أو «لا يوجد»…) جنب المصدر يعني ما في مصدر — هاد مش مصدر.
                    // ونقطة/شحطة بأول السطر («- رويترز») مجرد تنسيق، بنشيلها ومنخلي الاسم.
                    return srcName(ln)
                }).filter(function (ln) { return ln && !noSourceRe.test(ln) && !platformOnly.test(ln) && !creditLabelOnlyRe.test(ln) });
                v = parts.join(" ").trim();
                if (v) cur.source = v
            } else if ("link" === key) {
                parseLinkBlock(buf)
            } else if ("time" === key) {
                // «المدة: 30 ثانية» = طول المقطع، مش وقت بداية — تحت «المدة» منقرا بس مدى كامل (من-لـ)
                var durHdr = /^(?:ال)?مد[ةه]/.test(fieldRaw);
                buf.forEach(function (ln) { dateLikeRe.test(ln) || (durHdr && !new RegExp(RANGE, "i").test(norm(ln)) ? 0 : b(ln) || timeLikeRe.test(norm(ln)) && bad(ln)) })
            } else if ("tin" === key || "tout" === key) {
                // «توقيت البداية: 1:20» ← بداية؛ «توقيت النهاية: 1:45» ← نهاية آخر بداية. ولو انكتب مدى كامل جوّاه، منقراه كمدى.
                var tDone = !1;
                buf.forEach(function (ln) {
                    if (!String(ln).trim()) return;
                    var nl = norm(ln), tv = null;
                    if (!tDone && !dateLikeRe.test(ln)) {
                        if (new RegExp(RANGE, "i").test(nl) && b(ln)) return void (tDone = !0);
                        tv = a(ln);
                        if (null != tv) return tDone = !0, void ("tin" === key ? pushRange(tv, null) : setTo(tv) || bad(ln));
                        if (timeLikeRe.test(nl) || /^\s*\d[\d\s:;.,]*$/.test(nl)) return tDone = !0, void bad(ln)
                    }
                    // مش وقت (نص كتبه المحرر تحت العنوان) = ملاحظات، مش ضايع
                    cur.notes = (cur.notes ? cur.notes + "\n" : "") + String(ln).trim()
                })
            } else if ("date" === key) {
                v = buf.join(" ").trim();
                v && !cur.date && (cur.date = formatDateLike(v))
            } else if ("caption" === key) {
                v = buf.join("\n").trim();
                if (v) cur.caption = (cur.caption ? cur.caption + "\n" : "") + v
            } else if ("note" === key) {
                // عناوين القالب الفاضية («عامة»، «ملاحظات للمونتير:»، «توقيت البداية»…) مش ملاحظات
                var tplNote = /^(?:عام[ةه]?|ملاحظات(?:\s*(?:لل?مونتير|للمونتاج|عام[ةه]))?|المحتوى\s*البصري(?:\s*[\/|\-–]\s*الترجم[ةه])?|الترجم[ةه]|نص\s*الترجم[ةه]|توقيت\s*(?:البداي[ةه]|النهاي[ةه]))\s*[:：]?\s*$/;
                buf = buf.map(function (x) { return String(x).replace(/^\s*ملاحظات\s*(?:لل?مونتير|للمونتاج)\s*[:：]\s*/, ""); }).filter(function (x) { return !tplNote.test(String(x).trim()); });
                v = buf.join("\n").trim();
                /^\s*(?:ال)?ملاحظ/.test(fieldRaw) && (cur.noteLs = (cur.noteLs || []).concat(buf.map(String)));
                // نص تحت «السابتيتل/تايتل» ترجمة، مش تعليمات للمونتير
                /^\s*(?:ال)?(?:ساب|سب|تايتل|Description)/i.test(fieldRaw) && (cur.subLs = (cur.subLs || []).concat(buf.map(String)));
                if (v) cur.notes = (cur.notes ? cur.notes + "\n" : "") + v
            }
            buf = []
        }

        var titleThumb = !1, fieldRaw = "";
        function setField(key, val, thumbOnly, rawLn) {
            commitField();
            fieldRaw = String(rawLn || ""), field = key, buf = val ? [val] : [], titleThumb = !!thumbOnly
        }

        var blankRun = 0;
        for (var li = 0; li < lines.length; li++) {
            var raw = lines[li];
            if (!raw) {
                // سطر فاضي: ما بينهي حقل عم يتجمّع فيه محتوى (نحافظ على فقرات متعددة الأسطر
                // بالملاحظات/الكابشن). بس إذا حقل متفتح وفاضي (مثلاً "سابتيتل" أو "ملاحظات" جايين
                // لحالهم بدون قيمة) ومرقت عليه ٢+ سطر فاضي والسجل خلص أصلاً (عنوان/رابط موجودين)،
                // ممكن نسكر الحقل — غير هيك أي فقرة حرة متروكة بآخر السكربت (نص المنشور الأصلي
                // للمرجع مثلاً) بتنكب بالغلط جوا هاد الحقل الفاضي وتصير "فيديو" تاني وهمي فاضي.
                // بس قبل ما نسكره: لازم نتأكد إنه ما في عنوان حقل معروف جاي لاحقاً بباقي السكربت —
                // لأنه لو في، يعني قيمة الحقل هاد بس مكتوبة بعد أسطر فاضية (مثلاً "المصدر" وبعده
                // سطرين فاضيين وبعدين اسم المصدر)، وسكر الحقل هون بيضيّع القيمة هاي بالكامل.
                // الكابشن استثناء: المحرر كتير بيترك سطور فاضية بين «الكابشن» ونصّه، والنص اللي بعده هو الكابشن نفسه
                if (++blankRun >= 2 && field && "caption" !== field && !buf.length && m(cur)) {
                    var hasFutureHeader = false;
                    for (var lj = li + 1; lj < lines.length; lj++) if (lines[lj] && c(lines[lj])) { hasFutureHeader = true; break }
                    if (!hasFutureHeader) field = null
                }
                continue;
            }
            blankRun = 0;
            if (/^(?:-{3,}|_{3,}|={3,}|\*{3,})$/.test(raw)) { commitField(); flushRecord(); continue }
            var vmm = /^(?:فيديو|مقطع|خام|Video|Clip|Raw)\s*(\d+)\s*[:：\-–]?\s*$/i.exec(raw);
            if (vmm) {
                // جوّا خانة المصدر/اللينك وبعده قيمة (مش عنوان حقل) = تسمية لفيديو بنفس السجل، مش فاصل سجلات
                var nxt = "";
                for (var lk = li + 1; lk < lines.length; lk++) if (lines[lk]) { nxt = lines[lk]; break }
                if (("src" === field || "link" === field) && m(cur) && nxt && !c(nxt) && !/^(?:فيديو|مقطع|خام|Video|Clip|Raw)\s*\d+/i.test(nxt)) { buf.push("\u0001" + vmm[1]); continue }
                commitField(); flushRecord(); continue
            }

            // تاريخ الواقعة: حالة خاصة تُقرأ وتُحفظ مباشرة من نفس السطر، بدون ما تفتح/تسكر
            // أي حقل عام — هيك أي سطر بعدها (مواقيت قص مثلاً) بضل يتحسب لنفس الحقل الشغال.
            var dm = dateInlineRe.exec(raw);
            if (dm) { if (!cur.date) cur.date = formatDateLike(dm[1].trim()); continue }

            var hdr = c(raw);
            // «المصدر: X» بنفس السطر تحت رابط بخانة اللينك = مصدر هالرابط، والخانة بتضل مفتوحة لباقي الروابط
            if (hdr && "src" === hdr.key && hdr.val && "link" === field && buf.some(function (x) { return t.lastIndex = 0, t.test(x) })) { t.lastIndex = 0; buf.push("\u0002" + hdr.val); continue }
            t.lastIndex = 0;
            if (hdr) {
                // قالب «ثامنيل» لحاله + «العنوان»: الثامنيل = العنوان الرئيسي (قصير)، و«العنوان» الطويل بعده = الفرعي
                // (زي «ثمبنيل والعنوان الرئيسي» + «العنوان الفرعي» بالقالب المعتاد)
                var tOnly = "title" === hdr.key && /^(?:(?:ال)?[ثت][اأ]?مب?ـ?ني?ل|Thumb(?:nail)?)\s*(?:[:：=\-–—]|$)/i.test(raw);
                if ("title" === hdr.key && !tOnly && /^(?:ال)?عنوان\s*(?:[:：=\-–—]|$)/.test(raw) && cur.thumbOnly && cur.title && !cur.subtitle) hdr.key = "sub";
                setField(hdr.key, hdr.val, tOnly, raw); continue
            }

            if (field) { buf.push(raw); continue }

            // ما في عنوان حقل وما في حقل نشط: نسمح بس بالسطر الأول (أو أول أسطر) قبل أي حقل كعنوان رئيسي
            // (أسلوب قديم: عنوان بدون تسمية بأول السكربت). أي شي غير هيك بدون عنوان حقل، نتجاهله —
            // ما منخمّن ولا منضيف أي شي عشوائي من السكربت لحقل تاني.
            if (!cur.title && !cur.subtitle && !cur.url && !cur.source && !cur.location) {
                field = "title", buf = [raw]
            }
        }
        commitField(), flushRecord();

        return records.forEach(function (e) {
            null != e.from && null != e.to && e.to <= e.from && (e.to = null)
        }), records
    }

    var d = {
        parse: p,
        parseOne: function (e) {
            var t = p(e),
                i = { title: "", subtitle: "", url: "", thumbUrl: "", from: null, to: null, source: "", location: "", notes: "", caption: "", date: "" };
            return t.forEach(function (e) {
                ["title", "subtitle", "url", "thumbUrl", "source", "location", "notes", "caption", "date"].forEach(function (t) {
                    !i[t] && e[t] && (i[t] = e[t])
                }), null == i.from && null != e.from && (i.from = e.from, i.to = e.to)
            }), m(i) ? [i] : []
        },
        toSec: a,
        srcAI: srcAI,
        range: parseRange,
        fmt: function (e) {
            if (null == e) return "";
            var t = Math.floor(e / 60),
                i = e - 60 * t;
            return t + ":" + ((i = Math.round(100 * i) / 100) < 10 ? "0" : "") + i
        }
    };
    e.SubRaw = d, "undefined" != typeof module && module.exports && (module.exports = d)
}("undefined" != typeof window ? window : this);
