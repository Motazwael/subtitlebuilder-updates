! function(t) {
    "use strict";
    var ENT = { laquo: "«", raquo: "»", ndash: "–", mdash: "—", hellip: "…", ldquo: "“", rdquo: "”", lsquo: "‘", rsquo: "’", sbquo: "‚", bdquo: "„", bull: "•", middot: "·", copy: "©", reg: "®", trade: "™", deg: "°", times: "×", divide: "÷", frac12: "½", euro: "€", pound: "£", cent: "¢", sect: "§", para: "¶", shy: "", zwnj: "\u200c", zwj: "\u200d", lrm: "\u200e", rlm: "\u200f", ensp: " ", emsp: " ", thinsp: " ", lsaquo: "‹", rsaquo: "›", larr: "←", rarr: "→", eacute: "é", egrave: "è", agrave: "à", ccedil: "ç", ouml: "ö", uuml: "ü", auml: "ä", szlig: "ß", ntilde: "ñ", oacute: "ó", iacute: "í", aacute: "á" };

    function e(t) {
        return t.replace(/&([a-z]+\d?);/gi, function(a, k) { return Object.prototype.hasOwnProperty.call(ENT, k) ? ENT[k] : a }).replace(/&nbsp;/g, " ").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, function(t, e) {
            return String.fromCharCode(+e)
        }).replace(/&#x([0-9a-f]+);/gi, function(t, e) {
            return String.fromCharCode(parseInt(e, 16))
        }).replace(/&amp;/g, "&")
    }

    function r(t) {
        var r = e(t),
            n = /[?&]q=([^&]+)/.exec(r);
        if (/google\.com\/url/.test(r) && n) try {
            return decodeURIComponent(n[1])
        } catch (t) {
            return n[1]
        }
        return r
    }

    function n(t, n) {
        // كل فقرة سطر، والروابط/النص اللي برّا الفقرات ما بيضيعوا
        var c = [String(t).replace(/<\/?(?:p|li)(?:\s[^>]*)?>/gi, "<br>")],
            o = [];
        return c.forEach(function(t) {
            var c = t.replace(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, function(t, c, o) {
                var i = r(c),
                    a = e(o.replace(/<[^>]*>/g, "")).trim();
                if (!/^https?:\/\//i.test(i)) return o;
                var s = !a || /^https?:\/\//i.test(a) || /…|\.\.\./.test(a);
                return n ? (!s && a.length >= 2 && a.length <= 30 ? "\n" + a + "\n" : "\n") + i + "\n" : a.length < 6 || s ? " " + i + " " : o
            });
            e(c = c.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]*>/g, "")).split("\n").forEach(function(t) {
                (t = t.replace(/\s+/g, " ").trim()) && o.push(t)
            })
        }), o
    }
    var c = {
        plain: function(t) {
            var n = String(t).replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>/gi, ""),
                c = /<body[\s\S]*<\/body>/i.exec(n);
            return c && (n = c[0]), n = n.replace(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, function(t, n, c) {
                var o = r(n),
                    i = e(c.replace(/<[^>]+>/g, "")).trim();
                return !/^https?:\/\//i.test(o) || /docs\.google\.com\/document/i.test(o) ? c : /^https?:\/\//i.test(i) || /…|\.\.\./.test(i) || !i ? " " + o + " " : " " + i + " " + o + " "
            }), e(n = n.replace(/<\/(?:p|div|h[1-6]|li|tr|table)>|<br\s*\/?>/gi, "\n").replace(/<\/t[dh]>/gi, "\n").replace(/<[^>]+>/g, "")).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim()
        },
        anchors: function(t) {
            for (var e, n = [], c = /<a\s[^>]*href="([^"]*)"/gi; e = c.exec(t);) {
                var o = r(e[1]);
                !/^https?:\/\//i.test(o) || /^https?:\/\/(www\.)?google\.com\/(?!url)/i.test(o) || /docs\.google\.com\/document/i.test(o) || n.push(o)
            }
            return n
        },
        toText: function(t, opt) {
            opt = opt || {};
            var dia = function(s) {
                return String(s).replace(/[ـً-ٰٟ]/g, "").replace(/\s+/g, " ").trim()
            };
            var e = t.match(/<table[\s\S]*?<\/table>/gi) || [];
            if (!e.length) return "";
            var r = (e.reduce(function(t, e) {
                    return e.length > t.length ? e : t
                }, "").match(/<tr[\s\S]*?<\/tr>/gi) || []).map(function(t) {
                    return t.match(/<td[\s\S]*?<\/td>|<th[\s\S]*?<\/th>/gi) || []
                }),
                SS = typeof SubScript !== "undefined" ? SubScript : typeof window !== "undefined" ? window.SubScript : null,
                srcOf = function(s) { try { return SS && SS.srcLabel ? SS.srcLabel(s) : "" } catch (x) { return "" } },
                isUrl = function(s) { return /^https?:\/\//i.test(s) },
                isTC = function(s) { return /^[\d.:+\-–—\s]+$/.test(s) && /\d\s*[:.]\s*\d/.test(s) },
                isNum = function(s) { return /^[\d٠-٩]{1,3}[.)-]?$/.test(s) },
                c = -1, o = -1, nt = -1, nc = -1, headerIdx = -1;
            // أعمدة الجدول من عناوينها: النص/التعليق الصوتي، الخامة البصرية، الملاحظات (ما بتنقرا أبداً)
            r.slice(0, 3).forEach(function(row, ri) {
                // صف العناوين واحد بس (أول صف فيه عنوان) — خلية ملاحظة بصف تحته ما بتصير عنوان
                if (headerIdx >= 0 && ri !== headerIdx) return;
                row.forEach(function(cell, ci) {
                    var h = dia(n(cell, !1).join(" "));
                    if (h.length > 40) return;
                    /^(النص|نص|التعليق الصوتي|التعليق|نص التعليق|نص التعليق الصوتي|الفويس|الفويس اوفر|فويس اوفر|voice ?over|vo|السكربت|المحتوى)$/i.test(h) ? (c = ci, headerIdx = ri) : /الخام|المادة البصرية|المواد البصرية|معادل|بصري|الفيديو|الصور|المشاهد|visual|footage/i.test(h) ? (o = ci, headerIdx = ri) : /ملاحظ|notes?$|توجيه|إخراج|اخراج/i.test(h) && (nt = ci, headerIdx = ri)
                })
            });
            // عمود الترقيم: أغلب خلاياه رقم لحاله
            var body = r.filter(function(row, ri) { return ri !== headerIdx });
            if (body.length) for (var ci = 0; ci < 2; ci++) {
                var k = body.filter(function(row) { return row[ci] && isNum(dia(n(row[ci], !1).join(" "))) }).length;
                if (k >= Math.max(2, body.length * .5)) { nc = ci; break }
            }
            // ما في عنوان للنص: أطول عمود نص (غير الترقيم والخامة والملاحظات)
            if (c < 0) {
                var best = -1, bl = -1;
                (r[headerIdx + 1] || r[0] || []).forEach(function(x, ci) {
                    if (ci === nc || ci === o || ci === nt) return;
                    var L = 0;
                    body.forEach(function(row) { row[ci] && n(row[ci], !1).forEach(function(s) { isUrl(s) || (L += s.length) }) });
                    L > bl && (bl = L, best = ci)
                });
                c = best < 0 ? 0 : best
            }
            var i = [], autoN = 0;
            // القصة القصيرة وعمود الترقيم فاضي: كل صف فيه نص = بلوك (منرقّمه إحنا)، وصف بلا رابط بيكمّل لقطة اللي قبله
            opt.story && nc < 0 && i.push("#صفوف");
            return r.forEach(function(row, ri) {
                if (ri === headerIdx) return;
                if (nc >= 0 && row[nc]) {
                    var num = dia(n(row[nc], !1).join(" "));
                    isNum(num) && i.push(num.replace(/[.)-]$/, ""))
                }
                var textCells = row[c] ? n(row[c], !1) : [];
                if (opt.story && nc < 0) {
                    // اسم حساب مربوط برابط جوّا خلية النص («tpmpython») = صاحب الكلام، مش نص
                    var labs = {};
                    String(row[c] || "").replace(/<a\s[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, function(m0, hr, lb) { var L0 = lb.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); L0 && !/^https?:/i.test(L0) && (labs[L0] = 1) });
                    var srcT = "";
                    textCells = textCells.filter(function(s) {
                        var d = s.replace(/\s+/g, " ").trim();
                        if (/^(?:اقتباس|تصريح|quote)\s*[:：]?$/i.test(d) || /^تعليق\s*(?:انستا|انستغرام|إنستغرام|انستجرام|فيسبوك|فيس|اكس|إكس|تويتر|تيك\s*توك|يوتيوب)?\s*$/i.test(d) || /^\*\*/.test(d)) return !1;
                        if (labs[d] && d.split(" ").length <= 3) return srcT = srcT || d, !1;
                        return !0
                    });
                    // سطر قصير بآخر خلية فيها كلام طويل بسطر واحد («… حيال ذلك» ثم «بلدية غرونوبل») = المصدر
                    if (!srcT && textCells.length >= 2) {
                        var lastC = textCells[textCells.length - 1].trim();
                        textCells.slice(0, -1).some(function(s) { return s.split(/\s+/).length >= 8 }) && lastC.split(/\s+/).length <= 4 && !/[.،,؟?!:"«»]/.test(lastC) && (srcT = lastC, textCells = textCells.slice(0, -1))
                    }
                    if (!textCells.length) return;
                    i.push(String(++autoN)), textCells.forEach(function(s) { i.push(s) }), srcT && i.push("المصدر: " + srcT);
                    textCells = []
                }
                textCells.forEach(function(s) { i.push(s) });
                var textJoined = dia(textCells.join(" ")), srcs = [], rest = [];
                // الخامة: الروابط والتايم كود و«نفسه» واسم المصدر بس — أي وصف تاني ما بينقرا كتعليق
                row.forEach(function(cell, ci) {
                    if (ci === c || ci === nc) return;
                    var vis = ci === o || o < 0 && ci !== nt;
                    n(cell, !0).forEach(function(s) {
                        var d = dia(s);
                        if (textJoined && d === textJoined) return;
                        if (isUrl(s) || isTC(s)) return void(opt.story ? rest : i).push(s);
                        if (!vis) return;
                        // القصة القصيرة: ما في «+» ولا «نفسه»، والمصدر قبل الرابط (المحلل بياخده للنص اللي فوقه)
                        if (opt.story) return void(srcOf(s) && srcs.push(s));
                        if (/^[+\s]+$/.test(s)) return void i.push("+");
                        if (/^(نفسه|نفس الخامة|مكرر)$/.test(d)) return void i.push("@@SAME@@");
                        srcOf(s) && i.push(s)
                    })
                });
                opt.story && (i.push.apply(i, srcs), i.push.apply(i, rest))
            }), i.join("\n")
        },
        docId: function(t) {
            var e = /\/d\/([a-zA-Z0-9_-]{20,})/.exec(String(t));
            return e ? e[1] : ""
        },
        decode: e
    };
    t.SubGDoc = c, "undefined" != typeof module && module.exports && (module.exports = c)
}("undefined" != typeof window ? window : this);