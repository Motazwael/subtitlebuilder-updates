! function(e) {
    "use strict";

    function t(e) {
        return String(e).normalize("NFKC").replace(/[ـً-ٰٟ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase()
    }
    // أطول تطابق بالترتيب بين النص والصوت (الكلمة الأطول وزنها أكبر، والكلمتين ورا بعض أحسن من متفرقتين)
    function lcsBest(e, r) {
        var A = e.map(function(x) { return t(x.t) }), B = r.map(function(x) { return t(x.t) }), n = A.length, k = B.length, W = k + 1;
        if (!n || !k || n * k > 3e7) return null;
        var D = new Int32Array((n + 1) * W), G = new Int32Array((n + 1) * W), i, j;
        for (i = n - 1; i >= 0; i--)
            for (j = k - 1; j >= 0; j--) {
                var p = i * W + j, d = p + W + 1, g = 0;
                A[i] && A[i] === B[j] && (g = 2 * Math.min(A[i].length, 6) + D[d] + (G[d] && G[d] === D[d] ? 3 : 0));
                G[p] = g, D[p] = Math.max(g, D[p + W], D[p + 1])
            }
        var m = [], c = 0;
        for (i = 0; i < n; i++) m.push(-1);
        for (i = 0, j = 0; i < n && j < k;) {
            var q = i * W + j;
            G[q] && G[q] === D[q] ? (m[i] = j, c++, i++, j++) : D[q] === D[q + W] ? i++ : j++
        }
        return { m: m, n: c }
    }
    var r = {
        norm: t,
        flatten: function(e) {
            var r = [];
            return (e.segments || []).forEach(function(e) {
                (e.words || []).forEach(function(e, wi) {
                    r.push({
                        t: String(null != e.word ? e.word : e.text || ""),
                        s: Number(e.start),
                        e: Number(e.end),
                        b: wi ? 0 : 1 // أول كلمة بمقطع (Whisper بيقسم عند نهاية الجملة)
                    })
                })
            }), !r.length && e.words && e.words.forEach(function(e) {
                r.push({
                    t: String(e.word || e.text || ""),
                    s: Number(e.start),
                    e: Number(e.end)
                })
            }), r.filter(function(e) {
                return isFinite(e.s) && isFinite(e.e) && t(e.t)
            })
        },
        mapWords: function(e, r) {
            var n, o, s = e.length,
                a = new Array(s),
                i = 0,
                f = 0;
            for (n = 0; n < s; n++) {
                var u = t(e[n].t);
                if (u)
                    for (o = i; o < Math.min(r.length, i + 4); o++)
                        if (t(r[o].t) === u) {
                            a[n] = {
                                s: r[o].s,
                                e: r[o].e
                            }, i = o + 1, f++;
                            break
                        }
            }
            // المطابقة خطوة خطوة بتضيع إذا المعلّق زاد أكتر من 3 كلمات: منقارنها بأفضل ترتيب للنص كله ومناخد الأحسن
            var LB = lcsBest(e, r), nw = 0;
            for (n = 0; n < s; n++) t(e[n].t) && nw++;
            if (LB && f < .92 * nw && LB.n >= f + 2) {
                a = new Array(s), f = LB.n;
                for (n = 0; n < s; n++) LB.m[n] >= 0 && (a[n] = { s: r[LB.m[n]].s, e: r[LB.m[n]].e })
            }
            var h = [];
            for (n = 0; n < s; n++) a[n] && h.push(n);
            if (!h.length) return {
                times: [],
                matched: 0,
                total: s
            };
            for (n = 0; n < s; n++)
                if (!a[n]) {
                    for (var l = n - 1; l >= 0 && !a[l];) l--;
                    for (var c = n + 1; c < s && !a[c];) c++;
                    if (l < 0) a[n] = {
                        s: a[c].s,
                        e: a[c].s
                    };
                    else if (c >= s) a[n] = {
                        s: a[l].e,
                        e: a[l].e
                    };
                    else {
                        var d, m = [];
                        for (d = l + 1; d < c; d++) m.push(d);
                        var g = 0;
                        m.forEach(function(t) {
                            g += Math.max(1, e[t].t.length)
                        });
                        var p = a[l].e,
                            w = Math.max(0, a[c].s - p),
                            v = 0;
                        m.forEach(function(t) {
                            var r = Math.max(1, e[t].t.length);
                            a[t] = {
                                s: p + w * v / g,
                                e: p + w * (v + r) / g
                            }, v += r
                        })
                    }
                } for (n = 1; n < s; n++) a[n].s < a[n - 1].s && (a[n].s = a[n - 1].s), a[n].e < a[n].s && (a[n].e = a[n].s);
            return {
                times: a,
                matched: f,
                total: s
            }
        }
    };
    e.SubAlign = r, "undefined" != typeof module && module.exports && (module.exports = r)
}("undefined" != typeof window ? window : this);