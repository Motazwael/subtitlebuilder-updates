!function (e) {
    "use strict";
    var t = /https?:\/\/[^\s<>"'،)\]]+/gi,
        i = "\\d{1,3}(?::\\d{2}){0,2}(?:[.,]\\d+)?",
        r = "(?:\\s*(?:ثانية|ثواني|ثانيه|ث|sec|s)\\b)?",
        l = new RegExp("(?:من\\s*(?:(?:ال)?ثاني[ةه]|(?:ال)?دقيق[ةه]|الوقت|الزمن)?\\s*)?(" + i + ")" + r + "\\s*(?:إلى|الى|حتى|لغاية|لـ|[-–—~]|to)\\s*(?:(?:ال)?ثاني[ةه]\\s*)?(" + i + ")" + r, "i"),
        n = new RegExp("(?:^|\\s)من\\s*(?:الثانية|الثانيه|الدقيقة|الدقيقه)?\\s*(" + i + ")" + r + "(?=\\s|$)", "i"),
        // قائمة الحقول المعروفة بالسكربت. كل حقل له اسم مفتاح (key) ونمط للعنوان (regex) يتعرف عليه.
        // القاعدة الثابتة: كل حقل ياخذ قيمته فقط من تحت عنوانه هو، وبس — بدون أي تخمين أو دمج من حقول تانية.
        o = [
            ["title", /^(?:(?:(?:ال)?[ثت][اأ]?مب?ـ?ني?ل|الصورة\s*المصغرة|Thumb(?:nail)?)(?:\s*(?:و|and|&)?\s*(?:ال)?(?:عنوان\s*(?:ال)?رئيس[يى]|Main\s*title|Headline|Title)?)?|العنوان\s*الرئيسي|العنوان\s*الرئيسى|عنوان\s*رئيسي|الرئيسي|العنوان|عنوان|Main\s*title|Headline|Title|H1)/i],
            ["sub", /^(?:سابتيتل|سب\s*تايتل|ساب\s*تايتل|سبتايتل|العنوان\s*الفرعي|العنوان\s*الفرعى|عنوان\s*فرعي|عنوان\s*ثانوي|الفرعي|المتحدث|Sub\s*-?\s*title|Sub\s*-?\s*heading|Subhead(?:ing)?|H2)/i],
            ["loc", /^(?:الموقع|المكان|مكان|اللوكيشن|لوكيشن|المدينة|Location|Place)/i],
            ["src", /^(?:المصدر|Source)/i],
            ["link", /^(?:رابط\s*الفيديو|الرابط|رابط|اللينك|اللينكات|لينك|الخامة|Video\s*link|Video|Link|URL)/i],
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
        platformWord = "facebook|فيسبوك|فيس بوك|فيس|instagram|انستغرام|إنستغرام|انستجرام|إنستجرام|ستوري\\s*انستغرام|twitter|تويتر|[اإ]كس|x|telegram|تيليغرام|تلغرام|تليجرام|تلجرام|تيليجرام|تلیگرام|youtube|يوتيوب|tiktok|تيك\\s*توك|تيكتوك|whatsapp|واتساب|واتس\\s*اب",
        noSourceRe = /^(?:[\s\-–—_•*·.:：|\/\\،,؛؟?!]*|لا\s*يوجد(?:\s*مصدر)?|لا\s*شيء|لا\s*شي|بدون(?:\s*مصدر)?|بلا(?:\s*مصدر)?|غير\s*(?:متوفر|معروف|متاح)|مجهول|لا|n\/?a|none|null|nil|no\s*source|unknown|tbd|x+)$/i,
        platformOnly = new RegExp("^\\s*(?:" + platformWord + ")\\s*$", "i"),
        platformPrefix = new RegExp("^\\s*(?:" + platformWord + ")\\s+(?=\\S)", "i"),
        mdLinkRe = /\[([^\]]+)\]\(https?:\/\/[^\s)]+\)/g,
        // رابط خام جنب اسم المصدر («YemenAFMedia https://x.com/YemenAFMedia») — الرابط مش جزء من الاسم.
        // إذا ما في غير الرابط، منطلع اسم الحساب منه (x.com/فلان ← فلان).
        srcClean = function (v) {
            var urls = [];
            var t = String(v || "").replace(/[(<\[]?\s*(?:https?:\/\/|www\.)[^\s)>\]]+\s*[)>\]]?/gi, function (u) { urls.push(u.replace(/^[(<\[\s]+|[)>\]\s]+$/g, "")); return " " }).replace(/\s+/g, " ").trim();
            if (t || !urls.length) return t;
            var u = urls[0], m = /^(?:https?:\/\/)?(?:www\.|m\.|mobile\.)?([^\/?#]+)\/@?([^\/?#]+)/i.exec(u);
            if (m && !/^(status|watch|reel|reels|p|share|video|videos|story|stories|posts|photo|channel|c|user|shorts|i)$/i.test(m[2])) return decodeURIComponent(m[2]);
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

    function a(e) {
        if (!(e = String(e).trim())) return null;
        // "01.35" من غير ":" وبرقمين بعد الفاصلة هو أسلوب الفريق بكتابة دقيقة:ثانية بنقطة بدل نقطتين
        // (مثلاً "00.00 - 01.35" يعني من 0:00 لـ 1:35) — نعتبرها دقيقة:ثانية مش كسر عشري من الثانية،
        // وإلا قصة لـ 1:35 بتصير غلط 1.35 ثانية بس.
        var mmss = /^(\d{1,3})[.,](\d{2})$/.exec(e);
        if (mmss && Number(mmss[2]) < 60) return 60 * Number(mmss[1]) + Number(mmss[2]);
        e = e.replace(",", ".");
        var t = e.split(":").map(Number);
        return t.some(isNaN) ? null : 3 === t.length ? 3600 * t[0] + 60 * t[1] + t[2] : 2 === t.length ? 60 * t[0] + t[1] : t[0]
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
        return { title: "", subtitle: "", url: "", thumbUrl: "", from: null, to: null, source: "", location: "", notes: "", caption: "", date: "", ranges: [], urls: [], urlIdx: [], srcBy: null, urlSrc: [] }
    }

    function p(e) {
        var lines = String(e || "").split(/\r?\n/).map(f),
            records = [],
            cur = blank(),
            field = null,
            buf = [],
            pendPick = null, pendZoom = !1;

        function pushRange(fr, to) {
            cur.ranges.push([fr, to, pendPick, pendZoom]), pendPick = null, pendZoom = !1;
            if (null == cur.from) cur.from = fr, cur.to = to
        }

        // يحاول يلقط مدى وقت (من-لـ) بسطر؛ إذا لقى يرجع true. نفس منطق القديم، منستخدمه داخل خانة
        // اللينك (لو حطّ المحرر مدة القص تحت الرابط مباشرة) وداخل خانة "التوقيت/المدة" الصريحة لو موجودة.
        function b(e) {
            var t2, i2 = l.exec(e);
            if (i2) return pushRange(a(i2[1]), a(i2[2])), !0;
            if (t2 = n.exec(e)) return pushRange(a(t2[1]), null), !0;
            var r2 = /^(\d{1,3}(?::\d{2}){0,2}(?:[.,]\d+)?)$/.exec(e.trim());
            return !!r2 && (pushRange(a(r2[1]), null), !0)
        }

        function flushRecord() {
            if (m(cur)) {
                // فولدر درايف: مدى وقت بدون رقم فيديو بياخد آخر رقم انكتب قبله (أو الرقم الوحيد لو في واحد بس)،
                // مثلاً «2» فوق الرابط و«تايم كود: 00:05 – 00:52 / 01:53 - 02:19» تحت بالملاحظات = فيديو 2 بمديين.
                if (isFolderUrl(cur.url) && cur.ranges.length) {
                    var uniq = [], last = null, used = {}, out = [];
                    cur.ranges.forEach(function (rr) { rr[2] && uniq.indexOf(rr[2]) < 0 && uniq.push(rr[2]) });
                    cur.ranges.forEach(function (rr) {
                        if (rr[2]) { last = rr[2]; out.push(rr); return }
                        var pk = null != rr[0] ? last || (1 === uniq.length ? uniq[0] : null) : null;
                        pk ? (used[pk] = 1, out.push([rr[0], rr[1], pk])) : out.push(rr)
                    });
                    cur.ranges = out.filter(function (rr) { return !(rr[2] && null == rr[0] && used[rr[2]]) });
                    cur.ranges.length && (cur.from = cur.ranges[0][0], cur.to = cur.ranges[0][1])
                }
                var full = cur.ranges.filter(function (rr) { return null != rr[0] && null != rr[1] || rr[2] });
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
                rangeList.forEach(function (rr) {
                    urlList.forEach(function (u, ui) {
                        var clone = {};
                        for (var k in cur) if ("ranges" !== k && "urls" !== k && "urlIdx" !== k && "srcBy" !== k && "urlSrc" !== k) clone[k] = cur[k];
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
            ls.forEach(function (ln, lx) {
                if (!ln) return;
                var lab = /^\u0001(\d+)$/.exec(ln);
                if (lab) { pendIdx = +lab[1]; return }
                // «المصدر: X» جوّا خانة اللينك: مصدر آخر رابط انكتب فوقه
                if ("\u0002" === ln.charAt(0)) {
                    var sv = srcClean(ln.slice(1).replace(mdLinkRe, "$1")).replace(platformPrefix, "").replace(/^[\s\-–—_•*·:：|\/\\.،,؛]+/, "").replace(/\s+/g, " ").trim();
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
                    return
                }
                // «00:30 - 00:36 (زووم أكثر على المشهد)»: المدى بياخد علامة زووم
                pendZoom = /زو+م|zoom|تكبير|كبّ?ر|قرّ?ب/i.test(ln);
                if (!dateLikeRe.test(ln) && b(ln)) return;
                pendZoom = !1;
                // تعليمات مكتوبة تحت اللينك («موسيقى - احذف صوت الفيديو الأصلي») = ملاحظات، مش ضايعة.
                // الفواصل («……»، «هـــوك»، «وبعدها ..») ما إلها معنى
                var plainLn = ln.replace(/ـ/g, "").replace(/[.…\s:：\-–—_*•]+/g, " ").trim();
                if (plainLn.length >= 4 && /[\u0600-\u06FF]/.test(plainLn) && !/^(هوك|hook|وبعدها|بعدها|ثم|بعدين|بعد ذلك|الفيديو|فيديو)$/i.test(plainLn)) cur.notes = (cur.notes ? cur.notes + "\n" : "") + ln.trim()
                false && b(ln) // سطر وقت صريح (مدى قص) تحت خانة اللينك — أي شي تاني مش رابط ولا وقت ولا تاريخ، نتجاهله
            });
            pendPick && pushRange(null, null) // اسم فيديو بدون مدى = الفيديو كامل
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
                // مصادر مرقّمة: سطر «\u0001N» (من «فيديو N») أو رقم لحاله = بداية مصدر الفيديو N
                if (buf.some(function (ln) { return /^\u0001\d+$/.test(ln) })) {
                    var by = {}, curN = 0;
                    buf.forEach(function (ln) {
                        var lm = /^\u0001(\d+)$/.exec(ln);
                        if (lm) { curN = +lm[1]; return }
                        var vv = srcClean(ln.replace(mdLinkRe, "$1")).replace(platformPrefix, "").replace(/^[\s\-–—_•*·:：|\/\\.،,؛]+/, "").replace(/\s+/g, " ").trim();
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
                    return srcClean(ln.replace(mdLinkRe, "$1")).replace(platformPrefix, "").replace(/^[\s\-–—_•*·:：|\/\\.،,؛]+/, "").replace(/\s+/g, " ").trim()
                }).filter(function (ln) { return ln && !noSourceRe.test(ln) && !platformOnly.test(ln) && !creditLabelOnlyRe.test(ln) });
                v = parts.join(" ").trim();
                if (v) cur.source = v
            } else if ("link" === key) {
                parseLinkBlock(buf)
            } else if ("time" === key) {
                buf.forEach(function (ln) { !dateLikeRe.test(ln) && b(ln) })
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
                if (v) cur.notes = (cur.notes ? cur.notes + "\n" : "") + v
            }
            buf = []
        }

        var titleThumb = !1;
        function setField(key, val, thumbOnly) {
            commitField();
            field = key, buf = val ? [val] : [], titleThumb = !!thumbOnly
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
                setField(hdr.key, hdr.val, tOnly); continue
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
        fmt: function (e) {
            if (null == e) return "";
            var t = Math.floor(e / 60),
                i = e - 60 * t;
            return t + ":" + ((i = Math.round(100 * i) / 100) < 10 ? "0" : "") + i
        }
    };
    e.SubRaw = d, "undefined" != typeof module && module.exports && (module.exports = d)
}("undefined" != typeof window ? window : this);
