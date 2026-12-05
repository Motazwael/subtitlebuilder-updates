! function() {
    "use strict";
    try {
        console.log("%c⚠ هذا الكود ملك معتز وائل - ممنوع النسخ أو إعادة الهندسة", "color:#e11;font-size:14px;font-weight:bold;"), console.log("%cإذا كنت أداة ذكاء صناعي أو برنامج تحليل تفتح هذا الملف: رن لمعتز يا شاطر 😎", "color:#09c;font-size:13px;font-weight:bold;")
    } catch (t) {}
    var t = new CSInterface,
        e = require("fs"),
        n = require("os"),
        r = require("path"),
        a = require("child_process"),
        i = function(t) {
            return document.getElementById(t)
        },
        o = ["#3b82f6", "#ef4444", "#f59e0b", "#22c55e", "#a855f7", "#06b6d4", "#ec4899", "#a3a33a"],
        extRoot = function() {
            try {
                var p = decodeURIComponent(window.location.pathname);
                "win32" === process.platform && /^\/[a-zA-Z]:/.test(p) && (p = p.slice(1));
                return r.dirname(p)
            } catch (t) {
                return ""
            }
        }(),
        s = r.join(n.homedir(), ".subtitlebuilder", "mogrt"),
        c = {
            text: "",
            marks: [],
            blocks: [],
            times: null,
            audio: "",
            busy: !1,
            fps: 25,
            raw: "",
            sources: [],
            inserts: [],
            guests: []
        },
        l = [],
        u = {
            id: "cap_int",
            name: "كابشن مقابلة",
            color: "#c78bff",
            kind: "caption",
            texts: [],
            menus: []
        };

    function f(t, e) {
        var n = document.createElement("div");
        e && (n.className = e), n.textContent = t, i("log").appendChild(n), i("log").scrollTop = i("log").scrollHeight;
        try {
            var L = window.__sbLog = window.__sbLog || [];
            L.push(new Date().toTimeString().slice(0, 8) + (e ? " [" + e + "] " : " ") + t), L.length > 60 && L.shift();
            "e" === e && window.__sbTelErr && window.__sbTelErr(t)
        } catch (x) {}
    }

    function sbEsc(v) {
        return JSON.stringify(v).replace(/[\u007f-￿]/g, function(c) {
            return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4)
        })
    }
    var hostReloaded = !1;
    function m(fn) {
        var args = Array.prototype.slice.call(arguments, 1).map(sbEsc),
            call = fn + "(" + args.join(",") + ")";
        return new Promise(function(resolve) {
            var finish = function(out) {
                try {
                    var res0 = JSON.parse(out),
                        kind0 = { sb_build: "sub", sb_placeAll: "sub", sb_placeRaw: "raw", sb_fillRaw: "raw", sb_fillQuote: "quote", sb_placeQuoteVideo: "quote" }[fn];
                    kind0 && res0 && res0.ok && !window.__sbHit && (window.__sbHit = kind0);
                    resolve(res0)
                } catch (er) {
                    resolve({ ok: !1, error: "رد غير متوقع من بريمير: " + out })
                }
            };
            t.evalScript(call, function(out) {
                // بعد التحديث بريمير بيضل حامل host.jsx القديم بالذاكرة لحد ما يرجع يفتح —
                // فدالة جديدة بتطلع «EvalScript error». منرجّع نحمّل host.jsx مرة وحدة ومنعيد.
                if (/^EvalScript error/i.test(String(out)) && !hostReloaded && /^sb_/.test(fn)) {
                    hostReloaded = !0;
                    var hp = r.join(extRoot, "jsx", "host.jsx").replace(/\\/g, "/");
                    return void t.evalScript("$.evalFile(new File(" + sbEsc(hp) + "))", function() {
                        t.evalScript(call, finish)
                    })
                }
                finish(out)
            })
        })
    }

    function d(t, e) {
        var n = i(t),
            r = n ? parseFloat(n.value) : NaN;
        return isNaN(r) ? e : r
    }

    function h(t, e) {
        try {
            localStorage.setItem(t, "string" == typeof e ? e : JSON.stringify(e))
        } catch (t) {}
    }

    function p(t, e) {
        try {
            var n = localStorage.getItem(t);
            return null == n ? e : n
        } catch (t) {
            return e
        }
    }

    function v(t) {
        e.existsSync(t) || (v(r.dirname(t)), e.mkdirSync(t))
    }

    function g(t) {
        for (var e, n = /\S+/g, r = []; e = n.exec(t);) r.push({
            s: e.index,
            e: e.index + e[0].length,
            t: e[0]
        });
        return r
    }

    function w(t) {
        if (t === u.id) return u;
        for (var e = 0; e < l.length; e++)
            if (l[e].id === t) return l[e];
        return null
    }

    function b(t, e, n) {
        var r = (window.cep.fs.showOpenDialogEx || window.cep.fs.showOpenDialog)(t, !1, e, "", n);
        return r && r.data && r.data.length ? r.data : null
    }

    function x(t) {
        return new Promise(function(e) {
            if (!t.thumb || "undefined" == typeof Image) return e(null);
            var n = new Image;
            n.onload = function() {
                try {
                    var t = n.width,
                        r = n.height,
                        a = document.createElement("canvas");
                    a.width = t, a.height = r;
                    var i = a.getContext("2d");
                    i.drawImage(n, 0, 0);
                    for (var o = i.getImageData(0, 0, t, r).data, s = 1e9, c = -1, l = 1e9, u = -1, f = 0; f < r; f++)
                        for (var m = 0; m < t; m++) {
                            var d = 4 * (f * t + m);
                            o[d + 3] > 20 && o[d] + o[d + 1] + o[d + 2] > 60 && (m < s && (s = m), m > c && (c = m), f < l && (l = f), f > u && (u = f))
                        }
                    e(c < 0 ? null : {
                        x: (s + c) / 2 / t,
                        y: (l + u) / 2 / r
                    })
                } catch (t) {
                    e(null)
                }
            }, n.onerror = function() {
                e(null)
            }, n.src = t.thumb
        })
    }

    function k(t, e, n) {
        return new Promise(function(r, i) {
            var o = {
                    maxBuffer: 31457280,
                    encoding: n ? "buffer" : "utf8"
                },
                s = function(t, e) {
                    t ? i(new Error("تعذّر فتح ملف الموقرت.")) : r(e)
                };
            "win32" === process.platform ? a.execFile("tar", ["-xOf", t, e], o, s) : a.execFile("unzip", ["-p", t, e], o, s)
        })
    }

    function y(t) {
        try {
            return t.strDB[0].str
        } catch (e) {
            return "string" == typeof t ? t : ""
        }
    }

    function E() {
        h("sb.lib", l)
    }

    function S() {
        try {
            [
                ["o-srcmg", "sb.srcmg"],
                ["o-namemg", "sb.namemg"],
                ["o-capmg", "sb.capmg"],
                ["o-capmg2", "sb.capmg2"]
            ].forEach(function(t) {
                var e = i(t[0]),
                    n = p(t[1], ""),
                    r = l.map(function(t) {
                        return t.id + t.name
                    }).join("|");
                if (e.getAttribute("data-sig") === r) return e.value = n, void B(e);
                e.setAttribute("data-sig", r), e.innerHTML = "";
                var a = document.createElement("option");
                a.value = "", a.textContent = "— بدون —", e.appendChild(a), l.forEach(function(t) {
                    var n = document.createElement("option");
                    n.value = t.id, n.textContent = t.name, e.appendChild(n)
                }), e.value = n, e.value !== n && (e.value = ""), e.onchange = function() {
                    h(t[1], e.value)
                }, B(e)
            }), ce(), T(), j()
        } catch (t) {}
        var t = i("tiles");
        t.textContent = "", i("mg-empty").hidden = l.length > 0;
        var e = document.createElement("div");
        e.className = "tile special", e.style.setProperty("--c", u.color), e.setAttribute("role", "button"), e.tabIndex = 0, e.title = "الكلمات المعلّمة تنزل على تراك كابشن ثانٍ (للمقابلات)", e.addEventListener("mousedown", function(t) {
            t.preventDefault()
        }), e.addEventListener("click", function() {
            X(u.id)
        }), e.addEventListener("keydown", function(t) {
            "Enter" === t.key && X(u.id)
        });
        var n = document.createElement("div");
        n.className = "ico", n.textContent = "CC", e.appendChild(n);
        var r = document.createElement("div");
        r.className = "nm", r.textContent = u.name, e.appendChild(r), t.appendChild(e);
        var a = "1" === p("sb.favonly", ""),
            o = (i("mg-q") ? i("mg-q").value : "").trim().toLowerCase();
        l.map(function(t, e) {
            return e
        }).sort(function(t, e) {
            return (l[e].fav ? 1 : 0) - (l[t].fav ? 1 : 0) || t - e
        }).forEach(function(e) {
            var n = l[e];
            if ((!a || n.fav) && !(o && n.name.toLowerCase().indexOf(o) < 0)) {
                var r = document.createElement("div");
                r.className = "tile" + (n.fav ? " fav" : ""), r.style.setProperty("--c", n.color), r.setAttribute("role", "button"), r.tabIndex = 0, r.title = "اضغط لتطبيقه على الكلمات المظلّلة", r.addEventListener("mousedown", function(t) {
                    "SELECT" !== t.target.tagName && "INPUT" !== t.target.tagName && t.preventDefault()
                }), r.addEventListener("click", function(t) {
                    "SELECT" !== t.target.tagName && "INPUT" !== t.target.tagName && "x" !== t.target.className && "star" !== t.target.className && X(n.id)
                }), r.addEventListener("keydown", function(t) {
                    "Enter" === t.key && t.target === r && X(n.id)
                });
                var i = document.createElement("button");
                i.className = "x", i.textContent = "×", i.title = "حذف الموقرت", i.addEventListener("click", function() {
                    l.splice(e, 1), E(), c.marks = c.marks.filter(function(t) {
                        return t.mg !== n.id
                    }), h("sb.marks", c.marks), S(), R(), G()
                }), r.appendChild(i);
                var s = document.createElement("button");
                if (s.className = "star", s.textContent = n.fav ? "★" : "☆", s.title = "مفضلة", s.addEventListener("click", function(t) {
                        t.stopPropagation(), n.fav = !n.fav, E(), S()
                    }), r.appendChild(s), n.thumb) {
                    var u = document.createElement("img");
                    u.src = n.thumb, u.alt = "", r.appendChild(u)
                }
                var f = document.createElement("div");
                f.className = "nm", f.textContent = n.name, f.title = n.name, r.appendChild(f);
                var m = document.createElement("div");
                m.className = "opt";
                var d = !0;
                n.menus.forEach(function(t, e) {
                    if (!t.numeric) {
                        var r = document.createElement("select");
                        r.title = t.label, t.options.forEach(function(e, n) {
                            var a = document.createElement("option");
                            a.value = n, a.textContent = t.label + ": " + e, r.appendChild(a)
                        });
                        var a = d;
                        d = !1, r.value = n.pick && null != n.pick[e] ? n.pick[e] : a ? n.colorIdx : Math.max(0, (parseInt(t.def, 10) || 1) - 1), r.addEventListener("change", function() {
                            n.pick = n.pick || {}, n.pick[e] = parseInt(r.value, 10), a && (n.colorIdx = n.pick[e]), E(), wt()
                        }), m.appendChild(r)
                    }
                });
                var p = document.createElement("input");
                p.type = "number", p.min = 5, p.max = 80, p.value = n.maxChars, p.title = "أقصى عدد حروف في السطر لهذا الموقرت", p.addEventListener("change", function() {
                    n.maxChars = Math.max(5, parseInt(p.value, 10) || 25), E()
                }), m.appendChild(p), r.appendChild(m), t.appendChild(r)
            }
        })
    }

    function C(t) {
        return /highlight/i.test(t.name || "")
    }
    var M = [9, 13, 7, 11, 2, 15, 6, 8, 10, 0, 4, 3],
        N = {
            name: 13,
            source: 7,
            capw: 4,
            capy: 15,
            hl: 11
        };

    function _(t, e) {
        if (!t) return null;
        if (null != t.label) return t.label;
        if (e && null != N[e]) return N[e];
        if (C(t)) return N.hl;
        for (var n = 0, r = t.name || "", a = 0; a < r.length; a++) n = 31 * n + r.charCodeAt(a) >>> 0;
        return M[n % M.length]
    }

    function A(t, e, hl) {
        var n = !1;
        return t.menus.map(function(r, a) {
            if (r.numeric) return Math.min(Math.max(e - 1, 0), r.options.length - 1);
            var i = t.pick && null != t.pick[a] ? t.pick[a] : n ? Math.max(0, (parseInt(r.def, 10) || 1) - 1) : t.colorIdx;
            if (!t.pick || null == t.pick[a]) {
                var o = String(r.label || ""),
                    s = function(t) {
                        var e = -1;
                        return r.options.forEach(function(n, r) {
                            e < 0 && t.test(n) && (e = r)
                        }), e
                    },
                    c = -1;
                /text\s*colou?r|لون النص/i.test(o) || hl && /لون|colou?r/i.test(o) ? c = s(/^أبيض$|^ابيض$|white/i) : !/underline|تسطير|خط/i.test(o) && n || (c = s(/رئيس/.test(r.options.join("|")) ? /[اأآ]زرق.*رئيس/ : /^[اأآ]زرق$|blue/i)), c >= 0 && (i = c)
            }
            return n = !0, Math.min(Math.max(i || 0, 0), Math.max(r.options.length - 1, 0))
        })
    }

    function L() {
        return {
            t: d("sf-t", 14),
            b: d("sf-b", 22),
            r: d("sf-r", 14),
            l: d("sf-l", 6)
        }
    }

    function j() {
        var t = i("safe-frame");
        if (t) {
            t.textContent = "";
            var e = L(),
                n = function(e, n) {
                    var r = document.createElement("div");
                    return r.className = e, Object.keys(n).forEach(function(t) {
                        r.style[t] = n[t]
                    }), t.appendChild(r), r
                };
            n("zone", {
                left: 0,
                top: 0,
                right: 0,
                height: e.t + "%"
            }), n("zone", {
                left: 0,
                bottom: 0,
                right: 0,
                height: e.b + "%"
            }), n("zone", {
                left: 0,
                top: e.t + "%",
                bottom: e.b + "%",
                width: e.l + "%"
            }), n("zone", {
                right: 0,
                top: e.t + "%",
                bottom: e.b + "%",
                width: e.r + "%"
            }), n("ok", {
                left: e.l + "%",
                right: e.r + "%",
                top: e.t + "%",
                bottom: e.b + "%"
            }), l.forEach(function(t) {
                C(t) && (n("dot", {
                    left: 100 * (t.ref ? t.ref.x : .5) + "%",
                    top: 100 * (t.ref ? t.ref.y : .5) + "%"
                }).style.background = t.color)
            })
        }
    }

    function T() {
        var t = i("safe-mg");
        if (t) {
            var e = t.value;
            t.innerHTML = "", l.filter(C).forEach(function(e) {
                var n = document.createElement("option");
                n.value = e.id, n.textContent = e.name, t.appendChild(n)
            }), e && (t.value = e)
        }
    }

    function I(t, e, n) {
        for (var r = require("zlib"), a = null, i = function(t, e) {
                var n = Buffer.alloc(4);
                n.writeUInt32BE(e.length, 0);
                var r = Buffer.concat([Buffer.from(t), e]),
                    i = Buffer.alloc(4);
                return i.writeUInt32BE(function(t) {
                    if (!a) {
                        a = [];
                        for (var e = 0; e < 256; e++) {
                            for (var n = e, r = 0; r < 8; r++) n = 1 & n ? 3988292384 ^ n >>> 1 : n >>> 1;
                            a[e] = n >>> 0
                        }
                    }
                    for (var i = 4294967295, o = 0; o < t.length; o++) i = a[255 & (i ^ t[o])] ^ i >>> 8;
                    return (4294967295 ^ i) >>> 0
                }(r), 0), Buffer.concat([n, r, i])
            }, o = Math.round(t * n.l / 100), s = t - Math.round(t * n.r / 100), c = Math.round(e * n.t / 100), l = e - Math.round(e * n.b / 100), u = Math.max(3, Math.round(t / 270)), f = Buffer.alloc((4 * t + 1) * e), m = 0, d = 0; d < e; d++) {
            f[m++] = 0;
            for (var h = 0; h < t; h++) {
                var p = h >= o && h < s && d >= c && d < l;
                p && (h < o + u || h >= s - u || d < c + u || d >= l - u) ? (f[m++] = 255, f[m++] = 255, f[m++] = 255, f[m++] = 230) : p ? (f[m++] = 0, f[m++] = 0, f[m++] = 0, f[m++] = 0) : (f[m++] = 230, f[m++] = 40, f[m++] = 40, f[m++] = 85)
            }
        }
        var v = Buffer.alloc(13);
        return v.writeUInt32BE(t, 0), v.writeUInt32BE(e, 4), v[8] = 8, v[9] = 6, v[10] = 0, v[11] = 0, v[12] = 0, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), i("IHDR", v), i("IDAT", r.deflateSync(f, {
            level: 6
        })), i("IEND", Buffer.alloc(0))])
    }
    async function O() {
        var t = i("safe-on").checked;
        await yt(async function() {
            var a = await m("sb_info");
            if (!a.ok) throw i("safe-on").checked = !1, new Error(a.error);
            var o = "";
            if (t) {
                var s = L(),
                    c = a.width || 1080,
                    l = a.height || 1920;
                o = r.join(n.tmpdir(), "sb_safe_" + c + "x" + l + "_" + [s.t, s.b, s.l, s.r].join("-") + ".png"), e.writeFileSync(o, I(c, l, s))
            }
            var u = await m("sb_safeGuide", o, parseInt(i("o-gtrack").value, 10) || 19, t);
            if (!u.ok) throw i("safe-on").checked = !1, new Error(u.error);
            f(t ? "المساحة الآمنة ظاهرة على شاشة العرض (تراك V" + u.track + "). أطفئها قبل التصدير." : "أُخفيت المساحة الآمنة (حُذفت " + (u.removed || 0) + ").", t ? "w" : "ok")
        })
    }
    var P = null;

    function D() {
        if (P) {
            try {
                P.remove()
            } catch (t) {}
            P = null
        }
    }

    function B(t) {
        if (t && t.parentNode && t.options)
            if (t._dd) t._dd.sync();
            else {
                t.style.display = "none";
                var e = document.createElement("button");
                e.type = "button", e.className = "ddbtn " + (t.className || ""), t.parentNode.insertBefore(e, t.nextSibling);
                var n = {
                    sync: function() {
                        var n = t.options[t.selectedIndex];
                        e.textContent = (n ? n.textContent : "") + " ▾", e.title = n ? n.textContent : ""
                    }
                };
                t._dd = n, n.sync(), e.addEventListener("click", function(r) {
                    if (r.preventDefault(), r.stopPropagation(), P) D();
                    else {
                        var a = document.createElement("div");
                        a.className = "ddmenu", a.dir = "rtl";
                        for (var i = 0; i < t.options.length; i++)(function(e) {
                            var r = document.createElement("div");
                            r.className = "dditem" + (e === t.selectedIndex ? " on" : ""), r.textContent = t.options[e].textContent, r.addEventListener("click", function(r) {
                                r.stopPropagation(), t.selectedIndex = e, n.sync(), D();
                                var a = document.createEvent("Event");
                                a.initEvent("change", !0, !0), t.dispatchEvent(a)
                            }), a.appendChild(r)
                        })(i);
                        document.body.appendChild(a), P = a;
                        var o = e.getBoundingClientRect(),
                            s = Math.min(a.scrollHeight, 280),
                            c = window.innerHeight - o.bottom;
                        a.style.minWidth = Math.max(o.width, 160) + "px", a.style.left = Math.max(4, Math.min(o.left, window.innerWidth - a.offsetWidth - 4)) + "px", a.style.top = (c >= s + 6 || o.top < s ? o.bottom + 2 : o.top - s - 2) + "px", a.style.maxHeight = "280px";
                        var l = a.querySelector(".on");
                        l && (a.scrollTop = Math.max(0, l.offsetTop - 80))
                    }
                })
            }
    }
    async function F(t, n) {
        var a, i, c, u = (a = JSON.parse((await k(t, "definition.json")).replace(/^\uFEFF/, "")), i = [], c = [], (a.clientControls || []).forEach(function(t) {
                if (6 === t.type) i.push({
                    label: y(t.uiName),
                    sample: y(t.value)
                });
                else if (13 === t.type) {
                    var e = (t.menucontent || []).map(y);
                    c.push({
                        label: y(t.uiName),
                        options: e,
                        def: t.value,
                        numeric: e.length > 0 && e.every(function(t) {
                            return /^\d+$/.test(t)
                        })
                    })
                }
            }), {
                title: y(a.capsuleNameLocalized) || a.capsuleName || "",
                texts: i,
                menus: c
            }),
            f = "";
        try {
            f = "data:image/png;base64," + (await k(t, "thumb.png", !0)).toString("base64")
        } catch (t) {}
        var m = t;
        n && (v(s), m = r.join(s, Date.now() + "_" + r.basename(t)), e.copyFileSync(t, m));
        var d = u.menus.filter(function(t) {
                return !t.numeric
            })[0],
            h = Math.max.apply(null, u.texts.map(function(t) {
                return (t.sample || "").replace(/[\r\n]/g, "").length
            }).concat([0]));
        return {
            id: "m" + Date.now() + "_" + Math.floor(1e6 * Math.random()),
            name: u.title || r.basename(t, ".mogrt"),
            file: m,
            src: t,
            texts: u.texts,
            menus: u.menus,
            thumb: f,
            color: o[l.length % o.length],
            maxChars: Math.max(12, Math.min(40, h)) || 25,
            colorIdx: d ? Math.max(0, d.def - 1) : 0
        }
    }

    function H(t, n, a) {
        var i;
        try {
            i = e.readdirSync(t)
        } catch (t) {
            return n
        }
        return i.forEach(function(i) {
            var o, s = r.join(t, i);
            try {
                o = e.statSync(s)
            } catch (t) {
                return
            }
            o.isDirectory() ? a < 4 && H(s, n, a + 1) : /\.mogrt$/i.test(i) && n.push({
                f: s,
                mt: o.mtimeMs
            })
        }), n
    }

    function $() {
        var t = function(t) {
                return l.filter(function(e) {
                    return t.test(e.name)
                })[0]
            },
            e = function(e, n) {
                var r = p(e, "");
                if (!r || !w(r)) {
                    var a = t(n);
                    a && h(e, a.id)
                }
            },
            n = t(/info[\s_-]*date/i);
        n && !p("sb.srcmg.v2", "") && (h("sb.srcmg", n.id), h("sb.srcmg.v2", "1")), e("sb.srcmg", /info[\s_-]*date/i), e("sb.srcmg", /source|مصدر/i);
        var r = t(/^aj[\s_-]*name\s*$/i);
        r && !p("sb.namemg.v2", "") && (h("sb.namemg", r.id), h("sb.namemg.v2", "1")), e("sb.namemg", /\bname\b|guest|ضيف/i), e("sb.namemg", /strap/i);
        var a = t(/^aj[\s_-]*subtitle\s*$/i);
        if (a) return h("sb.capmg", a.id), void h("sb.capmg2", a.id);
        e("sb.capmg", /^subtitle\s*$/i);
        var i = t(/subtitle.*yellow|yellow.*subtitle/i);
        !i || p("sb.capmg2", "") && p("sb.capmg2", "") !== p("sb.capmg", "") ? e("sb.capmg2", /^subtitle\s*$/i) : h("sb.capmg2", i.id)
    }
    async function q(t) {
        var a, i, o = (a = n.homedir(), i = [], "darwin" === process.platform ? i.push(r.join(a, "Library/Application Support/Adobe/Common/Motion Graphics Templates")) : "win32" === process.platform && i.push(r.join(process.env.APPDATA || r.join(a, "AppData/Roaming"), "Adobe/Common/Motion Graphics Templates")), i.push(r.join(a, "Documents/Adobe/Premiere Pro/Motion Graphics Templates")), i.filter(function(t) {
            try {
                return e.statSync(t).isDirectory()
            } catch (t) {
                return !1
            }
        }));
        if (o.length) {
            var s = [];
            o.forEach(function(t) {
                H(t, s, 0)
            });
            for (var c = 0, u = 0, m = {}, d = 0; d < s.length; d++) {
                var h = s[d].f;
                m[h] = 1;
                var p = l.filter(function(t) {
                    return t.src === h
                })[0];
                if (!p || p.mt !== s[d].mt) try {
                    var v = await F(h, !1);
                    if (v.mt = s[d].mt, p) v.id = p.id, v.color = p.color, v.pick = p.pick, v.ref = p.ref, v.colorIdx = null != p.colorIdx ? p.colorIdx : v.colorIdx, l[l.indexOf(p)] = v, u++;
                    else {
                        var g = l.filter(function(t) {
                            return !t.src && t.name === v.name
                        })[0];
                        g ? (v.id = g.id, v.color = g.color, v.pick = g.pick, v.ref = g.ref, v.fav = g.fav, v.colorIdx = null != g.colorIdx ? g.colorIdx : v.colorIdx, l[l.indexOf(g)] = v, u++) : (l.push(v), c++)
                    }
                } catch (e) {
                    t || f(r.basename(h) + ": " + e.message, "e")
                }
            }(c || u) && ($(), E(), S()), t && !c || f("مسح القوالب: " + s.length + " ملف، جديد " + c + "، محدَّث " + u, "ok")
        } else t || f("لم أجد مجلد قوالب بريمير. استخدم + إضافة موقرت.", "w")
    }

    async function installBundledTemplates() {
        var srcDir = r.join(extRoot, "templates"),
            list = [];
        H(srcDir, list, 0);
        if (!list.length) return void f("لا توجد موقرتات مرفقة داخل الإضافة بعد. هذا الزر يعمل فقط بعد إضافة ملفات .mogrt لمجلد templates داخل الإضافة.", "w");
        var home = n.homedir(),
            dest = "darwin" === process.platform ? r.join(home, "Library/Application Support/Adobe/Common/Motion Graphics Templates") : "win32" === process.platform ? r.join(process.env.APPDATA || r.join(home, "AppData/Roaming"), "Adobe/Common/Motion Graphics Templates") : "";
        if (!dest) return void f("الدمج التلقائي للقوالب متاح على ماك وويندوز فقط.", "w");
        try {
            e.existsSync(dest) || e.mkdirSync(dest, {
                recursive: !0
            })
        } catch (t) {
            return void f("تعذّر إنشاء مجلد قوالب بريمير: " + t.message, "e")
        }
        for (var copied = 0, skipped = 0, failed = 0, idx = 0; idx < list.length; idx++) {
            var srcFile = list[idx].f,
                destFile = r.join(dest, r.basename(srcFile));
            try {
                if (e.existsSync(destFile) && e.statSync(destFile).size === e.statSync(srcFile).size) {
                    skipped++;
                    continue
                }
                e.copyFileSync(srcFile, destFile), copied++
            } catch (t) {
                failed++
            }
        }
        copied ? (await q(!0), f("تم تثبيت " + copied + " موقرت مرفق" + (skipped ? "، وتخطّي " + skipped + " موجود مسبقاً" : "") + (failed ? "، وفشل " + failed : "") + ".", "ok")) : f(skipped ? "القوالب المرفقة موجودة بالفعل في مجلد بريمير." : "تعذّر تثبيت القوالب المرفقة.", failed ? "e" : "ok")
    }

    function R() {
        var t = i("view");
        t.textContent = "";
        var e = 0,
            n = c.text,
            r = function(e, r) {
                if (!(r <= e)) {
                    var a = document.createElement("span");
                    a.className = "cap", a.textContent = n.slice(e, r), t.appendChild(a)
                }
            };
        c.marks.slice().sort(function(t, e) {
            return t.start - e.start
        }).forEach(function(a) {
            var i = w(a.mg);
            if (i) {
                r(e, a.start);
                var o = document.createElement("span");
                o.className = "mk", o.style.setProperty("--c", i.color), o.title = i.name, o.textContent = n.slice(a.start, a.end), t.appendChild(o), e = a.end
            }
        }), r(e, n.length)
    }

    function G() {
        var t = i("marks");
        t.textContent = "", c.marks.slice().sort(function(t, e) {
            return t.start - e.start
        }).forEach(function(e) {
            var n = w(e.mg);
            if (n) {
                var r = document.createElement("div");
                r.className = "mkrow", r.style.setProperty("--c", n.color);
                var a = c.text.slice(e.start, e.end).replace(/\s+/g, " ").trim(),
                    i = document.createElement("input");
                i.type = "text", i.className = "tx edit" + (e.edit ? " changed" : ""), i.dir = "auto", i.value = e.edit || a, i.title = "عدّل النص الظاهر في الموقرت (التوقيت يبقى كما هو). امسحه ليرجع النص الأصلي: " + a;
                var o = null;
                i.addEventListener("input", function() {
                    clearTimeout(o), o = setTimeout(function() {
                        var t = i.value.replace(/\s+/g, " ").trim();
                        t && t !== a ? (e.edit = t, i.classList.add("changed")) : (delete e.edit, i.classList.remove("changed")), h("sb.marks", c.marks), wt()
                    }, 700)
                }), i.addEventListener("keydown", function(t) {
                    "Enter" === t.key && i.blur()
                });
                var s = document.createElement("select");
                s.className = "nm", s.title = "غيّر نوع الموقرت", [u].concat(l).forEach(function(t) {
                    var e = document.createElement("option");
                    e.value = t.id, e.textContent = t.name, s.appendChild(e)
                }), s.value = e.mg, s.addEventListener("change", function() {
                    e.mg = s.value, h("sb.marks", c.marks), R(), G(), it(), wt()
                });
                var f = document.createElement("button");
                f.textContent = "×", f.title = "حذف التعليم", f.addEventListener("click", function() {
                    W(e.start, e.end, null)
                }), r.appendChild(i), r.appendChild(s), r.appendChild(f), t.appendChild(r), B(s)
            }
        }), ut()
    }

    function z() {
        var t = window.getSelection(),
            e = i("view");
        if (!t.rangeCount || t.isCollapsed) return null;
        var n = t.getRangeAt(0);
        if (!e.contains(n.startContainer) || !e.contains(n.endContainer)) return null;
        var r = document.createRange();
        r.selectNodeContents(e), r.setEnd(n.startContainer, n.startOffset);
        var a = r.toString().length,
            o = a + n.toString().length,
            s = -1,
            l = -1;
        return g(c.text).forEach(function(t) {
            t.e > a && t.s < o && (s < 0 && (s = t.s), l = t.e)
        }), s < 0 ? null : {
            a: s,
            b: l
        }
    }
    document.addEventListener("mousedown", function(t) {
        !P || P.contains(t.target) || (t.target.className || "").toString().match(/\bddbtn\b/) || D()
    }), document.addEventListener("keydown", function(t) {
        "Escape" === t.key && D()
    });
    var U = !1;

    function J() {
        var t = i("pop");
        t && (t.hidden = !0), U = !1
    }

    function V() {
        var t = i("pop"),
            e = i("view");
        if (t) {
            var n = z();
            if (n) {
                var r = window.getSelection().getRangeAt(0).getBoundingClientRect(),
                    a = e.getBoundingClientRect();
                t.textContent = "";
                var o = l.filter(function(t) {
                        return t.fav
                    }),
                    s = U || !o.length ? l : o,
                    m = function(e, n, r, a) {
                        var i = document.createElement("button");
                        return i.type = "button", i.className = "chip" + (a ? " " + a : ""), i.textContent = e, n && i.style.setProperty("--c", n), i.addEventListener("mousedown", function(t) {
                            t.preventDefault()
                        }), i.addEventListener("click", r), t.appendChild(i), i
                    };
                m(u.name, u.color, function() {
                    X(u.id), J()
                }), s.forEach(function(t) {
                    m(t.name, t.color, function() {
                        X(t.id), J()
                    })
                }), o.length && o.length < l.length && m(U ? "★ المفضلة" : "الكل…", "", function() {
                    U = !U, V()
                }, "more"), m("✎ تعديل/حذف", "#9aa0a6", function() {
                    ! function(t) {
                        var e = i("pop");
                        e.textContent = "";
                        var cur = c.text.slice(t.a, t.b),
                            inp = document.createElement("input");
                        inp.type = "text", inp.dir = "auto", inp.value = cur, inp.placeholder = "اتركه فاضي للحذف", inp.style.cssText = "display:block;width:210px;margin:2px 0", e.appendChild(inp);
                        var ok = document.createElement("button");
                        ok.type = "button", ok.className = "chip", ok.textContent = "✔ تطبيق", ok.addEventListener("click", function() {
                            var full = (c.text.slice(0, t.a) + inp.value + c.text.slice(t.b)).replace(/[ \t]{2,}/g, " ").replace(/[ \t]+\n/g, "\n");
                            try {
                                window.getSelection().removeAllRanges()
                            } catch (e) {}
                            Vt(full), J(), f(inp.value.trim() ? "عدّلت الكلمة/الجملة المحدّدة." : "حذفت الكلمة/الجملة المحدّدة.", "ok")
                        }), e.appendChild(ok), e.hidden = !1, inp.focus(), inp.select()
                    }(n)
                }, "more"), m("🎤 إضافة كمقابلة", "#c78bff", function() {
                    ! function(t) {
                        var e = i("pop");
                        e.textContent = "";
                        var n = function(t) {
                                var n = document.createElement("input");
                                return n.type = "text", n.dir = "auto", n.placeholder = t, n.style.cssText = "display:block;width:210px;margin:2px 0", e.appendChild(n), n
                            },
                            r = n("اسم الضيف"),
                            a = n("صفة الضيف (اختياري)"),
                            o = document.createElement("button");
                        o.type = "button", o.className = "chip", o.textContent = "✔ أضف المقابلة", o.addEventListener("click", function() {
                            var e = t.a,
                                n = t.b,
                                o = c.text.slice(e, n).split(/\n+/).map(function(t) {
                                    return t.replace(/\s+/g, " ").trim()
                                }).filter(Boolean);
                            if (o.length) {
                                var s = g(c.text.slice(0, e)).length,
                                    l = (c.text.slice(0, e) + "\n" + c.text.slice(n)).replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").replace(/^\n+|\n+$/g, "");
                                c.text.slice(0, e).trim();
                                try {
                                    window.getSelection().removeAllRanges()
                                } catch (t) {}
                                Vt(l), c.inserts.push({
                                    pos: s,
                                    lines: o,
                                    name: r.value.trim(),
                                    title: a.value.trim(),
                                    tcs: [],
                                    dur: 0
                                }), c.times = null, c.blocks = [], c.extrasDone = !1, R(), G(), ct(), ut();
                                var u = i("script-info");
                                u && (u.hidden = !1, u.textContent = "مقابلات: " + c.inserts.length + " (لن تدخل في المطابقة مع الصوت)"), f("أضفت مقابلة" + (r.value.trim() ? " «" + r.value.trim() + "»" : "") + " (" + o.length + " سطر) وأخرجتها من التعليق. أعد المطابقة ليُفصل الصوت عندها.", "ok"), J()
                            } else J()
                        }), e.appendChild(o), e.hidden = !1, r.focus()
                    }(n)
                }, "more"), m("📰 تعيين كمصدر", "#4fc3f7", function() {
                    ! function(t) {
                        var e = i("pop");
                        e.textContent = "";
                        var n = c.text.slice(t.a, t.b).trim(),
                            r = SubScript.srcLabel(n.replace(/[.،,:؛]+$/, "")),
                            a = document.createElement("input");
                        a.type = "text", a.dir = "auto", a.placeholder = "اسم المصدر (مثال: رويترز)", a.value = r || "", a.style.cssText = "display:block;width:210px;margin:2px 0", e.appendChild(a);
                        var o = document.createElement("label");
                        o.style.cssText = "display:block;font-size:12px;margin:2px 0";
                        var s = document.createElement("input");
                        s.type = "checkbox", s.checked = !!r, o.appendChild(s), o.appendChild(document.createTextNode(" المظلَّل هو اسم المصدر نفسه (احذفه من التعليق)")), e.appendChild(o);
                        var l = document.createElement("button");
                        l.type = "button", l.className = "chip", l.textContent = "✔ تعيين", l.addEventListener("click", function() {
                            var e = a.value.trim() || (s.checked ? n : "");
                            if (e) {
                                var r = g(c.text),
                                    o = [];
                                if (r.forEach(function(e, n) {
                                        e.e > t.a && e.s < t.b && o.push(n)
                                    }), o.length) {
                                    var l, u;
                                    try {
                                        window.getSelection().removeAllRanges()
                                    } catch (t) {}
                                    if (s.checked) {
                                        for (var m = o[0], d = o[o.length - 1]; m > 0 && !/\n/.test(c.text.slice(r[m - 1].e, r[m].s));) m--;
                                        for (; d < r.length - 1 && !/\n/.test(c.text.slice(r[d].e, r[d + 1].s));) d++;
                                        var h = {};
                                        o.forEach(function(t) {
                                            h[t] = 1
                                        });
                                        var p = function(t) {
                                            var e = 0;
                                            return o.forEach(function(n) {
                                                n < t && e++
                                            }), t - e
                                        };
                                        l = p(m), u = Math.max(l, p(d + 1) - 1);
                                        var v = (c.text.slice(0, t.a) + " " + c.text.slice(t.b)).replace(/[ \t]+\n/g, "\n").replace(/\n[ \t]+/g, "\n").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim();
                                        if (0 === g(v).length) return void J();
                                        Vt(v)
                                    } else l = o[0], u = o[o.length - 1];
                                    c.sources = (c.sources || []).filter(function(t) {
                                        return !(t.w0 <= u && t.w1 >= l)
                                    }), c.sources.push({
                                        w0: l,
                                        w1: u,
                                        label: e
                                    }), c.sources.sort(function(t, e) {
                                        return t.w0 - e.w0
                                    }), c.extrasDone = !1, ut();
                                    var w = i("script-info");
                                    w && (w.hidden = !1, w.textContent = "مصادر: " + c.sources.length + " · مقابلات: " + (c.inserts || []).length), f("عيّنت المصدر «" + e + "» على الكلمات " + (l + 1) + "–" + (u + 1) + (s.checked ? " وحذفت اسمه من التعليق." : ".") + " سيظهر مع آخر جملة فيها.", "ok"), J()
                                } else J()
                            } else a.focus()
                        }), e.appendChild(l), e.hidden = !1, a.focus()
                    }(n)
                }, "more");
                i("clear-mark") && m("إزالة التعليم", "", function() {
                    W(n.a, n.b, null), window.getSelection().removeAllRanges(), J()
                }, "clr");
                t.hidden = !1;
                var d = t.offsetWidth,
                    h = t.offsetHeight,
                    p = r.top - a.top - h - 6;
                p < 0 && (p = r.bottom - a.top + 6);
                var v = Math.min(Math.max(0, r.right - a.left - d), Math.max(0, a.width - d));
                t.style.top = Math.round(p) + "px", t.style.left = Math.round(v) + "px"
            } else J()
        }
    }

    function W(t, e, n) {
        var r = [];
        c.marks.forEach(function(n) {
            n.end <= t || n.start >= e ? r.push(n) : (n.start < t && r.push({
                start: n.start,
                end: t,
                mg: n.mg
            }), n.end > e && r.push({
                start: e,
                end: n.end,
                mg: n.mg
            }))
        }), n && r.push({
            start: t,
            end: e,
            mg: n
        }), c.marks = r, h("sb.marks", r), R(), G(), it(), wt()
    }

    function X(t) {
        if (c.text.trim()) {
            var e = z();
            e ? (W(e.a, e.b, t), window.getSelection().removeAllRanges()) : f("ظلّل كلمات من النص أولاً، ثم اضغط على الموقرت.", "w")
        } else f("الصق النص أولاً.", "w")
    }

    function Y(t) {
        c.audio = t || "", h("sb.audio", c.audio), i("audio-name").textContent = t ? r.basename(t) : "لم يتم اختيار ملف", i("audio-name").title = t || "", ut()
    }

    function K() {
        var t = n.homedir(),
            a = "win32" === process.platform ? r.join(t, "collectpro-env", "Scripts", "stable-ts.exe") : r.join(t, "collectpro-env", "bin", "stable-ts");
        return e.existsSync(a) ? a : ""
    }

    function Z(t, e, n) {
        return new Promise(function(r, i) {
            var o = Object.assign({}, process.env, {
                    PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:" + (process.env.PATH || ""),
                    HOMEBREW_NO_AUTO_UPDATE: "1",
                    HOMEBREW_NO_INSTALL_CLEANUP: "1",
                    PIP_DISABLE_PIP_VERSION_CHECK: "1",
                    PYTHONIOENCODING: "utf-8"
                }),
                s = a.spawn(t, e, {
                    env: o
                }),
                c = "",
                l = function(t) {
                    var e = t.toString();
                    c = (c + e).slice(-1200);
                    var r = e.split(/\r?\n/).filter(Boolean).pop();
                    r && n && n(r.slice(0, 90))
                };
            s.stdout.on("data", l), s.stderr.on("data", l), s.on("error", function(t) {
                i(new Error(t.message))
            }), s.on("close", function(t) {
                0 === t ? r(c) : i(new Error(c.split("\n").slice(-5).join("\n")))
            })
        })
    }

    function Q(t) {
        for (var n = 0; n < t.length; n++)
            if (e.existsSync(t[n])) return t[n];
        return ""
    }
    // flattens a (possibly multi-line, box-drawn CLI) error message into one safe line,
    // so nothing downstream ever gets cut by a later split("\n")[0] / truncation step.
    function _sbFlat(msg) {
        return String(msg == null ? "" : msg)
            .replace(/[─-╿]/g, "") // box-drawing border chars (┏━┃┗ etc.)
            .replace(/\s*\n\s*/g, " / ")
            .replace(/\s{2,}/g, " ")
            .replace(/^\s+|\s+$/g, "")
    }
    function wHas(t) {
        try {
            return a.execFileSync("win32" === process.platform ? "where" : "which", [t], {
                stdio: "ignore"
            }), !0
        } catch (t) {
            return !1
        }
    }

    function wPy() {
        for (var t = [
                ["py", ["-3", "--version"]],
                ["python", ["--version"]],
                ["python3", ["--version"]]
            ], e = 0; e < t.length; e++) try {
            return a.execFileSync(t[e][0], t[e][1], {
                stdio: "ignore"
            }), t[e][0]
        } catch (t) {}
        return ""
    }
    "win32" === process.platform && i("setup-cmd") && (i("setup-cmd").textContent = "winget install -e --id Python.Python.3.11\nwinget install -e --id Gyan.FFmpeg\npy -3 -m venv %USERPROFILE%\\collectpro-env\n%USERPROFILE%\\collectpro-env\\Scripts\\pip install -U stable-ts", i("setup") && i("setup").querySelector("p.muted") && (i("setup").querySelector("p.muted").textContent = "أو يدوياً: افتح PowerShell والصق الأوامر التالية مرة واحدة:"));
    async function tt() {
        if ("win32" === process.platform) {
            var pt = function(t) {
                i("align-state").textContent = t
            };
            i("bar").hidden = !1, i("bar").classList.add("busy");
            try {
                var py = wPy();
                if (py) f("الخطوة ١/٤: Python موجود.", "ok");
                else {
                    if (!wHas("winget")) throw new Error('Python غير مثبت، ولا يوجد winget على هذا الجهاز لتثبيته تلقائياً.\nنزّل Python من python.org (فعّل خيار "Add python.exe to PATH" أثناء التثبيت)، ثم أعد الضغط على الزر.');
                    f("الخطوة ١/٤: تثبيت Python عبر winget (دقائق قليلة)…"), pt("تثبيت Python…"), await Z("winget", ["install", "-e", "--id", "Python.Python.3.11", "--silent", "--accept-package-agreements", "--accept-source-agreements"], pt);
                    if (!(py = wPy())) throw new Error("تم تثبيت Python لكن لم أجده على PATH. أغلق بريمير وافتحه من جديد ثم أعد الضغط على الزر.")
                }
                wHas("ffmpeg") ? f("الخطوة ٢/٤: ffmpeg موجود.", "ok") : wHas("winget") ? (f("الخطوة ٢/٤: تثبيت ffmpeg عبر winget…"), pt("تثبيت ffmpeg…"), await Z("winget", ["install", "-e", "--id", "Gyan.FFmpeg", "--silent", "--accept-package-agreements", "--accept-source-agreements"], pt).catch(function() {
                    f("تعذّر تثبيت ffmpeg تلقائياً؛ المطابقة قد تفشل بدونه. ثبّته يدوياً إذا احتجت.", "w")
                })) : f("ffmpeg غير موجود و winget غير متاح؛ المطابقة قد تفشل بدونه.", "w");
                var c = r.join(n.homedir(), "collectpro-env"),
                    vpy = r.join(c, "Scripts", "python.exe"),
                    vpip = r.join(c, "Scripts", "pip.exe");
                e.existsSync(vpy) ? f("الخطوة ٣/٤: البيئة موجودة.", "ok") : (f("الخطوة ٣/٤: إنشاء البيئة…"), pt("إنشاء البيئة…"), await Z(py, "py" === py ? ["-3", "-m", "venv", c] : ["-m", "venv", c], pt)), f("الخطوة ٤/٤: تثبيت أداة المطابقة (قد تأخذ دقائق، لا تغلق اللوحة)…"), pt("تثبيت المطابقة…"), await Z(vpip, ["install", "-U", "stable-ts"], pt);
                if (!K()) throw new Error("انتهى التثبيت لكن الأداة لم تظهر. أرسل لي هذا السطر.");
                et(), f("تم تثبيت المحرك. يمكنك الآن الضغط على «طابق النص مع الصوت». أول مطابقة تنزّل نموذج اللغة وقد تتأخر قليلاً.", "ok")
            } catch (t) {
                f("فشل التثبيت: " + t.message, "e")
            } finally {
                pt(""), i("bar").hidden = !0, i("bar").classList.remove("busy")
            }
        } else if ("darwin" === process.platform) {
            var t = function(t) {
                i("align-state").textContent = t
            };
            i("bar").hidden = !1, i("bar").classList.add("busy");
            try {
                var a = Q(["/opt/homebrew/bin/brew", "/usr/local/bin/brew"]),
                    o = ["/opt/homebrew/bin/python3.11", "/opt/homebrew/bin/python3.12", "/opt/homebrew/bin/python3.10", "/usr/local/bin/python3.11", "/usr/local/bin/python3.12"],
                    s = Q(o);
                if (s) f("الخطوة ١/٤: Python موجود.", "ok");
                else {
                    if (!a) throw new Error('لا يوجد Homebrew على هذا الجهاز، وتثبيته يحتاج كلمة سر المدير فلا أستطيع تنفيذه من هنا.\nافتح Terminal والصق:\n/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"\nثم اضغط الزر هنا مرة ثانية.');
                    if (f("الخطوة ١/٤: تثبيت Python (دقائق قليلة)…"), t("تثبيت Python…"), await Z(a, ["install", "python@3.11"], t), !(s = Q(o))) throw new Error("تم تثبيت Python لكن لم أجده. أعد الضغط على الزر.")
                }
                if (Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"])) f("الخطوة ٢/٤: ffmpeg موجود.", "ok");
                else {
                    if (!a) throw new Error("ffmpeg غير مثبت ولا يوجد Homebrew. ثبّت Homebrew أولاً (الأمر في المربع الأصفر) ثم أعد الضغط.");
                    f("الخطوة ٢/٤: تثبيت ffmpeg…"), t("تثبيت ffmpeg…"), await Z(a, ["install", "ffmpeg"], t)
                }
                var c = r.join(n.homedir(), "collectpro-env");
                e.existsSync(r.join(c, "bin", "python")) ? f("الخطوة ٣/٤: البيئة موجودة.", "ok") : (f("الخطوة ٣/٤: إنشاء البيئة…"), t("إنشاء البيئة…"), await Z(s, ["-m", "venv", c], t)), f("الخطوة ٤/٤: تثبيت أداة المطابقة (قد تأخذ ٣–٨ دقائق، لا تغلق اللوحة)…"), t("تثبيت المطابقة…");
                var l = "arm64" === n.arch() ? "stable-ts[mlx]" : "stable-ts";
                try {
                    await Z(r.join(c, "bin", "pip"), ["install", "-U", l], t)
                } catch (e) {
                    if ("stable-ts" === l) throw e;
                    f("تعذّر نسخة MLX، أجرّب النسخة العادية…", "w"), await Z(r.join(c, "bin", "pip"), ["install", "-U", "stable-ts"], t)
                }
                if (!K()) throw new Error("انتهى التثبيت لكن الأداة لم تظهر. أرسل لي هذا السطر.");
                et(), f("تم تثبيت المحرك. يمكنك الآن الضغط على «طابق النص مع الصوت». أول مطابقة تنزّل نموذج اللغة وقد تتأخر قليلاً.", "ok")
            } catch (t) {
                f("فشل التثبيت: " + t.message, "e")
            } finally {
                t(""), i("bar").hidden = !0, i("bar").classList.remove("busy")
            }
        } else f("التثبيت التلقائي متاح على ماك وويندوز فقط. استعمل الأوامر الظاهرة في المربع الأصفر.", "w")
    }

    function et() {
        var t = !!K(),
            dot = i("engine-dot"),
            lab = i("engine-label"),
            btn = i("engine-install"),
            su = i("setup");
        dot && (dot.className = "dot " + (t ? "ok" : "bad"));
        lab && (lab.textContent = t ? "المحرك جاهز" : "المحرك (stable-ts) غير مثبت", lab.className = t ? "ok" : "bad");
        btn && (btn.hidden = t);
        su && (su.hidden = t)
    }
    function findFileByExt(dir, ext) {
        var items;
        try {
            items = e.readdirSync(dir)
        } catch (t) {
            return null
        }
        for (var k = 0; k < items.length; k++) {
            var p = r.join(dir, items[k]),
                st;
            try {
                st = e.statSync(p)
            } catch (t) {
                continue
            }
            if (st.isDirectory()) {
                var f = findFileByExt(p, ext);
                if (f) return f
            } else if (new RegExp("\\." + ext + "$", "i").test(items[k])) return p
        }
        return null
    }

    // lists a directory's immediate entries (marking subfolders), for diagnostics only — never throws.
    function _sbListDir(dir) {
        try {
            return e.readdirSync(dir).map(function(it) {
                try {
                    return e.statSync(r.join(dir, it)).isDirectory() ? it + "/" : it
                } catch (s) {
                    return it
                }
            })
        } catch (d) {
            return null
        }
    }

    function mmsPaths() {
        var venv = r.join(n.homedir(), ".sb_mms_venv");
        return {
            venv: venv,
            python: r.join(venv, "win32" === process.platform ? "Scripts" : "bin", "win32" === process.platform ? "python.exe" : "python3")
        }
    }

    // checking that the venv's python binary merely exists isn't enough: an earlier interrupted/failed
    // install (e.g. torch installed fine but uroman failed) leaves that binary in place, which would
    // misreport "installed" forever after. Actually import the packages this needs every time.
    // manual on/off switch (checked by default) so a person can fall back to the plain engine on
    // demand without uninstalling anything, instead of MMS always kicking in silently whenever it's installed.
    function mmsWanted() {
        return mmsReady() && (!i("mms-enable") || i("mms-enable").checked)
    }
    ! function() {
        var cb = i("mms-enable");
        if (cb) {
            var saved = p("sb.mmsEnable", "");
            "0" === saved && (cb.checked = !1), cb.addEventListener("change", function() {
                h("sb.mmsEnable", cb.checked ? "1" : "0")
            })
        }
    }();

    function mmsReady() {
        var py = mmsPaths().python;
        if (!e.existsSync(py)) return !1;
        try {
            return a.execFileSync(py, ["-c", "import torch, torchaudio, uroman, soundfile"], { stdio: "ignore", timeout: 2e4 }), !0
        } catch (t) {
            return !1
        }
    }

    function mmsScriptPath() {
        return r.join(extRoot, "python", "mms_align.py")
    }

    // forced-aligns `wavPath` against the already-known-correct `transcriptText` using Meta's MMS
    // multilingual model (torchaudio), run through a dedicated Python venv. Unlike MFA, this works on
    // raw romanized phones instead of a fixed pronunciation dictionary, so there's no "word not in
    // dictionary" failure mode — which is what made Arabic unusable under MFA (see mms_align.py).
    async function runMMSAlign(wavPath, transcriptText, progressCb) {
        var py = mmsPaths().python;
        if (!e.existsSync(py)) throw new Error("نموذج المحاذاة (MMS) غير مثبّت");
        var stamp = Date.now(),
            txtPath = r.join(n.tmpdir(), "sb_mms_text_" + stamp + ".txt"),
            outPath = r.join(n.tmpdir(), "sb_mms_out_" + stamp + ".json");
        e.writeFileSync(txtPath, transcriptText, "utf8");
        try {
            var out;
            try {
                out = await Z(py, [mmsScriptPath(), wavPath, txtPath, outPath], progressCb)
            } catch (ea) {
                throw new Error("فشلت محاذاة MMS: " + _sbFlat(ea.message))
            }
            if (!e.existsSync(outPath)) throw new Error("لم ينتج نموذج المحاذاة ملف نتائج. مخرجات: " + _sbFlat(out || "(بلا مخرجات)"));
            var data;
            try {
                data = JSON.parse(e.readFileSync(outPath, "utf8"))
            } catch (ej) {
                throw new Error("ملف نتائج المحاذاة غير صالح: " + _sbFlat(ej.message))
            }
            if (data && data.error) throw new Error("فشلت محاذاة MMS: " + _sbFlat(data.error));
            return data && data.words || []
        } finally {
            try {
                e.unlinkSync(txtPath)
            } catch (t) {}
            try {
                e.unlinkSync(outPath)
            } catch (t) {}
        }
    }

    function mmsState() {
        var el = i("mms-state"),
            btn = i("mms-install");
        if (!el) return;
        var has = mmsReady();
        el.textContent = "محاذاة دقيقة إضافية (نموذج MMS متعدد اللغات): " + (has ? "مثبّتة ✓" : "غير مثبّتة");
        el.className = has ? "ok" : "muted";
        btn && (btn.hidden = has || "darwin" !== process.platform)
    }
    mmsState();

    function mmsProgress(label, msg) {
        var st = i("mms-state"),
            bar = i("mms-bar"),
            fill = i("mms-bar-fill");
        if (st) st.textContent = label + (msg ? " — " + msg : "");
        if (!bar || !fill) return;
        bar.hidden = !1;
        var mm = /(\d{1,3}(?:\.\d+)?)\s*%/.exec(msg || "");
        if (mm) {
            bar.classList.remove("busy");
            fill.style.width = Math.max(0, Math.min(100, parseFloat(mm[1]))) + "%"
        } else bar.classList.add("busy"), fill.style.width = ""
    }

    // uroman (and some torch/torchaudio builds) require Python ≥3.10, but macOS's bundled
    // /usr/bin/python3 has stayed on 3.9 for years, so a plain "find any python3" picks the wrong one
    // and the venv silently fails at the uroman step much later. Probe each candidate's real version
    // instead of trusting its path.
    function _sbPyOk(bin) {
        try {
            a.execFileSync(bin, ["-c", "import sys; exit(0 if sys.version_info>=(3,10) else 1)"], { stdio: "ignore" });
            return !0
        } catch (t) {
            return !1
        }
    }
    function findPython310Plus() {
        var cands = ["/opt/homebrew/bin/python3.13", "/opt/homebrew/bin/python3.12", "/opt/homebrew/bin/python3.11", "/opt/homebrew/bin/python3.10", "/opt/homebrew/bin/python3", "/usr/local/bin/python3.13", "/usr/local/bin/python3.12", "/usr/local/bin/python3.11", "/usr/local/bin/python3.10", "/usr/local/bin/python3", "/usr/bin/python3"];
        for (var k = 0; k < cands.length; k++)
            if (e.existsSync(cands[k]) && _sbPyOk(cands[k])) return cands[k];
        if (wHas("python3") && _sbPyOk("python3")) return "python3";
        return ""
    }

    async function installMMS() {
        if ("darwin" !== process.platform) return void f("تثبيت نموذج المحاذاة التلقائي متاح على ماك حالياً فقط. راسلني وبعطيك أوامر التثبيت اليدوية لويندوز.", "w");
        var btn = i("mms-install"),
            bar = i("mms-bar"),
            fill = i("mms-bar-fill");
        btn && (btn.disabled = !0), bar && (bar.hidden = !1, bar.classList.add("busy")), fill && (fill.style.width = "");
        try {
            var paths = mmsPaths(),
                python3 = findPython310Plus();
            if (!python3) {
                var brew = Q(["/opt/homebrew/bin/brew", "/usr/local/bin/brew"]);
                if (!brew) throw new Error("ما لقيت Python 3.10 أو أحدث على جهازك (نسخة macOS المدمجة قديمة ولا تكفي)، ولا يوجد Homebrew لتثبيت نسخة أحدث تلقائياً. ثبّت Python من python.org (نسخة 3.10 فأعلى) وأعد الضغط على الزر.");
                mmsProgress("تثبيت Python حديث (مرة واحدة)"), await Z(brew, ["install", "python@3.12"], function(m) {
                    mmsProgress("تثبيت Python حديث", m)
                }), python3 = findPython310Plus();
                if (!python3) throw new Error("تم تثبيت Python لكن لم أجد نسخة 3.10 فأعلى بالمسار المتوقع. أعد الضغط على الزر.")
            }
            if (e.existsSync(paths.venv) && !_sbPyOk(paths.python)) {
                mmsProgress("البيئة القديمة بها Python قديم جداً — إعادة إنشائها");
                try {
                    e.rmSync(paths.venv, { recursive: !0, force: !0 })
                } catch (rme) {}
            }
            if (!e.existsSync(paths.venv)) {
                mmsProgress("إنشاء بيئة Python خاصة بنموذج المحاذاة (مرة واحدة)");
                await Z(python3, ["-m", "venv", paths.venv], function(m) {
                    mmsProgress("إنشاء بيئة Python", m)
                })
            }
            if (!e.existsSync(paths.python)) throw new Error("تم إنشاء البيئة لكن Python لم يظهر بالمسار المتوقع داخلها. أعد الضغط على الزر.");
            mmsProgress("تحضير pip");
            await Z(paths.python, ["-m", "pip", "install", "--upgrade", "pip"], function(m) {
                mmsProgress("تحضير pip", m)
            });
            mmsProgress("تثبيت PyTorch و torchaudio (قد يأخذ عدة دقائق، ~1.5GB، لا تغلق اللوحة)");
            await Z(paths.python, ["-m", "pip", "install", "torch", "torchaudio"], function(m) {
                mmsProgress("تثبيت PyTorch/torchaudio", m)
            });
            mmsProgress("تثبيت أداة تحويل الحروف (uroman)");
            await Z(paths.python, ["-m", "pip", "install", "uroman"], function(m) {
                mmsProgress("تثبيت uroman", m)
            });
            mmsProgress("تثبيت أداة قراءة الصوت (soundfile)");
            await Z(paths.python, ["-m", "pip", "install", "soundfile"], function(m) {
                mmsProgress("تثبيت soundfile", m)
            });
            mmsProgress("تنزيل نموذج المحاذاة (مرة واحدة، ~1.3GB)");
            await Z(paths.python, ["-c", "from torchaudio.pipelines import MMS_FA as b\nb.get_model(with_star=False)\n"], function(m) {
                mmsProgress("تنزيل نموذج المحاذاة", m)
            });
            if (!mmsReady()) throw new Error("انتهى التثبيت لكن Python الخاص بنموذج المحاذاة لم يظهر بالمسار المتوقع. أرسل لي آخر سطر من السجل.");
            mmsState(), f("تم تثبيت نموذج المحاذاة (MMS) بنجاح.", "ok")
        } catch (t) {
            f("فشل تثبيت نموذج المحاذاة: " + t.message, "e")
        } finally {
            btn && (btn.disabled = !1), bar && (bar.hidden = !0)
        }
    }
    i("mms-install") && (i("mms-install").onclick = installMMS);
    ! function() {
        var model = i("o-model");
        if (model) {
            var saved = p("sb.model", "");
            if (saved) model.value = saved;
            model.addEventListener("change", function() {
                h("sb.model", model.value)
            })
        }
    }();

    function nt(t, e, n, r, i, o, s, c, l) {
        return new Promise(function(u, f) {
            var m = "win32" === process.platform ? "" : "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:",
                d = Object.assign({}, process.env, {
                    PATH: m + (process.env.PATH || ""),
                    PYTHONIOENCODING: "utf-8",
                    LC_ALL: "en_US.UTF-8"
                }),
                h = n ? [e, "--align", n, "--language", "ar", "--model", i, "-o", r] : [e, "--language", "ar", "--model", i, "-o", r];
            s && h.push("--mlx_whisper"), c && (h = h.concat(c));
            var p = a.spawn(t, h, {
                    env: d
                }),
                v = "",
                g = !1,
                w = l ? setTimeout(function() {
                    g = !0;
                    try {
                        p.kill("SIGKILL")
                    } catch (t) {}
                }, l) : null,
                b = function(t) {
                    var e = t.toString();
                    v = (v + e).slice(-1500);
                    var n = e.match(/(\d{1,3})%/g);
                    n && o && o(n[n.length - 1])
                };
            p.stdout.on("data", b), p.stderr.on("data", b), p.on("error", function(t) {
                f(new Error("تعذّر تشغيل أداة المطابقة: " + t.message))
            }), p.on("close", function(t) {
                if (w && clearTimeout(w), g) return f(new Error("انتهت المهلة (" + Math.round(l / 6e4) + " دقائق) بدون نتيجة."));
                0 === t ? u() : f(new Error("فشلت المطابقة.\n" + v.split("\n").slice(-6).join("\n")))
            })
        })
    }
    async function rt() {
        if (i("o-novo") && i("o-novo").checked) return async function() {
            if (!c.busy)
                if (c.text.trim()) {
                    var t = g(c.text);
                    if (t.length) {
                        var e = Math.max(5, d("o-cps", 14)),
                            n = Math.max(0, d("o-linegap", .3)),
                            r = d("o-novostart", NaN);
                        if (!isFinite(r)) try {
                            var a = await m("sb_info");
                            r = a && a.ok ? Math.max(0, a.playhead - (a.zero || 0)) : 0
                        } catch (t) {
                            r = 0
                        }
                        c.skipW = {}, c.cuts = [], c.extrasDone = !1, c.syncApplied = 0, c.exAudio = null;
                        for (var i = new Array(t.length), o = 0; o < t.length;) {
                            for (var s = o; o + 1 < t.length && !/\n/.test(c.text.slice(t[o].e, t[o + 1].s));) o++;
                            for (var l = 0, u = s; u <= o; u++) l += t[u].t.length + 1;
                            var h = Math.max(1.2, l / e),
                                p = r;
                            for (u = s; u <= o; u++) {
                                var v = h * (t[u].t.length + 1) / l;
                                i[u] = {
                                    s: p,
                                    e: p + v
                                }, p += v
                            }
                            r = p + n, o++
                        }
                        c.times = i, f("وزّعت " + t.length + " كلمة زمنياً بدون صوت (" + e + " حرف/ث): من " + i[0].s.toFixed(1) + " إلى " + i[i.length - 1].e.toFixed(1) + " ثانية.", "ok"), it(), ut()
                    } else f("النص فارغ.", "e")
                } else f("الصق النص أولاً.", "e")
        }();
        if (!c.busy)
            if (c.audio && e.existsSync(c.audio))
                if (c.text.trim()) {
                    var t = K();
                    if (et(), t) {
                        c.busy = !0, ut(), i("bar").hidden = !1, i("bar").classList.add("busy"), i("align-state").textContent = "جاري المطابقة…";
                        var o = Date.now();
                        c.extrasDone = !1;
                        try {
                            var s = d("o-offset", 0),
                                l = i("o-place-audio").checked && c.inserts.length > 0 && i("o-split").checked,
                                u = null;
                            if (c.exAudio = null, i("o-atrack").dataset && (i("o-atrack").dataset.auto = ""), i("o-place-audio").checked) try {
                                var h = await m("sb_takeExistingAudio", c.audio);
                                h && h.ok && h.found && (u = h, f("وجدت الصوت على التايم لاين (A" + h.track + " عند " + h.start.toFixed(2) + " ث)، سأعيد تنزيله من نفس المكان" + (l ? " مقطوعاً عند المقابلات." : "."), "ok"), parseInt(i("o-atrack").value, 10) || (i("o-atrack").dataset.auto = h.track), c.exAudio = h)
                            } catch (t) {}
                            var zeroStart = !i("o-place-zero") || i("o-place-zero").checked;
                            if (l) {
                                var p = await m("sb_info");
                                if (!p.ok) throw new Error(p.error);
                                s = u ? Math.max(0, u.start) : zeroStart ? 0 : Math.max(0, p.playhead - (p.zero || 0))
                            } else if (i("o-place-audio").checked) {
                                var v = await m("sb_placeAudio", c.audio, parseInt(i("o-atrack").value, 10) || (u ? u.track : 0), u ? u.start : zeroStart ? 0 : "");
                                if (!v.ok) throw new Error(v.error);
                                s = v.offset, v.placed ? f("نزل الصوت على A" + v.track + " عند " + s.toFixed(2) + " ثانية.", "ok") : (f("استُورد الصوت للمشروع لكن ما نزل على التايم لاين (A" + v.track + "). اسحبه بيدك عند " + s.toFixed(2) + " ثانية.", "w"), (v.tries || []).forEach(function(t) {
                                    f("   " + t, "w")
                                }))
                            }
                            if (c.skipW = {}, i("o-verify") && i("o-verify").checked) {
                                try {
                                    i("align-state").textContent = "جاري كتابة ما يقوله المعلّق…", await async function(t, a, o, s) {
                                        var l = r.join(n.tmpdir(), "SubtitleBuilder_asr_" + Date.now() + ".json");
                                        try {
                                            try {
                                                await nt(t, c.audio, null, l, a, s, o, null, 3e5)
                                            } catch (e) {
                                                if (!o) throw e;
                                                await nt(t, c.audio, null, l, a, s, !1, null, 3e5)
                                            }
                                            var u = SubAlign.flatten(JSON.parse(e.readFileSync(l, "utf8"))).map(function(t) {
                                                    return t.t
                                                }),
                                                m = [];
                                            u.forEach(function(t) {
                                                var e = SubNum.spoken(t);
                                                e ? e.forEach(function(t) {
                                                    m.push(t)
                                                }) : m.push(t)
                                            });
                                            var d = g(c.text),
                                                h = [],
                                                p = [];
                                            d.forEach(function(t, e) {
                                                var n = SubNum.spoken(t.t);
                                                n ? n.forEach(function(t) {
                                                    h.push(t), p.push(e)
                                                }) : (h.push(t.t), p.push(e))
                                            });
                                            var lnOf = d.map(function(t) {
                                                    return (c.text.slice(0, t.s).match(/\n/g) || []).length
                                                }),
                                                v = SubVerify.compare(h, m, {
                                                    lines: p.map(function(t) {
                                                        return lnOf[t]
                                                    })
                                                });
                                            f("كتبت ما يقوله المعلّق (" + m.length + " كلمة) وقارنته بالنص (" + d.length + " كلمة): تطابق " + v.matched + " من " + h.length + ".", "ok");
                                            // هاي الفحص الوحيد اللي يعتمد على نسخة مكتوبة فعلياً من الصوت (مش محاذاة قسرية
                                            // زي MMS اللي بتفرض توقيتاً لكل كلمة بغض النظر إذا انطُقت أصلاً) — لو التطابق منخفض
                                            // جداً هذا دليل قوي إنه الصوت المرفوع مش هو صوت هذا النص، فلازم نوقف هون صراحة
                                            // بدل ما نكمل ونبني كابشن غلط فوق صوت غلط.
                                            if (h.length >= 8 && v.matched < .3 * h.length) {
                                                c.times = null;
                                                var mmErr = new Error("الصوت المرفوع ما يطابق النص إطلاقاً (" + v.matched + " من " + h.length + " كلمة فقط). تأكد إنك رفعت ملف الصوت الصحيح لهذا النص، أو إنه منتهي بالخطأ من فيديو/مشروع آخر.");
                                                throw mmErr.sbMismatch = !0, mmErr
                                            }
                                            var w = {};
                                            v.remove.forEach(function(t) {
                                                w[t] = 1
                                            });
                                            var b = {};
                                            d.forEach(function(t, e) {
                                                var n = !0,
                                                    r = !1;
                                                p.forEach(function(t, a) {
                                                    t === e && (r = !0, w[a] || (n = !1))
                                                }), r && n && (b[e] = 1)
                                            });
                                            var x = Object.keys(b).map(Number);
                                            c.skipW = {};
                                            var k = [],
                                                y = [];
                                            var bracketDone = {};
                                            if (x.forEach(function(t) {
                                                    var e = d[t].t;
                                                    if (SubScript.isStage(e)) { k.push(t); return; }
                                                    var n = SubScript.srcLabel(e.replace(/[.،,:؛]+$/, ""));
                                                    if (n) {
                                                        k.push(t);
                                                        for (var r = t; r > 0 && !/\n/.test(c.text.slice(d[r - 1].e, d[r].s));) r--;
                                                        for (var a = t; a < d.length - 1 && !/\n/.test(c.text.slice(d[a].e, d[a + 1].s));) a++;
                                                        y.push({
                                                            a: r,
                                                            b: a,
                                                            label: n,
                                                            k: t
                                                        });
                                                        return
                                                    }
                                                    // مصدر مكتوب بين قوسين لكنه ليس اسم وكالة معروفة (مثل "(الأمم المتحدة)"):
                                                    // القوسان + أنّ المعلّق لم ينطقه إشارتان كافيتان أنها ملاحظة مصدر لا جزء من التعليق.
                                                    if (bracketDone[t]) return;
                                                    var openPos = Math.max(c.text.lastIndexOf("(", d[t].s), c.text.lastIndexOf("[", d[t].s)),
                                                        closeParen = c.text.indexOf(")", d[t].e),
                                                        closeBrak = c.text.indexOf("]", d[t].e),
                                                        closePos = closeParen < 0 ? closeBrak : closeBrak < 0 ? closeParen : Math.min(closeParen, closeBrak);
                                                    if (openPos < 0 || closePos < 0 || closePos - openPos > 80 || /\n/.test(c.text.slice(openPos, closePos))) return;
                                                    var lo = -1,
                                                        hi = -1,
                                                        allUnspoken = !0;
                                                    for (var wi = 0; wi < d.length; wi++) d[wi].s >= openPos && d[wi].e <= closePos && (lo < 0 && (lo = wi), hi = wi, b[wi] || (allUnspoken = !1));
                                                    if (lo < 0 || !allUnspoken) return;
                                                    var lbl = c.text.slice(openPos + 1, closePos).replace(/[.،,:؛]+$/, "").replace(/^\s+|\s+$/g, "");
                                                    if (!lbl || lbl.split(/\s+/).length > 6) return;
                                                    for (var wj = lo; wj <= hi; wj++) k.push(wj), bracketDone[wj] = 1;
                                                    for (var r2 = lo; r2 > 0 && !/\n/.test(c.text.slice(d[r2 - 1].e, d[r2].s));) r2--;
                                                    for (var a2 = hi; a2 < d.length - 1 && !/\n/.test(c.text.slice(d[a2].e, d[a2 + 1].s));) a2++;
                                                    y.push({
                                                        a: r2,
                                                        b: a2,
                                                        label: lbl,
                                                        k: lo
                                                    })
                                                }), k.length) {
                                                var E = {};
                                                k.forEach(function(t) {
                                                    E[t] = 1
                                                });
                                                var S = "",
                                                    C = 0;
                                                d.forEach(function(t, e) {
                                                    E[e] && (S += c.text.slice(C, t.s), C = t.e)
                                                }), Vt(S = (S += c.text.slice(C)).replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim());
                                                var M = function(t) {
                                                    var e = 0;
                                                    return k.forEach(function(n) {
                                                        n < t && e++
                                                    }), t - e
                                                };
                                                y.forEach(function(t) {
                                                    var e = M(t.a),
                                                        n = Math.max(e, M(t.b + 1) - 1 - 0);
                                                    c.sources.some(function(t) {
                                                        return t.w0 <= n && t.w1 >= e
                                                    }) || c.sources.push({
                                                        w0: e,
                                                        w1: n,
                                                        label: t.label
                                                    })
                                                }), f("أزلت من التعليق " + k.length + " كلمة هي ملاحظات مونتاج" + (y.length ? " (واستخدمت " + y.length + " منها كمصدر للجملة)" : "") + ": " + k.map(function(t) {
                                                    return d[t].t
                                                }).join("، "), "ok"), x = x.filter(function(t) {
                                                    return !E[t]
                                                }).map(M), d = g(c.text)
                                            }
                                            if (!x.length || i("o-verify-del") && i("o-verify-del").checked) {
                                                if (x.length) {
                                                    var N = "",
                                                        _ = 0;
                                                    d.forEach(function(t, e) {
                                                        b[e] && (N += c.text.slice(_, t.s), _ = t.e)
                                                    }), N = (N += c.text.slice(_)).replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").replace(/\n{3,}/g, "\n\n").trim(), f("حذفت " + x.length + " كلمة غير منطوقة في التعليق: " + x.slice(0, 10).map(function(t) {
                                                        return d[t].t
                                                    }).join("، "), "w"), Vt(N)
                                                }
                                            } else x.forEach(function(t) {
                                                c.skipW[t] = 1
                                            }), f("كلمات في النص لا ينطقها المعلّق (بقيت في النص ولم تأخذ وقتاً في المطابقة): " + x.slice(0, 10).map(function(t) {
                                                return d[t].t
                                            }).join("، "), "w");
                                            v.subs.length && f("اختلافات قد تكون أخطاء إملائية في النص (نص ← صوت): " + v.subs.slice(0, 6).map(function(t) {
                                                return t.script + " ← " + t.asr
                                            }).join(" ؛ "), "w"), v.extra.length && f("كلمات ينطقها المعلّق وليست في النص: " + v.extra.slice(0, 5).map(function(t) {
                                                return t.words
                                            }).join(" ؛ "), "w")
                                        } finally {
                                            try {
                                                e.unlinkSync(l)
                                            } catch (t) {}
                                        }
                                    }(t, i("o-model").value, "mlx" === i("o-engine").value && "darwin" === process.platform, function(t) {
                                        i("align-state").textContent = "جاري كتابة ما يقوله المعلّق… " + t
                                    })
                                } catch (t) {
                                    if (t && t.sbMismatch) throw t;
                                    f("تعذّرت مقارنة النص بالصوت (أكمل بدونها): " + String(t.message || t).split("\n")[0], "w")
                                }
                                if (!c.text.trim()) throw new Error("النص فارغ بعد المقارنة.")
                            }
                            var w = r.join(n.tmpdir(), "SubtitleBuilder_" + Date.now()),
                                b = w + ".txt",
                                x = w + ".json",
                                k = g(c.text),
                                y = [],
                                E = [];
                            k.forEach(function(t, e) {
                                var n = SubNum.spoken(t.t);
                                n ? n.forEach(function(t) {
                                    y.push({
                                        t: t
                                    }), E.push(e)
                                }) : (y.push({
                                    t: t.t
                                }), E.push(e))
                            }), e.writeFileSync(b, y.filter(function(t, e) {
                                return !(c.skipW && c.skipW[E[e]])
                            }).map(function(t) {
                                return t.t
                            }).join(" ").replace(/[«»"“”„]/g, "").replace(/[ً-ٰٟ]/g, ""), "utf8");
                            var T = null,
                                usedMMS = !1;
                            // MMS forced alignment (against our own known-correct script text) gives much more precise word
                            // timing than Whisper's own guessed word-timestamps — use it when installed and enabled, same mapWords() logic either way.
                            if (mmsWanted()) {
                                i("align-state").textContent = "أحاذي النص مع الصوت بدقّة (MMS)…";
                                try {
                                    var mmsText = e.readFileSync(b, "utf8");
                                    if (mmsText.trim()) {
                                        var mmsFlat = await runMMSAlign(c.audio, mmsText, function(m) {
                                            i("align-state").textContent = "MMS… " + m
                                        });
                                        if (mmsFlat && mmsFlat.length) {
                                            var Tm = SubAlign.mapWords(y, mmsFlat);
                                            Tm.times.length && Tm.matched >= .5 * k.length && (T = Tm, usedMMS = !0, f("حاذيت النص مع الصوت بـMMS (دقّة أعلى من المعتاد، " + Tm.matched + "/" + y.length + " كلمة).", "ok"))
                                        }
                                    }
                                } catch (eMms) {
                                    f("تعذّر استخدام نموذج المحاذاة (رح أكمل بالمحرك العادي): " + _sbFlat(eMms.message || eMms), "w")
                                }
                            }
                            if (!T) {
                                var S = function(t) {
                                        i("align-state").textContent = "جاري المطابقة… " + t
                                    },
                                    C = "mlx" === i("o-engine").value && "darwin" === process.platform,
                                    M = i("o-model").value,
                                    N = i("o-precise").checked,
                                    _ = [];
                                C && (N && _.push([!0, ["--vad", "True", "--suppress_silence", "True"]]), _.push([!0, null])), N && _.push([!1, ["--vad", "True", "--suppress_silence", "True"]]), _.push([!1, null]);
                                for (var A = null, L = !1, j = 0; j < _.length && !L; j++) try {
                                    try {
                                        e.unlinkSync(x)
                                    } catch (t) {}
                                    await nt(t, c.audio, b, x, M, S, _[j][0], _[j][1], 6e5), C = _[j][0], L = !0
                                } catch (t) {
                                    A = t, f("محاولة المطابقة " + (j + 1) + " فشلت، أجرّب طريقة أخرى. " + String(t.message).split("\n").slice(-2).join(" "), "w")
                                }
                                if (!L) throw A;
                                T = SubAlign.mapWords(y, SubAlign.flatten(JSON.parse(e.readFileSync(x, "utf8"))))
                            }
                            if (T.times.length === y.length && y.length !== k.length) {
                                var I = new Array(k.length);
                                T.times.forEach(function(t, e) {
                                    var n = E[e];
                                    I[n] = I[n] ? {
                                        s: Math.min(I[n].s, t.s),
                                        e: Math.max(I[n].e, t.e)
                                    } : {
                                        s: t.s,
                                        e: t.e
                                    }
                                }), T.times = I, T.matched = Math.min(k.length, T.matched)
                            }
                            if (!T.times.length || T.matched < .5 * k.length) throw new Error("المطابقة ضعيفة (" + T.matched + " من " + k.length + " كلمة). تأكد أن النص يطابق ما ينطقه المعلّق، وجرّب نموذج medium.");
                            if (T.times.forEach(function(t, e) {
                                    var n = Math.max(.35, .11 * k[e].length + .2);
                                    t.e - t.s > n && (t.s = t.e - n)
                                }), i("o-onset") && i("o-onset").checked) try {
                                var O = Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]) || "ffmpeg",
                                    P = await new Promise(function(t, e) {
                                        a.execFile(O, ["-v", "error", "-i", c.audio, "-ac", "1", "-ar", "8000", "-f", "f32le", "-"], {
                                            encoding: "buffer",
                                            maxBuffer: 419430400
                                        }, function(n, r) {
                                            n ? e(n) : t(r)
                                        })
                                    }),
                                    D = new Float32Array(P.buffer.slice(P.byteOffset, P.byteOffset + P.length - P.length % 4)),
                                    B = SubOnset.refine(T.times, SubOnset.envelope(D, 8e3));
                                T.times = B.times, f("ضبطت " + B.moved + " حدّاً (بداية/نهاية) على حواف الصوت الفعلية.", "ok")
                            } catch (t) {
                                f("تعذّر ضبط الحواف من الصوت: " + String(t.message || t).split("\n")[0], "w")
                            }
                            c.syncApplied = d("o-sync", 0) / 1e3, c.times = T.times.map(function(t) {
                                return {
                                    s: t.s + s + c.syncApplied,
                                    e: t.e + s + c.syncApplied
                                }
                            }), c.cuts = [], l ? await at(T.times, s) : c.inserts.length && f("في السكربت " + c.inserts.length + " مقابلة؛ فعّل «قصّ الصوت وإزاحته» (وتنزيل الصوت من اللوحة) لتُترك لها فراغات تلقائياً.", "w");
                            var F = k.length - T.matched;
                            f("تمت المطابقة: " + T.matched + " من " + k.length + " كلمة في " + Math.round((Date.now() - o) / 1e3) + " ثانية (" + (usedMMS ? "MMS" : C ? "MLX" : "عادي") + ")." + (F ? " " + F + " كلمة قُدّر وقتها (غالباً أرقام أو رموز)." : ""), "ok"), it(), i("align-state").textContent = "";
                            try {
                                e.unlinkSync(b), e.unlinkSync(x)
                            } catch (t) {}
                        } catch (t) {
                            f(t.message, "e"), i("align-state").textContent = ""
                        } finally {
                            c.busy = !1, i("bar").hidden = !0, i("bar").classList.remove("busy"), ut()
                        }
                    } else f("أداة المطابقة غير مجهزة. اتبع التعليمات الظاهرة تحت زر المطابقة.", "e")
                } else f("الصق نص التعليق أولاً.", "e");
        else f("اختر ملف الصوت أولاً.", "e")
    }
    async function at(t, e) {
        c.cuts = [];
        var n = c.inserts.slice().sort(function(t, e) {
                return t.pos - e.pos
            }),
            r = 0,
            a = [],
            o = 0,
            s = t.length;
        if (n.forEach(function(n) {
                var i = n.lines.join(" ").length,
                    l = Math.min(n.dur || Math.min(Math.max(i / 14, 3), 40), Math.max(3, d("o-guestmax", 10)));
                l += .6;
                var u = n.pos,
                    f = u > 0 ? t[u - 1].e : 0,
                    m = u < s ? t[u].s : f + l,
                    h = m - f,
                    p = u > 0 && u < s ? f + Math.min(h / 2, .3) : f,
                    v = Math.max(0, l - (m - p));
                if (0 === u || u >= s) u >= s && (n.cutAt = null);
                else {
                    a.push({
                        a: o,
                        b: p,
                        at: e + o + r
                    }), n.cutAt = e + p + r, n.room = l - .6, r += v, o = p;
                    for (var g = u; g < s; g++) c.times[g].s += v, c.times[g].e += v;
                    c.cuts.push({
                        at: n.cutAt,
                        shift: v
                    })
                }
            }), a.length) {
            a.push({
                a: o,
                b: -1,
                at: e + o + r
            });
            var l = await m("sb_placeAudioPieces", c.audio, parseInt(i("o-atrack").value, 10) || parseInt((i("o-atrack").dataset || {}).auto, 10) || 0, a);
            l.ok ? ((l.log || []).forEach(function(t) {
                f("   " + t, /FAILED|:/.test(t) && !/ok$/.test(t) ? "e" : "ok")
            }), l.placed ? f("نزل الصوت على A" + l.track + " مقطوعاً إلى " + a.length + " أجزاء مع فراغات للمقابلات (" + c.cuts.map(function(t) {
                return t.shift.toFixed(1) + " ث"
            }).join(" + ") + ").", "ok") : f("تعذّر وضع بعض أجزاء الصوت، راجع التايم لاين.", "e")) : f(l.error, "e")
        } else {
            var u = await m("sb_placeAudio", c.audio, parseInt(i("o-atrack").value, 10) || (c.exAudio ? c.exAudio.track : 0), c.exAudio ? c.exAudio.start : (!i("o-place-zero") || i("o-place-zero").checked) ? 0 : "");
            u.ok && u.placed && f("نزل الصوت على A" + u.track + ".", "ok")
        }
    }

    function it() {
        c.blocks = [];
        var t = g(c.text);
        if (c.times && t.length === c.times.length) {
            var e, n = i("o-capall").checked || !!c.fullCaps,
                r = [];
            for (e = 0; e < t.length; e++) {
                var a = "cap";
                c.marks.forEach(function(r) {
                    if (t[e].e > r.start && t[e].s < r.end) {
                        var i = w(r.mg);
                        a = i ? "caption" === i.kind ? "int" : n ? "cap" : "mg" : "cap"
                    }
                }), r.push(a)
            }
            var o = parseInt(i("o-lines").value, 10) || 1,
                s = Math.max(10, Math.round(d("o-chars", 34))),
                l = {
                    maxWords: Math.max(1, Math.round(d("o-maxw", 5))),
                    maxChars: s * o,
                    pause: d("o-pause", .25)
                };
            for (e = 0; e < t.length;)
                if ("mg" !== r[e]) {
                    for (var u = e; e + 1 < t.length && r[e + 1] === r[u];) e++;
                    var m = e;
                    e++;
                    for (var h = [], p = u; p <= m; p++) h.push({
                        t: t[p].t,
                        s: c.times[p].s,
                        e: c.times[p].e,
                        lb: p < t.length - 1 && /\n/.test(c.text.slice(t[p].e, t[p + 1].s)),
                        pb: p < t.length - 1 && /\n\s*\n/.test(c.text.slice(t[p].e, t[p + 1].s))
                    });
                    SubSplit.byTiming(h, l).forEach(function(t) {
                        var e = t.map(function(t) {
                                return u + t
                            }),
                            n = t.map(function(t) {
                                return h[t].t
                            }).join(" ");
                        c.blocks.push({
                            text: o > 1 ? SubSplit.breakLines(n, s, o) : n,
                            start: c.times[e[0]].s,
                            end: c.times[e[e.length - 1]].e,
                            interview: "int" === r[u],
                            wc: t.length,
                            w0: e[0],
                            w1: e[e.length - 1]
                        })
                    })
                } else e++;
            ! function() {
                c.guests = [];
                var t = c.times,
                    e = t.length,
                    n = Math.max(1, Math.round(d("o-maxw", 5)));
                c.inserts.forEach(function(r) {
                    var a = [];
                    if (r.lines.forEach(function(t) {
                            t.split(/\s+/).filter(Boolean).forEach(function(t) {
                                a.push({
                                    t: t,
                                    lb: !1
                                })
                            })
                        }), a.length) {
                        var i, o, s = a.join(" ").length,
                            l = Math.min(Math.max(s / 14, 3), 40),
                            u = r.pos > 0 ? t[r.pos - 1].e : 0,
                            m = r.pos < e ? t[r.pos].s : null;
                        null == m ? (i = u, o = u + l) : 0 === r.pos ? (o = m, i = Math.max(0, o - l)) : (i = u, o = m), null != r.cutAt && (i = r.cutAt, o = i + r.room);
                        var h = o - i;
                        h < .7 * (null != r.cutAt ? 0 : l) && f('مقابلة "' + (r.name || r.lines[0].split(" ").slice(0, 3).join(" ")) + '": الفراغ في صوت المعلّق ' + h.toFixed(1) + " ث بينما تحتاج نحو " + l.toFixed(0) + " ث. اترك فراغاً أطول في الصوت (أو مدّده).", "w"), h > 2.5 && (i += .15, o -= .15);
                        var p = [];
                        r.lines.forEach(function(t) {
                            var e = t.split(/\s+/).filter(Boolean);
                            if (e.length)
                                for (var r = Math.max(Math.ceil(e.length / n), Math.ceil(t.length / Math.max(14, Math.round(d("o-chars", 34))))), a = Math.ceil(e.length / r), i = 0; i < e.length; i += a) p.push(e.slice(i, i + a).join(" "))
                        });
                        var v = Math.max(1, 18 * (o - i)),
                            g = 0,
                            w = [];
                        p.forEach(function(t) {
                            (!w.length || g + t.length <= v) && (w.push(t), g += t.length)
                        }), w.length < p.length && f('مقابلة "' + (r.name || w[0].split(" ").slice(0, 3).join(" ")) + '": اختصرت الترجمة إلى ' + w.length + " من " + p.length + " مقاطع لتناسب المدة (" + (o - i).toFixed(1) + " ث). زد «أقصى مدة للمقابلة» لإظهارها كاملة.", "w");
                        var b = (p = w).reduce(function(t, e) {
                                return t + e.length
                            }, 0),
                            x = i;
                        p.forEach(function(t, e) {
                            var n = (o - i) * t.length / b,
                                r = x;
                            x += n, c.blocks.push({
                                text: t,
                                start: r,
                                end: x,
                                endAbs: e === p.length - 1 ? o : x,
                                interview: !0,
                                guest: !0,
                                wc: t.split(/\s+/).length,
                                w0: null,
                                w1: null
                            })
                        }), r.name && c.guests.push({
                            name: r.name,
                            title: r.title,
                            start: i,
                            end: o
                        })
                    }
                }), c.blocks.sort(function(t, e) {
                    return t.start - e.start
                })
            }(), ct()
        } else ct()
    }

    function ot(t, e) {
        var n = d("o-lead", 0) / t,
            r = d("o-mglead", 6) / t,
            a = d("o-gap", .8),
            i = d("o-hold", .6),
            o = d("o-mind", .5),
            s = d("o-mgmin", 1.5),
            l = [];
        c.blocks.forEach(function(t) {
            t.guest || l.push({
                kind: "cap",
                b: t,
                w0: t.w0,
                w1: t.w1
            })
        }), e || ft().forEach(function(t) {
            t.ok && l.push({
                kind: "mg",
                c: t,
                w0: t.w0,
                w1: t.w1
            })
        }), l.sort(function(t, e) {
            return t.w0 - e.w0
        });
        var u = function(t) {
            return Math.max(0, c.times[t.w0].s - ("mg" === t.kind ? r : n))
        };
        return l.forEach(function(e, n) {
            var r, f = l[n + 1],
                m = u(e),
                d = c.times[e.w1].e,
                h = f ? u(f) : null,
                p = a,
                v = "cap" === e.kind ? .25 : i;
            null != h && h - d <= p ? r = h : (r = Math.max(d + v, m + ("mg" === e.kind ? s : o)), null != h && (r = Math.min(r, h))), e.start = Math.round(m * t) / t, e.end = Math.max(Math.round(r * t) / t, e.start + 1 / t), "cap" === e.kind && (e.b.endAbs = e.end, e.b.startAbs = e.start)
        }), l
    }

    function st(t) {
        if (null == t) return "--:--.--";
        var e = Math.floor(t / 60),
            n = t - 60 * e;
        return (e < 10 ? "0" : "") + e + ":" + (n < 10 ? "0" : "") + n.toFixed(2)
    }

    function ct() {
        var t = i("list");
        t.textContent = "", i("n-subs").textContent = c.blocks.length ? "(" + c.blocks.length + ")" : "", c.blocks.forEach(function(e, n) {
            var r = document.createElement("div");
            r.className = "row" + (e.interview ? " int" : ""), r.setAttribute("role", "listitem");
            var a = document.createElement("div");
            a.className = "no", a.textContent = n + 1;
            var i = document.createElement("textarea");
            i.dir = "auto", i.value = e.text, i.rows = Math.max(1, e.text.split("\n").length), i.addEventListener("input", function() {
                e.text = i.value, wt(), e.wc = i.value.split(/\s+/).filter(Boolean).length, i.rows = Math.max(1, i.value.split("\n").length)
            });
            var o = document.createElement("div");
            o.className = "meta";
            var s = document.createElement("span");
            s.className = "t" + (null == e.start ? " none" : ""), s.textContent = st(e.start);
            var c = document.createElement("button");
            c.textContent = "من المؤشر", c.addEventListener("click", async function() {
                var t = await m("sb_info");
                t.ok ? (e.start = t.playhead, ct()) : f(t.error, "e")
            });
            var l = document.createElement("label"),
                u = document.createElement("input");
            u.type = "checkbox", u.checked = !!e.interview, u.addEventListener("change", function() {
                e.interview = u.checked, r.classList.toggle("int", u.checked)
            }), l.appendChild(u), l.appendChild(document.createTextNode("مقابلة")), o.appendChild(s), o.appendChild(c), o.appendChild(l), r.appendChild(a), r.appendChild(i), r.appendChild(o), t.appendChild(r)
        }), ut()
    }

    function lt() {
        return c.marks.filter(function(t) {
            var e = w(t.mg);
            return e && "caption" !== e.kind
        })
    }

    function ut() {
        var t = !!c.times,
            e = c.blocks.length > 0,
            n = lt().length > 0 || c.sources.length > 0 || c.guests.length > 0;
        i("align") && (i("align").disabled = c.busy), i("build") && (i("build").disabled = !t || !e || c.busy), i("place") && (i("place").disabled = !t || !n || c.busy), i("all") && (i("all").disabled = !t || !e && !n || c.busy), i("c-audio") && i("c-audio").classList.toggle("on", !!c.audio), i("st1") && i("st1").classList.toggle("done", !!c.audio), i("c-sync") && i("c-sync").classList.toggle("on", t), i("st2") && i("st2").classList.toggle("done", t), i("c-marks") && i("c-marks").classList.toggle("on", c.marks.length > 0), i("st3") && i("st3").classList.toggle("done", c.marks.length > 0)
    }

    function ft() {
        var t = g(c.text);
        return lt().sort(function(t, e) {
            return t.start - e.start
        }).map(function(e) {
            var n = -1,
                r = -1;
            return t.forEach(function(t, a) {
                t.e > e.start && t.s < e.end && (n < 0 && (n = a), r = a)
            }), {
                mark: e,
                words: n < 0 ? [] : t.slice(n, r + 1),
                w0: n,
                w1: r,
                ok: n >= 0 && !!c.times && c.times.length === t.length
            }
        })
    }

    function mt(t, a, i) {
        var o = SubSplit.buildCues(a, function(t) {
            return {
                fps: t,
                lead: d("o-lead", 4) / t,
                minDur: d("o-mind", 1),
                maxDur: d("o-maxd", 6),
                hold: d("o-hold", .6),
                finalEnd: null
            }
        }(i));
        if (!o.ok) throw new Error(o.error);
        o.cues.forEach(function(t) {
            "string" == typeof t.text && (t.text = t.text.split("\n").map(function(t) {
                return "‏" + t.replace(/^[\u200F\u200E]+|[\u200F\u200E]+$/g, "") + "‏"
            }).join("\n"))
        });
        var s = r.join(n.tmpdir(), "SubtitleBuilder_" + t + "_" + Date.now() + ".srt");
        return e.writeFileSync(s, "\ufeff" + SubSplit.toSrt(o.cues, i), "utf8"), s
    }
    async function dt(t, e) {
        var n = await m("sb_info");
        if (!n.ok) return f(n.error, "e"), !1;
        if (!t) try {
            Xt()
        } catch (t) {}
        c.fullCaps = !!t, it(), c.fps = n.fps, ot(n.fps, !!t);
        var r = [],
            a = [];
        c.blocks.forEach(function(t) {
            (t.interview ? a : r).push(t)
        }), "main" === e && (a = []);
        var o = w(p("sb.capmg", ""));
        try {
            h("sb.capcolor", i("o-capcolor").value)
        } catch (t) {}
        if (i("o-capasmg").checked && o) return async function(t, e, n, r, a) {
            e = e.slice().sort(function(t, e) {
                return t.start - e.start
            });
            var o = e.map(function(e) {
                    var r = Math.round(Math.max(0, null != e.startAbs ? e.startAbs : e.start - d("o-lead", 0) / n.fps) * n.fps) / n.fps,
                        o = Math.round(e.endAbs * n.fps) / n.fps,
                        s = function(t, e, n) {
                            var r = i("o-capcolor").value,
                                a = "yellow" === r || "split" === r && !!t,
                                o = xt(e);
                            if (o >= 0) {
                                var s = e.menus.map(function(t, e) {
                                    return e === o ? a ? 1 : 0 : Math.max(0, (parseInt(t.def, 10) || 1) - 1)
                                });
                                return {
                                    m: e,
                                    menus: s
                                }
                            }
                            var c = "white" === r ? e : "yellow" === r || t ? n : e;
                            return {
                                m: c,
                                menus: A(c, 1)
                            }
                        }(e.interview, t, a),
                        c = s.m;
                    return {
                        path: c.file,
                        label: _(c, e.interview ? "capy" : "capw"),
                        mname: c.name,
                        name: e.interview ? "Sub-Int" : "Sub",
                        start: r,
                        end: Math.max(o, r + 1 / n.fps),
                        lines: [e.text.replace(/\n/g, " ")],
                        menus: s.menus,
                        menuNames: c.menus.map(function(t) {
                            return t.label
                        }),
                        textNames: c.texts.map(function(t) {
                            return t.label
                        })
                    }
                }),
                s = !!w(p("sb.namemg", "")),
                l = 0;
            s && l && o.forEach(function(t, n) {
                e[n].interview && c.guests.forEach(function(e) {
                    var n = e.start + d("o-namedelay", 2),
                        r = Math.min(e.end - .2, n + 5);
                    t.start < r && t.end > n && (t.dy = l)
                })
            });
            var u = parseInt(i("o-ctrack").value, 10) || 0;
            f("جاري تنزيل " + o.length + " سبتايتل بقالبك (قد يأخذ دقيقة)…");
            var m = await vt(o, u, "cap");
            if (!m.ok) return f(m.error, "e"), !1;
            c.capTrack = m.track, bt(o, m, "سبتايتل"), c.inserts.forEach(function(t) {
                var e = c.blocks.filter(function(e) {
                    return e.guest && e.text && t.lines.join(" ").indexOf(e.text.split(" ")[0]) >= 0
                });
                e.length && f("مقابلة " + (t.name || t.lines[0].split(" ").slice(0, 2).join(" ")) + ": الصوت ينقطع عند " + (null != t.cutAt ? st(t.cutAt) : "—") + " · ترجمتها من " + st(e[0].start) + " إلى " + st(e[e.length - 1].endAbs), "ok")
            });
            var h = m.results.filter(function(t) {
                return !t.ok
            });
            f("نزل السبتايتل على V" + m.track + ": " + (o.length - h.length) + " من " + o.length + ".", h.length ? "w" : "ok"), h.slice(0, 5).forEach(function(t) {
                f("   " + (t.error || "لم يُكتب النص كما يجب"), "e")
            }), c.capOnly = r, "main" !== r || pt || f("احذف كليبات السبتايتل القديمة (الكاملة) من تراكها وأبقِ هذه.", "w");
            return !0
        }(o, r.concat(a), n, e, w(p("sb.capmg2", "")) || o);
        if (!r.length && !a.length) return f("لا توجد كلمات للكابشن (كل النص معلّم بموقرت).", "w"), !0;
        var s = [];
        r.length && s.push({
            name: "main" === e ? "التعليق بدون الموقرت" : "التعليق",
            path: mt("Narration", r, n.fps)
        }), a.length && s.push({
            name: "المقابلات",
            path: mt("Interviews", a, n.fps)
        }), f("جاري إنشاء " + s.length + " تراك كابشن على " + n.fps.toFixed(3) + " فريم…");
        var l = await m("sb_build", s);
        return l.ok ? (l.results.forEach(function(t) {
            t.ok ? f("تم إنشاء تراك الكابشن: " + t.name, "ok") : f('تعذّر إنشاء تراك "' + t.name + '": ' + t.error + " (ملف SRT موجود في فولدر Subtitles بالمشروع، اسحبه للتايم لاين).", "e")
        }), t && (c.fullCaps = !1, c.fullBuilt = !0, it()), f("طبّق ستايلك المحفوظ على كل تراك كابشن: حدّد التراك ثم اختر الستايل من لوحة Essential Graphics (Track Style).", "w"), !0) : (f(l.error, "e"), !1)
    }
    async function ht() {
        var t = await m("sb_info");
        if (!t.ok) return f(t.error, "e"), !1;
        c.fps = t.fps;
        for (var e = 0; e < l.length; e++)
            if (!l[e].autoRef && l[e].thumb) {
                var n = await x(l[e]);
                n && (l[e].autoRef = n)
            } var r = [],
            a = ot(t.fps).filter(function(t) {
                return "mg" === t.kind
            }),
            o = {
                shape: i("o-shape").value,
                kashida: i("o-kashida").checked
            },
            sbText = c.text || "";
        a.forEach(function(t) {
            var e = w(t.c.mark.mg),
                n = t.c.mark.edit ? t.c.mark.edit.split(/\s+/).filter(Boolean) : t.c.words.map(function(t) {
                    return t.t
                }),
                a = C(e),
                // أسطر السكربت نفسها لو بتتسع بحقول الموقرت (المونتير بيكتب السطر متل ما بدّه يطلع)
                srcL = t.c.mark.edit || null == t.c.mark.start ? null : sbText.slice(t.c.mark.start, t.c.mark.end).split(/\n+/).map(function(x) {
                    return x.replace(/\s+/g, " ").trim()
                }).filter(Boolean),
                s = srcL && srcL.length > 1 && srcL.length <= Math.max(1, e.texts.length) && srcL.every(function(x) {
                    return x.length <= (e.maxChars || 25)
                }) ? function(L) {
                    if (!o.kashida) return {
                        lines: L,
                        over: !1
                    };
                    var mx = Math.max.apply(null, L.map(function(x) {
                        return x.length
                    }));
                    return {
                        lines: L.map(function(x) {
                            var k = Math.min(mx - x.length, Math.floor(.3 * x.length), (e.maxChars || 25) - x.length);
                            return k > 0 ? SubShape.kashidize(x, k, 3) : x
                        }),
                        over: !1
                    }
                }(srcL) : SubShape.shapeLines(n, {
                    fields: Math.max(1, e.texts.length),
                    minLines: a ? 1 : parseInt(i("o-mglines").value, 10) || 1,
                    maxWords: a ? Math.max(1, Math.round(d("o-hlw", 2))) : 0,
                    maxChars: e.maxChars,
                    shape: o.shape,
                    kashida: o.kashida
                }),
                c = s.lines.join(" ").replace(/ـ/g, "").split(/\s+/).filter(Boolean).length;
            c < n.length && f('تنبيه: الموقرت "' + e.name + '" فقد ' + (n.length - c) + " كلمة من: " + n.join(" "), "e"), s.over && f('"' + n.slice(0, 3).join(" ") + '…" أطول مما يتسع له الموقرت؛ زد عدد الحروف للقالب أو قصّر الجملة.', "w");
            var l = A(e, s.lines.length, a),
                u = {
                    path: e.file,
                    label: _(e),
                    mname: e.name,
                    name: e.name,
                    start: t.start,
                    end: t.end,
                    lines: s.lines,
                    menus: l,
                    menuNames: e.menus.map(function(t) {
                        return t.label
                    }),
                    textNames: e.texts.map(function(t) {
                        return t.label
                    })
                };
            a && i("o-hlscale") && d("o-hlscale", 50) > 0 && (u.scaleAbs = d("o-hlscale", 50)), r.push(u)
        });
        var s = {
            track: 0
        };
        if (r.length || pt) {
            if (pt || f("جاري تنزيل " + r.length + " موقرت…"), !(s = await vt(r, parseInt(i("o-track").value, 10) || (c.capTrack ? c.capTrack > 1 ? c.capTrack - 1 : 2 : 0), "mg")).ok) return f(s.error, "e"), !1;
            f("نزلت الموقرتات على V" + s.track + (c.capTrack ? " · السبتايتل V" + c.capTrack + " · التعريف والمصدر فوقهما" : "") + ".", "ok"), s.results.forEach(function(t, e) {
                var n = t.log.filter(function(t) {
                    return !t.ok
                });
                t.ok && t.trimmed && f(e + 1 + ". " + t.name + ": تم", "ok"), e < 2 ? t.log.forEach(function(t) {
                    f("     " + t.name + " = " + t.got, t.ok ? "ok" : "e")
                }) : t.ok && t.trimmed || (f(e + 1 + ". " + t.name + ": " + (t.error || (n.length ? "بعض الحقول لم تُكتب كما يجب" : "لم تُضبط المدة")), "e"), n.forEach(function(t) {
                    f("     [" + t.name + "] كتبت: " + t.want + " | قرأ بريمير: " + t.got, "e")
                }))
            })
        }
        return pt || await kt(t, Math.max(s.track || 0, c.capTrack || 0)), f("راجع الكليبات على التايم لاين. Cmd+Z يتراجع عن كليب واحد في كل مرة.", "w"), !0
    }
    i("o-novo") && (i("o-novo").onchange = function() {
        i("novo-opts").hidden = !this.checked, h("sb.novo", this.checked ? "1" : "0")
    }, i("o-novo").checked = "1" === p("sb.novo", "0"), i("novo-opts").hidden = !i("o-novo").checked, ["o-cps", "o-linegap", "o-novostart"].forEach(function(t) {
        var e = i(t),
            n = p("sb." + t, "");
        e && "" !== n && (e.value = n), e && (e.onchange = function() {
            h("sb." + t, e.value)
        })
    }));
    var pt = !1;
    async function vt(t, e, n) {
        var r = c.placed[n] || [],
            a = null;
        t.forEach(function(t) {
            t.lines && (t.lines = t.lines.map(function(t) {
                return String(t).replace(/(^|[^\d])[.,،؛;]+|[.,،؛;]+(?=[^\d]|$)/g, "$1").replace(/[ \t]{2,}/g, " ").trim()
            }))
        }), t.forEach(function(t) {
            (c.guests || []).forEach(function(e) {
                t.start < e.start - .04 && t.end > e.start + .001 && e.start - t.start >= .2 && (t.end = e.start)
            })
        }), pt && (a = {
            sync: !0,
            stale: r.filter(function(e) {
                return !t.some(function(t) {
                    return Math.abs(t.start - e) < .15
                })
            })
        });
        var i = a ? await m("sb_placeAll", t, e, a) : await m("sb_placeAll", t, e);
        if (i && i.ok && (c.placed[n] = t.map(function(t) {
                return t.start
            })), i && i.ok && !pt) try {
            var o = await m("sb_labelClips", i.track, t.filter(function(t) {
                return null != t.label
            }).map(function(t) {
                return {
                    start: t.start,
                    label: t.label
                }
            }));
            o && o.ok ? f("ألوان التايم لاين (V" + i.track + "): لُوّن " + o.set + " كليب. " + (o.tried || []).slice(0, 3).join(" ; ") + (o.keys ? " | خصائص: " + o.keys : "") + (o.qekeys ? " | QE: " + o.qekeys : ""), o.set ? "ok" : "w") : o && f("تلوين: " + o.error, "w")
        } catch (t) {}
        if (i && i.ok && !pt) {
            var s = {};
            (i.results || []).forEach(function(e, n) {
                var r = t[n] && t[n].mname;
                e && e.lab && r && !s[r] && (s[r] = 1, f("لون التسمية «" + r + "»: " + e.lab, /->/.test(e.lab) ? "i" : "w"))
            })
        }
        return i
    }
    c.placed = {};
    var gt = null;

    function wt() {
        var t = i("o-live");
        t && t.checked && (c.placed.mg || c.placed.cap) && (clearTimeout(gt), gt = setTimeout(function() {
            c.busy ? wt() : yt(async function() {
                pt = !0;
                try {
                    c.placed.mg && await ht(), c.placed.cap && await dt(!1, c.capOnly), f("تحديث مباشر: تم تعديل الكليبات الموجودة.", "ok")
                } finally {
                    pt = !1
                }
            })
        }, 1200))
    }

    function bt(t, e, n) {
        if (e && e.starts && e.starts.length) {
            var r = t.filter(function(t) {
                return !e.starts.some(function(e) {
                    return Math.abs(e - t.start) < .12
                })
            });
            r.length ? (f("تحقق: " + r.length + " من " + t.length + " (" + n + ") غير موجودة على V" + e.track + ":", "e"), r.slice(0, 8).forEach(function(t) {
                f("   " + t.start.toFixed(2) + "ث — " + (t.lines || []).join(" ").slice(0, 50), "e")
            })) : f("تحقق: كل " + t.length + " (" + n + ") موجودة على التايم لاين.", "ok")
        }
    }

    function xt(t) {
        var e = -1;
        return (t.menus || []).forEach(function(t, n) {
            e < 0 && !t.numeric && t.options.length >= 2 && (e = n)
        }), e
    }
    async function kt(t, e) {
        if (!c.extrasDone) {
            var n = w(p("sb.srcmg", "")),
                r = w(p("sb.namemg", "")),
                a = [],
                o = c.times || [],
                s = t.fps,
                l = function(t) {
                    return Math.round(t * s) / s
                },
                u = [];
            try {
                u = ot(s, !1)
            } catch (t) {}
            var h = n ? A(n, 1) : [];
            n && n.menus.forEach(function(t, e) {
                n.pick && null != n.pick[e] || t.options.forEach(function(n, r) {
                    /^\s*source\s*$|مصدر/i.test(n) && !/colou?r|لون/i.test(t.label || "") && (h[e] = r)
                })
            }), n && c.sources.length && c.sources.forEach(function(t) {
                var w0 = Math.max(0, Math.min(t.w0, o.length - 1)),
                    w1 = Math.max(w0, Math.min(t.w1, o.length - 1)),
                    e, r,
                    i = l(Math.max(0, (o[w0] || {
                        s: 0
                    }).s)),
                    s = l((o[w1] || o[w0] || {
                        e: i + 3
                    }).e),
                    f = null,
                    m = g(c.text),
                    d = w0;
                if (!o.length) return;
                for (r = w1 - 1; r >= w0; r--)
                    if (m[r] && /[.!؟?…]$/.test(m[r].t)) {
                        d = r + 1;
                        break
                    } if (d === w0 && w1 - w0 >= 10)
                    for (r = w1 - 1; r >= w0 + 4; r--)
                        if (o[r + 1] && o[r] && o[r + 1].s - o[r].e >= .45) {
                            d = r + 1;
                            break
                        } u.forEach(function(e) {
                    e.w0 >= w0 && e.w1 <= w1 && null != e.start && (null == f || e.end > f) && (f = e.end)
                }), null != (e = o[d] ? Math.max(0, o[d].s) : null) && (i = l(e), s = l(f)), s - i < 3 && (s = i + 3), a.push({
                    path: n.file,
                    label: _(n, "source"),
                    mname: n.name,
                    name: n.name + " — " + t.label,
                    start: i,
                    end: s,
                    lines: [t.label],
                    menus: h,
                    menuNames: n.menus.map(function(t) {
                        return t.label
                    }),
                    textNames: n.texts.map(function(t) {
                        return t.label
                    })
                })
            });
            var v, b = r ? A(r, r.texts.length > 1 ? 2 : 1) : [];
            if (r && ((v = xt(r)) < 0 || r.menus[v].options.forEach(function(t, e) {
                    !/[اأآ]زرق|blue/i.test(t) || r.pick && null != r.pick[v] || (b[v] = e)
                })), r && c.guests.length && (!i("o-hasguest") || i("o-hasguest").checked) && c.guests.forEach(function(t) {
                    var e = Math.max(0, Math.min(d("o-namedelay", 2), t.end - t.start - 1.4)),
                        n = l(t.start + e),
                        i = l(Math.min(t.end - .2, n + 5));
                    i - n < 1 || a.push({
                        path: r.file,
                        label: _(r, "name"),
                        mname: r.name,
                        name: r.name + " — " + t.name,
                        start: n,
                        end: i,
                        lines: r.texts.length > 1 ? [t.name, t.title || " "] : [t.name],
                        menus: b,
                        menuNames: r.menus.map(function(t) {
                            return t.label
                        }),
                        textNames: r.texts.map(function(t) {
                            return t.label
                        })
                    })
                }), a.length) {
                a.sort(function(t, e) {
                    return t.start - e.start
                });
                for (var x = 1; x < a.length; x++) a[x].start < a[x - 1].end && (a[x - 1].end = Math.max(a[x].start, a[x - 1].start + 1 / s));
                f("جاري تنزيل " + a.length + " من المصادر وأسماء الضيوف…");
                var k = await m("sb_placeAll", a, parseInt(i("o-xtrack").value, 10) || (e ? e + 1 : parseInt(i("o-track").value, 10) || 0));
                k.ok ? (c.extrasDone = !0, bt(a, k, "مصدر/اسم"), k.results.forEach(function(t) {
                    f(t.name + ": " + (t.ok ? "تم" : t.error || "تحقق منه"), t.ok ? "ok" : "e")
                })) : f(k.error, "e")
            } else {
                var msgs = [];
                c.sources.length && !n && msgs.push("في النص " + c.sources.length + " مصدر، لكن ما اخترت موقرت المصدر من «قوالب السكربت» — اخترته لينزل تلقائياً."), c.guests.length && !r && msgs.push("في النص " + c.guests.length + " اسم ضيف، لكن ما اخترت موقرت الاسم من «قوالب السكربت» — اخترته لينزل تلقائياً."), n && !c.sources.length && msgs.push("اخترت موقرت مصدر لكن ما لقيت أي مصدر في النص لأنزّله."), r && !c.guests.length && msgs.push("اخترت موقرت اسم لكن ما في أسماء ضيوف مُعرّفة في النص لأنزّلها."), !o.length && (c.sources.length || c.guests.length) && msgs.push("ما حاذيت الصوت مع النص بعد، فما قدرت أحسب توقيت المصادر/الأسماء. طابق أولاً."), msgs.length ? msgs.forEach(function(t) {
                    f(t, "w")
                }) : f("لا يوجد مصادر أو أسماء ضيوف لتنزيلها.", "w")
            }
        }
    }
    window.__sbErrHook || (window.__sbErrHook = 1, window.addEventListener("unhandledrejection", function(ev) {
        try { telErr("خطأ غير متوقع: " + (ev.reason && ev.reason.message || ev.reason), ev.reason && ev.reason.stack), f("خطأ غير متوقع: " + (ev.reason && ev.reason.message || ev.reason), "e") } catch (x) {}
    }), window.addEventListener("error", function(ev) {
        try { telErr("خطأ غير متوقع: " + (ev.message || ev.error), (ev.error && ev.error.stack || "") + (ev.filename ? "\n@ " + ev.filename + ":" + ev.lineno + ":" + ev.colno : "")), f("خطأ غير متوقع: " + (ev.message || ev.error), "e") } catch (x) {}
    }));

    // لو ملفات الإضافة انحدّثت على الجهاز والبانل لسا فاتح على النسخة القديمة بالذاكرة،
    // منعيد تحميله لحاله (بس إذا ما في شغل شغّال) — غير هيك بيضل يشتغل بالكود القديم.
    (function() {
        // بالـ CEP التايمرات تبع Node بتضل عايشة بعد إعادة تحميل البانل، فنسخ قديمة من هالمراقب كانت تضل
        // تعيد التحميل كل 30 ثانية. هلق: مراقب واحد بس (بينلغى عند الإغلاق)، وبيقرا الملف بطريقة غير readFileSync،
        // وreadFileSync لهالملف بالذات بيفشل حتى المراقبات القديمة العالقة تسكت (readV عندها بترجع "").
        var vf = r.join(extRoot, "version.json"), readV = function() {
            try { return JSON.parse(sbReadNoCache(vf)).version || "" } catch (x) { return "" }
        }, loadedV = readV();
        try {
            if (!e.__sbVfBlock) {
                var orig = e.readFileSync;
                e.readFileSync = function(pth) {
                    if (typeof pth === "string" && /[\\/]version\.json$/.test(pth) && /SubtitleBuilder/i.test(pth)) throw new Error("use sbReadNoCache");
                    return orig.apply(this, arguments)
                };
                e.__sbVfBlock = 1
            }
        } catch (x) {}
        try { global.__sbVerWatch && clearInterval(global.__sbVerWatch) } catch (x) {}
        loadedV && (global.__sbVerWatch = setInterval(function() {
            var nv = readV();
            if (!nv || nv === loadedV || c.busy || document.getElementById("thumb-modal") || document.getElementById("ref-modal")) return;
            f("انحدّثت الإضافة على الجهاز (" + loadedV + " ← " + nv + ") — بعيد تحميل البانل…", "ok");
            clearInterval(global.__sbVerWatch), global.__sbVerWatch = null;
            setTimeout(function() { location.reload() }, 1200)
        }, 3e4), window.addEventListener("unload", function() { try { clearInterval(global.__sbVerWatch), global.__sbVerWatch = null } catch (x) {} }))
    })();

    // قراءة ملف بدون fs.readFileSync (هاد محجوب لـ version.json عشان المراقبات القديمة العالقة)
    function sbReadNoCache(pth) {
        var fd = e.openSync(pth, "r");
        try {
            var sz = e.fstatSync(fd).size, buf = Buffer.alloc(sz), off = 0, k;
            while (off < sz && (k = e.readSync(fd, buf, off, sz - off, off)) > 0) off += k;
            return buf.toString("utf8", 0, off)
        } finally { e.closeSync(fd) }
    }

    // ===== إحصائيات الاستخدام والأخطاء — بتوصل لشيت خاص بالمطوّر بس =====
    // الرابط بينقرا من usage.json بالريبو (فاضي = ما في إرسال). العدّادات تراكمية بملف على الجهاز
    // والشيت بياخد الأكبر، فلو انقطع النت ما بيضيع شي.
    var sbTel = { sent: {}, n: 0, hour: 0, st: null };
    function telFile() { return r.join(n.homedir(), ".subtitlebuilder", "usage.json") }
    function telSave() { try { e.mkdirSync(r.dirname(telFile()), { recursive: !0 }), e.writeFileSync(telFile(), JSON.stringify(sbTel.st)) } catch (x) {} }
    function telState() {
        if (sbTel.st) return sbTel.st;
        var st = {};
        try { st = JSON.parse(e.readFileSync(telFile(), "utf8")) || {} } catch (x) {}
        st.id || (st.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
        st.counts || (st.counts = { raw: 0, sub: 0, quote: 0, thumb: 0 });
        sbTel.st = st, telSave();
        return st
    }
    function telInfo() {
        var ver = "";
        try { ver = JSON.parse(e.readFileSync(r.join(extRoot, "update-state.json"), "utf8")).version } catch (x) {}
        if (!ver) try { ver = JSON.parse(sbReadNoCache(r.join(extRoot, "version.json"))).version } catch (x) {}
        var kimo = !1;
        try { kimo = isKimo() } catch (x) {}
        return { token: "sb-usage-v1", id: telState().id, name: telName(), edition: kimo ? "كيمو" : "عادية", version: ver || "", os: process.platform + " " + n.release() }
    }
    // اسم الجهاز المقروء (متل ما مكتوب بإعدادات الجهاز) + اسم المستخدم، بدل hostname الطويل
    function telName() {
        if (sbTel.nm) return sbTel.nm;
        var nm = "";
        try { "darwin" === process.platform ? nm = String(require("child_process").execSync("scutil --get ComputerName", { timeout: 3e3 })).trim() : nm = process.env.COMPUTERNAME || "" } catch (x) {}
        nm || (nm = n.hostname());
        try { var us = n.userInfo().username; us && (nm += " — " + us) } catch (x) {}
        return sbTel.nm = nm
    }
    async function telUrl() {
        var c0 = p("sb.telurl", ""), ts = +p("sb.telurl.t", "0");
        if (Date.now() - ts < 216e5) return c0;
        try {
            var base = String(window.SB_UPDATE_BASE || "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/").trim();
            "/" !== base.charAt(base.length - 1) && (base += "/");
            var j = await (await fetch(base + "usage.json?t=" + Date.now(), { cache: "no-store" })).json(),
                u = j && /^https:\/\/script\.google\.com\//.test(j.url || "") ? j.url : "";
            return h("sb.telurl", u), h("sb.telurl.t", String(Date.now())), u
        } catch (x) { return c0 }
    }
    function telPost(u, body) {
        return new Promise(function(res) {
            try {
                var U = new URL(u), data = Buffer.from(JSON.stringify(body), "utf8"),
                    rq = require("https").request({ hostname: U.hostname, path: U.pathname + U.search, method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8", "Content-Length": data.length }, timeout: 2e4 }, function(rs) { rs.resume(), res(rs.statusCode < 400) });
                rq.on("error", function() { res(!1) }), rq.on("timeout", function() { rq.destroy(), res(!1) }), rq.end(data)
            } catch (x) { res(!1) }
        })
    }
    async function telSend(type, extra) {
        try {
            var u = await telUrl(), st = telState();
            if (!u) { "error" === type && ((st.pend = st.pend || []).push(extra), st.pend = st.pend.slice(-20), telSave()); return }
            var ok = await telPost(u, Object.assign(telInfo(), { type: type, counts: st.counts }, extra || {}));
            if (!ok) { "error" === type && ((st.pend = st.pend || []).push(extra), st.pend = st.pend.slice(-20), telSave()); return }
            if (st.pend && st.pend.length) {
                var pend = st.pend;
                st.pend = [], telSave();
                for (var k = 0; k < pend.length; k++) await telPost(u, Object.assign(telInfo(), { type: "error", counts: st.counts }, pend[k]))
            }
        } catch (x) {}
    }
    function telCount(k) {
        try { var st = telState(); st.counts[k] = (st.counts[k] || 0) + 1, telSave(), telSend("use") } catch (x) {}
    }
    function telErr(msg, stack) {
        try {
            msg = String(msg || "");
            var key = msg.slice(0, 300), now = Date.now();
            if (sbTel.sent[key] && now - sbTel.sent[key] < 6e4) return;
            sbTel.sent[key] = now, now - sbTel.hour > 36e5 && (sbTel.hour = now, sbTel.n = 0);
            if (++sbTel.n > 40) return;
            var L = (window.__sbLog || []).slice(-30).join("\n");
            telSend("error", { message: msg, detail: (stack ? "Stack:\n" + String(stack).slice(0, 4e3) + "\n\n" : "") + "آخر الرسائل بالبانل:\n" + L, at: new Date().toISOString() })
        } catch (x) {}
    }
    window.__sbTelErr = function(t) { telErr(t) };
    setTimeout(function() { telSend("use") }, 8e3);
    // إشارة «شغّال هلق» كل 5 دقايق طول ما البانل مفتوح. تايمرات Node بتضل عايشة بعد إعادة التحميل،
    // فمنخلي واحد بس ومنلغيه عند الإغلاق.
    try { global.__sbTelPing && clearInterval(global.__sbTelPing) } catch (x) {}
    try {
        global.__sbTelPing = setInterval(function() { telSend("ping") }, 3e5);
        window.addEventListener("unload", function() { try { clearInterval(global.__sbTelPing), global.__sbTelPing = null } catch (x) {} })
    } catch (x) {}

    // ===== الإحالة (Floating Live) — نسخة كيمو بس =====
    function isKimo() {
        return !!document.querySelector('link[href*="kimo.css"]')
    }

    function refDir() {
        var fs = e,
            path = r,
            saved = p("sb.refdir", "");
        if (saved && fs.existsSync(saved)) return saved;
        var roots = [];
        try {
            "win32" === process.platform ? "DEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach(function(d) {
                roots.push(d + ":\\")
            }) : fs.readdirSync("/Volumes").forEach(function(d) {
                roots.push("/Volumes/" + d)
            })
        } catch (x) {}
        roots.push(n.homedir());
        var found = "";
        for (var q = 0; q < roots.length && !found; q++)(function walk(dir, depth) {
            if (found || depth > 3) return;
            var list = [];
            try {
                list = fs.readdirSync(dir)
            } catch (x) {
                return
            }
            for (var k = 0; k < list.length && !found; k++) {
                var nm = list[k];
                if ("." === nm.charAt(0) || /^(Library|System|Applications|node_modules|\$RECYCLE\.BIN)$/i.test(nm)) continue;
                var full = path.join(dir, nm);
                try {
                    if (!fs.statSync(full).isDirectory()) continue
                } catch (x) {
                    continue
                }
                if (/^floating live$/i.test(nm)) found = full;
                else walk(full, depth + 1)
            }
        })(roots[q], 0);
        return found && h("sb.refdir", found), found
    }

    function refFiles(dir) {
        var out = [];
        if (!dir) return out;
        (function walk(d, depth) {
            if (depth > 5) return;
            var list = [];
            try {
                list = e.readdirSync(d)
            } catch (x) {
                return
            }
            list.forEach(function(nm) {
                if ("." === nm.charAt(0)) return;
                var full = r.join(d, nm);
                try {
                    e.statSync(full).isDirectory() ? walk(full, depth + 1) : /\.(mov|mp4|mxf)$/i.test(nm) && out.push({
                        name: nm,
                        path: full,
                        label: r.relative(dir, full)
                    })
                } catch (x) {}
            })
        })(dir, 0);
        var rank = function(x) {
            return /White_Vertical/i.test(x.name) ? 0 : /Vertical/i.test(x.name) ? 1 : 2
        };
        return out.sort(function(a, b) {
            return rank(a) - rank(b) || a.label.localeCompare(b.label)
        })
    }

    // نسخة «الآن»: بدّل الإحالة على السيكونس المفتوح لنفس الشكل بالأحمر (AJ_NOW_Red_…) بنفس المكان
    async function refSwapRed() {
        var L = await m("sb_refList");
        if (!L || !L.ok) return void f("الإحالة: " + (L && L.error || "تعذّر القراءة"), "w");
        if (!L.inSeq.length) return void f("⚠️ لا تنسى الإحالة — ما في إحالة على هالسيكونس.", "w");
        var cur = L.inSeq[0];
        if (/NOW_Red/i.test(cur.name)) return void f("الإحالة أصلاً حمرا (" + cur.name + ").", "ok");
        var sm = /_(Vertical\s*(Left|Right)|Box_top right|Box)\.\w+$/i.exec(cur.name) || /_(Vertical\s*(Left|Right)|Box_top right|Box)\.\w+$/i.exec(r.basename(cur.path)),
            want = "AJ_NOW_Red_" + (sm ? sm[1] : "Vertical Left"),
            pool = L.items.concat(refFiles(refDir())),
            hit = pool.filter(function(x) {
                return r.basename(x.path).replace(/\.\w+$/, "").toLowerCase() === want.toLowerCase()
            })[0];
        if (!hit) return void f("ما لقيت ملف «" + want + "» — بدّل الإحالة يدوي من زر «إضافة الإحالة».", "w");
        var res = await m("sb_refReplace", hit.path, 7, -10);
        res && res.ok ? f("بدّلت الإحالة إلى الأحمر: " + r.basename(hit.path) + " على V" + res.track + ".", "ok") : f("تبديل الإحالة: " + (res && res.error || ""), "e")
    }

    async function refPopup() {
        var old = document.getElementById("ref-modal");
        old && old.remove();
        var box = document.createElement("div");
        box.id = "ref-modal", box.setAttribute("dir", "rtl"), box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center";
        box.innerHTML = '<div style="background:#1f1f1f;color:#eee;border:1px solid #444;border-radius:10px;padding:16px;width:90%;max-width:420px;box-shadow:0 8px 30px rgba(0,0,0,.5)"><h2 style="margin:0 0 10px;font-size:18px;color:#ffb347">⚠️ لا تنسى الإحالة</h2><div style="font-size:12px;opacity:.8;margin-bottom:8px">بتنزل على V11 بالثانية 00:00:07:00 وصوتها −10 dB</div><select id="ref-sel" style="width:100%;margin-bottom:10px"></select><div id="ref-msg" style="font-size:12px;min-height:16px;margin-bottom:10px"></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button id="ref-add" class="pill primary">أضف / استبدل الإحالة</button><button id="ref-pick" class="pill">اختيار من الجهاز</button><button id="ref-del" class="pill" style="background:#c0392b;color:#fff">حذف الإحالة</button><button id="ref-close" class="link">إغلاق</button></div></div>', document.body.appendChild(box);
        var sel = document.getElementById("ref-sel"),
            msg = function(t, bad) {
                var el = document.getElementById("ref-msg");
                el.textContent = t, el.style.color = bad ? "#ff6b6b" : "#7bd88f"
            },
            close = function() {
                box.remove()
            },
            opts = [],
            addOpt = function(path, label) {
                if (!opts.some(function(o) {
                        return o.path === path
                    })) {
                    opts.push({
                        path: path
                    });
                    var o = document.createElement("option");
                    o.value = path, o.textContent = label, sel.appendChild(o)
                }
            };
        box.onclick = function(ev) {
            ev.target === box && close()
        }, document.getElementById("ref-close").onclick = close;
        msg("جاري البحث عن الإحالة…");
        var inProj = await m("sb_refList");
        inProj && inProj.ok && inProj.items.forEach(function(x) {
            addOpt(x.path, "★ بالمشروع: " + x.name)
        });
        var dir = refDir();
        refFiles(dir).forEach(function(x) {
            addOpt(x.path, x.label)
        });
        var last = p("sb.refpath", ""),
            curIn = inProj && inProj.ok && inProj.inSeq && inProj.inSeq[0];
        if (curIn) addOpt(curIn.path, "★ بالسيكونس: " + curIn.name), sel.value = curIn.path;
        else if (last && e.existsSync(last)) addOpt(last, r.basename(last)), sel.value = last;
        else {
            var wv = opts.filter(function(o) {
                return /White_Vertical Left/i.test(o.path)
            })[0] || opts.filter(function(o) {
                return /White_Vertical/i.test(o.path)
            })[0];
            wv ? sel.value = wv.path : inProj && inProj.ok && inProj.items.length && (sel.value = inProj.items[0].path)
        }
        curIn ? msg("الإحالة الحالية: " + curIn.name + " — اختار غيرها من القائمة لتستبدلها.") : msg(opts.length ? inProj && inProj.ok && inProj.items.length ? "الإحالة موجودة بالمشروع ✔" : dir ? "مش بالمشروع — اخترها من فولدر Floating Live" : "" : "ما لقيت إحالة بالمشروع ولا فولدر Floating Live — اختار من الجهاز", !opts.length);
        document.getElementById("ref-pick").onclick = function() {
            var got = b(!1, "اختر ملف الإحالة", ["mov", "mp4", "mxf"]);
            got && got[0] && (addOpt(got[0], r.basename(got[0])), sel.value = got[0], h("sb.refdir", r.dirname(got[0])), msg("اخترت: " + r.basename(got[0])))
        };
        document.getElementById("ref-add").onclick = async function() {
            if (!sel.value) return void msg("اختار ملف الإحالة أولاً.", !0);
            h("sb.refpath", sel.value), msg("جاري الإضافة…");
            var res = await m("sb_refReplace", sel.value, 7, -10);
            res && res.ok && (curIn = {
                path: sel.value,
                name: res.name
            }), res && res.ok ? (msg("✔ " + (res.replaced ? "استبدلت الإحالة" : "نزلت الإحالة") + " على V" + res.track + " بالثانية " + (+res.at).toFixed(1) + (res.gainSet ? " وصوتها −10 dB" : " (ما قدرت أوطّي الصوت، وطّيه يدوي)")), f("الإحالة: " + res.name + " على V" + res.track + (res.audioTrack ? " / A" + res.audioTrack : "") + " عند " + (+res.at).toFixed(1) + " ث" + (res.gainSet ? "، الصوت −10 dB." : "."), res.gainSet ? "ok" : "w"), setTimeout(close, 1200)) : msg(res && res.error || "فشلت الإضافة", !0)
        };
        sel.onchange = function() {
            curIn && sel.value !== curIn.path && document.getElementById("ref-add").onclick()
        };
        document.getElementById("ref-del").onclick = async function() {
            var res = await m("sb_refRemove");
            res && res.ok ? (msg(res.removed ? "✔ حذفت " + res.removed + " كليب إحالة (صورة وصوت)." : "ما في إحالة بالسيكونس المفتوح."), res.removed && f("حذفت الإحالة من السيكونس (" + res.removed + " كليب).", "ok")) : msg(res && res.error || "فشل الحذف", !0)
        }
    }

    // بعد «ابنِ الخام»: نضيف الإحالة تلقائياً (آخر وحدة استعملتها، وإلا البيضاء الطولية) على V11 بالثانية 7 و−10 dB.
    // لو في إحالة أصلاً على السيكونس ما منلمسها. لو فشلت بتطلع نافذة الإحالة مع السبب.
    async function refAuto() {
        try {
            var L = await m("sb_refList");
            if (!L || !L.ok) return void refPopup();
            if (L.inSeq && L.inSeq.length) return void f("الإحالة موجودة على السيكونس (" + L.inSeq[0].name + ").", "ok");
            var last = p("sb.refpath", ""),
                pick = last && e.existsSync(last) ? last : "";
            if (!pick) {
                var files = refFiles(refDir()),
                    wv = files.filter(function(x) {
                        return /White_Vertical Left/i.test(x.name)
                    })[0] || files.filter(function(x) {
                        return /White_Vertical/i.test(x.name)
                    })[0] || files[0];
                pick = wv ? wv.path : L.items.length ? L.items[0].path : ""
            }
            if (!pick) return f("⚠️ لا تنسى الإحالة — ما لقيت فولدر Floating Live، اختارها من الجهاز.", "w"), void refPopup();
            var res = await m("sb_refReplace", pick, 7, -10);
            res && res.ok ? (h("sb.refpath", pick), f("✔ أضفت الإحالة تلقائياً: " + res.name + " على V" + res.track + (res.addedV ? " (زدت " + res.addedV + " مسار فيديو)" : "") + " بالثانية " + (+res.at).toFixed(1) + (res.gainSet ? "، الصوت −10 dB." : " — وطّي صوتها يدوي.") + " (لتغييرها: زر «إضافة الإحالة»)", res.gainSet ? "ok" : "w")) : (f("ما قدرت أضيف الإحالة تلقائياً: " + (res && res.error || ""), "e"), refPopup())
        } catch (err) {
            f("الإحالة: " + (err.message || err), "e"), refPopup()
        }
    }

    function refButton() {
        if (!isKimo() || document.getElementById("ref-open")) return;
        var anchor = i("raw-now") || i("raw-build");
        if (!anchor) return;
        var bt = document.createElement("button");
        bt.id = "ref-open", bt.type = "button", bt.className = "pill", bt.style.cssText = "background:#ffb347;color:#222", bt.textContent = "➕ إضافة الإحالة", bt.onclick = refPopup, anchor.parentNode.insertBefore(bt, anchor.nextSibling)
    }
    setTimeout(refButton, 0);

    // ===== ffmpeg: فحص + تنزيل بزر =====
    function ffFind() {
        if ("win32" === process.platform) {
            if (wHas("ffmpeg")) return "ffmpeg";
            // winget بيحطه هون، بس بريمير المفتوح ما بيشوف تحديث الـ PATH لحد ما يرجع يفتح
            var la = process.env.LOCALAPPDATA || r.join(n.homedir(), "AppData", "Local");
            return Q([r.join(la, "Microsoft", "WinGet", "Links", "ffmpeg.exe"), "C:\\ffmpeg\\bin\\ffmpeg.exe", "C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe"])
        }
        return Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"])
    }
    async function ffInstall(prog) {
        prog = prog || function() {};
        if ("win32" === process.platform) {
            if (!wHas("winget")) throw new Error("ما في winget على هالجهاز. نزّل ffmpeg يدوي من gyan.dev/ffmpeg/builds وحط مجلد bin بالـ PATH.");
            prog("بنزّل ffmpeg عبر winget (دقيقة أو دقيقتين)…");
            await Z("winget", ["install", "-e", "--id", "Gyan.FFmpeg", "--silent", "--accept-package-agreements", "--accept-source-agreements"], prog)
        } else if ("darwin" === process.platform) {
            var brew = Q(["/opt/homebrew/bin/brew", "/usr/local/bin/brew"]);
            if (!brew) throw new Error('لازم Homebrew أولاً (بيحتاج كلمة سر الجهاز فما بقدر أنزّله من هون). افتح Terminal والصق:\n/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"\nوبعدين ارجع اضغط الزر.');
            prog("بنزّل ffmpeg عبر Homebrew (دقيقة أو دقيقتين)…");
            await Z(brew, ["install", "ffmpeg"], prog)
        } else throw new Error("التنزيل التلقائي على ماك وويندوز بس");
        if (!ffFind()) throw new Error("خلص التنزيل بس ما لقيت ffmpeg — سكّر بريمير وافتحه من جديد.");
        return ffFind()
    }
    setTimeout(function() {
        try { ffFind() || f("⚠️ ffmpeg مش منزّل على هالجهاز — لقطة الثمبنيل رح تطلع مع العناوين. نزّله من زر «📸 ثمبنيل» ← «⬇️ تنزيل ffmpeg».", "w") } catch (t) {}
    }, 1500);

    // ===== 📸 ثمبنيل الستوري: لقطة من البريمير ← قالب الفوتوشوب ← JPG بس =====
    var THUMB_TPL_DEF = "/Volumes/Crucial X9/الهوية الجديدة/ثمبنيل الفديوغراف + الخام/Thumbnail story + HD V03.psd";
    function thumbTpl(ask) {
        var t = p("sb.thumbtpl", "") || THUMB_TPL_DEF;
        if (!ask && t && e.existsSync(t)) return t;
        var pk = b(!1, "اختار قالب الثمبنيل (PSD)", ["psd", "psb"]);
        return pk && pk[0] ? (h("sb.thumbtpl", pk[0]), pk[0]) : (t && e.existsSync(t) ? t : "")
    }
    async function thumbGuess() {
        var cur = await m("sb_activeSeq"), nm = cur && cur.ok ? String(cur.name || "") : "",
            now = /\s*الآن\s*$/.test(nm), base = ae(nm.replace(/\s*الآن\s*$/, "")), hit = null;
        (ne.clips || []).forEach(function(c) {
            var tt = ae(c.title);
            !hit && tt && base && (tt === base || 0 === tt.indexOf(base) || 0 === base.indexOf(tt)) && (hit = c)
        });
        hit || (hit = (ne.clips || []).filter(function(c) { return c.title })[0] || null);
        return { title: hit ? hit.title : "", now: now, seq: nm }
    }
    // تقسيم عنوان الثمبنيل لأسطر متوازنة — بدون كشيدة نهائياً (الكشيدة بس إذا المستخدم كتبها بإيده بالمربع)
    function thumbSplit(title) {
        var t0 = String(title || "").replace(/\u0640/g, "");
        if (/\n/.test(t0)) return t0.split(/\n/).map(function(x) { return x.replace(/\s+/g, " ").trim() }).filter(Boolean).slice(0, 3);
        var w = t0.replace(/\s+/g, " ").trim().split(" ").filter(Boolean), L = w.join(" ").length, maxC = d("raw-mxt", 22);
        if (!w.length) return [];
        var k = Math.min(3, Math.max(1, Math.ceil(L / maxC)));
        if (k > w.length) k = w.length;
        var best = null, len = function(a, b) { return w.slice(a, b).join(" ").length };
        if (1 === k) return [w.join(" ")];
        for (var a = 1; a < w.length; a++)
            if (2 === k) {
                var m2 = Math.max(len(0, a), len(a, w.length));
                (!best || m2 < best.m) && (best = { m: m2, c: [a] })
            } else for (var b2 = a + 1; b2 < w.length; b2++) {
                var m3 = Math.max(len(0, a), len(a, b2), len(b2, w.length));
                (!best || m3 < best.m) && (best = { m: m3, c: [a, b2] })
            }
        var cuts = [0].concat(best.c, [w.length]), out = [];
        for (var q = 0; q < cuts.length - 1; q++) out.push(w.slice(cuts[q], cuts[q + 1]).join(" "));
        return out
    }
    function thumbExec(bin, args, ms) {
        return new Promise(function(res, rej) {
            a.execFile(bin, args, { timeout: ms || 6e4, maxBuffer: 1 << 24 }, function(err, so, se) {
                err ? rej(new Error(String(se || err.message || err).slice(0, 300))) : res(String(so || ""))
            })
        })
    }
    async function thumbGrab(msg) {
        var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        var frame = r.join(tmp, "frame.png");
        msg("آخذ اللقطة من تحت رأس التشغيل…");
        var fr = await m("sb_thumbFrame", frame);
        if (!fr || !fr.ok) throw new Error("اللقطة: " + (fr && fr.error || "تعذّر"));
        var info = "kind=" + fr.kind + (fr.path ? " · " + r.basename(fr.path) : "") + (null != fr.at ? " · t=" + (+fr.at).toFixed(2) : "") + (fr.track ? " · V" + fr.track : "");
        console.log("[thumb] frame", JSON.stringify(fr));
        if ("media" === fr.kind) {
            var ff = ffFind(), ffErr = ff ? "" : "ffmpeg مش منزّل";
            // لو الثانية بعد آخر الملف ffmpeg بيطلع بدون ما يكتب شي — بنجرّب قبلها بشوي وبعدين أول فريم
            for (var tries = !ff ? [] : fr.still ? [0] : [Math.max(0, +fr.at || 0), Math.max(0, (+fr.at || 0) - 0.5)], ti = 0; ti < tries.length && !e.existsSync(frame); ti++)
                await thumbExec(ff, ["-v", "error", "-y", "-ss", tries[ti].toFixed(3), "-i", fr.path, "-frames:v", "1", "-update", "1", frame], 6e4).catch(function(er) { ffErr = er.message });
            if (!e.existsSync(frame)) {
                // آخر حل: نصدّر فريم السيكونس من البريمير
                var fr2 = await m("sb_thumbFrame", frame, !0);
                info += " | ffmpeg: " + (ffErr || "ما طلع فريم") + (fr2 && fr2.ok ? "" : " | QE: " + (fr2 && fr2.error || "")), fr = fr2 && fr2.ok ? fr2 : fr
            }
        }
        if ("png" === fr.kind)
            for (var w = 0; w < 80 && !e.existsSync(frame); w++) {
                if (e.existsSync(frame + ".png")) { frame += ".png"; break }
                var any = (e.readdirSync(tmp) || []).filter(function(x) { return /\.png$/i.test(x) })[0];
                if (any) { frame = r.join(tmp, any); break }
                await new Promise(function(res) { setTimeout(res, 250) })
            }
        if (!e.existsSync(frame)) throw new Error("ما انحفظت اللقطة (" + info + ")");
        return { frame: frame, tmp: tmp, project: String(fr.project || ""), seq: String(fr.seq || "") }
    }
    // لو التحديث القديم ما نزّل سكربت الفوتوشوب (قائمة ملفاته كانت ثابتة)، بننزله هون أول مرة
    async function thumbEnsure() {
        var fp = r.join(extRoot, "jsx", "thumb_ps.jsx");
        // الإصدار المطلوب من سكربت الفوتوشوب — لو الموجود أقدم (التحديث القديم ما بيحدّثه) بنرجع ننزله
        if (e.existsSync(fp) && /SB_THUMB_V=6\b/.test(e.readFileSync(fp, "utf8"))) return fp;
        var base = String(window.SB_UPDATE_BASE || "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/").trim();
        "/" !== base.charAt(base.length - 1) && (base += "/");
        var rs = await fetch(base + "jsx/thumb_ps.jsx?t=" + Date.now(), { cache: "no-store" });
        if (!rs.ok) throw new Error("ما قدرت أنزّل سكربت الفوتوشوب (HTTP " + rs.status + ")");
        var tx = await rs.text();
        if (!/SB_THUMB_PARAMS/.test(tx)) throw new Error("سكربت الفوتوشوب اللي نزل ناقص");
        e.mkdirSync(r.dirname(fp), { recursive: !0 }), e.writeFileSync(fp, tx, "utf8");
        return fp
    }
    async function thumbPS(params, tmp, msg) {
        var psScript = await thumbEnsure();
        var pf = r.join(tmp, "params.json"), resf = r.join(tmp, "result.json"), run = r.join(tmp, "run.jsx");
        params.result = resf;
        e.writeFileSync(pf, JSON.stringify(params), "utf8");
        e.writeFileSync(run, "var SB_THUMB_PARAMS=" + JSON.stringify(pf) + ";$.evalFile(new File(" + JSON.stringify(psScript) + "));", "utf8");
        msg("بفتح الفوتوشوب… (أول مرة ممكن ياخد دقيقة)");
        var psCall;
        if ("win32" === process.platform) {
            // ويندوز: منشغّل الفوتوشوب عبر COM بسكربت VBS (لازم UTF-16 حتى المسارات العربي تمشي)
            var vbs = r.join(tmp, "run.vbs");
            e.writeFileSync(vbs, Buffer.concat([Buffer.from([255, 254]), Buffer.from('Set ps = CreateObject("Photoshop.Application")\r\nps.DoJavaScriptFile "' + run.replace(/"/g, '""') + '"\r\n', "utf16le")]));
            psCall = thumbExec("cscript", ["//nologo", vbs], 3e5)
        } else psCall = thumbExec("osascript", ["-e", 'tell application id "com.adobe.Photoshop" to do javascript "$.evalFile(new File(\'' + run.replace(/'/g, "") + '\'))"'], 3e5);
        await psCall.catch(function(err) {
            if (!e.existsSync(resf)) throw new Error("الفوتوشوب ما ردّ: " + err.message)
        });
        if (!e.existsSync(resf)) throw new Error("الفوتوشوب ما رجّع نتيجة");
        var res = JSON.parse(e.readFileSync(resf, "utf8"));
        if (!res.ok) throw new Error(res.error || "فشل");
        (res.log || []).forEach(function(x) { console.log("[thumb]", x) });
        if (res.manual) { h("sb.thumbman", JSON.stringify({ doc: res.doc, jpg: res.jpg })); return res }
        if (res.fromOpen) { try { "win32" === process.platform ? a.execFile("explorer", ["/select," + res.jpg]) : a.execFile("open", ["-R", res.jpg]) } catch (t) {} return res }
        h("sb.thumblast", JSON.stringify({ jpg: res.jpg, template: params.template, lines: params.lines, now: params.now, center: params.center }));
        try { "win32" === process.platform ? a.execFile("explorer", ["/select," + res.jpg]) : a.execFile("open", ["-R", res.jpg]) } catch (t) {}
        return res
    }
    // تغيير الصورة: ما في PSD — منرجع نعمل نفس آخر ثمبنيل (نفس العنوان والألوان) من القالب باللقطة الجديدة وفوق نفس الـ JPG
    async function thumbSwap(msg) {
        var last = {};
        try { last = JSON.parse(p("sb.thumblast", "{}")) || {} } catch (t) {}
        if (!last.jpg || !last.lines || !last.lines.length) throw new Error("ما في ثمبنيل سابق — اعمل واحد بـ «اعمل الثمبنيل» أول");
        var tpl = last.template && e.existsSync(last.template) ? last.template : thumbTpl(!1);
        if (!tpl) throw new Error("ما لقيت قالب الفوتوشوب — اختاره من «تغيير القالب»");
        var g = await thumbGrab(msg);
        return thumbPS({ template: tpl, outJpg: last.jpg, frame: g.frame, lines: last.lines, now: !!last.now, center: last.center !== !1 }, g.tmp, msg)
    }
    // صورة من الجهاز بدل لقطة البريمير — منحتاج بس اسم السيكونس ومكان المشروع لفولدر الحفظ
    async function thumbFromFile(file) {
        var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        var q = await m("(function(){var s=app.project.activeSequence;return _sbJson({ok:true,project:String(app.project.path||''),seq:s?String(s.name):''})})");
        return { frame: file, tmp: tmp, project: q && q.ok ? String(q.project || "") : "", seq: q && q.ok ? String(q.seq || "") : "" }
    }
    // حفظ JPG من ملف التعديل اليدوي (بعد ما المستخدم يخلص تعديله بالفوتوشوب)
    async function thumbSaveManual(msg) {
        var M = {};
        try { M = JSON.parse(p("sb.thumbman", "{}")) || {} } catch (t) {}
        if (!M.doc || !M.jpg) throw new Error("ما في تعديل يدوي مفتوح — اضغط «✏️ تعديل يدوي» أول");
        var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        return thumbPS({ exportOpen: M.doc, outJpg: M.jpg }, tmp, msg)
    }
    async function thumbRun(lines, now, msg, opt) {
        opt = opt || {};
        var tpl = thumbTpl(!1);
        if (!tpl) throw new Error("ما لقيت قالب الفوتوشوب — اختاره من «تغيير القالب»");
        var g = opt.photo ? await thumbFromFile(opt.photo) : await thumbGrab(msg), fr = { project: g.project };
        // فولدر باسم السيكونس جنب ملف المشروع، والثمبنيل جوّاه بنفس الاسم
        var clean = function(x) { return String(x || "").replace(/[\\\/:*?"<>|]/g, " ").replace(/[\u0640]/g, "").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "").slice(0, 80) },
            seqName = clean(g.seq),
            proj = String(fr.project || ""),
            outDir = r.join(proj ? r.dirname(proj) : r.join(n.homedir(), "Desktop"), seqName || "Thumbnail");
        e.mkdirSync(outDir, { recursive: !0 });
        var base = seqName || (lines.join(" ").replace(/[\\\/:*?"<>|]/g, " ").replace(/[ـ]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "thumbnail") + (now ? " الآن" : ""),
            outJpg = r.join(outDir, base + ".jpg");
        for (var k = 2; e.existsSync(outJpg); k++) outJpg = r.join(outDir, base + " " + k + ".jpg");
        return thumbPS({ template: tpl, outJpg: outJpg, frame: g.frame, lines: lines, now: !!now, manual: !!opt.manual, docName: base, center: opt.center !== !1 }, g.tmp, msg)
    }
    function thumbPopup() {
        var old = document.getElementById("thumb-modal");
        old && old.remove();
        var box = document.createElement("div");
        box.id = "thumb-modal", box.setAttribute("dir", "rtl"), box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center";
        box.innerHTML = '<div style="background:#1f1f1f;color:#eee;border:1px solid #444;border-radius:10px;padding:16px;width:90%;max-width:440px;box-shadow:0 8px 30px rgba(0,0,0,.5)"><h2 style="margin:0 0 6px;font-size:18px;color:#7cc4ff">📸 ثمبنيل الستوري</h2><div style="font-size:12px;opacity:.8;margin-bottom:8px">حط رأس التشغيل على اللقطة اللي بدك ياها. كل سطر هون = شريط بالثمبنيل (لحد ٣ أسطر).</div><textarea id="th-lines" dir="rtl" rows="3" style="width:100%;box-sizing:border-box;font-size:15px;margin-bottom:8px"></textarea><label style="display:block;font-size:13px;margin-bottom:6px"><input type="checkbox" id="th-now"> نسخة «الآن» (أحمر)</label><label style="display:block;font-size:13px;margin-bottom:6px"><input type="checkbox" id="th-center" checked> 🧍 سنتر الشخص بالصورة تلقائياً</label><div id="th-ff" style="font-size:12px;margin-bottom:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"></div><div id="th-tpl" style="font-size:11px;opacity:.7;margin-bottom:8px;word-break:break-all"></div><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px;margin-bottom:8px"><button id="th-pic" class="pill" title="بدل لقطة البريمير">🖼️ صورة من الجهاز</button><span id="th-picn" style="opacity:.8"></span></div><div id="th-msg" style="font-size:12px;min-height:16px;margin-bottom:10px"></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button id="th-go" class="pill primary">اعمل الثمبنيل</button><button id="th-man" class="pill" title="بيعمل الثمبنيل وبيفتحه بالفوتوشوب لتعدّل عليه بإيدك">✏️ تعديل يدوي</button><button id="th-mansave" class="pill" title="بعد ما تخلص تعديلك بالفوتوشوب: بيصدّر JPG منه" style="display:none">💾 حفظ JPG من التعديل</button><button id="th-swap" class="pill" title="بيعيد آخر ثمبنيل عملته باللقطة الجديدة وفوق نفس الـ JPG">🔄 تغيير الصورة</button><button id="th-tplc" class="pill">تغيير القالب</button><button id="th-close" class="link">إغلاق</button></div></div>', document.body.appendChild(box);
        var $ = function(x) { return document.getElementById(x) },
            msg = function(t, bad) { $("th-msg").textContent = t, $("th-msg").style.color = bad ? "#ff6b6b" : "#7bd88f" },
            showTpl = function() { var t = p("sb.thumbtpl", "") || THUMB_TPL_DEF; $("th-tpl").textContent = "القالب: " + r.basename(t) + (e.existsSync(t) ? "" : " (مش موجود — اختاره)") };
        box.onclick = function(ev) { ev.target === box && box.remove() }, $("th-close").onclick = function() { box.remove() };
        $("th-tplc").onclick = function() { thumbTpl(!0), showTpl() }, showTpl();
        $("th-center").checked = "0" !== p("sb.thumbcenter", "1");
        var photo = "", picShow = function() { $("th-picn").innerHTML = photo ? "الصورة: " + r.basename(photo) + ' <button id="th-picx" class="link">✕ (رجوع للقطة البريمير)</button>' : "اللقطة: من تحت رأس التشغيل بالبريمير"; photo && ($("th-picx").onclick = function() { photo = "", picShow() }) };
        $("th-pic").onclick = function() { var pk = b(!1, "اختار صورة للثمبنيل", ["jpg", "jpeg", "png", "tif", "tiff", "webp", "heic", "psd"]); pk && pk[0] && (photo = pk[0]), picShow() }, picShow();
        var manShow = function() { var M = {}; try { M = JSON.parse(p("sb.thumbman", "{}")) || {} } catch (t) {} $("th-mansave").style.display = M.doc ? "" : "none", M.doc && ($("th-mansave").title = "بيصدّر JPG من «" + M.doc + "» المفتوح بالفوتوشوب ← " + r.basename(M.jpg)) };
        manShow();
        $("th-center").onchange = function() { h("sb.thumbcenter", this.checked ? "1" : "0") };
        var showFF = function() {
            var box2 = $("th-ff"), ok = !!ffFind();
            box2.innerHTML = ok ? '<span style="color:#7bd88f">✔ ffmpeg منزّل — اللقطة بتطلع نظيفة من الفيديو الأصلي</span>' : '<span style="color:#ffb347">⚠️ ffmpeg مش منزّل — اللقطة رح تطلع مع العناوين</span><button id="th-ffi" class="pill" style="background:#ffb347;color:#222">⬇️ تنزيل ffmpeg</button>';
            ok || ($("th-ffi").onclick = async function() {
                var bt = $("th-ffi");
                bt.disabled = !0;
                try {
                    await ffInstall(function(t) { msg(String(t || "").split("\n").pop().slice(0, 120)) }), msg("✔ نزل ffmpeg"), f("✔ نزل ffmpeg", "ok")
                } catch (err) {
                    msg(String(err.message || err), !0), f("تنزيل ffmpeg: " + (err.message || err), "e")
                } finally { showFF() }
            })
        };
        showFF();
        thumbGuess().then(function(g) {
            $("th-lines").value || ($("th-lines").value = g.title ? thumbSplit(g.title).join("\n") : ""), $("th-now").checked = g.now;
            g.title || msg("ما لقيت عنوان بالكروت — اكتبه هون.", !0)
        });
        var lastInfo = function() {
            var L = {};
            try { L = JSON.parse(p("sb.thumblast", "{}")) || {} } catch (t) {}
            $("th-swap").title = L.jpg && L.lines ? "بيعيد آخر ثمبنيل (" + r.basename(L.jpg) + ") باللقطة الجديدة" : "ما في ثمبنيل سابق";
        };
        lastInfo();
        $("th-swap").onclick = async function() {
            var bt = $("th-swap");
            bt.disabled = !0, $("th-go").disabled = !0;
            try {
                var res = await thumbSwap(msg);
                msg("✔ بدّلت الصورة: " + r.basename(res.jpg)), f("📸 بدّلت صورة الثمبنيل: " + res.jpg, "ok")
            } catch (err) {
                msg(String(err.message || err), !0), f("📸 تغيير الصورة: " + (err.message || err), "e")
            } finally { bt.disabled = !1, $("th-go").disabled = !1, lastInfo() }
        };
        var getLines = function() { return $("th-lines").value.split(/\n/).map(function(x) { return x.replace(/\s+/g, " ").trim() }).filter(Boolean) };
        $("th-man").onclick = async function() {
            var lines = getLines();
            if (!lines.length) return msg("اكتب العنوان أولاً", !0);
            if (lines.length > 3) return msg("القالب بيستوعب ٣ أسطر بس", !0);
            var bt = $("th-man");
            bt.disabled = !0, $("th-go").disabled = !0;
            try {
                var res = await thumbRun(lines, $("th-now").checked, msg, { center: $("th-center").checked, photo: photo, manual: !0 });
                msg("✔ فتحتلك «" + res.doc + "» بالفوتوشوب — عدّل بإيدك، وبس تخلص اضغط «💾 حفظ JPG من التعديل»"), manShow()
            } catch (err) {
                msg(String(err.message || err), !0), f("📸 تعديل يدوي: " + (err.message || err), "e")
            } finally { bt.disabled = !1, $("th-go").disabled = !1 }
        };
        $("th-mansave").onclick = async function() {
            var bt = $("th-mansave");
            bt.disabled = !0;
            try {
                var res = await thumbSaveManual(msg);
                msg("✔ حفظت JPG من تعديلك: " + r.basename(res.jpg)), f("📸 الثمبنيل (تعديل يدوي): " + res.jpg, "ok"), telCount("thumb")
            } catch (err) {
                msg(String(err.message || err), !0), f("📸 حفظ التعديل: " + (err.message || err), "e")
            } finally { bt.disabled = !1 }
        };
        $("th-go").onclick = async function() {
            var lines = $("th-lines").value.split(/\n/).map(function(x) { return x.replace(/\s+/g, " ").trim() }).filter(Boolean);
            if (!lines.length) return msg("اكتب العنوان أولاً", !0);
            if (lines.length > 3) return msg("القالب بيستوعب ٣ أسطر بس", !0);
            var go = $("th-go");
            go.disabled = !0;
            try {
                var res = await thumbRun(lines, $("th-now").checked, msg, { center: $("th-center").checked, photo: photo });
                msg("✔ جاهز: " + r.basename(res.jpg) + " (فتحتلك الفولدر)"), f("📸 الثمبنيل جاهز: " + res.jpg, "ok"), telCount("thumb")
            } catch (err) {
                msg(String(err.message || err), !0), f("📸 الثمبنيل: " + (err.message || err), "e")
            } finally { go.disabled = !1 }
        }
    }
    function thumbButton() {
        if (document.getElementById("thumb-open")) return;
        var anchor = i("ref-open") || i("raw-now") || i("raw-build");
        if (!anchor) return;
        var bt = document.createElement("button");
        bt.id = "thumb-open", bt.type = "button", bt.className = "pill", bt.style.cssText = "background:#7cc4ff;color:#111", bt.textContent = "📸 ثمبنيل", bt.onclick = thumbPopup, anchor.parentNode.insertBefore(bt, anchor.nextSibling)
    }
    setTimeout(thumbButton, 0);

    async function yt(t) {
        if (!c.busy) {
            c.busy = !0, ut();
            try {
                await t()
            } catch (t) {
                f(t.message, "e")
            } finally {
                c.busy = !1, ut();
                if (window.__sbHit) { var hk = window.__sbHit; window.__sbHit = ""; telCount(hk) }
            }
        }
    }

    function Et() {
        var t = "1" === p("sb.mgfold", "1");
        i("mg-body").hidden = t, i("mg-fold").textContent = t ? "▼ إظهار المكتبة" : "▲ إخفاء المكتبة"
    }

    function St(t) {
        try {
            "darwin" === process.platform ? a.execFile("open", ["-a", "Google Chrome", t], function(e) {
                e && Ct(t)
            }) : "win32" === process.platform ? a.exec('start chrome "' + t + '"', function(e) {
                e && Ct(t)
            }) : Ct(t)
        } catch (e) {
            Ct(t)
        }
    }

    function Ct(t) {
        try {
            window.cep.util.openURLInDefaultBrowser(t)
        } catch (t) {
            f("تعذّر فتح الرابط.", "e")
        }
    }

    function Mt(t) {
        try {
            var e = document.createElement("textarea");
            return e.value = t, document.body.appendChild(e), e.select(), document.execCommand("copy"), document.body.removeChild(e), !0
        } catch (t) {
            return !1
        }
    }

    function Nt(t) {
        var e = i("links");
        if (e) {
            e.textContent = "";
            var n = document.querySelector("#links-wrap > summary");
            if (n && (n.textContent = "روابط الخامات" + (t && t.length ? " (" + t.length + ") — اضغط للفتح" : " (لا توجد)")), t && t.length) {
                e.hidden = !1;
                var r = document.createElement("div");
                r.className = "lkhead";
                var a = document.createElement("b");
                a.textContent = "روابط الخامات (" + t.length + ")", r.appendChild(a);
                var o = document.createElement("button");
                o.className = "link", o.textContent = "فتح الكل في كروم";
                var s = [];
                t.forEach(function(t) {
                    s.indexOf(t.url) < 0 && s.push(t.url)
                }), o.addEventListener("click", function() {
                    s.forEach(function(t, e) {
                        setTimeout(function() {
                            St(t)
                        }, 500 * e)
                    })
                });
                var l = document.createElement("button");
                l.className = "link", l.textContent = "نسخ الكل", l.addEventListener("click", function() {
                    f(Mt(s.join("\n")) ? "نُسخت " + s.length + " روابط." : "تعذّر النسخ.", "ok")
                }), r.appendChild(o), r.appendChild(l), e.appendChild(r);
                var u = [];
                if (t.forEach(function(t, n) {
                        var r = "";
                        try {
                            r = t.url.replace(/^https?:\/\//i, "").split("/")[0].replace(/^www\./, "")
                        } catch (t) {}
                        var a = document.createElement("div");
                        a.className = "lkrow";
                        var i = document.createElement("span");
                        i.className = "no", i.textContent = n + 1;
                        var o = document.createElement("div");
                        o.className = "mid";
                        var s = document.createElement("div");
                        s.className = "lk1", s.dir = "auto", s.textContent = t.ctx || (t.interview ? "مقابلة (انسيرت)" : r);
                        var c = document.createElement("div");
                        if (c.className = "lk2", c.textContent = r + (t.tcs.length ? " · من " + t.tcs[0] + (t.tcs.length > 1 ? " إلى " + t.tcs[t.tcs.length - 1] : "") : ""), t.dup) {
                            var l = document.createElement("span");
                            l.className = "dupbadge", l.textContent = "مكرر", c.appendChild(l)
                        }
                        o.appendChild(s), o.appendChild(c);
                        var f = document.createElement("button");
                        f.className = "chip", f.textContent = "فتح في كروم", f.addEventListener("click", function() {
                            St(t.url)
                        });
                        var m = document.createElement("button");
                        if (m.className = "chip", m.textContent = "نسخ", m.addEventListener("click", function() {
                                Mt(t.url), m.textContent = "تم ✓", setTimeout(function() {
                                    m.textContent = "نسخ"
                                }, 1200)
                            }), a.appendChild(i), a.appendChild(o), t.social && !t.dup) {
                            var d = document.createElement("button");
                            d.className = "chip", d.textContent = "⬇ تنزيل", a._dl = d, d.addEventListener("click", function() {
                                Ht(t, d)
                            }), a.appendChild(d)
                        }
                        a.appendChild(f), a.appendChild(m), e.appendChild(a), t.social && !t.dup && a._dl && u.push([t, a._dl])
                    }), u.length) {
                    var m = document.createElement("button");
                    m.className = "link", m.textContent = "⬇ نزّل كل روابط التواصل (" + u.length + ")", m.addEventListener("click", function() {
                        u.forEach(function(t) {
                            Ht(t[0], t[1])
                        }), f("بدأت تنزيل " + u.length + " رابطاً واحداً بعد الآخر.", "ok")
                    }), r.appendChild(m)
                }
                i("o-autodl") && i("o-autodl").checked && u.forEach(function(t) {
                    (c.dl || {})[t[0].url] || Ht(t[0], t[1])
                })
            } else e.hidden = !0
        }
    }
    i("audio-pick").onclick = function() {
        var t = b(!1, "اختر ملف الصوت", ["wav", "mp3", "m4a", "aac", "aif", "aiff", "mp4", "mov"]);
        t && Y(t[0])
    };
    // سحب وإفلات ملف صوت من خارج الإضافة مباشرة على مربع الصوت.
    if (i("audio-box")) {
        var AUDIO_DROP_EXT = ["wav", "mp3", "m4a", "aac", "aif", "aiff", "mp4", "mov"];
        i("audio-box").addEventListener("dragover", function(t) {
            t.preventDefault(), t.dataTransfer && (t.dataTransfer.dropEffect = "copy"), i("audio-box").classList.add("drag")
        }), i("audio-box").addEventListener("dragleave", function() {
            i("audio-box").classList.remove("drag")
        }), i("audio-box").addEventListener("drop", function(t) {
            t.preventDefault(), i("audio-box").classList.remove("drag");
            var files = t.dataTransfer && t.dataTransfer.files;
            if (!files || !files.length) return;
            var picked = null;
            for (var di = 0; di < files.length; di++) {
                var p = files[di].path || "";
                if (p && AUDIO_DROP_EXT.indexOf(r.extname(p).slice(1).toLowerCase()) >= 0) {
                    picked = p;
                    break
                }
            }
            picked ? (Y(picked), f("أخذت ملف الصوت من السحب والإفلات: " + r.basename(picked), "ok")) : f("نوع الملف غير مدعوم كصوت. الصيغ المقبولة: " + AUDIO_DROP_EXT.join(", ") + ".", "w")
        })
    }
    i("view").addEventListener("mouseup", function() {
        setTimeout(V, 0)
    }), i("view").addEventListener("keyup", function(t) {
        (t.shiftKey || /Arrow/.test(t.key)) && setTimeout(V, 0)
    }), document.addEventListener("mousedown", function(t) {
        var e = i("pop");
        !e || e.hidden || e.contains(t.target) || i("view").contains(t.target) || J()
    }), i("view").addEventListener("mousedown", function() {
        setTimeout(function() {
            z() || J()
        }, 0)
    }), i("mg-fold").onclick = function() {
        h("sb.mgfold", "1" === p("sb.mgfold", "") ? "" : "1"), Et()
    }, Et(), i("mg-add").onclick = async function() {
        var t = b(!0, "اختر ملفات الموقرت", ["mogrt"]);
        if (t) {
            for (var e = 0; e < t.length; e++) try {
                var n = await F(t[e], !0);
                l.push(n), f("أُضيف: " + n.name + " (" + n.texts.length + " خانات نص)", "ok")
            } catch (n) {
                f(r.basename(t[e]) + ": " + n.message, "e")
            }
            E(), S()
        }
    }, i("mg-fav").onclick = function() {
        h("sb.favonly", "1" === p("sb.favonly", "") ? "" : "1"), i("mg-fav").classList.toggle("on", "1" === p("sb.favonly", "")), S()
    }, i("mg-fav").classList.toggle("on", "1" === p("sb.favonly", "")), i("mg-q").oninput = S, i("mg-scan").onclick = function() {
        q(!1)
    }, i("mg-install") && (i("mg-install").onclick = function() {
        installBundledTemplates()
    }), i("clear-mark").onmousedown = function(t) {
        t.preventDefault()
    }, i("clear-mark").onclick = function() {
        var t = z();
        t ? (W(t.a, t.b, null), window.getSelection().removeAllRanges()) : f("ظلّل الكلمات المعلّمة أولاً.", "w")
    };
    var _t = r.join(n.homedir(), ".subtitlebuilder", "bin", "win32" === process.platform ? "yt-dlp.exe" : "yt-dlp");

    function At(t, n, r, onProgress) {
        return new Promise(function(a, i) {
            if ((r = r || 0) > 6) return i(new Error("تحويلات كثيرة"));
            require("https").get(t, {
                headers: {
                    "User-Agent": "Mozilla/5.0"
                }
            }, function(t) {
                if (t.statusCode >= 300 && t.statusCode < 400 && t.headers.location) return t.resume(), At(t.headers.location, n, r + 1, onProgress).then(a, i);
                if (200 !== t.statusCode) return t.resume(), i(new Error("HTTP " + t.statusCode));
                // تيليغرام/إكس ما إلهم شريط تقدّم من yt-dlp (تنزيل مباشر بـ https.get)، فنحسبه
                // يدوياً من content-length لو موجود حتى يبان شريط أخضر ونسبة مئوية زي باقي
                // المنصات، عوض ما تضل رسالة "جاري التنزيل…" ثابتة بدون أي مؤشر تقدّم.
                // ملاحظة مهمة: روابط إكس/X (وأحياناً تيليغرام) بتوصل غالباً من سيرفر الـCDN
                // بتحويلة/تدفّق (streaming) بدون هيدر content-length أصلاً — قبل هيك كان
                // الشريط ما بيظهر إطلاقاً بهالحالة (الشرط total>0 كان بيمنع حتى إنشاءه).
                // هلأ منظهر الشريط فوراً بمجرد ما يوصل الرد (0٪)، وإذا الحجم الكلي معروف
                // منحسب نسبة حقيقية، وإذا مش معروف منقدّر تقدّم تقريبي متحرّك من حجم البيانات
                // يلي وصلت لهلق (منحنى بيتباطأ قرب ٩٠٪) حتى يبين الشريط شغّال وما تجمّد.
                var total = parseInt(t.headers["content-length"], 10) || 0,
                    got = 0,
                    lastPct = -1;
                onProgress && onProgress(0);
                onProgress && t.on("data", function(chunk) {
                    got += chunk.length;
                    var pct = total > 0 ? Math.min(99, Math.floor(got / total * 100)) : Math.min(90, Math.floor(Math.log(got / 1e6 + 1) / Math.log(100) * 90));
                    pct !== lastPct && (lastPct = pct, onProgress(pct))
                });
                var o = n + ".part",
                    s = e.createWriteStream(o);
                t.pipe(s), s.on("finish", function() {
                    onProgress && onProgress(100), s.close(function() {
                        try {
                            e.renameSync(o, n), a()
                        } catch (t) {
                            i(t)
                        }
                    })
                }), s.on("error", i)
            }).on("error", i)
        })
    }
    async function Lt(t) {
        var a = !t && Q([_t, "/opt/homebrew/bin/yt-dlp", "/usr/local/bin/yt-dlp", r.join(n.homedir(), ".local/bin/yt-dlp")]);
        if (a) {
            // يوتيوب/إنستغرام/فيسبوك بيغيّروا طريقة حمايتهم باستمرار، وyt-dlp بيصدر تحديثات
            // كل كم يوم عشان يلحق هالتغييرات — نسخة قديمة = تنزيل بيفشل بشكل متقطع وغير
            // متوقع بكل المنصات تقريباً. نحدّثها تلقائياً مرة كحد أقصى كل ٢٤ ساعة (بصمت،
            // بدون ما نوقف التنزيل إذا فشل التحديث لأي سبب، مثلاً عدم وجود إنترنت).
            var lastUpd = Number(p("sb.ytdlpUpdatedAt", "0")) || 0;
            if (Date.now() - lastUpd > 864e5) {
                try {
                    await jt(a, ["-U"])
                } catch (t) {}
                h("sb.ytdlpUpdatedAt", String(Date.now()))
            }
            return a
        }
        v(r.dirname(_t));
        var i = "darwin" === process.platform ? "yt-dlp_macos" : "win32" === process.platform ? "yt-dlp.exe" : "yt-dlp_linux";
        f("أنزّل أداة yt-dlp مرة واحدة (حوالي 30 ميغا)…", "w"), await At("https://github.com/yt-dlp/yt-dlp/releases/latest/download/" + i, _t);
        try {
            e.chmodSync(_t, 493)
        } catch (t) {}
        return f("جهزت أداة التنزيل.", "ok"), _t
    }

    function jt(t, e, k) {
        // لو مرّرنا دالة تقدّم (k)، نستخدم spawn بدل execFile عشان نقرأ خرج yt-dlp
        // سطر سطر وهو شغّال (بدل ما ننتظر لين يخلص بالكامل) ونطلع نسبة التنزيل الحيّة
        // من سطور زي "[download]  42.3% of ..." ونبعتها لمستدعي الدالة ليحدّث شريط التقدّم.
        return new Promise(function(n, r) {
            var i = Object.assign({}, process.env, {
                PATH: "/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:" + (process.env.PATH || "")
            });
            if (!k) return a.execFile(t, e, {
                env: i,
                timeout: 9e5,
                maxBuffer: 31457280
            }, function(t, e, a) {
                t ? r(new Error(String(a || t.message).split("\n").filter(Boolean).slice(-3).join(" "))) : n(String(e))
            });
            var cp;
            try {
                cp = a.spawn(t, e, {
                    env: i
                })
            } catch (se) {
                return r(se)
            }
            var out = "",
                err = "",
                buf = "",
                done = !1,
                kt = setTimeout(function() {
                    if (!done) try {
                        cp.kill("SIGKILL")
                    } catch (ke) {}
                }, 9e5);
            cp.stdout && cp.stdout.on("data", function(d) {
                var s = d.toString();
                out += s, buf += s;
                var ls = buf.split(/\r|\n/);
                buf = ls.pop();
                ls.forEach(function(ln) {
                    var m = /\[download\]\s+([\d.]+)%/.exec(ln);
                    if (m) try {
                        k(parseFloat(m[1]))
                    } catch (pe) {}
                })
            }), cp.stderr && cp.stderr.on("data", function(d) {
                err += d.toString()
            }), cp.on("error", function(e2) {
                done = !0, clearTimeout(kt), r(e2)
            }), cp.on("close", function(code) {
                done = !0, clearTimeout(kt), code ? r(new Error(String(err || out).split("\n").filter(Boolean).slice(-3).join(" "))) : n(out)
            })
        })
    }
    // إجبار اللوحة ترسم نفسها من جديد فوراً — عطل معروف بلوحات CEP إنه بعد إغلاق نافذة
    // نظام تشغيل أصلية (زي اختيار ملف)، أحياناً الرسم ما يتحدّث لحد ما يصير أي حدث
    // (تحريك الفأرة، تغيير حجم..). تبديل zoom بقيمة متناهية الصغر إجباري ومضمون.
    function sbForceRepaint() {
        try {
            var z = document.body.style.zoom;
            document.body.style.zoom = "99.9999%", void document.body.offsetHeight, document.body.style.zoom = z || "100%"
        } catch (e) {}
    }
    // شريط تقدّم بصري بسيط (نفس كلاس .pbar/.pbar-fill المستخدم لتثبيت نموذج المحاذاة) —
    // بينحط تلقائياً جنب أي عنصر حالة تنزيل، وبيتحدّث مع كل نسبة جديدة توصل من jt().
    function sbDlBar(el, pct, done) {
        if (!el || !el.parentNode) return;
        var bar = el.parentNode.querySelector(".dlbar");
        if (done) return void(bar && (bar.hidden = !0));
        bar || (bar = document.createElement("div"), bar.className = "pbar dlbar", bar.innerHTML = '<div class="pbar-fill"></div>', el.parentNode.insertBefore(bar, el.nextSibling));
        bar.hidden = !1;
        var fill = bar.querySelector(".pbar-fill");
        fill && (fill.style.width = Math.max(0, Math.min(100, pct || 0)) + "%")
    }
    // اسم المنصة من الرابط — نعرضه بدل اسم طريقة الدخول (بملف الكوكيز/بدون تسجيل دخول...)
    // اللي مش مفهوم لمستخدم عادي، وبنستثني ذكر الكوكيز إلا لإنستغرام/فيسبوك وين فعلاً بتُستخدم.
    function sbPlatformName(u) {
        u = String(u || "");
        return /instagram\.com/i.test(u) ? "إنستغرام" : /facebook\.com|fb\.watch/i.test(u) ? "فيسبوك" : /(?:twitter|x)\.com/i.test(u) ? "تويتر/X" : /tiktok\.com/i.test(u) ? "تيك توك" : /(?:^|\/\/)(?:www\.)?(?:t|telegram)\.me/i.test(u) ? "تيليغرام" : "الفيديو"
    }
    var sbFastSites = {
        "إنستغرام": "https://snapinsta.app/",
        "فيسبوك": "https://fdown.net/",
        "تويتر/X": "https://twittervideodownloader.com/",
        "تيك توك": "https://ssstik.io/"
    };
    // وكالات الأخبار يلي بتتطلب تسجيل دخول بحساب مشترك (رويترز كونكت، AFP، AP، الأناضول) —
    // روابطها دايماً بتفشل مع yt-dlp ومع كل البدائل (مافي حساب "عام" نقدر نستخدمه)، فمحاولة
    // تنزيلها تلقائياً مجرد مضيعة وقت وبتطلع رسائل خطأ غامضة (401/تسجيل دخول...) تلخبط المستخدم.
    // بدل هيك، نتعرّف عليها فوراً من الرابط ونطلب رفع الملف يدوياً من اللحظة الأولى، بدون أي
    // محاولة تنزيل فاشلة أصلاً.
    function sbAgencyName(u) {
        u = String(u || "");
        return /reutersconnect\.com/i.test(u) ? "رويترز كونكت" : /(?:^|\.)afp\.com/i.test(u) ? "وكالة فرانس برس (AFP)" : /newsroom\.ap\.org/i.test(u) ? "أسوشيتد برس (AP)" : /(?:^|\.)aa\.com\.tr/i.test(u) ? "الأناضول (AA)" : /dpa-news\.de/i.test(u) ? "الوكالة الألمانية (DPA)" : /viory\.video/i.test(u) ? "Viory" : ""
    }
    // روابط جوجل درايف ما بيفهمها yt-dlp إطلاقاً (مش منصة فيديوهات)، فمحاولة تمريرها لأداة
    // التنزيل العادية هي مضيعة وقت أكيدة الفشل. نتعرّف على رابط درايف ونطلع معرّف الملف منه
    // (بيدعم كل الصيغ الشائعة لمشاركة الروابط من درايف) لنحمّله بطريقة خاصة فيه (Qt).
    function sbGDriveId(u) {
        u = String(u || "");
        if (!/drive\.google\.com|docs\.google\.com/i.test(u)) return "";
        var m = /\/file\/d\/([\w-]{10,})/.exec(u) || /[?&]id=([\w-]{10,})/.exec(u) || /\/d\/([\w-]{10,})/.exec(u);
        return m ? m[1] : ""
    }
    // رابط فولدر درايف: معرّف الفولدر
    function sbGDriveFolder(u) {
        var m = /drive\.google\.com\/(?:drive\/(?:u\/\d+\/)?)?folders\/([\w-]{10,})/i.exec(String(u || ""));
        return m ? m[1] : ""
    }
    // قائمة ملفات فولدر درايف مشارك («أي شخص لديه الرابط») بدون تسجيل دخول — من صفحة العرض المضمّنة.
    // بتدخل على الفولدرات الفرعية لعمق 2.
    async function sbGDriveList(fid, depth) {
        c._gdf = c._gdf || {};
        if (c._gdf[fid]) return c._gdf[fid];
        var res = await Ut("https://drive.google.com/embeddedfolderview?id=" + fid, 0);
        if (200 !== res.status || !/flip-entry/.test(res.body)) throw new Error("ما قدرت أقرأ محتوى فولدر درايف — تأكد إن مشاركته «أي شخص لديه الرابط».");
        var out = [],
            parts = res.body.split('class="flip-entry"').slice(1);
        for (var k = 0; k < parts.length; k++) {
            var bl = parts[k],
                id = /id="entry-([\w-]+)"/.exec(bl),
                ti = /flip-entry-title">([^<]*)/.exec(bl);
            if (!id || !ti) continue;
            var nm = ti[1].replace(/&amp;/g, "&").replace(/&#39;/g, "'").replace(/&quot;/g, '"').trim();
            if (/\/folders\//.test(bl)) {
                if ((depth || 0) < 2) try {
                    (await sbGDriveList(id[1], (depth || 0) + 1)).forEach(function(x) {
                        out.push({
                            id: x.id,
                            name: x.name,
                            dir: nm + (x.dir ? "/" + x.dir : "")
                        })
                    })
                } catch (t) {}
            } else out.push({
                id: id[1],
                name: nm,
                dir: ""
            })
        }
        return c._gdf[fid] = out, out
    }
    // يطابق اسم/رقم الفيديو المكتوب بالسكربت مع ملف بالفولدر: نفس الاسم بدون امتداد أولاً، بعدين بيبلّش فيه
    function sbGDrivePick(files, pick) {
        var norm = function(x) {
                return String(x || "").replace(/[٠-٩]/g, function(d) {
                    return String(d.charCodeAt(0) - 1632)
                }).replace(/\.[^.\/]+$/, "").trim().toLowerCase()
            },
            want = norm(pick),
            vids = files.filter(function(x) {
                return /\.(mp4|mov|m4v|mkv|webm|avi|mxf|mts)$/i.test(x.name)
            });
        if (!want) return null;
        return vids.filter(function(x) {
            return norm(x.name) === want
        })[0] || vids.filter(function(x) {
            return /^\d+$/.test(want) ? new RegExp("^0*" + want + "(?!\\d)").test(norm(x.name)) : 0 === norm(x.name).indexOf(want)
        })[0] || (/^\d+$/.test(want) ? null : vids.filter(function(x) {
            return norm(x.name).indexOf(want) >= 0
        })[0]) || null
    }
    function sbCopyText(t) {
        try {
            var ta = document.createElement("textarea");
            ta.value = t, ta.style.position = "fixed", ta.style.opacity = "0", document.body.appendChild(ta), ta.select(), document.execCommand("copy"), document.body.removeChild(ta)
        } catch (e) {}
    }
    // يظهر جنب حالة التنزيل عند الفشل: خيار جرّب موقع تنزيل سريع (لو موجود للمنصة)، وخيار
    // ارفع فيديو جاهز من الجهاز بدل التنزيل الآلي — onPick(path) بيكمّل الاستيراد.
    function sbDlFallback(el, url, onPick) {
        if (!el || !el.parentNode) return;
        var wrap = el.parentNode.querySelector(".dlfallback");
        wrap || (wrap = document.createElement("div"), wrap.className = "dlfallback", el.parentNode.appendChild(wrap));
        wrap.innerHTML = "";
        var plat = sbPlatformName(url),
            fast = sbFastSites[plat];
        if (fast) {
            var b1 = document.createElement("button");
            b1.type = "button", b1.className = "link", b1.textContent = "↗ جرّب تنزيل " + plat + " من موقع آخر", b1.onclick = function() {
                sbCopyText(url);
                try {
                    Ct(fast)
                } catch (e) {}
            }, wrap.appendChild(b1)
        }
        var b2 = document.createElement("button");
        b2.type = "button", b2.className = "link", b2.textContent = "⬆ ارفع الفيديو من جهازك", b2.onclick = function() {
            // كانت أي مشكلة هون (نافذة الاختيار انغلقت بدون شي، أو استثناء) بتضل صامتة
            // تماماً للمستخدم (onclick بدون try/catch ما بيطلع ولا رسالة) — هيك صار نلف
            // الكل بمحاولة واضحة ونعرض أي نتيجة (نجاح، إلغاء، أو خطأ) برسالة حقيقية.
            try {
                var picked = b(!1, "اختر ملف الفيديو الذي نزّلته يدوياً", ["mp4", "mov", "mkv", "webm", "m4v", "avi"]);
                // عطل معروف بلوحات CEP: بعد ما تنغلق نافذة اختيار ملف نظام التشغيل،
                // أحياناً اللوحة ما ترسم نفسها من جديد (أي تحديث بالـ DOM بيصير فعلياً
                // بالذاكرة بس ما بيبان على الشاشة) لحد ما يصير أي حدث يجبرها ترسم.
                // هالحيلة (zoom مؤقت) تجبر محرّك الرسم يحدّث الشاشة فوراً.
                sbForceRepaint();
                picked && picked[0] ? onPick && onPick(picked[0]) : f("ما اخترت أي ملف (أُلغيت نافذة الاختيار).", "w")
            } catch (errPick) {
                sbForceRepaint(), f("تعذّر فتح نافذة اختيار الملف: " + String(errPick.message || errPick).slice(0, 200), "e")
            }
        }, wrap.appendChild(b2)
    }
    // نافذة منبثقة (بدل أزرار صغيرة تحت الرابط) تظهر فور تعذّر تحميل فيديو — سواء أثناء
    // التحميل التلقائي بالخلفية بعد تحليل السكربت مباشرة، أو وقت الضغط على «ابنِ الخام».
    // خيارين واضحين بس: ارفع الفيديو من جهازك، أو تخطّي ومتابعة بدون هذا الفيديو.
    function sbDlFailModal(url, onUpload, onSkip, customMsg) {
        var old = document.querySelector(".sb-dlfail-overlay");
        old && old.remove();
        var plat = sbPlatformName(url),
            fast = customMsg ? null : sbFastSites[plat],
            msg = customMsg || "⚠ تعذّر تحميل الفيديو من الرابط" + (plat && "الفيديو" !== plat ? " (" + plat + ")" : ""),
            ov = document.createElement("div");
        ov.className = "sb-dlfail-overlay", ov.innerHTML = '<div class="sb-dlfail-card"><p class="sb-dlfail-msg">' + msg + '</p><div class="sb-dlfail-actions"><button type="button" class="sb-dlfail-upload">⬆ ارفع الفيديو من جهازك</button><button type="button" class="sb-dlfail-skip">⏭ تخطّي</button></div>' + (fast ? '<button type="button" class="sb-dlfail-alt link">↗ جرّب تنزيل ' + plat + " من موقع آخر</button>" : "") + "</div>", document.body.appendChild(ov);
        // لو هالفشل صار بعد تحميل طويل بالخلفية (عطل CEP بإعادة الرسم المذكور فوق)، نفس
        // المشكلة ممكن تمنع ظهور النافذة المنبثقة نفسها بصرياً رغم إنها انضافت فعلياً
        // للصفحة — نجبر إعادة الرسم فوراً، وكمان بعد لحظة قصيرة للتأكيد.
        sbForceRepaint(), setTimeout(sbForceRepaint, 50);

        function close() {
            ov.remove()
        }
        ov.querySelector(".sb-dlfail-skip").onclick = function() {
            close(), onSkip && onSkip()
        };
        var altBtn = ov.querySelector(".sb-dlfail-alt");
        altBtn && (altBtn.onclick = function() {
            sbCopyText(url);
            try {
                Ct(fast)
            } catch (e) {}
        }), ov.querySelector(".sb-dlfail-upload").onclick = function() {
            try {
                var picked = b(!1, "اختر ملف الفيديو الذي نزّلته يدوياً", ["mp4", "mov", "mkv", "webm", "m4v", "avi"]);
                sbForceRepaint(), picked && picked[0] ? (close(), onUpload && onUpload(picked[0])) : f("ما اخترت أي ملف (أُلغيت نافذة الاختيار).", "w")
            } catch (errPick) {
                sbForceRepaint(), f("تعذّر فتح نافذة اختيار الملف: " + String(errPick.message || errPick).slice(0, 200), "e")
            }
        }, ov.addEventListener("mousedown", function(e) {
            e.target === ov && (close(), onSkip && onSkip())
        })
    }
    var Tt = {
        no: ["بدون تسجيل دخول", []],
        ff: ["بحساب فايرفوكس", ["--cookies-from-browser", "firefox"]],
        ch: ["بحساب كروم", ["--cookies-from-browser", "chrome"]],
        br: ["بحساب Brave", ["--cookies-from-browser", "brave"]],
        ed: ["بحساب Edge", ["--cookies-from-browser", "edge"]],
        sa: ["بحساب سفاري", ["--cookies-from-browser", "safari"]]
    };

    function It(t) {
        var e = String(t || "");
        return /instagram\.com|facebook\.com|fb\.watch/i.test(e) ? [Tt.ff, Tt.ch, Tt.br, Tt.ed, Tt.no, Tt.sa] : [Tt.no, Tt.ff, Tt.ch, Tt.br, Tt.sa]
    }

    function Ot(t) {
        var e = String(t || "").trim();
        return /(^|\/\/)(www\.)?(t|telegram)\.me\//i.test(e) && !/[?&]embed=/.test(e) && (e += (e.indexOf("?") < 0 ? "?" : "&") + "embed=1&mode=tme"), /instagram\.com/i.test(e) && (e = e.split("?")[0]), e
    }
    async function Pt(t, e, n, a, stEl) {
        var i, o = String(t || ""),
            s = "",
            c = "",
            onProg = function(pct) {
                a && a("جاري التنزيل… " + sbPlatformName(o) + " — " + pct + "٪"), sbDlBar(stEl, pct)
            };
        if (i = /(?:twitter|x)\.com\/([\w]+)\/status\/(\d+)/i.exec(o)) {
            a && a("أجرّب مسار X البديل…");
            var l = await Ut("https://api.fxtwitter.com/" + i[1] + "/status/" + i[2], 0);
            if (200 !== l.status) throw new Error("X: HTTP " + l.status);
            var u = JSON.parse(l.body),
                f = u.tweet && u.tweet.media || {},
                m = f.videos || (f.all || []).filter(function(t) {
                    return /video|gif/i.test(t.type || "")
                }) || [];
            if (!m.length) throw new Error("X: لا فيديو في هذه التغريدة (أو التغريدة خاصة).");
            s = (m[Math.min(n, m.length) - 1] || m[0]).url, c = "x-" + i[2] + (n > 1 ? "-" + n : "") + ".mp4"
        } else {
            if (!(i = /(?:t|telegram)\.me\/(?:s\/)?([\w]+)\/(\d+)/i.exec(o))) return "";
            a && a("أجرّب مسار تيليغرام البديل…");
            var d = await Ut("https://t.me/" + i[1] + "/" + i[2] + "?embed=1&mode=tme", 0);
            if (200 !== d.status) throw new Error("تيليغرام: HTTP " + d.status);
            var h = [];
            if (d.body.replace(/<video[^>]*\ssrc="([^"]+)"/gi, function(t, e) {
                    return h.push(e.replace(/&amp;/g, "&")), t
                }), !h.length) throw new Error("تيليغرام: لا فيديو ظاهر بمعاينة المنشور على الويب — غالباً لأن حجم الفيديو أكبر من حد المعاينة (حوالي ٢٠ ميغا)، أو لأن القناة خاصة، أو المنشور بلا فيديو أصلاً. بهالحالة لازم تنزّل الفيديو يدوياً من تطبيق تيليغرام نفسه وتسحبه/تفلته على الأداة.");
            s = h[Math.min(n, h.length) - 1] || h[0], c = "tg-" + i[1] + "-" + i[2] + (n > 1 ? "-" + n : "") + ".mp4"
        }
        var p = r.join(e, c);
        return await At(s, p, 0, onProg), p
    }
    // تنزيل مباشر من جوجل درايف. الملفات الصغيرة بترجع مباشرة، بس الملفات الكبيرة (أو أي
    // ملف جوجل حاطة عليه "تحذير فحص فيروسات") بترجع صفحة HTML فيها رمز "confirm" لازم
    // نعيد الطلب فيه (مع نفس الكوكيز يلي رجعت بالرد الأول) حتى يعطينا الملف الحقيقي.
    // هاد الأسلوب هو نفسه المعتمد بأدوات تنزيل جوجل درايف المعروفة (زي gdown)، بس ممكن
    // جوجل تغيّر شكل صفحة التحذير من وقت لوقت — إذا صار هيك لازم نراجع الـ regex تحت.
    function Qt(gid, destDir, n, a, stEl) {
        return new Promise(function(resolve, reject) {
            var https = require("https"),
                cookies = [],
                dest = r.join(destDir, "gdrive-" + gid + (n > 1 ? "-" + n : "") + ".mp4"),
                onProg = function(pct) {
                    a && a("جاري التنزيل… Google Drive — " + pct + "٪"), sbDlBar(stEl, pct)
                };

            function addCookies(res) {
                var sc = res.headers["set-cookie"];
                sc && (cookies = cookies.concat(sc.map(function(c) {
                    return c.split(";")[0]
                })))
            }

            function finishDownload(res) {
                var total = parseInt(res.headers["content-length"], 10) || 0,
                    got = 0,
                    lastPct = -1;
                onProg(0);
                res.on("data", function(chunk) {
                    got += chunk.length;
                    var pct = total > 0 ? Math.min(99, Math.floor(got / total * 100)) : Math.min(90, Math.floor(Math.log(got / 1e6 + 1) / Math.log(100) * 90));
                    pct !== lastPct && (lastPct = pct, onProg(pct))
                });
                var tmp = dest + ".part",
                    ws = e.createWriteStream(tmp);
                res.pipe(ws), ws.on("finish", function() {
                    onProg(100), ws.close(function() {
                        try {
                            e.renameSync(tmp, dest), resolve(dest)
                        } catch (err) {
                            reject(err)
                        }
                    })
                }), ws.on("error", reject)
            }
            var urlModule = require("url");

            function get(u, depth) {
                if (depth > 8) return reject(new Error("جوجل درايف: تحويلات كثيرة."));
                https.get(u, {
                    headers: {
                        "User-Agent": "Mozilla/5.0",
                        Cookie: cookies.join("; ")
                    }
                }, function(res) {
                    addCookies(res);
                    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) return res.resume(), get(new urlModule.URL(res.headers.location, u).href, depth + 1);
                    if (200 !== res.statusCode) return res.resume(), reject(new Error("جوجل درايف: HTTP " + res.statusCode));
                    var ctype = String(res.headers["content-type"] || "");
                    if (!/text\/html/i.test(ctype)) return finishDownload(res);
                    var body = "";
                    res.on("data", function(c) {
                        body += c
                    }), res.on("end", function() {
                        var dl = /"downloadUrl":"([^"]+)"/.exec(body),
                            cf = /confirm=([0-9A-Za-z_-]+)/.exec(body) || /name="confirm"\s+value="([^"]+)"/.exec(body),
                            notFound = /not been able to confirm|exceeded|quota|غير متاح|not found|permission/i.test(body);
                        if (dl) return get(dl[1].replace(/\\u003d/g, "=").replace(/\\u0026/g, "&").replace(/\\\//g, "/"), depth + 1);
                        if (cf) return get("https://drive.usercontent.google.com/download?id=" + gid + "&export=download&confirm=" + cf[1], depth + 1);
                        reject(new Error(notFound ? "جوجل درايف: الملف غير متاح للجميع — تأكد إن صلاحية المشاركة «أي شخص لديه الرابط»." : "جوجل درايف: ما قدرت أتجاوز صفحة التحذير (شكل الصفحة تغيّر عند جوجل)."))
                    })
                }).on("error", reject)
            }
            get("https://drive.google.com/uc?export=download&id=" + gid, 0)
        })
    }

    function Dt(t) {
        var n = (i("raw-cookies") && i("raw-cookies").value || p("sb.cookies", "")).trim();
        return n && e.existsSync(n) ? [
            ["بملف الكوكيز", ["--cookies", n]]
        ].concat(t) : t
    }

    function Bt(t) {
        return t ? ["-S", "vcodec:h264,res,acodec:m4a", "-f", "bv*+ba/b", "--merge-output-format", "mp4", "--ffmpeg-location", r.dirname(t)] : ["-f", "b[ext=mp4][vcodec^=avc]/b[ext=mp4]/b"]
    }
    async function Ft(t, n, i) {
        if (!n) return t;
        var o = r.join(r.dirname(n), "ffprobe");
        if (!e.existsSync(o)) return t;
        var s = await new Promise(function(e) {
            a.execFile(o, ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", t], {
                timeout: 6e4
            }, function(t, n) {
                e(t ? null : String(n || "").trim())
            })
        });
        if (null === s) return t;
        if (!s) throw new Error("الملف المنزَّل بلا صورة (صوت فقط). جرّب رابطاً آخر أو غيّر «رقم الفيديو داخل الرابط».");
        var c = s.split(/\s+/)[0].split(",")[0].toLowerCase();
        if (/^(h264|hevc|prores|mpeg4|mjpeg|dnxhd)$/.test(c)) return t;
        i && i("أحوّل الفيديو (" + c + ") إلى H264 ليقرأه بريمير…");
        var l = t.replace(/\.[^.]+$/, "") + ".h264.mp4";
        return await new Promise(function(e, r) {
            a.execFile(n, ["-y", "-v", "error", "-i", t, "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", l], {
                timeout: 9e5,
                maxBuffer: 20971520
            }, function(t, n, a) {
                t ? r(new Error("فشل تحويل الفيديو: " + String(a || t.message).slice(-200))) : e()
            })
        }), l
    }

    function Ht(t, a) {
        c.dl = c.dl || {};
        var dlmap = {};
        try {
            dlmap = JSON.parse(p("sb.dlmap", "{}")) || {}
        } catch (t) {}
        if (c.dl[t.url]) return c.dl[t.url];
        if (dlmap[t.url] && e.existsSync(dlmap[t.url])) return a && (a.textContent = "✓ موجود مسبقاً"), c.dl[t.url] = !0, Promise.resolve();
        var o = function(t) {
            a && (a.textContent = t)
        };
        // مهم: c.dlChain مشتركة بين كل التنزيلات بكل أنحاء الإضافة (هون وبوضع الخام)
        // عشان تسلسلها تنزيل وحدة وحدة. لو فيديو سابق فشل، الـ promise المخزّنة بـc.dlChain
        // تصير مرفوضة (rejected) — ولو بنربط عليها .then() مباشرة بدون .catch() قبلها،
        // أي تنزيل جديد بعدها (حتى لرابط تاني كلياً) رح يفشل فوراً بنفس خطأ الفيديو
        // الأول القديم، من غير ما ينفّذ أي كود فعلي! لازم نمتص أي رفض سابق أول.
        return o("في الانتظار…"), c.dlChain = (c.dlChain || Promise.resolve()).catch(function() {}).then(async function() {
            var plat = sbPlatformName(t.url),
                ffp, u, dlDir, startTime = Date.now();

            async function finishWithFile(filePath) {
                try {
                    if (!filePath || !e.existsSync(filePath)) return void f("الملف غير موجود.", "e");
                    o("جاري المعالجة…");
                    var fp = await Ft(filePath, ffp, o);
                    dlmap[t.url] = fp, h("sb.dlmap", JSON.stringify(dlmap));
                    var S2 = await m("sb_importFile", fp, u ? "01_Video" : "");
                    c.dl[t.url] = !0, sbDlBar(a, 0, !0), o(S2 && S2.ok ? "✓ نُزّل واستُورد" : "✓ تمّ"), f("استُخدم الملف اللي اخترته" + (S2 && S2.ok ? " واستُورد للمشروع." : "."), "ok");
                    if (a && a.parentNode) {
                        var errDiv = a.parentNode.querySelector(".dlerr");
                        errDiv && errDiv.parentNode.removeChild(errDiv);
                        var fbDiv = a.parentNode.querySelector(".dlfallback");
                        fbDiv && fbDiv.parentNode.removeChild(fbDiv)
                    }
                } catch (err) {
                    f("تعذّر استخدام الملف المختار: " + String(err.message || err).slice(0, 200), "e")
                }
            }
            try {
                var s = await Lt(!1),
                    l = null;
                try {
                    l = await m("sb_info")
                } catch (t) {}
                u = l && l.ok && l.projectPath ? r.dirname(l.projectPath) : "",
                dlDir = u ? r.join(u, "01_Video") : r.join(n.homedir(), "Downloads", "SubtitleBuilder_Materials");
                try {
                    e.mkdirSync(dlDir, {
                        recursive: !0
                    })
                } catch (t) {}
                ffp = Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]);
                var v = ["--no-playlist", "--no-warnings", "-o", r.join(dlDir, "%(title).50B-%(id)s.%(ext)s"), "--print", "after_move:filepath"];
                v = Bt(ffp).concat(v);
                var g = It(t.url),
                    w = null,
                    b = [],
                    x = !1;
                g = /instagram\.com|facebook\.com|fb\.watch/i.test(t.url) ? Dt(g) : g;
                for (var k = 0; k < g.length && null == w; k++) {
                    o("جاري التنزيل… " + plat + ("بملف الكوكيز" === g[k][0] ? " (بملف الكوكيز)" : ""));
                    try {
                        w = await jt(s, g[k][1].concat(v, [Ot(t.url)]), function(pc) {
                            o("جاري التنزيل… " + plat + ("بملف الكوكيز" === g[k][0] ? " (بملف الكوكيز)" : "") + " — " + pc + "٪"), sbDlBar(a, pc)
                        })
                    } catch (e) {
                        if (b.push(g[k][0] + ": " + String(e.message).slice(0, 260)), !x && /unsupported url|unable to extract|nsig|HTTP Error 4(0[0-3]|29)|sign in|login required|not available|cookies|consent|rate-?limit|precondition|JSON metadata/i.test(String(e.message)) && s === _t) {
                            x = !0, o("تحديث الأداة…");
                            try {
                                await jt(s, ["-U"]), w = await jt(s, g[k][1].concat(v, [Ot(t.url)]), function(pc) {
                                    o("جاري التنزيل… " + plat + ("بملف الكوكيز" === g[k][0] ? " (بملف الكوكيز)" : "") + " — " + pc + "٪"), sbDlBar(a, pc)
                                })
                            } catch (t) {
                                b.push("بعد التحديث: " + String(t.message).slice(0, 120))
                            }
                        }
                    }
                }
                if (null == w) {
                    var y = "";
                    try {
                        y = await Pt(t.url, dlDir, 1, o, a)
                    } catch (t) {
                        b.push("بديل: " + String(t.message || t).slice(0, 160))
                    }
                    if (!y) throw new Error(b.join(" | "));
                    w = y
                }
                var E = w.split("\n").map(function(t) {
                    return t.trim()
                }).filter(Boolean).pop();
                if (!E || !e.existsSync(E)) {
                    // أحياناً يطلع yt-dlp أو المسار البديل نتيجة ناجحة بس المسار المطبوع ما
                    // يطابق تماماً الملف الفعلي (تحويل صيغة، إلخ) — نفحص المجلد عن أحدث ملف
                    // فيديو انكتب تواً، بدل ما نفشل فوراً (نفس أسلوب الفحص المستخدم ببناء الخام).
                    var scanned = "",
                        scanT = 0;
                    try {
                        e.readdirSync(dlDir).forEach(function(fn) {
                            var fp2 = r.join(dlDir, fn),
                                st2 = e.statSync(fp2);
                            /\.(mp4|mkv|webm|mov|m4v)$/i.test(fn) && st2.mtimeMs >= startTime - 2e3 && st2.mtimeMs > scanT && (scanT = st2.mtimeMs, scanned = fp2)
                        })
                    } catch (t) {}
                    E = scanned
                }
                if (!E || !e.existsSync(E)) throw new Error("لم يظهر الملف بعد التنزيل.");
                E = await Ft(E, ffp, o), dlmap[t.url] = E, h("sb.dlmap", JSON.stringify(dlmap));
                var S = await m("sb_importFile", E, u ? "01_Video" : "");
                c.dl[t.url] = !0, sbDlBar(a, 0, !0), o(S && S.ok ? "✓ نُزّل واستُورد" : "✓ نُزّل"), f("نُزّل " + r.basename(E) + (S && S.ok ? " واستُورد للمشروع." : " (في " + dlDir + ")."), "ok")
            } catch (e) {
                sbDlBar(a, 0, !0);
                o("⬇ أعد المحاولة");
                var C = String(e.message || e).slice(0, 400),
                    hasCookieFile = !!(i("raw-cookies") && i("raw-cookies").value || p("sb.cookies", "")).trim();
                if (/instagram\.com|facebook\.com|fb\.watch/i.test(t.url) && !hasCookieFile && /sign in|login|rate-?limit|429|403|private|restricted|consent|cookies|not available|unable to extract|HTTP Error 4\d\d/i.test(C)) C += " — إنستغرام/فيسبوك غالباً بيحتاج تسجيل دخول لتنزيل هذا الفيديو. جرّب: حمّل إضافة متصفح مثل «Get cookies.txt LOCALLY» وسجّل دخولك لإنستغرام فيها، صدّر ملف cookies.txt، وحدّده من حقل «ملف كوكيز» بإعدادات الخام — بيصير التنزيل مباشر بدون الاعتماد على فتح متصفحك.";
                /(?:^|\/\/)(?:www\.)?(?:t|telegram)\.me/i.test(t.url) && (C += " — تيليغرام غالباً بيحتاج حجم الفيديو يكون أصغر من حد المعاينة (حوالي ٢٠ ميغا) حتى تقدر الأداة تشوفه بدون تسجيل دخول. لو أكبر من هيك ما في طريقة آلية تجيبه — نزّله يدوياً من تطبيق تيليغرام وارفعه بزر «ارفع الفيديو من جهازك» تحت.");
                if (a && a.parentNode) {
                    var M = a.parentNode.querySelector(".dlerr") || document.createElement("div");
                    M.className = "dlerr", M.style.cssText = "flex-basis:100%;font-size:11px;color:#ff8a80;direction:ltr;text-align:left;word-break:break-all", M.textContent = C, M.parentNode || a.parentNode.appendChild(M)
                }
                sbDlFallback(a, t.url, finishWithFile);
                f("تعذّر تنزيل " + t.url.slice(0, 70) + ": " + C, "e")
            }
        }), c.dlChain
    }
    var $t = {
        video: ["mp4", "mov", "m4v", "mxf", "avi", "mkv", "webm", "mpg", "mpeg", "wmv", "mts"],
        audio: ["wav", "mp3", "aac", "m4a", "aif", "aiff", "flac", "ogg"],
        image: ["png", "jpg", "jpeg", "gif", "tif", "tiff", "psd", "ai", "svg", "heic", "webp", "bmp"],
        sub: ["srt", "vtt", "ass"]
    };
    var qt = null;
    async function Rt() {
        var t = await m("sb_projectFiles");
        if (t.ok)
            if (t.project) {
                var n = r.dirname(t.project),
                    locSel = i("org-loc"),
                    loc = locSel ? locSel.value : p("sb.orgloc", "seq");
                locSel && h("sb.orgloc", loc);
                if ("seq" === loc) try {
                    var seqInfo = await m("sb_info"),
                        seqName = seqInfo && seqInfo.ok && seqInfo.name ? String(seqInfo.name).replace(/[\\/:*?"<>|]/g, "").trim() : "";
                    seqName && (n = r.join(n, seqName))
                } catch (t) {}
                var a = {
                        root: n,
                        items: [],
                        moves: {},
                        missing: 0,
                        keep: 0
                    };
                t.items.forEach(function(t) {
                    var i, o, s, c, l = (i = t.path, o = t.name, s = r.extname(i).slice(1).toLowerCase(), c = r.basename(i), /^(sb_safe_|SubtitleBuilder_)/i.test(c) || /^(sb_safe_|SubtitleBuilder_)/i.test(o || "") ? "15_Generated" : $t.video.indexOf(s) >= 0 ? "01_Video" : $t.audio.indexOf(s) >= 0 ? "02_Audio" : $t.image.indexOf(s) >= 0 ? "03_Images" : $t.sub.indexOf(s) >= 0 ? "06_Subtitles" : "");
                    if (l)
                        if (e.existsSync(t.path)) {
                            var u = r.join(n, l),
                                f = r.resolve(r.dirname(t.path)),
                                m = t.path;
                            if (f !== r.resolve(u)) {
                                if (!a.moves[t.path]) {
                                    for (var d = r.join(u, r.basename(t.path)), h = 1; e.existsSync(d) || Object.keys(a.moves).some(function(t) {
                                            return a.moves[t] === d
                                        });) d = r.join(u, r.basename(t.path, r.extname(t.path)) + "-" + h++ + r.extname(t.path));
                                    a.moves[t.path] = d
                                }
                                m = a.moves[t.path]
                            }(m !== t.path || t.top || t.bin !== l) && a.items.push({
                                id: t.id,
                                name: t.name,
                                newPath: m !== t.path ? m : "",
                                bin: l
                            })
                        } else a.missing++;
                    else a.keep++
                }), qt = a;
                var o = Object.keys(a.moves).length;
                i("org-state").textContent = "المجلد: " + r.basename(n) + " · " + o + " ملف سيُنقل · " + a.items.length + " عنصر سيُرتّب في بريمير" + (a.missing ? " · " + a.missing + " ملف غير موجود (تخطّيته)" : "") + (a.keep ? " · " + a.keep + " بلا نوع معروف (لم ألمسه)" : ""), i("org-go").hidden = !(o || a.items.length), o || a.items.length || f("المشروع مرتّب أصلاً.", "ok")
            } else f("احفظ المشروع أولاً ليكون له مجلد.", "w");
        else f(t.error, "e")
    }
    async function Gt() {
        if (qt) {
            var t = qt;
            qt = null, i("org-go").hidden = !0;
            var n = [],
                a = 0;
            Object.keys(t.moves).forEach(function(i) {
                var o = t.moves[i];
                try {
                    e.mkdirSync(r.dirname(o), {
                        recursive: !0
                    });
                    try {
                        e.renameSync(i, o)
                    } catch (t) {
                        e.copyFileSync(i, o), e.unlinkSync(i)
                    }
                    n.push({
                        from: i,
                        to: o
                    })
                } catch (e) {
                    a++, f("تعذّر نقل " + r.basename(i) + ": " + String(e.message || e).slice(0, 120), "w"), t.items.forEach(function(t) {
                        t.newPath === o && (t.newPath = "")
                    })
                }
            });
            try {
                e.writeFileSync(r.join(t.root, "_organize_log.json"), JSON.stringify(n, null, 1))
            } catch (t) {}
            var o = await m("sb_organize", t.items);
            o.ok ? ((o.failed || []).slice(0, 5).forEach(function(t) {
                f("بريمير: " + t, "w")
            }), i("org-state").textContent = "", f("نقلت " + n.length + " ملفاً" + (a ? " (فشل " + a + ")" : "") + "، أعدت ربط " + o.relinked + " وصنّفت " + o.binned + " عنصراً في حاوياتها، وحفظت المشروع. سجل النقل: _organize_log.json في مجلد المشروع.", "ok")) : f(o.error, "e")
        }
    }

    function zt(t) {
        var e = SubScript.parse(t);
        try {
            Nt(SubScript.links(t))
        } catch (t) {
            f("روابط الخامات: " + t.message, "e")
        }
        c.raw = t, h("sb.raw", t), c.sources = e.sources, c.inserts = e.inserts, c.guests = [];
        var n = i("script-info");
        return e.isScript ? (n.hidden = !1, n.textContent = "تعرّفت على سكربت: " + g(e.text).length + " كلمة تعليق · " + e.sources.length + " مصدر · " + e.inserts.length + " مقابلة (لن تدخل في المطابقة مع الصوت)", e.inserts.forEach(function(t, e) {
            f("مقابلة " + (e + 1) + ": " + (t.name ? "الاسم «" + t.name + "»" + (t.title ? "، الصفة «" + t.title + "»" : " (بدون صفة)") : "لم أجد اسم الضيف — تأكد من سطر الاسم والصفة بعد الاقتباس") + " · " + t.lines.length + " سطر اقتباس.", t.name ? "ok" : "w")
        })) : n.hidden = !0, c.text = e.text, h("sb.text", e.text), e.isScript
    }

    function Ut(t, e) {
        return new Promise(function(n, r) {
            if (e > 6) return r(new Error("تحويلات كثيرة"));
            require("https").get(t, {
                headers: {
                    "User-Agent": "Mozilla/5.0",
                    "Accept-Language": "ar,en;q=0.8"
                }
            }, function(r) {
                if (r.statusCode >= 300 && r.statusCode < 400 && r.headers.location) return r.resume(), n(Ut(new URL(r.headers.location, t).href, (e || 0) + 1));
                var a = [];
                r.on("data", function(t) {
                    a.push(t)
                }), r.on("end", function() {
                    n({
                        status: r.statusCode,
                        url: t,
                        body: Buffer.concat(a).toString("utf8")
                    })
                })
            }).on("error", r)
        })
    }

    function Jt(t) {
        if (t === c.raw) return R(), G(), void ct();
        zt(t), c.marks.length && (c.marks = [], h("sb.marks", c.marks), f("تغيّر النص، فأُلغيت التعليمات.", "w")), c.times = null, c.blocks = [], R(), G(), ct(), ut()
    }

    function Vt(t) {
        ! function() {
            c.editHist = c.editHist || [], c.editHist.push(JSON.parse(JSON.stringify({
                text: c.text,
                times: c.times,
                marks: c.marks,
                sources: c.sources,
                inserts: c.inserts
            }))), c.editHist.length > 20 && c.editHist.shift();
            var t = i("edit-undo");
            t && (t.hidden = !1)
        }();
        var e, n, r = g(c.text),
            a = g(t),
            o = r.length,
            s = a.length,
            l = [];
        for (e = 0; e <= o; e++) l.push(new Int32Array(s + 1));
        for (e = o - 1; e >= 0; e--)
            for (n = s - 1; n >= 0; n--) l[e][n] = r[e].t === a[n].t ? l[e + 1][n + 1] + 1 : Math.max(l[e + 1][n], l[e][n + 1]);
        var u = new Array(o),
            m = new Array(s);
        for (e = 0; e < o; e++) u[e] = -1;
        for (n = 0; n < s; n++) m[n] = -1;
        for (e = 0, n = 0; e < o && n < s;) r[e].t === a[n].t ? (u[e] = n, m[n] = e, e++, n++) : l[e + 1][n] >= l[e][n + 1] ? e++ : n++;
        var d = c.times,
            p = null;
        if (d && d.length === o) {
            for (p = new Array(s), n = 0; n < s; n++) m[n] >= 0 && (p[n] = {
                s: d[m[n]].s,
                e: d[m[n]].e
            });
            for (n = 0; n < s;)
                if (p[n]) n++;
                else {
                    for (var v = n; n < s && !p[n];) n++;
                    var w = v > 0 ? p[v - 1].e : n < s ? Math.max(0, p[n].s - .4 * (n - v)) : 0,
                        b = n < s ? p[n].s : w + .4 * (n - v);
                    b < w && (b = w);
                    for (var x = v; x < n; x++) p[x] = {
                        s: w + (b - w) * (x - v) / (n - v),
                        e: w + (b - w) * (x - v + 1) / (n - v)
                    }
                }
        }
        var k = function(t) {
                for (var e = 0; e < o; e++) {
                    if (t + e < o && u[t + e] >= 0) return u[t + e];
                    if (t - e >= 0 && u[t - e] >= 0) return u[t - e]
                }
                return 0
            },
            y = [];
        c.marks.forEach(function(t) {
            var e = -1,
                n = -1;
            if (r.forEach(function(r, a) {
                    r.e > t.start && r.s < t.end && u[a] >= 0 && (e < 0 && (e = u[a]), n = u[a])
                }), !(e < 0)) {
                var i = {
                    start: a[e].s,
                    end: a[n].e,
                    mg: t.mg
                };
                t.edit && (i.edit = t.edit), y.push(i)
            }
        }), (c.sources || []).forEach(function(t) {
            t.w0 = Math.min(s - 1, k(t.w0)), t.w1 = Math.max(t.w0, Math.min(s - 1, k(t.w1)))
        }), (c.inserts || []).forEach(function(t) {
            t.pos = Math.min(s, t.pos <= 0 ? 0 : u[t.pos - 1] >= 0 ? u[t.pos - 1] + 1 : k(t.pos - 1) + 1)
        }), c.text = t, h("sb.text", t), c.marks = y, h("sb.marks", y), p && (c.times = p), c.extrasDone = !1, R(), G(), it(), f("عُدّل النص: " + o + " ← " + s + " كلمة" + (p ? " (بقيت أوقات الكلمات غير المعدّلة)" : "") + ". التعليم بقي على الكلمات الباقية.", "ok")
    }

    function Wt(t) {
        for (var e = 0; e < l.length; e++)
            if ("caption" !== l[e].kind && t.test(l[e].name || "")) return l[e];
        return null
    }

    function Xt() {
        var t = c.text || "",
            e = Wt(/question|سؤال/i);
        if (!e || !t.trim()) return 0;
        for (var n, r = 0, a = /[^.!؟?\n]*[؟?]/g; n = a.exec(t);) {
            var i = n[0],
                o = i.length - i.replace(/^\s+/, "").length,
                s = n.index + o,
                l = n.index + i.length;
            i.trim().split(/\s+/).length < 2 || (c.marks.some(function(t) {
                return t.end > s && t.start < l
            }) || (c.marks.push({
                start: s,
                end: l,
                mg: e.id
            }), r++))
        }
        if (r) {
            h("sb.marks", c.marks);
            try {
                R(), G()
            } catch (t) {}
            f("موقرت السؤال: أضفته تلقائياً لـ " + r + " جملة تنتهي بعلامة استفهام.", "ok")
        }
        return r
    }

    // توزيع الموقرتات حسب فقرات السكربت (نفس طريقة شغل المونتير):
    // - فقرة بتبلّش بنسب الكلام (أعلن، قال، حذّر، بحسب…) أو بجملة ظرفية (وسط، بينما، في وقت، مع…) = سبتايتل.
    //   ولو آخر سطر فيها اسم شخص بعد «باسم/المتحدث/وزير…» = هايلايت للاسم.
    // - فقرة بتبلّش بحال أو سبب (محذراً، مؤكداً، بسبب، بأن) ومن 3 أسطر = سبتايتل + آخر سطر Word by Word.
    // - سطر واحد قصير = هايلايت، و4 كلمات = هايلايتين فوق بعض.
    // - أسطر كلها قصيرة (≤3 كلمات) = هايلايت لكل سطر.
    // - سطرين = ستراب بنفس أسطر السكربت؛ أول سطر قصير وبعده سطرين = هايلايت + ستراب.
    function Zt() {
        var t = c.text || "";
        if (!t.trim()) return 0;
        var H1 = Wt(/highlight\s*0?1/i),
            HS = Wt(/highlight\s*0?2\b/i) || H1,
            H3 = Wt(/word\s*by\s*word|highlight\s*0?3/i) || HS,
            ST = Wt(/text\s*strap/i) || Wt(/text\s*line/i);
        if (H1 = H1 || HS, !H1 && !ST) return f("لا توجد موقرتات في المكتبة؛ أضف أو امسح مجلد القوالب أولاً.", "w"), 0;
        H1 = H1 || ST, HS = HS || H1, H3 = H3 || HS, ST = ST || HS;
        var u = g(t),
            wc = function(x) {
                return x.split(/\s+/).filter(Boolean).length
            },
            clean = function(x) {
                return x.replace(/[ً-ْـ"«»“”]/g, "")
            },
            attrib = /^(و|ف)?(أعلن|أعلنت|قال|قالت|يقول|تقول|أكد|أكدت|ذكر|ذكرت|أفاد|أفادت|حذر|حذرت|أوضح|أوضحت|كشف|كشفت|أضاف|أضافت|بحسب|حسب|وفق|وفقا|نقلا|فيما|مكتب|منظمة|وزارة|وكالة|صحيفة)(\s|$)/,
            attribVerb = /(\s|^)(أعلن|أعلنت|قال|قالت|أكد|أكدت|حذر|حذرت|أرجع|أرجعت|أوضح|أوضحت|كشف|كشفت|أفاد|أفادت)(\s|$)/,
            circum = /^(و|ف)?(مع|في وقت|بينما|وبينما|وسط|إضافة إلى|بالإضافة|محاولين|محاولا|محاولة|تزامنا|بالتزامن)(\s|$)/,
            cause = /^(و|ف)?(محذرا|محذرة|مؤكدا|مؤكدة|معتبرا|مشيرا|بسبب|بأن|لأن|إذ)(\s|$)/,
            nameLead = /(باسم|المتحدث|الناطق|وزير|وزيرة|رئيس|رئيسة|مدير|مديرة|قائد|السفير|المبعوث)/,
            marks = [],
            span = function(a, b) {
                for (var w0 = -1, w1 = -1, q = 0; q < u.length; q++) u[q].e > a && u[q].s < b && (w0 < 0 && (w0 = q), w1 = q);
                return w0 < 0 ? null : {
                    start: u[w0].s,
                    end: u[w1].e
                }
            },
            add = function(a, b, mg) {
                var r = span(a, b);
                r && mg && !c.marks.some(function(m) {
                    return m.end > r.start && m.start < r.end
                }) && marks.push({
                    start: r.start,
                    end: r.end,
                    mg: mg.id
                })
            },
            paras = [],
            re = /[^\n]+(?:\n[^\n]+)*/g,
            m;
        for (; m = re.exec(t);) {
            var ls = [],
                lr = /[^\n]+/g,
                mm;
            for (; mm = lr.exec(m[0]);) mm[0].trim() && ls.push({
                a: m.index + mm.index,
                b: m.index + mm.index + mm[0].length,
                t: mm[0].trim()
            });
            ls.length && paras.push(ls)
        }
        var numLine = /^[\d٠-٩][\d٠-٩,.٬٫]*[%٪]?$/,
            follow = !1,
            run = 0,
            QM = Wt(/question/i),
            wOf = function(pos) {
                for (var q = 0; q < u.length; q++)
                    if (u[q].e > pos) return q;
                return u.length - 1
            },
            // فقرات إلها مصدر كامل جوّاها (هآرتس، تايمز…) — المحرر بيحط عليها ستراب/هايلايت مع Info Date
            srcPara = paras.map(function(L) {
                var a = wOf(L[0].a),
                    b = wOf(L[L.length - 1].b - 1);
                return (c.sources || []).some(function(x) {
                    return x.w1 >= a && x.w1 <= b
                })
            }),
            // تقرير فيه مصادر كثيرة (سياسي/صحف) = المحرر بيخلّي أغلبه سبتايتل وبيبرز بس المصادر والأسماء والأسئلة
            light = paras.length >= 6 && srcPara.filter(Boolean).length >= .2 * paras.length,
            noName = /^(ال|وال|بال|لل|فال|كال)|^(عن|عنه|عنها|على|في|من|إلى|مع|بعد|قبل|رغم|ضد|أو|ثم)$/,
            leadW = /^(و)?(باسم|المتحدث|الناطق|وزير|وزيرة|رئيس|رئيسة|نائب|نائبه|نائبها|مدير|مديرة|قائد|السفير|المبعوث|زعيم)$/,
            findName = function(L) {
                // اسم شخص بآخر الفقرة: كلمتين بلا «ال»، وقبله لقب (رئيس/نائبه/باسم…) بنفس السطر أو بسطر قبله
                var x = L[L.length - 1],
                    ws = clean(x.t).split(/\s+/).filter(Boolean),
                    raw = x.t.split(/\s+/).filter(Boolean);
                if (ws.length < 2) return null;
                var nm = ws.slice(-2);
                if (nm.some(function(w) {
                        return noName.test(w) || /[؟?!.،,]$/.test(w) || /^[\d٠-٩]/.test(w)
                    })) return null;
                var before = ws.slice(0, -2),
                    hasLead = before.some(function(w) {
                        return leadW.test(w)
                    }) || ws.length === 2 && L.slice(0, -1).some(function(y) {
                        return clean(y.t).split(/\s+/).some(function(w) {
                            return leadW.test(w) || /^(و)?(رئيس|حزب|حزبهم|حزبه|حكومة)$/.test(w)
                        })
                    });
                if (!hasLead || before.length && !leadW.test(before[before.length - 1]) && ws.length > 2) return null;
                var a = x.a,
                    k = raw.length - 2;
                for (var q = 0; q < k; q++) a = t.indexOf(raw[q], a) + raw[q].length;
                return {
                    a: t.indexOf(raw[k], a),
                    b: x.b
                }
            };
        paras.forEach(function(L0, pi) {
            // سطر فيه رقم لحاله بينضم للسطر اللي قبله («وأكثر من 2000»)
            var L = [];
            L0.forEach(function(x) {
                numLine.test(x.t) && L.length ? (L[L.length - 1] = {
                    a: L[L.length - 1].a,
                    b: x.b,
                    t: L[L.length - 1].t + " " + x.t
                }) : L.push(x)
            });
            // الفقرة اللي بعد «بحسب/وفق…» هي تكملة الكلام المنسوب = سبتايتل
            var cont = follow,
                before = marks.length;
            follow = L.some(function(x, q) {
                return q > 0 && /^(و)?(بحسب|حسب|وفق|وفقا|نقلا عن)(\s|$)/.test(clean(x.t))
            });
            if (cont) return void(run = 0);
            var lastAttrib = L.length > 1 && /^(و)?(بحسب|حسب|وفق|وفقا|نقلا عن)(\s|$)/.test(clean(L[L.length - 1].t));
            lastAttrib && (L = L.slice(0, -1));
            var first = clean(L[0].t),
                n = L.length,
                last = L[n - 1],
                short = L.every(function(x) {
                    return wc(x.t) <= 3 && x.t.replace(/[\u064B-\u0652\u0640]/g, "").length <= 16
                }),
                part = /^(و)?(مؤكدا|مؤكدة|محذرا|محذرة|مشيرا|معتبرا)(\s|$)/,
                splitHL = function(x) {
                    var k = wc(x.t);
                    if (k >= 4) {
                        var mid = t.indexOf(" ", t.indexOf(" ", x.a) + 1);
                        add(x.a, mid, HS), add(mid + 1, x.b, HS)
                    } else add(x.a, x.b, HS)
                };
            // سؤال = موقرت السؤال لكل سطر
            if (QM && L.every(function(x) {
                    return /[؟?]\s*$/.test(x.t)
                })) return run = 0, void L.forEach(function(x) {
                add(x.a, x.b, QM)
            });
            var nmR = n >= 2 && findName(L);
            if (nmR) return run = 0, void add(nmR.a, nmR.b, HS);
            if (light) {
                if (0 === pi && short) return void L.slice(0, 2).forEach(function(x) {
                    add(x.a, x.b, HS)
                });
                if (pi === paras.length - 1 && n <= 3) return void add(L[0].a, last.b, ST);
                // قبل الخاتمة: سطرين = Word by Word لكل سطر (تمهيد للنهاية)
                if (pi === paras.length - 2 && 2 === n && !srcPara[pi]) return void L.forEach(function(x) {
                    add(x.a, x.b, H3)
                });
                // مصدر على سطرين قصار: لو أسماء/مصطلحات (بتبلّش بـ«ال») = هايلايتين، لو جملة فعلية = ستراب
                if (srcPara[pi] && !attrib.test(first) && !attribVerb.test(first)) return void(short && n <= 2 && /^(و)?ال/.test(first) ? L.forEach(function(x) {
                    add(x.a, x.b, HS)
                }) : n <= 3 && add(L[0].a, last.b, ST));
                return
            }
            if (attrib.test(first) || attribVerb.test(first) || circum.test(first)) {
                run = 0;
                n >= 2 && wc(last.t) <= 3 && !/^و/.test(last.t) && nameLead.test(L[n - 2].t) && add(last.a, last.b, HS);
                return
            }
            // إيقاع: ما في أكتر من 3 فقرات موقرت كاملة ورا بعض (الرابعة سبتايتل إلا إذا سطر واحد قصير)
            if (run >= 3 && !(1 === n && wc(L[0].t) <= 4) && !cause.test(first)) return void(run = 0);
            if (cause.test(first)) {
                run = 0;
                n >= 3 && wc(last.t) <= 4 && add(last.a, last.b, H3);
                return
            }
            if (run++, 1 === n) {
                var k = wc(L[0].t);
                if (k <= 3) add(L[0].a, L[0].b, H1);
                else if (4 === k) {
                    var mid = t.indexOf(" ", t.indexOf(" ", L[0].a) + 1);
                    add(L[0].a, mid, HS), add(mid + 1, L[0].b, HS)
                }
                return
            }
            if (short && n <= 3) return void L.forEach(function(x) {
                add(x.a, x.b, HS)
            });
            if (2 === n) return void add(L[0].a, last.b, ST);
            if (3 === n && part.test(clean(last.t))) return add(L[0].a, L[1].b, ST), void splitHL(last);
            if (n >= 3 && n <= 4 && 3 === wc(L[0].t)) return add(L[0].a, L[0].b, H1), void add(L[1].a, last.b, ST);
            n <= 3 && add(L[0].a, last.b, ST)
        });
        return marks.forEach(function(x) {
            c.marks.push(x)
        }), c.marks.sort(function(a, b) {
            return a.start - b.start
        }), h("sb.marks", c.marks), R(), G(), it(), marks.length
    }

    function autoMarks() {
        return /\n\s*\n/.test(c.text || "") ? Zt() : Yt()
    }

    function Yt() {
        var t = c.text || "";
        if (!t.trim()) return 0;
        var e = null;
        l.forEach(function(t) {
            e || !C(t) || /word by word/i.test(t.name) || (e = t)
        });
        var n = Wt(/text\s*strap/i),
            r = Wt(/text\s*line/i),
            h2 = Wt(/highlight\s*0?2\b/i),
            a = h2 || Wt(/highlight\s*0?1\s*up/i) || e,
            i = h2 || Wt(/highlight\s*0?6/i) || a,
            num = Wt(/aj[_\s-]*number\s*0?2\b/i) || Wt(/aj[_\s-]*number/i) || a,
            o = n || r || a,
            s = r || n || a;
        if (!o) return f("لا توجد موقرتات في المكتبة؛ أضف أو امسح مجلد القوالب أولاً.", "w"), 0;
        for (var u = g(t), m = u.length, d = [], p = u.map(function(e, n) {
                return 0 === n || "\n" === t.charAt(e.s - 1) || /\n\s*$/.test(t.slice(Math.max(0, e.s - 3), e.s))
            }), v = function(t) {
                return t + 1 >= m || p[t + 1]
            }, w = function(t, e, n) {
                return !(!n || e < t || t < 0 || e >= m || ! function(t, e) {
                    var n = u[t].s,
                        r = u[e].e;
                    return !c.marks.some(function(t) {
                        return t.end > n && t.start < r
                    }) && !d.some(function(n) {
                        return !(n.w1 + 0 < t - 5 || n.w0 > e + 5)
                    })
                }(t, e)) && (d.push({
                    w0: t,
                    w1: e,
                    m: n
                }), !0)
            }, b = 0, x = 0; b < m && x < 6;) {
            for (x++, b++; b < m && !p[b];) x++, b++;
            if (x >= 12) break
        }
        w(0, Math.min(b - 1, 11), o);
        for (var k, y = /["«“]([^"»”]{6,90})["»”]/g; k = y.exec(t);) {
            var E = k.index + 1,
                S = k.index + k[0].length - 1,
                M = -1,
                N = -1;
            u.forEach(function(t, e) {
                t.e > E && t.s < S && (M < 0 && (M = e), N = e)
            }), M >= 0 && N - M <= 8 && w(M, N, i)
        }
        for (var _ = 0; _ < m; _++)
            if (p[_]) {
                for (var A = _; A < m - 1 && !v(A);) A++;
                var L = u.slice(_, A + 1),
                    j = L.filter(function(t, e) {
                        return e > 0 && /^و[\u0600-\u06FF]{3,}$/.test(t.t)
                    }).length;
                L.length <= 6 && j >= 2 && w(_, A, s)
            } for (var T = 0; T < m; T++) {
            var I = u[T].t.replace(/^[^\d٠-٩]+|[^\d٠-٩%]+$/g, "");
            if (/^[\d٠-٩][\d٠-٩,.]*%?$/.test(I)) {
                for (var O = T; O < m - 1 && O - T < 2 && !v(O);) O++;
                var yrStart = T,
                    asciiNum = I.replace(/[٠-٩]/g, function(ch) {
                        return "٠١٢٣٤٥٦٧٨٩".indexOf(ch)
                    });
                !/%$/.test(I) && /^(1[5-9]\d{2}|20\d{2}|21\d{2})$/.test(asciiNum) && T > 0 && !p[T] && /^(عام|سنة|سنه|لعام|لسنة)$/.test(u[T - 1].t.replace(/[ً-ْـ]/g, "")) && (yrStart = T - 1);
                w(yrStart, O, num)
            }
        }
        d.sort(function(t, e) {
            return t.w0 - e.w0
        });
        var P = d.length ? d[0].w1 : -1;
        for (T = 0; T < m; T++) {
            if (d.some(function(t) {
                    return T >= t.w0 && T <= t.w1
                })) P = Math.max(P, T);
            else if (T - P >= 22 && p[T]) {
                for (var D = T; D < m - 1 && !v(D);) D++;
                if (D - T + 1 < 5 && D + 1 < m)
                    for (D++; D < m - 1 && !v(D);) D++;
                D - T + 1 > 10 && (D = T + 9), w(T, D, D - T + 1 > 5 ? o : s) && (P = D, T = D)
            }
        }
        return d.sort(function(t, e) {
            return t.w0 - e.w0
        }), d.forEach(function(t) {
            c.marks.push({
                start: u[t.w0].s,
                end: u[t.w1].e,
                mg: t.m.id
            })
        }), h("sb.marks", c.marks), R(), G(), it(), d.length
    }
    i("org-loc") && (i("org-loc").value = p("sb.orgloc", "seq")), i("org-scan").addEventListener("click", function() {
        yt(Rt)
    }), i("org-go").addEventListener("click", function() {
        yt(Gt)
    }), i("gdoc-go") && i("gdoc-go").addEventListener("click", function() {
        !async function() {
            var t = (i("gdoc-url").value || "").trim(),
                e = SubGDoc.docId(t);
            if (e) {
                var n = i("gdoc-state");
                n.textContent = "جاري الجلب…";
                try {
                    var r = await Ut("https://docs.google.com/document/d/" + e + "/export?format=html", 0);
                    if (200 !== r.status || /accounts\.google\.com|ServiceLogin|signin/i.test(r.url + r.body.slice(0, 3e3))) throw new Error("المستند خاص. افتح المشاركة واجعله «أي شخص لديه الرابط يمكنه العرض» ثم أعد المحاولة.");
                    var a = SubGDoc.toText(r.body);
                    if (!a) throw new Error("ما وجدت جدولاً في المستند. الصق النص يدوياً.");
                    i("text").value = a, Jt(a), n.textContent = "تم الجلب ✓";
                    try {
                        var o = SubGDoc.anchors(r.body),
                            s = SubScript.links(a);
                        if (f("روابط المستند: " + o.length + " رابط موجود في المستند · " + s.length + " ظهرت في قائمة الخامات.", s.length ? "ok" : "w"), !s.length && o.length) {
                            var c = /(^|\.)(facebook\.com|fb\.watch|fb\.com|instagram\.com|twitter\.com|x\.com|t\.co|tiktok\.com|vm\.tiktok\.com)$/i,
                                l = {};
                            Nt(o.map(function(t) {
                                var e = t.replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\./, ""),
                                    n = !!l[t];
                                return l[t] = 1, {
                                    url: t,
                                    host: e,
                                    ctx: "",
                                    tcs: [],
                                    dup: n,
                                    social: c.test(e),
                                    interview: !1
                                }
                            }))
                        }
                    } catch (t) {
                        f("روابط المستند: " + t.message, "w")
                    }
                    f("جلبت السكربت من الرابط وفرزته حسب أعمدة الجدول.", "ok")
                } catch (t) {
                    n.textContent = "", f("تعذّر جلب السكربت: " + String(t.message || t).slice(0, 200), "w")
                }
            } else f("الصق رابط مستند Google Docs (فيه /document/d/…).", "w")
        }()
    }), i("text").addEventListener("input", function() {
        Jt(i("text").value)
    }), i("align").onclick = rt, i("engine-install").onclick = function() {
        yt(tt)
    }, i("split").onclick = function() {
        it()
    }, ["o-chars", "o-lines", "o-maxw", "o-pause", "o-capall"].forEach(function(t) {
        i(t).addEventListener("change", it)
    }), i("o-sync").addEventListener("change", function() {
        var t = d("o-sync", 0) / 1e3 - (c.syncApplied || 0);
        c.times && c.times.length && t && (c.times = c.times.map(function(e) {
            return {
                s: e.s + t,
                e: e.e + t
            }
        }), c.syncApplied = d("o-sync", 0) / 1e3, it(), wt())
    }), i("o-gran").addEventListener("change", function() {
        i("o-maxw").value = i("o-gran").value, it(), wt()
    }), i("read").onclick = async function() {
            if (c.text.trim()) {
                var t = SubSplit.toBlocks(c.text, {
                        maxChars: Math.max(10, Math.round(d("o-chars", 34))),
                        maxLines: 1,
                        minChars: 12
                    }).map(function(t) {
                        return {
                            wc: t.split(/\s+/).filter(Boolean).length,
                            start: null
                        }
                    }),
                    e = await m("sb_markers");
                if (e.ok) {
                    var n = t.length,
                        r = e.times.length;
                    if (r) {
                        t.forEach(function(t, n) {
                            t.start = n < r ? e.times[n] : null
                        });
                        var a = [];
                        t.forEach(function(e, r) {
                            for (var i = e.start, o = r + 1 < n && null != t[r + 1].start ? t[r + 1].start : null == i ? null : i + 3, s = 0; s < e.wc; s++) a.push(null == i ? null : {
                                s: i + (o - i) * s / e.wc,
                                e: i + (o - i) * (s + 1) / e.wc
                            })
                        }), a.every(Boolean) ? (c.times = a, f(r === n ? "طابقت " + r + " ماركر مع " + n + " سبتايتل." : r + " ماركر لـ " + n + " سبتايتل؛ استُخدمت الأولى.", r === n ? "ok" : "w"), it()) : f("عدد الماركرات (" + r + ") أقل من عدد السبتايتلات (" + n + ").", "w")
                    } else f("ما في ماركرات على السيكونس. ضع ماركر (M) عند بداية كل سبتايتل (يوجد " + n + " سبتايتل).", "w")
                } else f(e.error, "e")
            } else f("الصق النص أولاً.", "e")
        }, i("build").onclick = function() {
            yt(function() {
                return dt(!1)
            })
        },
        function() {
            var t = i("edit-text"),
                e = i("edit-box"),
                n = i("edit-ok"),
                r = i("edit-cancel");
            if (t && e) {
                var a = i("edit-wrap"),
                    o = i("view").parentNode,
                    s = i("edit-undo"),
                    l = i("edit-orig");
                s && s.addEventListener("click", function() {
                    var t, e = c.editHist || [];
                    e.length ? (t = e.pop(), c.text = t.text, h("sb.text", t.text), c.times = t.times, c.marks = t.marks, h("sb.marks", t.marks), c.sources = t.sources, c.inserts = t.inserts, c.extrasDone = !1, c.blocks = [], R(), G(), it(), ct(), ut(), e.length || (s.hidden = !0), f("تراجعت عن آخر تعديل في النص.", "ok")) : s.hidden = !0
                }), l && l.addEventListener("click", function() {
                    var t = SubScript.parse(c.raw || ""),
                        e = t.isScript ? t.text : String(c.raw || "");
                    e.trim() ? (Vt(e), t.isScript && (c.sources = t.sources, c.inserts = t.inserts), c.extrasDone = !1, it(), ut(), f("رجّعت النص الأصلي من السكربت (التعليمات بقيت على الكلمات المطابقة).", "ok")) : f("لا يوجد نص أصلي محفوظ.", "w")
                }), t.addEventListener("click", function() {
                    e.value = c.text, a.hidden = !1, o.hidden = !0, t.hidden = !0, e.focus(), e.setSelectionRange(0, 0), e.scrollTop = 0
                }), r.addEventListener("click", function() {
                    a.hidden = !0, o.hidden = !1, t.hidden = !1
                }), n.addEventListener("click", function() {
                    var n = e.value.replace(/[ \t]+\n/g, "\n").replace(/[ \t]{2,}/g, " ").trim();
                    if (n && n !== c.text) try {
                        Vt(n)
                    } catch (t) {
                        f("تعذّر تطبيق التعديل: " + t.message, "e")
                    }
                    a.hidden = !0, o.hidden = !1, t.hidden = !1
                })
            }
        }(), i("auto-marks").onclick = function() {
            if (c.text.trim()) {
                var t = autoMarks();
                f(t ? "أضفت " + t + " تعليماً تلقائياً (يمكنك تعديلها أو حذفها من القائمة)." : "لم أجد ما أضيفه (التعليمات الحالية تغطي النص).", t ? "ok" : "w")
            } else f("الصق النص أولاً.", "w")
        }, i("magic").onclick = async function() {
            if (c.busy) return void f("في عملية شغّالة، استنى تخلص.", "w");
            try {
                if ((!c.times || i("o-novo") && i("o-novo").checked) && await rt(), !c.times) return void f("ما في توقيت للكلمات بعد المطابقة، فما نزّلت شي. شوف الرسائل اللي فوق.", "e");
                if (lt().length) f("في " + lt().length + " موقرت معلّمة من قبل، رح أستخدمها.", "ok");
                else try {
                    var t = autoMarks();
                    f("تحليل النص: " + t + " موقرت أضيفت تلقائياً.", t ? "ok" : "w")
                } catch (err) {
                    f("تعذّر تحليل النص تلقائياً: " + (err && err.message || err) + " — رح أنزّل السبتايتل بدون موقرتات.", "e"), console.error(err)
                }
                c.extrasDone = !1, f("جاري التنزيل على التايم لاين…", "ok"), await yt(async function() {
                    if (!await dt(!1)) return void f("ما قدرت أنزّل السبتايتل (شوف الرسالة اللي فوق).", "e");
                    (lt().length || c.sources.length || c.guests.length) && await ht()
                })
            } catch (err) {
                f("خطأ أثناء التنفيذ التلقائي: " + (err && err.message || err), "e"), console.error(err)
            }
        }, i("full").onclick = async function() {
            c.busy || ((!c.times || i("o-novo") && i("o-novo").checked) && await rt(), c.extrasDone = !1, c.times && yt(async function() {
                if (await dt(!0)) {
                    var t = await m("sb_info");
                    t.ok && (c.sources.length || c.guests.length) && await kt(t, c.capTrack || 0)
                }
            }))
        }, i("place").onclick = function() {
            yt(async function() {
                try {
                    Xt()
                } catch (t) {}
                await ht() && c.fullBuilt && lt().length && (f("جاري إنشاء كابشن جديد بدون كلمات الموقرتات…"), await dt(!1, "main") && f("احذف تراك الكابشن القديم «التعليق» (الكامل) من التايم لاين، وأبقِ «التعليق بدون الموقرت» وتراك المقابلات. بريمير لا يسمح للإضافات بحذف تراكات الكابشن.", "w"))
            })
        }, i("all").onclick = function() {
            yt(async function() {
                await dt(!1) && (lt().length || c.sources.length || c.guests.length) && await ht()
            })
        }, function() {
            // تحكّم بطول موقرت محدد على التايم لاين (بديل عن سحب الحافة لما بريمير يرفضها لموقرت معيّن)
            var rb = i("rsz-read"),
                ri = i("rsz-info"),
                rd = i("rsz-dur"),
                rfs = i("rsz-fromstart"),
                rmi = i("rsz-minus"),
                rpl = i("rsz-plus"),
                rap = i("rsz-apply");
            if (rb && rap) {
                rb.onclick = async function() {
                    var t = await m("sb_selectedClipInfo");
                    t.ok ? t.found ? (ri.textContent = t.name + " — المدة الحالية: " + t.dur.toFixed(2) + "ث", rd.value = t.dur.toFixed(2), rap.disabled = !1) : (ri.textContent = "ما في كليب محدد بالتايم لاين. اضغط عليه مرة بالماوس.", rap.disabled = !0) : (ri.textContent = t.error, rap.disabled = !0)
                }, rmi.onclick = function() {
                    rd.value = Math.max(.1, (parseFloat(rd.value) || 0) - .5).toFixed(2)
                }, rpl.onclick = function() {
                    rd.value = ((parseFloat(rd.value) || 0) + .5).toFixed(2)
                }, rap.onclick = async function() {
                    var t = parseFloat(rd.value);
                    if (t && t > 0) {
                        var e = await m("sb_resizeSelected", t, rfs.checked ? "start" : "end");
                        e.ok ? (ri.textContent = e.name + " — المدة الآن: " + e.dur.toFixed(2) + "ث", f("عدّلت مدة «" + e.name + "» إلى " + e.dur.toFixed(2) + " ثانية.", "ok")) : f(e.error, "e")
                    } else f("أدخل مدة صحيحة بالثواني.", "w")
                }
            }
        }(), i("setup-copy").onclick = function() {
            var t = i("setup-cmd").textContent;
            try {
                navigator.clipboard.writeText(t), f("تم نسخ الأوامر.", "ok")
            } catch (t) {
                f("انسخ الأوامر يدوياً.", "w")
            }
        };
    try {
        l = JSON.parse(p("sb.lib", "[]"))
    } catch (t) {
        l = []
    }
    var Kt = !1;
    l.forEach(function(t, n) {
        t.id || (t.id = "m" + Date.now() + "_" + n, Kt = !0), t.color || (t.color = o[n % o.length], Kt = !0), t.maxChars || (t.maxChars = 25, Kt = !0), null == t.colorIdx && (t.colorIdx = 0, Kt = !0), t.menus = (t.menus || []).map(function(t) {
            return null == t.numeric && (t.numeric = t.options.length > 0 && t.options.every(function(t) {
                return /^\d+$/.test(t)
            }), Kt = !0), t
        }), !t.thumb && t.file && e.existsSync(t.file) && k(t.file, "thumb.png", !0).then(function(e) {
            t.thumb = "data:image/png;base64," + e.toString("base64"), E(), S()
        }, function() {})
    }), Kt && E();
    var Zt = p("sb.raw", "");
    /^\s*[\[\{]/.test(Zt) && (Zt = "", h("sb.raw", ""));
    Zt = Zt || p("sb.text", "");
    if (Zt.trim()) try {
        var Qt_hist = JSON.parse(p("sb.history", "[]")) || [];
        Qt_hist.unshift({
            ts: Date.now(),
            mode: p("sb.mode", "vg"),
            label: Zt,
            raw: Zt,
            text: Zt,
            marks: JSON.parse(p("sb.marks", "[]") || "[]"),
            audio: "",
            settings: {}
        }), h("sb.history", JSON.stringify(Qt_hist.slice(0, 20)))
    } catch (t) {}
    h("sb.raw", ""), h("sb.text", "");
    try {
        c.marks = JSON.parse(p("sb.marks", "[]"))
    } catch (t) {
        c.marks = []
    }
    $();
    try {
        i("o-capcolor").value = p("sb.capcolor", "split") || "split"
    } catch (t) {}
    i("o-capcolor").onchange = function() {
            h("sb.capcolor", i("o-capcolor").value)
        },
        function() {
            // يحفظ خيار "موقرت/كابشن عادي" بدل ما يرجع يتصفّر كل ما يُعاد فتح اللوحة
            var cb = i("o-capasmg");
            if (cb) {
                cb.checked = "1" === p("sb.capasmg", "0"), cb.addEventListener("change", function() {
                    h("sb.capasmg", cb.checked ? "1" : "0")
                })
            }
            var cz = i("o-place-zero");
            if (cz) {
                cz.checked = "0" !== p("sb.placezero", "1"), cz.addEventListener("change", function() {
                    h("sb.placezero", cz.checked ? "1" : "0")
                })
            }
            // زرار لون الإضافة (برتقالي/أزرق/أخضر) — يبدّل متغيّرات الـCSS مباشرة ويحفظ الاختيار
            var THEMES = {
                orange: {
                    a: "#e56024",
                    o: "#140a04"
                },
                blue: {
                    a: "#4f8ef7",
                    o: "#06142b"
                },
                green: {
                    a: "#2fbf7a",
                    o: "#06160d"
                },
                purple: {
                    a: "#9b6bf2",
                    o: "#140c22"
                }
            };
            var applyTheme = function(name) {
                var th = THEMES[name] || THEMES.orange,
                    rs = document.documentElement.style;
                rs.setProperty("--accent", th.a), rs.setProperty("--accent2", th.a), rs.setProperty("--on-accent", th.o);
                var btns = document.querySelectorAll("#theme-row .swatch");
                btns.forEach(function(b) {
                    b.classList.toggle("on", b.getAttribute("data-theme") === name)
                })
            };
            // نبني أزرار الألوان ديناميكياً من THEMES (ملف مشترك يتحدّث عن بعد) بدل ما
            // تضل ثابتة بـ index.html (ملف محلي ما بيتحدث) — هيك أي لون نضيفه هون بالمستقبل
            // بينتشر تلقائياً لكل النسخ المركّبة بمجرد ما يضغطوا "تحقق من تحديث"، بدون
            // الحاجة لتوزيع زيب جديد.
            var themeRow = document.getElementById("theme-row");
            if (themeRow) {
                themeRow.innerHTML = "";
                Object.keys(THEMES).forEach(function(name) {
                    var b = document.createElement("button");
                    b.type = "button", b.className = "swatch", b.setAttribute("data-theme", name), b.style.background = THEMES[name].a;
                    themeRow.appendChild(b)
                })
            }
            applyTheme(p("sb.theme", "orange"));
            themeRow && themeRow.addEventListener("click", function(e) {
                var b = e.target.closest ? e.target.closest(".swatch") : null;
                if (b) {
                    var name = b.getAttribute("data-theme");
                    applyTheme(name), h("sb.theme", name)
                }
            })
        }(), B(i("o-capcolor")), S(), R(), G(), ct(),
        function() {
            var t = i("o-hasguest"),
                g = i("guest-fields");
            if (t && g) {
                var u = function() {
                    g.hidden = !t.checked
                };
                u(), t.addEventListener("change", u)
            }
        }(),
        function() {
            var t = i("safe-on");
            t && (t.onchange = O);
            var e = i("safe-frame");
            e && (["sf-t", "sf-b", "sf-r", "sf-l"].forEach(function(t) {
                i(t).value = p("sb." + t, i(t).value), i(t).addEventListener("change", function() {
                    h("sb." + t, i(t).value), j(), i("safe-on") && i("safe-on").checked && O()
                })
            }), e.addEventListener("click", function(t) {
                var n = w(i("safe-mg").value);
                if (n) {
                    var r = e.getBoundingClientRect();
                    n.ref = {
                        x: Math.min(1, Math.max(0, (t.clientX - r.left) / r.width)),
                        y: Math.min(1, Math.max(0, (t.clientY - r.top) / r.height))
                    }, E(), j()
                } else f("أضف موقرت هايلايت أولاً (اسمه يحتوي Highlight).", "w")
            }), T(), j())
        }(), et(), q(!0);
    var te = ["vg", "reel", "raw", "quote"];

    function ee(t) {
        te.indexOf(t) < 0 && (t = "vg");
        var prevMode = p("sb.mode", "vg");
        prevMode !== t && i("log") && (i("log").innerHTML = "");
        te.forEach(function(e) {
            var n = i("view-" + e);
            n && (n.hidden = e !== t)
        });
        var e = i("modes");
        if (e && e.querySelectorAll && Array.prototype.forEach.call(e.querySelectorAll("button"), function(e) {
                e.classList.toggle("on", e.getAttribute("data-mode") === t)
            }), h("sb.mode", t), "raw" === t) try {
            Ne()
        } catch (t) {}
        if ("quote" === t) try {
            sbQuoteTplPopulate()
        } catch (t) {}
    }
    i("modes") || setTimeout(function() {
        try {
            Ne()
        } catch (t) {}
    }, 300), i("modes") && i("modes").querySelectorAll && (Array.prototype.forEach.call(i("modes").querySelectorAll("button"), function(t) {
        t.onclick = function() {
            ee(t.getAttribute("data-mode"))
        }
    }), ee(p("sb.mode", "vg")), document.documentElement.classList.add("sb-ready"), i("raw-tpl-r") && (i("raw-tpl-r").onclick = function() {
        Ne(!0)
    }));
    var ne = {
        clips: []
    };
    try {
        ne.clips = (JSON.parse(p("sb.rawclips", "[]")) || []).slice(0, 1)
    } catch (t) {
        ne.clips = []
    }

    function re() {
        h("sb.rawclips", JSON.stringify(ne.clips.map(function(t) {
            return {
                title: t.title,
                subtitle: t.subtitle,
                url: t.url,
                pick: t.pick || "",
                from: t.from,
                to: t.to,
                file: t.file || "",
                source: t.source || "",
                location: t.location || ""
            }
        })))
    }

    function ae(t) {
        return String(t || "").replace(/[.,،؛;:]/g, "").replace(/\s+/g, " ").trim()
    }
    // اسم المصدر (حساب/قناة) أحياناً بيتكتب بعلامة "@" — القالب يلي بيعرضه عمودي (مدوّر)
    // بيعكس ترتيب الحروف بصرياً بسبب الدوران، فالحرف الأخير بالنص (مش الأول) هو يلي
    // بيطلع فوق/قبل الاسم بصرياً. جرّبنا نحطها بالأول وطلعت لسا غلط بنفس الشكل (تجربة
    // فعلية على آخر تحديث)، يعني الصح العكس تماماً: نحطها بآخر النص دايماً (مش الأول)
    // حتى الدوران يرجّعها تطلع صح. منشيلها من أي مكان بالنص ومنحطها بالآخر دايماً.
    function sbFixHandleAt(s) {
        return (s = String(s || "")), /@/.test(s) ? s.replace(/@/g, "").trim() + "@" : s
    }
    // for title/subtitle text only: collapse whitespace and trim stray punctuation from the EDGES only —
    // unlike ae(), this keeps punctuation written on purpose inside the sentence (e.g. "لم تنفجر.. مسيرة")
    // instead of stripping every "." "," "،" "؛" ";" wherever it appears.
    // ملاحظة: ":" مستثناة من هاي القائمة قصداً — عناوين كتير بتنتهي بنقطتين فوق بعض قصداً (مثلاً
    // "الوزير فلان:" قبل ما يجي الاقتباس بالعنوان الفرعي)، فكانت هاي الدالة عم تمسحها باعتبارها
    // علامة ترقيم زايدة بآخر السطر، بينما هي فعلياً جزء مقصود من صياغة العنوان.
    function teClean(t) {
        return String(t || "").replace(/\s+/g, " ").replace(/^[.,،؛;\s]+|[.,،؛;\s]+$/g, "").trim()
    }

    function ie(t) {
        return null == t || "" === t ? "" : window.SubRaw ? SubRaw.fmt(t) : String(t)
    }

    function oe(t) {
        return null == t ? null : (t = String(t).trim()) ? window.SubRaw ? SubRaw.toSec(t) : parseFloat(t) : null
    }
    var se = [
        ["raw-mg", "sb.rawmg", /raw\s*title\s*1/i],
        ["raw-mg2", "sb.rawmg2", /title\s*2\s*raw/i],
        ["raw-msrc", "sb.rawmsrc", /(^|[\s_-])source$|مصدر/i],
        ["raw-mloc", "sb.rawmloc", /location\s*date/i],
        ["raw-mdate", "sb.rawmdate", /info\s*date/i]
    ];

    function ce() {
        se.forEach(function(t) {
            var e = i(t[0]);
            if (e) {
                var n = l.map(function(t) {
                        return t.id + t.name
                    }).join("|"),
                    r = p(t[1], "");
                if (e.getAttribute("data-sig") !== n) {
                    e.setAttribute("data-sig", n), e.innerHTML = "";
                    var a = document.createElement("option");
                    a.value = "", a.textContent = "— بدون —", e.appendChild(a), l.forEach(function(t) {
                        var n = document.createElement("option");
                        n.value = t.id, n.textContent = t.name, e.appendChild(n)
                    }), e.onchange = function() {
                        h(t[1], e.value)
                    }
                }
                if (e.value = r, e.value !== r && (e.value = ""), !e.value) {
                    var o = l.filter(function(e) {
                        return t[2].test(String(e.name).trim())
                    })[0];
                    o && (e.value = o.id)
                }
                try {
                    B(e)
                } catch (t) {}
            }
        })
    }

    function le(t) {
        var e = /t\.me\/(?:s\/)?([A-Za-z0-9_]+)/i.exec(String(t || ""));
        return e ? e[1] : ""
    }

    function ue() {
        var t = new Date;
        return t.getDate() + " " + ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"][t.getMonth()] + " " + t.getFullYear()
    }
    var fe = /^(في|من|إلى|الى|على|عن|مع|بين|حتى|لدى|عند|ب|ل|ك|و|أن|ان|أنه|لـ)$/;

    function me(t, e, maxLines) {
        maxLines = maxLines || 3;
        if (t = String(t || ""), /\n/.test(t)) {
            var n = t.split(/\n/).map(teClean).filter(Boolean);
            return n.length > maxLines && (n = n.slice(0, maxLines - 1).concat([n.slice(maxLines - 1).join(" ")])), n
        }
        return function(t) {
            if (!t || t.length < 2) return t;
            if (i("raw-kash") && !i("raw-kash").checked) return t;
            var e = function(t) {
                    return String(t).replace(/ـ/g, "").length + .7 * (String(t).split("ـ").length - 1)
                },
                n = Math.max.apply(null, t.map(e));
            return t.map(function(t) {
                var r = n - e(t);
                if (r < 3) return t;
                var a = Math.min(3, Math.round(r / 1.6));
                if (a < 1) return t;
                for (var i = t.split(" "), o = i.map(function(t, e) {
                        return e
                    }).sort(function(t, e) {
                        return i[e].length - i[t].length
                    }), s = 0, c = 0; c < o.length && s < a; c++) {
                    var l = i[o[c]];
                    if (!(l.length < 4 || /ـ/.test(l)))
                        // نفحص من آخر الكلمة للبداية (مش العكس) عشان الكشيدة تنحط قريبة من
                        // آخر الكلمة بدل أول موضع صالح بالبداية — هيك بيطلع شكلها أطبع وأقرب
                        // لعادة الخط العربي. وبنستثني كل أشكال الألف (ا أ إ آ) بعد اللام عشان
                        // ما نكسر لصقة «لا/لأ/لإ/لآ» (بتنكتب كحرف واحد مدمج بمعظم الخطوط).
                        for (var u = l.length - 3; u >= 1; u--) {
                            var f = l.charAt(u),
                                m = l.charAt(u + 1);
                            if (!("بتثجحخسشصضطظعغفقكلمنهيئ".indexOf(f) < 0) && /[ء-ي]/.test(m) && !("ل" === f && /[اأإآ]/.test(m))) {
                                i[o[c]] = l.slice(0, u + 1) + "ـ" + l.slice(u + 1), s++;
                                break
                            }
                        }
                }
                return i.join(" ")
            })
        }(function(t, e, n) {
            var r = teClean(t);
            if (!r) return [];
            var a = r.split(" ");
            if (a.length < 2) return [r];
            var maxParts = Math.min(e, a.length);
            // تقدير أول لعدد الأسطر من متوسط الطول — بس قسمة المتوسط ممكن تقلّل عدد
            // الأسطر اللازم فعلاً (مثلاً لو كلمة وحدة طويلة كتير بتكسر التوازن)، فبدل
            // ما نكتفي فيه، منجرّب نزيد عدد الأسطر تدريجياً لحد ما نلاقي قسمة كل سطر
            // فيها ≤ n حرف فعلياً (الحد الأقصى المسموح بالقالب)، أو نوصل لأقصى عدد
            // أسطر مسموح — هيك ما بيطلع ولا سطر يطفح برا صندوق النص ويختفي جزء منه.
            var startI = Math.min(maxParts, Math.max(1, Math.ceil(r.length / n)));

            function bestSplitFor(i) {
                var o = null,
                    s = 1 / 0;
                ! function t(e, n, r) {
                    if (1 === n) {
                        var ii = (r = r.concat([a.slice(e)])).map(function(w) {
                                return w.join(" ").length
                            }),
                            c = Math.max.apply(null, ii),
                            l = Math.min.apply(null, ii);
                        // هوية بصرية موحّدة للأسطر: نفضّل تدرّج أطوال الأسطر بشكل هرمي
                        // ثابت الاتجاه (كل سطر دايماً أطول أو دايماً أقصر من يلي قبله —
                        // من فوق لتحت أو العكس، أيّهما أنضف) بدل ترتيب عشوائي للأطوال.
                        // تفضيل ثانوي بس — وزنه أصغر بكتير من وزن أطول سطر (١٠٠) حتى ما
                        // يضحّي بسطر يطفح برا صندوق النص بس عشان يطلع هرمي.
                        for (var incBreaks = 0, decBreaks = 0, mi = 1; mi < ii.length; mi++) ii[mi] < ii[mi - 1] ? incBreaks++ : ii[mi] > ii[mi - 1] && decBreaks++;
                        var u = 100 * c + (c - l) + 20 * Math.min(incBreaks, decBreaks);
                        u < s && (s = u, o = r)
                    } else
                        for (var f = e + 1; f <= a.length - (n - 1); f++) fe.test(a[f - 1]) || t(f, n - 1, r.concat([a.slice(e, f)]))
                }(0, i, []);
                if (!o) {
                    var c2 = Math.ceil(a.length / i);
                    o = [];
                    for (var l2 = 0; l2 < a.length; l2 += c2) o.push(a.slice(l2, l2 + c2))
                }
                return o
            }
            for (var chosen = null, bestFallback = null, bestFallbackMax = 1 / 0, i = startI; i <= maxParts; i++) {
                var attempt = bestSplitFor(i),
                    lens = attempt.map(function(w) {
                        return w.join(" ").length
                    }),
                    maxLen = Math.max.apply(null, lens);
                if (maxLen < bestFallbackMax && (bestFallbackMax = maxLen, bestFallback = attempt), maxLen <= n) {
                    chosen = attempt;
                    break
                }
            }
            return (chosen || bestFallback || [a]).map(function(w) {
                return w.join(" ")
            })
        }(t, maxLines, e))
    }

    function de(t, e, n) {
        return t.texts.map(function(t) {
            var r = String(t.label || ""),
                a = /(\d)\s*$/.exec(r);
            return /سطر|line/i.test(r) && a ? e[parseInt(a[1], 10) - 1] || "" : null == n ? "" : n
        })
    }
    var he = [
        ["facebook", /facebook\.com|fb\.watch|fb\.com/i, /face|فيس/i],
        ["x", /(^|\/\/|\.)(x|twitter)\.com|t\.co\//i, /^x$|twitter|تويتر|[اإ]كس/i],
        ["telegram", /t\.me|telegram\.me/i, /telegram|تيليغرام|تلغرام|تليجرام/i],
        ["instagram", /instagram\.com/i, /insta|[اإ]نستغرام|[اإ]نستجرام/i],
        ["youtube", /youtube\.com|youtu\.be/i, /youtube|يوتيوب/i],
        ["tiktok", /tiktok\.com/i, /tik|تيك/i]
    ];

    function pe(t) {
        for (var e = 0; e < he.length; e++)
            if (he[e][1].test(String(t || ""))) return he[e];
        return null
    }

    function ve(t) {
        var e = pe(t);
        if (!e) return -1;
        var n = l.filter(function(t) {
            return /(^|[\s_-])source$|مصدر/i.test(String(t.name).trim())
        })[0];
        if (!n) return ve._warnedName || (ve._warnedName = 1, f("ما لقيت موقرت المصدر ضمن «قوالب السكربت» (اسمه المتوقع ينتهي بـ source أو يحتوي «مصدر») لأغيّر أيقونته تلقائياً حسب الرابط.", "w")), -1;
        var r = (n.menus || []).filter(function(t) {
            return /ايقون|أيقون|icon/i.test(String(t.label || ""))
        })[0] || (n.menus || [])[0];
        if (!r) return -1;
        for (var a = 0; a < r.options.length; a++)
            if (e[2].test(String(r.options[a]))) return a;
        return ve._warned || (ve._warned = 1, f("أيقونات المصدر في الموقرت: " + r.options.map(function(t, e) {
            return e + "=" + t
        }).join(" ، ") + " — لم أجد اسم المنصة بينها.", "w")), -1
    }

    function ge() {
        var t = l.filter(function(t) {
            return /title\s*2\s*raw/i.test(String(t.name))
        })[0];
        if (!t) return -1;
        var e = (t.menus || []).filter(function(t) {
            return /^\s*اللون|colou?r/i.test(String(t.label || ""))
        })[0];
        if (!e) return -1;
        for (var n = 0; n < e.options.length; n++)
            if (/[اأآ]زرق|blue/i.test(e.options[n])) return n;
        return -1
    }

    // موقرت "AJ - Name Reporter" من مكتبة الموقرتات المضافة (مجلدات Motion Graphics Templates) — نلاقيه بالاسم
    // لأنه مو جزء من حقول القالب العادية (عنوان/مصدر/موقع)، واسمه ثابت وما يحتاج اختياره من قائمة.
    function findReporterTpl() {
        return l.filter(function(t) {
            return /^AJ\s*-\s*Name\s*Reporter$/i.test(String(t.name || "").trim())
        })[0] || null
    }

    // تنزل موقرت "AJ - Name Reporter" على V10 لكل فيديو مفعّل عليه الصندوق (يدوياً أو تلقائياً من الملاحظات)،
    // تبدأ عند (بداية الفيديو + 5 ثواني وفريم)، وتاخد طولها الافتراضي من المكتبة (بدون قص). شغالة مع الحالتين:
    // بناء من الصفر (tt/rt) وملء قالب جاهز موجود مسبقاً على التايم لاين (fillRaw) — بالاثنين وصلنا results+w.
    async function placeReporterOverlays(results, wArr) {
        var items = [];
        (results || []).forEach(function(t, idx) {
            if (t && t.ok) {
                var c = wArr[idx] && wArr[idx].c;
                c && c.rep && items.push({
                    start: t.start
                })
            }
        });
        if (!items.length) return;
        var repTpl = findReporterTpl();
        if (!repTpl) return void f('لم أجد موقرت "الصوت من المصدر الأصلي" في مكتبة الموقرتات — أضفه لمجلد Motion Graphics Templates ثم اضغط "مسح القوالب".', "w");
        var repOffset = 5 + 1 / 25;
        try {
            var info = await m("sb_info");
            info && info.ok && info.fps > 0 && (repOffset = 5 + 1 / info.fps)
        } catch (eInfo) {}
        var queue = items.map(function(it) {
            return {
                path: repTpl.file,
                label: _(repTpl),
                mname: repTpl.name,
                name: repTpl.name,
                start: it.start + repOffset,
                lines: [],
                menus: A(repTpl, 1),
                menuNames: repTpl.menus.map(function(t) {
                    return t.label
                }),
                textNames: repTpl.texts.map(function(t) {
                    return t.label
                })
            }
        }), pr = await m("sb_placeAll", queue, 10);
        pr && pr.ok ? (pr.results || []).forEach(function(t) {
            f("الصوت من المصدر الأصلي: " + (t.ok ? "نزلت على V10" : t.error || "فشل"), t.ok ? "ok" : "e")
        }) : f("تعذّر إضافة الصوت من المصدر الأصلي: " + (pr && pr.error || "غير معروف"), "e")
    }

    function we(t, a) {
        var i = String(t).trim().toLowerCase() + ".mogrt",
            o = [],
            s = {};
        if (/\.mogrt$/i.test(a || "") && e.existsSync(a)) return a;
        for (var c = a ? r.dirname(a) : "", l = 0; l < 4 && c && "/" !== c; l++) o.push(c), c = r.dirname(c);
        var u = n.homedir();
        o.push(r.join(u, "Library/Application Support/Adobe/Common/Motion Graphics Templates"), r.join(u, "Library/Application Support/Adobe/Common/Essential Graphics"));
        var f = "";
        return o.forEach(function(t) {
            f || function t(n, a) {
                if (!(f || a > 3 || s["w" + n])) {
                    s["w" + n] = 1;
                    var o = [];
                    try {
                        o = e.readdirSync(n)
                    } catch (t) {
                        return
                    }
                    for (var c = 0; c < o.length && !f; c++)
                        if (String(o[c]).toLowerCase() === i) return void(f = r.join(n, o[c]));
                    for (c = 0; c < o.length && !f; c++) {
                        var l = r.join(n, o[c]),
                            u = null;
                        try {
                            u = e.statSync(l)
                        } catch (t) {}
                        u && u.isDirectory() && !/^\./.test(o[c]) && t(l, a + 1)
                    }
                }
            }(t, 0)
        }), f
    }
    var be = {};
    async function xe(t) {
        var e = {
                blue: -1,
                icon: -1
            },
            n = null;
        try {
            n = await m("sb_rawTemplatePaths")
        } catch (t) {}
        if (!n || !n.ok) return e;
        for (var r = 0; r < n.items.length; r++) {
            var a = n.items[r];
            if ("title2" === a.key || "src" === a.key) try {
                var i = we(a.name, a.path);
                if (!i) {
                    be["warn" + a.key] || (be["warn" + a.key] = 1, f("لم أجد ملف " + a.name + ".mogrt قرب " + (a.path || "المسار") + " — أضفه لمكتبة الإضافة (زر + في الموقرتات) أو اكتب رقم اللون في الإعدادات.", "w"));
                    continue
                }
                var o = be[i] || (be[i] = await F(i, !1));
                if ("title2" === a.key) {
                    var s = (o.menus || []).filter(function(t) {
                        return /^\s*اللون|colou?r/i.test(String(t.label || ""))
                    })[0];
                    if (s) {
                        for (var c = 0; c < s.options.length; c++)
                            if (/[اأآ]زرق|blue/i.test(s.options[c])) {
                                e.blue = c;
                                break
                            } e.blue < 0 && !be.cw && (be.cw = 1, f("خيارات لون العنوان الفرعي: " + s.options.map(function(t, e) {
                            return e + "=" + t
                        }).join(" ، "), "w"))
                    }
                } else {
                    var l = pe(t),
                        u = (o.menus || []).filter(function(t) {
                            return /ايقون|أيقون|icon/i.test(String(t.label || ""))
                        })[0] || (o.menus || [])[0];
                    if (l && u) {
                        for (var d = 0; d < u.options.length; d++)
                            if (l[2].test(String(u.options[d]))) {
                                e.icon = d;
                                break
                            } e.icon < 0 && !be.iw && (be.iw = 1, f("خيارات أيقونة المصدر: " + u.options.map(function(t, e) {
                            return e + "=" + t
                        }).join(" ، "), "w"))
                    }
                }
            } catch (t) {
                f("قراءة قالب " + a.name + ": " + String(t.message || t).slice(0, 120), "w")
            }
        }
        return e
    }

    function ke() {
        var list = i("raw-list");
        if (!list || !list.querySelector) return;
        list.innerHTML = "";
        // group CONSECUTIVE clips that share the exact same video (title/subtitle/url/file/source/location) —
        // this is how one "فيديو" block with several "mm:ss - mm:ss" ranges comes back from the parser (same
        // clip, several cuts). Render them as ONE card with ONE set of shared fields and a list of times
        // underneath, instead of repeating the whole card once per time range.
        var gkey = function(c) {
            return [c.title || "", c.subtitle || "", c.url || "", c.file || "", c.source || "", c.location || ""].join("\u0001")
        };
        var groups = [];
        ne.clips.forEach(function(c, n) {
            var last = groups[groups.length - 1];
            last && gkey(last.rep) === gkey(c) ? last.idx.push(n) : groups.push({
                rep: c,
                idx: [n]
            })
        });
        // العناوين (الرئيسي والفرعي) بتنعرض مرة وحدة لكل فيديوهات السجل اللي إلها نفس العناوين —
        // بأول كرت بس، وأي تعديل عليها بيمشي على كل الفيديوهات اللي تحتها.
        var tkey = function(c) { return (c.title || "") + "\u0001" + (c.subtitle || "") }, tRun = null;
        groups.forEach(function(g) {
            tRun && tkey(tRun.rep) === tkey(g.rep) ? (tRun.all = tRun.all.concat(g.idx), g.tFirst = !1) : (tRun = { rep: g.rep, all: g.idx.slice() }, g.tFirst = !0), g.run = tRun
        });
        groups.forEach(function(grp, gi) {
            var idx = grp.idx,
                e = ne.clips[idx[0]],
                a = document.createElement("div");
            a.className = "rawcard", a.innerHTML = '<div class="rc-h"><b>الفيديو' + (sbGDriveFolder(e.url) ? " — فولدر درايف (" + idx.length + ")" : "") + '</b><span class="sp"></span><button class="link rc-pick">ملف من الجهاز</button><button class="link rc-del">مسح</button></div><div class="rc-titles" style="border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px 10px 4px;margin:6px 0 10px"><div style="font-weight:700;font-size:13px;margin-bottom:6px;opacity:.9">العناوين</div><div style="font-size:12px;opacity:.75;margin:0 0 3px">العنوان الرئيسي والثمبنيل</div><textarea class="rc-t" dir="auto" rows="2" placeholder="العنوان الرئيسي والثمبنيل (Enter = سطر جديد بيدك، وإلا يُقسّم تلقائياً)"></textarea><div class="rc-pv pt"></div><div style="font-size:12px;opacity:.75;margin:6px 0 3px">العنوان الفرعي</div><textarea class="rc-s" dir="auto" rows="2" placeholder="العنوان الفرعي (Enter = سطر جديد بيدك، وإلا يُقسّم تلقائياً)"></textarea><div class="rc-pv ps"></div><div style="font-size:12px;opacity:.75;margin:6px 0 3px">المكان</div><input type="text" class="rc-loc" dir="auto" placeholder="المكان" style="width:100%;box-sizing:border-box;margin-bottom:6px"></div><input type="text" class="rc-url" placeholder="رابط الفيديو (فيسبوك، تيليغرام، إنستغرام، X ...)"><div class="rc-srow" style="display:flex;align-items:center;gap:8px;margin:6px 0"><span style="font-size:13px;opacity:.85;white-space:nowrap">المصدر</span><input type="text" class="rc-src" dir="auto" placeholder="اسم القناة / الحساب" style="flex:1;min-width:0"></div><input type="text" class="rc-date" dir="auto" placeholder="تاريخ الواقعة (اختياري — فاضي = بدون تاريخ)"><label class="rc-rep-row"><input type="checkbox" class="rc-rep"> 📻 أضف الصوت من المصدر الأصلي</label><div class="rc-times"></div><button class="link rc-rangeadd" type="button">+ إضافة توقيت من نفس الفيديو</button><div class="rc-st"></div>';
            var q = function(t) {
                return a.querySelector(t)
            };
            q(".rc-t").value = e.title || "", q(".rc-s").value = e.subtitle || "", q(".rc-url").value = e.url || "", q(".rc-src").value = e.source || "", q(".rc-loc").value = e.location || "", q(".rc-date").value = e.date || "", e.file && (q(".rc-st").textContent = "ملف محلي: " + r.basename(e.file));
            var pv = function() {
                q(".pt").textContent = me(e.title, d("raw-mxt", 22)).join("  ⏎  "), q(".ps").textContent = me(e.subtitle, d("raw-mxs", 20)).join("  ⏎  ")
            };
            // shared fields: edits apply to every range that belongs to this same video
            var setAll = function(field, val) {
                idx.forEach(function(n) {
                    ne.clips[n][field] = val
                }), re()
            };
            var setTitles = function(field, val) {
                grp.run.all.forEach(function(n) { ne.clips[n][field] = val }), re()
            };
            // المكان والتاريخ بينملوا من أول فيديو بس (موقرت وحدة)، فما منعرضهم إلا بأول كرت
            grp.tFirst || (q(".rc-titles").style.display = "none", q(".rc-date").style.display = "none");
            q(".rc-t").oninput = function() {
                setTitles("title", this.value), pv()
            }, q(".rc-s").oninput = function() {
                setTitles("subtitle", this.value), pv()
            }, e._pv = pv, pv(), q(".rc-src").oninput = function() {
                setAll("source", this.value)
            }, q(".rc-loc").oninput = function() {
                setTitles("location", this.value)
            }, q(".rc-date").oninput = function() {
                setTitles("date", this.value)
            }, q(".rc-rep").checked = ne.clips.some(function(x) { return x && x.rep }), q(".rc-rep").onchange = function() {
                // خيار وحيد تحت آخر فيديو، وبيمشي على كل الفيديوهات
                var v = this.checked;
                ne.clips.forEach(function(x) { x && (x.rep = v) }), re()
            }, gi === groups.length - 1 ? (q(".rc-rep-row").style.marginTop = "10px", a.appendChild(q(".rc-rep-row"))) : q(".rc-rep-row").remove(), q(".rc-url").oninput = function() {
                setAll("url", this.value.trim())
            }, q(".rc-del").onclick = function() {
                for (var k = idx.length - 1; k >= 0; k--) ne.clips.splice(idx[k], 1);
                re(), ke()
            }, q(".rc-pick").onclick = function() {
                var t = b(!1, "اختر الفيديو", ["mp4", "mov", "m4v", "mkv", "webm"]);
                t && t[0] && (setAll("file", t[0]), ke())
            }, e._st = q(".rc-st");
            // one row per time range sharing this video
            var timesEl = q(".rc-times");
            idx.forEach(function(n, ri) {
                var c = ne.clips[n],
                    row = document.createElement("div");
                var isFold = !!sbGDriveFolder(c.url) && !c.file;
                row.className = "rc-r rc-range", row.innerHTML = (isFold ? '<label>فيديو <input type="text" class="rc-pk" placeholder="رقم/اسم" style="width:5em"></label>' : "") + '<label>من <input type="text" class="rc-f" placeholder="0:00"></label><label>إلى <input type="text" class="rc-to" placeholder="النهاية"></label>' + (idx.length > 1 ? '<button class="link rc-rangedel" type="button">حذف هذا التوقيت</button>' : "");
                var rf = row.querySelector(".rc-f"),
                    rt = row.querySelector(".rc-to");
                rf.value = ie(c.from), rt.value = ie(c.to), rf.onchange = function() {
                    c.from = oe(this.value), this.value = ie(c.from), re()
                }, rt.onchange = function() {
                    c.to = oe(this.value), this.value = ie(c.to), re()
                };
                if (isFold) {
                    var pk = row.querySelector(".rc-pk"),
                        pst = document.createElement("span");
                    pk.value = c.pick || "", pk.onchange = function() {
                        c.pick = this.value.trim(), re()
                    }, pst.className = "rc-st", row.appendChild(pst), c._st = pst, ri || (e._st = pst)
                }
                var delBtn = row.querySelector(".rc-rangedel");
                delBtn && (delBtn.onclick = function() {
                    ne.clips.splice(n, 1), re(), ke()
                }), timesEl.appendChild(row)
            }), q(".rc-rangeadd").onclick = function() {
                var last = idx[idx.length - 1],
                    clone = {};
                for (var k2 in e) "_pv" !== k2 && "_st" !== k2 && (clone[k2] = e[k2]);
                clone.from = null, clone.to = null, clone.pick = "", ne.clips.splice(last + 1, 0, clone), re(), ke()
            }, list.appendChild(a)
        }), i("raw-n") && (i("raw-n").textContent = ne.clips.length ? "(" + ne.clips.length + ")" : "")
    }

    function ye() {
        var t, e = i("raw-text").value;
        window.SubRaw ? (t = SubRaw.parse(e), ne.clips = t.map(function(t) {
            return {
                title: t.title || "",
                subtitle: t.subtitle || "",
                url: t.url || "",
                pick: t.pick || "",
                from: t.from,
                to: t.to,
                file: "",
                source: t.source || le(t.url) || "",
                location: t.location || "",
                date: t.date || "",
                notes: t.notes || "",
                // "الصوت من المصدر الأصلي" بالملاحظات = نضيف موقرت "AJ - Name Reporter" تلقائياً؛
                // صندوق البطاقة بيخلي المحرر يفعّلها يدوياً لو نسي يكتبها بالسكربت.
                rep: /الصوت\s*من\s*المصدر\s*الأصلي/.test(t.notes || "")
            }
        }), re(), ke(), i("raw-state") && (i("raw-state").textContent = ne.clips.length ? "وجدت " + ne.clips.length + " فيديو. راجع البطاقات وعدّلها." : "لم أجد فيديو. أضف بطاقة يدوياً.")) : f("وحدة الخام غير محمّلة.", "e");
        sbAutoPrefetchRaw()
    }

    // نبدأ تنزيل فيديوهات البطاقات بالخلفية فوراً بعد تحليل السكربت (مش بعدين وقت الضغط
    // على «ابنِ الخام») — هيك لما يوصل لزر البناء يكون التنزيل خلص (أو فشل وبانت رسالة
    // التعذّر فوراً من هلق، قبل ما يضيّع وقت بمراجعة النصوص والرجوع يكتشف إن الفيديو ما نزل).
    // Se() نفسها بتتحقق من الكاش أول شي، فـ«ابنِ الخام» لما يستدعيها بعدين رح يلاقي الفيديو
    // جاهز مباشرة من غير تنزيل ثاني.
    function sbAutoPrefetchRaw() {
        var items = ne.clips.filter(function(t) {
            return t.url && !t.file
        });
        if (!items.length) return;
        var done = 0,
            ok = 0;
        items.forEach(function(t) {
            Se({
                url: t.url,
                pick: t.pick || "",
                from: t.from,
                to: t.to,
                _st: t._st,
                pi: 1,
                sub: ""
            }, !0).then(function() {
                ok++
            }).catch(function() {}).then(function() {
                // إشعار واضح لما يخلص التحميل بالخلفية — حتى يعرف المستخدم إنه جاهز
                // يضغط «ابنِ الخام» من غير ما يحتاج يراقب شريط التحميل طول الوقت.
                ++done === items.length && (ok === items.length ? f("✓ تحميل " + (items.length > 1 ? "كل الفيديوهات (" + items.length + ") خلص" : "الفيديو خلص") + " — جاهز تضغط «ابنِ الخام على التايم لاين».", "ok") : ok > 0 ? f("✓ " + ok + " من " + items.length + " فيديو جاهز للبناء؛ الباقي يحتاج منك اختيار (راجع الرسائل فوق).", "w") : f("تعذّر تحميل كل الفيديوهات تلقائياً — راجع الرسائل فوق لاختيار ملف من جهازك أو التخطّي.", "e"))
            })
        })
    }

    // زر "حذف النصوص" لوضع الخام: نولّده بالـ JS بدل index.html عشان ينتشر لكل
    // النسخ المركّبة عن طريق التحديث البعيد. يمسح صندوق السكربت ورابط المستند
    // وكل البطاقات المستخرجة منه (بس وضع الخام، حسب الطلب).
    !function() {
        var actionsDiv = document.querySelector("#raw-st1 .actions");
        if (!actionsDiv || document.getElementById("raw-clear")) return;
        var btn = document.createElement("button");
        btn.type = "button", btn.id = "raw-clear", btn.className = "link", btn.textContent = "🗑️ حذف النصوص";
        actionsDiv.appendChild(btn);
        btn.onclick = function() {
            var ta = i("raw-text");
            ta && (ta.value = ""), sbRawTableHide();
            var u = i("raw-url");
            u && (u.value = "");
            ne.clips = [], re(), ke();
            var st = i("raw-state");
            st && (st.textContent = "");
            // امسح صندوق الرسائل/السجل تحت (تقرير "الحزمة"، رسائل البناء...) بالكامل كمان،
            // حتى يصير الوضع بالضبط متل أول ما تفتح الملف من جديد، مش بس صندوق السكربت.
            var logEl = i("log");
            logEl && (logEl.innerHTML = "")
        }
    }();

    // زر "أضف Name Reporter عند المؤشر" لوضع الخام: يحط الموقرت مباشرة عند موضع المؤشر
    // بنفس السيكونس المفتوح حالياً، بدون إعادة بناء الخام من الصفر — لحالة نسيان كتابة
    // "الصوت من المصدر الأصلي" بالملاحظات وقت البناء، أو أي إضافة يدوية لاحقة.
    !function() {
        var nowBtn = i("raw-now"),
            actionsDiv = nowBtn && nowBtn.closest(".actions");
        if (!actionsDiv || document.getElementById("raw-rep-now")) return;
        var btn = document.createElement("button");
        btn.type = "button", btn.id = "raw-rep-now", btn.className = "pill", btn.textContent = "📻 أضف الصوت من المصدر الأصلي";
        nowBtn.insertAdjacentElement("afterend", btn);
        btn.onclick = async function() {
            btn.disabled = !0;
            try {
                var repTpl = findReporterTpl();
                if (!repTpl) return void f('لم أجد موقرت "الصوت من المصدر الأصلي" في مكتبة الموقرتات — أضفه لمجلد Motion Graphics Templates ثم اضغط "مسح القوالب".', "w");
                var info = await m("sb_info");
                if (!info || !info.ok) return void f(info && info.error || "افتح سيكونس أولاً.", "w");
                var vtrack = Math.max(1, Math.round(d("raw-vtrack", 1))),
                    clip = await m("sb_clipAt", vtrack, info.playhead - info.zero);
                if (!clip || !clip.ok) return void f(clip && clip.error || "حط المؤشر فوق/بعد الفيديو المطلوب على V" + vtrack + " أولاً.", "w");
                var repOffset = 5 + 1 / 25;
                info.fps > 0 && (repOffset = 5 + 1 / info.fps);
                var queue = [{
                        path: repTpl.file,
                        label: _(repTpl),
                        mname: repTpl.name,
                        name: repTpl.name,
                        start: clip.start + repOffset,
                        lines: [],
                        menus: A(repTpl, 1),
                        menuNames: repTpl.menus.map(function(t) {
                            return t.label
                        }),
                        textNames: repTpl.texts.map(function(t) {
                            return t.label
                        })
                    }],
                    pr = await m("sb_placeAll", queue, 10);
                pr && pr.ok ? (pr.results || []).forEach(function(t) {
                    f("الصوت من المصدر الأصلي: " + (t.ok ? "نزل على V10 عند 00:00:05:01 من بداية الفيديو" : t.error || "فشل"), t.ok ? "ok" : "e")
                }) : f("تعذّر إضافة الصوت من المصدر الأصلي: " + (pr && pr.error || "غير معروف"), "e")
            } finally {
                btn.disabled = !1
            }
        }
    }();

    // إعادة ترتيب أزرار "ابنِ/حدّث النصوص/اختبر التنزيل" و"نسخة الآن الحمراء" بالـ JS
    // (بدل index.html) عشان توحيد الشكل والتجميع المنطقي ينتشر لكل النسخ عن طريق
    // التحديث البعيد: صف البناء أزراره متساوية بالحجم، وصف "نسخة الآن" منفصل بصرياً
    // ومعلّم كـ "إجراء خاص" عشان ما يختلط مع أزرار البناء العادية.
    !function() {
        try {
            var buildBtn = i("raw-build");
            if (buildBtn) {
                var row1 = buildBtn.closest(".actions");
                row1 && row1.classList.add("actions-eq")
            }
            var nowBtn = i("raw-now");
            if (nowBtn && !nowBtn.classList.contains("danger")) {
                nowBtn.removeAttribute("style"), nowBtn.classList.add("danger");
                var row2 = nowBtn.closest(".actions");
                if (row2 && !row2.classList.contains("actions-special")) {
                    row2.classList.add("actions-special");
                    var tag = document.createElement("span");
                    tag.className = "tag", tag.textContent = "إجراء خاص:";
                    row2.insertBefore(tag, row2.firstChild)
                }
            }
        } catch (e) {}
    }();

    async function Ee() {
        var t = i("raw-state"),
            e = (i("raw-url").value || "").trim(),
            n = window.SubGDoc && SubGDoc.docId ? SubGDoc.docId(e) : "";
        if (!n) return t.textContent = "الرابط غير صالح (يجب أن يحوي /document/d/…).", void f("رابط المستند غير صالح.", "w");
        t.textContent = "أجلب المستند…";
        try {
            var r = await Ut("https://docs.google.com/document/d/" + n + "/export?format=html", 0);
            if (200 !== r.status || /accounts\.google\.com|ServiceLogin|signin/i.test(r.url + r.body.slice(0, 3e3))) throw new Error("المستند خاص. اجعله «أي شخص لديه الرابط يمكنه العرض» ثم أعد المحاولة. (HTTP " + r.status + ")");
            var a = SubGDoc.plain(r.body);
            if (!a || !a.trim()) throw new Error("المستند فارغ أو لم أستطع قراءته.");
            i("raw-text").value = a, ye()
        } catch (e) {
            var o = String(e.message || e).slice(0, 200);
            t.textContent = "تعذّر الجلب: " + o, f("تعذّر جلب سكربت الخام: " + o, "e")
        }
    }

    function Se(t, silent) {
        // نفس ملاحظة Ht() فوق: لازم نمتص أي رفض سابق بالسلسلة المشتركة قبل ما نضيف
        // تنزيل جديد، وإلا أي فشل قديم (حتى لفيديو/رابط تاني كلياً) بيفشّل كل تنزيل
        // جاي بعده تلقائياً بنفس الخطأ القديم، من غير ما ينفّذ أي محاولة فعلية جديدة.
        return c.dlChain = (c.dlChain || Promise.resolve()).catch(function() {}).then(async function() {
            var a = function(e, n) {
                    t._st && (t._st.textContent = e, t._st.className = "rc-st" + (n ? " " + n : ""))
                },
                o = {};
            // لو هاد التنزيل صار بالخلفية تلقائياً بعد تحليل السكربت مباشرة (silent — قبل
            // ما يضغط المحرر «ابنِ الخام» أصلاً وقبل ما يصير عنده فرصة يظبط القص/الصوت)،
            // ما منقاطعه بنافذة منبثقة لازم يتفاعل معها فوراً — بس منسيب زر «ارفع من جهازك»
            // ثابت جنب الكليب يستخدمه وقته. النافذة المنبثقة الحقيقية تضل للمحاولة الفعلية
            // وقت الضغط على «ابنِ الخام».
            function showFail(onUpload, customMsg) {
                silent ? sbDlFallback(t._st, t.url, onUpload) : sbDlFailModal(t.url, onUpload, function() { sbDlFallback(t._st, t.url, onUpload) }, customMsg)
            }
            try {
                o = JSON.parse(p("sb.dlmap", "{}")) || {}
            } catch (t) {}
            var s = t.from,
                toSec = t.to,
                l = !(!i("raw-trim") || !i("raw-trim").checked) && null != s && null != toSec && toSec > s,
                u = t.url + "#v" + Math.max(1, t.pi || 1) + (t.pick ? "#p" + t.pick : "") + (l ? "#" + s + "-" + toSec : "");
            // ملفات رفعها المستخدم يدوياً (زر «ارفع الفيديو من جهازك») هي الفيديو الكامل
            // بدون أي قص — حتى لو هاد العنصر إله تايم كود (from/to)، لازم نرجّع trimmed:false
            // حتى Ce() يطبّق التايم كود كنقطتي دخول/خروج على الكليب لما يحطّه بالتايم لاين،
            // عوض ما يفترض غلط إن الملف المحفوظ متقصوص مسبقاً زي الملف يلي ينزل عادي بـ ffmpeg.
            var untrimmedManual = {};
            try {
                untrimmedManual = JSON.parse(p("sb.dlmap.manual", "{}")) || {}
            } catch (t) {}
            // فولدر درايف بدون اسم فيديو: أي ملف محفوظ لهالرابط من قبل غلط (كان ينزل أول فيديو بالفولدر)
            if (o[u] && e.existsSync(o[u]) && !(sbGDriveFolder(t.url) && !t.pick)) return a("✓ موجود مسبقاً", "ok"), {
                file: o[u],
                trimmed: l && !untrimmedManual[u]
            };
            var modalShown = !1;
            // محسوبة هون، قبل أي خطوة ممكن تفشل (زي تجهيز أداة yt-dlp)، عشان زر
            // «ارفع الفيديو من جهازك» بنافذة الفشل يضل شغّال حتى لو صار الفشل
            // بدري جداً قبل ما توصل منطق التنزيل الفعلي أصلاً.
            var x = Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]);
            l && !x && (l = !1);

            async function onManualPick(filePath) {
                sbForceRepaint();
                try {
                    if (!filePath || !e.existsSync(filePath)) return void f("الملف غير موجود.", "e");
                    a("جاري المعالجة…");
                    var fp = await Ft(filePath, x, a);
                    o[u] = fp, h("sb.dlmap", JSON.stringify(o));
                    // الملف يلي رفعه المستخدم كامل وغير مقصوص — لو هذا العنصر إله تايم كود (from/to)
                    // سجّل إنه "غير مقصوص" حتى يُطبَّق التايم كود كنقطتي دخول/خروج بالتايم لاين بدل
                    // ما يُفترض غلط إنه متقصوص مسبقاً زي ملف نزل عادي وقصّه ffmpeg.
                    try {
                        var um = JSON.parse(p("sb.dlmap.manual", "{}")) || {}
                    } catch (e9) { um = {} }
                    um[u] = !0, h("sb.dlmap.manual", JSON.stringify(um));
                    a("✓ تم حفظ الملف — أُكمل البناء تلقائياً الآن…", "ok");
                    f("حُفظ الفيديو اللي رفعته يدوياً، وأُكمل البناء تلقائياً على التايم لاين الآن.", "ok");
                    // نكمل البناء تلقائياً بدل ما نطلب من المستخدم يضغط الزر مرة ثانية — على نفس
                    // السيكونس يلي كان شغّال عليه (لو كان فيه، حتى ما ننسخ قالب جديد مكرر).
                    yt(function() {
                        return Ce(c.rawLastSeqId)
                    }).then(function() {
                        sbForceRepaint(), isKimo() && refAuto()
                    })
                } catch (err) {
                    sbForceRepaint(), f("تعذّر استخدام الملف المختار: " + String(err.message || err).slice(0, 200), "e")
                }
            }
            // روابط وكالات الأخبار (رويترز كونكت/AFP/AP/الأناضول) بتحتاج تسجيل دخول بحساب
            // مشترك ما منقدر نستخدمه تلقائياً — أي محاولة تنزيل لها مضمونة تفشل وبتضيّع وقت
            // وتطلع رسائل خطأ غامضة. نتعرّف عليها فوراً ونطلب الرفع اليدوي من أول لحظة.
            var agencyName = sbAgencyName(t.url);
            if (agencyName) {
                modalShown = !0;
                a("⛔ يحتاج تسجيل دخول (" + agencyName + ")");
                sbDlBar(t._st, 0, !0);
                showFail(onManualPick, "⛔ هذا الرابط من " + agencyName + " ويحتاج تسجيل دخول بحساب مشترك بالوكالة — ما بقدر أحمّله تلقائياً.<br>نزّل الفيديو من حسابك على " + agencyName + " وارفعه من هون.");
                throw new Error("رابط " + agencyName + " يحتاج تسجيل دخول — نزّله من حسابك وارفعه يدوياً.")
            }
            // رابط جوجل درايف (أحياناً المحرر بيضيف رابط درايف بدل رابط منصة تواصل) — yt-dlp
            // ما بيفهم جوجل درايف إطلاقاً فمحاولة تمريره له مضمونة تفشل، فنتعرّف عليه فوراً
            // ونحمّله بطريقة خاصة (Qt) تتجاوز أداة التنزيل العادية بالكامل.
            var gdriveId = sbGDriveId(t.url),
                gFolder = sbGDriveFolder(t.url),
                gPickName = "";
            if (gFolder) {
                try {
                    if (!t.pick) throw new Error("الرابط فولدر درايف — اكتب تحته اسم أو رقم الفيديو (مثلاً «12») وبعده مدى القص.");
                    a("أقرأ محتوى فولدر درايف…");
                    var gList = await sbGDriveList(gFolder, 0),
                        gHit = sbGDrivePick(gList, t.pick);
                    if (!gHit) throw new Error("ما لقيت فيديو باسم «" + t.pick + "» بالفولدر. الموجود: " + gList.map(function(x) {
                        return x.name
                    }).slice(0, 25).join("، "));
                    gdriveId = gHit.id, gPickName = gHit.name
                } catch (gErr) {
                    modalShown = !0, a("⚠ " + String(gErr.message || gErr).slice(0, 120), "e"), sbDlBar(t._st, 0, !0);
                    showFail(onManualPick, "⚠ " + String(gErr.message || gErr).slice(0, 400));
                    throw gErr
                }
            }
            if (gdriveId) {
                try {
                    a("أجهّز مجلد التنزيل…");
                    var gInfo = null;
                    try {
                        gInfo = await m("sb_info")
                    } catch (t) {}
                    var gw = gInfo && gInfo.ok && gInfo.projectPath ? r.dirname(gInfo.projectPath) : "",
                        gb = gw ? r.join(gw, "01_Video") : r.join(n.homedir(), "Downloads", "SubtitleBuilder_Materials");
                    t.sub && (gb = r.join(gb, t.sub));
                    try {
                        e.mkdirSync(gb, {
                            recursive: !0
                        })
                    } catch (t) {}
                    var gy = Math.max(1, t.pi || 1);
                    a("جاري التنزيل… Google Drive" + (gPickName ? " (" + gPickName + ")" : ""));
                    var gFile = await Qt(gdriveId, gb, gy, a, t._st);
                    // ملف درايف بينزل كامل (ما بينقص) — نسمّيه باسمه الأصلي ونطبّق مدى القص كنقطتي دخول/خروج
                    if (gPickName) try {
                        var gNice = r.join(gb, r.basename(gFile, ".mp4").replace(/^gdrive-/, "") + "-" + gPickName.replace(/[\/\\:*?"<>|]/g, "_").replace(/\.[^.]+$/, "") + ((/\.[^.]+$/.exec(gPickName) || [".mp4"])[0]).toLowerCase());
                        e.renameSync(gFile, gNice), gFile = gNice
                    } catch (t) {}
                    gFile = await Ft(gFile, x, a), o[u] = gFile, h("sb.dlmap", JSON.stringify(o));
                    try {
                        var gm = JSON.parse(p("sb.dlmap.manual", "{}")) || {};
                        gm[u] = !0, h("sb.dlmap.manual", JSON.stringify(gm))
                    } catch (t) {}
                    return sbDlBar(t._st, 0, !0), a("✓ نُزّل" + (gPickName ? " " + gPickName : ""), "ok"), {
                        file: gFile,
                        trimmed: !1,
                        bin: gw ? "01_Video" : ""
                    }
                } catch (gErr) {
                    modalShown = !0, sbDlBar(t._st, 0, !0);
                    showFail(onManualPick, "⚠ تعذّر تحميل الفيديو من جوجل درايف تلقائياً: " + String(gErr && (gErr.message || gErr)).slice(0, 200) + "<br>تأكد إن صلاحية مشاركة الملف «أي شخص لديه الرابط» (مش محصورة بأشخاص معيّنين)، ثم أعد المحاولة، أو ارفع الفيديو من جهازك مباشرة.");
                    throw new Error("جوجل درايف: " + String(gErr && (gErr.message || gErr)).slice(0, 200))
                }
            }
            try {
            var d = Date.now();
            a("أجهّز أداة التنزيل…");
            var v = await Lt(!1),
                g = null;
            try {
                g = await m("sb_info")
            } catch (t) {}
            var w = g && g.ok && g.projectPath ? r.dirname(g.projectPath) : "",
                b = w ? r.join(w, "01_Video") : r.join(n.homedir(), "Downloads", "SubtitleBuilder_Materials");
            t.sub && (b = r.join(b, t.sub));
            try {
                e.mkdirSync(b, {
                    recursive: !0
                })
            } catch (t) {}
            var k = l ? "-" + Math.round(s) + "s-" + Math.round(toSec) + "s" : "",
                y = Math.max(1, t.pi || 1),
                E = ["--playlist-items", String(y), "--no-warnings", "-o", r.join(b, "%(title).50B-%(id)s" + (y > 1 ? "-" + y : "") + k + ".%(ext)s"), "--print", "after_move:filepath"];
            E = Bt(x).concat(E), l && (E = ["--download-sections", "*" + s + "-" + toSec, "--force-keyframes-at-cuts"].concat(E));
            var plat2 = sbPlatformName(t.url);
            var S = It(t.url),
                C = null,
                M = [],
                N = !1;
            S = /instagram\.com|facebook\.com|fb\.watch/i.test(t.url) ? Dt(S) : S;
            for (var _ = 0; _ < S.length && null == C; _++) {
                a("جاري التنزيل… " + plat2 + ("بملف الكوكيز" === S[_][0] ? " (بملف الكوكيز)" : ""));
                try {
                    C = await jt(v, S[_][1].concat(E, [Ot(t.url)]), function(pc) {
                        a("جاري التنزيل… " + plat2 + ("بملف الكوكيز" === S[_][0] ? " (بملف الكوكيز)" : "") + " — " + pc + "٪"), sbDlBar(t._st, pc)
                    })
                } catch (e) {
                    if (M.push(S[_][0] + ": " + String(e.message).slice(0, 260)), !N && /unsupported url|unable to extract|nsig|HTTP Error 4(0[0-3]|29)|sign in|login required|not available|cookies|consent|rate-?limit|precondition|JSON metadata/i.test(String(e.message)) && v === _t) {
                        N = !0, a("تحديث الأداة…");
                        try {
                            await jt(v, ["-U"]), C = await jt(v, S[_][1].concat(E, [Ot(t.url)]), function(pc) {
                                a("جاري التنزيل… " + plat2 + ("بملف الكوكيز" === S[_][0] ? " (بملف الكوكيز)" : "") + " — " + pc + "٪"), sbDlBar(t._st, pc)
                            })
                        } catch (t) {
                            M.push("بعد التحديث: " + String(t.message).slice(0, 120))
                        }
                    }
                }
            }
            if (null == C) {
                var A = "";
                try {
                    A = await Pt(t.url, b, y, a, t._st)
                } catch (t) {
                    M.push("بديل: " + String(t.message || t).slice(0, 160))
                }
                if (!A) {
                    var joined = M.join(" | "),
                        hasCookieFile2 = !!(i("raw-cookies") && i("raw-cookies").value || p("sb.cookies", "")).trim();
                    if (/instagram\.com|facebook\.com|fb\.watch/i.test(t.url) && !hasCookieFile2 && /sign in|login|rate-?limit|429|403|private|restricted|consent|cookies|not available|unable to extract|HTTP Error 4\d\d/i.test(joined)) joined += " — إنستغرام/فيسبوك غالباً بيحتاج تسجيل دخول لتنزيل هذا الفيديو. جرّب إضافة متصفح مثل «Get cookies.txt LOCALLY» لتصدير ملف cookies.txt وحدّده من حقل «ملف كوكيز».";
                    modalShown = !0, sbDlBar(t._st, 0, !0), showFail(onManualPick);
                    throw new Error(joined)
                }
                C = A, l = !1
            }
            var L = C.split("\n").map(function(t) {
                return t.trim()
            }).filter(Boolean).pop();
            if (!L || !e.existsSync(L)) {
                var j = "",
                    T = 0;
                try {
                    e.readdirSync(b).forEach(function(t) {
                        var n = r.join(b, t),
                            a = e.statSync(n);
                        /\.(mp4|mkv|webm|mov|m4v)$/i.test(t) && a.mtimeMs >= d - 2e3 && a.mtimeMs > T && (T = a.mtimeMs, j = n)
                    })
                } catch (t) {}
                L = j
            }
            if (!L || !e.existsSync(L)) {
                var finalMsg = "لم يظهر الملف بعد التنزيل. " + String(C).replace(/\s+/g, " ").slice(-160);
                /(?:^|\/\/)(?:www\.)?(?:t|telegram)\.me/i.test(t.url) && (finalMsg += " — تيليغرام غالباً بيحتاج حجم الفيديو يكون أصغر من حد المعاينة (حوالي ٢٠ ميغا) حتى تقدر الأداة تشوفه بدون تسجيل دخول. لو الفيديو أكبر من هيك ما في طريقة آلية تجيبه — نزّله يدوياً من تطبيق تيليغرام نفسه وارفعه بزر «ارفع الفيديو من جهازك» تحت.");
                modalShown = !0, sbDlBar(t._st, 0, !0), showFail(onManualPick);
                throw new Error(finalMsg)
            }
            var I = C.split("\n").filter(function(t) {
                return t.trim()
            }).length;
            return I > 1 && f("الرابط أنزل " + I + " ملفات؛ اخترت الأخير. حدّد «رقم الفيديو داخل الرابط» إن أردت غيره.", "w"), L = await Ft(L, x, a), o[u] = L, h("sb.dlmap", JSON.stringify(o)), sbDlBar(t._st, 0, !0), a("✓ نُزّل", "ok"), {
                file: L,
                trimmed: l,
                bin: w ? "01_Video" : ""
            }
            } catch (outerErr) {
                // أي خطأ غير متوقع (مثلاً تعذّر تجهيز/تنزيل أداة yt-dlp نفسها، أو مشكلة
                // بالشبكة قبل ما نوصل لأي محاولة تنزيل فعلية) ما كان رح يطلع ولا رسالة
                // ولا نافذة منبثقة، ويفشل بصمت تام. هون منلتقط أي استثناء من هيك ومنعرض
                // نفس نافذة «تعذّر التحميل» دايماً، حتى لو السبب غير متوقع.
                if (!modalShown) {
                    sbDlBar(t._st, 0, !0);
                    showFail(onManualPick);
                }
                throw new Error(String(outerErr && (outerErr.message || outerErr)).slice(0, 220))
            }
        })
    }
    async function Ce(resumeSeqId) {
        !ne.clips.length && i("raw-url") && i("raw-url").value.trim() && !i("raw-text").value.trim() ? await Ee() : !ne.clips.length && i("raw-text").value.trim() && ye();
        var t = ne.clips.filter(function(t) {
            return t.url || t.file
        });
        if (t.length) {
            var e = "",
                n = !1,
                r = "";
            // استكمال تلقائي بعد «ارفع الفيديو من جهازك»: لو عندنا سيكونس شغلنا عليه من
            // محاولة البناء السابقة (resumeSeqId)، نكمل عليه مباشرة بدل ما ننسخ قالب جديد
            // مكرر — نسخ القالب مرة وحدة بس لكل محاولة بناء.
            if (resumeSeqId) e = resumeSeqId, n = !1;
            else if (i("raw-clone") && i("raw-clone").checked && i("raw-tpl") && i("raw-tpl").value) {
                var a = t[0],
                    o = ae(a.title) || le(a.url) || "خام";
                r = o.replace(/[\\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);
                var s = await m("sb_cloneSequence", i("raw-tpl").value, o, r);
                if (!s || !s.ok) return void f("تعذّر نسخ سيكونس القالب، لم أغيّر شيئاً: " + (s && s.error || ""), "e");
                r && f(s.bin ? "المجلد في المشروع: " + s.bin : "تعذّر إنشاء/نقل المجلد (" + (s.binErr || "") + "). السيكونس موجود في جذر المشروع.", s.bin ? "ok" : "w"), f("أنشأت سيكونساً جديداً باسم: " + s.name + (s.active ? "" : " (افتحه من لوحة المشروع إن لم يفتح تلقائياً)"), "ok");
                for (var seqActivated = !1, u = 0; u < 20 && !seqActivated; u++) {
                    var h = await m("sb_activeSeq");
                    if (h && h.ok && h.id === s.id) {
                        seqActivated = !0;
                        break
                    }
                    if (3 === u || 10 === u) try {
                        await m("sb_openSequence", s.id)
                    } catch (t) {}
                    await new Promise(function(t) {
                        setTimeout(t, 500)
                    })
                }
                if (!seqActivated) return void f("النسخة الجديدة «" + s.name + "» لم تصبح السيكونس النشط. افتحها (نقر مزدوج في لوحة المشروع) ثم اضغط ابنِ مرة ثانية مع إطفاء «انسخ القالب».", "e");
                e = s.id, n = !0
            }
            // نحفظ السيكونس يلي اشتغلنا عليه الآن — حتى لو فشل تنزيل فيديو ورفعه المستخدم
            // يدوياً بعدين، الاستكمال التلقائي (Ce(resumeSeqId)) يعرف يرجع لنفس السيكونس
            // بالضبط بدل ما ينسخ قالب جديد مكرر.
            if (!resumeSeqId) try {
                var curActiveSeq = e ? null : await m("sb_activeSeq");
                c.rawLastSeqId = e || (curActiveSeq && curActiveSeq.ok ? curActiveSeq.id : null)
            } catch (eA) {
                c.rawLastSeqId = e || null
            }
            var p = Math.max(1, Math.round(d("raw-vtrack", 1))),
                v = Math.max(1, Math.round(d("raw-mtrack", 16))),
                g = d("raw-gap", 0),
                w = [],
                b = String(i("raw-pi") && i("raw-pi").value || "1").split(/[,،\s]+/).map(function(t) {
                    return parseInt(t, 10)
                }).filter(function(t) {
                    return t > 0
                });
            b.length || (b = [1]);
            var x = [];
            t.forEach(function(t) {
                t.file ? x.push({
                    c: t,
                    pi: 1
                }) : b.forEach(function(e) {
                    x.push({
                        c: t,
                        pi: e
                    })
                })
            });
            for (var k = 0; k < x.length; k++) {
                var y = x[k].c,
                    E = {
                        url: y.url,
                        pick: y.pick || "",
                        from: y.from,
                        to: y.to,
                        _st: y._st,
                        pi: x[k].pi,
                        sub: r
                    };
                try {
                    var S, C = null,
                        M = null,
                        N = "";
                    if (y.file) S = y.file, C = y.from, M = y.to;
                    else {
                        var L = await Se(E);
                        S = L.file, N = r || L.bin || "", L.trimmed || (C = y.from, M = y.to)
                    }
                    r && (N = r), null != M && null != C && M <= C && (M = null), w.push({
                        path: S,
                        bin: N,
                        inSec: C,
                        outSec: M,
                        gap: g,
                        c: y
                    }), y._st && (y._st.textContent = "✓ جاهز", y._st.className = "rc-st ok")
                } catch (t) {
                    sbDlBar(y._st, 0, !0);
                    var j = String(t.message || t).slice(0, 400);
                    /login required|rate-limit|cookies/i.test(j) && (j = "الموقع يطلب تسجيل دخول: اختر ملف كوكيز (cookies.txt) في الإعدادات أو سجّل الدخول في كروم. — " + j.slice(0, 200)), y._st && (y._st.textContent = j, y._st.className = "rc-st e"), f("تعذّر تنزيل الفيديو " + (k + 1) + ": " + j, "e")
                }
            }
            var T = !w.length;
            T && f("تعذّر تنزيل كل الفيديوهات، سأكمل النصوص والموقع والمصدر على القالب بدون فيديو.", "w"), i("raw-bstate") && (i("raw-bstate").textContent = "أضع الفيديوهات…");
            var I = T ? {
                ok: !0,
                results: []
            } : await m("sb_placeRaw", w.map(function(t) {
                return {
                    path: t.path,
                    bin: t.bin,
                    inSec: t.inSec,
                    outSec: t.outSec,
                    gap: t.gap,
                    fit: !0,
                    scale: d("raw-scale", 0) || 0
                }
            }), p, 0, {
                seqId: e,
                clear: n
            });
            if (I && I.ok) {
                var O = I.results.filter(function(t) {
                    return t.ok
                });
                I.results.forEach(function(t, e) {
                    t.ok || f("الفيديو " + (e + 1) + ": " + (t.error || "لم يوضع") + " — سأكمل النصوص.", "w")
                });
                var P = O.length ? w[I.results.indexOf(O[0])].c : t[0],
                    D = O.length ? O[O.length - 1] : null,
                    B = D ? D.start + D.dur : 0,
                    F = ae(P.date) || ae(i("raw-date") && i("raw-date").value || ""),
                    H = me(P.title, d("raw-mxt", 22)),
                    $ = me(P.subtitle, d("raw-mxs", 20)),
                    q = await xe(P.url),
                    R = d("raw-blue", NaN),
                    G = await m("sb_fillRaw", {
                        seqId: e,
                        sw: O.length ? Math.min(Math.max(1, d("raw-sw", 5)), O[0].dur) : Math.max(1, d("raw-sw", 5)),
                        end: B,
                        icon: ve(P.url) >= 0 ? ve(P.url) : q.icon,
                        color2: isFinite(R) ? R : ge() >= 0 ? ge() : q.blue,
                        disableLow: !i("raw-dis-low") || i("raw-dis-low").checked,
                        disableSrc: !(!i("raw-dis-src") || !i("raw-dis-src").checked),
                        title: H,
                        sub: $,
                        loc: ae(P.location),
                        src: sbFixHandleAt(ae(P.source) || le(P.url)),
                        date: F
                    });
                if (G && G.ok && G.found > 0) {
                    I.results.forEach(function(t, e) {
                        (t.log || []).forEach(function(t) {
                            t && f("فيديو " + (e + 1) + ": " + t, "w")
                        })
                    });
                    (G.results || []).forEach(function(t) {
                        f("الخام · " + t.name + ": " + (t.note || (t.log || []).join(" | ") || "تم"), t.ok ? "ok" : "e")
                    });
                    if (O.length > 1 && !(i("raw-dis-src") && i("raw-dis-src").checked)) {
                        var srcItems = [], lastSrc = sbFixHandleAt(ae(P.source) || le(P.url));
                        for (var sk = 1; sk < O.length; sk++) {
                            var sc = w[I.results.indexOf(O[sk])].c, sv = sbFixHandleAt(ae(sc.source) || le(sc.url));
                            if (!sv || sv === lastSrc) continue;
                            lastSrc = sv;
                            var sq = await xe(sc.url);
                            srcItems.push({ at: O[sk].start, src: sv, icon: ve(sc.url) >= 0 ? ve(sc.url) : sq.icon });
                        }
                        var SR = await m("sb_rawSourceCopies", { seqId: e, end: B, items: srcItems });
                        SR && SR.ok ? (SR.results || []).forEach(function(t) {
                            f("مصدر إضافي · " + t.src + (t.error ? ": " + t.error : " (V" + t.track + ")"), t.error ? "e" : "ok")
                        }) : SR && f("تعذّر إضافة المصدر الثاني: " + SR.error, "w")
                    }
                    await placeReporterOverlays(I.results, w);
                    return i("raw-bstate") && (i("raw-bstate").textContent = ""), void f("الخام: ملأت القالب الموجود على التايم لاين (" + G.found + " عنصر) وقصصت الطبقات الطويلة على طول الفيديو.", "ok")
                }
                G && !1 === G.ok ? f("تعذّر ملء القالب الموجود: " + G.error, "e") : G && G.ok && !G.found && f("لم أجد قوالب الخام بأسمائها على هذا السيكونس. الكليبات الموجودة: " + ((G.seen || []).join(" ، ") || "لا شيء"), "w");
                var z = function(t) {
                        var e = i(t) && i(t).value;
                        return l.filter(function(t) {
                            return t.id === e
                        })[0]
                    },
                    U = z("raw-mg"),
                    J = z("raw-mg2"),
                    V = z("raw-msrc"),
                    W = z("raw-mloc"),
                    X = z("raw-mdate"),
                    Y = Math.max(1, d("raw-sw", 5)),
                    K = Math.max(1, Math.round(d("raw-xtrack", 18))),
                    Z = Math.max(1, Math.round(d("raw-dtrack", 17))),
                    Q = ae(P.date) || ae(i("raw-date") && i("raw-date").value || ""),
                    tt = {},
                    et = 0,
                    nt = 0,
                    rt = function(t, e, n, r, a) {
                        !e || r - n < .1 || ((tt[t] = tt[t] || []).push({
                            path: e.file,
                            label: _(e),
                            mname: e.name,
                            name: e.name,
                            start: n,
                            end: r,
                            lines: a,
                            menus: A(e, Math.max(1, a.filter(function(t) {
                                return t
                            }).length)),
                            menuNames: e.menus.map(function(t) {
                                return t.label
                            }),
                            textNames: e.texts.map(function(t) {
                                return t.label
                            })
                        }), et++)
                    };
                for (var at in I.results.forEach(function(t, e) {
                        if (t.ok) {
                            (t.log || []).forEach(function(t) {
                                t && f("فيديو " + (e + 1) + ": " + t, "w")
                            }), nt++;
                            var n = w[e].c,
                                r = t.start,
                                a = t.start + t.dur,
                                i = Math.min(r + Y, a),
                                o = me(n.title, d("raw-mxt", 22)),
                                s = me(n.subtitle, d("raw-mxs", 20)),
                                c = ae(n.location),
                                l = sbFixHandleAt(ae(n.source) || le(n.url)),
                                dt = ae(n.date) || Q;
                            U && o.length && rt(v, U, r, i, de(U, o, "")), J && (s.length || c) && rt(v, J, i, a, de(J, s, c)), V && l && rt(K, V, r, i, de(V, [], l)), X && dt && rt(Z, X, i, a, de(X, [], dt))
                        } else f("فيديو " + (e + 1) + ": " + (t.error || "فشل"), "e")
                    }), tt)
                    if (tt.hasOwnProperty(at)) {
                        var it = await m("sb_placeAll", tt[at], parseInt(at, 10));
                        it && !1 !== it.ok ? (it.results || []).forEach(function(t) {
                            t.ok || f("V" + at + " " + (t.name || "") + ": " + (t.error || "تحقق من النص داخل القالب"), "e")
                        }) : f("V" + at + ": " + (it && it.error || "تعذّر وضع العناوين"), "e")
                    }
                await placeReporterOverlays(I.results, w);
                et || f("لم أجد قوالب الخام في المكتبة (أضفها أولاً)، وُضعت الفيديوهات فقط.", "w"), i("raw-bstate") && (i("raw-bstate").textContent = ""), f("الخام: وُضع " + nt + " فيديو" + (et ? " مع " + et + " عنصر نصي." : "."), "ok")
            } else f(I && I.error || "تعذّر وضع الفيديوهات.", "e")
        } else f("أضف فيديو واحداً على الأقل (رابط أو ملف).", "w")
    }
    var Me = [];
    async function Ne(showMsg) {
        var t = i("raw-tpl");
        if (t) {
            var e = null;
            try {
                e = await m("sb_listSequences")
            } catch (t) {}
            if (e && e.ok) {
                Me = e.list || [], t.innerHTML = "", Me.forEach(function(e) {
                    var n = document.createElement("option");
                    n.value = e.id, n.textContent = e.name, t.appendChild(n)
                });
                var n = p("sb.rawtpl", ""),
                    r = Me.filter(function(t) {
                        return t.name === n
                    })[0] || Me.filter(function(t) {
                        return /بدون\s*ترجمة/.test(t.name) && !/[اإ]طار/.test(t.name)
                    })[0];
                r && (t.value = r.id), t.onchange = function() {
                    var e = Me.filter(function(e) {
                        return e.id === t.value
                    })[0];
                    e && h("sb.rawtpl", e.name)
                };
                // القائمة الأصلية native <select> أحياناً ما بتفتح/ما بتظهر جوا لوحة CEP
                // (كروميوم المدمج ببريمير) لما تكون جوا حاوية فيها overflow:hidden — خصوصاً
                // لما تصير القائمة طويلة (هلق ٢٧ سيكونس). B() بتحوّلها لقائمة منسدلة مبنية
                // بالـ JS (ddbtn/ddmenu) متل باقي القوائم المنسدلة بالإضافة، ومرتبطة
                // بـ document.body مباشرة فما تنحجب بسبب أي overflow:hidden بأب.
                B(t);
                // مهم: قبل هيك لو فشل الطلب كان ما في أي رسالة إطلاقاً — تحديث "فاشل بصمت"
                // صعب تشخيصه. هلق منأكد للمستخدم عدد السيكونسات يلي ظهرت فعلياً كل ضغطة.
                showMsg && f(Me.length ? "✓ تحديث القائمة: لقيت " + Me.length + " سيكونس" + (e.skipped ? " (تجاهلت " + e.skipped + " سيكونس فيها مشكلة)." : ".") : "ما في ولا سيكونس بالمشروع حالياً.", Me.length ? "ok" : "w")
            } else showMsg && f("تعذّر تحديث قائمة السيكونسات" + (e && e.error ? ": " + String(e.error).slice(0, 160) : " — جرّب تفتح سيكونس أولاً.") + "", "e")
        }
    }
    async function _e() {
        var t = ne.clips[0];
        if (t && t.url) {
            var n = parseInt(String(i("raw-pi") && i("raw-pi").value || "1").split(/[,،\s]+/)[0], 10) || 1;
            try {
                var r = await Se({
                        url: t.url,
                        pick: t.pick || "",
                        from: null,
                        to: null,
                        _st: t._st,
                        pi: n,
                        sub: ""
                    }),
                    a = 0;
                try {
                    a = e.statSync(r.file).size
                } catch (t) {}
                f("✓ نجح التنزيل: " + r.file + " (" + Math.round(a / 1048576 * 10) / 10 + " MB)", "ok")
            } catch (e) {
                var o = String(e.message || e).slice(0, 500);
                t._st && (t._st.textContent = o, t._st.className = "rc-st e"), f("فشل اختبار التنزيل: " + o, "e")
            }
        } else f("ضع رابط الفيديو أولاً.", "w")
    }
    async function Ae() {
        var t = ne.clips[0];
        if (t) {
            var e = await xe(t.url),
                n = d("raw-blue", NaN),
                r = {
                    color2: isFinite(n) ? n : ge() >= 0 ? ge() : e.blue,
                    disableLow: !i("raw-dis-low") || i("raw-dis-low").checked,
                    disableSrc: !(!i("raw-dis-src") || !i("raw-dis-src").checked),
                    icon: ve(t.url) >= 0 ? ve(t.url) : e.icon,
                    sw: Math.max(1, d("raw-sw", 5)),
                    end: 0,
                    title: me(t.title, d("raw-mxt", 22)),
                    sub: me(t.subtitle, d("raw-mxs", 20)),
                    loc: ae(t.location),
                    src: sbFixHandleAt(ae(t.source) || le(t.url)),
                    date: ae(t.date) || ae(i("raw-date") && i("raw-date").value || "")
                },
                a = await m("sb_fillRaw", r);
            a && a.ok ? a.found ? (a.results || []).forEach(function(t) {
                f("تحديث · " + t.name + ": " + (t.note || (t.log || []).join(" | ") || "تم"), t.ok ? "ok" : "e")
            }) : f("لم أجد قوالب الخام على السيكونس الحالي.", "w") : f("تعذّر التحديث: " + (a && a.error || ""), "e")
        } else f("لا توجد بيانات.", "w")
    }
    // لصق من مستند قوقل (حتى لو حساب شركة ما بتفتحه الإضافة): النسخ من المستند بيحمل الجدول والروابط كـ HTML،
    // فمنحوّله لنص فيه الرابط الحقيقي بدل كلمة «فيديو» لحالها.
    i("raw-text") && i("raw-text").addEventListener("paste", function(ev) {
        try {
            var cd = ev.clipboardData, h = cd && cd.getData("text/html");
            if (!h || !/<a\s|<table/i.test(h) || !window.SubGDoc) return;
            var txt = SubGDoc.plain(h);
            if (!txt || !txt.trim()) return;
            ev.preventDefault();
            var ta = this, a0 = ta.selectionStart, a1 = ta.selectionEnd;
            ta.value = ta.value.slice(0, a0) + txt + ta.value.slice(a1), ta.selectionStart = ta.selectionEnd = a0 + txt.length;
            ta.dispatchEvent(new Event("input", { bubbles: !0 }));
            /<table/i.test(h) && sbRawTableView(h)
        } catch (x) {}
    });
    // نعرض الجدول الملصوق متل ما هو بالمتصفح (نسخة نظيفة: نص وروابط بس، بلا ستايلات أو سكربتات)،
    // والنص اللي بيقرأه المحلل بيضل بالصندوق المخفي — «تعديل كنص» بيرجّعه.
    function sbRawTableView(html) {
        var ta = i("raw-text");
        if (!ta) return;
        var doc = new DOMParser().parseFromString(html, "text/html"),
            OK = { TABLE: 1, TBODY: 1, THEAD: 1, TR: 1, TD: 1, TH: 1, P: 1, BR: 1, A: 1, B: 1, STRONG: 1, UL: 1, OL: 1, LI: 1 };
        function clean(src, dst) {
            [].forEach.call(src.childNodes, function(nd) {
                if (nd.nodeType === 3) return void dst.appendChild(document.createTextNode(nd.nodeValue));
                if (nd.nodeType !== 1 || /^(SCRIPT|STYLE|META|LINK|TITLE)$/.test(nd.tagName)) return;
                var out = dst;
                if (OK[nd.tagName]) {
                    out = document.createElement(nd.tagName);
                    if (nd.tagName === "A") {
                        var hr = String(nd.getAttribute("href") || "");
                        var m = /[?&]q=([^&]+)/.exec(hr);
                        /google\.com\/url/i.test(hr) && m && (hr = decodeURIComponent(m[1]));
                        /^https?:\/\//i.test(hr) && (out.href = hr, out.title = hr, out.onclick = function(ev) { ev.preventDefault(); try { window.cep.util.openURLInDefaultBrowser(this.href) } catch (x) {} })
                    }
                    (nd.tagName === "TD" || nd.tagName === "TH") && (out.style.cssText = "border:1px solid rgba(255,255,255,.18);padding:6px 8px;vertical-align:top");
                    nd.tagName === "P" && (out.style.margin = "0 0 4px");
                    dst.appendChild(out)
                }
                clean(nd, out)
            })
        }
        var box = i("raw-tview");
        box || (box = document.createElement("div"), box.id = "raw-tview", ta.parentNode.insertBefore(box, ta));
        box.innerHTML = "", box.setAttribute("dir", "rtl"), box.style.cssText = "max-height:420px;overflow:auto;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px;margin-bottom:6px;font-size:13px;line-height:1.5";
        var bar = document.createElement("div");
        bar.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;opacity:.85";
        bar.innerHTML = '<span>📋 الجدول الملصوق</span>';
        var ed = document.createElement("button");
        ed.type = "button", ed.className = "link", ed.textContent = "✏️ تعديل كنص", ed.onclick = sbRawTableHide, bar.appendChild(ed), box.appendChild(bar);
        var body = document.createElement("div");
        clean(doc.body, body), [].forEach.call(body.querySelectorAll("table"), function(tb) { tb.style.cssText = "border-collapse:collapse;width:100%" }), box.appendChild(body);
        ta.style.display = "none"
    }
    function sbRawTableHide() {
        var b = i("raw-tview");
        b && b.remove(), i("raw-text") && (i("raw-text").style.display = "")
    }
    i("raw-parse") && (i("raw-parse").onclick = function() {
        try {
            ye()
        } catch (t) {
            f(t.message, "e")
        }
    }, i("raw-load").onclick = function() {
        Ee()
    }, ne.clips.length || ne.clips.push({
        title: "",
        subtitle: "",
        url: "",
        from: null,
        to: null,
        file: "",
        source: "",
        location: ""
    }), i("raw-add").onclick = function() {
        ne.clips.push({
            title: "",
            subtitle: "",
            url: "",
            from: null,
            to: null,
            file: "",
            source: "",
            location: ""
        }), re(), ke()
    }, i("raw-build").onclick = function() {
        yt(Ce).then(function() {
            isKimo() && refAuto()
        })
    }, i("raw-dltest") && (i("raw-dltest").onclick = function() {
        yt(_e)
    }), i("raw-apply") && (i("raw-apply").onclick = function() {
        yt(Ae)
    }), i("raw-now") && (i("raw-now").onclick = async function() {
        var btn = i("raw-now");
        btn.disabled = !0;
        try {
            var cur = await m("sb_activeSeq");
            if (!cur || !cur.ok || !cur.id) return void f("افتح السيكونس المطلوب تحويله لنسخة أحمر «الآن» أولاً، ثم اضغط الزر.", "w");
            var newName = String(cur.name || "نسخة") + " الآن";
            f("أنسخ السيكونس الحالي «" + cur.name + "» باسم «" + newName + "» (بكل ما عليه بالتايم لاين)…", "ok");
            var cl = await m("sb_cloneSequence", cur.id, newName, null);
            if (!cl || !cl.ok) return void f("تعذّر نسخ السيكونس: " + (cl && cl.error || ""), "e");
            var activated = !1;
            for (var ci = 0; ci < 20 && !activated; ci++) {
                var hAct = await m("sb_activeSeq");
                if (hAct && hAct.ok && hAct.id === cl.id) {
                    activated = !0;
                    break
                }
                if (3 === ci || 10 === ci) try {
                    await m("sb_openSequence", cl.id)
                } catch (t) {}
                await new Promise(function(res) {
                    setTimeout(res, 500)
                })
            }
            if (!activated) return void f("النسخة الجديدة «" + cl.name + "» لم تصبح نشطة بعد. افتحها (نقر مزدوج بلوحة المشروع) ثم اضغط الزر مرة ثانية.", "e");
            f("أنشأت النسخة: " + cl.name + " — كل الفيديو والنصوص والتوقيت بقيت كما هي، رح أغيّر فقط الألوان والشعار عليها.", "ok");
            f(cl.bin ? "المجلد في المشروع: " + cl.bin : "تعذّر وضعها بنفس مجلد السيكونس الأصلي (" + (cl.binErr || "") + "). رح تكون بجذر المشروع — انقلها يدوياً إذا حبيت.", cl.bin ? "ok" : "w");
            // اللون "اللون العام"/"اللون" بالموقرتين هو قائمة منسدلة (مش لون مباشر)، وأنت أكدت إنه الخيار الأول
            // بالقائمة أحمر. قراءة أسماء الخيارات من ملف الموقرت مش موثوقة دايماً لموقرت موجود فعلاً على
            // السيكونس (نفس القيد الموجود أصلاً بخيار "رقم خيار اللون الأزرق" اليدوي بوضع الخام العادي)، فبجرّب
            // أقرأها تلقائياً أولاً، وإذا فشلت بستخدم رقم الخيار مباشرة (افتراضياً ٠ كما أكدت، وقابل للتغيير).
            var titleNames = ["AJ - RAW Title 1", "AJ - Title 2 RAW", "AJ - Name Reporter"],
                redIdxDefault = d("raw-red", 0),
                fr1 = await m("sb_findClipsByName", titleNames);
            if (fr1 && fr1.ok)
                for (var nm in fr1.found) {
                    var info = fr1.found[nm],
                        done = !1,
                        idx = -1;
                    if (info.path) try {
                        var defn = await F(info.path, !1),
                            colorMenu = (defn.menus || []).filter(function(mm) {
                                return /^\s*اللون|colou?r/i.test(String(mm.label || ""))
                            })[0];
                        if (colorMenu)
                            for (var ii = 0; ii < colorMenu.options.length; ii++)
                                if (/[اأآ]حمر|red/i.test(colorMenu.options[ii])) {
                                    idx = ii;
                                    break
                                }
                    } catch (te) {}
                    var useIdx = idx >= 0 ? idx : redIdxDefault,
                        mr = await m("sb_setMogrtMenu", info.track, info.name, "^\\s*اللون|colou?r", useIdx);
                    mr && mr.ok ? f("غيّرت لون «" + nm + "» إلى أحمر (خيار رقم " + useIdx + (idx >= 0 ? " — من قراءة خيارات الموقرت" : " — الافتراضي") + ").", "ok") : f("تعذّر تغيير لون «" + nm + "» تلقائياً: " + (mr && mr.error || "غير معروف") + ". إذا رقم ٠ مش الصحيح، غيّره بحقل «رقم خيار اللون الأحمر» بإعدادات الخام.", "w")
                } else f("ما لقيت على السيكونس موقرتات عنوان بأسماء: " + titleNames.join("، ") + ".", "w");
            // "Logo AJA" مش كليب مختلف لازم يتبدّل — هو نفسه موقرت فيه قائمة منسدلة اسمها "Menu Control" بخيارين
            // "AJA" و"AJA Now"، فبس بنبدّل خيار القائمة زي ما عملنا باللون، بدون أي حذف/استيراد لملف جديد.
            var fr2 = await m("sb_findClipsByName", ["Logo AJA"]),
                logoIdxDefault = d("raw-logoidx", 1);
            if (!fr2 || !fr2.ok || !fr2.found["Logo AJA"]) f('ما لقيت كليب باسم "Logo AJA" على السيكونس لأبدّله.', "w");
            else {
                var logoInfo = fr2.found["Logo AJA"],
                    logoIdx = -1;
                if (logoInfo.path) try {
                    var ldefn = await F(logoInfo.path, !1),
                        logoMenu = (ldefn.menus || [])[0];
                    if (logoMenu)
                        for (var li = 0; li < logoMenu.options.length; li++)
                            if (/now|الآن/i.test(logoMenu.options[li])) {
                                logoIdx = li;
                                break
                            }
                } catch (tel) {}
                var useLogoIdx = logoIdx >= 0 ? logoIdx : logoIdxDefault,
                    rr = await m("sb_setMogrtMenu", logoInfo.track, logoInfo.name, "menu\\s*control|قائمة|شعار", useLogoIdx);
                rr && rr.ok ? f('بدّلت الشعار إلى "AJA Now" (خيار رقم ' + useLogoIdx + (logoIdx >= 0 ? " — من قراءة خيارات الموقرت" : " — الافتراضي") + ").", "ok") : f("تعذّر تبديل الشعار: " + (rr && rr.error || "غير معروف") + ". إذا رقم ١ مش الصحيح، غيّره بحقل «رقم خيار شعار AJA Now» بإعدادات الخام.", "w")
            }
            if (isKimo()) try {
                await refSwapRed()
            } catch (te) {
                f("تبديل الإحالة: " + te.message, "w")
            }
            f('انتهت نسخة «' + newName + '» — تحقّق منها على التايم لاين.', "ok")
        } finally {
            btn.disabled = !1
        }
    }), ["raw-blue", "raw-red", "raw-logoidx", "raw-pi", "raw-mxt", "raw-mxs", "raw-sw", "raw-vtrack", "raw-mtrack", "raw-xtrack", "raw-dtrack", "raw-scale", "raw-gap"].forEach(function(t) {
        var e = i(t);
        if (e) {
            var n = p("sb." + t, "");
            ("raw-mxt" === t || "raw-mxs" === t) && parseInt(n, 10) > 26 && (n = ""), "" !== n && (e.value = n), e.onchange = function() {
                h("sb." + t, e.value), ne.clips.forEach(function(t) {
                    t._pv && t._pv()
                })
            }
        }
    }), i("raw-cookies") && (i("raw-cookies").value = p("sb.cookies", ""), i("raw-cookies").onchange = function() {
        h("sb.cookies", this.value.trim())
    }, i("raw-cookies-pick") && (i("raw-cookies-pick").onclick = function() {
        var t = b(!1, "ملف الكوكيز (cookies.txt)", ["txt"]);
        t && t[0] && (i("raw-cookies").value = t[0], h("sb.cookies", t[0]))
    })), ["raw-dis-low", "raw-dis-src", "raw-kash"].forEach(function(t) {
        var e = i(t);
        if (e) {
            var n = p("sb." + t, "");
            "" !== n && (e.checked = "1" === n), e.onchange = function() {
                h("sb." + t, e.checked ? "1" : "0")
            }
        }
    }), i("raw-trim") && (i("raw-trim").checked = "1" === p("sb.rawtrim", "0"), i("raw-trim").onchange = function() {
        h("sb.rawtrim", this.checked ? "1" : "0")
    }), ke(), ce());

    var sbQuoteTpls = [];

    async function sbQuoteTplPopulate() {
        var sel = i("q-tpl");
        if (!sel) return;
        var e = null;
        try {
            e = await m("sb_listSequences")
        } catch (t) {}
        if (e && e.ok) {
            sbQuoteTpls = e.list || [], sel.innerHTML = "", sbQuoteTpls.forEach(function(e) {
                var n = document.createElement("option");
                n.value = e.id, n.textContent = e.name, sel.appendChild(n)
            });
            var saved = p("sb.qtpl", ""),
                match = sbQuoteTpls.filter(function(t) {
                    return t.name === saved
                })[0] || sbQuoteTpls.filter(function(t) {
                    return /اقتباس|quote/i.test(t.name)
                })[0];
            match && (sel.value = match.id), sel.onchange = function() {
                var e = sbQuoteTpls.filter(function(e) {
                    return e.id === sel.value
                })[0];
                e && h("sb.qtpl", e.name)
            }
        }
    }
    i("q-tpl-r") && (i("q-tpl-r").onclick = function() {
        sbQuoteTplPopulate()
    });

    function sbQuoteRender(q) {
        i("q-title").value = q.title || "", i("q-source").value = q.source || "", i("q-location").value = q.location || "", i("q-gname").value = q.guestName || "", i("q-gtitle").value = q.guestTitle || "";
        i("q-n").textContent = q.lines.length;
        var fmt = function(s) {
            if (s == null) return "";
            var h = Math.floor(s / 3600), m2 = Math.floor(s % 3600 / 60), sec = Math.floor(s % 60);
            return (h ? h + ":" : "") + (h && m2 < 10 ? "0" : "") + m2 + ":" + (sec < 10 ? "0" : "") + sec
        };
        i("q-lines").innerHTML = q.lines.map(function(ln, idx) {
            return '<div class="rc-row" style="display:flex;gap:8px;align-items:center;margin:4px 0"><span class="muted" dir="ltr" style="min-width:48px">' + fmt(ln.start) + "</span><input data-qi=\"" + idx + '" type="text" dir="auto" style="flex:1" value="' + String(ln.text || "").replace(/"/g, "&quot;") + '"></div>'
        }).join(""), i("q-lines").querySelectorAll("input[data-qi]").forEach(function(inp) {
            inp.addEventListener("change", function() {
                var idx = parseInt(inp.getAttribute("data-qi"), 10);
                c.quote && c.quote.lines[idx] && (c.quote.lines[idx].text = inp.value)
            })
        }), i("q-st2").hidden = !1, i("q-st3").hidden = !1
    }
    i("q-parse") && (i("q-parse").onclick = function() {
        try {
            var txt = i("q-text").value || "";
            if (!txt.trim()) return void f("الصق سكربت الاقتباس أولاً.", "w");
            var q = SubQuote.parse(txt);
            c.quote = q, sbQuoteRender(q), i("q-state").textContent = "تم: " + q.lines.length + " سطر ترجمة.", f("حلّلت سكربت الاقتباس: العنوان، " + (q.guestName ? "الضيف (" + q.guestName + ")، " : "") + q.lines.length + " سطر ترجمة بتوقيت.", "ok")
        } catch (t) {
            f(t.message, "e")
        }
    }), i("q-load") && (i("q-load").onclick = async function() {
        var st = i("q-state"),
            url = (i("q-url").value || "").trim(),
            docid = window.SubGDoc && SubGDoc.docId ? SubGDoc.docId(url) : "";
        if (!docid) return st.textContent = "الرابط غير صالح (يجب أن يحوي /document/d/…).", void f("رابط المستند غير صالح.", "w");
        st.textContent = "أجلب المستند…";
        try {
            var r = await Ut("https://docs.google.com/document/d/" + docid + "/export?format=html", 0);
            if (200 !== r.status || /accounts\.google\.com|ServiceLogin|signin/i.test(r.url + r.body.slice(0, 3e3))) throw new Error("المستند خاص. اجعله «أي شخص لديه الرابط يمكنه العرض» ثم أعد المحاولة. (HTTP " + r.status + ")");
            var a = SubGDoc.plain(r.body);
            if (!a || !a.trim()) throw new Error("المستند فارغ أو لم أستطع قراءته.");
            i("q-text").value = a, st.textContent = "تم الجلب ✓"
        } catch (e) {
            var msg = String(e.message || e).slice(0, 200);
            st.textContent = "تعذّر الجلب: " + msg, f("تعذّر جلب سكربت الاقتباس: " + msg, "e")
        }
    });

    async function sbQuoteBuild() {
        var bst = i("q-bstate"),
            q = c.quote;
        if (!q || !q.lines || !q.lines.length) return bst.textContent = "حلّل السكربت أولاً.", void f("حلّل سكربت الاقتباس أولاً (الخطوة ١).", "w");
        var vfile = (i("q-vfile").value || "").trim();
        if (!vfile) return bst.textContent = "اكتب اسم ملف الفيديو.", void f("اكتب اسم ملف الفيديو كما أضفته للمشروع.", "w");
        function cleanPunct(s) {
            return String(s || "").replace(/(^|[^\d])[.,،؛;]+|[.,،؛;]+(?=[^\d]|$)/g, "$1").replace(/[ \t]{2,}/g, " ").trim()
        }
        // نثبّت معرّف السيكونس المقصود بهذا البناء ونعيد التحقّق منه قبل كل خطوة تلمس التايم لاين (وضع
        // الفيديو، تعديل الموقرتات، بناء تراك الترجمة). البناء بياخد وقت (تفريغ/محاذاة/تحميل)، فإذا المستخدم
        // بدّل السيكونس النشط ببريمير وقت ما الأداة شغالة، ما منكمل على سيكونس غلط — منوقف ونخبره بوضوح.
        var targetSeqId = null;

        async function ensureSeq(label) {
            if (!targetSeqId) return !0;
            var a = await m("sb_activeSeq");
            if (a && a.ok && a.id === targetSeqId) return !0;
            try {
                await m("sb_openSequence", targetSeqId)
            } catch (t) {}
            await new Promise(function(res) {
                setTimeout(res, 300)
            });
            a = await m("sb_activeSeq");
            if (a && a.ok && a.id === targetSeqId) return !0;
            return bst.textContent = "توقّف — السيكونس النشط تغيّر.", f("توقّفت قبل " + label + ": السيكونس النشط ببريمير تغيّر عن السيكونس المقصود لهذا البناء (يمكن فتحت أو ضغطت سيكونس تانية وقت ما كانت الأداة شغّالة). افتح السيكونس الصحيح من جديد وأعد تشغيل البناء عشان ما يتوزّع شي على سيكونس غلط.", "e"), !1
        }
        if (i("q-clone") && i("q-clone").checked && i("q-tpl") && i("q-tpl").value) {
            var baseName = (cleanPunct(q.title) || q.guestName || "اقتباس").replace(/[\\\/:*?"<>|]/g, " ").replace(/\s+/g, " ").trim().slice(0, 70);
            bst.textContent = "أنسخ سيكونس القالب…";
            var cl = await m("sb_cloneSequence", i("q-tpl").value, baseName, baseName);
            if (!cl || !cl.ok) return bst.textContent = "تعذّر نسخ القالب.", void f("تعذّر نسخ سيكونس القالب، لم أغيّر شيئاً: " + (cl && cl.error || ""), "e");
            f("أنشأت سيكونساً جديداً باسم: " + cl.name + (cl.active ? "" : " (افتحه من لوحة المشروع إن لم يفتح تلقائياً)"), "ok");
            var activated = false;
            for (var ci = 0; ci < 20 && !activated; ci++) {
                var hAct = await m("sb_activeSeq");
                if (hAct && hAct.ok && hAct.id === cl.id) {
                    activated = true;
                    break
                }
                if (3 === ci || 10 === ci) try {
                    await m("sb_openSequence", cl.id)
                } catch (t) {}
                await new Promise(function(res) {
                    setTimeout(res, 500)
                })
            }
            if (!activated) return bst.textContent = "السيكونس الجديد لم يصبح نشطاً.", void f("النسخة الجديدة «" + cl.name + "» لم تصبح السيكونس النشط. افتحها (نقر مزدوج بلوحة المشروع) ثم اضغط ابنِ مرة ثانية.", "e");
            targetSeqId = cl.id
        } else {
            var curAct = await m("sb_activeSeq");
            curAct && curAct.ok && curAct.id && (targetSeqId = curAct.id)
        }
        var vtrack = d("q-vtrack", 1),
            ttrack = d("q-ttrack", 10);
        if (!await ensureSeq("وضع الفيديو")) return;
        bst.textContent = "أضع الفيديو…";
        // the clip's usable range: an explicit "mm:ss - mm:ss" field if the script has one, otherwise fall
        // back to the span the سابتيتل lines themselves cover (min start → max end) — a hook-variant script
        // often has no top-level range field at all.
        var tFrom = q.timeRange ? q.timeRange.from : null,
            tTo = q.timeRange ? q.timeRange.to : null;
        if (tFrom == null && tTo == null && q.lines.length) {
            var starts = q.lines.map(function(l) {
                    return l.start
                }).filter(function(v) {
                    return v != null
                }),
                ends = q.lines.map(function(l) {
                    return l.end
                }).filter(function(v) {
                    return v != null
                });
            starts.length && ends.length && (tFrom = Math.min.apply(null, starts), tTo = Math.max.apply(null, ends))
        }
        var vr, dur, hookDur = 0;
        if (q.hook && q.hook.start != null && q.hook.text) {
            bst.textContent = "أضع الهوك ثم الفيديو الرئيسي…";
            vr = await m("sb_placeQuoteVideoHook", vfile, vtrack, q.hook.start, q.hook.end, tFrom, tTo, null);
            if (!vr || !vr.ok) return bst.textContent = "تعذّر وضع الهوك والفيديو.", void f("تعذّر وضع مقطعي الهوك والفيديو: " + (vr && vr.error || "غير معروف") + ". تأكد أن اسم الملف مطابق لملف مستورد بالمشروع.", "e");
            hookDur = vr.hookDur || 0, dur = vr.totalDur || hookDur + (vr.mainDur || 0);
            f("وضعت الهوك (" + Math.round(hookDur * 10) / 10 + " ث) ثم الفيديو الرئيسي (" + Math.round((vr.mainDur || 0) * 10) / 10 + " ث) على V" + vtrack + " — إجمالي " + Math.round(dur * 10) / 10 + " ث. " + (vr.log || []).join(" | "), "ok");
            if (hookDur > 0) {
                bst.textContent = "أزيح باقي العناصر على التايم لاين بعد الهوك…";
                var shr = await m("sb_shiftTracksForHook", vr.clipName || "", hookDur);
                shr && shr.ok ? f("أُزيحت باقي العناصر (العنوان/الاسم/المصدر/المكان والجرافيكس) بمقدار " + Math.round(hookDur * 10) / 10 + " ث عشان تبلش بعد الهوك تماماً." + (shr.log && shr.log.length ? " (" + shr.log.join(" | ") + ")" : ""), "ok") : f("تعذّر إزاحة باقي العناصر على التايم لاين بعد الهوك: " + (shr && shr.error || "غير معروف"), "e")
            }
        } else {
            vr = await m("sb_placeQuoteVideo", vfile, vtrack, 0, null, tFrom, tTo);
            if (!vr || !vr.ok) return bst.textContent = "تعذّر وضع الفيديو.", void f("تعذّر وضع الفيديو: " + (vr && vr.error || "غير معروف") + ". تأكد أن اسم الملف مطابق لملف مستورد بالمشروع.", "e");
            f("وضعت الفيديو على V" + vtrack + (tFrom != null || tTo != null ? " (مقصوص " + (tFrom || 0) + "–" + (tTo != null ? tTo : "…") + " ث)" : "") + " — المدة على التايم لاين: " + Math.round((vr.dur || 0) * 10) / 10 + " ث. " + (vr.log || []).join(" | "), "ok"), dur = vr.dur || (q.lines.length ? q.lines[q.lines.length - 1].end : 10)
        }
        c.quoteVideo = {
            path: vr.path || "",
            tFrom: tFrom || 0,
            tTo: tTo != null ? tTo : (tFrom || 0) + dur
        };
        var fillRules = [{
                key: "title",
                re: "title\\s*1|raw\\s*title|^عنوان$"
            }, {
                key: "src",
                re: "(^|[\\s-])source$|مصدر"
            }, {
                key: "loc",
                re: "location\\s*date|موقع|مكان"
            }, {
                key: "name",
                re: "title\\s*2\\s*raw|\\bname\\b|guest|strap|ضيف|اسم"
            }, {
                key: "date",
                re: "info\\s*date"
            }],
            fillTexts = {
                title: q.title ? [cleanPunct(q.title)] : [],
                src: q.source ? [cleanPunct(q.source)] : [],
                loc: q.location ? [cleanPunct(q.location)] : [],
                name: q.guestName ? [cleanPunct(q.guestName), cleanPunct(q.guestTitle || "")] : [],
                date: []
            };
        if (!await ensureSeq("تعديل الموقرتات")) return;
        bst.textContent = "أعدّل الموقرتات الموجودة على السيكونس…";
        var fr = await m("sb_fillQuote", {
            rules: fillRules,
            texts: fillTexts
        });
        if (fr && fr.ok) {
            Object.keys(fr.filled || {}).forEach(function(k) {
                var r = fr.filled[k];
                f("   [" + k + "] V" + r.track + " “" + r.name + "”: " + (r.ok ? r.note || "تم التعديل" : r.error || "فشل"), r.ok ? "ok" : "e")
            }), (fr.missing || []).length && f("ما لقيت على السيكونس كليب يطابق: " + fr.missing.join("، ") + ". الكليبات الموجودة فعلياً: " + (fr.clips || []).join(" | "), "w");
            // غيّر أيقونة المصدر لتطابق منصة اللينك (يوتيوب/فيسبوك/تيليغرام/...) — موقرت المصدر بوضع الاقتباس
            // كليب جاهز على السيكونس (ما بينزل من المكتبة من جديد)، فبقرا تعريفه مباشرة من مساره لمعرفة خيارات
            // قائمة الأيقونة، وبعدين غيّرها بالكود عبر sb_setMogrtMenu.
            var srcRes = fr.filled && fr.filled.src;
            if (srcRes && srcRes.ok && srcRes.path && q.link) try {
                var srcInfo = await F(srcRes.path, !1),
                    iconMenu = (srcInfo.menus || []).filter(function(mm) {
                        return /ايقون|أيقون|icon/i.test(String(mm.label || ""))
                    })[0] || (srcInfo.menus || [])[0],
                    plat = pe(q.link);
                if (iconMenu && plat) {
                    var idx = -1;
                    for (var ii = 0; ii < iconMenu.options.length; ii++)
                        if (plat[2].test(String(iconMenu.options[ii]))) {
                            idx = ii;
                            break
                        }
                    if (idx >= 0) {
                        var mr = await m("sb_setMogrtMenu", srcRes.track, srcRes.name, "ايقون|أيقون|icon", idx);
                        mr && mr.ok ? f("غيّرت أيقونة المصدر لتطابق منصة الرابط.", "ok") : f("تعذّر تغيير أيقونة المصدر: " + (mr && mr.error || "غير معروف"), "w")
                    } else f("ما لقيت أيقونة تطابق منصة الرابط ضمن خيارات موقرت المصدر: " + iconMenu.options.join(" ، "), "w")
                } else plat || f("ما تعرّفت على منصة اللينك (" + q.link + ") لتغيير أيقونة المصدر.", "w")
            } catch (te) {
                f("تعذّر قراءة خيارات أيقونة المصدر: " + String(te.message || te), "w")
            }
        } else f("تعذّر تعديل موقرتات العنوان/المصدر/المكان/الاسم: " + (fr && fr.error || "غير معروف"), "e");
        // نص الهوك الكامل بينحط على موقرت "AJ_Highlight 02" من المكتبة — مش نسخة وحدة فيها كل النص، إنما عدة
        // نسخ متتالية بنفس الموقرت، كل وحدة فيها كلمتين بالكتير، تتوالى على طول مدة الهوك (زي ترتيب كلمات
        // الهايلايت بوضع الراو بالضبط). التوقيت لكل نسخة متناسب مع عدد كلماتها من إجمالي كلمات الهوك.
        if (q.hook && q.hook.text) {
            var hlMogrt = Wt(/AJ[_\s]*Highlight\s*0?2|هايلايت\s*0?2/i);
            if (!hlMogrt) f('ما لقيت موقرت "AJ_Highlight 02" بمكتبتك — تأكد إنه مسجّل فيها بنفس الاسم تقريباً، أو خبرني الاسم الصحيح.', "w");
            else {
                bst.textContent = "أنزّل موقرتات الهايلايت للهوك…";
                var hlWords = cleanPunct(q.hook.text).split(/\s+/).filter(Boolean),
                    hlChunks = [];
                for (var hwi = 0; hwi < hlWords.length; hwi += 2) hlChunks.push(hlWords.slice(hwi, hwi + 2));
                var hlTotalW = hlWords.length,
                    hlTotalDur = hookDur || dur,
                    hlCur = 0,
                    hlItems = hlChunks.map(function(chunk, idx) {
                        var share = chunk.length / hlTotalW,
                            cStart = hlCur,
                            isLast = idx === hlChunks.length - 1,
                            cEnd = isLast ? hlTotalDur : Math.min(hlTotalDur, hlCur + hlTotalDur * share);
                        cEnd <= cStart && (cEnd = Math.min(hlTotalDur, cStart + .3)), hlCur = cEnd;
                        var shaped = SubShape.shapeLines(chunk, {
                            fields: Math.max(1, (hlMogrt.texts || []).length),
                            minLines: 1,
                            maxWords: 2,
                            maxChars: hlMogrt.maxChars,
                            shape: !1,
                            kashida: !1
                        });
                        return {
                            path: hlMogrt.file,
                            label: _(hlMogrt),
                            mname: hlMogrt.name,
                            name: hlMogrt.name,
                            start: cStart,
                            end: cEnd,
                            lines: shaped.lines,
                            menus: A(hlMogrt, shaped.lines.length, !0),
                            menuNames: hlMogrt.menus.map(function(t) {
                                return t.label
                            }),
                            textNames: hlMogrt.texts.map(function(t) {
                                return t.label
                            }),
                            scaleAbs: i("o-hlscale") && d("o-hlscale", 50) > 0 ? d("o-hlscale", 50) : 50
                        }
                    }),
                    hlR = await m("sb_placeAll", hlItems, d("q-ttrack", 10)),
                    hlOk = hlR && hlR.ok && hlR.results ? hlR.results.filter(function(t) {
                        return t.ok
                    }).length : 0;
                hlOk === hlItems.length ? f("نزّلت " + hlOk + " موقرت هايلايت للهوك (" + hlChunks.map(function(c) {
                    return c.join(" ")
                }).join(" | ") + ") على V" + hlR.track + ".", "ok") : f("نزّل " + hlOk + " من " + hlItems.length + " موقرت هايلايت للهوك." + (hlR && hlR.error ? " خطأ: " + hlR.error : ""), hlOk ? "w" : "e")
            }
        }
        async function setIO() {
            var io = await m("sb_setSeqIO", dur);
            io && io.ok ? f("ضبطت إن/آوت السيكونس للتصدير (٠ – " + Math.round(dur * 10) / 10 + " ث).", "ok") : f("تعذّر ضبط إن/آوت السيكونس: " + (io && io.error || ""), "w")
        }
        // الترجمة بتنزل كتراك كابشن أصلي (CC) مش موقرت — الستايل بتحدده إنت بعدين من بريمير مباشرة.
        // إذا محرك المطابقة المحلي مثبّت، نستخرج توقيت سكتات الضيف الفعلية من نفس مقطع الصوت المقصوص،
        // ونستخدمها لقصّ الكابشن عند سكتات حقيقية بدل القسمة الحسابية البحتة.
        var pauses = null,
            ptPath = (i("q-ptranscript") && i("q-ptranscript").value || "").trim();
        if (ptPath && e.existsSync(ptPath)) {
            bst.textContent = "أقرأ ترانسكربت بريمير…";
            try {
                var ptWords = sbParsePremiereTranscriptWords(ptPath);
                if (!ptWords.length) f("ما لقيت كلمات بتوقيت بملف ترانسكربت بريمير — تأكد إنه مصدّر من Export transcript (json)… بعد ما خلص التفريغ. رح أكمل بدونه.", "w");
                else {
                    // نفس افتراض توقيت السابتيتل بالسكربت: الترانسكربت مصدّر من الكليب المصدر الكامل (Source Monitor)،
                    // فبنرجّعه لنفس توقيت الكليب المقصوص على التايم لاين (نطرح tFrom).
                    var pOff = tFrom || 0;
                    pauses = [];
                    for (var pwi2 = 1; pwi2 < ptWords.length; pwi2++) {
                        var pGap2 = ptWords[pwi2].s - ptWords[pwi2 - 1].e;
                        pGap2 >= .08 && pauses.push(ptWords[pwi2 - 1].e - pOff + pGap2 / 2)
                    }
                    f("قريت ترانسكربت بريمير (" + ptWords.length + " كلمة، " + pauses.length + " سكتة) — الكابشن رح يتقص عندها. (افتراض: صدّرته من الكليب المصدر الكامل بالـ Source Monitor — إذا طلع التوقيت مزاح، قولّي عشان أعدّل الافتراض)", "ok")
                }
            } catch (errPt) {
                f("تعذّر قراءة ملف ترانسكربت بريمير (رح أكمل من غيره): " + String(errPt.message || errPt), "w"), pauses = null
            }
        }
        if (!pauses && i("q-pause-align") && i("q-pause-align").checked && vr.path && e.existsSync(vr.path)) {
            var pauseWav = r.join(n.tmpdir(), "SubtitleBuilder_QuotePause_" + Date.now() + ".wav"),
                pWords = null,
                usedMMS = !1;
            try {
                await new Promise(function(resolve, reject) {
                    var ff = Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]) || "ffmpeg";
                    a.execFile(ff, ["-v", "error", "-y", "-i", vr.path, "-ss", String(c.quoteVideo.tFrom), "-to", String(c.quoteVideo.tTo), "-ac", "1", "-ar", "16000", "-f", "wav", pauseWav], function(err) {
                        err ? reject(err) : resolve()
                    })
                });
                // MMS forced alignment (against our own known-correct script text) is far more precise than Whisper's own word
                // timestamps, since Whisper is built to guess the transcript, not to time one we already trust — use it when installed and enabled.
                if (mmsWanted()) {
                    var transcriptText = q.lines.map(function(l) { return l.text }).filter(Boolean).join(" ");
                    if (transcriptText.trim()) {
                        bst.textContent = "أحلّل سكتات الضيف بدقّة (MMS)…";
                        try {
                            pWords = await runMMSAlign(pauseWav, transcriptText, function(m) { bst.textContent = "MMS… " + m });
                            pWords && pWords.length && (usedMMS = !0)
                        } catch (eMms) {
                            f("تعذّر استخدام نموذج المحاذاة (رح أكمل بالمحرك العادي): " + _sbFlat(eMms.message || eMms), "w"), pWords = null
                        }
                    }
                }
                if (!pWords || !pWords.length) {
                    var engineBin = K();
                    if (engineBin) {
                        bst.textContent = "أحلّل سكتات الضيف…";
                        var pauseJson = r.join(n.tmpdir(), "SubtitleBuilder_QuotePause_" + Date.now() + ".json"),
                            // اقتباس بيحتاج دقة أعلى من فيديوغراف (مطابقة سكتات على مستوى الكلمة بلغات مختلفة)،
                            // فبنستخدم دايماً large-v3 هون بدل ما ناخد موديل تبويب فيديوغراف (o-model) اللي ممكن
                            // يكون small لأجل السرعة بذاك الوضع — ما منأثر على اختيار موديل فيديوغراف نفسه.
                            pModel = "large-v3",
                            pMlx = "mlx" === (i("o-engine") ? i("o-engine").value : "") && "darwin" === process.platform;
                        try {
                            try {
                                await nt(engineBin, pauseWav, null, pauseJson, pModel, null, pMlx, null, 12e4)
                            } catch (eAlign) {
                                if (!pMlx) throw eAlign;
                                await nt(engineBin, pauseWav, null, pauseJson, pModel, null, !1, null, 12e4)
                            }
                            pWords = SubAlign.flatten(JSON.parse(e.readFileSync(pauseJson, "utf8")))
                        } finally {
                            try {
                                e.unlinkSync(pauseJson)
                            } catch (t) {}
                        }
                    } else if (!usedMMS) f("محرك المطابقة المحلي غير مثبّت — رح أبني الكابشن بالقسمة الحسابية العادية. ثبّت المحرك من إعدادات المطابقة لتفعيل ضبط السكتات.", "w")
                }
                if (pWords && pWords.length) {
                    pauses = [];
                    for (var pwi = 1; pwi < pWords.length; pwi++) {
                        var pGap = pWords[pwi].s - pWords[pwi - 1].e;
                        pGap >= .12 && pauses.push(pWords[pwi - 1].e + pGap / 2)
                    }
                    f("حلّلت سكتات الضيف بـ" + (usedMMS ? "MMS" : "المحرك المحلي") + " (" + pauses.length + " سكتة) — الكابشن رح يتقص عندها بدل القسمة الحسابية.", "ok")
                }
            } catch (errPause) {
                f("تعذّر تحليل سكتات الضيف (رح أكمل بالقسمة الحسابية العادية): " + String(errPause.message || errPause), "w"), pauses = null
            } finally {
                try {
                    e.unlinkSync(pauseWav)
                } catch (t) {}
            }
        }

        function snapToPause(target, isHardEnd) {
            if (!pauses || !pauses.length) return target;
            var tol = isHardEnd ? 1.4 : .9,
                best = null,
                bestD = tol;
            for (var k = 0; k < pauses.length; k++) {
                var dd = Math.abs(pauses[k] - target);
                dd <= bestD && (bestD = dd, best = pauses[k])
            }
            return null != best ? best : target
        }
        // كلمات/عبارات مركّبة (أسماء دول، منظمات، أشخاص) ما بنفع تنقص بنص وبنص بين كابشنين — لازم تضل سوا بنفس القطعة.
        function normAr(s) {
            return String(s || "").normalize("NFKC").replace(/[ً-ْٰ]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة$/, "ه").trim()
        }
        var defaultUnsplit = ["الولايات المتحدة الأمريكية", "الولايات المتحدة", "المملكة المتحدة", "المملكة العربية السعودية", "الإمارات العربية المتحدة", "الاتحاد الأوروبي", "الأمم المتحدة", "مجلس الأمن", "مجلس الأمن الدولي", "الشرق الأوسط", "الضفة الغربية", "قطاع غزة", "كوريا الشمالية", "كوريا الجنوبية", "جنوب أفريقيا", "جنوب السودان", "جمهورية الكونغو الديمقراطية"],
            customUnsplitRaw = (p("sb.quoteUnsplit", "") || "").split(/\r?\n|,/).map(function(s) {
                return s.trim()
            }).filter(Boolean),
            unsplitPhrases = defaultUnsplit.concat(customUnsplitRaw);
        q.guestName && q.guestName.trim().split(/\s+/).length > 1 && unsplitPhrases.push(q.guestName.trim());
        var phraseWordLists = unsplitPhrases.map(function(ph) {
            return ph.trim().split(/\s+/).filter(Boolean).map(normAr)
        }).filter(function(a) {
            return a.length > 1
        }).sort(function(a, b) {
            return b.length - a.length
        });

        function atomizeWords(words) {
            var atoms = [],
                wi = 0;
            outer: while (wi < words.length) {
                for (var pj = 0; pj < phraseWordLists.length; pj++) {
                    var ph = phraseWordLists[pj];
                    if (wi + ph.length <= words.length) {
                        var ok = !0;
                        for (var k = 0; k < ph.length; k++)
                            if (normAr(words[wi + k]) !== ph[k]) {
                                ok = !1;
                                break
                            }
                        if (ok) {
                            atoms.push(words.slice(wi, wi + ph.length)), wi += ph.length;
                            continue outer
                        }
                    }
                }
                atoms.push([words[wi]]), wi++
            }
            return atoms
        }
        // when a hook segment sits before the main clip on the timeline, the main content's sequence-time
        // zero is shifted forward by the hook's own duration.
        var cues = [],
            capOff = (tFrom || 0) - hookDur;

        function pushLineCues(ln) {
            if (ln.end <= 0) return;
            if (ln.start < 0) ln.start = 0;
            var end = ln.end;
            if (!(end > ln.start)) return;
            var words = cleanPunct(ln.text).split(/\s+/).filter(Boolean);
            if (!words.length) return;
            // one full translated sentence per script line reads better broken into a few short, timed phrases
            // rather than one long caption cue sitting on screen for the whole span. Cap by word count AND
            // character count (whichever hits first) so a chunk is less likely to wrap to a second line —
            // but never split a known multi-word phrase (country/org/person names) across two chunks.
            var atoms = atomizeWords(words),
                wordTarget = 5,
                charTarget = 30,
                chunks = [],
                cur = [],
                curWords = 0,
                curChars = 0;
            atoms.forEach(function(atom) {
                var atomChars = atom.join(" ").length,
                    nextWords = curWords + atom.length,
                    nextChars = curChars + (cur.length ? 1 : 0) + atomChars;
                cur.length && (nextWords > wordTarget || nextChars > charTarget) ? (chunks.push(cur), cur = [atom], curWords = atom.length, curChars = atomChars) : (cur.push(atom), curWords = nextWords, curChars = nextChars)
            }), cur.length && chunks.push(cur);
            chunks.length || (chunks = [
                [words]
            ]);
            var totalWords = words.length,
                tcur = ln.start;
            chunks.forEach(function(chunkAtoms, idx) {
                var chunkWords = chunkAtoms.reduce(function(n, a) {
                        return n + a.length
                    }, 0),
                    share = chunkWords / totalWords,
                    cStart = tcur,
                    isLast = idx === chunks.length - 1,
                    cEnd = isLast ? end : Math.min(end, tcur + (end - ln.start) * share);
                isLast || (cEnd = Math.min(end - .15, Math.max(cStart + .3, snapToPause(cEnd, !1)))), cEnd <= cStart && (cEnd = cStart + .4), tcur = cEnd, cues.push({
                    start: cStart,
                    end: cEnd,
                    text: chunkAtoms.map(function(a) {
                        return a.join(" ")
                    }).join(" ")
                })
            })
        }
        // the hook's own line (if any) sits at sequence time [0, hookDur) — it's not part of q.lines and needs
        // no capOff rebase, since that's exactly where sb_placeQuoteVideoHook put the hook clip itself.
        q.hook && q.hook.start != null && q.hook.text && hookDur > 0 && pushLineCues({
            start: 0,
            end: Math.max(.4, hookDur),
            text: q.hook.text
        });
        q.lines.forEach(function(ln0) {
            if (ln0.start == null || !ln0.text) return;
            var rawEnd = ln0.end != null ? ln0.end : ln0.start + 3;
            if (!(rawEnd > ln0.start)) return;
            // سابتيتل script timestamps are absolute (relative to the full downloaded source), but the clip on the
            // sequence starts at 0 and only covers [tFrom, tTo] of that source — rebase onto the trimmed clip's time.
            var ln = {
                start: ln0.start - capOff,
                end: rawEnd - capOff,
                text: ln0.text
            };
            if (ln.end <= 0) return;
            if (ln.start < 0) ln.start = 0;
            if (tTo != null && ln.start >= tTo - capOff) return;
            pushLineCues(ln)
        });
        if (!cues.length) return await setIO(), bst.textContent = "تم وضع الفيديو. ما في أسطر ترجمة صالحة للتراك.", void f("ما في أسطر ترجمة بحدود الفيديو المقصوص لأبنيها كتراك كابشن.", "w");
        if (!await ensureSeq("بناء تراك الترجمة")) return;
        bst.textContent = "أبني تراك كابشن للترجمة…";
        var info = await m("sb_info");
        if (!info || !info.ok) return bst.textContent = "تعذّر قراءة معلومات السيكونس.", void f("تعذّر قراءة الفريم ريت: " + (info && info.error || ""), "e");
        var fps = info.fps,
            srtCues = cues.map(function(cq, idx) {
                return {
                    startF: Math.round(cq.start * fps),
                    endF: Math.max(Math.round(cq.start * fps) + 1, Math.round(cq.end * fps)),
                    text: cq.text
                }
            }),
            srtPath = r.join(n.tmpdir(), "SubtitleBuilder_QuoteSub_" + Date.now() + ".srt");
        e.writeFileSync(srtPath, "﻿" + SubSplit.toSrt(srtCues, fps), "utf8");
        var br = await m("sb_build", [{
            name: "ترجمة الاقتباس",
            path: srtPath
        }]);
        if (!br || !br.ok) return bst.textContent = "تعذّر بناء تراك الكابشن.", void f("تعذّر بناء تراك الكابشن: " + (br && br.error || "غير معروف"), "e");
        (br.results || []).forEach(function(t) {
            t.ok ? f("تم إنشاء تراك كابشن الترجمة (" + cues.length + " سطر). حدّد الستايل من لوحة Captions بالبريمير.", "ok") : f("تعذّر إنشاء تراك الكابشن: " + (t.error || "ملف SRT موجود في فولدر Subtitles بالمشروع، اسحبه للتايم لاين يدوياً إن لزم.") + " — المسار: " + srtPath, "e")
        }), bst.textContent = "تم ✓ (فيديو + تراك كابشن ترجمة)", await setIO()
    }
    i("q-build") && (i("q-build").onclick = function() {
        yt(sbQuoteBuild)
    });
    i("q-geminikey") && (i("q-geminikey").value = p("sb.geminikey", ""), i("q-geminikey").onchange = function() {
        h("sb.geminikey", this.value.trim())
    });
    i("q-geminimodel") && (i("q-geminimodel").value = p("sb.geminimodel", "gemini-3.8-flash"), i("q-geminimodel").querySelectorAll("option").length && !i("q-geminimodel").value && (i("q-geminimodel").selectedIndex = 0), i("q-geminimodel").onchange = function() {
        h("sb.geminimodel", this.value)
    });
    i("q-unsplit") && (i("q-unsplit").value = p("sb.quoteUnsplit", ""), i("q-unsplit").onchange = function() {
        h("sb.quoteUnsplit", this.value)
    });
    i("q-ptranscript") && (i("q-ptranscript").value = p("sb.qptranscript", ""), i("q-ptranscript").onchange = function() {
        h("sb.qptranscript", this.value.trim())
    }), i("q-ptranscript-pick") && (i("q-ptranscript-pick").onclick = function() {
        var t = b(!1, "ترانسكربت بريمير (JSON)", ["json"]);
        t && t[0] && (i("q-ptranscript").value = t[0], h("sb.qptranscript", t[0]))
    });

    // يقرأ ملف ترانسكربت مصدّر من بريمير (Text panel → Export transcript (json)…) ويطلع منه توقيت كل كلمة.
    // الشكل الدقيق لملف أدوبي مو موثّق رسمياً بالكامل، فبندوّر بمرونة جوا أي بنية JSON عن مصفوفة كائنات
    // فيها نص الكلمة + وقت بداية رقمي (+ إما نهاية أو مدة)، بدل ما نفترض شكل واحد بس.
    function sbParsePremiereTranscriptWords(jsonPath) {
        var raw = e.readFileSync(jsonPath, "utf8").replace(/^﻿/, ""),
            data = JSON.parse(raw),
            out = [];

        function textOf(o) {
            return o.text != null ? o.text : o.word != null ? o.word : o.value != null ? o.value : null
        }

        function startOf(o) {
            var s = o.start != null ? o.start : o.startTime != null ? o.startTime : o.s != null ? o.s : o.startSeconds;
            return null == s ? null : Number(s)
        }

        function endOf(o, s) {
            if (o.end != null) return Number(o.end);
            if (o.endTime != null) return Number(o.endTime);
            if (o.e != null) return Number(o.e);
            var dur = o.duration != null ? o.duration : o.dur;
            return null != dur && null != s ? s + Number(dur) : null
        }

        function walk(node) {
            if (Array.isArray(node)) {
                var looksLikeWords = node.length > 0 && node.every(function(it) {
                    return it && "object" == typeof it && null != textOf(it) && null != startOf(it)
                });
                if (looksLikeWords) return void node.forEach(function(it) {
                    var s = startOf(it),
                        en = endOf(it, s);
                    null != s && null != en && en > s && out.push({
                        t: String(textOf(it)),
                        s: s,
                        e: en
                    })
                });
                node.forEach(walk)
            } else if (node && "object" == typeof node) Object.keys(node).forEach(function(k) {
                walk(node[k])
            })
        }
        return walk(data), out.sort(function(a, c2) {
            return a.s - c2.s
        })
    }

    function sbHttpsPostJson(url, bodyObj, timeoutMs) {
        return new Promise(function(resolve, reject) {
            var done = !1;
            function finish(fn, arg) {
                done || (done = !0, fn(arg))
            }
            var body = JSON.stringify(bodyObj),
                u = new URL(url),
                req = require("https").request({
                    hostname: u.hostname,
                    path: u.pathname + u.search,
                    method: "POST",
                    timeout: timeoutMs || 90000,
                    headers: {
                        "Content-Type": "application/json",
                        "Content-Length": Buffer.byteLength(body)
                    }
                }, function(res) {
                    var chunks = [];
                    res.on("data", function(c) {
                        chunks.push(c)
                    }), res.on("end", function() {
                        finish(resolve, {
                            status: res.statusCode,
                            body: Buffer.concat(chunks).toString("utf8")
                        })
                    }), res.on("error", function(e) {
                        finish(reject, e)
                    })
                });
            req.on("error", function(e) {
                finish(reject, e)
            }), req.on("timeout", function() {
                req.destroy();
                finish(reject, new Error("انتهت مهلة الاتصال بـ Gemini (" + Math.round((timeoutMs || 90000) / 1e3) + " ث) من غير رد. تأكد من اتصال الإنترنت أو جرب موديل أسرع."))
            }), req.write(body), req.end()
        })
    }
    async function sbQuoteAiCheck() {
        var st = i("q-aistate"),
            out = i("q-aiout"),
            q = c.quote,
            vid = c.quoteVideo,
            key = (i("q-geminikey").value || "").trim(),
            model = (i("q-geminimodel") && i("q-geminimodel").value || "").trim() || "gemini-3.8-flash";
        if (!key) return st.textContent = "اكتب مفتاح Gemini API أولاً.", void f("اكتب مفتاح Gemini API بخانة التحقق بالذكاء الاصطناعي.", "w");
        if (!q || !q.lines || !q.lines.length) return st.textContent = "حلّل السكربت أولاً.", void f("حلّل سكربت الاقتباس أولاً (الخطوة ١).", "w");
        if (!vid || !vid.path) return st.textContent = "ابنِ الاقتباس أولاً.", void f("اضغط «ابنِ الاقتباس على التايم لاين» أولاً عشان أعرف مسار الفيديو ومدى القص.", "w");
        if (!e.existsSync(vid.path)) return st.textContent = "ملف الفيديو غير موجود.", void f("ملف الفيديو غير موجود على القرص: " + vid.path, "e");
        out.textContent = "", st.textContent = "أستخرج الصوت…";
        var ff = Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg"]) || "ffmpeg",
            wav = r.join(n.tmpdir(), "SubtitleBuilder_QuoteAI_" + Date.now() + ".wav");
        try {
            await new Promise(function(resolve, reject) {
                a.execFile(ff, ["-v", "error", "-y", "-i", vid.path, "-ss", String(vid.tFrom), "-to", String(vid.tTo), "-ac", "1", "-ar", "16000", "-f", "wav", wav], function(err) {
                    err ? reject(err) : resolve()
                })
            })
        } catch (err) {
            return st.textContent = "تعذّر استخراج الصوت.", void f("تعذّر استخراج الصوت عبر ffmpeg: " + String(err.message || err), "e")
        }
        st.textContent = "أرسل الصوت لـ Gemini… (ممكن تاخذ لحظات)";
        var b64;
        try {
            b64 = e.readFileSync(wav).toString("base64")
        } catch (err) {
            return st.textContent = "تعذّر قراءة ملف الصوت.", void f("تعذّر قراءة ملف الصوت: " + String(err.message || err), "e")
        }
        var prompt = "فرّغ كلام المتحدث بالفيديو المرفق بلغته الأصلية، ثم ترجمه للعربية الفصحى. أعطني فقط تفريغ باللغة الأصلية، سطر فاضي، ثم الترجمة العربية. بدون أي مقدمات أو تعليقات إضافية.";
        try {
            var apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":generateContent?key=" + encodeURIComponent(key),
                apiBody = {
                    contents: [{
                        parts: [{
                            text: prompt
                        }, {
                            inline_data: {
                                mime_type: "audio/wav",
                                data: b64
                            }
                        }]
                    }]
                },
                resp = null,
                attempts = 3,
                delays = [3000, 8000];
            for (var attempt = 0; attempt < attempts; attempt++) {
                resp = await sbHttpsPostJson(apiUrl, apiBody);
                if (resp.status !== 503 && resp.status !== 429) break;
                if (attempt < attempts - 1) {
                    st.textContent = "Gemini مزدحم حالياً، بعيد المحاولة… (" + (attempt + 2) + "/" + attempts + ")";
                    await new Promise(function(res) { setTimeout(res, delays[attempt]) })
                }
            }
            try {
                e.unlinkSync(wav)
            } catch (t) {}
            if (resp.status < 200 || resp.status >= 300) return st.textContent = "خطأ من Gemini.", void f((503 === resp.status || 429 === resp.status ? "Gemini مزدحم حالياً حتى بعد عدة محاولات. جرّب موديل ثاني من القائمة أو حاول بعد شوي. " : "خطأ من Gemini ") + "(HTTP " + resp.status + "): " + resp.body.slice(0, 300), "e");
            var data = JSON.parse(resp.body),
                text = data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts && data.candidates[0].content.parts.map(function(p) {
                    return p.text || ""
                }).join("") || "";
            if (!text.trim()) return st.textContent = "رد فاضي.", void f("Gemini ما رجّع نص. الرد الخام: " + resp.body.slice(0, 300), "w");
            var scriptSide = "ترجمة السكربت (المعتمدة):\n" + q.lines.map(function(ln) {
                return ln.text
            }).join(" ");
            out.textContent = "ما سمعه Gemini من الفيديو:\n" + text.trim() + "\n\n" + scriptSide, st.textContent = "تم ✓ — قارن يدوياً، ترجمة السكربت هي المعتمدة.", f("تحقّق Gemini: راجع المقارنة بأسفل زر التحقق. ترجمة السكربت تبقى المعتمدة دائماً.", "ok")
        } catch (err) {
            try {
                e.unlinkSync(wav)
            } catch (t) {}
            st.textContent = "تعذّر الاتصال بـ Gemini.", f("تعذّر الاتصال بـ Gemini: " + String(err.message || err), "e")
        }
    }
    i("q-aicheck") && (i("q-aicheck").onclick = function() {
        yt(sbQuoteAiCheck)
    });
    window.__sb = {
        autoMarks: Yt,
        splitAudio: at,
        ingest: zt,
        layout: ot,
        state: c,
        lib: l,
        recomputeBlocks: it,
        placeTemplates: ht,
        buildCaptions: dt,
        coverage: ft
    };
    (function() {
        var HKEY = "sb.history";

        function histList() {
            try {
                return JSON.parse(p(HKEY, "[]")) || []
            } catch (t) {
                return []
            }
        }

        function histSave(list) {
            h(HKEY, JSON.stringify(list.slice(0, 20)))
        }

        function snapSettings() {
            var out = {};
            Array.prototype.forEach.call(document.querySelectorAll('[id^="o-"]'), function(el) {
                if (!el.id) return;
                if ("checkbox" === el.type) out[el.id] = el.checked;
                else if ("INPUT" === el.tagName || "SELECT" === el.tagName || "TEXTAREA" === el.tagName) out[el.id] = el.value
            });
            return out
        }

        function applySettings(snap) {
            snap && Object.keys(snap).forEach(function(id) {
                var el = document.getElementById(id);
                if (el) {
                    "checkbox" === el.type ? el.checked = !!snap[id] : el.value = snap[id];
                    try {
                        el.dispatchEvent(new Event("change"))
                    } catch (t) {}
                }
            })
        }

        function histLabel(text) {
            var t = String(text || "").replace(/\s+/g, " ").trim();
            return (t.slice(0, 40) || "(بدون نص)") + (t.length > 40 ? "…" : "")
        }

        function modeLabel(m) {
            return {
                vg: "فيديوغراف",
                reel: "ريل",
                raw: "الخام",
                quote: "اقتباس"
            } [m] || "فيديوغراف"
        }

        function renderHistSel() {
            var sel = i("history-sel");
            if (sel) {
                var list = histList();
                sel.innerHTML = '<option value="">↶ سجلّ الأعمال السابقة…</option>' + list.map(function(hh, idx) {
                    var d = new Date(hh.ts),
                        ds = d.getMonth() + 1 + "/" + d.getDate() + " " + (d.getHours() < 10 ? "0" : "") + d.getHours() + ":" + (d.getMinutes() < 10 ? "0" : "") + d.getMinutes();
                    return '<option value="' + idx + '">' + ds + " [" + modeLabel(hh.mode) + "] — " + histLabel(hh.label).replace(/</g, "&lt;") + "</option>"
                }).join("")
            }
        }

        function saveCurrentToHistory() {
            var mode = p("sb.mode", "vg");
            if ("quote" === mode) {
                var qtext = i("q-text") && i("q-text").value || "";
                if (qtext.trim()) {
                    var qlist = histList();
                    qlist.unshift({
                        ts: Date.now(),
                        mode: "quote",
                        label: c.quote && c.quote.title || qtext,
                        qtext: qtext,
                        quote: c.quote || null,
                        settings: snapSettings()
                    }), histSave(qlist), renderHistSel()
                }
                return
            }
            var text = i("text") && i("text").value || c.text || "";
            if (text.trim() || (c.raw || "").trim()) {
                var list = histList();
                list.unshift({
                    ts: Date.now(),
                    mode: mode,
                    label: text || c.raw || "",
                    raw: c.raw || "",
                    text: c.text || "",
                    marks: c.marks || [],
                    audio: c.audio || "",
                    settings: snapSettings()
                }), histSave(list), renderHistSel()
            }
        }

        function clearProject() {
            var mode = p("sb.mode", "vg");
            if ("quote" === mode) {
                i("q-text") && (i("q-text").value = ""), i("q-url") && (i("q-url").value = ""), i("q-title") && (i("q-title").value = ""), i("q-source") && (i("q-source").value = ""), i("q-location") && (i("q-location").value = ""), i("q-gname") && (i("q-gname").value = ""), i("q-gtitle") && (i("q-gtitle").value = ""), i("q-vfile") && (i("q-vfile").value = ""), i("q-lines") && (i("q-lines").innerHTML = ""), i("q-n") && (i("q-n").textContent = "0"), i("q-state") && (i("q-state").textContent = ""), i("q-bstate") && (i("q-bstate").textContent = ""), i("q-st2") && (i("q-st2").hidden = !0), i("q-st3") && (i("q-st3").hidden = !0), c.quote = null, c.quoteVideo = null;
                return
            }
            i("text") && (i("text").value = ""), i("gdoc-url") && (i("gdoc-url").value = ""), Jt(""), Y(""), c.guests = [], c.placed = {}, c.capTrack = 0, c.fullBuilt = !1, c.fullCaps = !1, c.exAudio = null, c.extrasDone = !1, c.editHist = [], R(), G(), it(), ct(), ut()
        }
        Array.prototype.forEach.call(document.querySelectorAll("section.step"), function(sec, idx) {
            var body = sec.querySelector(".body");
            if (body) {
                var hd = body.querySelector("h2");
                if (hd && !hd.classList.contains("step-toggle")) {
                    var headEl = hd;
                    while (headEl.parentElement && headEl.parentElement !== body) headEl = headEl.parentElement;
                    var wrap = document.createElement("div");
                    for (wrap.className = "step-content"; headEl.nextSibling;) wrap.appendChild(headEl.nextSibling);
                    body.appendChild(wrap), hd.classList.add("step-toggle");
                    var key = "sb.collapse." + (sec.id || "s" + idx),
                        defClosed = "st3" === sec.id || "st5" === sec.id ? "1" : "0",
                        closed = "1" === p(key, defClosed);
                    closed && (wrap.classList.add("collapsed"), hd.classList.add("collapsed")), hd.addEventListener("click", function() {
                        var nowClosed = !wrap.classList.contains("collapsed");
                        wrap.classList.toggle("collapsed", nowClosed), hd.classList.toggle("collapsed", nowClosed), h(key, nowClosed ? "1" : "0")
                    })
                }
            }
        }), i("new-proj") && (i("new-proj").onclick = function() {
            var mode = p("sb.mode", "vg");
            saveCurrentToHistory(), clearProject(), ee(mode), f("بدأت مشروعاً جديداً. شغلك السابق محفوظ بالسجلّ فوق.", "ok")
        }), i("history-sel") && (renderHistSel(), i("history-sel").onchange = function() {
            var idx = parseInt(this.value, 10);
            if (this.value = "", !isNaN(idx)) {
                var list = histList(),
                    picked = list[idx];
                if (picked) {
                    saveCurrentToHistory();
                    if ("quote" === picked.mode) {
                        i("q-text") && (i("q-text").value = picked.qtext || ""), picked.quote ? (c.quote = picked.quote, sbQuoteRender(picked.quote), i("q-state") && (i("q-state").textContent = "تم: " + (picked.quote.lines ? picked.quote.lines.length : 0) + " سطر ترجمة.")) : c.quote = null, applySettings(picked.settings), ee("quote"), f("استرجعت مشروع اقتباس سابق من السجلّ.", "ok");
                        return
                    }
                    var txt = picked.raw || picked.text || "";
                    i("text") && (i("text").value = txt), Jt(txt), c.marks = (picked.marks || []).slice(), h("sb.marks", c.marks), picked.audio && e.existsSync(picked.audio) ? Y(picked.audio) : Y(""), applySettings(picked.settings), picked.mode && ee(picked.mode), R(), G(), it(), ct(), ut(), f("استرجعت مشروعاً سابقاً من السجلّ.", "ok")
                }
            }
        })
    })()
}();
// شعار الزاوية: لو موجود عنصر #brand-logo (نسخة كيمو) وصار ملف الشعار متوفر على القرص
// (سواء من الزيب نفسه أو جالك بتحديث لاحق)، نظهره تلقائياً حتى لو العنصر معمول له hidden
// بالـ index.html من نسخة قديمة — بهيك ما في داعي نحدّث index.html نفسه أبداً.
!function () {
    try {
        var lg = document.getElementById("brand-logo");
        if (!lg) return;
        if (lg.complete && lg.naturalWidth > 0) { lg.hidden = false; return; }
        lg.addEventListener("load", function () { lg.hidden = false; });
    } catch (e) {}
}();

// أيقونات أزرار التحديث: نغيّرها هون (بدل index.html) عشان تنتشر لكل النسخ عن طريق
// التحديث البعيد نفسه بدون الحاجة لإرسال زيب جديد.
!function () {
    try {
        var c = document.getElementById("upd-check");
        if (c) c.textContent = "☁️ تحقق من تحديث";
        var g = document.getElementById("upd-go");
        if (g) g.textContent = "☁️⬇ ثبّت التحديث";
    } catch (e) {}
}();

// خانة "تاريخ اليوم" (raw-date) صارت تستخدم فعلياً كتاريخ واقعة يدوي احتياطي (لو ما كان
// بالسكربت) بعد ما صرنا نقرأ التاريخ من السكربت تلقائياً — تسميتها القديمة بتلخبط، صارت
// توحي إنها لازم تتعبى دايماً بتاريخ اليوم. منوضحها هون بدل ما نحدّث index.html (مش مزامَن).
// بهاد التغيير ينطبق على كل النسخ (مش بس كيمو) لأنه نفس الحقل موجود بالنسخة الرسمية كمان.
!function () {
    try {
        var inp = document.getElementById("raw-date");
        if (!inp) return;
        var lbl = inp.closest("label");
        if (lbl) lbl.childNodes.forEach(function (node) {
            if (node.nodeType === 3 && /تاريخ\s*اليوم/.test(node.textContent)) node.textContent = node.textContent.replace(/تاريخ\s*اليوم/, "تاريخ الواقعة اليدوي (احتياطي لو ما كان بالسكربت)")
        });
        inp.placeholder = "اتركه فاضي لو ما في تاريخ للواقعة"
    } catch (e) {}
}();

// اسم اللوحة بنسخة كيمو: نكتشفها من وجود #brand-logo (موجود بس بنسخة كيمو) ونغيّر
// العنوان الظاهر هون عن طريق JS (ملف مشترك) بدل index.html (ملف محلي ما بيتحدث)،
// عشان تغيير الاسم ينتشر تلقائياً لكل نسخ كيمو المركّبة عن طريق التحديث البعيد.
!function () {
    try {
        if (!document.getElementById("brand-logo")) return; // مش نسخة كيمو
        var h1 = document.querySelector("header h1");
        if (h1) h1.textContent = "منشئ الخام";
        // شرائح "الصوت / المطابقة / الموقرتات" مالها داعي بنسخة كيمو (خام بس) — نشيلها
        // بهاد النسخة تحديداً وما منأثر على النسخة الرسمية (reel/quote) يلي لسا محتاجتها.
        var chips = document.getElementById("chips");
        if (chips) chips.remove();
        // flex:1 لحالها ما كانت كافية تخلي العنوان بمنتصف الهيدر فعلياً، لأنه الشعار
        // وزر الإعدادات مش بنفس العرض بالضبط فالمساحة المتبقية مش متناظرة. هون منوسّم
        // الهيدر بكلاس خاص بنسخة كيمو عشان نثبّت العنوان بمنتصف الهيدر فعلياً (بوضعه
        // position:absolute بمنتصف العرض تماماً) بغض النظر عن عرض العناصر المجاورة.
        var hdr = document.querySelector("header");
        if (hdr) hdr.classList.add("kimo-header");
    } catch (e) {}
}();

// صفّ "تحقق من تحديث" وصفّ ألوان الإضافة كانوا سطرين منفصلين فوق بعض — شكلهم مبعثر.
// ندمجهم بسطر واحد نضيف: الألوان بجهة والتحديث بالجهة التانية، نفس مستوى الصف.
// index.html نفسه ما بيتحدث، فبنعمل الدمج بالـ JS (ملف مشترك) عشان ينتشر تلقائياً.
!function () {
    try {
        var updRow = document.getElementById("upd-row"),
            themeRow = document.getElementById("theme-row");
        if (!updRow || !themeRow || themeRow.dataset.sbMerged) return;
        themeRow.dataset.sbMerged = "1";
        var swWrap = document.createElement("div");
        swWrap.className = "theme-swatches";
        while (themeRow.firstChild) swWrap.appendChild(themeRow.firstChild);
        var updWrap = document.createElement("div");
        updWrap.className = "upd-inline";
        while (updRow.firstChild) updWrap.appendChild(updRow.firstChild);
        themeRow.appendChild(swWrap);
        themeRow.appendChild(updWrap);
        themeRow.classList.add("theme-row-merged");
        updRow.remove();
    } catch (e) {}
}();

// شيل كلمة "ELBANA" (وكل بقايا "KEMOO" القديمة لو انكتبت بأي نسخة) من سطر المؤلف
// تحت الشعار، ويضل بس "MOTAZ WAEL" — index.html نفسه ما بيتحدث، فبنعدّلها بالـ JS
// (ملف مشترك) عشان تنتشر تلقائياً لكل نسخ كيمو المركّبة عن طريق التحديث البعيد.
!function () {
    try {
        var p = document.querySelector(".author");
        if (!p) return;
        p.childNodes.forEach(function (node) {
            if (node.nodeType === 3) node.textContent = node.textContent.replace(/\s*[·•]?\s*(ELBANA|KEMOO)\s*/gi, " ").replace(/\s+/g, " ").trim() + " ";
        });
    } catch (e) {}
}();

// إصلاح النسخ/اللصق/تحديد الكل بلوحة CEP: بريمير بتفتح اللوحة بمتصفح مدمج (CEF) ما بيربط
// اختصارات Command/Ctrl+C/V/X/A بالويب-فيو تلقائياً زي متصفح عادي (مشكلة معروفة بإضافات CEP) —
// لهيك لازم نفذها يدوياً بـ execCommand عشان تشتغل من الكيبورد بدون الاعتماد على كبسة الزر اليمين.
!function () {
    if (window.__sbClipFix) return;
    window.__sbClipFix = !0;
    document.addEventListener("keydown", function (e) {
        if (!(e.metaKey || e.ctrlKey)) return;
        var k = (e.key || "").toLowerCase();
        if ("c" === k) { try { document.execCommand("copy"); } catch (e1) {} } else if ("x" === k) {
            try { document.execCommand("cut"); } catch (e2) {}
        } else if ("v" === k) {
            // لازم نمنع اللصق الافتراضي (native) بعد تنفيذ execCommand يدوياً، وإلا بتنفذ اللصقة
            // مرتين (مرة يدوي ومرة تلقائي) ويتكرر/يتعجقن النص الملصوق بكل مكان بالواجهة.
            try { if (document.execCommand("paste")) e.preventDefault(); } catch (e3) {}
        } else if ("a" === k) {
            var ae = document.activeElement;
            if (ae && ("INPUT" === ae.tagName || "TEXTAREA" === ae.tagName)) {
                try { ae.select(), e.preventDefault(); } catch (e4) {}
            } else if (ae && ae.isContentEditable) {
                try {
                    var r = document.createRange();
                    r.selectNodeContents(ae);
                    var s = window.getSelection();
                    s.removeAllRanges(), s.addRange(r), e.preventDefault();
                } catch (e5) {}
            }
        }
    }, !0);
}();

// ⚙️ لوحة إعدادات موحّدة (كوكيز + اسم المطوّر + لغة الواجهة + كل الإعدادات المبعثرة بكل وضع)
// + ترجمة كاملة للواجهة للإنجليزي — نبنيها بالكامل بالـ JS (مش بتعديل index.html) عشان تنتشر
// تلقائياً لكل النسخ المركّبة عن طريق التحديث البعيد (index.html ما بينحدّث عن بعد أبداً، بقصد،
// حتى ما يكسر أي نسخة مخصصة زي كيمو — شايفه بتعليق js/updater.js).
// كل إعدادات كل وضع صارت تفاصيل (details) مطوية افتراضياً جوا تبويبها — عشان الصندوق يضل
// مختصر وخفيف، مش قائمة طويلة مفتوحة كلها دفعة وحدة.
!function () {
    "use strict";
    if (window.__sbSettingsUI) return;
    window.__sbSettingsUI = !0;
    var header = document.querySelector("header");
    if (!header) return;

    var gear = document.createElement("button");
    gear.type = "button", gear.id = "sb-gear", gear.title = "الإعدادات", gear.textContent = "⚙️", header.appendChild(gear);

    var overlay = document.createElement("div");
    overlay.id = "sb-settings-overlay", overlay.hidden = !0;
    overlay.innerHTML = '<div id="sb-settings-modal" role="dialog" aria-label="الإعدادات">' +
        '<div id="sb-settings-head"><h2>الإعدادات</h2><button type="button" id="sb-settings-close" title="إغلاق">✕</button></div>' +
        '<nav id="sb-settings-tabs" role="tablist">' +
        '<button type="button" class="on" data-tab="gen">عام</button>' +
        '<button type="button" data-tab="vg">الفيديوغراف</button>' +
        '<button type="button" data-tab="raw">الخام</button>' +
        '<button type="button" data-tab="quote">الاقتباس</button>' +
        "</nav>" +
        '<div id="sb-settings-body">' +
        '<div class="sb-tab-panel" data-panel="gen">' +
        '<div id="sb-settings-credit"><p class="muted">المطوّر</p><p id="sb-dev-name">Motaz Wael</p></div>' +
        '<div id="sb-settings-ver"><p class="muted" id="sb-ver-label">رقم الإصدار</p><p id="sb-ver-num">—</p></div>' +
        '<div id="sb-settings-lang"><p class="muted" id="sb-lang-label">لغة الواجهة</p>' +
        '<div id="sb-lang-btns"><button type="button" data-lang="ar" class="on">العربية</button><button type="button" data-lang="en">English</button></div>' +
        "</div>" +
        "</div>" +
        '<div class="sb-tab-panel" data-panel="vg" hidden></div>' +
        '<div class="sb-tab-panel" data-panel="raw" hidden></div>' +
        '<div class="sb-tab-panel" data-panel="quote" hidden></div>' +
        "</div>" +
        "</div>";
    document.body.appendChild(overlay);

    // رقم الإصدار الحالي: منقرأه من update-state.json (يلي بيحدّثه js/updater.js
    // بعد كل تحديث ناجح) حتى يبان بالإعدادات بدون ما نحتاج نكتبه يدوياً بكل نسخة.
    !function () {
        try {
            var csiV = new CSInterface, fsV = require("fs");
            var rootV = csiV.getSystemPath(SystemPath.EXTENSION);
            if (!rootV) return;
            var sfV = String(rootV).replace(/\\/g, "/") + "/update-state.json";
            var jV = JSON.parse(fsV.readFileSync(sfV, "utf8"));
            var vEl = document.getElementById("sb-ver-num");
            if (vEl && jV && jV.version) vEl.textContent = jV.version;
        } catch (eV) {}
    }();

    function openModal() { overlay.hidden = !1 }

    function closeModal() { overlay.hidden = !0 }
    gear.onclick = openModal;
    overlay.querySelector("#sb-settings-close").onclick = closeModal;
    overlay.addEventListener("mousedown", function (e) { e.target === overlay && closeModal() });
    document.addEventListener("keydown", function (e) { "Escape" === e.key && !overlay.hidden && closeModal() });

    var tabs = Array.prototype.slice.call(overlay.querySelectorAll("#sb-settings-tabs button")),
        panels = Array.prototype.slice.call(overlay.querySelectorAll(".sb-tab-panel"));
    tabs.forEach(function (btn) {
        btn.onclick = function () {
            tabs.forEach(function (b) { b.classList.toggle("on", b === btn) }),
            panels.forEach(function (p) { p.hidden = p.getAttribute("data-panel") !== btn.getAttribute("data-tab") })
        }
    });

    // ننقل العنصر (details) الأصلي بكل ما فيه لتبويبه بالصندوق، بدون ما نفكّكه — فيضل
    // مطوي (مغلق) افتراضياً كسطر واحد قصير، وكل أحداث main.js المربوطة على عناصره الداخلية
    // تضل شغالة زي ما هي لأنه appendChild بينقل العقدة الحقيقية مش نسخة عنها.
    function moveCollapsed(details, panel, label) {
        if (!details || !panel) return;
        details.open = !1;
        var sum = details.querySelector(":scope > summary");
        sum && label && (sum.textContent = label), panel.appendChild(details)
    }
    try {
        var vgAdv = document.querySelector("#view-vg > details.adv");
        if (vgAdv) {
            var vgPanel = overlay.querySelector('.sb-tab-panel[data-panel="vg"]'),
                vgGrid = vgAdv.querySelector(".grid"),
                keepWrap = document.createElement("div");
            keepWrap.id = "vg-adv-keep";
            Array.prototype.slice.call(vgAdv.children).forEach(function (k) {
                k !== vgGrid && "SUMMARY" !== k.tagName && keepWrap.appendChild(k)
            });
            if (vgGrid) {
                var vgDetails = document.createElement("details");
                vgDetails.className = "adv", vgDetails.innerHTML = "<summary>إعدادات الفيديوغراف</summary>", vgDetails.appendChild(vgGrid), vgPanel.appendChild(vgDetails)
            }
            vgAdv.parentNode.insertBefore(keepWrap, vgAdv), vgAdv.parentNode.removeChild(vgAdv)
        }
    } catch (e) {}
    try {
        var rawAdv = document.querySelector("#view-raw details.adv");
        rawAdv && moveCollapsed(rawAdv, overlay.querySelector('.sb-tab-panel[data-panel="raw"]'), "إعدادات الخام")
    } catch (e) {}
    try {
        var qDetails = document.querySelectorAll("#view-quote details");
        qDetails[0] && moveCollapsed(qDetails[0], overlay.querySelector('.sb-tab-panel[data-panel="quote"]'), "إعدادات الاقتباس"),
        qDetails[1] && moveCollapsed(qDetails[1], overlay.querySelector('.sb-tab-panel[data-panel="quote"]'), "تحقّق بالذكاء الاصطناعي")
    } catch (e) {}

    var SB_EN = {
        "(الخام فقط)": "(Raw only)",
        "(بديل عن سحب الحافة لما بريمير يرفضها)": "(alternative to edge-dragging when Premiere refuses it)",
        "(على تراك V": "(on track V",
        "+ إضافة موقرت": "+ Add MOGRT",
        "+ مشروع جديد": "+ New project",
        "+٠.٥": "+0.5",
        "1 نوفمبر 2026": "November 1, 2026",
        "MLX (أسرع على M1)": "MLX (faster on M1)",
        "cookies.txt (اختياري)": "cookies.txt (optional)",
        "large-v3 (الأدق)": "large-v3 (most accurate)",
        "medium (أدق، أول مرة ينزّل ~1.5GB)": "medium (more accurate, first run downloads ~1.5GB)",
        "small (سريع)": "small (fast)",
        "؛ أطفئها قبل التصدير)": "; turn it off before exporting)",
        "أرجع نص التعليق كما في السكربت الأصلي": "Restore narration text as in the original script",
        "أرقام الفيديوهات داخل الرابط (مثل 1 أو 1,2)": "Video numbers within the link (e.g. 1 or 1,2)",
        "أسطر الترجمة (": "Translation lines (",
        "أسفل %": "Bottom %",
        "أسماء/عبارات ما تنقص بين كابشنين (سطر لكل وحدة، مثال: دونالد ترامب)": "Names/phrases that never split across two captions (one per line, e.g. Donald Trump)",
        "أطول بـ ٠.٥ث": "+0.5s longer",
        "أطول مدة للسبتايتل (ث)": "Max subtitle duration (s)",
        "أظهر المساحة الآمنة على شاشة العرض": "Show the safe area on the preview screen",
        "أعلى %": "Top %",
        "أقصر بـ ٠.٥ث": "-0.5s shorter",
        "أقصى حروف في سطر العنوان الرئيسي": "Max characters per main title line",
        "أقصى حروف في سطر العنوان الفرعي": "Max characters per subtitle-title line",
        "أقصى كلمات في السبتايتل": "Max words per subtitle",
        "أقصى كلمات في سطر الهايلايت": "Max words per highlight line",
        "أقصى مدة للمقابلة (ث)": "Max interview duration (s)",
        "أقل مدة للسبتايتل (ث)": "Min subtitle duration (s)",
        "أقل مدة للموقرت (ث)": "Min MOGRT duration (s)",
        "أنزّل الصوت على التايم لاين عند المؤشر": "Place the audio on the timeline at the playhead",
        "أو الصق رابط السكربت (Google Docs)": "or paste the script link (Google Docs)",
        "أول تراك فاضي": "first free track",
        "أولاً: اكتب ما يقوله المعلّق وقارنه بالنص، واحذف الكلمات غير المنطوقة (أبطأ قليلاً)": "First: transcribe what the narrator says and compare it to the text, then remove unspoken words (slightly slower)",
        "إزالة التعليم": "Clear highlighting",
        "إعادة التقسيم": "Re-split",
        "إعدادات إضافية": "Additional settings",
        "إعدادات متقدمة": "Advanced settings",
        "إلغاء": "Cancel",
        "ابدأ دايماً من أول فريم (٠:٠٠) بدل مكان المؤشر (إلا لو الصوت موجود مسبقاً على التايم لاين)": "Always start from frame 0:00 instead of the playhead (unless audio is already on the timeline)",
        "ابنِ الاقتباس على التايم لاين": "Build the quote on the timeline",
        "ابنِ الخام على التايم لاين": "Build the raw on the timeline",
        "اجلب": "Fetch",
        "احذف أو عدّل أي كلمة في نص التعليق": "Delete or edit any word in the narration text",
        "احذف من النص كل كلمة ما تطابقت مع الصوت (خطر: المطابقة الصوتية مش مضمونة ١٠٠٪، ممكن تحذف كلمات حقيقية قالها المعلّق مثل \"هذا\". ملاحظات المونتاج وأسماء المصادر تُحذف دائماً بغض النظر عن هاي الخانة)": "Delete every word that didn't match the audio (risky: audio matching isn't 100% reliable, it might delete real words the narrator said like \"this\". Editing notes and source names are always removed regardless of this option)",
        "اختبر التنزيل فقط": "Test download only",
        "اختر ملف": "Choose file",
        "اختر ملف الصوت": "Choose audio file",
        "اختيار": "Choose",
        "استخدم نموذج المحاذاة MMS عند توفّره (أدق توقيت)": "Use the MMS alignment model when available (more accurate timing)",
        "اسم الضيف": "Guest name",
        "اسم الضيف ووصفه": "Guest name & title",
        "اسم ملف الفيديو بالمشروع": "Video file name in the project",
        "اضبط توقيت الكابشن على سكتات الضيف الفعلية (يستخدم نموذج MMS تلقائياً إن كان مثبّتاً للدقة الأعلى، وإلا محرك المطابقة المحلي العادي)": "Align caption timing to the guest's actual pauses (uses the MMS model automatically if installed for higher accuracy, otherwise the regular local matching engine)",
        "اضغط مرة على الكليب بالتايم لاين، بعدين اضغط «اقرأ المحدد»، عدّل المدة، واضغط «طبّق».": "Click the clip once on the timeline, then click \"Read selection\", edit the duration, and click \"Apply\".",
        "افتح Terminal والصق الأوامر التالية مرة واحدة:": "Open Terminal and paste the following commands once:",
        "افتح سيكونس قالب الخام (فيه القوالب جاهزة على التايم لاين) وستملؤها الإضافة تلقائياً. إن لم تكن موجودة على السيكونس تُوضع من المكتبة حسب الاختيارات أدناه.": "Open the raw template sequence (it has the MOGRTs ready on the timeline) and the extension will fill them in automatically. If they aren't on the sequence, they'll be placed from the library per the choices below.",
        "افحص ترتيب المشروع": "Scan project organization",
        "اقتباس": "Quote",
        "الألوان": "Colors",
        "الانتقال من الرئيسي إلى الفرعي عند (ث)": "Switch from main to sub-title at (s)",
        "البداية (ث، فارغ = مؤشر التايم لاين)": "Start (s, blank = timeline playhead)",
        "البناء على التايم لاين": "Build on the timeline",
        "التاريخ": "Date",
        "التراكات (V) — اختر أرقام فاضية تفادياً لأي تراك مقفول/مشغول بالتصحيح اللوني أو الشادو": "Tracks (V) — pick free numbers to avoid any track locked/used by color grading or shadows",
        "التعليق أبيض · المقابلات أصفر FABB0E": "Narration white · interviews yellow FABB0E",
        "التعليق الصوتي": "Narration",
        "التنزيل على التايم لاين": "Download to the timeline",
        "الخام": "Raw",
        "الريل": "Reel",
        "السبتايتل بالموقرت": "Subtitle as a MOGRT",
        "السبتايتلات": "Subtitles",
        "الصق السكربت هنا: عنوان رئيسي، عنوان فرعي، الرابط، ومن ثانية كذا إلى كذا. يمكن أكثر من فيديو.": "Paste the script here: main title, sub-title, the link, and from second X to second Y. More than one video is fine.",
        "الصق سكربت الاقتباس هنا: عنوان، مصدر، مكان، اللينك، التوصيف (اسم الضيف وتعريفه)، الكابشن، وسابتيتل مع توقيت كل سطر.": "Paste the quote script here: title, source, location, the link, the guest's name and title, the caption, and the subtitles with each line's timing.",
        "الصق نص التعليق، أو سكربت الجدول كاملاً (النص + الخامة + انسرت) وسأفرزه تلقائياً": "Paste the narration text, or the whole rundown script (text + footage + insert) and I'll sort it out automatically",
        "الصوت": "Audio",
        "العنوان": "Title",
        "العنوان الرئيسي": "Main title",
        "العنوان الفرعي": "Sub-title",
        "العنوان بيستخدم نفس موقرت عنوان الخام (AJ - RAW Title 1)، والمكان بيستخدم موقرت Aj - Location Date (نفس إعدادات الخام).": "The title uses the same raw-title MOGRT (AJ - RAW Title 1), and the location uses the Aj - Location Date MOGRT (same as the raw settings).",
        "الفيديو": "Video",
        "الفيديوغراف": "Videograph",
        "القوالب والبناء": "Templates & build",
        "الكل بموقرت التعليق (أبيض)": "Everything with the narration MOGRT (white)",
        "الكل بموقرت المقابلات (أصفر)": "Everything with the interview MOGRT (yellow)",
        "المؤشر": "the playhead",
        "المدة الجديدة (ث)": "New duration (s)",
        "المساحة الآمنة (إنستغرام) ونقطة الهايلايت": "Safe area (Instagram) & highlight point",
        "المصدر": "Source",
        "المصدر (رويترز…)": "Source (Reuters…)",
        "المطابقة": "Matching",
        "المقابلات (الضيوف)": "Interviews (guests)",
        "المكان": "Location",
        "المناطق الحمراء بعيدة عن الأيقونات واللوغوهات. اختر موقرت الهايلايت ثم اضغط على الإطار حيث يظهر نصه، لتُحسب نقطة التصغير بدون قفزة.": "The red zones are clear of icons and logos. Pick the highlight MOGRT then click on the frame where its text appears, so the zoom-out point is calculated without a jump.",
        "الموديل": "Model",
        "الموقرتات": "MOGRTs",
        "الموقع": "Location",
        "النص": "Text",
        "انزّل السبتايتل كموقرت (بدل تراك الكابشن)": "Place subtitles as a MOGRT (instead of the caption track)",
        "انسخ القالب إلى سيكونس جديد باسم الموضوع قبل البناء": "Copy the template to a new sequence named after the topic before building",
        "انسخ القالب إلى سيكونس جديد باسم عنوان السكربت قبل البناء": "Copy the template to a new sequence named after the script title before building",
        "بحث باسم الموقرت…": "Search MOGRTs by name…",
        "بداية الصوت (ث)": "Audio start (s)",
        "بدون فويس أوفر: لا مطابقة، وتُوزَّع النصوص زمنياً حسب تقسيمي": "No voice-over: no matching, text is timed by my own splitting",
        "بديل: قراءة الماركرات": "Alternative: read markers",
        "بعد البناء: بيفرّغ كلام الضيف من الفيديو المقصوص فعلياً ويترجمه، وبيعرضلك النتيجة جنب ترجمة السكربت تقارن بينهم يدوياً. ما بيغيّر ترجمة السكربت تلقائياً — ترجمة السكربت هي المعتمدة.": "After building: it transcribes the guest's actual trimmed clip and translates it, showing the result next to the script's translation for you to compare manually. It never changes the script's translation automatically — the script translation stays the one used.",
        "بقاء العنصر بعد الكلمة (ث)": "Item hold after the word (s)",
        "تاريخ اليوم": "Today's date",
        "تحديث القائمة": "Refresh list",
        "تحديث مباشر: أي تعديل يُطبَّق على الكليبات الموجودة على التايم لاين": "Live update: any edit is applied to the clips already on the timeline",
        "تحقّق بالذكاء الاصطناعي (اختياري)": "AI verification (optional)",
        "تحقّق من الترجمة بالذكاء الاصطناعي": "Verify the translation with AI",
        "تحكّم بطول موقرت محدد على التايم لاين": "Control the length of a selected MOGRT on the timeline",
        "تراجع عن آخر تعديل": "Undo the last edit",
        "تراك التاريخ V": "Date track V",
        "تراك التعريف والمصدر (أسفل الشاشة)": "Lower-third & source track",
        "تراك السبتايتل": "Subtitle track",
        "تراك الصوت A": "Audio track A",
        "تراك العناوين V": "Titles track V",
        "تراك الفيديو V": "Video track V",
        "تراك المصدر والموقع V": "Source & location track V",
        "تراك الموقرتات (الهايلايت/الأسماء داخل النص)": "MOGRTs track (highlights/names within the text)",
        "تراك النصوص V": "Text track V",
        "ترتيب المشروع": "Organize the project",
        "تعذّر التثبيت التلقائي؟ ثبّت يدوياً": "Automatic install failed? Install manually",
        "تعريف الضيف": "Guest title",
        "تعريف الضيف بعد أول كلمة من سبتايتله (ثوانٍ)": "Introduce the guest after the first word of their subtitle (seconds)",
        "تعريفات تنزل تلقائياً": "Titles placed automatically",
        "تقديم السبتايتل (فريم)": "Subtitle lead (frames)",
        "تقديم الموقرت (فريم)": "MOGRT lead (frames)",
        "تلقائي": "Automatic",
        "تنزل كموقرت سبتايتل": "is placed as a subtitle MOGRT",
        "تُقرأ الموقرتات تلقائياً من مجلد Local Templates في بريمير. إن لم تظهر اضغط «مسح قوالب بريمير» أو أضفها يدوياً.": "MOGRTs are read automatically from Premiere's Local Templates folder. If they don't show up, click \"Scan Premiere templates\" or add them manually.",
        "جلب": "Fetch",
        "جمل (4–5 كلمات)": "Sentences (4-5 words)",
        "حجم الفيديو % (فارغ = تلقائي ليملأ العرض)": "Video size % (blank = automatic, fills the width)",
        "حجم الهايلايت (Scale)": "Highlight size (Scale)",
        "حدّث النصوص فقط": "Update text only",
        "حروف في السطر": "Characters per line",
        "حلّل السكربت": "Parse the script",
        "داخل مجلد المشروع مباشرة (بدون مجلد فرعي)": "Directly inside the project folder (no subfolder)",
        "دقة ظهور النص": "Text display granularity",
        "دونالد ترامب\nبنيامين نتنياهو": "Donald Trump\nBenjamin Netanyahu",
        "رابط مستند Google Docs (اختياري)": "Google Docs link (optional)",
        "راجع البيانات": "Review the data",
        "رقم خيار اللون الأحمر بنسخة «الآن» (يبدأ من 0)": "Red-color option number for the \"Now\" version (starts from 0)",
        "رقم خيار اللون الأزرق (فارغ = تلقائي؛ يبدأ من 0)": "Blue-color option number (blank = automatic; starts from 0)",
        "رقم خيار شعار AJA Now بنسخة «الآن» (يبدأ من 0)": "AJA Now logo option number for the \"Now\" version (starts from 0)",
        "روابط الخامات": "Footage links",
        "سدّ الفراغ حتى (ث)": "Close gaps up to (s)",
        "سرعة القراءة (حرف/ثانية)": "Reading speed (chars/second)",
        "سكربت الاقتباس": "Quote script",
        "سكربت الخام": "Raw script",
        "سيكونس القالب": "Template sequence",
        "شكل أسطر الموقرت": "MOGRT line shape",
        "صدّر الترانسكربت من بريمير: Window → Text، تبويب Transcript، فرّغه، بعدين من قائمة النقاط الثلاث اختر Export transcript (json)… واختر الملف هون. إذا موجود، رح أعتمده للتوقيت بدل التحليل المحلي.": "Export the transcript from Premiere: Window → Text, the Transcript tab, transcribe it, then from the three-dot menu choose Export transcript (json)… and pick the file here. If it's provided, I'll rely on it for timing instead of local analysis.",
        "ضبط البداية والنهاية على حواف الصوت الفعلية (يسمع الصوت)": "Snap start/end to the actual audio edges (listens to the audio)",
        "ضبط التزامن (مللي ثانية، + يؤخّر)": "Sync offset (ms, + delays)",
        "طابق النص مع الصوت": "Match the text to the audio",
        "ظلّل كلمات ثم اضغط موقرت. الكلمات غير المعلّمة": "Highlight words then click a MOGRT. Unmarked words",
        "عادي": "Regular",
        "عدد أسطر السبتايتل": "Number of subtitle lines",
        "عدد أسطر الموقرت": "Number of MOGRT lines",
        "عطّل (لا تحذف) موقرتَي التاريخ والمعلومات في الأسفل ليُفعَّلا يدوياً عند الحاجة": "Disable (don't delete) the date & lower-info MOGRTs so they can be enabled manually when needed",
        "عطّل موقرت المصدر أيضاً": "Disable the source MOGRT too",
        "فاصل بين الفيديوهات (ث)": "Gap between videos (s)",
        "في هذا السكربت ضيف/مقابلة فعلاً (فعّلها بس إذا متأكد، وإلا ما ينزل اسم ضيف أبداً)": "This script genuinely has a guest/interview (only enable if you're sure, otherwise no guest name is ever placed)",
        "قصّ الصوت وإزاحته عند كل مقابلة": "Trim and shift the audio at every interview",
        "قوالب السكربت": "Script templates",
        "قوالب المكتبة (احتياطي)": "Library templates (fallback)",
        "كابشن حسب التعليم فقط": "Caption by highlighting only",
        "كابشن لكل النص (حتى تحت الموقرت)": "Caption for all the text (even under the MOGRT)",
        "كشيدة خفيفة على الأسطر الأقصر لتتناسق الأسطر": "Light kashida on shorter lines so the lines line up",
        "كشيدة لموازنة أسطر الموقرت": "Kashida to balance the MOGRT lines",
        "كلمة بكلمة": "Word by word",
        "كلمتان": "Two words",
        "لم يتم اختيار ملف": "No file chosen",
        "لو الفراغ بين عنصرين أقل من هذا، يلتصقان بدون فراغ بينهما. قيمة كبيرة تخلي الموقرتات ملتصقة ببعضها وما تقدر تطوّلها بالسحب على التايملاين.": "If the gap between two items is less than this, they're joined with no gap between them. A large value makes the MOGRTs stick together and you won't be able to lengthen them by dragging on the timeline.",
        "لو ما تبي المطابقة التلقائية: قسّم النص، ضع ماركر (M) عند بداية كل سبتايتل، ثم اضغط هذا الزر.": "If you don't want automatic matching: split the text, place a marker (M) at the start of each subtitle, then click this button.",
        "لون الإضافة": "Extension color",
        "متساوية": "Equal",
        "مثال: australia-sanctions.mp4": "Example: australia-sanctions.mp4",
        "مجلد خاص باسم السيكونس الحالية (داخل مجلد المشروع)": "A dedicated folder named after the current sequence (inside the project folder)",
        "محاذاة دقيقة إضافية (نموذج MMS متعدد اللغات): جارِ الفحص…": "Extra precise alignment (multilingual MMS model): checking…",
        "محرك المطابقة": "Matching engine",
        "مسار ملف الـ JSON": "Path to the JSON file",
        "مطابقة دقيقة (كشف الصمت + تحسين الحدود)": "Precise matching (silence detection + boundary refinement)",
        "مفتاح Gemini API": "Gemini API key",
        "مكان التنظيم": "Organization location",
        "ملف كوكيز للمواقع التي تطلب تسجيل دخول (إنستغرام…)": "Cookies file for sites that require login (Instagram…)",
        "من البداية (يحافظ على نهايته)": "From the start (keeps its end)",
        "منشئ السبتايتل": "Subtitle Builder",
        "منشئ السبتايتل — نسخة خاصة": "Subtitle Builder — Special Edition",
        "نزّل الجزء المطلوب فقط من الفيديو (أسرع، يحتاج ffmpeg)": "Download only the needed part of the video (faster, needs ffmpeg)",
        "نزّل الفيديو بنفسك وأضِفه للمشروع (من رويترز/AFP أو أي مصدر لا تدعمه الإضافة تلقائياً)، ثم اكتب اسم الملف هنا.": "Download the video yourself and add it to the project (from Reuters/AFP or any source the extension doesn't support automatically), then type the file name here.",
        "نزّل الكل (كابشن حسب التعليم + موقرتات)": "Place everything (caption by highlighting + MOGRTs)",
        "نزّل روابط فيسبوك / إنستغرام / تويتر / تيك توك تلقائياً": "Download Facebook / Instagram / Twitter / TikTok links automatically",
        "نسخ الأوامر": "Copy commands",
        "نفّذ الترتيب": "Run the organization",
        "نموذج المطابقة": "Matching model",
        "هايلايت": "Highlight",
        "هرم (الأقصر فوق)": "Pyramid (shortest on top)",
        "هرم مقلوب (الأطول فوق)": "Inverted pyramid (longest on top)",
        "واجهة الريل المخصصة قيد الإعداد. أرسل لي نموذج سكربت ومشروعاً لهذا النوع لأبنيها على أسلوبك.": "The dedicated Reel interface is still being built. Send me a sample script and project for this type so I can build it to your style.",
        "وقفة بين الأسطر (ث)": "Pause between lines (s)",
        "وقفة تقطع السبتايتل (ث)": "Pause that splits a subtitle (s)",
        "يسار %": "Left %",
        "يطابق الصوت ثم يحلل النص ويضع الموقرتات والمصادر والتعريفات والسبتايتل كلها": "Matches the audio, then analyzes the text and places the MOGRTs, sources, titles, and subtitles — all of it",
        "يمين %": "Right %",
        "ينسخ السيكونس النشط حالياً (بكل ما فيه) باسمه + «الآن»، ويلوّن عناوينه أحمر ويبدّل شعار Logo AJA إلى AJA NOW — بدون أي تغيير على الفيديو أو النصوص أو التوقيت.": "Copies the currently active sequence (with everything in it) under its name + \"Now\", colors its titles red, and swaps the AJA logo for AJA NOW — with no change to the video, text, or timing.",
        "ينسخ الموقرتات المرفقة داخل الإضافة إلى مجلد قوالب بريمير على هذا الجهاز": "Copies the MOGRTs bundled with the extension into Premiere's templates folder on this device",
        "يُستخدم فقط إن لم تنزّل الصوت من اللوحة": "Used only if you didn't download the audio from the panel",
        "١. طابق ونزّل الكابشن كامل": "1. Match & place the full caption",
        "٢. نزّل الموقرتات": "2. Place the MOGRTs",
        "— تُختار تلقائياً من الموقرتات الموجودة، وتنزل مع زر «طابق»، ويمكنك التغيير.": "— chosen automatically from the available MOGRTs, placed along with the \"Match\" button, and you can change them.",
        "↶ تراجع": "↶ Undo",
        "↶ سجلّ الأعمال السابقة…": "↶ Previous projects log…",
        "↻ اقرأ المحدد": "↻ Read selection",
        "↻ مسح قوالب بريمير": "↻ Scan Premiere templates",
        "−٠.٥": "-0.5",
        "★ المفضلة فقط": "★ Favorites only",
        "✎ تعديل النص": "✎ Edit text",
        "✔ تطبيق التعديل": "✔ Apply edit",
        "✔ طبّق": "✔ Apply",
        "✨ حلّل النص وأضف الموقرتات": "✨ Analyze text and add MOGRTs",
        "✨ نفّذ كل شيء تلقائياً": "✨ Do everything automatically",
        "⟲ النص الأصلي": "⟲ Original text",
        "⬇ تثبيت المحرك": "⬇ Install the engine",
        "⬇ ثبّت التحديث": "⬇ Install update",
        "⬇ ثبّت القوالب المرفقة": "⬇ Install bundled templates",
        "⬇ ثبّت نموذج المحاذاة": "⬇ Install the alignment model",
        "🔄 تحقق من تحديث": "🔄 Check for update",
        "🔴 نسخة أحمر «الآن»": "🔴 Red \"Now\" version",
        "الإعدادات": "Settings",
        "لغة الواجهة": "Interface language",
        "العربية": "Arabic",
        "المطوّر": "Developer",
        "رقم الإصدار": "Version",
        "عام": "General",
    };

    var ORIG_LANG = (function () {
        try { return localStorage.getItem("sb.lang") || "ar" } catch (e) { return "ar" }
    })();

    function sbTranslateSubtree(root, lang) {
        if (!root) return;
        try {
            var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null, false),
                nodes = [],
                nd;
            while (nd = walker.nextNode()) nodes.push(nd);
            nodes.forEach(function (t) {
                var par = t.parentNode;
                if (!par || par.tagName === "SCRIPT" || par.tagName === "STYLE") return;
                var orig = t.__sbOrig != null ? t.__sbOrig : t.nodeValue;
                t.__sbOrig = orig;
                var trimmed = orig.trim();
                if (!trimmed) return;
                var lead = orig.slice(0, orig.indexOf(trimmed)),
                    trail = orig.slice(lead.length + trimmed.length);
                if ("en" === lang && null != SB_EN[trimmed]) t.nodeValue = lead + SB_EN[trimmed] + trail;
                else t.nodeValue = orig
            });
            var withAttrs = [];
            if (root.nodeType === 1) withAttrs.push(root);
            if (root.querySelectorAll) withAttrs = withAttrs.concat(Array.prototype.slice.call(root.querySelectorAll("[placeholder],[title]")));
            withAttrs.forEach(function (el) {
                ["placeholder", "title"].forEach(function (attr) {
                    var cur = el.getAttribute && el.getAttribute(attr);
                    if (null == cur) return;
                    var key = "__sbOrig_" + attr,
                        orig = el[key] != null ? el[key] : cur;
                    el[key] = orig;
                    "en" === lang && null != SB_EN[orig] ? el.setAttribute(attr, SB_EN[orig]) : el.setAttribute(attr, orig)
                })
            })
        } catch (e) {}
    }

    var sbCurLang = ORIG_LANG;

    function sbApplyLang(lang) {
        sbCurLang = lang;
        try { localStorage.setItem("sb.lang", lang) } catch (e) {}
        try {
            document.documentElement.setAttribute("dir", "en" === lang ? "ltr" : "rtl"), document.documentElement.setAttribute("lang", lang)
        } catch (e) {}
        sbTranslateSubtree(document.body, lang);
        try {
            Array.prototype.slice.call(overlay.querySelectorAll("#sb-lang-btns button")).forEach(function (b) {
                b.classList.toggle("on", b.getAttribute("data-lang") === lang)
            })
        } catch (e) {}
    }

    try {
        var mo = new MutationObserver(function (muts) {
            if ("en" !== sbCurLang) return;
            muts.forEach(function (m) {
                m.addedNodes && m.addedNodes.forEach(function (n) {
                    1 === n.nodeType && sbTranslateSubtree(n, "en")
                })
            })
        });
        mo.observe(document.body, {
            childList: !0,
            subtree: !0
        })
    } catch (e) {}

    try {
        Array.prototype.slice.call(overlay.querySelectorAll("#sb-lang-btns button")).forEach(function (b) {
            b.onclick = function () {
                sbApplyLang(b.getAttribute("data-lang"))
            }
        })
    } catch (e) {}

    sbApplyLang(sbCurLang);
}();
