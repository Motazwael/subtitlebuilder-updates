! function(r) {
    "use strict";
    var n = function(r) {
        return r >= "ء" && r <= "ي"
    };
    // أحسن مكان للكشيدة بالكلمة: آخر حرف بيتوصل باللي بعده — يعني قبل آخر حرف («العسكريـة»)
    function e(r) {
        for (var e = r.length - 2; e >= 1; e--) {
            var a = r.charAt(e),
                t = r.charAt(e + 1);
            if (!("بتثجحخسشصضطظعغفقكلمنهيئ".indexOf(a) < 0) && n(t) && "ء" !== t && ("ل" !== a || "ا" !== t && "أ" !== t && "إ" !== t && "آ" !== t)) return e
        }
        return -1
    }
    // الكلمة بتنفع للكشيدة؟ (حروف عربية بس، بعد ما نشيل علامات الترقيم والأقواس من الطرفين)
    function ok(w) {
        var c = String(w).replace(/^[^ء-ي]+|[^ء-ي]+$/g, "");
        if (c.length < 3 || w.indexOf("ـ") >= 0 || /لله$/.test(c)) return !1;
        for (var i = 0; i < c.length; i++)
            if (!n(c.charAt(i))) return !1;
        return e(w) >= 0
    }
    // كلمة بتتحمّل كشيدة موزّعة: ٤ حروف أو أكتر ومش أداة («رجل»، «بعد»، «إلى» بيطلعوا ممطوطين)
    function wide(x) { return ok(x) && cl(x).length >= 4 && !o1.test(cl(x)) }
    // الكشيدة كلها بتنحط قبل نهاية آخر كلمة بالسطر (كلمة وحدة بس). إذا آخر كلمة ما بتقبل كشيدة
    // (مثلاً «دار»، «غزة»)، منحطها بالكلمة اللي قبلها. a = كم كشيدة (معتدلة: 2–3، أطول من هيك مبالغة وأقل من هيك ما بتبيّن)
    function a(r, a, t) {
        var i = r.split(" "),
            o = i.map(function() {
                return 0
            });
        // أكتر من 3: بتتوزّع على كلمات السطر بالتساوي (2–3 لكل كلمة) بدل ما تنشدّ كلمة وحدة كتير
        var E = [];
        if (a > 3) i.forEach(function(x, k) { wide(x) && E.push(k) });
        if (E.length > 1) {
            var m = Math.min(E.length, Math.floor(a / 2)), left = Math.min(a, 3 * m), U = E.slice(-m);
            for (var z = U.length - 1; z >= 0; z--) o[U[z]] = Math.min(3, Math.ceil(left / (z + 1))), left -= o[U[z]]
        } else for (var w = i.length - 1; w >= 0; w--)
            if (ok(i[w])) {
                o[w] = Math.min(a, 3);
                break
            } return i.map(function(r, n) {
            if (!o[n]) return r;
            for (var a = e(r), t = "", i = 0; i < o[n]; i++) t += "ـ";
            return r.slice(0, a + 1) + t + r.slice(a + 1)
        }).join(" ")
    }
    // الأشكال المسموحة (نسبة طول كل سطر من الأطول):
    //   down  = هرم مقلوب: طويل/وسط/قصير      up = هرم: قصير/وسط/طويل
    //   midA  = وسط/طويل/قصير                 midB = قصير/طويل/وسط
    // ممنوع: السطر النص يكون الأقصر (طويل/قصير/طويل) — بيخرب الشكل
    var P = {
        down: { 2: [1, .72], 3: [1, .82, .62], 4: [1, .86, .72, .58] },
        up: { 2: [.72, 1], 3: [.62, .82, 1], 4: [.58, .72, .86, 1] },
        midA: { 3: [.82, 1, .62], 4: [.8, 1, .9, .62] },
        midB: { 3: [.62, 1, .82], 4: [.62, .9, 1, .8] }
    };

    function pats(n, s) {
        if ("equal" === s) {
            for (var q = [], z = 0; z < n; z++) q.push(1);
            return [q]
        }
        var keys = "auto" === s ? ["down", "up", "midA", "midB"] : [s && P[s] ? s : "down"],
            out = [];
        keys.forEach(function(k) {
            P[k][n] ? out.push(P[k][n]) : n > 4 && ("down" === k || "up" === k) && out.push(gen(n, k))
        });
        return out.length ? out : [P.down[n] || gen(n, "down")]
    }
    // ٥ أسطر أو أكتر (موقرت فيه خانات كتير): شكل متدرّج بنفس طول القائمة — قبل كان ياخد شكل ٤ أسطر فيطلع NaN ويوقع
    function gen(n, k) {
        for (var q = [], z = 0; z < n; z++) q.push(Math.round((1 - .45 * z / Math.max(1, n - 1)) * 100) / 100);
        return "up" === k ? q.reverse() : q
    }
    // كم بعيد الأطوال عن الشكل (ومخالفة الترتيب عليها غرامة كبيرة)
    function dev(L, w) {
        var f = L.reduce(function(a, b) {
                return a + b
            }, 0),
            s = w.reduce(function(a, b) {
                return a + b
            }, 0),
            d = 0;
        L.forEach(function(x, i) {
            d += Math.abs(x - w[i] / s * f)
        });
        for (var i = 0; i < L.length; i++)
            for (var j = 0; j < L.length; j++) w[i] > w[j] + .05 && L[i] < L[j] + 1 && (d += 12 + 3 * (L[j] + 1 - L[i]));
        return d
    }

    function* i(r, n) {
        if (1 !== n)
            for (var e = 1; e <= r - (n - 1); e++)
                for (var a of i(r - e, n - 1)) yield [e].concat(a);
        else yield [r]
    }
    var cl = function(x) {
            return String(x).replace(/[\u064B-\u0652\u0640]/g, "").replace(/^[«"“(]+|[»"”).،,:؛!؟?]+$/g, "")
        },
        // كلمات ما بيصير السطر يخلص فيها (حرف جر/عطف/أداة) — بتنقل لأول السطر اللي بعده
        o = /^(في|على|علي|من|الى|إلى|عن|حتى|مع|بين|عند|نحو|خلال|ضد|منذ|لدى|حول|عبر|تجاه|دون|و|ب|ل|ك|ف|لـ|بـ|كـ|أمام|تحت|فوق|ضمن|رغم|بعد|قبل|أن|إن|ان|أنه|انه|لأن|لان|لا|لم|لن|قد|ما|التي|الذي|الذين|اللذين|اللتين|هذا|هذه|ذلك|تلك|كل|بعض|أي|غير|سوى|أو|ثم|بل|لكن|كما|إذ|إذا|اذا|لو|عبد|أبو|ابو|بن|بنت|أم|آل|ذو|ذات|يا|سيد|باسم|الشيخ|الرئيس|رئيس|وزير|وزيرة)$/,
        o1 = /^(?:على|علي|إلى|الى|عن|حتى|مع|بين|عند|لدى|هذا|هذه|ذلك|تلك|التي|الذي|الذين|لكن|كما|بعض|غير|سوى|الله|بالله|والله)$/,
        ln = function(r) {
            return r.join(" ").replace(/ـ/g, "").length
        };
    // غرامة المعنى لما نكسر بين الكلمة a والكلمة b
    function brk(a, b) {
        var x = cl(a),
            y = cl(b),
            p = 0;
        o.test(x) && (p += 60);
        /[.،,:؛!؟?]["»”)]*$/.test(a) && (p -= 14); // بعد فاصلة/نقطة = أحسن مكان
        /^و[ء-ي]{2,}/.test(y) && (p -= 4); // قبل «و...» مكان طبيعي
        /^(ب|ل|ك|ف)?ال/.test(y) && /(ة|ات|ين|ون|اء)$/.test(x) && !/^(ال|وال|بال|لل)/.test(x) && (p += 14); // مضاف ومضاف إليه («وزارة | الخارجية»)
        /^(ال|وال|بال|لل)/.test(x) && /^(ال|وال)/.test(y) && !/^وال/.test(y) && (p += 6); // موصوف وصفة («الأمم | المتحدة»)
        /ة$/.test(x) && !/^(ال|وال|بال|لل)/.test(x) && !o.test(y) && !/^(ال|وال|بال|لل)/.test(y) && !/^و/.test(y) && (p += 18); // «مدينة | خان يونس»
        /^[0-9٠-٩]+$/.test(x) || /^[0-9٠-٩]+$/.test(y) ? p += 20 : 0; // رقم مع اللي بيعدّه
        return p
    }
    var S = {
        shapeLines: function(r, n) {
            var e = r.join(" "),
                f = e.length,
                h = r.length,
                u = Math.max(8, Math.floor(.88 * n.maxChars)),
                s = Math.max(1, Math.ceil(f / u));
            1 === s && h >= 4 && n.fields >= 2 && f > .55 * n.maxChars && (s = 2), n.minLines && h >= 2 && (s = Math.max(s, Math.min(n.minLines, h))), n.maxWords && (s = Math.max(s, Math.ceil(h / n.maxWords))), s = Math.min(s, n.fields, h);
            var l = Math.ceil(f / n.maxChars) > n.fields || n.maxWords && Math.ceil(h / n.maxWords) > n.fields;
            if (1 === s) return {
                lines: [e],
                over: f > n.maxChars
            };
            for (var m = null, d = 1 / 0, cw = null, x = s, g = Math.min(n.fields, h), p = x; p <= g; p++) {
                var PS = pats(p, n.shape);
                for (var W of i(h, p)) {
                    var C = 0,
                        b = 5 * (p - x),
                        L = [];
                    W.forEach(function(e, a) {
                        var t = ln(r.slice(C, C + e));
                        C += e, L.push(t), t > u && (b += 1e3 * (t - u)), 1 === e && t <= 3 && (b += 6), 1 === e && h > p + 1 && (b += 4), n.maxWords && e > n.maxWords && (b += 500 * (e - n.maxWords)), a + 1 < W.length && (b += brk(r[C - 1], r[C]))
                    });
                    // سطر قصير كتير جنب سطر طويل (كلمة يتيمة) بيخرب الشكل
                    var mn = Math.min.apply(null, L), mxl = Math.max.apply(null, L);
                    mn < .38 * mxl && (b += 300 * (.38 - mn / mxl)), mn <= 5 && h > p && (b += 20);
                    // السطر النص ما بيصير يكون الأقصر (طويل/قصير/طويل) بأي شكل
                    p >= 3 && L.slice(1, -1).some(function(x) {
                        return x < L[0] && x < L[L.length - 1]
                    }) && (b += 80);
                    var bw = null,
                        bd = 1 / 0;
                    PS.forEach(function(w) {
                        var q = dev(L, w);
                        q < bd && (bd = q, bw = w)
                    }), (b += bd) < d && (d = b, m = W, cw = bw)
                }
            }
            var A = [],
                E = 0;
            m.forEach(function(n) {
                A.push(r.slice(E, E + n).join(" ")), E += n
            });
            n.kashida && (A = S.kashidaLines(A, n.shape, n.maxChars, cw));
            return {
                lines: A,
                over: l || A.some(function(r) {
                    return r.length > n.maxChars + 3
                })
            }
        },
        // كشيدة على أسطر جاهزة: كل سطر بيتمدّ (من آخر كلمة) لحد ما الأسطر تطلع بالشكل — الأطول ما بيتغيّر
        kashidaLines: function(A, shape, maxC, w) {
            if (!A || A.length < 2) return A;
            var L = A.map(function(x) {
                return x.replace(/ـ/g, "").length
            });
            if (!w) {
                var bd = 1 / 0;
                pats(A.length, shape || "auto").forEach(function(c) {
                    var q = dev(L, c);
                    q < bd && (bd = q, w = c)
                })
            }
            // الوزن حسب ترتيب الأسطر الفعلي (الأطول ياخد أكبر وزن) — هيك الكشيدة ما بتقلب الشكل أبداً
            var ws = w.slice().sort(function(x, y) {
                    return y - x
                }),
                rk = L.map(function(x, i) {
                    return i
                }).sort(function(x, y) {
                    return L[y] - L[x] || w[y] - w[x]
                });
            w = [], rk.forEach(function(li, j) {
                w[li] = ws[j]
            });
            var k = 0,
                u = maxC || 25;
            L.forEach(function(x, i) {
                k = Math.max(k, x / w[i])
            });
            return A.map(function(r, i) {
                var add = Math.round(k * w[i]) - L[i];
                // معتدلة: إذا السطر بده كشيدة بياخد 2 أو 3 (مش وحدة بتضيع، ولا 4+ مبالغة)
                add > 0 && (add = Math.max(2, Math.min(add, 3)));
                add = Math.min(add, Math.max(2, Math.floor(.25 * L[i])), u + 2 - L[i]);
                return add > 1 ? a(r, add, 3) : r
            })
        },
        kashidize: a,
        // كم كلمة بالسطر بتقبل كشيدة
        room: function(r) { return String(r).split(" ").filter(wide).length },
        bestPos: e
    };
    r.SubShape = S, "undefined" != typeof module && module.exports && (module.exports = S)
}("undefined" != typeof window ? window : this);
