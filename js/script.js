! function(s) {
    "use strict";
    var t = {
            "رويترز": "رويترز",
            reuters: "رويترز",
            afp: "أ ف ب",
            "أ ف ب": "أ ف ب",
            "فرانس برس": "أ ف ب",
            ap: "أسوشيتد برس",
            "أسوشيتد برس": "أسوشيتد برس",
            "الجزيرة": "الجزيرة",
            bbc: "بي بي سي",
            cnn: "سي إن إن"
        },
        e = "@@SAME@@",
        i = "(?:(?:ان|إن|أن|اين|إين)س[يىئ]?رت|insert|sot|sound\\s*bite|سوند\\s*بايت|سوندبايت|مقابلة|مداخلة|تصريح|بايت)",
        n = new RegExp("^[\\[\\(\\*\\s]*" + i + "\\s*\\d*[\\]\\)\\*:：.\\s-]*$", "i"),
        r = new RegExp("^[\\[\\(\\*\\s]*" + i + "\\s*\\d*\\s*[\\]\\)\\*]?\\s*[:：\\-–—]\\s*(.+)$", "i"),
        l = /^(?:اسم الضيف|الضيف|الاسم|اسم)\s*[:：]\s*(.+)$/,
        u = /^(?:صفة الضيف|الصفة|المنصب|الوصف|اللقب|صفته)\s*[:：]\s*(.+)$/,
        o = [
            [/^(رويترز|رويتر|رويتز|رويترس|ريوترز|reuters)/i, "رويترز"],
            [/^(فرانس\s*برس|فرانس\s*بريس|أ\s*ف\s*ب|ا\s*ف\s*ب|afp)/i, "أ ف ب"],
            [/^(أسوشيتد|اسوشيتد|أسوشييتد|اسوشييتد|ايه\s*بي|أ\s*ب\b|ap\b)/i, "أسوشيتد برس"],
            [/^(الجزيرة|aljazeera)/i, "الجزيرة"],
            [/^(الغارديان|ذا\s*غارديان|guardian)/i, "الغارديان"],
            [/^(بي\s*بي\s*سي|bbc)/i, "بي بي سي"],
            [/^(سي\s*ان\s*ان|سي\s*إن\s*إن|cnn)/i, "سي إن إن"],
            [/^(أكسيوس|اكسيوس|أكسيوز|اكسيوز|أكسيس|axios)/i, "أكسيوس"],
            [/^(بلومبرغ|بلومبيرغ|بلومبرج|بلومبيرج|bloomberg)/i, "بلومبرغ"],
            [/^(نيويورك\s*تايمز|نيويورك\s*تايمس|ذا\s*نيويورك|nyt|new\s*york\s*times)/i, "نيويورك تايمز"],
            [/^(واشنطن\s*بوست|واشنطن\s*بوس|washington\s*post)/i, "واشنطن بوست"],
            [/^(وول\s*ستريت|wall\s*street)/i, "وول ستريت جورنال"],
            [/^(بوليتيكو|politico)/i, "بوليتيكو"],
            [/^(فاينانشال\s*تايمز|فايننشال\s*تايمز|financial\s*times)/i, "فاينانشال تايمز"],
            [/^(سكاي\s*نيوز|sky\s*news)/i, "سكاي نيوز"],
            [/^(العربية|العربيه|alarabiya)/i, "العربية"],
            [/^(الحدث)$/i, "الحدث"],
            [/^(الشرق\s*الأوسط|الشرق\s*الاوسط)$/i, "الشرق الأوسط"],
            [/^(تايمز\s*أوف\s*إسرائيل|تايمز\s*اوف\s*اسرائيل|times\s*of\s*israel)/i, "تايمز أوف إسرائيل"],
            [/^(هآرتس|هاآرتس|haaretz)/i, "هآرتس"],
            [/^(يديعوت\s*أحرونوت|يديعوت\s*احرونوت|يديعوت)/i, "يديعوت أحرونوت"],
            [/^(ذا\s*إيكونوميست|ذا\s*ايكونوميست|الإيكونوميست|الايكونوميست|economist)/i, "ذا إيكونوميست"],
            [/^(التايمز|التايمس|ذا\s*تايمز|the\s*times)$/i, "التايمز"],
            [/^(الغارديان|الجارديان|الغاردين|غارديان|جارديان|ذا\s*غارديان|guardian|the\s*guardian)$/i, "الغارديان"],
            [/^(الإندبندنت|الاندبندنت|إندبندنت|اندبندنت|independent)/i, "الإندبندنت"],
            [/^(دويتشه\s*فيله|دوتشيه\s*فيله|dw)\b/i, "دويتشه فيله"],
            [/^(يورونيوز|euronews)/i, "يورونيوز"],
            [/^(تاس|tass)$/i, "تاس"],
            [/^(شينخوا|شينهوا|xinhua)/i, "شينخوا"],
            [/^(إن\s*بي\s*سي|ان\s*بي\s*سي|nbc)/i, "إن بي سي"],
            [/^(فوكس\s*نيوز|fox\s*news)/i, "فوكس نيوز"],
            [/^(سي\s*بي\s*اس|سي\s*بي\s*إس|cbs)/i, "سي بي إس"],
            [/^(الأناضول|الاناضول|anadolu)/i, "الأناضول"],
            [/^(تي\s*آر\s*تي|trt)/i, "تي آر تي"],
            [/^(ميدل\s*إيست\s*آي|ميدل\s*ايست\s*اي|middle\s*east\s*eye)/i, "ميدل إيست آي"],
            [/^(التلغراف|تلغراف|الترلغراف|ذا\s*تلغراف|telegraph)/i, "التلغراف"],
            [/^(ديلي\s*ميل|daily\s*mail)/i, "ديلي ميل"],
            [/^(ذا\s*صن|the\s*sun)/i, "ذا صن"],
            [/^(يو\s*إس\s*إيه\s*توداي|usa\s*today)/i, "يو إس إيه توداي"],
            [/^(لوس\s*أنجلوس\s*تايمز|لوس\s*انجلوس\s*تايمز|la\s*times|los\s*angeles\s*times)/i, "لوس أنجلوس تايمز"]
        ],
        c = /^(نيوز|news|عربية|الإخبارية|تي|في|tv|برس|بريس|لندن|واشنطن|باريس|جورنال|جورنل|journal|-|–|—)$/i;

    function a(s) {
        var t = String(s).replace(/[\u064B-\u0652\u0640]/g, "").trim(),
            e = /^(المصدر|مصدر|source)(?:\s*[:：\-–]\s*|$)/i.test(t),
            // «المصدر رويترز» بلا نقطتين: مصدر بس إذا اللي بعدها جهة معروفة. «مصدر أمني يؤكد…» و«مصدرو النفط…» تعليق
            sp = !e && /^(المصدر|مصدر|source)\s+/i.test(t);
        if (!(t = t.replace(e ? /^(المصدر|مصدر|source)\s*[:：\-–]?\s*/i : /^(المصدر|مصدر|source)\s+/i, "").replace(/^[\[\(\s]+|[\]\)\s.،:]+$/g, ""))) return "";
        if (!e && t.split(/\s+/).length > 4) return "";
        for (var i = 0; i < o.length; i++) {
            var n = o[i][0].exec(t);
            if (n) {
                var r = t.slice(n[0].length).split(/\s+/).filter(Boolean);
                if (e || r.every(function(s) {
                        return c.test(s.replace(/[()\[\]]/g, ""))
                    })) return o[i][1]
            }
        }
        if (e && t.split(/\s+/).length <= 8) return t;
        if (sp && t.split(/\s+/).length <= 4 && (ORG.test(t) || /^@?[A-Za-z][\w .@&-]*$/.test(t))) return t;
        return ""
    }
    var f = /^(تر[اأ]?ن[زس]ي?شن|transition|ستينغر|ستنغر|stinger|لوغو|لوجو|logo|فاصل|بامبر|bumper|ميوزك|موسيقى|music|sfx|مؤثر(?:ات)?\s+صوتي(?:ة)?|fade|فيد|سكرول|scroll|ملاحظة|ملاحظات|أرشيف|ارشيف|تصميم|كاميرا|التركيز|استمرار)(?=\s|$|[:：.\-])/i,
        p = /(?:^|\s)[\[\(\{<]?\s*(?:تر[اأ]?ن[زس]ي?[شص]ن|تر[اأ]?ن[زس]ي?شن|transition|ستين?غر|stinger|sfx|bumper|بامبر)\s*[\]\)\}>]?\s*[:：\-]?(?=\s|$)|[\[\(\{<]\s*فاصل(?:\s*(?:إعلاني|اعلاني))?\s*[\]\)\}>]/gi,
        h = function(s) {
            return s.replace(p, " ").replace(/\s{2,}/g, " ").trim()
        },
        // «استمرار القصف على غزة» جملة تعليق. تعليمة بس إذا لحالها، أو بعدها نقطتين، أو بتحكي عن الصورة
        NARR = function(s) {
            return /^(استمرار|التركيز)\s+[^\s:：.\-]/.test(s) && !/(لقط|فيديو|صور|مشه?د|مشاهد|كادر|خريط|وجه|زوم|نفس|مقطع|خام|كاميرا|موسيق|عنوان|نص|هايلايت|تراك)/.test(s)
        },
        g = function(s) {
            return /^[\[\(\{<].*[\]\)\}>]$/.test(s) || /^(ال)?مصدر\s+(المعلوم(ة|ات)|الخبر|الفيديو|الصور(ة)?|المادة)\s*[:：]?$/.test(s) || f.test(s) && s.split(/\s+/).length <= 4 && !NARR(s)
        },
        m = function(s) {
            return /^https?:\/\//i.test(s)
        },
        d = function(s) {
            return /^[\d.:+\-–—\s]+$/.test(s) && (/\d\s*[:.]\s*\d/.test(s) || /^[+\s]+$/.test(s))
        },
        v = function(s) {
            return s.split(/\s+/).filter(Boolean).length
        };
    var ENDSEC = /^(النص\s*(بعد\s*التشكيل|المشكول|المشكّل|المشكل|مشكول|مشكّل|مشكل)|بعد\s*التشكيل|التشكيل)\s*[:：]?$/,
        // عمود «الخامة البصرية»: كلمات بتوصف الصورة، مش تعليق صوتي
        VIS = /^(ذكاء\s*[اإ]صطناعي|بالذكاء\s*الاصطناعي|ai|a\.i\.?|غرافيك|جرافيك|موشن(\s*(غرافيك|جرافيك))?|[اإ]نفو?غرافي?ك|[اإ]نفوجرافي?ك|خريطة|خرائط|أرشيف|ارشيف|صور\s*أرشيفية|صور\s*ارشيفية|ستوك|stock)$/i,
        // أول كلمة باسم جهة/منظمة (مصدر المعلومة، بينكتب آخر سطر بالفقرة)
        ORG = /^(ال)?(منظمة|منظمات|مفوضية|المفوضية|أطباء|اطباء|هيئة|وكالة|صحيفة|مجلة|موقع|شبكة|قناة|مركز|المرصد|مرصد|مكتب|لجنة|اللجنة|مجلس|وزارة|الأمم|الامم|برنامج|صندوق|اتحاد|الاتحاد|نقابة|جمعية|مؤسسة|معهد|جامعة|حملة|تحالف|ائتلاف|رابطة|دائرة|سلطة|الصليب|الهلال|يونيسف|اليونيسف|الأونروا|الاونروا|أونروا|unicef|unrwa|who|hrw|amnesty|هيومن|أمنستي|العفو)(\s|$)/i;
    function normSrc(s) { return String(s).replace(/[\u064B-\u0652\u0640]/g, "").replace(/\s*[-–—]\s*/g, " - ").replace(/\s+/g, " ").trim() }
    var x = /(^|\.)(facebook\.com|fb\.watch|fb\.com|instagram\.com|twitter\.com|x\.com|t\.co|tiktok\.com|vm\.tiktok\.com)$/i;

    function w(s) {
        try {
            return s.replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\./, "")
        } catch (s) {
            return ""
        }
    }
    var b = /^[\[\(\{<]*(?:تر[اأ]?ن[زس]ي?[شص]ن|transition|ستين?غر|stinger|sfx|bumper|بامبر)[\]\)\}>:：\-.،,]*$/i,
        $ = {
            parse: function(s) {
                var i, o = String(s).replace(/^﻿/, "").split(/\r?\n/).map(function(s) {
                        return s.replace(/[​-‏‪-‮⁦-⁩­﻿]/g, "").replace(/ /g, " ").trim()
                    }).map(function(s) {
                        // «٠:١٠ - ٠:٢٠» لحاله = توقيت، متل «0:10 - 0:20»
                        return /^[\d٠-٩۰-۹.:+\-–—\s٫]+$/.test(s) && /[٠-٩۰-۹]\s*[:.٫]\s*[٠-٩۰-۹]/.test(s) ? s.replace(/[٠-٩۰-۹]/g, function(x) { return String(x.charCodeAt(0) & 15) }).replace(/٫/g, ".") : s
                    }),
                    c = !1;
                for (i = 0; i < o.length; i++)
                    if (m(o[i]) || n.test(o[i]) || "الخامة البصرية" === o[i]) {
                        c = !0;
                        break
                    }
                var f = 0,
                    p = o.slice(0, 40),
                    x = p.indexOf("ملاحظات");
                x < 0 && (x = p.indexOf("الخامة البصرية")), x < 0 && (x = p.indexOf("النص")), x >= 0 && (f = x + 1);
                // العنوان/الكابشن/الوصف فوق السكربت: مش تعليق صوتي — منتخطّاهم لحد أول سطر فاضي
                var HEAD = /^(العنوان(?:\s*(?:الرئيسي|الفرعي))?|الكابشن|كابشن|الوصف|الثامبنيل.*|التوصيف|العنوان والكابشن)\s*[:：]?(.*)$/;
                for (var hx = f; hx < o.length && hx < f + 30; hx++) {
                    if (!o[hx]) continue;
                    if (m(o[hx]) || !HEAD.test(o[hx])) break;
                    // تحت العنوان: سطر لـ3 أسطر بالكتير، وبنوقف عند فراغ أو رابط أو عنوان قسم تاني (سابتيتل، النص…)
                    var hn = 0;
                    for (hx++; hx < o.length && o[hx] && !m(o[hx]) && hn < 3 && !HEAD.test(o[hx]) && !/^(سابتيتل|السابتيتل|النص|التعليق(?:\s*الصوتي)?|السكربت|فويس(?:\s*أوفر)?|ملاحظات|الخامة البصرية)\s*[:：]?$/.test(o[hx]); hx++, hn++);
                    f = hx, hx--
                }
                // سطر قصير لحاله (بين سطرين فاضيين) بيتكرر بالسكربت = اسم مصدر (متل «التايمز» تحت كل فقرة)، حتى لو مش بقائمتنا
                var repSrc = {}, tailSrc = {}, allCnt = {};
                for (var qa = f; qa < o.length; qa++) { if (ENDSEC.test(o[qa])) break; o[qa] && (allCnt[normSrc(o[qa])] = (allCnt[normSrc(o[qa])] || 0) + 1) }
                var endsPara = function(q) {
                    for (var t2 = q + 1; t2 < o.length; t2++) { if (!o[t2]) return !0; if (VIS.test(o[t2])) continue; return m(o[t2]) || d(o[t2]) || n.test(o[t2]) || ENDSEC.test(o[t2]) }
                    return !0
                };
                var tailOk = function(q) {
                    var z1 = o[q];
                    return z1 && q > 0 && o[q - 1] && !m(o[q - 1]) && !VIS.test(o[q - 1]) && v(z1) <= 7 && !m(z1) && !d(z1) && !g(z1) && !n.test(z1) && !r.test(z1) && !/[.!؟?،,:"«»]/.test(z1) && endsPara(q)
                };
                (function() {
                    for (var q = f; q < o.length; q++) { if (ENDSEC.test(o[q])) break; tailOk(q) && (tailSrc[normSrc(o[q])] = (tailSrc[normSrc(o[q])] || 0) + 1) }
                })();
                (function() {
                    for (var q = f; q < o.length; q++) {
                        if (/^(المصادر|مصادر)\s*[:：]?$/.test(o[q])) break;
                        var z0 = o[q];
                        z0 && q > 0 && "" === o[q - 1] && v(z0) <= 3 && !m(z0) && !d(z0) && !g(z0) && !/[.!؟?،,:"«»]/.test(z0) && !/^(و|ف|ب|ل)?(في|من|على|إلى|الى|عن|مع|منذ|بعد|قبل|حتى|ثم|أو|او)(\s|$)/.test(z0) && !/^[وف]/.test(z0) && (q + 1 >= o.length || "" === o[q + 1] || m(o[q + 1]) || d(o[q + 1])) && (repSrc[z0] = (repSrc[z0] || 0) + 1)
                    }
                })();
                var w = !1,
                    b = !1,
                    $ = null,
                    S = !1,
                    k = [],
                    y = 0,
                    B = null,
                    E = null,
                    F = [],
                    O = [],
                    j = null,
                    // تتبّع الفقرات: brk = في سطر فاضي/رابط/تايم كود قبل السطر الجاي، hard = رابط/تايم كود/فاصل.
                    // seg = بداية آخر مقطع نص بعد حد قاسي (منستخدمه لو طلع إنه المقطع كان اقتباس مقابلة).
                    brk = !1,
                    hard = !0,
                    seg = null,
                    // سكربت جدول مرقّم (1، 2، 3…): كل اللي بعد الرابط لحد رقم الصف الجاي = عمود الملاحظات، مش تعليق صوتي
                    numbered = o.filter(function(s) { return /^[\d٠-٩]{1,2}$/.test(s) }).length >= 3,
                    afterLink = !1;
                var isTC = function(s) {
                        return /^[\d.:+\-–—\s]+$/.test(s) && /\d\s*[:.]\s*\d/.test(s)
                    },
                    tcRange = function(s) {
                        var q = /^(\d+)[.:](\d{2})\s*[-–—]\s*(\d+)[.:](\d{2})$/.exec(String(s).replace(/\s+/g, " ").trim());
                        return q ? [60 * +q[1] + +q[2], 60 * +q[3] + +q[4]] : null
                    },
                    nextLine = function(i0) {
                        for (var q = i0 + 1; q < o.length; q++)
                            if (o[q]) return o[q];
                        return null
                    },
                    nameShape = function(t) {
                        var M = t.length;
                        return M >= 3 && v(t[M - 1]) <= 8 && !/^و/.test(t[M - 1]) && v(t[M - 2]) <= 4 && !/^و/.test(t[M - 2]) && (v(t[M - 3]) >= 3 || M >= 5)
                    };

                function A() {
                    if (j) {
                        var s, t = j.lines.filter(Boolean),
                            e = "",
                            i = "";
                        t = t.filter(function(s) {
                            var t = l.exec(s),
                                n = u.exec(s);
                            return t ? (e = t[1].trim(), !1) : !n || (i = n[1].trim(), !1)
                        }), (s = !e && t.length >= 2 ? /^(.{2,45}?)\s+(?:[-–—|\/])\s+(.{3,90})$/.exec(t[t.length - 1]) : null) ? (e = s[1].trim(), i = s[2].trim(), t.pop()) : !e && nameShape(t) && (i = t.pop(), e = t.pop()), $ = {
                            pos: j.pos,
                            lines: t,
                            name: e,
                            title: i,
                            tcs: [],
                            dur: 0
                        }, O.push($), S = !1, j = null, hard = !0
                    }
                }

                function L(s) {
                    if (null != B && y > B) {
                        var t = E;
                        t && F.push({
                            w0: B,
                            w1: y - 1,
                            label: t
                        })
                    }
                    B = null, E = null
                }

                // الاقتباس انكتب قبل علامة المقابلة (أو بلا علامة، بس اسم وصفة وتايم كود مدى بعده):
                // نرجّع آخر مقطع من نص التعليق ونحوّله لمقابلة.
                function retro(needShape) {
                    if (!seg || seg.k >= k.length) return !1;
                    var t = k.slice(seg.k).filter(Boolean);
                    if (!t.length || needShape && !nameShape(t)) return !1;
                    k.length = seg.k;
                    for (; k.length && "" === k[k.length - 1];) k.pop();
                    y = seg.y, F = F.filter(function(s) {
                        return s.w0 < y
                    }).map(function(s) {
                        return s.w1 > y - 1 && (s.w1 = y - 1), s
                    }), null != B && B >= y && (B = null, E = null), j = {
                        pos: y,
                        lines: t
                    }, seg = null, A();
                    return !0
                }

                function push(z) {
                    hard ? (seg = null, brk && k.length && k.push(""), seg = {
                        k: k.length,
                        y: y
                    }) : brk && k.length && k.push(""), brk = !1, hard = !1, S = !0, null == B && (B = y), k.push(z), y += v(z)
                }
                for (i = f; i < o.length; i++) {
                    var z = o[i];
                    if (!z) {
                        brk = !0;
                        continue
                    }
                    if (/^(المصادر|مصادر)\s*[:：]?$/.test(z) || ENDSEC.test(z)) break;
                    var C = w;
                    if (w = !1, n.test(z)) {
                        var nx = nextLine(i);
                        L(), A(), !nx || m(nx) || isTC(nx) || g(nx) ? (retro(!1), brk = !0, hard = !0) : j = {
                            pos: y,
                            lines: []
                        };
                        continue
                    }
                    var R = r.exec(z);
                    if (R && v(z) <= 40) {
                        L(), A(), j = {
                            pos: y,
                            lines: [R[1].trim()]
                        };
                        continue
                    }
                    if (m(z)) {
                        j ? A() : L(), brk = !0, hard = !0, afterLink = numbered;
                        continue
                    }
                    if (/^(فيديو|فيديوهات|صورة|صور|ملاحظة)$/.test(z) || VIS.test(z)) { brk = !0; continue }
                    // رقم الصف بجدول السكربت (1، 2، 13…) لحاله بسطر = فاصل بين الصفوف، مش نص مقروء
                    if (/^[\d٠-٩]{1,2}$/.test(z)) {
                        L(), brk = !0, hard = !0, afterLink = !1;
                        continue
                    }
                    if (isTC(z)) {
                        if (brk = !0, hard = !0, j) {
                            var D = j.lines.filter(Boolean);
                            nameShape(D) ? A() : (j.starts = j.starts || []).push(z);
                            continue
                        }
                        var rg = tcRange(z);
                        if (!rg) {
                            var q1 = /^(\d+)[.:](\d{2})$/.exec(z.replace(/\s+/g, "")), ni = i + 1;
                            for (; ni < o.length && !o[ni]; ni++);
                            var q2 = ni < o.length ? /^(\d+)[.:](\d{2})$/.exec(o[ni].replace(/\s+/g, "")) : null;
                            q1 && q2 && 60 * +q2[1] + +q2[2] > 60 * +q1[1] + +q1[2] && (rg = [60 * +q1[1] + +q1[2], 60 * +q2[1] + +q2[2]], i = ni)
                        }
                        if (rg && !$ && retro(!0) || rg && $ && S && retro(!0)) {
                            $.tcs = rg;
                            continue
                        }
                        if ($ && !S && $.tcs.length < 2)
                            if (rg) $.tcs = rg;
                            else {
                                var q = /^(\d+)[.:](\d{2})$/.exec(z);
                                q && $.tcs.push(60 * +q[1] + +q[2])
                            } continue
                    }
                    // بعد الرابط بالصف نفسه (سكربت مرقّم): ملاحظات المحرر — ما بتنقرا
                    if (afterLink && !j) {
                        brk = !0, hard = !0;
                        continue
                    }
                    // سطر ملاحظات: لاصق مباشرة تحت الرابط (عمود الملاحظات بالجدول)
                    if (i > 0 && m(o[i - 1]) && v(z) <= 4 && !j && (i + 1 >= o.length || !o[i + 1] || m(o[i + 1]) || d(o[i + 1]))) continue;
                    var G = a(z) || (t[z.toLowerCase()] && v(z) <= 2 ? t[z.toLowerCase()] : "") || (!j && repSrc[z] >= 2 && "" === o[i - 1] ? z : "") || (!j && tailOk(i) && (tailSrc[normSrc(z)] >= 2 || ORG.test(normSrc(z))) ? normSrc(z) : "")
                        // اسم جهة متكرر (أو انعرف مصدر بمكان تاني) بس ما بعده رابط ولا فراغ — سكربت ملزوق بلا فراغات
                        || (!j && i > 0 && o[i - 1] && ORG.test(normSrc(z)) && v(z) <= 7 && !/[.!؟?،,:"«»]/.test(z) && (allCnt[normSrc(z)] >= 2 || tailSrc[normSrc(z)] >= 1) ? normSrc(z) : "");
                    // اسم مصدر بسطر لحاله تحت الفقرة، بينه وبينها سطر فاضي واحد، وبعده رابط أو فراغ
                    // اسم مصدر بسطر لحاله: آخر سطر قبل الرابط/التايم كود، وبينه وبين النص فوقه سطر فاضي أو أكتر،
                    // ومش بادئ بحرف جر/عطف (عشان «في السودان» تضل نص مقروء).
                    if (!G && !j && v(z) <= 4 && i > 1 && "" === o[i - 1]) {
                        var pv = i - 1;
                        for (; pv >= 0 && "" === o[pv];) pv--;
                        var nn = nextLine(i);
                        pv >= 0 && !m(o[pv]) && !isTC(o[pv]) && !g(o[pv]) && !/^[\d٠-٩]{1,2}$/.test(o[pv]) && nn && (m(nn) || isTC(nn)) && !g(z) && !/[.!؟?،,:]$/.test(z) && !/^(في|من|على|إلى|الى|عن|مع|منذ|بعد|قبل|حتى|ثم|أو|او)(\s|$)/.test(z) && !/^و/.test(z) && (G = z)
                    }
                    if (G) {
                        j || (E = G, L()), w = !0, brk = !0;
                        continue
                    }
                    if (g(z)) {
                        brk = !0, hard = !0;
                        continue
                    }
                    (z = h(z)) && (z === e || C && /^(نفسه|نفس الخامة|مكرر)$/.test(z) || (j || "و" !== z ? (b && !j && (z = "و" + z, b = !1), j ? j.lines.push(z) : push(z)) : b = !0))
                }
                A(), O.forEach(function(s) {
                    2 === s.tcs.length && s.tcs[1] > s.tcs[0] && (s.dur = s.tcs[1] - s.tcs[0])
                }), null != B && L();
                // مصدرين متتاليين بنفس الاسم = موقرت مصدر واحد
                for (var mi = F.length - 1; mi > 0; mi--) F[mi].label === F[mi - 1].label && F[mi].w0 <= F[mi - 1].w1 + 1 && (F[mi - 1].w1 = F[mi].w1, F.splice(mi, 1));
                for (; k.length && "" === k[k.length - 1];) k.pop();
                return {
                    isScript: c || F.length > 0 || O.length > 0,
                    text: k.join("\n"),
                    sources: F,
                    inserts: O
                }
            },
            links: function(s) {
                var t, i, l = !1,
                    u = String(s || "").split(/\r?\n/).map(function(s) {
                        return s.trim()
                    }),
                    o = [],
                    c = {},
                    f = [],
                    p = null,
                    h = null,
                    v = !1,
                    b = !1,
                    $ = !1,
                    S = [],
                    k = /^(الخامة البصرية|فيديو|صورة|ملاحظات|النص|الوقت|المصدر)$/;
                var numbered = u.filter(function(s) { return /^[\d٠-٩]{1,2}$/.test(s) }).length >= 3,
                    afterLink = !1, hd = !1;
                for (t = 0; t < u.length; t++)
                    if (i = u[t]) {
                        if (/^(المصادر|مصادر)\s*[:：]?$/.test(i) || ENDSEC.test(i)) break;
                        // العنوان/الكابشن فوق السكربت: مش سياق خامة
                        if (hd) { if (t > 0 && !u[t - 1] || m(i)) hd = !1; else continue }
                        if (!o.length && !f.length && /^(العنوان(?:\s*(?:الرئيسي|الفرعي))?|الكابشن|كابشن|الوصف|الثامبنيل.*|التوصيف|العنوان والكابشن)\s*[:：]?(.*)$/.test(i)) { hd = !0; continue }
                        if (numbered && /^[\d٠-٩]{1,2}$/.test(i)) {
                            f = [], afterLink = !1, p = null;
                            continue
                        }
                        var y = l;
                        if (l = !1, m(i)) {
                            var B = i.split(/\s+/)[0],
                                E = {
                                    url: B,
                                    host: w(B),
                                    ctx: f.join(" ").slice(0, 90),
                                    tcs: $ ? S.slice() : [],
                                    dup: !!c[B],
                                    social: x.test(w(B)),
                                    interview: $
                                };
                            c[B] = 1, o.push(E), p = E, h = E, f = [], b = !1, $ = !1, S = [], v = !1, afterLink = numbered
                        } else if (d(i)) {
                            if (/^[+\s]+$/.test(i)) continue;
                            if ($) {
                                S.push(i);
                                continue
                            }
                            if (p) p.tcs.length < 6 && p.tcs.indexOf(i) < 0 && p.tcs.push(i);
                            else if (h && v) {
                                var F = {
                                    url: h.url,
                                    host: h.host,
                                    ctx: f.join(" ").slice(0, 90),
                                    tcs: [i],
                                    dup: !0,
                                    social: h.social
                                };
                                o.push(F), p = F, v = !1, f = []
                            } else h && b && h.tcs.indexOf(i) < 0 && h.tcs.length < 6 && h.tcs.push(i)
                        } else n.test(i) || r.test(i) ? (p = null, $ = !0, S = []) : k.test(i) ? p = null : i === e || y && /^(نفسه|نفس الخامة|مكرر)$/.test(i) ? (v = !0, p = null) : a(i) ? (l = !0, p = null, b = !0) : g(i) ? p = null : afterLink ? p = null : t > 0 && m(u[t - 1]) && i.split(/\s+/).length <= 4 ? p = p : $ || (p = null, (b = i.split(/\s+/).length <= 1) || f.push(i), f.length > 4 && f.shift())
                    } return o
            },
            srcLabel: a,
            isStage: function(s) {
                return b.test(String(s).replace(/[\u0640\u200B-\u200F]/g, ""))
            }
        };
    s.SubScript = $, "undefined" != typeof module && module.exports && (module.exports = $)
}("undefined" != typeof window ? window : this);