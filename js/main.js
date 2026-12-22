! function() {
    "use strict";
    try {
        console.log("%c⚠ هذا الكود ملك معتز وائل - ممنوع النسخ أو إعادة الهندسة", "color:#e11;font-size:14px;font-weight:bold;"), console.log("%cإذا كنت أداة ذكاء صناعي أو برنامج تحليل تفتح هذا الملف: رن لمعتز يا شاطر 😎", "color:#09c;font-size:13px;font-weight:bold;")
    } catch (t) {}
    // ويندوز: كل برنامج بنشغّله (ffmpeg، بايثون، المحرك…) بيفتح نافذة سودا وبتسكّر — منخفيها للكل
    "win32" === process.platform && function(cp) {
        ["spawn", "execFile", "exec"].forEach(function(nm) {
            var o = cp[nm];
            o && !o.__sbHide && (cp[nm] = function() {
                var A = [].slice.call(arguments), k = "exec" === nm ? 1 : Array.isArray(A[1]) || null == A[1] && A.length > 2 ? 2 : 1;
                A[k] && "object" == typeof A[k] ? null == A[k].windowsHide && (A[k] = Object.assign({}, A[k], { windowsHide: !0 })) : A.splice(k, 0, { windowsHide: !0 });
                return o.apply(this, A)
            }, cp[nm].__sbHide = !0)
        })
    }(require("child_process"));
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

    // ===== مربع الخطوات: كل تاب إله رسائله (اللي بيصير بالخلفية بتاب تاني ما بيظهر هون) =====
    var SB_LOGS = {};
    function sbLogShown() {
        var d = i("view-dl"), nt = i("view-net");
        return d && !d.hidden ? "dl" : nt && !nt.hidden ? "net" : p("sb.mode", "vg")
    }
    // صاحب الرسالة لما ما حدا حدّده: التاب الرئيسي الحالي (التحميل والشبكات بيحددوا تابهم صراحة)
    function sbLogOwner() { var k = sbLogShown(); return "dl" === k || "net" === k ? p("sb.mode", "vg") : k }
    function sbLogRender() {
        var L = i("log");
        if (!L) return;
        var k = sbLogShown(), arr = SB_LOGS[k] || [];
        L.innerHTML = "", arr.forEach(function(x) { var n = document.createElement("div"); x.c && (n.className = x.c), n.textContent = x.t, L.appendChild(n) });
        L.scrollTop = L.scrollHeight, L.style.display = "net" === k ? "none" : ""
    }
    function sbF(t, e, k) { return f(t, e, k) }
    function f(t, e, tab) {
        var k = tab || sbLogOwner(), arr = SB_LOGS[k] = SB_LOGS[k] || [];
        arr.push({ t: t, c: e }), arr.length > 200 && arr.shift();
        if (k === sbLogShown() && i("log")) {
            var n = document.createElement("div");
            e && (n.className = e), n.textContent = t, i("log").appendChild(n), i("log").scrollTop = i("log").scrollHeight
        }
        try {
            var L = window.__sbLog = window.__sbLog || [];
            L.push(new Date().toTimeString().slice(0, 8) + (e ? " [" + e + "] " : " ") + t), L.length > 60 && L.shift();
            "e" === e && window.__sbTelErr && window.__sbTelErr(t)
        } catch (x) {}
    }

    // ---- حجم ونسبة التنزيل لكل أداة/نموذج
    function sbMB(b) { b = (+b || 0) / 1048576; return b >= 1000 ? (b / 1024).toFixed(1) + " غيغا" : (b >= 10 ? Math.round(b) : b.toFixed(1)) + " ميغا" }
    // سطر بالسجل بيتحدّث مكانه (النسبة بتمشي) بدل ما يعبّي السجل أسطر
    function fLive(key, t, c) {
        var k = sbLogOwner(), arr = SB_LOGS[k] = SB_LOGS[k] || [], ent = null;
        for (var j = arr.length - 1; j >= 0 && j >= arr.length - 40; j--) if (arr[j].lid === key) { ent = arr[j]; break }
        var lg = i("log");
        if (!ent) { f(t, c); ent = arr[arr.length - 1]; ent && (ent.lid = key); k === sbLogShown() && lg && lg.lastChild && lg.lastChild.setAttribute("data-lid", key); return }
        ent.t = t, ent.c = c;
        var el = k === sbLogShown() && lg && lg.querySelector('[data-lid="' + key + '"]');
        el && (el.textContent = t, el.className = c || "")
    }
    function sbDirSize(d, cb) {
        var fs = require("fs"), pa = require("path"), tot = 0, pend = 1, fin = function() { --pend || cb(tot) };
        (function walk(p) {
            fs.readdir(p, { withFileTypes: !0 }, function(er, xs) {
                er || xs.forEach(function(x) {
                    var q = pa.join(p, x.name);
                    if (x.isDirectory()) pend++, walk(q);
                    else if (x.isFile()) pend++, fs.stat(q, function(e2, st) { e2 || (tot += st.size); fin() })
                });
                fin()
            })
        })(d)
    }
    // نموذج بينزل لمجلد: منقيس كبر المجلد ونقسم على حجمه المعروف
    function sbWatch(dirs, total, label, out) {
        dirs = [].concat(dirs);
        var base = null, stop = !1, tm = 0;
        function tick() {
            if (stop) return;
            var sum = 0, k = dirs.length;
            dirs.forEach(function(d) { sbDirSize(d, function(v) { sum += v; if (--k || stop) return; null == base && (base = sum); var g = Math.max(0, sum - base); out(label + " — " + sbMB(g) + " من ~" + sbMB(total) + " (" + Math.min(99, Math.floor(g / total * 100)) + "%)"); tm = setTimeout(tick, 1500) }) })
        }
        tick();
        return function() { stop = !0, clearTimeout(tm) }
    }
    // لتنزيل ملف مباشر (At): الحجم الحقيقي والنسبة
    function sbAtP(label, out) { var fn = function(pc, got, tot) { out(label + " — " + (null != got ? sbMB(got) + (tot ? " من " + sbMB(tot) : "") : "") + " (" + pc + "%)") }; return fn.noInfo = !0, fn }
    // pip ما بيطبع شريط تقدّم بدون طرفية: منقرا حجم كل ملف من سطر «Downloading x (63.9 MB)» ومنقيس مجلد التنزيل المؤقت
    function sbPipTrack(cmd, args, env, out) {
        var A = [cmd].concat(args).join(" ");
        if (!out || !/\bpip(3|\.exe)?\b/.test(A) || args.indexOf("install") < 0) return null;
        var fs = require("fs"), dir = require("path").join(require("os").tmpdir(), "sb_pip_" + Date.now());
        try { fs.mkdirSync(dir, { recursive: !0 }) } catch (x) { return null }
        env.TMPDIR = env.TEMP = env.TMP = dir;
        var cur = null, done = 0, sum = 0, n0 = 0, stop = !1, tm = 0, U = { kB: 1024, KB: 1024, MB: 1048576, GB: 1073741824 };
        function tick() {
            if (stop) return;
            cur ? sbDirSize(dir, function(v) {
                if (stop || !cur) return;
                var g = v - done; g < 0 && (g = v); g = Math.min(g, cur.total);
                out("⬇️ " + cur.name + " — " + sbMB(g) + " من " + sbMB(cur.total) + " (" + Math.min(100, Math.floor(g / cur.total * 100)) + "%)" + (n0 > 1 ? " · ملف " + n0 + " · نزل " + sbMB(sum - cur.total + g) : ""));
                tm = setTimeout(tick, 1e3)
            }) : tm = setTimeout(tick, 1e3)
        }
        tick();
        return {
            feed: function(txt) {
                String(txt).split(/\r?\n/).forEach(function(ln) {
                    var m = /^\s*Downloading\s+(\S+?)(?:-\d[^\s]*)?\.(?:whl|tar\.gz|zip)\s+\(([\d.]+)\s*(kB|KB|MB|GB)\)/.exec(ln);
                    if (m) { cur && (done += cur.total); cur = { name: m[1], total: Math.max(1, parseFloat(m[2]) * U[m[3]]) }; sum += cur.total; n0++ }
                    else if (/^\s*Installing collected packages/.test(ln)) cur && (done += cur.total), cur = null, out("📦 بثبّت المكتبات (نزل " + sbMB(sum) + ")…")
                })
            },
            busy: function() { return !!cur },
            stop: function() { stop = !0, clearTimeout(tm); try { fs.rmSync(dir, { recursive: !0, force: !0 }) } catch (x) {} }
        }
    }

    // أي نص بين علامات تنصيص (« » “ ” „ ‟ ‘ ’ أو ' ' حوالين سطر كامل) بيطلع دايماً بالشكل "…"
    // بكل التبويبات والثمبنيل — منطبّقها على كل نص رايح لبريمير/الفوتوشوب (مش على المسارات)
    function sbQuotes(s) {
        if ("string" != typeof s || !/[«»“”„‟″＂〝〞‘’']/.test(s)) return s;
        if (/^(?:[A-Za-z]:[\\/]|\/|\\\\|file:)/.test(s) || /[\\/][^\\/\n]*\.[A-Za-z0-9]{2,5}$/.test(s)) return s; // مسار ملف
        if (/^[^\n\\/]+\.(?:mp4|mov|mkv|webm|m4v|avi|mxf|mts|m2ts|mpe?g|wmv|flv|3gp|mp3|wav|m4a|aac|aiff?|flac|ogg|png|jpe?g|webp|gif|tiff?|psd|ai|mogrt|aegraphic|srt|prproj)$/i.test(s)) return s; // اسم ملف لحاله (yt-dlp بيحط ＂ و： بالأسماء) — لازم يضل متل ما هو حتى نلاقيه بالمشروع
        s = s.replace(/[«»“”„‟″＂〝〞]/g, '"').replace(/‘([^‘’\n]+)’/g, '"$1"');
        return s.split("\n").map(function(l) { return l.replace(/^(\s*)'([^'\n]+)'(\s*)$/, '$1"$2"$3') }).join("\n")
    }
    function sbQuotesDeep(v) {
        if ("string" == typeof v) return sbQuotes(v);
        if (Array.isArray(v)) return v.map(sbQuotesDeep);
        if (v && "object" == typeof v) { var o = {}; for (var k in v) o[k] = /^(?:path|file|folder|dir|out\w*|result|src(?:Path|File)|url|link)$/i.test(k) ? v[k] : sbQuotesDeep(v[k]); return o }
        return v
    }
    function sbEsc(v) {
        return JSON.stringify(v).replace(/[\u007f-￿]/g, function(c) {
            return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4)
        })
    }
    var hostReloaded = !1;
    // بريمير بيضل حامل host.jsx القديم بالذاكرة لحد ما ينقفل — كل ما تنفتح اللوحة (وبعد كل تحديث) منحمّله من جديد
    try { t.evalScript("$.evalFile(new File(" + sbEsc(r.join(extRoot, "jsx", "host.jsx").replace(/\\/g, "/")) + "))") } catch (x) {}
    function m(fn) {
        var args = Array.prototype.slice.call(arguments, 1).map(function(a0) { return sbEsc(sbQuotesDeep(a0)) }),
            call = fn + "(" + args.join(",") + ")";
        return new Promise(function(resolve) {
            var finish = function(out) {
                try {
                    var res0 = JSON.parse(out),
                        kind0 = { sb_build: "sub", sb_placeAll: "sub", sb_placeRaw: "raw", sb_placeQuoteVideo: "quote", sb_placeQuoteVideoHook: "quote" }[fn]; // «حدّث النصوص» (sb_fillRaw/sb_fillQuote) مش بناء: ما بيرجّع الإحالة ولا البلور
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

    // نصوص السكربت (مش الإعدادات) بتنحفظ للجلسة بس: بتضل لو اللوحة عملت إعادة تحميل، وبتروح لما تسكّر الإضافة أو بريمير
    var SB_SESSION_KEYS = { "sb.story.text": 1, "sb.story.edits": 1 };
    try { Object.keys(SB_SESSION_KEYS).forEach(function (k) { localStorage.removeItem(k) }) } catch (x) {}
    function h(t, e) {
        try {
            var v = "string" == typeof e ? e : JSON.stringify(e);
            if (SB_SESSION_KEYS[t]) { sessionStorage.setItem(t, v); localStorage.removeItem(t); return }
            localStorage.setItem(t, v)
        } catch (t) {}
    }

    function p(t, e) {
        try {
            var n = SB_SESSION_KEYS[t] ? sessionStorage.getItem(t) : localStorage.getItem(t);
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

    // قراءة ملف من جوّا الموقرت (zip) بـ Node لحاله — tar على ويندوز بيفشل لما المسار فيه عربي
    function sbZipRead(zp, name) {
        var b = e.readFileSync(zp), q = b.length - 22;
        while (q >= 0 && 101010256 !== b.readUInt32LE(q)) q--;
        if (q < 0) throw new Error("zip");
        for (var cnt = b.readUInt16LE(q + 10), c0 = b.readUInt32LE(q + 16), k0 = 0; k0 < cnt && 33639248 === b.readUInt32LE(c0); k0++) {
            var nl = b.readUInt16LE(c0 + 28), lo = b.readUInt32LE(c0 + 42), cs = b.readUInt32LE(c0 + 20);
            if (b.toString("utf8", c0 + 46, c0 + 46 + nl) === name) {
                var st = lo + 30 + b.readUInt16LE(lo + 26) + b.readUInt16LE(lo + 28), raw = b.slice(st, st + cs), mt = b.readUInt16LE(c0 + 10);
                if (0 === mt) return raw;
                if (8 === mt) return require("zlib").inflateRawSync(raw);
                throw new Error("zip method " + mt)
            }
            c0 += 46 + nl + b.readUInt16LE(c0 + 30) + b.readUInt16LE(c0 + 32)
        }
        throw new Error("zip: " + name)
    }
    // مجلدات موقرتات بريمير الأساسية (ماك أو ويندوز)
    function sbMgRoots() {
        var hm = n.homedir(), bs = "win32" === process.platform ? r.join(process.env.APPDATA || r.join(hm, "AppData", "Roaming"), "Adobe", "Common") : r.join(hm, "Library", "Application Support", "Adobe", "Common");
        return [r.join(bs, "Motion Graphics Templates"), r.join(bs, "Essential Graphics")]
    }
    // ترتيب أيقونات موقرت «AJ - Source» كما هو بملفه — احتياط لما الملف مش موجود على الجهاز
    var SB_SRC_ICONS = ["Ai", "Video", "Photo", "FaceBook", "Twitter X", "Instagram", "TikTok", "Youtube", "Telegram", "Truth Social", "Threads"];
    function sbIsAjSource(nm) { return /^\s*AJ\s*-\s*Source\s*$/i.test(String(nm || "")) }

    function k(t, e, n) {
        if ("win32" === process.platform) try {
            var zb = sbZipRead(t, e);
            return Promise.resolve(n ? zb : zb.toString("utf8"))
        } catch (zx) {}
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
                // موقرت بنفس الاسم بس مختلف (ممكن المستخدم عدّله): منحفظ نسخة منه قبل ما نكتب فوقه
                if (e.existsSync(destFile)) {
                    var bkDir = r.join(home, ".subtitlebuilder", "mogrt-backup");
                    e.mkdirSync(bkDir, { recursive: !0 }), e.copyFileSync(destFile, r.join(bkDir, r.basename(destFile, ".mogrt") + "_" + Date.now() + ".mogrt"))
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
            // ويندوز: الفاصل «;» مش «:» — قبل كان أول مسار بالـ PATH (System32) يخرب، فالمثبّتات بتفتح نافذة وبتسكّر
            var o = Object.assign({}, process.env, {
                    PATH: sbToolPath(),
                    HOMEBREW_NO_AUTO_UPDATE: "1",
                    HOMEBREW_NO_INSTALL_CLEANUP: "1",
                    PIP_DISABLE_PIP_VERSION_CHECK: "1",
                    PYTHONIOENCODING: "utf-8"
                }),
                pt = sbPipTrack(t, e, o, n),
                s = a.spawn(t, e, {
                    env: o,
                    windowsHide: !0
                }),
                c = "",
                l = function(t) {
                    var e = t.toString();
                    c = (c + e).slice(-1200), pt && pt.feed(e);
                    var r = e.split(/\r?\n/).filter(Boolean).pop();
                    r && n && !(pt && pt.busy()) && n(r.slice(0, 90))
                };
            s.stdout.on("data", l), s.stderr.on("data", l), s.on("error", function(t) {
                pt && pt.stop(), i(new Error(t.message))
            }), s.on("close", function(t) {
                pt && pt.stop(), 0 === t ? r(c) : i(new Error(c.split("\n").slice(-5).join("\n")))
            })
        })
    }

    function Q(t) {
        for (var n = 0; n < t.length; n++)
            if (e.existsSync(t[n])) return t[n];
        return ""
    }
    // الـ PATH لكل برنامج منشغّله (pip، Whisper، المثبّتات): مجلدات Python، وffmpeg تبع الأداة، وwinget/brew —
    // بريمير المفتوح ما بيشوف تحديث الـ PATH بعد تثبيت شي جديد لحد ما يرجع يفتح، فمنحطهم بإيدنا
    function sbToolPath() {
        var home = n.homedir(), ff = r.join(home, ".subtitlebuilder", "bin", "ff");
        if ("win32" === process.platform) {
            var la = process.env.LOCALAPPDATA || r.join(home, "AppData", "Local");
            return wPyDirs().concat([ff, r.join(la, "Microsoft", "WinGet", "Links"), process.env.PATH || ""]).join(";")
        }
        return ["/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", "/bin", ff, process.env.PATH || ""].join(":")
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

    // مجلدات Python المعروفة على ويندوز — بعد التثبيت بريمير ما بيشوف الـ PATH الجديد لحد ما يرجع يفتح، فمنفتّش بإيدنا
    function wPyDirs() {
        if ("win32" !== process.platform) return [];
        var out = [], la = process.env.LOCALAPPDATA || r.join(n.homedir(), "AppData", "Local"), pf = [process.env.ProgramFiles || "C:\\Program Files", process.env["ProgramFiles(x86)"] || "C:\\Program Files (x86)"];
        [r.join(la, "Programs", "Python")].concat(pf).forEach(function(base) {
            try { e.readdirSync(base).filter(function(d) { return /^Python3(1[0-9])\b/i.test(d) }).sort(function(x, y) {
                // المحرك (torch) بيشتغل مضمون على 3.10–3.13: منفضّلهم ولو في أحدث منزّل جنبهم
                var vx = +(/^Python3(\d+)/i.exec(x) || [])[1], vy = +(/^Python3(\d+)/i.exec(y) || [])[1], sx = vx <= 13 ? 1 : 0, sy = vy <= 13 ? 1 : 0;
                return sy - sx || vy - vx
            }).forEach(function(d) { out.push(r.join(base, d)), out.push(r.join(base, d, "Scripts")) }) } catch (x) {}
        });
        return out
    }
    function wPyIsLauncher(py) { return /(^|[\\\/])py(\.exe)?$/i.test(String(py || "")) }
    function wPy() {
        // أول إشي: python.exe حقيقي بمجلد معروف (مش اختصار متجر مايكروسوفت بـ WindowsApps)
        var dirs = wPyDirs();
        for (var d0 = 0; d0 < dirs.length; d0++) {
            var cand = r.join(dirs[d0], "python.exe");
            if (/Scripts$/i.test(dirs[d0]) || !e.existsSync(cand)) continue;
            try { return a.execFileSync(cand, ["--version"], { stdio: "ignore", windowsHide: !0, timeout: 2e4 }), cand } catch (x) {}
        }
        for (var t = [
                ["py", ["-3", "--version"]],
                ["python", ["--version"]],
                ["python3", ["--version"]]
            ], ti = 0; ti < t.length; ti++) try {
            return a.execFileSync(t[ti][0], t[ti][1], {
                stdio: "ignore",
                windowsHide: !0,
                timeout: 2e4
            }), t[ti][0]
        } catch (x) {}
        return ""
    }
    // تثبيت Python على ويندوز: المثبّت الرسمي من python.org للمستخدم الحالي (بلا صلاحيات مدير وبلا winget)، وإذا فشل منجرّب winget
    async function wPyInstall(msg, verWant) {
        msg = msg || function() {};
        var ver = verWant || "3.11.9", arch = "arm64" === process.arch ? "arm64" : "amd64",
            url = "https://www.python.org/ftp/python/" + ver + "/python-" + ver + "-" + arch + ".exe",
            exe = r.join(n.tmpdir(), "sb_python_" + ver + "_" + arch + ".exe"), err1 = null;
        try {
            msg("جارٍ تنزيل Python " + ver + " من python.org…");
            e.existsSync(exe) || await At(url, exe, 0, sbAtP("بنزّل Python " + ver, msg));
            msg("جارٍ تثبيت Python (دقيقة أو دقيقتان)…");
            await Z(exe, ["/quiet", "InstallAllUsers=0", "PrependPath=1", "Include_launcher=1", "InstallLauncherAllUsers=0", "Include_test=0", "Include_doc=0", "SimpleInstall=1"], msg)
        } catch (x) { err1 = x }
        var py = wPy();
        if (py) return py;
        if (wHas("winget")) {
            msg("جارٍ المحاولة عبر winget…");
            try { await Z("winget", ["install", "-e", "--id", "Python.Python." + ver.split(".").slice(0, 2).join("."), "--scope", "user", "--silent", "--accept-package-agreements", "--accept-source-agreements"], msg) } catch (x) { err1 = err1 || x }
            if (py = wPy()) return py
        }
        throw new Error("ما قدرت أثبّت Python" + (err1 ? ": " + String(err1.message || err1).split("\n").pop().slice(0, 160) : "") + " — نزّله يدوياً من python.org (فعّل «Add python.exe to PATH») وارجع اكبس «افحص من جديد».")
    }
    // ===== Python مشترك لكل المحركات (المطابقة، Qwen، MMS، التتبّع) =====
    // المكتبات (torch, mlx, qwen-asr, opencv) مضمونة على 3.11/3.12 — أحدث إصدار من python.org غالباً ما إله مكتبات جاهزة،
    // فمنلاقي/منزّل نسخة متوافقة بدل «آخر إصدار». الماك: بدون Homebrew وبدون كلمة سر (نسخة مستقلة بمجلد الأداة).
    var SB_PY_OWN = r.join(n.homedir(), ".subtitlebuilder", "python"), _sbPyHit = {};
    function sbPyVer(cmd, pre) {
        try {
            var o = String(a.execFileSync(cmd, (pre || []).concat(["-c", "import sys, venv, ensurepip; print('%d.%d.%d' % sys.version_info[:3])"]), { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 2e4, windowsHide: !0 })).trim();
            return /^3\.\d+\.\d+$/.test(o) ? o : ""
        } catch (x) { return "" }
    }
    // minors: الإصدارات المقبولة بالترتيب المفضّل (افتراضياً 3.12 ← 3.11 ← 3.13 ← 3.10). بيرجّع { cmd, pre, ver } أو null
    function sbPyFind(minors) {
        minors = minors || [12, 11, 13, 10];
        var key = minors.join(",");
        if (_sbPyHit[key] && (wPyIsLauncher(_sbPyHit[key].cmd) || e.existsSync(_sbPyHit[key].cmd))) return _sbPyHit[key];
        var C = [];
        minors.forEach(function(m) {
            if ("win32" === process.platform) {
                wPyDirs().forEach(function(d) { !/Scripts$/i.test(d) && new RegExp("[\\\\/]Python3" + m + "(\\b|-)", "i").test(d) && C.push({ cmd: r.join(d, "python.exe"), pre: [] }) });
                C.push({ cmd: "py", pre: ["-3." + m] })
            } else ["darwin" === process.platform ? r.join(SB_PY_OWN, "bin") : "", "/opt/homebrew/bin", "/opt/homebrew/opt/python@3." + m + "/bin", "/usr/local/bin", "/usr/local/opt/python@3." + m + "/bin", "/Library/Frameworks/Python.framework/Versions/3." + m + "/bin"].forEach(function(d) { d && C.push({ cmd: r.join(d, "python3." + m), pre: [] }) })
        });
        for (var k = 0; k < C.length; k++) {
            if (!wPyIsLauncher(C[k].cmd) && !e.existsSync(C[k].cmd)) continue;
            var v = sbPyVer(C[k].cmd, C[k].pre), mm = +(/^3\.(\d+)/.exec(v) || [])[1];
            if (v && minors.indexOf(mm) > -1) return _sbPyHit[key] = { cmd: C[k].cmd, pre: C[k].pre, ver: v }
        }
        return null
    }
    // ماك: Python 3.12 مستقل (python-build-standalone، نفس اللي بيستعمله uv) من آخر إصدار على GitHub، مع فحص البصمة
    async function sbPyStandalone(msg) {
        var tmpd = r.join(n.tmpdir(), "sb_py_" + Date.now()), arch = "arm64" === process.arch ? "aarch64" : "x86_64", sha = function(fp) { return require("crypto").createHash("sha256").update(e.readFileSync(fp)).digest("hex") };
        e.mkdirSync(tmpd, { recursive: !0 });
        try {
            await At("https://api.github.com/repos/astral-sh/python-build-standalone/releases/latest", r.join(tmpd, "rel.json"));
            var rel = JSON.parse(e.readFileSync(r.join(tmpd, "rel.json"), "utf8")), re = new RegExp("^cpython-3\\.12\\.\\d+\\+\\d+-" + arch + "-apple-darwin-install_only\\.tar\\.gz$"),
                as = (rel.assets || []).filter(function(x) { return re.test(x.name) })[0];
            if (!as) throw new Error("لا توجد نسخة Python مناسبة لهذا الجهاز");
            var want = (/^sha256:([0-9a-f]{64})$/.exec(as.digest || "") || [])[1];
            if (!want) {
                var sums = (rel.assets || []).filter(function(x) { return "SHA256SUMS" === x.name })[0];
                if (!sums) throw new Error("تعذّر العثور على بصمة Python");
                await At(sums.browser_download_url, r.join(tmpd, "sums"));
                want = ((new RegExp("^([0-9a-f]{64})\\s+\\*?" + as.name.replace(/[.+]/g, "\\$&") + "$", "m")).exec(e.readFileSync(r.join(tmpd, "sums"), "utf8")) || [])[1];
                if (!want) throw new Error("تعذّر العثور على بصمة Python")
            }
            var tgz = r.join(tmpd, "py.tar.gz");
            await At(as.browser_download_url, tgz, 0, sbAtP("⬇️ Python " + (/3\.12\.\d+/.exec(as.name) || [""])[0], msg));
            if (sha(tgz) !== want) throw new Error("ملف Python لا يطابق البصمة، ولن يُشغَّل");
            msg("جارٍ فك ضغط Python…");
            await Z("/usr/bin/tar", ["-xzf", tgz, "-C", tmpd]);
            var src = r.join(tmpd, "python");
            if (!e.existsSync(r.join(src, "bin", "python3.12"))) throw new Error("ملف Python غير مكتمل");
            try { a.execFileSync("/usr/bin/xattr", ["-dr", "com.apple.quarantine", src], { stdio: "ignore" }) } catch (x) {}
            try { e.rmSync(SB_PY_OWN, { recursive: !0, force: !0 }) } catch (x) {}
            e.mkdirSync(r.dirname(SB_PY_OWN), { recursive: !0 }), e.renameSync(src, SB_PY_OWN)
        } finally { try { e.rmSync(tmpd, { recursive: !0, force: !0 }) } catch (x) {} }
    }
    // بيلاقي Python متوافق، وإذا ما في بينزّله (ويندوز: python.org للمستخدم الحالي؛ ماك: النسخة المستقلة، وإلا Homebrew)
    async function sbPyGet(msg, minors) {
        msg = msg || function() {};
        var hit = sbPyFind(minors);
        if (hit) return hit;
        var err = null;
        if ("win32" === process.platform) {
            try { await wPyInstall(msg) } catch (x) { err = x }
        } else if ("darwin" === process.platform) {
            try { msg("جارٍ تنزيل Python 3.12 (مرة واحدة، ~20 ميغا، دون كلمة سر)…"), await sbPyStandalone(msg) } catch (x) {
                err = x;
                var brew = Q(["/opt/homebrew/bin/brew", "/usr/local/bin/brew"]);
                if (brew) { msg("تعذّر التنزيل المباشر (" + _sbFlat(x.message || x) + ")، جارٍ المحاولة عبر Homebrew…"); try { await Z(brew, ["install", "python@3.12"], msg), err = null } catch (y) { err = y } }
            }
        } else throw new Error("التنزيل التلقائي على ماك وويندوز بس");
        _sbPyHit = {};
        if (hit = sbPyFind(minors)) return hit;
        throw new Error("تعذّر تجهيز Python " + (minors && minors.length <= 2 ? "3.11 أو 3.12" : "3.10–3.13") + (err ? ": " + _sbFlat(err.message || err).slice(0, 160) : "") + ". نزّل Python 3.12 من python.org" + ("win32" === process.platform ? " (فعّل «Add python.exe to PATH»)" : "") + " ثم اضغط «إعادة الفحص».")
    }
    // بيئة venv: إذا موجودة بس Python تبعها انحذف أو خربان (انحدّث Homebrew، انقطع التثبيت) منعيد إنشاءها
    function sbVenvOk(vpy) { try { return a.execFileSync(vpy, ["-c", "import sys"], { stdio: "ignore", timeout: 3e4, windowsHide: !0 }), !0 } catch (x) { return !1 } }
    async function sbVenv(py, dir, vpy, msg) {
        if (e.existsSync(vpy) && sbVenvOk(vpy)) return !1;
        await Z(py.cmd, py.pre.concat(["-m", "venv", "--clear", dir]), msg);
        if (!e.existsSync(vpy)) throw new Error("أُنشئت البيئة لكن Python لم يظهر فيها");
        return !0
    }
    window.__sbPyGet = sbPyGet;
    "win32" === process.platform && i("setup-cmd") && (i("setup-cmd").textContent = "winget install -e --id Python.Python.3.11\nwinget install -e --id Gyan.FFmpeg\npy -3 -m venv %USERPROFILE%\\collectpro-env\n%USERPROFILE%\\collectpro-env\\Scripts\\pip install -U stable-ts", i("setup") && i("setup").querySelector("p.muted") && (i("setup").querySelector("p.muted").textContent = "أو يدوياً: افتح PowerShell والصق الأوامر التالية مرة واحدة:"));
    // تثبيت محرك المطابقة (stable-ts) — نفس الخطوات على ماك وويندوز، وبيرمي الخطأ (نافذة الأدوات بتعرضه)
    async function ttCore(say, force) {
        var W = "win32" === process.platform;
        if (!W && "darwin" !== process.platform) throw new Error("التثبيت التلقائي متاح على ماك وويندوز فقط. استعمل الأوامر الظاهرة في المربع الأصفر.");
        f("الخطوة ١/٤: Python…");
        var py = await sbPyGet(say);
        f("الخطوة ١/٤: Python " + py.ver + " جاهز.", "ok");
        // ffmpeg: أي نسخة بتكفي — نسخة الأداة نفسها (بدون Homebrew/winget) أو نسخة النظام
        if (ffFind()) f("الخطوة ٢/٤: ffmpeg موجود.", "ok");
        else {
            f("الخطوة ٢/٤: تنزيل ffmpeg…"), say("تنزيل ffmpeg…");
            try { await ffInstall(say) } catch (x) { f("تعذّر تنزيل ffmpeg تلقائياً (" + _sbFlat(x.message || x) + ")؛ المطابقة بتحتاجه — نزّله من «🧰 الأدوات والنماذج».", "w") }
        }
        var c = r.join(n.homedir(), "collectpro-env"), vpy = r.join(c, W ? "Scripts" : "bin", W ? "python.exe" : "python");
        say("إنشاء البيئة…");
        (await sbVenv(py, c, vpy, say)) ? f("الخطوة ٣/٤: انعملت البيئة.", "ok") : f("الخطوة ٣/٤: البيئة موجودة.", "ok");
        f("الخطوة ٤/٤: تثبيت أداة المطابقة (قد تأخذ ٣–١٠ دقائق، لا تغلق اللوحة)… (المحرك ~" + (W ? "2.6" : "1.3") + " غيغا)"), say("تثبيت المطابقة…");
        var pip = function(pkg) { return Z(vpy, ["-m", "pip", "install", "-U", "--prefer-binary"].concat(force ? ["--force-reinstall"] : [], [pkg]), say) };
        if (!W && "arm64" === n.arch()) try { await pip("stable-ts[mlx]") } catch (x) { f("تعذّر نسخة MLX، أجرّب النسخة العادية…", "w"), await pip("stable-ts") }
        else await pip("stable-ts");
        if (!K()) throw new Error("انتهى التثبيت لكن الأداة لم تظهر. أرسل لي هذا السطر.");
        window.__sbEngRan = !1, et(), f("تم تثبيت المحرك. يمكنك الآن الضغط على «طابق النص مع الصوت». أول مطابقة تنزّل نموذج اللغة وقد تتأخر قليلاً.", "ok")
    }
    async function tt() {
        var st = i("align-state"), bar = i("bar"), say = function(t) { st && (st.textContent = t) };
        bar && (bar.hidden = !1, bar.classList.add("busy"));
        try { await ttCore(say) } catch (x) { f("فشل التثبيت: " + _sbFlat(x.message || x), "e") } finally { say(""), bar && (bar.hidden = !0, bar.classList.remove("busy")) }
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

    // ===== ربط الترجمة بكلام ضيف بلغة تانية — محلي (بدل Gemini) =====
    // نموذج متعدد اللغات صغير (~480 ميغا) بيشتغل ببايثون MMS نفسه، بثواني، بدون نت ولا مفتاح (js/xalign.py)
    function xlPaths() { return { py: mmsPaths().python, dir: r.join(n.homedir(), ".subtitlebuilder", "models", "xling-minilm"), script: r.join(extRoot, "js", "xalign.py") } }
    var _xlOk = null, _xlInst = null;
    // فحص المحرك بيوقّف اللوحة لحد دقيقة — إذا فشل منتذكّر الفشل لباقي الجلسة (بينمسح بعد التثبيت) بدل ما يتجمّد كل مرة
    var _xlBad = !1, _qwBad = !1;
    function xlReady() {
        if (_xlOk) return !0;
        if (_xlBad) return !1;
        var P = xlPaths();
        if (!e.existsSync(P.py) || !e.existsSync(r.join(P.dir, "model.safetensors")) || !e.existsSync(P.script)) return !1;
        try { return a.execFileSync(P.py, ["-c", "import transformers, torch"], { stdio: "ignore", timeout: 6e4 }), _xlOk = !0 } catch (x) { return _xlBad = !0, !1 }
    }
    function xlInstall() {
        if (_xlInst) return _xlInst;
        var P = xlPaths();
        if (!e.existsSync(P.py)) return Promise.reject(new Error("بده نموذج MMS يكون مثبّت (فيه بايثون والـ torch)"));
        _xlInst = (async function() {
            f("بنزّل نموذج الربط المحلي بين اللغات بالخلفية (مرة وحدة، ~480 ميغا)…", "w");
            var xlL = function(m) { fLive("dl-xl", m, "w") };
            await Z(P.py, ["-m", "pip", "install", "transformers", "tokenizers", "safetensors", "huggingface_hub"], xlL);
            e.mkdirSync(P.dir, { recursive: !0 });
            var xlW = sbWatch(P.dir, 470 * 1048576, "⬇️ نموذج الربط بين اللغات", xlL);
            try { await Z(P.py, ["-c", "import sys\nfrom huggingface_hub import snapshot_download\nsnapshot_download('sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2', local_dir=sys.argv[1], allow_patterns=['config.json','model.safetensors','tokenizer*','special_tokens_map.json','sentencepiece*','unigram.json'])", P.dir]) } finally { xlW() }
            _xlOk = null;
            if (_xlBad = !1, !xlReady()) throw new Error("خلص التنزيل بس النموذج مش جاهز");
            f("✓ نموذج الربط المحلي جاهز — من الاقتباس الجاي بيربط الترجمة بكلام الضيف بدون Gemini.", "ok")
        })().catch(function(x) { _xlInst = null; f("ما زبط تنزيل نموذج الربط المحلي: " + _sbFlat(x.message || x), "w"); throw x });
        return _xlInst
    }
    async function runXAlign(srcWords, lines) {
        var P = xlPaths(), st = Date.now(), fin = r.join(n.tmpdir(), "sb_xl_in_" + st + ".json"), fout = r.join(n.tmpdir(), "sb_xl_out_" + st + ".json");
        // 🧠 الكلمات اللي تعلّمناها من تصليحات التوقيت
        var lex = Object.keys(sbLearn.pairs || {}).map(function(k) { var q = k.split("\t"); return [q[0], q[1], sbLearn.pairs[k]] });
        e.writeFileSync(fin, JSON.stringify({ src: srcWords, lines: lines, lex: lex }), "utf8");
        try {
            await Z(P.py, [P.script, P.dir, fin, fout, "10", "0.3"]);
            return JSON.parse(e.readFileSync(fout, "utf8"))
        } finally { try { e.unlinkSync(fin) } catch (x) {} try { e.unlinkSync(fout) } catch (x) {} }
    }

    // ===== 🎧 الأذن التانية للاقتباس: Qwen3-ASR (رأي تاني جنب Whisper، مش بديل) =====
    // بيئة بايثون لحالها (~/.subtitlebuilder/qwen-env) عشان ما تخرّب بيئة MMS/الربط. النماذج: ASR 1.7B + مودل التوقيت 0.6B.
    // مجموع حجم ملفات الأوزان الفعلية (safetensors/npz/bin/pt) بمجلد النموذج. ملفات config بتنزل أول ما يبلّش التنزيل
    // والأوزان (الجزء الكبير) بتوصل بعد دقايق، فوجود المجلد أو config.json ما بيعني إنه النموذج كامل.
    function sbWeightBytes(dir) {
        var tot = 0;
        (function walk(d, depth) {
            var L; try { L = e.readdirSync(d) } catch (x) { return }
            L.forEach(function(nm) {
                if (".cache" === nm) return;
                var fp = r.join(d, nm), st; try { st = e.statSync(fp) } catch (x) { return }
                if (st.isDirectory()) depth < 3 && walk(fp, depth + 1);
                else if (/\.(safetensors|npz|bin|pt)$/i.test(nm) && !/incomplete$/i.test(nm)) tot += st.size
            })
        })(dir, 0);
        return tot
    }
    function qwPaths() {
        var b = r.join(n.homedir(), ".subtitlebuilder"), v = r.join(b, "qwen-env");
        return { venv: v, py: r.join(v, "win32" === process.platform ? "Scripts" : "bin", "win32" === process.platform ? "python.exe" : "python"), asr: r.join(b, "models", "win32" === process.platform ? "qwen3-asr-0.6b" : "qwen3-asr-1.7b"), al: r.join(b, "models", "qwen3-aligner-0.6b"), script: r.join(extRoot, "js", "qwen_ear.py") }
    }
    var _qwOk = null;
    function qwReady() {
        if (_qwOk) return !0;
        if (_qwBad) return !1;
        var P = qwPaths();
        if (!e.existsSync(P.py) || !e.existsSync(P.script) || !e.existsSync(r.join(P.asr, "config.json"))) return !1;
        if (sbWeightBytes(P.asr) < ("win32" === process.platform ? 1.2e9 : 3.5e9) || sbWeightBytes(P.al) < 1.2e9) return !1;
        try { return a.execFileSync(P.py, ["-c", "import qwen_asr"], { stdio: "ignore", timeout: 9e4 }), _qwOk = !0 } catch (x) { return _qwBad = !0, !1 }
    }
    function qwWanted() { return qwReady() && "0" !== p("sb.qwEar", "1") }
    async function qwInstall(msg) {
        var P = qwPaths(), W = "win32" === process.platform;
        // Qwen بيحتاج بايثون 3.11/3.12 (الأحدث ما إله مكتبات جاهزة) — إذا مش موجود منزّله (بلا Homebrew ولا winget)
        if (!e.existsSync(P.py) || !sbVenvOk(P.py)) {
            msg("جارٍ إنشاء بيئة Python للأذن الثانية…");
            await sbVenv(await sbPyGet(msg, [12, 11]), P.venv, P.py, msg)
        }
        msg("جارٍ تثبيت Qwen3-ASR (المكتبات ~1.6 غيغا، وقد يستغرق بضع دقائق)…");
        await Z(P.py, ["-m", "pip", "install", "-U", "--prefer-binary", "--timeout", "60", "--retries", "8", "qwen-asr", "huggingface_hub"], msg);
        msg(W ? "جارٍ تنزيل نموذج السمع (~1.8 غيغا) ونموذج التوقيت (~1.8 غيغا)…" : "جارٍ تنزيل نموذج السمع (~4.5 غيغا) ونموذج التوقيت (~1.8 غيغا)…");
        var qwW = sbWatch([P.asr, P.al], (W ? 1900 + 1760 : 4490 + 1760) * 1048576, "⬇️ نماذج Qwen (السمع + التوقيت)", msg);
        try { await Z(P.py, ["-c", "import sys\nfrom huggingface_hub import snapshot_download\nsnapshot_download(sys.argv[3], local_dir=sys.argv[1])\nsnapshot_download('Qwen/Qwen3-ForcedAligner-0.6B', local_dir=sys.argv[2])", P.asr, P.al, W ? "Qwen/Qwen3-ASR-0.6B" : "Qwen/Qwen3-ASR-1.7B"], msg) } finally { qwW() }
        _qwOk = null;
        if (_qwBad = !1, !qwReady()) throw new Error("اكتمل التنزيل لكن Qwen غير جاهز")
    }
    async function runQwenEar(wav, secs) {
        var P = qwPaths(), out = r.join(n.tmpdir(), "sb_qw_" + Date.now() + ".json"),
            lim = 1e3 * Math.max(120, ("win32" === process.platform ? 6 : 3) * (secs || 60));
        try {
            await new Promise(function(ok, bad) {
                var ch = a.spawn(P.py, [P.script, P.asr, e.existsSync(r.join(P.al, "config.json")) ? P.al : "-", wav, out], { windowsHide: !0, env: Object.assign({}, process.env, { PYTHONIOENCODING: "utf-8" }) }), errT = "",
                    tm = setTimeout(function() { try { ch.kill() } catch (x) {} bad(new Error("طوّل أكتر من " + Math.round(lim / 1e3) + " ث — وقّفته")) }, lim);
                ch.stderr.on("data", function(d) { errT = (errT + d).slice(-600) }), ch.on("error", function(x) { clearTimeout(tm), bad(x) });
                ch.on("close", function(c0) { clearTimeout(tm), 0 === c0 ? ok() : bad(new Error(errT.split("\n").filter(Boolean).slice(-2).join(" ") || "خطأ " + c0)) })
            });
            return JSON.parse(e.readFileSync(out, "utf8"))
        } finally { try { e.unlinkSync(out) } catch (x) {} }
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
    async function installMMS() {
        if ("darwin" !== process.platform) return void f("تثبيت نموذج المحاذاة التلقائي متاح على ماك حالياً فقط. راسلني وبعطيك أوامر التثبيت اليدوية لويندوز.", "w");
        var btn = i("mms-install"),
            bar = i("mms-bar"),
            fill = i("mms-bar-fill");
        btn && (btn.disabled = !0), bar && (bar.hidden = !1, bar.classList.add("busy")), fill && (fill.style.width = "");
        try {
            var paths = mmsPaths(), py = null, say = function(m) { mmsProgress("تجهيز Python", m) };
            if (e.existsSync(paths.venv) && !_sbPyOk(paths.python)) {
                mmsProgress("البيئة القديمة خربانة أو Python تبعها قديم — إعادة إنشائها");
                try { e.rmSync(paths.venv, { recursive: !0, force: !0 }) } catch (rme) {}
            }
            if (!e.existsSync(paths.python)) mmsProgress("تجهيز Python (مرة واحدة)"), py = await sbPyGet(say), mmsProgress("إنشاء بيئة Python خاصة بنموذج المحاذاة (مرة واحدة)"), await Z(py.cmd, py.pre.concat(["-m", "venv", "--clear", paths.venv]), function(m) { mmsProgress("إنشاء بيئة Python", m) });
            if (!e.existsSync(paths.python)) throw new Error("تم إنشاء البيئة لكن Python لم يظهر بالمسار المتوقع داخلها. أعد الضغط على الزر.");
            mmsProgress("تحضير pip");
            await Z(paths.python, ["-m", "pip", "install", "--upgrade", "pip"], function(m) {
                mmsProgress("تحضير pip", m)
            });
            mmsProgress("تثبيت PyTorch و torchaudio (قد يأخذ عدة دقائق، ~1 غيغا، لا تغلق اللوحة)");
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
            var mmW = sbWatch(r.join(n.homedir(), ".cache", "torch", "hub", "checkpoints"), 1205 * 1048576, "نموذج المحاذاة", function(m) { mmsProgress("تنزيل", m) });
            try {
                await Z(paths.python, ["-c", "from torchaudio.pipelines import MMS_FA as b\nb.get_model(with_star=False)\n"], function(m) {})
            } finally { mmW() }
            if (!mmsReady()) throw new Error("انتهى التثبيت لكن Python الخاص بنموذج المحاذاة لم يظهر بالمسار المتوقع. أرسل لي آخر سطر من السجل.");
            mmsState(), f("تم تثبيت نموذج المحاذاة (MMS) بنجاح.", "ok")
        } catch (t) {
            f("فشل تثبيت نموذج المحاذاة: " + t.message, "e");
            throw t
        } finally {
            btn && (btn.disabled = !1), bar && (bar.hidden = !0)
        }
    }
    i("mms-install") && (i("mms-install").onclick = function() { installMMS().catch(function() {}) });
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

    function nt(t, e, n, r, i, o, s, c, l, lg) {
        return new Promise(function(u, f) {
            // ffmpeg تبع الأداة لازم يكون بالـ PATH: Whisper بيقرا الصوت فيه — بدونه أول مطابقة وتنزيل النموذج بيفشلوا على جهاز جديد
            var d = Object.assign({}, process.env, {
                    PATH: sbToolPath(),
                    PYTHONIOENCODING: "utf-8",
                    LC_ALL: "en_US.UTF-8"
                }),
                // lg: لغة الكلام ("auto" = المحرك بيكتشفها لحاله — للاقتباس، الضيف بيحكي إنجليزي/فرنسي/…)
                lgA = "auto" === lg ? [] : ["--language", lg || "ar"],
                h = n ? [e, "--align", n].concat(lgA, ["--model", i, "-o", r]) : [e].concat(lgA, ["--model", i, "-o", r]);
            s && h.push("--mlx_whisper"), c && (h = h.concat(c));
            var whW = null;
            try {
                var MB = { tiny: 75, base: 145, small: 484, medium: 1500, "large-v1": 3090, "large-v2": 3090, "large-v3": 3090, large: 3090, "large-v3-turbo": 1620, turbo: 1620 }[i] || 0,
                    home = require("os").homedir(), pa = require("path"), fs0 = require("fs"),
                    wd = s ? pa.join(home, ".cache", "huggingface", "hub", "models--mlx-community--whisper-" + ("turbo" === i ? "large-v3-turbo" : i) + "-mlx") : pa.join(home, ".cache", "whisper"),
                    have = s ? (function() { try { var sn = pa.join(wd, "snapshots"); return fs0.readdirSync(sn).some(function(v) { return fs0.readdirSync(pa.join(sn, v)).some(function(x) { return /\.(npz|safetensors)$/.test(x) }) }) } catch (x) { return !1 } })() : fs0.existsSync(pa.join(wd, ("turbo" === i ? "large-v3-turbo" : i) + ".pt"));
                MB && !have && (whW = sbWatch(s ? pa.join(home, ".cache", "huggingface", "hub") : wd, MB * 1048576, "⬇️ نموذج Whisper " + i + " (مرة وحدة)", function(m) { fLive("dl-wh", m, "w") }))
            } catch (x) {}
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
                if (whW && (whW(), 0 === t && fLive("dl-wh", "✓ نزل نموذج Whisper " + i, "ok")), w && clearTimeout(w), g) return f(new Error("انتهت المهلة (" + Math.round(l / 6e4) + " دقائق) بدون نتيجة."));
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
                                _tmpMark = (c._alignTmp = w),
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
                                    var n = Math.max(.35, .11 * k[e].t.length + .2); // k[e] = {s,e,t}: الطول طول الكلمة نفسها
                                    t.e - t.s > n && (t.s = t.e - n)
                                }), i("o-onset") && i("o-onset").checked) try {
                                var O = ffFind() || "ffmpeg",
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
                            // ملفات المطابقة المؤقتة بتنمسح حتى لو فشلت المطابقة
                            if (c._alignTmp) { [".txt", ".json"].forEach(function(ext) { try { require("fs").unlinkSync(c._alignTmp + ext) } catch (x0) {} }), c._alignTmp = null }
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
                        var i, o, s = a.map(function(x) { return x.t }).join(" ").length, // a = [{t,lb}]: منحسب طول النص نفسه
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
                            fromScript: !0,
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
        }), stitch(l, t), mgFit(l, t), l
    }

    // كل جرافيك (سبتايتل أو موقرت) ملاصق للي بعده: فراغ أقل من ثانية ونص بينسدّ
    function stitch(l, fps) {
        for (var k = 0; k + 1 < l.length; k++) {
            var e = l[k], nx = l[k + 1], gp = nx.start - e.end;
            gp > 0 && gp < 1.5 && (e.end = nx.start, "cap" === e.kind && (e.b.endAbs = e.end))
        }
    }

    // ===== لايرات «نفّذ»: كل نوع على تراك لحاله =====
    // سبتايتل التعليق · سبتايتل الضيوف · هايلايت (3 مستويات فوق بعض) · ستراب/لاين · أسماء الضيوف (فوق الستراب) · المصادر
    // سجلّ اللي نزّلته «نفّذ» (عشان الضغطة الجاية تشيله وتبني من جديد)
    function recBuilt(res) {
        if (!c.useLayout || !res || !res.ok) return;
        var B = c.built || (c.built = { seq: res.seq, items: [] });
        (res.results || []).forEach(function(x) { x.trk && null != x.at && B.items.push({ t: x.trk, s: Math.round(1e3 * x.at) / 1e3, n: x.nm }) });
        h("sb.lastbuild", JSON.stringify(B))
    }

    // الفيديوغراف: إذا السيكونس المفتوح هو القالب «فيديوغراف» منبنيش فيه — منعمل نسخة باسم المادة، منفضّيها من
    // الشغل القديم، ومنبني فيها (متل الخام والاقتباس والقصة). بيرجّع true = انعملت نسخة، false = فشل (وقف)، null = مش القالب.
    function vgTitle() {
        var raw = String(i("text") && i("text").value || "").split(/\r?\n/).map(function(x) { return x.trim() }), out = [];
        for (var q = 0; q < raw.length; q++)
            if (/^(عنوان(\s*(ال)?ثا?مبنيل)?(\s*مقترح)?|العنوان(\s*الرئيسي)?)\s*[:：]?$/.test(raw[q])) {
                for (q++; q < raw.length && raw[q] && out.length < 3; q++) out.push(raw[q]);
                break
            }
        var t = out.join(" ").replace(/\.{2,}|…/g, " ").replace(/[؟?!]+$/, "").replace(/\s+/g, " ").trim();
        return t || String(c.text || "").replace(/\s+/g, " ").trim().split(" ").slice(0, 6).join(" ")
    }
    async function vgCopyIfTemplate() {
        var inf = await m("sb_info");
        if (!inf || !inf.ok || !inf.id || !/^\s*فيديو\s*غراف\s*$/.test(String(inf.name || ""))) return null;
        var ttl = vgTitle() || "فيديوغراف جديد";
        f("السيكونس المفتوح هو القالب «" + inf.name + "» — رح أعمل نسخة منه وأبني فيها، والقالب ما بيتغيّر…");
        var cl = await m("sb_cloneSequence", inf.id, ttl, null, inf.name);
        if (!cl || !cl.ok) return f("ما قدرت أنسخ السيكونس: " + (cl && cl.error || "") + " — وقفت عشان ما أبني جوّا القالب.", "e"), !1;
        if (!cl.active) return f("عملت النسخة «" + cl.name + "» بس ما انفتحت — افتحها واكبس «نفّذ» مرة تانية.", "e"), !1;
        f("📄 السيكونس الجديد: " + cl.name, "ok");
        try {
            var cb = await m("sb_cleanBuilt", cl.id);
            cb && cb.ok && cb.removed && f("نضّفت النسخة من شغل قديم كان بالقالب (" + cb.removed + " كليب) — القالب الأصلي ما تغيّر.", "ok")
        } catch (x) {}
        // البناء الماضي كان بسيكونس تاني: ما منشيل منه إشي، ومنحسب كل إشي من جديد للنسخة (الصوت بينزل فيها)
        return h("sb.lastbuild", ""), c.layout = null, c.built = null, c.times = null, c.exAudio = null, !0
    }

    async function clearBuilt() {
        var B = null;
        try { B = JSON.parse(p("sb.lastbuild", "") || "null") } catch (x) {}
        if (!B || !B.items || !B.items.length) return;
        var r = await m("sb_removeBuilt", B.seq, B.items);
        r && r.ok && !r.other && (h("sb.lastbuild", ""), r.removed && f("شلت " + r.removed + " كليب من المرة الماضية — رح أبني من جديد.", "ok"))
    }

    var LAY = ["SUB", "INT", "H0", "H1", "H2", "STRAP", "NAME", "SRC"];
    async function lay() {
        if (!c.useLayout) return null;
        if (c.layout) return c.layout;
        var T = c.times || [];
        if (!T.length) return null;
        var r = await m("sb_layout", LAY.length, Math.max(0, T[0].s - 1), T[T.length - 1].e + 8);
        if (!r || !r.ok || !r.tracks || r.tracks.length < LAY.length) return f("ما قدرت أجهّز لايرات منفصلة" + (r && r.error ? ": " + r.error : "") + " — رح أنزّل بالطريقة القديمة.", "w"), c.useLayout = !1, null;
        var o = {};
        LAY.forEach(function(k, j) { o[k] = r.tracks[j] });
        f("اللايرات: سبتايتل V" + o.SUB + " · ضيوف V" + o.INT + " · هايلايت V" + o.H0 + "–V" + o.H2 + " · ستراب V" + o.STRAP + " · أسماء V" + o.NAME + " · مصادر V" + o.SRC, "ok");
        return c.layout = o
    }

    // هايلايتات «فوق بعض» (نفس grp): كل جزء بيطلع مع كلمته، وكلهم بيخلصوا سوا، كل جزء على تراك فوق اللي قبله (lv)،
    // ومنزاحين عمودياً حول النص متل شغل المونتير (بين السطر والتاني ~7% من ارتفاع الكادر على سكيل 80).
    function mgFit(l, fps) {
        var mgs = l.filter(function(e) { return "mg" === e.kind }), gs = {};
        mgs.forEach(function(e) { e.lv = 0, e.gn = 1 });
        mgs.forEach(function(e) { null != e.c.mark.grp && (gs[e.c.mark.grp] = gs[e.c.mark.grp] || []).push(e) });
        Object.keys(gs).forEach(function(g) {
            var G = gs[g];
            if (G.length < 2) return;
            var end = Math.max.apply(null, G.map(function(e) { return e.end }));
            if (G.some(function(e) { return e.start + .5 > end })) return;
            G.forEach(function(e, k) { e.end = Math.round(end * fps) / fps, e.lv = k, e.gn = G.length })
        })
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
        return e.writeFileSync(s, "\ufeff" + sbQuotes(SubSplit.toSrt(o.cues, i)), "utf8"), s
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
            var LY = await lay();
            LY && o.forEach(function(x) { x.trk = "Sub-Int" === x.name ? LY.INT : LY.SUB });
            // السبتايتل ملاصق للي بعده: فراغ أقل من ثانية ونص بينسدّ
            for (var gq = 0; gq + 1 < o.length; gq++) {
                var gp = o[gq + 1].start - o[gq].end;
                gp > 0 && gp < 1.5 && (o[gq].end = o[gq + 1].start)
            }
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
            c.layout && (c.capTrack = c.layout.SUB);
            f("نزل السبتايتل على " + (c.layout ? "V" + c.layout.SUB + " (والضيوف V" + c.layout.INT + ")" : "V" + m.track) + ": " + (o.length - h.length) + " من " + o.length + ".", h.length ? "w" : "ok"), h.slice(0, 5).forEach(function(t) {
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
                    // أسطر المونتير زي ما هي، والكشيدة بآخر كلمة بكل سطر حسب شكلها (ما بتساويها ببعض)
                    return {
                        lines: o.kashida ? SubShape.kashidaLines(L, o.shape, e.maxChars) : L,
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
            try { s.lines = sbMgRebreak(s.lines, e) } catch (x) {}
            c < n.length && f('تنبيه: الموقرت "' + e.name + '" فقد ' + (n.length - c) + " كلمة من: " + n.join(" "), "e"), s.over && f('"' + n.slice(0, 3).join(" ") + '…" أطول مما يتسع له الموقرت؛ زد عدد الحروف للقالب أو قصّر الجملة.', "w");
            var l = A(e, s.lines.length, a),
                u = {
                    path: e.file,
                    label: _(e),
                    mname: e.name,
                    name: e.name,
                    start: t.start,
                    end: t.end,
                    lv: t.lv || 0,
                    hl: a,
                    dy: t.gn > 1 ? (t.lv - (t.gn - 1) / 2) * .07 * (a && i("o-hlscale") && d("o-hlscale", 50) > 0 ? d("o-hlscale", 50) / 80 : 1) : 0,
                    lines: s.lines,
                    menus: l,
                    menuNames: e.menus.map(function(t) {
                        return t.label
                    }),
                    textNames: e.texts.map(function(t) {
                        return t.label
                    })
                };
            try {
                var lt = sbMgTiming(e.name), lm = sbMgMotion(e.name);
                lt && (u.start = Math.max(0, u.start + lt.ds), null != u.end && (u.end = Math.max(u.start + .3, u.end + lt.de))), lm && (u.mot = lm)
            } catch (x) {}
            a && i("o-hlscale") && d("o-hlscale", 50) > 0 && (u.scaleAbs = d("o-hlscale", 50)), r.push(u)
        });
        var s = {
            track: 0
        }, LY = await lay();
        LY && r.forEach(function(x) { x.trk = x.hl ? [LY.H0, LY.H1, LY.H2][Math.min(2, x.lv || 0)] : LY.STRAP });
        if (r.length || pt) {
            if (pt || f("جاري تنزيل " + r.length + " موقرت…"), !(s = await vt(r, parseInt(i("o-track").value, 10) || (c.capTrack ? c.capTrack > 1 ? c.capTrack - 1 : 2 : 0), "mg")).ok) return f(s.error, "e"), !1;
            c.mgPlaced = r.map(function(x) { return { start: x.start, end: x.end, hl: !!x.hl, lv: x.lv || 0 } });
            pt || sbMgSnapNow(); // صورة الموقرتات زي ما نزّلناهم — «🧠 تعلّم من تعديلي عالموقرتات» بيقارن معها
            f(c.layout ? "نزلت الموقرتات: هايلايت V" + c.layout.H0 + "–V" + c.layout.H1 + " · ستراب V" + c.layout.STRAP + "." : "نزلت الموقرتات على V" + s.track + (c.capTrack ? " · السبتايتل V" + c.capTrack + " · التعريف والمصدر فوقهما" : "") + ".", "ok"), s.results.forEach(function(t, e) {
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
        recBuilt(i);
        if (i && i.ok && (c.placed[n] = t.map(function(t) {
                return t.start
            })), i && i.ok && !pt) try {
            var byT = {};
            t.forEach(function(x) { null != x.label && (byT[x.trk || i.track] = byT[x.trk || i.track] || []).push({ start: x.start, label: x.label }) });
            if (Object.keys(byT).length > 1) {
                for (var tk in byT) { try { await m("sb_labelClips", Number(tk), byT[tk]) } catch (x) {} }
                throw 0
            }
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
        if (e && e.results && e.results.some(function(x) { return x && x.trk })) {
            var miss = t.filter(function(x, k) { var rr = e.results[k]; return !rr || null == rr.at || Math.abs(rr.at - x.start) > .12 });
            miss.length ? (f("تحقق: " + miss.length + " من " + t.length + " (" + n + ") ما نزلت:", "e"), miss.slice(0, 8).forEach(function(x) {
                f("   " + x.start.toFixed(2) + "ث — " + (x.lines || []).join(" ").slice(0, 50), "e")
            })) : f("تحقق: كل " + t.length + " (" + n + ") نزلت على التايم لاين.", "ok");
            return
        }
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
                }), null != (e = o[d] ? Math.max(0, o[d].s) : null) && (i = l(e), s = l(f)), s - i < 3 && (s = i + 3);
                // المصدر بيمشي مع موقرت النص اللي فوقه (ستراب/لاين/هايلايت) بنفس البداية والنهاية
                var mgo = null, best = 0;
                u.forEach(function(x) {
                    if ("mg" !== x.kind || null == x.start || x.lv) return;
                    var ov = Math.min(x.w1, w1) - Math.max(x.w0, w0) + 1, mm = w(x.c.mark.mg), pr = mm && !C(mm) ? 1e3 : 0;
                    ov > 0 && ov + pr > best && (best = ov + pr, mgo = x)
                });
                if (mgo) {
                    var ge = mgo.end;
                    u.forEach(function(x) { "mg" === x.kind && null != x.c.mark.grp && x.c.mark.grp === mgo.c.mark.grp && (ge = Math.max(ge, x.end)) });
                    i = l(mgo.start), s = l(ge)
                }
                // الأدق: الموقرت زي ما نزل فعلاً على التايم لاين
                var pb = null, pv = 0;
                (c.mgPlaced || []).forEach(function(x) {
                    if (x.lv) return;
                    var ov = Math.min(x.end, s) - Math.max(x.start, i), sc = ov > 0 ? ov + (x.hl ? 0 : 100) : 0;
                    sc > pv && (pv = sc, pb = x)
                });
                pb && (i = l(pb.start), s = l(pb.end));
                // وما بيكمّل فوق مقابلة
                (c.guests || []).forEach(function(gs) { i < gs.start - .04 && s > gs.start + .001 && (s = l(gs.start)) });
                a.push({
                    path: n.file,
                    label: _(n, "source"),
                    mname: n.name,
                    name: n.name + " — " + t.label,
                    start: i,
                    end: s,
                    src: 1,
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
                })), r && c.guests.length && c.guests.forEach(function(t) {
                    // الاسم والصفة مكتوبين تحت المقابلة بالسكربت = مؤكدين، فبينزلوا حتى لو خيار «في ضيف» مطفي (مخفي بالمبسّطة)
                    var hgEl = document.getElementById("o-hasguest");
                    if (!t.fromScript && hgEl && !hgEl.checked) return;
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
                var LY = await lay();
                LY && a.forEach(function(x) { x.trk = x.src ? LY.SRC : LY.NAME });
                for (var x = 1; x < a.length; x++)
                    for (var y = x - 1; y >= 0; y--)
                        if ((a[y].trk || 0) === (a[x].trk || 0)) { a[x].start < a[y].end && (a[y].end = Math.max(a[x].start, a[y].start + 1 / s)); break }
                f("جاري تنزيل " + a.length + " من المصادر وأسماء الضيوف…");
                var k = await m("sb_placeAll", a, parseInt(i("o-xtrack").value, 10) || (e ? e + 1 : parseInt(i("o-track").value, 10) || 0));
                recBuilt(k);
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
        // انحدّثت الإضافة على الجهاز وهي مفتوحة: ما منعيد التحميل لحالنا (كان يضيّع الشغل المفتوح) —
        // منطلّع زر صغير فوق، والمستخدم بيكبسه لما يخلص
        loadedV && (global.__sbVerWatch = setInterval(function() {
            var nv = readV();
            if (!nv || nv === loadedV || document.getElementById("sb-newver")) return;
            f("انحدّثت الإضافة على الجهاز (" + loadedV + " ← " + nv + ") — لما تخلص اللي بإيدك اكبس «🔄 نسخة جديدة» فوق، أو سكّر اللوحة وافتحها.", "ok");
            var nb = document.createElement("button");
            nb.id = "sb-newver", nb.type = "button", nb.className = "pill";
            nb.style.cssText = "position:fixed;top:6px;left:6px;z-index:9998;background:#2e7d32;color:#fff;border:0;padding:5px 12px;font-size:12px";
            nb.textContent = "🔄 نسخة جديدة (" + nv + ") — اكبس لما تخلص";
            nb.onclick = function() { c.busy ? f("استنى يخلص الشغل الحالي وبعدين اكبس.", "w") : location.reload() };
            document.body.appendChild(nb)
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

    // ===== الفيديوغراف: واجهة مبسّطة (الصوت + السكربت + «نفّذ») وزر للواجهة الكاملة =====
    !function() {
        var v = i("view-vg"), bar = v && v.querySelector(".history-bar"), mg = i("magic");
        if (!v || !bar || !mg || i("vg-mode")) return;
        mg.parentNode.classList.add("vg-simple-go");
        var b = document.createElement("button");
        b.id = "vg-mode", b.type = "button", b.className = "pill";
        bar.appendChild(b);
        var apply = function(on) {
            v.classList.toggle("vg-simple", on), b.textContent = on ? "⚙️ الواجهة الكاملة" : "✨ الواجهة المبسّطة", h("sb.vgsimple", on ? "1" : "0");
            var hd = v.querySelector("#st2 h2");
            hd && (hd.textContent = on ? "السكربت (الصقه كامل بروابطه وتوقيتاته)" : "النص");
            mg.textContent = on ? "✨ نفّذ" : "✨ نفّذ كل شيء تلقائياً";
            if (on) {
                h("sb.capasmg", "1"), h("sb.capcolor", "split");
                var ca = i("o-capasmg"), cc = i("o-capcolor");
                ca && (ca.checked = !0), cc && (cc.value = "split");
                var ad = i("o-autodl");
                ad && ad.checked && (ad.checked = !1, ad.dispatchEvent(new Event("change")))
            }
        };
        b.onclick = function() { apply(!v.classList.contains("vg-simple")) };
        apply("0" !== p("sb.vgsimple", "1"))
    }();


    // ===== الفيديوغراف: طريقة التنزيل — كله سبتايتل / تلقائي / أنا بختار الموقرت لكل سطر =====
    var vgHow = function() { var x = p("sb.vghow", "auto"); return "sub" === x || "pick" === x ? x : "auto" };
    !function() {
        var mg = i("magic");
        if (!mg || i("vg-how")) return;
        var box = document.createElement("div");
        box.id = "vg-how", box.className = "vg-how", box.setAttribute("role", "radiogroup");
        [["sub", "📝 كله سبتايتل", "كل التسجيل الصوتي بينزل سبتايتل، بدون هايلايت ولا موقرتات نصوص (المصادر وتعريف الضيوف بينزلوا عادي)"],
         ["auto", "✨ تلقائي", "الأداة بتختار الموقرتات لحالها"],
         ["pick", "🎯 أنا بختار", "بتختار الموقرت لكل سطر من القائمة"]].forEach(function(x) {
            var b = document.createElement("button");
            b.type = "button", b.className = "vg-how-b", b.dataset.how = x[0], b.textContent = x[1], b.title = x[2];
            b.onclick = function() { h("sb.vghow", x[0]), paint() };
            box.appendChild(b)
        });
        var hint = document.createElement("div");
        hint.className = "vg-how-hint";
        var pk = document.createElement("div");
        pk.id = "vg-pick", pk.className = "vg-pick";
        var go = mg.parentNode;
        go.parentNode.insertBefore(box, go), go.parentNode.insertBefore(hint, go), go.parentNode.insertBefore(pk, go);

        function mgOpts() {
            var L = l.filter(function(t) { return "caption" !== t.kind && t.name }),
                TX = /highlight|text|number|question|quote|underline|word|strap|line|سؤال/i,
                fav = L.filter(function(t) { return t.fav }),
                tx = L.filter(function(t) { return !t.fav && TX.test(t.name) }),
                rest = L.filter(function(t) { return !t.fav && !TX.test(t.name) }),
                esc = function(t) { return String(t).replace(/[&<>"]/g, function(ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch] }) },
                grp = function(lbl, a) { return a.length ? '<optgroup label="' + lbl + '">' + a.map(function(t) { return '<option value="' + esc(t.id) + '">' + esc(t.name) + "</option>" }).join("") + "</optgroup>" : "" };
            return '<option value="">— سبتايتل —</option>' + grp("★ المفضلة", fav) + grp("نصوص وهايلايت", tx) + grp("الباقي", rest)
        }

        // الأسطر مع مكانها بالنص (حرف البداية والنهاية) ورقم الفقرة
        function lines() {
            var t = c.text || "", out = [], para = 0, pos = 0;
            t.split("\n").forEach(function(ln) {
                var a = pos + (ln.length - ln.replace(/^\s+/, "").length), b = pos + ln.replace(/\s+$/, "").length;
                ln.trim() ? out.push({ s: a, e: b, t: ln.trim(), para: para }) : out.length && out[out.length - 1].para === para && para++;
                pos += ln.length + 1
            });
            return out
        }

        function markOf(L) {
            var hit = null, part = !1;
            c.marks.forEach(function(m) {
                var x = w(m.mg);
                x && "caption" !== x.kind && m.end > L.s && m.start < L.e && (hit = hit || m, (m.start > L.s || m.end < L.e) && (part = !0))
            });
            return { m: hit, part: part }
        }

        function setLine(L, all, id) {
            // شيل أي موقرت بيلمس هالسطر (والجزء اللي بره السطر من موقرت ممتد بيضل لحاله)
            var keep = [];
            c.marks.forEach(function(m) {
                if (!(m.end > L.s && m.start < L.e)) return void keep.push(m);
                m.start < L.s && keep.push({ start: m.start, end: Math.max(m.start, L.s - 1), mg: m.mg });
                m.end > L.e && keep.push({ start: L.e + 1, end: m.end, mg: m.mg })
            });
            keep = keep.filter(function(m) { return c.text.slice(m.start, m.end).trim() }).map(function(m) {
                var tx = c.text.slice(m.start, m.end), a = tx.length - tx.replace(/^\s+/, "").length;
                return { start: m.start + a, end: m.start + tx.replace(/\s+$/, "").length, mg: m.mg }
            });
            id && keep.push({ start: L.s, end: L.e, mg: id });
            // أسطر ورا بعض بنفس الفقرة وبنفس الموقرت = موقرت واحد فيه الأسطر كلها
            keep.sort(function(a, b) { return a.start - b.start });
            var paraOf = function(pos) { for (var q = 0; q < all.length; q++) if (pos >= all[q].s && pos <= all[q].e) return all[q].para; return -1 },
                out = [];
            keep.forEach(function(m) {
                var pv = out[out.length - 1];
                pv && pv.mg === m.mg && /^\s*$/.test(c.text.slice(pv.end, m.start)) && c.text.slice(pv.end, m.start).indexOf("\n\n") < 0 && paraOf(pv.start) === paraOf(m.start) && paraOf(m.start) >= 0 ? pv.end = m.end : out.push(m)
            });
            c.marks = out, h("sb.marks", c.marks), R(), G(), it(), ut()
        }

        var busyDraw = !1;
        function draw() {
            if ("pick" !== vgHow()) return void (pk.hidden = !0);
            pk.hidden = !1, busyDraw = !0;
            var all = lines();
            pk.textContent = "";
            var top = document.createElement("div");
            top.className = "vg-pick-top";
            var sug = document.createElement("button");
            sug.type = "button", sug.className = "pill", sug.textContent = "✨ عبّي اقتراح تلقائي";
            sug.title = "بيعبّي الاختيارات من اقتراح الأداة، وبعدها بتغيّر اللي بدك ياه";
            sug.onclick = function() { if (!c.text.trim()) return void f("الصق السكربت أولاً.", "w"); c.marks = [], h("sb.marks", c.marks); try { var k = autoMarks(); f("اقترحت " + k + " موقرت — غيّر اللي بدك ياه من القائمة.", "ok") } catch (err) { f("تعذّر الاقتراح: " + (err && err.message || err), "e") } draw() };
            var clr = document.createElement("button");
            clr.type = "button", clr.className = "pill", clr.textContent = "↺ رجّع الكل سبتايتل";
            clr.onclick = function() { c.marks = c.marks.filter(function(m) { var x = w(m.mg); return !x || "caption" === x.kind }), h("sb.marks", c.marks), R(), G(), it(), ut(), draw() };
            var cnt = document.createElement("span");
            cnt.className = "vg-pick-n";
            cnt.textContent = all.length ? lt().length + " موقرت مختار · " + all.length + " سطر" : "";
            top.appendChild(sug), top.appendChild(clr), top.appendChild(cnt), pk.appendChild(top);
            if (!all.length) {
                var em = document.createElement("div");
                em.className = "vg-pick-empty", em.textContent = "الصق السكربت فوق، وهون بتطلعلك أسطره لتختار موقرت لكل سطر.";
                pk.appendChild(em), busyDraw = !1;
                return
            }
            var opts = mgOpts(), lastPara = -1, list = document.createElement("div");
            list.className = "vg-pick-list";
            all.forEach(function(L, idx) {
                L.para !== lastPara && lastPara >= 0 && list.appendChild(Object.assign(document.createElement("div"), { className: "vg-pick-gap" })), lastPara = L.para;
                var row = document.createElement("div"), mk = markOf(L), x = mk.m && w(mk.m.mg);
                row.className = "vg-pick-row" + (x ? " on" : ""), x && row.style.setProperty("--c", x.color || "#1046e5");
                var tx = document.createElement("div");
                tx.className = "vg-pick-tx", tx.dir = "auto", tx.textContent = L.t;
                var sel = document.createElement("select");
                sel.innerHTML = opts, sel.value = x ? x.id : "";
                mk.part && (sel.title = "الموقرت مختار لجزء من السطر — لو غيّرته بيصير للسطر كامل");
                sel.onchange = function() { setLine(L, all, sel.value), draw() };
                row.appendChild(tx), row.appendChild(sel), list.appendChild(row)
            });
            pk.appendChild(list), busyDraw = !1
        }

        function paint() {
            var how = vgHow();
            Array.prototype.forEach.call(box.children, function(b) { var on = b.dataset.how === how; b.classList.toggle("on", on), b.setAttribute("aria-checked", on ? "true" : "false") });
            hint.textContent = { sub: "كل التسجيل الصوتي بينزل سبتايتل (بدون هايلايت ولا موقرتات نصوص). المصادر وتعريف الضيوف بينزلوا عادي.", auto: "الأداة بتحلل النص وبتختار الموقرتات لحالها.", pick: "اختار الموقرت لكل سطر من القائمة تحت. اللي بتتركه «سبتايتل» بينزل سبتايتل. سطرين ورا بعض بنفس الموقرت بيطلعوا بموقرت واحد." }[how];
            draw()
        }
        // أي تغيير بالنص أو الموقرتات (لصق سكربت، تعديل، تراجع) بيرجّع يرسم القائمة
        var vw = i("view"), tm = null;
        vw && new MutationObserver(function() { busyDraw || "pick" !== vgHow() || (clearTimeout(tm), tm = setTimeout(draw, 150)) }).observe(vw, { childList: !0 });
        paint(), setTimeout(paint, 0)
    }();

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
        try { var st = telState(); st.counts[k] = (st.counts[k] || 0) + 1, telSave(), telSend("use"), sbLockPing() } catch (x) {}
    }
    // عدّاد لوحة SB Admin (خام/ترجمة/اقتباس/ثمب): كان يوصل بس مع فحص الجهاز كل ربع ساعة، فالشغل اللي
    // بيخلص ويتسكّر بريمير قبلها ما كان ينحسب. هلقيت منبعته لسيرفر الأجهزة أول ما تخلص المادة.
    var SB_LOCK_URL = "https://script.google.com/macros/s/AKfycbxm5RqFTRG5bfd2Bl9Lg--NOlheSj1UFZD-fknPVaeLd0iXDotcV1oXUHvRkFtQrVdY/exec";
    function sbLockPing() {
        try {
            var L = window.SBLock;
            if (!L || !L.id || "off" === L.state) return;
            var c0 = telState().counts || {}, u = ["raw", "sub", "quote", "thumb"].map(function(k) { return Math.max(0, parseInt(c0[k], 10) || 0) }).join(",");
            var hs = ""; try { hs = sbHealthCode(sbHealth()) } catch (xh) {}
            // رقم النسخة بكل فحص (قبل كان بس أول تسجيل) — عشان لوحة التحكم تعرض النسخة الحالية عند كل جهاز
            var vv = ""; try { vv = telInfo().version || "" } catch (xv) {}
            var q = "a=check&id=" + encodeURIComponent(L.id) + "&n=" + require("crypto").randomBytes(12).toString("hex") + "&u=" + encodeURIComponent(u) + (hs ? "&h=" + encodeURIComponent(hs) : "") + (vv ? "&v=" + encodeURIComponent(vv) : "");
            // السيرفر بيسجّل الرقم أول ما يوصله الطلب، فما منحتاج نلحق التحويلة ولا نقرا الرد
            require("https").get(SB_LOCK_URL + "?" + q, { timeout: 2e4 }, function(res) { res.resume() }).on("error", function() {}).on("timeout", function() { this.destroy() })
        } catch (x) {}
    }
    // ===== 🩺 فحص الجهاز: الموقرتات اللي الأداة بتجيبها من المكتبة + المحركات + الأدوات =====
    // req=1: الأداة بتجيبه من المكتبة دايماً (بدونه الشغل بيفشل/بينقص). sha = أول 16 حرف من بصمة النسخة المعدّلة
    var SB_HEALTH_MG = [
        ["NR", "AJ - Name Reporter", /^AJ\s*-\s*Name\s*Reporter$/i, 1, "الخام: «الصوت من المصدر الأصلي»", "5b6efa129b823c35"],
        ["SUB", "AJ_Subtitle", /^aj[\s_-]*subtitle\s*$/i, 1, "الاقتباس: الترجمة", "e5daeb7e280d825d"],
        ["HL2", "AJ_Highlight 02", /^aj[\s_-]*highlight\s*0?2\s*$/i, 1, "الاقتباس: نص الهوك", "54810ffb2dcb33ca"],
        ["NAME", "AJ - Name", /^aj[\s_-]*name\s*$/i, 1, "القصة القصيرة: اسم الضيف", "9b4d8cbdeaa5b488"],
        ["INFO", "AJ - Info Date", /^aj[\s_-]*info[\s_-]*date\s*$/i, 0, "المصدر (احتياط)", "c72f23f356945c2b"],
        ["SRC", "AJ - Source", /^aj[\s_-]*source\s*$/i, 0, "المصدر (احتياط)", "6a70c5e209013aec"],
        ["T2", "AJ - Title 2 RAW", /^aj[\s_-]*title\s*2\s*raw\s*$/i, 0, "الخام (احتياط)", "5520daf2291cfc76"],
        ["LOGO", "Logo AJA", /^logo\s*aja\s*$/i, 0, "الشعار (احتياط)", "73cc7d21af00879a"]
    ];
    var _sbHashC = {};
    // هل الشخص بيشتغل بالفيديوغراف؟ (العدّاد «sub» بيزيد بس لما يبني بالفيديوغراف). اللي شغله خام واقتباس وشبكات
    // ما منعرض عليه أدوات الفيديوغراف الاختيارية (نموذج المحاذاة MMS) لا بالقائمة ولا بفحص الجهاز
    function sbUsesVg() { try { return (telState().counts.sub || 0) > 0 } catch (x) { return !0 } }
    function sbHealth() {
        var W = "win32" === process.platform, home = n.homedir(), out = [], ex = function(fp) { try { return !!fp && e.existsSync(fp) } catch (x) { return !1 } };
        SB_HEALTH_MG.forEach(function(z) {
            var it = l.filter(function(t) { return "caption" !== t.kind && z[2].test(String(t.name || "").trim()) })[0], fp = it && (it.src || it.file) || "", st = it ? "ok" : z[3] ? "bad" : "warn";
            if (it && fp && ex(fp)) try {
                var mt = e.statSync(fp).mtimeMs, ck = fp + "|" + mt;
                null == _sbHashC[ck] && (_sbHashC[ck] = require("crypto").createHash("sha256").update(e.readFileSync(fp)).digest("hex").slice(0, 16));
                _sbHashC[ck] !== z[5] && (st = "old")
            } catch (x) {}
            out.push({ g: "mg", k: z[0], name: z[1], use: z[4], req: z[3], st: st })
        });
        var py = function(v) { return r.join(home, v, W ? "Scripts" : "bin", W ? "python.exe" : "python3") };
        [["WH", "محرك المطابقة (Whisper)", !!K(), "بتنزّل الترجمة على الصوت"],
          ["QW", "الأذن التانية (Qwen)", (function() { try { var P = qwPaths(); return ex(P.py) && ex(r.join(P.asr, "config.json")) } catch (x) { return !1 } })(), "تأكيد الكلام بالاقتباس"],
         ["XL", "الربط بين اللغات", (function() { try { var P = xlPaths(); return ex(P.py) && ex(r.join(P.dir, "model.safetensors")) } catch (x) { return !1 } })(), "ربط الترجمة بكلام الضيف بدون Gemini"],
         ["TRK", "محرك التتبّع (OpenCV)", ex(py(".sb_track_venv")), "التتبّع والشبكات"]
        ].concat(sbUsesVg() || ex(mmsPaths().python) ? [["MMS", "نموذج المحاذاة (MMS)", ex(mmsPaths().python), "حدود الكلمات بالزبط"]] : []).forEach(function(z) { out.push({ g: "eng", k: z[0], name: z[1], use: z[3], req: 0, st: z[2] ? "ok" : "warn" }) });
        [["FF", "ffmpeg", !!ffFind(), "التنزيل بأعلى جودة وقراءة الصوت", 1],
         ["YT", "yt-dlp", !!(ytFast() || ex(_t)), "تنزيل الفيديوهات", 1],
         ["TG", "أداة تيليغرام", ex(sbtgBin()) || ex(tgBin()), "تنزيل من تيليغرام", 0]
        ].forEach(function(z) { out.push({ g: "tool", k: z[0], name: z[1], use: z[3], req: z[4], st: z[2] ? "ok" : z[4] ? "bad" : "warn" }) });
        return out
    }
    // للسيرفر: بس الناقص والقديم، مختصر (مثلاً «NR-,SUB~,WH-»)؛ «ok» = كل إشي تمام
    function sbHealthCode(H) {
        var b = H.filter(function(x) { return "ok" !== x.st }).map(function(x) { return x.k + ("old" === x.st ? "~" : x.req ? "!" : "-") });
        return b.length ? b.join(",") : "ok"
    }
    window.__sbHealth = sbHealth;
    function sbHealthModal() {
        var H = sbHealth(), ic = { ok: "✅", bad: "❌", warn: "⚪", old: "⚠️" }, tx = { ok: "موجود", bad: "ناقص — لازم", warn: "مش مركّب", old: "نسخة قديمة" },
            G = { mg: "الموقرتات (بمكتبة البريمير)", eng: "المحركات والنماذج", tool: "الأدوات" };
        var ov = document.createElement("div");
        ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;direction:rtl";
        var bx = document.createElement("div");
        bx.style.cssText = "background:#1e1f24;color:#eee;border:1px solid #444;border-radius:10px;padding:14px;width:90%;max-height:86vh;overflow:auto;font-size:12.5px;line-height:1.7";
        var bad = H.filter(function(x) { return "bad" === x.st || "old" === x.st }).length, h = '<div style="font-size:15px;font-weight:700;margin-bottom:6px">🩺 فحص الجهاز</div>' +
            '<div style="margin-bottom:8px;color:' + (bad ? "#ff8a80" : "#8bd17c") + '">' + (bad ? bad + " إشي لازم يتصلّح" : "كل اللي بتحتاجه الأداة موجود ✓") + "</div>";
        ["mg", "eng", "tool"].forEach(function(g) {
            h += '<div style="font-weight:700;margin:8px 0 2px;color:#bbb">' + G[g] + "</div>";
            H.filter(function(x) { return x.g === g }).forEach(function(x) {
                h += '<div style="display:flex;gap:6px;padding:2px 0;border-bottom:1px solid #2c2d33"><span>' + ic[x.st] + '</span><span style="flex:1"><b>' + x.name.replace(/</g, "&lt;") + '</b> <span style="color:#999">— ' + x.use + '</span></span><span style="color:' + ("ok" === x.st ? "#8bd17c" : "warn" === x.st ? "#aaa" : "#ff8a80") + '">' + tx[x.st] + "</span></div>"
            })
        });
        h += '<div style="color:#999;margin-top:8px">❌/⚠️ بالموقرتات: ركّب الموقرت من فولدر «موقرتات الأداة» (Essential Graphics ← Browse ← Install Motion Graphics Template). ⚪ المحركات بتنزل لحالها أول مرة بتحتاجها.</div>' +
            '<div style="display:flex;gap:6px;justify-content:flex-start;margin-top:10px"><button class="pill primary sbh-ok">تمام</button><button class="pill sbh-re">افحص من جديد</button></div>';
        bx.innerHTML = h, ov.appendChild(bx), document.body.appendChild(ov);
        bx.querySelector(".sbh-ok").onclick = function() { ov.remove() };
        bx.querySelector(".sbh-re").onclick = function() { ov.remove(), q && q(!0).catch(function() {}).then(function() { sbHealthModal(), sbLockPing() }) };
        ov.onclick = function(ev) { ev.target === ov && ov.remove() };
        sbLockPing()
    }
    // الزر جنب «تحقق من تحديث»، والتقرير للسيرفر أول ما تفتح اللوحة (بعد ما تنقرا المكتبة)
    setTimeout(function() {
        try {
            var up = i("upd-check");
            if (up && !i("sb-health")) { var hb = document.createElement("button"); hb.id = "sb-health", hb.className = up.className || "pill", hb.textContent = "🩺 فحص الجهاز", hb.title = "شو ناقص على هالجهاز: موقرتات، محركات، أدوات", hb.onclick = sbHealthModal, up.parentNode.insertBefore(hb, up) }
        } catch (x) {}
    }, 1500);
    setTimeout(function() { sbLockPing() }, 9e4);
    // شكل أسطر الموقرت: «تلقائي» = بيختار أحسن شكل من الأربعة حسب المعنى (هرم، هرم مقلوب، الطويل بالنص)
    setTimeout(function() {
        try {
            var so = i("o-shape");
            if (so && !so.querySelector('option[value="auto"]')) {
                var op = document.createElement("option");
                op.value = "auto", op.textContent = "تلقائي حسب المعنى (هرم/مقلوب/الطويل بالنص)", so.insertBefore(op, so.firstChild);
                so.value = p("sb.shape", "auto"), so.addEventListener("change", function() { h("sb.shape", so.value) })
            }
            var kl = i("o-kashida");
            kl && kl.parentNode && kl.parentNode.lastChild && 3 === kl.parentNode.lastChild.nodeType && (kl.parentNode.lastChild.textContent = " كشيدة قبل آخر حرف بآخر كلمة بكل سطر (لتظبيط الشكل)")
        } catch (x) {}
    }, 800);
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

    // الإحالة دايماً يمين: «… Vertical Left» ← نفس الملف «… Vertical Right» (إذا موجود جنبه)
    function refRight(fp) {
        if (!fp || !/Vertical\s*Left/i.test(r.basename(fp))) return fp;
        var rp = r.join(r.dirname(fp), r.basename(fp).replace(/Vertical(\s*)Left/i, "Vertical$1Right"));
        return e.existsSync(rp) ? rp : fp
    }
    // نسخة «الآن»: بدّل الإحالة على السيكونس المفتوح لنفس الشكل بالأحمر (AJ_NOW_Red_…) بنفس المكان
    async function refSwapRed() {
        var L = await m("sb_refList");
        if (!L || !L.ok) return void f("الإحالة: " + (L && L.error || "تعذّر القراءة"), "w");
        if (!L.inSeq.length) return void f("⚠️ لا تنسى الإحالة — ما في إحالة على هالسيكونس.", "w");
        var cur = L.inSeq[0];
        if (/NOW_Red/i.test(cur.name)) return void f("الإحالة أصلاً حمرا (" + cur.name + ").", "ok");
        var sm = /_(Vertical\s*(Left|Right)|Box_top right|Box)\.\w+$/i.exec(cur.name) || /_(Vertical\s*(Left|Right)|Box_top right|Box)\.\w+$/i.exec(r.basename(cur.path)),
            want = "AJ_NOW_Red_" + (sm ? sm[1].replace(/Left/i, "Right") : "Vertical Right"),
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
        box.innerHTML = '<div style="background:var(--card);color:#eee;border:1px solid #444;border-radius:10px;padding:16px;width:90%;max-width:420px;box-shadow:0 8px 30px rgba(0,0,0,.5)"><h2 style="margin:0 0 10px;font-size:18px;color:#ffb347">⚠️ لا تنسى الإحالة</h2><div style="font-size:12px;opacity:.8;margin-bottom:8px">بتنزل على V11 بالثانية 00:00:07:00 وصوتها −10 dB</div><select id="ref-sel" style="width:100%;margin-bottom:10px"></select><div id="ref-msg" style="font-size:12px;min-height:16px;margin-bottom:10px"></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button id="ref-add" class="pill primary">أضف / استبدل الإحالة</button><button id="ref-pick" class="pill">اختيار من الجهاز</button><button id="ref-del" class="pill" style="background:#c0392b;color:#fff">حذف الإحالة</button><button id="ref-close" class="link">إغلاق</button></div></div>', document.body.appendChild(box);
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
        else if (last && e.existsSync(last)) last = refRight(last), addOpt(last, r.basename(last)), sel.value = last;
        else {
            var wv = opts.filter(function(o) {
                return /White_Vertical Right/i.test(o.path)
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
                pick = last && e.existsSync(last) ? refRight(last) : "";
            if (!pick) {
                var files = refFiles(refDir()),
                    wv = files.filter(function(x) {
                        return /White_Vertical Right/i.test(x.name)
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

    // زر الإحالة جنب زر البناء بكل نوع مادة (خام، فيديوغراف/سبتايتل، اقتباس، قصة قصيرة) — بالنسختين
    function refButton() {
        [["ref-open", i("raw-now") || i("raw-build")], ["ref-open-sub", i("build")], ["ref-open-q", i("q-build")], ["ref-open-st", i("st-build")]].forEach(function(z) {
            var anchor = z[1];
            if (!anchor || document.getElementById(z[0])) return;
            var bt = document.createElement("button");
            bt.id = z[0], bt.type = "button", bt.className = "pill", bt.style.cssText = "background:#ffb347;color:var(--card2)", bt.textContent = "➕ إضافة الإحالة", bt.onclick = refPopup, anchor.parentNode.insertBefore(bt, anchor.nextSibling)
        })
    }
    setTimeout(refButton, 0);

    // ===== ffmpeg: فحص + تنزيل بزر =====
    function ffFind() {
        if ("win32" === process.platform) {
            if (wHas("ffmpeg")) return "ffmpeg";
            // winget بيحطه هون، بس بريمير المفتوح ما بيشوف تحديث الـ PATH لحد ما يرجع يفتح
            var la = process.env.LOCALAPPDATA || r.join(n.homedir(), "AppData", "Local");
            return Q([r.join(la, "Microsoft", "WinGet", "Links", "ffmpeg.exe"), "C:\\ffmpeg\\bin\\ffmpeg.exe", "C:\\Program Files\\ffmpeg\\bin\\ffmpeg.exe", r.join(FF_OWN, "ffmpeg.exe")])
        }
        return Q(["/opt/homebrew/bin/ffmpeg", "/usr/local/bin/ffmpeg", r.join(FF_OWN, "ffmpeg")])
    }
    // ===== ffmpeg تلقائي بدون Homebrew/winget (بدونه التنزيل بينزل لجودة 360/720 بس) =====
    // ماك: نسخة ثابتة من ffmpeg.martin-riedl.de بإصدار محدد وبصمة مثبّتة هون؛ ويندوز: yt-dlp/FFmpeg-Builds على GitHub مع ملف البصمات الرسمي
    var FF_OWN = r.join(n.homedir(), ".subtitlebuilder", "bin", "ff"), _ffAuto = null;
    var FF_MAC = {
        arm64: { dir: "arm64/1795207104_9.1", ffmpeg: "1f66e9a690a7f1c9e60b012379f8869c11818d1797f45b21dbb2f2564ba61ae1", ffprobe: "6ef2df5f575042923a28537ab37adf936f28bf3e7b85de23a1447ed447ec1dbd" },
        x64: { dir: "amd64/1795212433_9.1", ffmpeg: "35b3d82cccc2c1d644d49d15f5e57eb913a08ef68f798042c90eecec62c51f1e", ffprobe: "41ca7b7cba7992e33f1da3f1bf54db8ec103a4d387b1bfac3162062e8b1074ad" }
    };
    function ffAuto(prog) {
        var have = ffFind();
        if (have) return Promise.resolve(have);
        if (_ffAuto) return _ffAuto;
        prog = prog || function() {};
        var sha = function(fp) { return require("crypto").createHash("sha256").update(e.readFileSync(fp)).digest("hex") };
        _ffAuto = (async function() {
            var tmpd = r.join(n.tmpdir(), "sb_ff_" + Date.now()), win = "win32" === process.platform;
            e.mkdirSync(tmpd, { recursive: !0 }), e.mkdirSync(FF_OWN, { recursive: !0 });
            try {
                if ("darwin" === process.platform) {
                    var M = FF_MAC["arm64" === process.arch ? "arm64" : "x64"];
                    for (var tool of ["ffmpeg", "ffprobe"]) {
                        prog("جارٍ تنزيل " + tool + " مرة واحدة (حوالي 30 ميغا) لتنزيل الفيديو بأعلى جودة…");
                        var z = r.join(tmpd, tool + ".zip");
                        await At("https://ffmpeg.martin-riedl.de/download/macos/" + M.dir + "/" + tool + ".zip", z, 0, sbAtP("⬇️ " + tool, prog));
                        if (sha(z) !== M[tool]) throw new Error(tool + " مش مطابق (checksum) — ما رح أشغّله");
                        a.execFileSync("/usr/bin/ditto", ["-x", "-k", z, tmpd]);
                        e.copyFileSync(r.join(tmpd, tool), r.join(FF_OWN, tool)), e.chmodSync(r.join(FF_OWN, tool), 493)
                    }
                } else if (win) {
                    var asset = "arm64" === process.arch ? "ffmpeg-master-latest-winarm64-gpl" : "ffmpeg-master-latest-win64-gpl",
                        base = "https://github.com/yt-dlp/FFmpeg-Builds/releases/latest/download/";
                    await At(base + "checksums.sha256", r.join(tmpd, "sums"));
                    var want = ((new RegExp("^([0-9a-f]{64})\\s+\\*?" + asset + "\\.zip$", "m")).exec(e.readFileSync(r.join(tmpd, "sums"), "utf8")) || [])[1];
                    if (!want) throw new Error("ما لقيت بصمة ffmpeg");
                    prog("جارٍ تنزيل ffmpeg مرة واحدة (حوالي 150 ميغا) لتنزيل الفيديو بأعلى جودة…");
                    var zw = r.join(tmpd, asset + ".zip");
                    await At(base + asset + ".zip", zw, 0, sbAtP("⬇️ ffmpeg", prog));
                    if (sha(zw) !== want) throw new Error("ffmpeg مش مطابق (checksum) — ما رح أشغّله");
                    a.execFileSync("powershell", ["-NoProfile", "-Command", "Expand-Archive -Force -LiteralPath '" + zw.replace(/'/g, "''") + "' -DestinationPath '" + tmpd.replace(/'/g, "''") + "'"], { windowsHide: !0 });
                    ["ffmpeg.exe", "ffprobe.exe"].forEach(function(x) { e.copyFileSync(r.join(tmpd, asset, "bin", x), r.join(FF_OWN, x)) })
                } else throw new Error("نظام مش مدعوم");
                var got = ffFind();
                if (!got) throw new Error("نزل ffmpeg بس ما اشتغل");
                return got
            } finally { try { e.rmSync(tmpd, { recursive: !0, force: !0 }) } catch (x) {} }
        })().catch(function(x) { _ffAuto = null; throw x });
        return _ffAuto
    }
    async function ffInstall(prog) {
        prog = prog || function() {};
        try { return await ffAuto(prog) } catch (x) { prog("تعذّر التنزيل المباشر (" + (x.message || x) + ")، جارٍ تجربة الطريقة البديلة…") }
        if ("win32" === process.platform) {
            if (!wHas("winget")) throw new Error("ما في winget على هالجهاز. نزّل ffmpeg يدوي من gyan.dev/ffmpeg/builds وحط مجلد bin بالـ PATH.");
            prog("جارٍ تنزيل ffmpeg عبر winget (دقيقة أو دقيقتان)…");
            await Z("winget", ["install", "-e", "--id", "Gyan.FFmpeg", "--silent", "--accept-package-agreements", "--accept-source-agreements"], prog)
        } else if ("darwin" === process.platform) {
            var brew = Q(["/opt/homebrew/bin/brew", "/usr/local/bin/brew"]);
            if (!brew) throw new Error('لازم Homebrew أولاً (بيحتاج كلمة سر الجهاز فما بقدر أنزّله من هون). افتح Terminal والصق:\n/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"\nوبعدين ارجع اضغط الزر.');
            prog("جارٍ تنزيل ffmpeg عبر Homebrew (دقيقة أو دقيقتان)…");
            await Z(brew, ["install", "ffmpeg"], prog)
        } else throw new Error("التنزيل التلقائي على ماك وويندوز بس");
        if (!ffFind()) throw new Error("خلص التنزيل بس ما لقيت ffmpeg — سكّر بريمير وافتحه من جديد.");
        return ffFind()
    }
    setTimeout(function() {
        try { ffFind() || f("⚠️ ffmpeg غير مثبّت على هذا الجهاز — ستظهر لقطة الثمبنيل مع العناوين. ثبّته من نافذة الثمبنيل ← «المصدر والقالب وخيارات أخرى» ← «تثبيت ffmpeg».", "w") } catch (t) {}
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
        // السكربت طالب عدد كلمات بكل سطر بالثمبنيل («كلمتان لكل سطر») ← منقسّم هيك إذا طلع ٣ أسطر أو أقل
        var wl = null;
        // المحرر كاتب سطور الثمبنيل بإيده (العنوان على سطرين/تلاتة) ← هاي هي السطور
        if (hit && hit.thumbLines && hit.thumbLines.length >= 2) wl = hit.thumbLines.map(function(x) { return String(x).replace(/\u0640/g, "").trim() });
        else if (hit && hit.thumbWPL > 0) {
            var ww = String(hit.title).replace(/\u0640/g, "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean), ch = [];
            for (var wi = 0; wi < ww.length; wi += hit.thumbWPL) ch.push(ww.slice(wi, wi + hit.thumbWPL).join(" "));
            ch.length >= 2 && ch.length <= 3 && (wl = ch)
        }
        return { title: hit ? hit.title : "", lines: wl, now: now, seq: nm }
    }
    // تقسيم عنوان الثمبنيل لأسطر متوازنة — بدون كشيدة نهائياً (الكشيدة بس إذا المستخدم كتبها بإيده بالمربع)
    function thumbSplit(title) {
        var t0 = String(title || "").replace(/\u0640/g, "");
        if (/\n/.test(t0)) return t0.split(/\n/).map(function(x) { return x.replace(/\s+/g, " ").trim() }).filter(Boolean).slice(0, 3);
        var w = t0.replace(/\s+/g, " ").trim().split(" ").filter(Boolean), L = w.join(" ").length, maxC = d("raw-mxt", 22);
        if (!w.length) return [];
        // قالب الثمبنيل أقل شي سطرين (مجموعة 2 LINE)
        var k = Math.min(3, Math.max(w.length > 1 ? 2 : 1, Math.ceil(L / maxC)));
        if (k > w.length) k = w.length;
        var STK = {}; ["في","من","إلى","الى","على","عن","مع","ب","ل","و","أو","او","ثم","حتى","منذ","مذ","بعد","قبل","بين","عند","لدى","نحو","ضد","عبر","خلال","حول","دون","تحت","فوق","أمام","وراء","خلف","لأن","لان","أن","ان","إن","كي","لكي","لكن","بل","لا","لم","لن","قد","ما","هل","التي","الذي","الذين","اللتين","اللذين","اللواتي","وفي","ومن","وإلى","وعلى","وعن","ومع","وبعد","وقبل","وبين","فيما","بما","كما","مثل","سوى","غير","يا","تل","عبد","أبو","ابو","بن","ابن","بنت","آل","أم","ام","دار","رأس","راس","بيت","بني","بئر","عين","كفر","جبل","وادي","سيدي","شرم","الشيخ"].forEach(function(x) { STK[x] = 1 });
        // السطر ما بيخلص بحرف جر أو أول اسم مركّب (في، من، تل، عبد…): عقوبة كبيرة على هالتقسيم
        var best = null, len0 = function(a, b) { return w.slice(a, b).join(" ").length }, len = function(a, b) { return len0(a, b) + (b < w.length && STK[w[b - 1]] ? 1000 : 0) };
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
                if (!err) return res(String(so || ""));
                var er = new Error(String(se || so || err.message || err).slice(0, 300));
                er.killed = !!err.killed, rej(er)
            })
        })
    }
    function thumbSleep(ms) { return new Promise(function(res) { setTimeout(res, ms) }) }
    // بيستنى ملف لحد ما يصير موجود وحجمه ثابت (مش لسا عم ينكتب)
    async function thumbStable(fp, ms) {
        for (var t0 = Date.now(), last = -1, same = 0; Date.now() - t0 < ms;) {
            var sz = -1;
            try { sz = e.statSync(fp).size } catch (x) {}
            if (sz > 0 && sz === last) { if (++same >= 2) return !0 } else same = 0;
            last = sz, await thumbSleep(200)
        }
        return !1
    }
    // أبعاد الصورة من ترويسة الملف (PNG/JPEG) — بتوفّر على الفوتوشوب فتح الصورة مرة زيادة. null = مش معروف (الفوتوشوب بيقيسها)
    function thumbImgDims(fp) {
        try {
            var fd = e.openSync(fp, "r"), B = Buffer.alloc(524288), n0 = e.readSync(fd, B, 0, B.length, 0);
            e.closeSync(fd), B = B.slice(0, n0);
            if (n0 > 24 && 2303741511 === B.readUInt32BE(0) && "IHDR" === B.toString("ascii", 12, 16)) return { W: B.readUInt32BE(16), H: B.readUInt32BE(20) };
            if (n0 > 4 && 255 === B[0] && 216 === B[1]) {
                for (var o = 2, rot = 1; o + 9 < n0;) {
                    if (255 !== B[o]) return null;
                    var mk = B[o + 1];
                    if (255 === mk) { o++; continue }
                    if (1 === mk || mk >= 208 && mk <= 216) { o += 2; continue }
                    var len = B.readUInt16BE(o + 2);
                    if (225 === mk && "Exif\0\0" === B.toString("binary", o + 4, o + 10)) rot = thumbExifRot(B, o + 10) || 1;
                    if (mk >= 192 && mk <= 207 && 196 !== mk && 200 !== mk && 204 !== mk) {
                        var H = B.readUInt16BE(o + 5), W = B.readUInt16BE(o + 7);
                        return W && H ? rot >= 5 && rot <= 8 ? { W: H, H: W } : { W: W, H: H } : null
                    }
                    o += 2 + len
                }
            }
        } catch (x) {}
        return null
    }
    function thumbExifRot(B, t) {
        try {
            var le = "II" === B.toString("ascii", t, t + 2), u16 = function(q) { return le ? B.readUInt16LE(q) : B.readUInt16BE(q) }, u32 = function(q) { return le ? B.readUInt32LE(q) : B.readUInt32BE(q) };
            var ifd = t + u32(t + 4), cnt = u16(ifd);
            for (var k = 0; k < cnt; k++) { var en = ifd + 2 + 12 * k; if (274 === u16(en)) return u16(en + 8) }
        } catch (x) {}
        return 1
    }
    async function thumbGrab(msg) {
        var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        var frame = r.join(tmp, "frame.png");
        msg("جارٍ أخذ اللقطة من موضع رأس التشغيل…");
        var fr = await m("sb_thumbFrame", frame);
        if (!fr || !fr.ok) throw new Error("اللقطة: " + (fr && fr.error || "تعذّر أخذها"));
        var info = "kind=" + fr.kind + (fr.path ? " · " + r.basename(fr.path) : "") + (null != fr.at ? " · t=" + (+fr.at).toFixed(2) : "") + (fr.track ? " · V" + fr.track : "");
        console.log("[thumb] frame", JSON.stringify(fr));
        if ("media" === fr.kind) {
            var ff = ffFind(), ffErr = ff ? "" : "ffmpeg غير مثبّت";
            // البكسل مش دايماً مربع (X مثلاً 960x1080 بـ 2:1 = 16:9): منكبّر العرض حسب الـ SAR حتى اللقطة تطلع بشكلها الحقيقي مش مضغوطة
            // لو الثانية بعد آخر الملف ffmpeg بيطلع بدون ما يكتب شي — بنجرّب قبلها بشوي وبعدين أول فريم
            for (var tries = !ff ? [] : fr.still ? [0] : [Math.max(0, +fr.at || 0), Math.max(0, (+fr.at || 0) - 0.5)], ti = 0; ti < tries.length && !e.existsSync(frame); ti++)
                await thumbExec(ff, ["-v", "error", "-y", "-ss", tries[ti].toFixed(3), "-i", fr.path, "-frames:v", "1", "-vf", "scale=trunc(iw*sar/2+0.5)*2:ih,setsar=1", "-update", "1", frame], 6e4).catch(function(er) { ffErr = er.message });
            if (!e.existsSync(frame)) {
                // آخر حل: نصدّر فريم السيكونس من البريمير
                var fr2 = await m("sb_thumbFrame", frame, !0);
                info += " | ffmpeg: " + (ffErr || "لم يُخرج إطارًا") + (fr2 && fr2.ok ? "" : " | QE: " + (fr2 && fr2.error || "")), fr = fr2 && fr2.ok ? fr2 : fr
            }
        }
        // البريمير بيصدّر الفريم بالخلفية: منستنى الملف يطلع (لحد ٣٠ ثانية) وبعدين لحد ما يخلص كتابة —
        // كانت اللقطة تروح للفوتوشوب نصها مكتوب أحياناً، فيفشل الـ Place أو الثمبنيل يطلع بلا صورة
        if ("png" === fr.kind) {
            for (var w = 0; w < 120 && !e.existsSync(frame); w++) {
                if (e.existsSync(frame + ".png")) { frame += ".png"; break }
                var any = (e.readdirSync(tmp) || []).filter(function(x) { return /\.png$/i.test(x) })[0];
                if (any) { frame = r.join(tmp, any); break }
                await thumbSleep(250)
            }
            e.existsSync(frame) && await thumbStable(frame, 15e3)
        }
        if (!e.existsSync(frame)) throw new Error("لم تُحفظ اللقطة (" + info + ")");
        var dims = thumbImgDims(frame);
        if (!dims) { await thumbSleep(600), dims = thumbImgDims(frame) }
        if (!dims) throw new Error("اللقطة لم تُحفظ كاملة (" + info + ") — اضغط «لقطة جديدة» للمحاولة مرة أخرى");
        return { frame: frame, tmp: tmp, project: String(fr.project || ""), seq: String(fr.seq || ""), dims: dims }
    }
    // لو التحديث القديم ما نزّل سكربت الفوتوشوب (قائمة ملفاته كانت ثابتة)، بننزله هون أول مرة
    async function thumbEnsure() {
        var fp = r.join(extRoot, "jsx", "thumb_ps.jsx");
        // الإصدار المطلوب من سكربت الفوتوشوب — لو الموجود أقدم (التحديث القديم ما بيحدّثه) بنرجع ننزله
        if (e.existsSync(fp) && /SB_THUMB_V=30\b/.test(e.readFileSync(fp, "utf8"))) return fp;
        var base = String(window.SB_UPDATE_BASE || "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/").trim();
        "/" !== base.charAt(base.length - 1) && (base += "/");
        var rs = await fetch(base + "jsx/thumb_ps.jsx?t=" + Date.now(), { cache: "no-store" });
        if (!rs.ok) throw new Error("تعذّر تنزيل سكربت الفوتوشوب (HTTP " + rs.status + ")");
        var tx = await rs.text();
        if (!/SB_THUMB_PARAMS/.test(tx)) throw new Error("سكربت الفوتوشوب الذي نزل ناقص");
        e.mkdirSync(r.dirname(fp), { recursive: !0 }), e.writeFileSync(fp, tx, "utf8");
        return fp
    }
    // ملف الفوتوشوب بمجلد المادة نفسه (فوق «اكسبورت»)، بنفس اسم الـ JPG
    // الـ PSD جنب المادة؛ نسخة «الآن»/«يوتيوب» (فولدرات جوّا اكسبورت) بتاخد اسم لحالها عشان ما تكتب فوق العادي
    function thumbPsdFor(j) { var d = r.dirname(j), suf = ""; while (/^(الآن|يوتيوب)$/.test(r.basename(d))) suf = " - " + r.basename(d) + suf, d = r.dirname(d); return r.join(r.basename(d) === MAT_EXPORT ? r.dirname(d) : d, r.basename(j).replace(/\.jpe?g$/i, "") + suf + ".psd") }
    // مكان الحفظ حسب النوع: العادي بمكانه، الأحمر «الآن» بفولدر «الآن»، اليوتيوب بفولدر «يوتيوب» (والأحمر تبعه «يوتيوب/الآن») — بنفس الاسم
    function thumbDest(j, now) {
        var d = r.dirname(j), b = r.basename(j).replace(/ - (?:يوتيوب|عرضي)(?=( \d+)?\.jpe?g$)/i, "").replace(/ الآن(?=( \d+)?\.jpe?g$)/i, "");
        while (/^(الآن|يوتيوب)$/.test(r.basename(d))) d = r.dirname(d);
        THUMB_HD && (d = r.join(d, "يوتيوب")), now && (d = r.join(d, "الآن"));
        return r.join(d, b)
    }
    // ===== نسخة محلية من القالب (كاش) =====
    // القالب ممكن يكون على هارد خارجي أو درايف: منسخه مرة لمجلد الإضافة (ومنعيد النسخ بس لما يتغيّر)،
    // والفوتوشوب بيفتح النسخة المحلية وبيخلّيها مفتوحة — فكل معاينة بعدها ما بتفتح القالب من الديسك.
    // كمان بيكشف بكير القالب الفاضي/الخربان (رسالة واضحة قبل ما نفتح الفوتوشوب)، وبيكمّل لو الهارد مفصول ومعنا نسخة.
    var THUMB_TPL_DIR = r.join(n.homedir(), ".subtitlebuilder", "thumb", "tpl"), THUMB_TPL_P = {};
    // إبقاء القالب مفتوح بالفوتوشوب بين المعاينات: موقّف حالياً — مع القالب مفتوح طلعت أول معاينة بالصورة على الطرف عند علي.
    // القالب بينفتح من النسخة المحلية كل بناء كامل (متل قبل)، والتحريك/التكبير والحفظ لسا على ملف الشغل المفتوح (سريع)
    var THUMB_KEEP_TPL = !1;
    function thumbHash(s0) { for (var hh = 5381, k = 0, s1 = String(s0 || ""); k < s1.length; k++) hh = (33 * hh ^ s1.charCodeAt(k)) >>> 0; return hh.toString(36) }
    function thumbTplMeta() { try { return JSON.parse(e.readFileSync(r.join(THUMB_TPL_DIR, "cache.json"), "utf8")) || {} } catch (x) { return {} } }
    function thumbSize(b0) { return b0 < 1024 ? b0 + " بايت" : b0 < 1048576 ? Math.round(b0 / 1024) + " كيلوبايت" : Math.round(b0 / 104857.6) / 10 + " ميغابايت" }
    function thumbCopy(a0, b0) { return new Promise(function(res, rej) { e.copyFile ? e.copyFile(a0, b0, function(er) { er ? rej(er) : res() }) : (function() { try { e.copyFileSync(a0, b0), res() } catch (er) { rej(er) } })() }) }
    async function thumbTplCache(src) {
        var hk = thumbHash(src), meta = thumbTplMeta(), cur = meta[hk], st = null;
        try { st = e.statSync(src) } catch (x) {}
        var curPath = cur && cur.file ? r.join(THUMB_TPL_DIR, cur.file) : "";
        if (!st) {
            if (curPath && e.existsSync(curPath)) return { path: curPath, dir: THUMB_TPL_DIR, note: "القالب الأصلي غير متاح الآن (هل الهارد مفصول؟)، فاستخدمت آخر نسخة محفوظة منه." };
            throw new Error("ملف القالب غير موجود: " + src + " — اختره من «تغيير القالب».")
        }
        if (st.size < 1024) throw new Error("ملف القالب «" + r.basename(src) + "» فارغ أو تالف (حجمه " + thumbSize(st.size) + "). ضع نسخة سليمة منه واخترها من «تغيير القالب». المسار: " + src);
        var sig = st.size + "-" + Math.round(st.mtimeMs || +st.mtime);
        if (cur && cur.sig === sig && curPath && e.existsSync(curPath) && e.statSync(curPath).size === st.size) return { path: curPath, dir: THUMB_TPL_DIR };
        if (THUMB_TPL_P[hk + sig]) return THUMB_TPL_P[hk + sig];
        var job = (async function() {
            var head = Buffer.alloc(4);
            try { var fd = e.openSync(src, "r"); e.readSync(fd, head, 0, 4, 0), e.closeSync(fd) } catch (x) { throw new Error("تعذّرت قراءة القالب «" + r.basename(src) + "». إذا كان على Google Drive أو OneDrive فاجعله متاحًا على الجهاز (Available offline). (" + x.message + ")") }
            if ("8BPS" !== head.toString("ascii")) throw new Error("الملف «" + r.basename(src) + "» ليس ملف فوتوشوب سليمًا (PSD). اختر القالب الصحيح من «تغيير القالب».");
            e.mkdirSync(THUMB_TPL_DIR, { recursive: !0 });
            var ext = /\.psb$/i.test(src) ? ".psb" : ".psd", file = "SubtitleBuilder-Template-" + hk + "-" + thumbHash(sig) + ext, out = r.join(THUMB_TPL_DIR, file), part = out + ".part";
            try { await thumbCopy(src, part) } catch (x) { try { e.unlinkSync(part) } catch (y) {} throw new Error("تعذّر نسخ القالب «" + r.basename(src) + "» (" + x.message + "). إذا كان على Google Drive أو OneDrive فاجعله متاحًا على الجهاز.") }
            if (e.statSync(part).size !== st.size) { try { e.unlinkSync(part) } catch (y) {} throw new Error("نُسخ القالب ناقصًا — تأكد أن الهارد متصل وأعد المحاولة.") }
            try { e.unlinkSync(out) } catch (y) {}
            e.renameSync(part, out);
            var M = thumbTplMeta();
            M[hk] = { file: file, sig: sig, src: src }, e.writeFileSync(r.join(THUMB_TPL_DIR, "cache.json"), JSON.stringify(M, null, 1), "utf8");
            // النسخ القديمة لنفس القالب (لو الفوتوشوب فاتحها على ويندوز ما بتنمسح — مش مشكلة، بتنمسح المرة الجاية)
            try { e.readdirSync(THUMB_TPL_DIR).forEach(function(x) { 0 === x.indexOf("SubtitleBuilder-Template-" + hk + "-") && x !== file && !/\.part$/.test(x) && function() { try { e.unlinkSync(r.join(THUMB_TPL_DIR, x)) } catch (y) {} }() }) } catch (y) {}
            return { path: out, dir: THUMB_TPL_DIR }
        })();
        THUMB_TPL_P[hk + sig] = job;
        job.then(function() { delete THUMB_TPL_P[hk + sig] }, function() { delete THUMB_TPL_P[hk + sig] });
        return job
    }
    function thumbTplHist(path, sig) {
        var H = {};
        try { H = JSON.parse(p("sb.thumbtplhist", "{}")) || {} } catch (x) {}
        if (null == sig) return H[path] || "";
        H = {}, H[path] = sig, h("sb.thumbtplhist", JSON.stringify(H))
    }
    // ===== تشغيل الفوتوشوب =====
    // نداء واحد بالوقت (الطلبات بتصطف): نداءين سوا للفوتوشوب كانوا يعلّقوا أو ينتهي وقتهم
    var THUMB_Q = Promise.resolve();
    function thumbSerial(fn) { var job = THUMB_Q.then(fn, fn); THUMB_Q = job.then(function() {}, function() {}); return job }
    async function thumbWaitFile(fp, ms) { for (var t0 = Date.now(); Date.now() - t0 < ms; await thumbSleep(400)) if (e.existsSync(fp)) return !0; return e.existsSync(fp) }
    // ماك: osascript بمهلة ١٥ دقيقة (الافتراضي دقيقتين، وكان Generative Fill أو أول فتح للفوتوشوب يتعدّاها فاللوحة تقول «فشل» والفوتوشوب لسا شغّال).
    // ويندوز: VBS عبر COM. إذا الفوتوشوب لسا عم يقلع أو مشغول منعيد المحاولة؛ إذا انتهى الوقت منستنى النتيجة شوي.
    async function thumbRunPS(run, resf, tmp, ifRunning, msg) {
        var win = "win32" === process.platform, lines, bin, args;
        if (win) {
            var vbs = r.join(tmp, "run.vbs"), q = '"' + run.replace(/"/g, '""') + '"';
            e.writeFileSync(vbs, Buffer.concat([Buffer.from([255, 254]), Buffer.from(ifRunning ? 'On Error Resume Next\r\nSet ps = GetObject(, "Photoshop.Application")\r\nIf Err.Number = 0 Then ps.DoJavaScriptFile ' + q + '\r\n' : 'Set ps = CreateObject("Photoshop.Application")\r\nps.DoJavaScriptFile ' + q + '\r\n', "utf16le")]));
            bin = "cscript", args = ["//nologo", vbs]
        } else {
            var tell = 'tell application id "com.adobe.Photoshop" to do javascript "$.evalFile(new File(\'' + run.replace(/['"\\]/g, "") + '\'))"';
            lines = ifRunning ? ['if application id "com.adobe.Photoshop" is running then', "with timeout of 120 seconds", tell, "end timeout", "end if"] : ["with timeout of 900 seconds", tell, "end timeout"];
            bin = "osascript", args = [].concat.apply([], lines.map(function(l) { return ["-e", l] }))
        }
        for (var att = 0; att < 3; att++) {
            var t0 = Date.now(), err = null;
            try { await thumbExec(bin, args, ifRunning ? 15e4 : 93e4) } catch (x) { err = x }
            if (e.existsSync(resf) || ifRunning) return;
            if (!err) { if (await thumbWaitFile(resf, 5e3)) return; throw new Error("لم يُرجع الفوتوشوب نتيجة. تأكد أنه لا توجد نافذة مفتوحة فيه ثم أعد المحاولة.") }
            var em = String(err.message || err);
            if (/-1743|not authori[sz]ed/i.test(em)) throw new Error("لا يُسمح لبريمير بالتحكم بالفوتوشوب. افتح System Settings ← Privacy & Security ← Automation وفعّل Adobe Photoshop تحت Premiere Pro، ثم أعد المحاولة. (" + em + ")");
            if (/-10814|-1728.*application|Can.t get application|ActiveX component can.t create|800A01AD/i.test(em)) throw new Error("لم أجد الفوتوشوب على هذا الجهاز. ثبّته أو افتحه مرة واحدة يدويًا ثم أعد المحاولة. (" + em + ")");
            // انتهى الوقت: الفوتوشوب ممكن يكون لسا عم يشتغل — منستنى النتيجة دقيقتين قبل ما نقول فشل
            if (err.killed || /-1712|timed? ?out/i.test(em)) {
                msg && msg("الفوتوشوب يستغرق وقتًا أطول من المعتاد… ما زلت أنتظر النتيجة");
                if (await thumbWaitFile(resf, 12e4)) return;
                throw new Error("انتهت مهلة انتظار الفوتوشوب. تأكد أنه لا توجد نافذة مفتوحة فيه تنتظر ردًّا، ثم أعد المحاولة. (" + em + ")")
            }
            // فشل سريع وما في نتيجة: غالباً الفوتوشوب لسا عم يقلع أو مشغول بشي — منستنى ومنعيد
            if (att < 2 && Date.now() - t0 < 6e4) {
                msg && msg("الفوتوشوب غير جاهز بعد… سأعيد المحاولة");
                if (await thumbWaitFile(resf, 4e3)) return;
                continue
            }
            throw new Error("لم يستجب الفوتوشوب: " + em)
        }
    }
    // تشغيل سكربت الثمبنيل بالفوتوشوب ورجوع النتيجة
    async function thumbPSCall(params, tmp, msg) {
        msg = msg || function() {};
        var psScript = await thumbEnsure();
        var pf = r.join(tmp, "params.json"), resf = r.join(tmp, "result.json"), run = r.join(tmp, "run.jsx");
        e.mkdirSync(tmp, { recursive: !0 });
        params.result = resf;
        // ماك: الفوتوشوب ممكن يكون ممنوع يكتب بمجلد المادة (هارد خارجي/سطح المكتب/المستندات) — «write access was not granted».
        // فبيحفظ بالمؤقت (مسموحله دايماً، هون بيكتب result.json) واللوحة بتنسخ الملفات لمكانها الحقيقي.
        var stage = r.join(tmp, "stage"), moves = [];
        var stageOut = function(obj, key) {
            var real = obj && obj[key];
            if (!real || "string" != typeof real || r.resolve(real).indexOf(r.resolve(tmp)) === 0) return;
            e.mkdirSync(stage, { recursive: !0 });
            var st = r.join(stage, moves.length + "_" + r.basename(real));
            moves.push({ st: st, real: real }), obj[key] = st
        };
        stageOut(params, "outJpg"), stageOut(params, "outPsd"), stageOut(params.expand, "out");
        var stageBack = function(res) {
            moves.forEach(function(mv) {
                var pairs = [[mv.st, mv.real]];
                /\.jpe?g$/i.test(mv.st) && pairs.push([mv.st.replace(/\.jpe?g$/i, "") + "_marks.jpg", mv.real.replace(/\.jpe?g$/i, "") + "_marks.jpg"]);
                pairs.forEach(function(pr) {
                    if (!e.existsSync(pr[0])) return;
                    e.mkdirSync(r.dirname(pr[1]), { recursive: !0 });
                    e.copyFileSync(pr[0], pr[1]);
                    try { e.unlinkSync(pr[0]) } catch (t) {}
                });
                res && res.jpg === mv.st && (res.jpg = mv.real), res && res.psd === mv.st && (res.psd = mv.real)
            });
            moves.forEach(function(mv) { params.outJpg === mv.st && (params.outJpg = mv.real), params.outPsd === mv.st && (params.outPsd = mv.real), params.expand && params.expand.out === mv.st && (params.expand.out = mv.real) })
        };
        // اللي بيروح للفوتوشوب: القالب = النسخة المحلية (الأصلي بيضل بالمعاملات للذاكرة)
        var send = Object.assign({}, params), note = "";
        if (params.template) {
            var tc = await thumbTplCache(params.template);
            send.tplSrc = params.template, send.template = tc.path, send.tplDir = tc.dir, send.keepTpl = THUMB_KEEP_TPL, note = tc.note || "";
            note && msg(note)
        }
        return thumbSerial(async function() {
            // بصمة القالب المفتوح بتنقرا هون (بعد ما يخلص أي نداء قبله، متل التسخين)
            send.template && (send.tplHist = thumbTplHist(send.template));
            e.writeFileSync(pf, JSON.stringify(sbQuotesDeep(send)), "utf8");
            e.writeFileSync(run, "var SB_THUMB_PARAMS=" + JSON.stringify(pf) + ";$.evalFile(new File(" + JSON.stringify(psScript) + "));", "utf8");
            try { e.unlinkSync(resf) } catch (x) {}
            send.cleanup || send.warm || msg("جارٍ العمل في الفوتوشوب…");
            // رسالة كل شوي إذا طوّل (حتى ما يبيّن إنه معلّق) — مع تلميح لو في نافذة مفتوحة بالفوتوشوب
            var t0 = Date.now(), tick = send.cleanup || send.warm ? null : setInterval(function() {
                var sec = Math.round((Date.now() - t0) / 1e3);
                sec >= 8 && msg((send.expand ? "🪄 الفوتوشوب يوسّع الصورة بالذكاء الاصطناعي" : "الفوتوشوب يعمل") + "… " + sec + " ث" + (sec >= 45 ? " (إذا ظهرت نافذة في الفوتوشوب فأغلقها)" : ""))
            }, 4e3);
            try { await thumbRunPS(run, resf, tmp, !!send.cleanup, msg) } finally { tick && clearInterval(tick) }
            if (send.cleanup && !e.existsSync(resf)) return { ok: !0 };
            if (!e.existsSync(resf)) throw new Error("لم يُرجع الفوتوشوب نتيجة");
            var res = null, raw = "";
            for (var k = 0; k < 3 && !res; k++) { try { raw = e.readFileSync(resf, "utf8"), res = JSON.parse(raw) } catch (x) { await thumbSleep(300) } }
            if (!res) throw new Error("نتيجة الفوتوشوب غير مفهومة: " + String(raw).slice(0, 160));
            res.tplHist && send.template && thumbTplHist(send.template, res.tplHist);
            stageBack(res);
            if (!res.ok && /write access was not granted/i.test(res.error || "")) res.error = "لا يُسمح للفوتوشوب بالكتابة في هذا المجلد (صلاحيات الماك). افتح System Settings ← Privacy & Security ← Files and Folders ← Adobe Photoshop وفعّل المجلد أو الهارد. (" + res.error + ")";
            note && (res.note = note);
            return res
        })
    }
    // تسخين: لما تنفتح النافذة منفتح القالب بالفوتوشوب بالخلفية (وهو البريمير عم يصدّر اللقطة)
    function thumbWarm() {
        try {
            var tpl = p("sb.thumbtpl", "") || THUMB_TPL_DEF;
            if (!tpl || !e.existsSync(tpl)) return;
            // نسخة القالب المحلية بتنجهّز بالخلفية وهو البريمير عم يصدّر اللقطة. فتح القالب بالفوتوشوب مسبقاً موقّف مع THUMB_KEEP_TPL
            if (!THUMB_KEEP_TPL) { thumbTplCache(tpl).catch(function(x) { console.log("[thumb] warm", x && x.message || x) }); return }
            thumbPSCall({ warm: !0, template: tpl }, r.join(n.tmpdir(), "sb_thumb_w" + Date.now()), function() {}).then(function(res) { res && !res.ok && console.log("[thumb] warm", res.error) }, function(x) { console.log("[thumb] warm", x && x.message || x) })
        } catch (x) {}
    }
    // تسكير ملف الشغل بالفوتوشوب لما تنسكّر النافذة (حتى ما يسأل «تحفظ؟» وقت إغلاق الفوتوشوب) — بدون ما نفتح الفوتوشوب لو مسكّر
    var THUMB_WORK_OPEN = !1;
    function thumbCleanup() {
        if (!THUMB_WORK_OPEN) return;
        THUMB_WORK_OPEN = !1;
        thumbPSCall({ cleanup: !0 }, r.join(n.tmpdir(), "sb_thumb_c" + Date.now()), function() {}).catch(function(x) { console.log("[thumb] cleanup", x && x.message || x) })
    }
    // نافذة الثمبنيل بوضع يوتيوب (لوحة HD 1920×1080 بنفس القالب)
    var THUMB_HD = !1, THUMB_HD_INFO = null; // INFO: عنوان المادة وأسطر العنوان من السيكونس الطولي (زر يوتيوب)
    // يوتيوب إله ذاكرة ولقطة لحاله — ما بيلمس آخر ثمبنيل ستوري (كانوا مشتركين فخرب الطولي)
    function TL() { return THUMB_HD ? "sb.thumblast.hd" : "sb.thumblast" }
    // مفتاح كل شي بيأثر على الثمبنيل غير مكان الصورة: إذا نفسه، التحريك/التكبير بيمشي على ملف الشغل المفتوح (سريع)
    function thumbWKey(frame, tpl, lines, colors, now) { return JSON.stringify([String(frame || ""), String(tpl || ""), THUMB_HD ? "hd" : "st", lines || [], colors || null, !!now]) }
    async function thumbPS(params, tmp, msg) {
        THUMB_HD && !params.expand && (params.board = "hd");
        // مسودة/معاينة: الـ PSD بيروح للمؤقت جنبها، وبينسخ لمجلد المادة مع «طبّق»
        // المعاينة (مسودة) بتطلّع JPG بس — حفظ الـ PSD كان ياخد نص وقت كل تعديل. الـ PSD بينعمل مرة وحدة مع «طبّق»
        !params.manual && params.outJpg && (params.draft ? delete params.outPsd : params.outPsd = thumbPsdFor(params.outJpg));
        // ملف الشغل بيضل مفتوح بالفوتوشوب (إلا التعديل اليدوي)
        params.manual || params.exportOpen || (params.keepWork = !0);
        if (params.frame && !(params.frameW > 0)) { var dm = thumbImgDims(params.frame); dm && (params.frameW = dm.W, params.frameH = dm.H) }
        var prevL = {}; try { prevL = JSON.parse(p(TL(), "{}")) || {} } catch (t) {}
        var res = await thumbPSCall(params, tmp, msg);
        // ملف الشغل تغيّر أو انسكّر ← منعيد البناء الكامل مرة وحدة
        if (params.fast && res && !res.ok && res.stale) { console.log("[thumb] fast path stale:", res.error), delete params.fast, res = await thumbPSCall(params, tmp, msg) }
        // خطوط الإرشاد (حدود الأمان) من القالب — منحفظها لترسم فوق المعاينة
        try { res && res.guides && params.template && h("sb.thumbguides", JSON.stringify({ tpl: params.template, g: res.guides })) } catch (t) {}
        if (!res.ok) throw new Error(res.error || "فشل");
        res.work && (THUMB_WORK_OPEN = !0);
        (res.log || []).forEach(function(x) { console.log("[thumb]", x) });
        // سجل آخر نداءات الفوتوشوب بملف (للتشخيص): ~/.subtitlebuilder/thumb/last-log.txt
        try {
            var lf = r.join(n.homedir(), ".subtitlebuilder", "thumb", "last-log.txt"), old0 = "";
            try { old0 = e.readFileSync(lf, "utf8").slice(-2e4) } catch (x) {}
            e.mkdirSync(r.dirname(lf), { recursive: !0 }), e.writeFileSync(lf, old0 + "\n== " + new Date().toISOString() + (params.fast ? " fast" : params.rect ? " rect" : " first") + (THUMB_HD ? " hd" : "") + "\n" + (res.log || []).join("\n") + "\nplace " + JSON.stringify(res.place || null) + "\n", "utf8")
        } catch (x) {}
        // ألوان السترابات: إذا لون نص سطر ما زبط منقول للمستخدم بدل ما يمرق بصمت
        try { var cw = (res.log || []).filter(function(x) { return /^colors err|FAIL|no invert|invert has no mask|no [wc] source/.test(String(x)) }); cw.length && msg("⚠️ لم يُطبَّق لون النص أو الشريط كما يجب: " + cw.join(" · "), !0) } catch (t) {}
        // سجل ألوان السترابات بالسجل الرئيسي (رسالة النافذة بتنمسح بعدها)
        try { (res.log || []).forEach(function(x) { /^colors/.test(String(x)) && f("🎨 " + x, /err|FAIL|no /.test(String(x)) ? "e" : "") }) } catch (t) {}
        if (res.manual) { h("sb.thumbman", JSON.stringify({ doc: res.doc, jpg: res.jpg })); return res }
        if (res.fromOpen) { try { "win32" === process.platform ? a.execFile("explorer", ["/select," + res.jpg]) : a.execFile("open", ["-R", res.jpg]) } catch (t) {} return res }
        // اللقطة بتنسخ لمكان ثابت حتى شاشة المعاينة تقدر ترجع تحرّكها/تكبّرها بعدين (الـ tmp ممكن ينمسح)
        var keepFr = "";
        try {
            if (params.frame && e.existsSync(params.frame)) {
                var kd = r.join(n.homedir(), ".subtitlebuilder", "thumb");
                e.mkdirSync(kd, { recursive: !0 });
                keepFr = r.join(kd, (THUMB_HD ? "last_frame_hd" : "last_frame") + (r.extname(params.frame) || ".png").toLowerCase());
                r.resolve(keepFr) !== r.resolve(params.frame) && e.copyFileSync(params.frame, keepFr)
            }
        } catch (t) { keepFr = "" }
        var keepOrig = prevL.frameOrig && prevL.frame && params.frame && (r.resolve(prevL.frame) === r.resolve(params.frame) || keepFr && r.resolve(prevL.frame) === r.resolve(keepFr)) && e.existsSync(prevL.frameOrig) ? prevL.frameOrig : "";
        var lines = res.split || params.lines;
        h(TL(), JSON.stringify({ frameOrig: keepOrig, jpg: params.draft || res.jpg, draft: params.draft ? res.jpg : "", draftPsd: "", draftParams: params.draft ? thumbDraftParams(params, keepFr) : null, template: params.template, lines: lines, colors: params.colors || null, now: params.now, center: params.center, frame: keepFr, place: res.place || null, dims: params.frameW > 0 ? { W: params.frameW, H: params.frameH } : null, work: res.work || null, wkey: res.work ? thumbWKey(keepFr || params.frame, params.template, lines, params.colors, params.now) : "", wkeyNF: res.work ? thumbWKey("", params.template, lines, params.colors, params.now) : "", marks: res.marks || (res.fast ? prevL.marks : null) || null }));
        if (!params.quiet && !params.draft) try { "win32" === process.platform ? a.execFile("explorer", ["/select," + res.jpg]) : a.execFile("open", ["-R", res.jpg]) } catch (t) {}
        return res
    }
    // شاشة المعاينة: نفس آخر ثمبنيل (نفس اللقطة والعنوان) بس الصورة بالمكان والحجم اللي حدّده المستخدم، وفوق نفس الـ JPG
    async function thumbApplyRect(rect, msg, o) {
        o = o || {};
        var last = {};
        try { last = JSON.parse(p(TL(), "{}")) || {} } catch (t) {}
        if (!last.jpg || !last.frame || !e.existsSync(last.frame)) throw new Error("لا يوجد ثمبنيل سابق للتعديل عليه — أنشئ واحدًا أولًا");
        last.jpg = thumbDest(last.jpg, null != o.now ? !!o.now : !!last.now);
        var tpl = last.template && e.existsSync(last.template) ? last.template : thumbTpl(!1);
        if (!tpl) throw new Error("لم أجد قالب الفوتوشوب — اختره من «تغيير القالب»");
        var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        e.mkdirSync(r.dirname(last.jpg), { recursive: !0 });
        var lines = o.lines && o.lines.length ? o.lines : last.lines, same = JSON.stringify(lines) === JSON.stringify(last.lines), first = !e.existsSync(last.jpg);
        var now = null != o.now ? !!o.now : !!last.now, colors = o.colors || null;
        var P0 = { template: tpl, frame: last.frame, lines: lines, colors: colors, now: now, center: last.center !== !1, rect: rect, keepLines: same };
        last.dims && (P0.frameW = last.dims.W, P0.frameH = last.dims.H);
        // بس مكان الصورة تغيّر ← على ملف الشغل المفتوح بالفوتوشوب (ثانية أو ثنتين بدل إعادة البناء)
        rect && last.work && last.wkey && last.wkey === thumbWKey(last.frame, tpl, lines, colors, now) && (P0.fast = last.work);
        // الصورة بس تغيّرت (نتيجة توسيع تانية، أو رجوع للأصلية) والعنوان واللون نفسهم: منبدّل محتوى طبقة الصورة بملف الشغل المفتوح
        rect && !P0.fast && last.work && last.wkeyNF && last.wkeyNF === thumbWKey("", tpl, lines, colors, now) && (P0.fast = last.work, P0.replaceFrame = last.frame);
        // معاينة: بيطلع الثمبنيل كامل بملف مؤقت (الملف الأصلي ما بينلمس لحد «طبّق»)
        o.preview ? (P0.outJpg = r.join(tmp, "preview.jpg"), P0.draft = last.jpg) : (P0.outJpg = last.jpg, P0.quiet = !first);
        var res = await thumbPS(P0, tmp, msg);
        res.firstSave = first;
        return res
    }
    // توسيع الصورة بـ Generative Fill بالفوتوشوب: الفراغ حوالين الصورة (بالحجم والمكان اللي اختاره المستخدم) بيتعبّى،
    // والنتيجة بتصير هي صورة الثمبنيل بحجم الأرتبورد. الأصلية بتنحفظ عشان «↩ الأصلية» يرجّعها.
    async function thumbExpand(rect, aw, ah, msg, extra) {
        var last = {};
        try { last = JSON.parse(p(TL(), "{}")) || {} } catch (t) {}
        if (!last.frame || !e.existsSync(last.frame)) throw new Error("لا توجد صورة لتوسيعها — أنشئ الثمبنيل أولًا");
        var kd = r.join(n.homedir(), ".subtitlebuilder", "thumb"), tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(kd, { recursive: !0 }), e.mkdirSync(tmp, { recursive: !0 });
        var orig = last.frameOrig && e.existsSync(last.frameOrig) ? last.frameOrig : "";
        orig || (orig = r.join(kd, (THUMB_HD ? "orig_frame_hd" : "orig_frame") + (r.extname(last.frame) || ".jpg").toLowerCase()), e.copyFileSync(last.frame, orig));
        // الصورة الحالية ممكن تكون موسّعة من قبل — منوسّع منها هي (هي اللي عم يشوفها المستخدم)
        var out = r.join(kd, "expanded_" + Date.now() + ".jpg");
        msg("🪄 الفوتوشوب يوسّع الصورة بالذكاء الاصطناعي… (عادةً ٢٠–٤٠ ثانية)");
        var res = await thumbPSCall({ frame: last.frame, expand: Object.assign({ aw: aw, ah: ah, rect: rect, out: out }, extra || {}) }, tmp, msg);
        try {
            var lf = r.join(n.homedir(), ".subtitlebuilder", "thumb", "last-log.txt"), old0 = "";
            try { old0 = e.readFileSync(lf, "utf8").slice(-2e4) } catch (x) {}
            e.writeFileSync(lf, old0 + "\n== " + new Date().toISOString() + " expand\n" + (res.log || []).join("\n") + "\n", "utf8")
        } catch (x) {}
        if (!res.ok) throw new Error(res.error || "فشل التوسيع");
        if (!e.existsSync(out)) throw new Error("لم يحفظ الفوتوشوب الصورة الموسّعة");
        // النتائج التلاتة (لو قدر الفوتوشوب يطلّعهم): منحطهم جنب الموسّعة بأسماء ثابتة
        var vars = [];
        (res.variants || []).forEach(function(vp, k) {
            try { if (!e.existsSync(vp)) return; var dst = out.replace(/\.jpg$/i, "_v" + (k + 1) + ".jpg"); r.resolve(vp) !== r.resolve(dst) && e.copyFileSync(vp, dst); vars.push(dst) } catch (x) {}
        });
        // تنظيف التوسيعات القديمة (منخلي آخر ٣)
        try {
            var ex0 = e.readdirSync(kd).filter(function(x) { return /^expanded_\d+\.jpg$/.test(x) }).sort(), keep0 = ex0.slice(-3);
            e.readdirSync(kd).forEach(function(x) { var mm = /^(expanded_\d+)(?:_v\d+)?\.jpg$/.exec(x); mm && keep0.indexOf(mm[1] + ".jpg") < 0 && function() { try { e.unlinkSync(r.join(kd, x)) } catch (t) {} }() })
        } catch (t) {}
        last.frame = out, last.frameOrig = orig, last.place = { l: 0, t: 0, w: aw, h: ah, aw: aw, ah: ah }, last.dims = { W: aw, H: ah };
        h(TL(), JSON.stringify(last));
        return { out: out, how: res.how || "gf", gfError: res.gfError || "", variants: vars }
    }
    // اختيار وحدة من نتائج التوسيع التلاتة: بتصير هي صورة الثمبنيل (الأصلية قبل التوسيع بتضل محفوظة لـ «↩ الأصلية»)
    function thumbUseVariant(fp) {
        var last = {};
        try { last = JSON.parse(p(TL(), "{}")) || {} } catch (t) {}
        if (!fp || !e.existsSync(fp)) return !1;
        last.frame = fp, last.dims = thumbImgDims(fp) || last.dims, last.place = last.place && last.place.aw ? { l: 0, t: 0, w: last.place.aw, h: last.place.ah, aw: last.place.aw, ah: last.place.ah } : last.place;
        h(TL(), JSON.stringify(last));
        return !0
    }
    // «↩ الأصلية»: نرجع للصورة قبل التوسيع
    function thumbUnexpand() {
        var last = {};
        try { last = JSON.parse(p(TL(), "{}")) || {} } catch (t) {}
        if (!last.frameOrig || !e.existsSync(last.frameOrig)) return !1;
        last.frame = last.frameOrig, last.frameOrig = "", last.place = null, last.dims = thumbImgDims(last.frame);
        h(TL(), JSON.stringify(last));
        return !0
    }
    // نفس إعدادات المعاينة بالزبط (عشان «طبّق» يعمل الـ PSD مطابق لها) — بدون مسارات الإخراج المؤقتة
    function thumbDraftParams(params, keepFr) {
        var q = {};
        Object.keys(params).forEach(function(k) { /^(outJpg|outPsd|draft|result|quiet|fast|keepWork)$/.test(k) || (q[k] = params[k]) });
        keepFr && (q.frame = keepFr);
        return q
    }
    // «طبّق» بعد «معاينة» بدون أي تغيير: المعاينة نفسها بتصير الثمبنيل (JPG فوراً)، والـ PSD بينعمل هلقيت بنفس الإعدادات
    async function thumbCommitDraft(msg) {
        var last = JSON.parse(p(TL(), "{}")) || {};
        last.jpg = thumbDest(last.jpg, !!last.now);
        var first = !e.existsSync(last.jpg);
        e.mkdirSync(r.dirname(last.jpg), { recursive: !0 }), e.copyFileSync(last.draft, last.jpg);
        if (last.draftPsd && e.existsSync(last.draftPsd)) {
            try { e.copyFileSync(last.draftPsd, thumbPsdFor(last.jpg)) } catch (t) { console.log("[thumb] psd copy", t) }
        } else if (last.draftParams && last.draftParams.template) {
            var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
            e.mkdirSync(tmp, { recursive: !0 });
            msg && msg("جارٍ حفظ ملف الفوتوشوب (PSD)…");
            // ملف الشغل لسا مفتوح بالفوتوشوب بنفس المعاينة ← منحفظ الـ PSD منه مباشرة (بدون إعادة بناء الثمبنيل)
            var pr = last.work ? await thumbPSCall({ psdFrom: last.work, outPsd: thumbPsdFor(last.jpg), board: THUMB_HD ? "hd" : "" }, tmp, msg) : null;
            if (!pr || !pr.ok) {
                pr && console.log("[thumb] psd from work:", pr.error);
                var pp = JSON.parse(JSON.stringify(last.draftParams));
                delete pp.fast, pp.outJpg = r.join(tmp, "psd_pass.jpg"), pp.outPsd = thumbPsdFor(last.jpg), pp.keepWork = !0;
                pr = await thumbPSCall(pp, tmp, msg || function() {});
                pr && pr.ok && pr.work && (last.work = pr.work, THUMB_WORK_OPEN = !0)
            } else pr.work && (last.work = pr.work);
            if (!pr || !pr.ok) throw new Error("حُفظت الصورة، لكن ملف PSD لم يُحفظ: " + (pr && pr.error || ""));
        }
        last.draft = "", last.draftPsd = "", last.draftParams = null, h(TL(), JSON.stringify(last));
        if (first) try { "win32" === process.platform ? a.execFile("explorer", ["/select," + last.jpg]) : a.execFile("open", ["-R", last.jpg]) } catch (t) {}
        return { jpg: last.jpg, firstSave: first }
    }
    // المتصفح ما بيعرض PSD/TIFF/HEIC — منعمل نسخة JPG للمعاينة بس (على الماك بـ sips)
    async function thumbPreviewSrc(fp) {
        if (/\.(png|jpe?g|webp|gif|bmp)$/i.test(fp)) return fp;
        if ("darwin" !== process.platform) return "";
        var out = r.join(n.homedir(), ".subtitlebuilder", "thumb", (THUMB_HD ? "last_frame_hd" : "last_frame") + "_preview.jpg");
        try { await thumbExec("sips", ["-s", "format", "jpeg", "-Z", "2000", fp, "--out", out], 6e4); return e.existsSync(out) ? out : "" } catch (x) { return "" }
    }
    function fileUrl(fp) { var u = String(fp).replace(/\\/g, "/"); /^[A-Za-z]:/.test(u) && (u = "/" + u); return "file://" + encodeURI(u).replace(/#/g, "%23").replace(/\?/g, "%3F") }
    // صورة من الجهاز بدل لقطة البريمير — منحتاج بس اسم السيكونس ومكان المشروع لفولدر الحفظ
    async function thumbFromFile(file) {
        var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        var q = await m("(function(){var s=app.project.activeSequence;return _sbJson({ok:true,project:String(app.project.path||''),seq:s?String(s.name):''})})");
        return { frame: file, tmp: tmp, project: q && q.ok ? String(q.project || "") : "", seq: q && q.ok ? String(q.seq || "") : "", dims: thumbImgDims(file) }
    }
    // حفظ JPG من ملف التعديل اليدوي (بعد ما المستخدم يخلص تعديله بالفوتوشوب)
    async function thumbSaveManual(msg) {
        var M = {};
        try { M = JSON.parse(p("sb.thumbman", "{}")) || {} } catch (t) {}
        if (!M.doc || !M.jpg) throw new Error("لا يوجد تعديل يدوي مفتوح — اضغط «فتح في الفوتوشوب للتعديل اليدوي» أولًا");
        var tmp = r.join(n.tmpdir(), "sb_thumb_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        return thumbPS({ exportOpen: M.doc, outJpg: M.jpg }, tmp, msg)
    }

    // ===== كاشف الأشخاص (macOS Vision) للثمبنيل: لو باللقطة كذا شخص، منختار المتحدث =====
    // «Select Subject» بالفوتوشوب بياخد كل الناس سوا (جمهور، حرس…) فالسنتر بيروح على نص المجموعة.
    // Vision بيعطي مربع لكل شخص، ومنختار الأطول والأقرب لنص اللقطة.
    var SB_FACES_BIN = r.join(n.homedir(), ".subtitlebuilder", "bin", "sb_faces"),
        SB_FACES_SRC = "// Subtitle Builder — لاقي الوجوه والأشخاص بالصورة (macOS Vision). سطر JSON لكل صورة، بإحداثيات البكسل (من فوق-يسار).\n// m = قدّيش التم مفتوح (نسبة من طول الوجه) — منه منعرف مين عم يحكي لما يكون باللقطة أكتر من شخص.\nimport Foundation\nimport Vision\nimport AppKit\nfunc run(_ path: String) -> String {\n  guard let img = NSImage(contentsOfFile: path), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { return \"{\\\"error\\\":\\\"image\\\"}\" }\n  let W = Double(cg.width), H = Double(cg.height)\n  let faceReq = VNDetectFaceLandmarksRequest()\n  let humReq = VNDetectHumanRectanglesRequest()\n  if #available(macOS 12.0, *) { humReq.upperBodyOnly = false }\n  let poseReq = VNDetectHumanBodyPoseRequest()\n  let h = VNImageRequestHandler(cgImage: cg, options: [:])\n  try? h.perform([faceReq, humReq, poseReq])\n  func box(_ b: CGRect) -> [String: Double] { [\"x\": Double(b.minX) * W, \"y\": (1 - Double(b.maxY)) * H, \"w\": Double(b.width) * W, \"h\": Double(b.height) * H] }\n  var faces: [[String: Double]] = []\n  for f in faceReq.results ?? [] {\n    var d = box(f.boundingBox); d[\"c\"] = Double(f.confidence)\n    if let y = f.yaw { d[\"yaw\"] = y.doubleValue }\n    if let lp = f.landmarks?.innerLips ?? f.landmarks?.outerLips, lp.pointCount > 0 {\n      let ys = lp.normalizedPoints.map { Double($0.y) }\n      d[\"m\"] = (ys.max() ?? 0) - (ys.min() ?? 0)\n    }\n    faces.append(d)\n  }\n  var people: [[String: Double]] = []\n  for p in humReq.results ?? [] { var d = box(p.boundingBox); d[\"c\"] = Double(p.confidence); people.append(d) }\n  // راس كل شخص من هيكل الجسم (أنف، وإلا رقبة/عيون/أدنين) — بيلاقي الراس حتى لو الوجه مش مكشوف\n  var heads: [[String: Double]] = []\n  for o in poseReq.results ?? [] {\n    guard let pts = try? o.recognizedPoints(.all) else { continue }\n    var hp: VNRecognizedPoint? = nil\n    for j in [VNHumanBodyPoseObservation.JointName.nose, .neck, .leftEye, .rightEye, .leftEar, .rightEar] { if let p = pts[j], p.confidence > 0.3 { hp = p; break } }\n    guard let p = hp else { continue }\n    var d: [String: Double] = [\"x\": Double(p.location.x) * W, \"y\": (1 - Double(p.location.y)) * H, \"c\": Double(p.confidence)]\n    if let n = pts[.neck], n.confidence > 0.3 { d[\"nx\"] = Double(n.location.x) * W }\n    heads.append(d)\n  }\n  let out: [String: Any] = [\"w\": W, \"h\": H, \"faces\": faces, \"people\": people, \"heads\": heads]\n  let data = try! JSONSerialization.data(withJSONObject: out)\n  return String(data: data, encoding: .utf8)!\n}\n// تتبّع: sb_faces --track x,y,w,h img1 img2 ... (المربع بالبكسل من فوق-يسار على الصورة الأولى)\n// بيطلع سطر لكل صورة: {\"x\",\"y\",\"w\",\"h\",\"c\"} — مكان نفس الشخص بكل فريم (Vision object tracker)\nfunc track(_ box: [Double], _ files: [String]) {\n  let seq = VNSequenceRequestHandler()\n  var last: VNDetectedObjectObservation? = nil\n  for (i, f) in files.enumerated() {\n    guard let img = NSImage(contentsOfFile: f), let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else { print(\"{\\\"error\\\":\\\"image\\\"}\"); continue }\n    let W = Double(cg.width), H = Double(cg.height)\n    if i == 0 {\n      let r = CGRect(x: box[0] / W, y: 1 - (box[1] + box[3]) / H, width: box[2] / W, height: box[3] / H)\n      last = VNDetectedObjectObservation(boundingBox: r)\n      print(\"{\\\"x\\\":\\(box[0]),\\\"y\\\":\\(box[1]),\\\"w\\\":\\(box[2]),\\\"h\\\":\\(box[3]),\\\"c\\\":1}\"); fflush(stdout); continue\n    }\n    guard let prev = last else { print(\"{\\\"error\\\":\\\"lost\\\"}\"); continue }\n    let req = VNTrackObjectRequest(detectedObjectObservation: prev)\n    req.trackingLevel = .accurate\n    do { try seq.perform([req], on: cg) } catch { print(\"{\\\"error\\\":\\\"track\\\"}\"); last = nil; continue }\n    guard let o = req.results?.first as? VNDetectedObjectObservation else { print(\"{\\\"error\\\":\\\"lost\\\"}\"); last = nil; continue }\n    last = o\n    let b = o.boundingBox\n    print(\"{\\\"x\\\":\\(Double(b.minX) * W),\\\"y\\\":\\((1 - Double(b.maxY)) * H),\\\"w\\\":\\(Double(b.width) * W),\\\"h\\\":\\(Double(b.height) * H),\\\"c\\\":\\(o.confidence)}\"); fflush(stdout)\n  }\n}\nlet args = Array(CommandLine.arguments.dropFirst())\nif args.count >= 3 && args[0] == \"--track\" {\n  track(args[1].split(separator: \",\").map { Double($0) ?? 0 }, Array(args.dropFirst(2)))\n} else {\n  for a in args { print(run(a)); fflush(stdout) }\n}\n",
        SB_FACES_VER = "3",
        // بصمة sb_faces_mac الجاهز — لو تغيّر الملف بالريبو لازم تتغيّر هون كمان، وإلا ما بيشتغل الملف النازل
        SB_FACES_SHA = "87c0a52e0029bf9236ad40d4cec8d54335751d915cb33d84f191a10e18dcac68", SB_FACES_URL = "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/bin/sb_faces_mac";
    // ويندوز: كشف الوجوه المدمج بويندوز (WinRT FaceDetector) عبر PowerShell — ما بيحتاج تنزيل شي
    var SB_FACES_PS1 = r.join(n.homedir(), ".subtitlebuilder", "bin", "sb_faces.ps1"),
        SB_FACES_PS1_SRC = "# Subtitle Builder — كشف الوجوه على ويندوز (Windows.Media.FaceAnalysis المدمج بويندوز 10/11). الخرج JSON بالبكسل.\nparam([string]$p)\n$ErrorActionPreference = 'Stop'\ntry {\n  Add-Type -AssemblyName System.Runtime.WindowsRuntime\n  $null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]\n  $null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics.Imaging, ContentType = WindowsRuntime]\n  $null = [Windows.Media.FaceAnalysis.FaceDetector, Windows.Media.FaceAnalysis, ContentType = WindowsRuntime]\n  $asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]\n  function Await($op, [Type]$t) { $task = $asTask.MakeGenericMethod($t).Invoke($null, @($op)); $null = $task.Wait(-1); $task.Result }\n  $f = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync($p)) ([Windows.Storage.StorageFile])\n  $s = Await ($f.OpenAsync([Windows.Storage.FileAccessMode]::Read)) ([Windows.Storage.Streams.IRandomAccessStream])\n  $d = Await ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder])\n  $b = Await ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])\n  $g = [Windows.Graphics.Imaging.SoftwareBitmap]::Convert($b, [Windows.Graphics.Imaging.BitmapPixelFormat]::Gray8)\n  $det = Await ([Windows.Media.FaceAnalysis.FaceDetector]::CreateAsync()) ([Windows.Media.FaceAnalysis.FaceDetector])\n  $faces = Await ($det.DetectFacesAsync($g)) ([System.Collections.Generic.IList[Windows.Media.FaceAnalysis.DetectedFace]])\n  $arr = @()\n  foreach ($x in $faces) { $r = $x.FaceBox; $arr += ('{\"x\":' + $r.X + ',\"y\":' + $r.Y + ',\"w\":' + $r.Width + ',\"h\":' + $r.Height + '}') }\n  Write-Output ('{\"w\":' + $b.PixelWidth + ',\"h\":' + $b.PixelHeight + ',\"faces\":[' + ($arr -join ',') + '],\"people\":[]}')\n} catch { Write-Output ('{\"error\":' + (ConvertTo-Json ([string]$_)) + '}') }\n";
    function sbFacesPs1() {
        try {
            e.mkdirSync(r.dirname(SB_FACES_PS1), { recursive: !0 });
            // BOM حتى PowerShell 5 يقرا العربي بالتعليقات صح
            (!e.existsSync(SB_FACES_PS1) || e.readFileSync(SB_FACES_PS1, "utf8").replace(/^\uFEFF/, "") !== SB_FACES_PS1_SRC) && e.writeFileSync(SB_FACES_PS1, "\uFEFF" + SB_FACES_PS1_SRC, "utf8");
            return SB_FACES_PS1
        } catch (x) { return "" }
    }
    // /usr/bin/swiftc موجود على كل ماك حتى بدون أدوات المطوّر، وتشغيله وقتها بيطلّع نافذة نظام «ثبّت الأدوات» — فمنتأكد إنها مثبّتة فعلاً
    function sbFacesSwiftc() {
        if ("darwin" !== process.platform) return "";
        if (e.existsSync("/Library/Developer/CommandLineTools/usr/bin/swiftc")) return "/Library/Developer/CommandLineTools/usr/bin/swiftc";
        try { var dev = String(a.execFileSync("/usr/bin/xcode-select", ["-p"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 5e3 })).trim(); if (dev && e.existsSync(r.join(dev, "usr", "bin", "swiftc"))) return r.join(dev, "usr", "bin", "swiftc") } catch (x) {}
        return ""
    }
    function sbFacesCur() { try { return e.existsSync(SB_FACES_BIN) && e.readFileSync(SB_FACES_BIN + ".ver", "utf8").trim() === SB_FACES_VER } catch (x) { return !1 } }
    // بيبني الكاشف من المصدر لو في أدوات المطوّر، وإلا بينزّل نسخة جاهزة (ماك M1 وأحدث) — بدون ما يطلب شي من المستخدم
    async function sbFacesBuild(msg) {
        var sc = sbFacesSwiftc(), dir = r.dirname(SB_FACES_BIN), tmpB = SB_FACES_BIN + ".new";
        e.mkdirSync(dir, { recursive: !0 });
        try { e.unlinkSync(tmpB) } catch (x) {}
        // ماك M1 وأحدث: النسخة الجاهزة (بصمتها مثبّتة) أسرع ومش بحاجة أدوات المطوّر — منجرّبها أول
        if ("arm64" === process.arch) {
            msg && msg("جارٍ تنزيل كاشف الأشخاص…");
            try { await sbBinFetch("sb_faces_mac", tmpB, SB_FACES_SHA); e.chmodSync(tmpB, 493) } catch (x) { console.log("[faces] download", x); try { e.unlinkSync(tmpB) } catch (y) {} }
            // نتأكد إنه بيشتغل قبل ما نعتمده
            if (e.existsSync(tmpB)) { var tr = await sbRunErr(tmpB, [], 3e4); tr.err && (console.log("[faces] prebuilt fails", tr.err), e.unlinkSync(tmpB)) }
        }
        if (!e.existsSync(tmpB) && sc) {
            msg && msg("جارٍ تجهيز كاشف الأشخاص (مرة واحدة، حوالي دقيقة)…");
            var sw = r.join(n.tmpdir(), "sb_faces_" + Date.now() + ".swift");
            e.writeFileSync(sw, SB_FACES_SRC, "utf8");
            try { await thumbExec(sc, ["-O", sw, "-o", tmpB], 6e5) } catch (x) { console.log("[faces] swiftc", x) } finally { try { e.unlinkSync(sw) } catch (x) {} }
        }
        if (e.existsSync(tmpB)) { e.renameSync(tmpB, SB_FACES_BIN), e.writeFileSync(SB_FACES_BIN + ".ver", SB_FACES_VER); return }
        if (e.existsSync(SB_FACES_BIN)) return; // نسخة قديمة أحسن من ولا شي
        throw new Error(sc ? "ما انبنى كاشف الأشخاص." : "لازم أدوات المطوّر من آبل (Command Line Tools). افتح Terminal واكتب: xcode-select --install")
    }
    function sbPickPerson(d) {
        var W = +d.w, H = +d.h, ps = (d.people || []).filter(function(q) { return q.h >= H * 0.15 && q.w > 4 });
        if (!W || !H) return null;
        if (!ps.length) {
            // ما في جسم واضح بس في وجه: الوجه الأكبر والأقرب للنص = الراس، والجسم تحته تقريباً
            var fs = (d.faces || []).filter(function(f) { return f.h >= H * 0.05 }), bf = null, bfs = -1;
            fs.forEach(function(f) { var sc = f.h * (1 - 0.7 * Math.min(1, Math.abs(f.x + f.w / 2 - W / 2) / (W / 2))); sc > bfs && (bfs = sc, bf = f) });
            if (!bf) return null;
            return { W: W, H: H, Hd: { l: bf.x, t: bf.y, r: bf.x + bf.w, b: bf.y + bf.h }, S: { l: bf.x - bf.w, t: bf.y, r: bf.x + bf.w * 2, b: Math.min(H, bf.y + bf.h * 6) }, n: 0 }
        }
        var best = null, bs = -1;
        ps.forEach(function(q) {
            var cx = q.x + q.w / 2, sc = q.h * (1 - 0.7 * Math.min(1, Math.abs(cx - W / 2) / (W / 2)));
            sc > bs && (bs = sc, best = q)
        });
        var S = { l: best.x, t: best.y, r: best.x + best.w, b: best.y + best.h }, cx = (S.l + S.r) / 2, Hd = null;
        // وجه جوّا الشخص (بالربع الفوقاني) = الراس بالظبط؛ وإلا نص المربع بأعلاه
        (d.faces || []).forEach(function(f) {
            var fx = f.x + f.w / 2, fy = f.y + f.h / 2;
            !Hd && fx > S.l && fx < S.r && fy > S.t && fy < S.t + (S.b - S.t) * 0.4 && (Hd = { l: f.x, t: f.y, r: f.x + f.w, b: f.y + f.h })
        });
        Hd || (Hd = { l: cx - best.w * 0.22, r: cx + best.w * 0.22, t: S.t, b: S.t + best.h * 0.15 });
        return { W: W, H: H, S: S, Hd: Hd, n: ps.length }
    }
    async function sbDetectPerson(img, msg) {
        if (!img || !e.existsSync(img)) return null;
        if ("win32" === process.platform) {
            var ps1 = sbFacesPs1();
            if (!ps1) return null;
            try {
                var dw = JSON.parse(String(await thumbExec("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps1, img], 6e4)).trim().split(/\r?\n/).pop());
                return dw && !dw.error ? sbPickPerson(dw) : (console.log("[thumb] faces(win)", dw && dw.error), null)
            } catch (x) { console.log("[thumb] faces(win)", x); return null }
        }
        if ("darwin" !== process.platform) return null;
        if (!sbFacesCur()) try { await sbFacesBuild(msg) } catch (x) { console.log("[thumb] faces build", x) }
        if (!e.existsSync(SB_FACES_BIN)) return null;
        try {
            var d = JSON.parse(String(await thumbExec(SB_FACES_BIN, [img], 6e4)).trim().split(/\r?\n/)[0]);
            return d && !d.error ? sbPickPerson(d) : null
        } catch (x) { console.log("[thumb] faces", x); return null }
    }
    async function thumbRun(lines, now, msg, opt) {
        opt = opt || {};
        var tpl = thumbTpl(!1);
        if (!tpl) throw new Error("لم أجد قالب الفوتوشوب — اختره من «تغيير القالب»");
        var g = opt.photo ? await thumbFromFile(opt.photo) : await thumbGrab(msg), fr = { project: g.project };
        // فولدر باسم السيكونس جنب ملف المشروع، والثمبنيل جوّاه بنفس الاسم
        var clean = function(x) { return String(x || "").replace(/[\\\/:*?"<>|]/g, " ").replace(/[\u0640]/g, "").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "").slice(0, 80) },
            seqName = clean(g.seq),
            proj = String(fr.project || ""),
            outDir = r.join(proj ? r.dirname(proj) : r.join(n.homedir(), "Desktop"), seqName || "Thumbnail");
        // مجلد اليوم: الثمبنيل بـ «<المادة>/اكسبورت»
        if (opt.kind && dayDir()) {
            var mc = matCur(opt.kind, opt.url);
            mc.title = opt.title || mc.title || lines.join(" ");
            var tMat = await matDir(mc, MAT_EXPORT).catch(function() { return "" });
            tMat && (outDir = tMat, seqName = clean(mc.title) || seqName)
        }
        var base = seqName || (lines.join(" ").replace(/[\\\/:*?"<>|]/g, " ").replace(/[ـ]/g, "").replace(/\s+/g, " ").trim().slice(0, 60) || "thumbnail"),
            outJpg = thumbDest(r.join(outDir, base + ".jpg"), now);
        outDir = r.dirname(outJpg);
        opt.manual && e.mkdirSync(outDir, { recursive: !0 }); // غير هيك الفولدر بينعمل وقت «طبّق واحفظ»
        // بمجلد المادة: ثمبنيل واحد للمادة ← «طبّق» بيكتب فوقه (مش «… 2.jpg»)
        if (!tMat || opt.manual) for (var k = 2; e.existsSync(outJpg); k++) outJpg = r.join(outDir, base + " " + k + ".jpg");
        var subj = null;
        if (opt.center !== !1) { msg("جارٍ تحديد الشخص الأساسي في اللقطة…"); subj = await sbDetectPerson(g.frame, msg) }
        // المعاينة بس: الـ JPG بينكتب بالـ tmp، وبمكانه الحقيقي لما المستخدم يضغط «طبّق واحفظ»
        return thumbPS({ template: tpl, outJpg: opt.manual ? outJpg : r.join(g.tmp, "draft.jpg"), draft: opt.manual ? "" : outJpg, frame: g.frame, lines: lines, colors: opt.colors || null, now: !!now, manual: !!opt.manual, docName: base, center: opt.center !== !1, subject: subj, frameW: g.dims ? g.dims.W : 0, frameH: g.dims ? g.dims.H : 0 }, g.tmp, msg)
    }
    function thumbPopup(src, hd) {
        THUMB_HD = !!hd;
        // نسخة قبل الفصل: ثمبنيل يوتيوب كان ينحفظ مكان الستوري ← بنرجّعه لمكانه وبنفضّي ذاكرة الستوري (اللقطة كمان كانت انكتبت فوقها)
        try {
            var L9 = JSON.parse(localStorage.getItem("sb.thumblast") || "{}") || {};
            if (/ - يوتيوب( \d+)?\.jpg$/.test(String(L9.jpg || ""))) {
                localStorage.getItem("sb.thumblast.hd") || localStorage.setItem("sb.thumblast.hd", JSON.stringify(L9));
                localStorage.removeItem("sb.thumblast")
            }
        } catch (t) {}
        var old = document.getElementById("thumb-modal"), switching = !!old;
        old && old.remove();
        var box = document.createElement("div");
        box.id = "thumb-modal", box.className = "sbe-overlay", box.setAttribute("dir", "rtl");
        box.innerHTML = '<div class="sbt-card' + (hd ? " sbt-hd" : "") + '" role="dialog" aria-labelledby="th-title">' +
            '<div class="sbe-head"><div><h2 id="th-title">الثمبنيل</h2><p class="muted">اكتب العنوان وحرّك الصورة، ثم احفظ. تبقى النافذة مفتوحة لأي تعديل آخر.</p></div><button type="button" class="sbe-x" id="th-close" title="إغلاق" aria-label="إغلاق">✕</button></div>' +
            '<div class="sbt-body">' +
            '<div class="sbt-seg" role="tablist" aria-label="نوع الثمبنيل"><button type="button" id="th-tb-s" role="tab">📱 ستوري (طولي)</button><button type="button" id="th-tb-h" role="tab">▶️ يوتيوب (عرضي)</button></div>' +
            '<div class="sbt-sec"><div class="sbt-lbl"><b>العنوان</b><span class="muted">سطر لكل شريط، حتى ثلاثة أسطر. الدائرة تبدّل لون الشريط.</span></div>' +
            '<textarea id="th-lines" hidden></textarea><div id="th-rows" class="sbt-rows"></div>' +
            '<div class="th-ver" role="group" aria-label="الهوية"><button id="th-vb" type="button" title="الهوية الرئيسية (أزرق)"><i class="dot"></i>الرئيسية</button><button id="th-vr" type="button" title="هوية «الآن» (أحمر)"><i class="dot"></i>الآن</button><input type="checkbox" id="th-now" hidden></div></div>' +
            '<div id="th-ed" class="sbt-stage">' +
            '<div id="th-pv" class="sbt-pv" tabindex="0" title="اسحب لتحريك الصورة، والعجلة للتكبير، والأسهم للتحريك الدقيق"><img id="th-res" draggable="false" alt="" style="left:0;top:0;width:100%;height:100%;object-fit:cover"><img id="th-fg" draggable="false" alt="" style="display:none;max-width:none"><img id="th-fr" draggable="false" alt="" style="display:none;max-width:none"><div id="th-mk"></div><div id="th-sl"></div><div id="th-pvn"></div></div>' +
            '<div class="sbt-tools"><div class="sbt-tool-h"><b>الصورة</b><span id="th-edn" class="muted"></span></div>' +
            '<div class="sbt-zoom"><button class="pill sbt-ib" id="th-zm" type="button" title="تصغير" aria-label="تصغير">−</button><input type="range" id="th-z" dir="ltr" min="100" max="300" step="1" value="100" aria-label="التكبير"><button class="pill sbt-ib" id="th-zp" type="button" title="تكبير" aria-label="تكبير">+</button><span id="th-zv">100%</span></div>' +
            '<div class="sbt-pad" dir="ltr"><span></span><button class="pill sbt-ib" id="th-up" type="button" title="إلى الأعلى" aria-label="إلى الأعلى">↑</button><span></span><button class="pill sbt-ib" id="th-lt" type="button" title="إلى اليسار" aria-label="إلى اليسار">←</button><button class="pill sbt-ib" id="th-ctr" type="button" title="إرجاع آخر موضع محفوظ" aria-label="إرجاع">↺</button><button class="pill sbt-ib" id="th-rt" type="button" title="إلى اليمين" aria-label="إلى اليمين">→</button><span></span><button class="pill sbt-ib" id="th-dn" type="button" title="إلى الأسفل" aria-label="إلى الأسفل">↓</button><span></span></div>' +
            '<label class="chk" id="th-gdl" title="خطوط الإرشاد (Guides) من قالب الفوتوشوب: حدود الأمان للصورة والنصوص"><input type="checkbox" id="th-gdon"> حدود الأمان</label>' +
            '<div class="sbt-gx"><button class="pill" id="th-gx" type="button" disabled title="صغّر الصورة حتى يظهر فراغ ثم اضغط: يملأ الفوتوشوب الفراغ بالذكاء الاصطناعي (Generative Fill، يستهلك رصيدًا من حساب Adobe). إن تعذّر ذلك يملؤه بـ Content-Aware">🪄 توسيع الصورة</button><button class="pill sbe-ghost" id="th-gxu" type="button" style="display:none" title="إرجاع الصورة كما كانت قبل التوسيع">↩ الأصلية</button></div>' +
            '<div class="sbt-gx"><button class="pill" id="th-er" type="button" disabled title="حدّد منطقة بالسحب على الصورة: إما يحذف اللي فيها (شي زيادة، شعار، شخص) أو يولّد مكانها اللي توصفه — بالذكاء الاصطناعي بالفوتوشوب">🧽 حدّد منطقة (حذف أو توليد)</button></div>' +
            '<div id="th-erbox" class="sbt-er" hidden><span class="muted">اسحب على الصورة لتحديد المنطقة (ممكن أكتر من مربع)</span><input id="th-prm" type="text" dir="rtl" placeholder="اتركه فاضي = حذف. أو اوصف اللي بدك ينحط مكانها"><div class="sbt-gx"><button class="pill primary" id="th-ergo" type="button">🧽 احذف المحدّد</button><button class="pill" id="th-erx" type="button">مسح التحديد</button></div></div>' +
            '<div id="th-vars" class="sbt-vars" hidden><span class="sbt-vars-h">نتائج التوسيع — اختر واحدة:</span><div class="sbt-vars-list"></div></div></div></div>' +
            '<div class="sbt-status"><div id="th-msg" class="sbt-msg" role="status" aria-live="polite"></div><div class="pbar" id="th-bar"><div class="pbar-fill"></div></div></div>' +
            '<div class="sbt-actions"><button class="pill" id="th-prev" type="button" disabled title="ينشئ الثمبنيل في الفوتوشوب لتراه، دون حفظ">👁️ معاينة</button><button class="pill primary" id="th-apply" type="button" disabled>💾 حفظ الثمبنيل</button></div>' +
            '<details class="sbt-more" id="th-more"><summary>المصدر والقالب وخيارات أخرى</summary>' +
            '<div class="sbt-row"><span id="th-picn" class="sbt-grow"></span></div>' +
            '<div class="sbt-row"><button id="th-swap" class="pill" type="button" title="لقطة جديدة من موضع رأس التشغيل في البريمير">📷 لقطة جديدة</button><button id="th-pic" class="pill" type="button" title="بدلًا من لقطة البريمير">🖼️ صورة من الجهاز</button></div>' +
            '<label class="chk"><input type="checkbox" id="th-center" checked> توسيط الشخص تلقائيًا</label>' +
            '<div class="sbt-row"><span id="th-tpl" class="sbt-grow sbt-path"></span><button id="th-tplc" class="link" type="button">تغيير القالب</button></div>' +
            '<div id="th-ff" class="sbt-row"></div>' +
            '<div class="sbt-row"><button id="th-man" class="pill" type="button" title="ينشئ الثمبنيل ويفتحه في الفوتوشوب لتعدّله بيدك">✏️ فتح في الفوتوشوب للتعديل اليدوي</button><button id="th-mansave" class="pill" type="button" style="display:none" title="بعد إنهاء تعديلك في الفوتوشوب: يصدّر JPG منه">💾 حفظ JPG من التعديل</button></div>' +
            '</details></div></div>';
        document.body.appendChild(box);
        // عناصر هالنافذة بس: لو انسكّرت (أو انفتحت نافذة جديدة) والمعاينة لسا شغّالة، التحديثات بتروح على عنصر وهمي بدل ما تضرب خطأ
        var $ = function(x) { return box.querySelector("#" + x) || document.createElement("input") },
            msg = function(t, bad) { var el = $("th-msg"); el.textContent = t || "", el.className = "sbt-msg" + (bad ? " is-err" : /^✔/.test(String(t || "")) ? " is-ok" : "") },
            esc = function(s0) { return String(s0).replace(/[&<>"']/g, function(ch) { return "&#" + ch.charCodeAt(0) + ";" }) },
            showTpl = function() { var t = p("sb.thumbtpl", "") || THUMB_TPL_DEF; $("th-tpl").textContent = "القالب: " + r.basename(t) + (e.existsSync(t) ? "" : " (غير موجود — اختره)") };
        // كبسة برّا النافذة ما بتسكّرها (كانت تضيع الشغل بالغلط) — بس زر ✕
        $("th-close").onclick = function() { box.remove(), thumbCleanup() };
        // تابين فوق: ستوري (طولي) / يوتيوب (عرضي) — كل واحد شغله محفوظ لحاله
        $("th-tb-s").classList.toggle("on", !hd), $("th-tb-h").classList.toggle("on", !!hd);
        $("th-tb-s").setAttribute("aria-selected", String(!hd)), $("th-tb-h").setAttribute("aria-selected", String(!!hd));
        [["th-tb-s", !1], ["th-tb-h", !0]].forEach(function(tb) {
            $(tb[0]).onclick = function() {
                if (!!hd === tb[1]) return;
                if (tb[1] && !THUMB_HD_INFO) try { THUMB_HD_INFO = JSON.parse(localStorage.getItem("sb.thumbhdinfo") || "null") } catch (t) {}
                thumbPopup(src, tb[1])
            }
        });
        $("th-tplc").onclick = function() { thumbTpl(!0), showTpl(), thumbWarm() }, showTpl();
        // القالب بينفتح بالفوتوشوب بالخلفية وهو البريمير عم يصدّر اللقطة
        switching || thumbWarm();
        // خانة لكل سطر + زر لون الشريط جنبها (أبيض ↔ لون المنصة). الخانة نفسها بتوريك النتيجة: أبيض ونص أسود، أو أزرق/أحمر ونص أبيض.
        // الـ textarea المخفية بتضل هي المصدر لباقي الكود (getLines).
        var TC = [null, null, null], tcOf = function(k) { return TC[k] || (k ? "c" : "w") };
        $("th-rows").innerHTML = [0, 1, 2].map(function(k) { return '<div class="sbt-line"><input class="th-ln" data-i="' + k + '" dir="rtl" placeholder="السطر ' + ["الأول", "الثاني", "الثالث"][k] + '" aria-label="السطر ' + (k + 1) + '"><button class="th-cl" data-i="' + k + '" type="button" aria-label="لون شريط السطر ' + (k + 1) + '"></button></div>' }).join("");
        var tcIns = function() { return [].slice.call(box.querySelectorAll("#th-rows .th-ln")) };
        var tcPaint = function() {
            $("th-vb").classList.toggle("on", !$("th-now").checked), $("th-vr").classList.toggle("on", $("th-now").checked);
            var acc = $("th-now").checked ? "#d91615" : "#1046e5", accN = $("th-now").checked ? "أحمر" : "أزرق";
            tcIns().forEach(function(inp) {
                var k = +inp.getAttribute("data-i"), w = "w" === tcOf(k), bt = inp.parentNode.querySelector(".th-cl");
                inp.style.background = w ? "#f2f2f2" : acc, inp.style.color = w ? "#000" : "#fff";
                bt.style.background = w ? "#fff" : acc, bt.title = "لون الشريط: " + (w ? "أبيض (النص أسود)" : accN + " (النص أبيض)") + " — اضغط للتبديل";
            })
        };
        var rowsToTa = function() { $("th-lines").value = tcIns().map(function(x) { return x.value }).join("\n").replace(/\n+$/, "") };
        var taToRows = function() {
            var a0 = $("th-lines").value.split(/\n/).map(function(x) { return x.replace(/\s+/g, " ").trim() }).filter(Boolean);
            a0.length > 3 && (a0 = [a0[0], a0[1], a0.slice(2).join(" ")]);
            tcIns().forEach(function(x, k) { x.value = a0[k] || "" }), rowsToTa()
        };
        var getLines = function() { return $("th-lines").value.split(/\n/).map(function(x) { return x.replace(/\s+/g, " ").trim() }).filter(Boolean) };
        // ألوان الأسطر اللي فيها كلام (بنفس ترتيب getLines). null = متل القالب (ما بنلمس شي)
        var getColors = function() {
            if (!TC.some(Boolean)) return null;
            var out = [];
            tcIns().forEach(function(x, k) { x.value.replace(/\s+/g, "") && out.push(tcOf(k)) });
            return out
        };
        var BUSY = !1, ED = null;
        // ===== 🧽 تحديد منطقة (حذف أو توليد): مربعات بإحداثيات الثمبنيل =====
        var SELM = !1, SELR = [], selDrag = null;
        var selPt = function(ev) { var bb = $("th-pv").getBoundingClientRect(), k = ED.aw / bb.width; return [Math.max(0, Math.min(ED.aw, (ev.clientX - bb.left) * k)), Math.max(0, Math.min(ED.ah, (ev.clientY - bb.top) * k))] };
        var selPaint = function() {
            var sl = $("th-sl"); if (!sl) return;
            sl.innerHTML = "";
            if (!ED) return;
            (selDrag && selDrag.r ? SELR.concat([selDrag.r]) : SELR).forEach(function(q) {
                var d0 = document.createElement("i");
                d0.style.left = 100 * q.l / ED.aw + "%", d0.style.top = 100 * q.t / ED.ah + "%", d0.style.width = 100 * q.w / ED.aw + "%", d0.style.height = 100 * q.h / ED.ah + "%";
                sl.appendChild(d0)
            })
        };
        var selDown = function(ev) { ev.preventDefault(), selDrag = { a: selPt(ev), r: null } };
        var selMove = function(ev) { if (!selDrag || !ED) return; var p0 = selPt(ev), a0 = selDrag.a; selDrag.r = { l: Math.min(a0[0], p0[0]), t: Math.min(a0[1], p0[1]), w: Math.abs(p0[0] - a0[0]), h: Math.abs(p0[1] - a0[1]) }, selPaint() };
        var selUp = function() { var q = selDrag && selDrag.r; selDrag = null, q && q.w > 6 && q.h > 6 && SELR.push(q), selPaint(), selShow && selShow() };
        var selShow = null;
        // أي تعديل بالخانات أو اللون ← المعاينة بتتحدّث لحالها بعد ما توقف كتابة شوي
        var autoT = null, autoPrev = function() {
            clearTimeout(autoT), autoT = setTimeout(function() {
                autoT = null;
                if (!document.body.contains(box)) return;
                if (BUSY || ED && ED.busy) return autoPrev();
                getLines().length && $("th-prev").click()
            }, 1300)
        };
        // تحريك/تكبير الصورة ← معاينة لحالها بعد ما توقف (سريعة: بتمشي على ملف الشغل المفتوح بالفوتوشوب)
        var autoRT = null, autoRect = function() {
            clearTimeout(autoRT), autoRT = setTimeout(function() {
                autoRT = null;
                if (!document.body.contains(box) || !ED) return;
                if (BUSY || ED.busy) return autoRect();
                edMoved() && !edGap() && getLines().length && $("th-prev").click()
            }, 900)
        };
        tcIns().forEach(function(x) { x.addEventListener("input", function() { rowsToTa(), autoPrev() }) });
        // الفوتوشوب بيقيس كل سطر على عرض البوكس الحقيقي، وإذا سطر ما وسع بيعيد التقسيم (مثلاً سطرين ← ٣).
        // بعد كل معاينة/حفظ منرجّع تقسيمه للخانات، عشان اللي مكتوب فوق يكون نفس اللي بالثمبنيل بالزبط.
        var syncSplit = function() {
            var L0 = {};
            try { L0 = JSON.parse(p(TL(), "{}")) || {} } catch (t) {}
            var got = (L0.lines || []).map(function(x) { return String(x).replace(/\s+/g, " ").trim() }).filter(Boolean), cur = getLines();
            // كتبت شي جديد وإنت بتستنى المعاينة ← ما منكتب فوق كلامك (المعاينة الجاية بتتعمل عليه)
            if (autoT || !got.length || got.length > 3 || JSON.stringify(got) === JSON.stringify(cur)) return;
            if (got.length !== cur.length && TC.some(Boolean)) { var lastC = TC[Math.max(0, cur.length - 1)]; TC = [TC[0], got.length > 1 ? TC[1] || lastC : null, got.length > 2 ? lastC : null] }
            tcIns().forEach(function(x, k) { x.value = got[k] || "" }), rowsToTa(), tcPaint();
            msg("↩️ لم يتسع العنوان كما هو، فقسّمه الفوتوشوب على " + got.length + " أسطر — حدّثت الخانات لتطابق الثمبنيل")
        };
        [].forEach.call(box.querySelectorAll("#th-rows .th-cl"), function(bt) { bt.onclick = function() { var k = +bt.getAttribute("data-i"); TC[k] = "w" === tcOf(k) ? "c" : "w", tcPaint(), autoPrev(), msg("🎨 السطر " + (k + 1) + ": " + ("w" === tcOf(k) ? "أبيض" : "ملوّن") + " — ستتحدّث المعاينة بعد لحظة") } });
        $("th-now").addEventListener("change", function() { tcPaint(), autoPrev() }), tcPaint();
        // زرين الهوية: بيغيّروا الخانة المخفية (اللي باقي الكود بيقرأها) وبيعملوا نفس اللي كانت تعمله
        [["th-vb", !1], ["th-vr", !0]].forEach(function(x) { $(x[0]).onclick = function() { $("th-now").checked !== x[1] && ($("th-now").checked = x[1], $("th-now").dispatchEvent(new Event("change"))) } });
        $("th-center").checked = "0" !== p("sb.thumbcenter", "1");
        var photo = "", picShow = function() { $("th-picn").innerHTML = photo ? "الصورة: <b>" + esc(r.basename(photo)) + '</b> <button id="th-picx" class="link" type="button">رجوع إلى لقطة البريمير</button>' : "المصدر: لقطة من موضع رأس التشغيل في البريمير"; photo && ($("th-picx").onclick = function() { photo = "", picShow(), makeDraft() }) };
        // استبدال الصورة: بتنعمل معاينة جديدة فوراً
        $("th-pic").onclick = function() { var pk = b(!1, "اختر صورة للثمبنيل", ["jpg", "jpeg", "png", "tif", "tiff", "webp", "heic", "psd"]); pk && pk[0] && (photo = pk[0], picShow(), makeDraft()) }, picShow();
        var manShow = function() { var M = {}; try { M = JSON.parse(p("sb.thumbman", "{}")) || {} } catch (t) {} $("th-mansave").style.display = M.doc ? "" : "none", M.doc && ($("th-mansave").title = "يصدّر JPG من «" + M.doc + "» المفتوح في الفوتوشوب ← " + r.basename(M.jpg)) };
        manShow();
        $("th-center").onchange = function() { h("sb.thumbcenter", this.checked ? "1" : "0") };
        var showFF = function() {
            var box2 = $("th-ff"), ok = !!ffFind();
            box2.innerHTML = ok ? '<span class="sbt-ok">✔ ffmpeg مثبّت — تُؤخذ اللقطة نظيفة من الفيديو الأصلي</span>' : '<span class="sbt-warn sbt-grow">⚠️ ffmpeg غير مثبّت — ستظهر اللقطة مع العناوين</span><button id="th-ffi" class="pill" type="button">⬇️ تثبيت ffmpeg</button>';
            ok || ($("th-ffi").onclick = async function() {
                var bt = $("th-ffi");
                bt.disabled = !0;
                try {
                    await ffInstall(function(t) { msg(String(t || "").split("\n").pop().slice(0, 120)) }), msg("✔ ثُبّت ffmpeg"), f("✔ ثُبّت ffmpeg", "ok")
                } catch (err) {
                    msg(String(err.message || err), !0), f("تثبيت ffmpeg: " + (err.message || err), "e")
                } finally { showFF() }
            })
        };
        showFF();
        // ffmpeg ناقص ← منفتح «خيارات أخرى» حتى يبيّن زر التثبيت
        ffFind() || ($("th-more").open = !0);
        // من الاقتباس: العنوان من سكربت الاقتباس (نسخة «الآن» مش للاقتباس)
        var qTitle = "quote" === src ? String(i("q-title") && i("q-title").value || c.quote && c.quote.title || "").trim() : "";
        var guessT = "";
        var guessP = (hd && THUMB_HD_INFO ? Promise.resolve({ title: THUMB_HD_INFO.title, lines: THUMB_HD_INFO.lines, now: !1 }) : "quote" === src ? Promise.resolve({ title: qTitle, now: !1 }) : "story" === src ? Promise.resolve({ title: stTitleText(), now: !1 }) : "vg" === src ? Promise.resolve({ title: "", now: !1 }) : thumbGuess()).then(function(g) {
            guessT = g.title || "";
            $("th-lines").value || ($("th-lines").value = g.lines && g.lines.length ? g.lines.slice(0, 3).join("\n") : g.title ? thumbSplit(g.title).join("\n") : ""), $("th-now").checked = !1, taToRows(), tcPaint(); // دايماً اللون الأصلي (الأزرق) — «الآن» بس لما المستخدم يأشّرها بإيده
            g.title || msg("لم أجد عنوانًا في البطاقات — اكتبه في الخانات أعلاه.", !0)
        }, function() { taToRows() });
        // ===== شاشة المعاينة: زوم وتحريك الصورة جوّا الثمبنيل =====
        // المعاينة الحية = اللقطة نفسها بنفس المكان والحجم اللي حطها فيه الفوتوشوب (بكسل الأرتبورد)؛ «حفظ» بيعيد الثمبنيل بالفوتوشوب فوق نفس الـ JPG
        var edCmp = function(o) { return o ? { l: +o.l, t: +o.t, w: +o.w, h: +o.h } : null };
        var busyUI = function() { $("th-bar").classList.toggle("busy", !!(BUSY || ED && ED.busy)) };
        var pvSize = function(aw, ah) {
            // المعاينة على قد المساحة: الستوري ٢٠٠ عرض، واليوتيوب لحد ٤٤٠ (أصغر بالنوافذ الضيقة)
            var room = $("th-ed").clientWidth ? $("th-ed").clientWidth - 22 : 0, bw = aw > ah ? 440 : 200;
            room > 120 && aw > ah && (bw = Math.min(bw, room));
            var bh = Math.round(bw * ah / aw);
            bh > 360 && (bh = 360, bw = Math.round(bh * aw / ah));
            return { bw: bw, bh: bh }
        };
        var edEmpty = function(t) {
            var pv = $("th-pv"), z0 = THUMB_HD ? pvSize(1920, 1080) : pvSize(1080, 1920);
            pv.style.width = z0.bw + "px", pv.style.height = z0.bh + "px", $("th-res").removeAttribute("src"), $("th-fr").style.display = "none", $("th-res").style.display = "none", $("th-mk").innerHTML = "";
            $("th-pvn").textContent = t || (BUSY ? "جارٍ تجهيز الثمبنيل…" : "لا توجد معاينة بعد"), $("th-pvn").className = "is-warn", $("th-edn").textContent = "", $("th-apply").disabled = $("th-prev").disabled = BUSY;
            $("th-gx").disabled = !0, $("th-er").disabled = !0, SELM = !1, SELR = [], busyUI();
            try { edGuides() } catch (t) {}
        };
        var edLast = function() { var L = {}; try { L = JSON.parse(p(TL(), "{}")) || {} } catch (t) {} return L };
        // حدود الأمان: خطوط الإرشاد من القالب، مرسومة كنسبة من الأرتبورد فوق المعاينة (ما بتلمس الصورة ولا بتنحفظ فيها)
        var edGuides = function() {
            var pv = $("th-pv"), gd = box.querySelector("#th-gd");
            gd || (gd = document.createElement("div"), gd.id = "th-gd", pv.appendChild(gd));
            gd.innerHTML = "";
            var on = $("th-gdon") && $("th-gdon").checked, G = null;
            try { G = JSON.parse(p("sb.thumbguides", "null")) } catch (t) {}
            // قبل أول قراءة من القالب: نفس خطوط قالب الثمبنيل المعتمد (مقاسة منه)
            G && G.g && G.g.length || (G = { g: [{ d: "v", f: .0711 }, { d: "v", f: .9255 }, { d: "h", f: .1466 }, { d: "h", f: .7165 }] });
            if (!on || !ED || THUMB_HD) return; // خطوط الأمان هاي للستوري بس
            G.g.forEach(function(q) {
                var l = document.createElement("i"), pc = (100 * Math.max(0, Math.min(1, q.f))).toFixed(3) + "%";
                l.className = "h" === q.d ? "is-h" : "is-v", l.style["h" === q.d ? "top" : "left"] = pc;
                gd.appendChild(l)
            })
        };
        var edDraw = function() {
            busyUI();
            if (!ED) return;
            var k = ED.bw / ED.aw, R = ED.r, fr = $("th-fr");
            fr.style.left = R.l * k + "px", fr.style.top = R.t * k + "px", fr.style.width = R.w * k + "px", fr.style.height = R.h * k + "px";
            // الجزء اللي طلع برّا الثمبنيل: باهت (شبح) عشان تشوفه، والمقصوص ما بيدخل بالنتيجة
            var fg = $("th-fg"), q0 = function(v, lim) { return Math.max(0, v - (lim || 0)) * k + "px" }, lim = .3 * Math.max(ED.aw, ED.ah);
            fr.style.clipPath = "inset(" + [q0(-R.t), q0(R.l + R.w - ED.aw), q0(R.t + R.h - ED.ah), q0(-R.l)].join(" ") + ")";
            fg.src !== fr.src && (fg.src = fr.src), fg.style.left = fr.style.left, fg.style.top = fr.style.top, fg.style.width = fr.style.width, fg.style.height = fr.style.height;
            fg.style.clipPath = "inset(" + [q0(-R.t, lim), q0(R.l + R.w - ED.aw, lim), q0(R.t + R.h - ED.ah, lim), q0(-R.l, lim)].join(" ") + ")";
            var dirty0 = JSON.stringify(R) !== JSON.stringify(ED.saved);
            fg.style.display = dirty0 ? "block" : "none", $("th-pv").classList.toggle("is-out", dirty0);
            $("th-er").disabled = !!ED.busy || BUSY;
            var dirty = JSON.stringify(R) !== JSON.stringify(ED.saved), unsaved = dirty || ED.draft, gap = edGap();
            fr.style.display = dirty ? "block" : "none", $("th-res").style.display = dirty ? "none" : "block", $("th-mk").style.display = dirty ? "none" : "";
            $("th-pvn").textContent = ED.busy ? ("prev" === ED.busy ? "جارٍ تحديث المعاينة…" : "جارٍ الحفظ…") : gap ? "يوجد فراغ — اضغط «🪄 توسيع الصورة» أو كبّر الصورة" : dirty ? "ستتحدّث المعاينة بعد لحظة…" : ED.draft ? "معاينة — لم تُحفظ بعد" : "✔ محفوظ";
            $("th-pvn").className = ED.busy ? "" : unsaved || gap ? "is-warn" : "is-ok";
            $("th-apply").disabled = $("th-prev").disabled = !!ED.busy || BUSY;
            var z = Math.round(R.w / ED.wcov * 100);
            $("th-gx").disabled = !!ED.busy || BUSY || !gap, $("th-gx").classList.toggle("is-hot", gap && !ED.busy);
            $("th-z").value = z, $("th-zv").textContent = z + "%";
            edGuides()
        };
        var edClamp = function() {
            var R = ED.r;
            R.w = Math.max(ED.wmin, Math.min(ED.wmax, R.w)), R.h = R.w / ED.ar;
            // الصورة حرّة: بتقدر تطلع برّا حدود الثمبنيل (تقصّ جزء منها) والفراغ اللي بيظهر بيتعبّى بـ «🪄 توسيع الصورة».
            // الحد الوحيد: يضل ربعها على الأقل ظاهر جوّا الثمبنيل عشان ما تضيع
            var mw = .25 * ED.aw, mh = .25 * ED.ah;
            R.l = Math.max(mw - R.w, Math.min(ED.aw - mw, R.l)), R.t = Math.max(mh - R.h, Math.min(ED.ah - mh, R.t))
        };
        // فراغ حقيقي (بكسلين وأكثر) — أقل من هيك بيختفي بالتقريب وكان التوسيع يفشل «ما في فراغ»
        var edGap = function() { return !!ED && (ED.r.l > 2 || ED.r.t > 2 || ED.r.l + ED.r.w < ED.aw - 2 || ED.r.t + ED.r.h < ED.ah - 2) };
        // الفراغ بيوقف المعاينة/الحفظ بس إذا المستخدم حرّك/كبّر الصورة — إذا هي نفس مكان النسخة الحالية (مثلاً بس غيّر اللون أو العنوان) منعيد الرسم عادي
        var edMoved = function() { return !!ED && JSON.stringify(edCmp(ED.r)) !== JSON.stringify(ED.saved) };
        var edZoom = function(w, cx, cy) {
            if (!ED) return;
            var R = ED.r, f0;
            null == cx && (cx = ED.aw / 2, cy = ED.ah / 2);
            w = Math.max(ED.wmin, Math.min(ED.wmax, w)), f0 = w / R.w;
            R.l = cx - (cx - R.l) * f0, R.t = cy - (cy - R.t) * f0, R.w = w, R.h = w / ED.ar;
            edClamp(), edDraw(), autoRect()
        };
        var edMove = function(dx, dy) { if (!ED) return; ED.r.l += dx, ED.r.t += dy, edClamp(), edDraw(), autoRect() };
        // المقاييس الفسفورية (لاصقة بأول حرف بكل سطر) فوق المعاينة — بس بالمعاينة، الملف المحفوظ بيضل نضيف
        var edMarks = function(L) {
            var mk = $("th-mk");
            mk.innerHTML = "";
            if (!ED || !ED.draft || !L.marks || !L.marks.length) return;
            L.marks.forEach(function(q) {
                var d0 = document.createElement("i");
                d0.style.left = 100 * q.l / ED.aw + "%", d0.style.top = 100 * q.t / ED.ah + "%", d0.style.width = 100 * q.w / ED.aw + "%", d0.style.height = 100 * q.h / ED.ah + "%";
                mk.appendChild(d0)
            })
        };
        var edOpen = async function() {
            var L = edLast(), P0 = L.place;
            if (!L.jpg || !P0 || !(P0.w > 0) || !P0.aw || !L.frame || !e.existsSync(L.frame) || !e.existsSync(L.draft && e.existsSync(L.draft) ? L.draft : L.jpg)) { ED = null, edEmpty(); return }
            var src0 = await thumbPreviewSrc(L.frame);
            if (!src0) { ED = null, edEmpty("المعاينة غير متاحة لهذا النوع من الصور"); return }
            var z0 = pvSize(+P0.aw, +P0.ah);
            ED = { draft: !(!L.draft || !e.existsSync(L.draft)), aw: +P0.aw, ah: +P0.ah, bw: z0.bw, ar: P0.w / P0.h, r: edCmp(P0), saved: edCmp(P0), busy: !1 };
            // wcov = أصغر حجم بيغطي الثمبنيل كامل (١٠٠٪). أصغر منه مسموح — والفراغ بيتعبّى بـ «🪄 توسيع الصورة»
            ED.wcov = Math.max(ED.aw, ED.ah * ED.ar);
            // الفوتوشوب ممكن يكون حاططها أصغر من «أقل زوم» بكسر بكسل — منخلي المحفوظ هو المرجع
            ED.r.w < ED.wcov && ED.r.w > .995 * ED.wcov && (ED.wcov = ED.r.w);
            // أصغر حد: الصورة بتنزل لـ ٤٠٪ من عرض الثمبنيل (فبيبيّن فراغ من الأربع جهات حتى لو اللقطة عريضة 16:9)
            ED.wmin = Math.min(.35 * ED.wcov, .4 * ED.aw), ED.wmax = Math.max(3 * ED.wcov, 2 * ED.r.w);
            $("th-z").min = String(Math.max(1, Math.floor(ED.wmin / ED.wcov * 100))), $("th-z").max = String(Math.round(ED.wmax / ED.wcov * 100));
            $("th-gxu").style.display = L.frameOrig && e.existsSync(L.frameOrig) ? "" : "none";
            var pv = $("th-pv");
            pv.style.width = z0.bw + "px", pv.style.height = z0.bh + "px";
            // المعاينة بتبيّن المقاييس الفسفورية فوقها (أو نسخة _marks القديمة لو موجودة) — المحفوظ بيضل بدونها
            var pvJ = ED.draft ? L.draft : L.jpg, pvM = ED.draft && !L.marks ? String(L.draft).replace(/\.jpe?g$/i, "") + "_marks.jpg" : "";
            $("th-res").src = fileUrl(pvM && e.existsSync(pvM) ? pvM : pvJ) + "?t=" + Date.now(), $("th-fr").src = fileUrl(src0) + "?t=" + Date.now();
            $("th-edn").textContent = "\u2068" + r.basename(L.jpg) + "\u2069", $("th-edn").title = L.jpg;
            edMarks(L), edDraw()
        };
        // بعد ما ترجع المعاينة: لو المستخدم كمّل تحريك وهي شغّالة، منرجّع تحريكه (ما منمسحه) ومنعمل معاينة جديدة
        var edReopen = async function(R0) {
            var mine = ED ? edCmp(ED.r) : null;
            await edOpen();
            ED && mine && R0 && JSON.stringify(mine) !== JSON.stringify(R0) && (ED.r = mine, edClamp(), edDraw(), autoRect())
        };
        (function() {
            var pv = $("th-pv"), drag = null;
            pv.onmousedown = function(ev) { if (!ED) return; if (SELM) return selDown(ev); ev.preventDefault(), pv.focus(), drag = { x: ev.clientX, y: ev.clientY }, pv.classList.add("is-drag") };
            var mv = function(ev) { if (selDrag) return selMove(ev); if (!drag || !ED) return; var k = ED.aw / ED.bw; edMove((ev.clientX - drag.x) * k, (ev.clientY - drag.y) * k), drag = { x: ev.clientX, y: ev.clientY } },
                up = function() { selDrag && selUp(), drag = null, pv.classList.remove("is-drag") };
            box.addEventListener("mousemove", mv), box.addEventListener("mouseup", up), box.addEventListener("mouseleave", up);
            pv.onwheel = function(ev) {
                if (!ED) return;
                ev.preventDefault();
                var bb = pv.getBoundingClientRect(), k = ED.aw / ED.bw;
                edZoom(ED.r.w * (ev.deltaY < 0 ? 1.05 : 1 / 1.05), (ev.clientX - bb.left) * k, (ev.clientY - bb.top) * k)
            };
            var st = function() { return ED ? .03 * ED.aw : 0 };
            // الكيبورد: الأسهم للتحريك (مع Shift أكبر)، + و − للزوم، 0 للرجوع
            pv.onkeydown = function(ev) {
                if (!ED) return;
                var s0 = st() * (ev.shiftKey ? 4 : 1), kk = ev.key, hit = !0;
                "ArrowLeft" === kk ? edMove(-s0, 0) : "ArrowRight" === kk ? edMove(s0, 0) : "ArrowUp" === kk ? edMove(0, -s0) : "ArrowDown" === kk ? edMove(0, s0) : "+" === kk || "=" === kk ? edZoom(1.1 * ED.r.w) : "-" === kk || "_" === kk ? edZoom(ED.r.w / 1.1) : "0" === kk ? (ED.r = edCmp(ED.saved), edDraw()) : hit = !1;
                hit && ev.preventDefault()
            };
            $("th-gdon").checked = "0" !== p("sb.thumbgdon", "1"), $("th-gdon").onchange = function() { h("sb.thumbgdon", this.checked ? "1" : "0"), edGuides() };
            $("th-z").oninput = function() { ED && edZoom(ED.wcov * this.value / 100) };
            $("th-zp").onclick = function() { ED && edZoom(1.1 * ED.r.w) }, $("th-zm").onclick = function() { ED && edZoom(ED.r.w / 1.1) };
            // يمين = الصورة بتتحرك لليمين
            $("th-lt").onclick = function() { edMove(-st(), 0) }, $("th-rt").onclick = function() { edMove(st(), 0) };
            $("th-up").onclick = function() { edMove(0, -st()) }, $("th-dn").onclick = function() { edMove(0, st()) };
            $("th-ctr").onclick = function() { ED && (ED.r = edCmp(ED.saved), edDraw()) };
            var check = function(lines) {
                if (!lines.length) return msg("اكتب العنوان أولًا", !0), !1;
                if (lines.length > 3) return msg("القالب يتسع لثلاثة أسطر فقط", !0), !1;
                return !0
            };
            $("th-apply").onclick = async function() {
                if (BUSY || ED && ED.busy) return;
                var lines = getLines();
                if (!check(lines)) return;
                // لسا ما في معاينة (ما كان في عنوان مثلاً): منعملها أول، وبعدين منحفظ
                if (!ED && (await makeDraft(), !ED)) return;
                if (ED && edGap() && edMoved()) return msg("يوجد فراغ حول الصورة — اضغط «🪄 توسيع الصورة» ليملأه الفوتوشوب، أو كبّرها لتغطي الثمبنيل", !0);
                clearTimeout(autoRT), ED.busy = !0, edDraw();
                var R = edCmp(ED.r), L = edLast();
                // المعاينة المعروضة هي نفسها اللي بدك تحفظها (ما غيّرت لا الصورة ولا العنوان ولا اللون) ← بتنحفظ فوراً
                var asPrev = ED.draft && JSON.stringify(R) === JSON.stringify(ED.saved) && JSON.stringify(lines) === JSON.stringify(L.lines) && JSON.stringify(getColors()) === JSON.stringify(L.colors || null) && !!L.now === $("th-now").checked && L.draft && e.existsSync(L.draft);
                try {
                    var res = asPrev ? await thumbCommitDraft(msg) : await thumbApplyRect({ l: Math.round(R.l), t: Math.round(R.t), w: Math.round(R.w), h: Math.round(R.h) }, msg, { lines: lines, colors: getColors(), now: $("th-now").checked });
                    res.firstSave ? (msg("✔ حُفظ الثمبنيل: " + r.basename(res.jpg) + " (فتحت لك المجلد)"), f("📸 حُفظ الثمبنيل: " + res.jpg, "ok"), telCount("thumb")) : (msg("✔ حُدّث الثمبنيل: " + r.basename(res.jpg)), f("📸 حُدّث الثمبنيل: " + res.jpg, "ok"));
                    syncSplit(), ED.busy = !1, await edReopen(R)
                } catch (err) {
                    msg(String(err.message || err), !0), f("📸 حفظ الثمبنيل: " + (err.message || err), "e"), ED && (ED.busy = !1, edDraw())
                }
            };
            // نتائج التوسيع: صور صغيرة للاختيار، والمختارة بتصير صورة الثمبنيل (معاينة) — بدون توليد جديد
            var showVars = function(list, cur) {
                var row = $("th-vars"), ls = row.querySelector(".sbt-vars-list");
                if (!ls) return;
                if (!list || list.length < 2) { row.hidden = !0, ls.innerHTML = ""; return }
                ls.innerHTML = "", row.hidden = !1;
                list.forEach(function(fp, k) {
                    var bt = document.createElement("button");
                    bt.type = "button", bt.className = "sbt-var" + (fp === cur ? " on" : ""), bt.title = "النتيجة " + (k + 1), bt.setAttribute("aria-label", "النتيجة " + (k + 1));
                    bt.innerHTML = '<img alt="" src="' + fileUrl(fp) + "?t=" + Date.now() + '"><b>' + (k + 1) + "</b>";
                    bt.onclick = async function() {
                        if (BUSY || ED && ED.busy || bt.classList.contains("on")) return;
                        if (!thumbUseVariant(fp)) return msg("ملف النتيجة غير موجود — وسّع الصورة من جديد", !0);
                        [].forEach.call(ls.children, function(x) { x.classList.toggle("on", x === bt) });
                        ED && (ED.busy = "prev", edDraw());
                        // فوراً: النتيجة نفسها بالمعاينة (بدون العنوان) لحد ما يخلص الفوتوشوب
                        var fr0 = $("th-fr");
                        fr0.src = fileUrl(fp) + "?t=" + Date.now(), fr0.style.left = fr0.style.top = "0px", fr0.style.width = fr0.style.height = "100%", fr0.style.display = "block", $("th-res").style.display = "none", $("th-mk").style.display = "none";
                        try {
                            await thumbApplyRect({ l: 0, t: 0, w: Math.round(ED ? ED.aw : 1080), h: Math.round(ED ? ED.ah : 1920) }, msg, { lines: getLines(), colors: getColors(), now: $("th-now").checked, preview: !0 });
                            msg("🪄 النتيجة " + (k + 1) + " — إن أعجبتك اضغط «💾 حفظ الثمبنيل»"), syncSplit(), ED && (ED.busy = !1), await edOpen()
                        } catch (err) {
                            msg(String(err.message || err), !0), ED && (ED.busy = !1, edDraw())
                        }
                    };
                    ls.appendChild(bt)
                })
            };
            // 🪄 توسيع الصورة بـ Generative Fill بالفوتوشوب، وبعدها معاينة على طول
            $("th-gx").onclick = async function() {
                if (BUSY || !ED || ED.busy || !edGap()) return;
                var lines = getLines();
                if (!check(lines)) return;
                clearTimeout(autoRT), ED.busy = "prev", edDraw(), $("th-pvn").textContent = "🪄 جارٍ التوسيع…";
                var R = edCmp(ED.r);
                try {
                    var xr = await thumbExpand({ l: Math.round(R.l), t: Math.round(R.t), w: Math.round(R.w), h: Math.round(R.h) }, Math.round(ED.aw), Math.round(ED.ah), msg, { prompt: String($("th-prm") && $("th-prm").value || "").trim() });
                    showVars(xr.variants, xr.variants && xr.variants[0]);
                    msg("🪄 تم التوسيع — جارٍ تجهيز المعاينة…");
                    await thumbApplyRect({ l: 0, t: 0, w: Math.round(ED.aw), h: Math.round(ED.ah) }, msg, { lines: lines, colors: getColors(), now: $("th-now").checked, preview: !0 });
                    "caf" === xr.how ? (msg("⚠️ " + (xr.gfError || "لم ينجح Generative Fill") + " — فملأت الفراغ بـ Content-Aware (بلا ذكاء اصطناعي). إن لم تعجبك النتيجة اضغط «↩ الأصلية» وجرّب مرة أخرى.", !0), f("🪄 التوسيع: Content-Aware بدل Generative Fill — " + xr.gfError, "w")) : (msg(xr.variants && xr.variants.length > 1 ? "🪄 وُسّعت الصورة — اختر إحدى النتائج تحت المعاينة، ثم اضغط «💾 حفظ الثمبنيل»" : "🪄 هذه الصورة موسّعة — إن أعجبتك اضغط «💾 حفظ الثمبنيل»، أو «↩ الأصلية» للرجوع"), f("🪄 الثمبنيل: وُسّعت الصورة بـ Generative Fill (" + (xr.variants || []).length + " نتائج)", "ok"));
                    syncSplit(), ED.busy = !1, await edOpen()
                } catch (err) {
                    msg(String(err.message || err), !0), f("🪄 توسيع الصورة: " + (err.message || err), "e"), ED && (ED.busy = !1, edDraw())
                }
            };
            // 🧽 المنطقة المحدّدة: حذف (بدون وصف) أو توليد (مع وصف) بالـ Generative Fill — بنفس مسار التوسيع (نتائج ٣ + «↩ الأصلية»)
            selShow = function() {
                $("th-er").classList.toggle("is-hot", SELM), $("th-erbox").hidden = !SELM, $("th-pv").classList.toggle("is-sel", SELM);
                var pr = String($("th-prm").value || "").trim();
                $("th-ergo").textContent = (pr ? "🪄 ولّد بالمنطقة" : "🧽 احذف المحدّد") + (SELR.length ? " (" + SELR.length + ")" : ""), $("th-ergo").disabled = !SELR.length && !edGap();
                selPaint()
            };
            $("th-er").onclick = function() { if (!ED) return; SELM = !SELM, SELM || (SELR = []), selShow(), SELM && msg("🧽 اسحب على الصورة لتحديد المنطقة، ثم اضغط «احذف المحدّد» (أو اكتب وصفًا لما تريده مكانها).") };
            $("th-erx").onclick = function() { SELR = [], selShow() };
            $("th-prm").oninput = function() { selShow() };
            $("th-ergo").onclick = async function() {
                if (BUSY || !ED || ED.busy || !SELR.length && !edGap()) return;
                var lines = getLines();
                if (!check(lines)) return;
                var pr = String($("th-prm").value || "").trim();
                clearTimeout(autoRT), ED.busy = "prev", edDraw(), $("th-pvn").textContent = pr ? "🪄 جارٍ التوليد…" : "🧽 جارٍ الحذف…";
                var R = edCmp(ED.r), sel = SELR.map(function(q) { return { l: Math.round(q.l), t: Math.round(q.t), w: Math.round(q.w), h: Math.round(q.h) } });
                try {
                    var xr = await thumbExpand({ l: Math.round(R.l), t: Math.round(R.t), w: Math.round(R.w), h: Math.round(R.h) }, Math.round(ED.aw), Math.round(ED.ah), msg, { sel: sel, prompt: pr, grow: pr ? 8 : 12, noFallback: !1 });
                    showVars(xr.variants, xr.variants && xr.variants[0]);
                    msg("🧽 تمّ — جارٍ تجهيز المعاينة…");
                    await thumbApplyRect({ l: 0, t: 0, w: Math.round(ED.aw), h: Math.round(ED.ah) }, msg, { lines: lines, colors: getColors(), now: $("th-now").checked, preview: !0 });
                    "caf" === xr.how ? (msg("⚠️ " + (xr.gfError || "لم ينجح Generative Fill") + " — استعملت Content-Aware (بدون ذكاء اصطناعي). إن لم تعجبك النتيجة اضغط «↩ الأصلية».", !0)) : msg("🧽 جاهز — اختر من النتائج إن أردت، ثم «💾 حفظ الثمبنيل»");
                    SELR = [], SELM = !1, syncSplit(), ED.busy = !1, await edOpen(), selShow()
                } catch (err) {
                    msg(String(err.message || err), !0), f("🧽 منطقة الثمبنيل: " + (err.message || err), "e"), ED && (ED.busy = !1, edDraw())
                }
            };
            selShow();
            $("th-gxu").onclick = async function() {
                if (BUSY || ED && ED.busy) return;
                if (!thumbUnexpand()) return msg("لا توجد صورة أصلية للرجوع إليها", !0);
                showVars(null);
                var lines = getLines();
                ED && (ED.busy = "prev", edDraw());
                try {
                    await thumbApplyRect(null, msg, { lines: lines, colors: getColors(), now: $("th-now").checked, preview: !0 });
                    msg("↩ رجعت الصورة الأصلية (معاينة) — اضغط «💾 حفظ الثمبنيل» لتحفظها"), syncSplit(), ED && (ED.busy = !1), await edOpen()
                } catch (err) {
                    msg(String(err.message || err), !0), ED && (ED.busy = !1, edDraw())
                }
            };
            $("th-prev").onclick = async function() {
                if (BUSY || ED && ED.busy) return;
                var lines = getLines();
                if (!check(lines)) return;
                if (!ED) return makeDraft();
                if (ED && edGap() && edMoved()) return msg("يوجد فراغ حول الصورة — اضغط «🪄 توسيع الصورة» ليملأه الفوتوشوب، أو كبّرها لتغطي الثمبنيل", !0);
                clearTimeout(autoRT), ED.busy = "prev", edDraw();
                var R = edCmp(ED.r), t0 = Date.now();
                try {
                    var pr = await thumbApplyRect({ l: Math.round(R.l), t: Math.round(R.t), w: Math.round(R.w), h: Math.round(R.h) }, msg, { lines: lines, colors: getColors(), now: $("th-now").checked, preview: !0 });
                    msg("👁️ المعاينة جاهزة (" + Math.max(1, Math.round((Date.now() - t0) / 1e3)) + " ث) — إن أعجبتك اضغط «💾 حفظ الثمبنيل»" + (pr && pr.note ? " · " + pr.note : "")), syncSplit(), ED.busy = !1, await edReopen(R)
                } catch (err) {
                    msg(String(err.message || err), !0), f("📸 معاينة: " + (err.message || err), "e"), ED && (ED.busy = !1, edDraw())
                }
            }
        })();
        $("th-swap").onclick = function() { photo = "", picShow(), makeDraft() };
        $("th-man").onclick = async function() {
            var lines = getLines();
            if (!lines.length) return msg("اكتب العنوان أولًا", !0);
            if (lines.length > 3) return msg("القالب يتسع لثلاثة أسطر فقط", !0);
            var bt = $("th-man");
            bt.disabled = !0;
            try {
                var res = await thumbRun(lines, $("th-now").checked, msg, { center: $("th-center").checked, photo: photo, manual: !0, kind: src, title: guessT, colors: getColors() });
                msg("✔ فتحت «" + res.doc + "» في الفوتوشوب (" + ($("th-now").checked ? "الأحمر «الآن»" : "الأزرق") + ") — عدّله بيدك، وعند الانتهاء اضغط «💾 حفظ JPG من التعديل»"), manShow()
            } catch (err) {
                msg(String(err.message || err), !0), f("📸 تعديل يدوي: " + (err.message || err), "e")
            } finally { bt.disabled = !1 }
        };
        $("th-mansave").onclick = async function() {
            var bt = $("th-mansave");
            bt.disabled = !0;
            try {
                var res = await thumbSaveManual(msg);
                msg("✔ حُفظ JPG من تعديلك: " + r.basename(res.jpg)), f("📸 الثمبنيل (تعديل يدوي): " + res.jpg, "ok"), telCount("thumb")
            } catch (err) {
                msg(String(err.message || err), !0), f("📸 حفظ التعديل: " + (err.message || err), "e")
            } finally { bt.disabled = !1 }
        };
        // معاينة جديدة (لقطة البريمير أو الصورة المختارة) — بتنعمل لحالها أول ما تنفتح النافذة
        async function makeDraft() {
            if (BUSY) return;
            var lines = getLines();
            if (!lines.length) return msg("اكتب العنوان في الخانات أعلاه، وستظهر المعاينة.", !0);
            if (lines.length > 3) return msg("القالب يتسع لثلاثة أسطر فقط", !0);
            BUSY = !0, ED = null, edEmpty(), $("th-swap").disabled = !0, $("th-pic").disabled = !0;
            try { $("th-vars").hidden = !0 } catch (x) {}
            var failed = !1, t0 = Date.now();
            try {
                var res = await thumbRun(lines, $("th-now").checked, msg, { center: $("th-center").checked, photo: photo, kind: src, title: guessT, colors: getColors() });
                msg("✔ المعاينة جاهزة (" + Math.max(1, Math.round((Date.now() - t0) / 1e3)) + " ث) — حرّك الصورة أو كبّرها أو عدّل العنوان، ثم اضغط «💾 حفظ الثمبنيل»" + (res && res.note ? " · " + res.note : "")), syncSplit()
            } catch (err) {
                failed = !0, msg(String(err.message || err), !0), f("📸 الثمبنيل: " + (err.message || err), "e")
            } finally {
                BUSY = !1, $("th-swap").disabled = !1, $("th-pic").disabled = !1;
                // فشلت المعاينة ← ما منرجّع نعرض آخر ثمبنيل محفوظ (ممكن يكون لمادة تانية وبيبيّن كأنه الثمبنيل خرب)
                failed ? edEmpty("⚠️ لم تُنشأ المعاينة — صحّح المشكلة أعلاه ثم اضغط «👁️ معاينة»") : (await edOpen(), ED || edEmpty())
            }
        }
        edEmpty(), guessP.then(function() { makeDraft() })
    }
    // ===== مجلد شغل اليوم + مجلد لكل مادة =====
    // كل يوم في مجلد بتاريخه (مثلاً 10-12). جوّاه مجلد لكل مادة: «خام 1 - العنوان»، «اقتباس 2 - …»، «فيديوغراف 1 - …»، «قصة قصيرة 1 - …»
    // الفيديوهات اللي بتنزّلها الإضافة ← «فيديو»، والثمبنيل ← «اكسبورت». بدون مجلد يوم: كل شي متل قبل (01_Video جنب المشروع).
    var MAT_K = { vg: "فيديوغراف", raw: "خام", quote: "اقتباس", story: "قصة قصيرة" }, MAT_VIDEO = "فيديو", MAT_EXPORT = "اكسبورت";
    function dayToday() { var d = new Date; return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate() }
    function dayName() { var d = new Date; return d.getDate() + "-" + (d.getMonth() + 1) }
    function dayDir() {
        var d = p("sb.day.dir", "");
        if (d && p("sb.day.date", "") === dayToday() && e.existsSync(d)) return d;
        // يوم جديد وفي مجلد بتاريخ اليوم جنب مجلد آخر يوم (مثلاً 12-12 جنب 10-12) ← هو مجلد اليوم، بدون ما نسأل
        var cand = d ? r.join(r.dirname(d), dayName()) : "";
        if (cand && e.existsSync(cand)) { try { if (e.statSync(cand).isDirectory()) return h("sb.day.dir", cand), h("sb.day.date", dayToday()), setTimeout(function() { try { dayChip(), f("📁 مجلد شغل اليوم: " + cand, "ok") } catch (x) {} }, 0), cand } catch (x) {} }
        return ""
    }
    window.__sbDay = { dir: function() { return dayDir() }, ensure: function(M) { return matEnsure(M) } };
    // قبل البناء: مجلد المادة (فيديو + اكسبورت) بمجلد اليوم. ما في مجلد يوم ← منبّه ومنفتح نافذة اختياره
    async function matEnsure(M) {
        if (!dayDir()) { f("📁 ما في مجلد شغل لليوم، فما رح ينعمل مجلد للمادة (فيديو/اكسبورت). اختاره من «📁 مجلد اليوم» فوق.", "w"); try { i("day-modal") || dayPopup(!0) } catch (x) {} return "" }
        var v = await matDir(M, MAT_VIDEO).catch(function() { return "" });
        await matDir(M, MAT_EXPORT).catch(function() { return "" });
        return v ? r.dirname(v) : ""
    }
    function daySet(d) { h("sb.day.dir", d), h("sb.day.date", dayToday()), dayChip(), f("📁 مجلد شغل اليوم: " + d, "ok") }
    function dayChip() {
        var bt = i("day-open");
        if (!bt) {
            var gear = i("sb-gear"), upd = i("upd-check"), host = gear ? gear.parentNode : upd ? upd.parentNode : null;
            if (!host) return;
            bt = document.createElement("button"), bt.id = "day-open", bt.type = "button", bt.className = "link", bt.style.cssText = "white-space:nowrap", bt.onclick = function() { dayPopup(!0) };
            var ref0 = [i("eng-open"), gear, upd].filter(function(x) { return x && x.parentNode === host })[0] || null;
            host.insertBefore(bt, ref0)
        }
        var d = dayDir();
        bt.textContent = "📁 " + (d ? "\u2066" + r.basename(d) + "\u2069" : "مجلد اليوم"), bt.style.color = d ? "" : "#ffb347", bt.title = d ? "مجلد شغل اليوم: " + d + " — اضغط لتغييره" : "ما اخترت مجلد شغل اليوم"
    }
    async function dayPopup(manual) {
        var old = i("day-modal");
        old && old.remove();
        var last = p("sb.day.dir", ""), parent = last ? r.dirname(last) : "", nm = dayName();
        // أول مرة: منلاقي مجلد الأيام من مكان مشروع البريمير (أول أب اسمه تاريخ متل 10-12)
        if (!parent) try {
            var inf = await m("sb_info"), pp = inf && inf.ok && inf.projectPath ? r.dirname(inf.projectPath) : "";
            for (var up = 0; pp && up < 6; up++, pp = r.dirname(pp)) if (/^\d{1,2}-\d{1,2}$/.test(r.basename(pp))) { parent = r.dirname(pp); break }
        } catch (x) {}
        if (i("day-modal")) return;
        var cand = parent ? r.join(parent, nm) : "", has = cand && e.existsSync(cand);
        var box = document.createElement("div");
        box.id = "day-modal", box.setAttribute("dir", "rtl"), box.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:9999;display:flex;align-items:center;justify-content:center";
        var esc = function(s) { return "\u2068" + String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;") + "\u2069" };
        box.innerHTML = '<div style="background:var(--card);color:#eee;border:1px solid #444;border-radius:10px;padding:16px;width:90%;max-width:420px;box-shadow:0 8px 30px rgba(0,0,0,.5)"><h2 style="margin:0 0 6px;font-size:18px;color:var(--accent-t)">📁 مجلد شغل اليوم</h2><div style="font-size:12px;opacity:.85;margin-bottom:10px;line-height:1.6">كل مادة بتنحفظ بمجلد جوّاه: «خام 1 - العنوان»، «اقتباس 1 - …»، «فيديوغراف 1 - …»، «قصة قصيرة 1 - …».<br>الفيديوهات بتنزل بـ «' + MAT_VIDEO + '» والثمبنيل بـ «' + MAT_EXPORT + '».</div>' + (dayDir() ? '<div style="font-size:12px;margin-bottom:8px">الحالي: <b>' + esc(dayDir()) + "</b></div>" : "") + '<div style="display:flex;flex-direction:column;gap:6px">' + (cand ? '<button id="day-cand" class="pill primary" style="text-align:right">' + (has ? "✔ استخدم «" + esc(nm) + "»" : "➕ اعمل مجلد «" + esc(nm) + "»") + ' <span style="opacity:.75;font-size:11px">جوّا ' + esc(r.basename(parent)) + "</span></button>" : "") + '<button id="day-pick" class="pill' + (cand ? "" : " primary") + '">📂 اختار مجلد اليوم</button><div id="day-msg" style="font-size:12px;min-height:14px;color:#ff6b6b"></div><button id="day-skip" class="link">' + (manual ? "إغلاق" : "ليس الآن") + "</button></div></div>", document.body.appendChild(box);
        var close = function() { box.remove() };
        i("day-skip").onclick = close;
        i("day-cand") && (i("day-cand").onclick = function() {
            try { e.mkdirSync(cand, { recursive: !0 }), daySet(cand), close() } catch (x) { i("day-msg").textContent = "ما قدرت أعمل المجلد: " + x.message }
        });
        i("day-pick").onclick = function() {
            var rr = window.cep.fs.showOpenDialog(!1, !0, "اختار مجلد شغل اليوم", parent || last || r.join(n.homedir(), "Desktop"));
            rr && rr.data && rr.data.length && (daySet(sbStoryDir(rr.data[0])), close())
        }
    }
    // اسم صالح لمجلد
    // عنوان القصة من السكربت بدون الروابط اللي ممكن تكون تحته
    function stTitleText() { return "undefined" != typeof ST && ST.title ? ST.title.filter(function(x) { return !/https?:\/\/|www\.|\.com\//i.test(x) }).join(" ").replace(/\s+/g, " ").trim() : "" }
    function matClean(s) { return String(s || "").replace(/[\\\/:*?"<>|\r\n\t]/g, " ").replace(/[ـ]/g, "").replace(/[\u064B-\u0652\u0655-\u065F\u0670]/g, "").replace(/\s+/g, " ").trim().replace(/[. ]+$/, "").slice(0, 70).trim() } // التشكيل بيطلّع اسم مجلد (مثل «أُ») ما بيقدر بريمير يفتحه على هارد exFAT، فمنشيله من اسم المجلد
    // للمقارنة: بدون تشكيل ومسافات وعلامات
    function matNorm(s) { return String(s || "").replace(/[ً-ٰٟـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/[^؀-ۿA-Za-z0-9]+/g, "").toLowerCase() }
    function matHash(s) { s = String(s || "").replace(/\s+/g, " ").trim().slice(0, 3000); if (!s) return ""; for (var hh = 5381, k = 0; k < s.length; k++) hh = (hh * 33 ^ s.charCodeAt(k)) >>> 0; return "s" + hh.toString(36) }
    function matReg(day) { try { return JSON.parse(e.readFileSync(r.join(day, ".sb_materials.json"), "utf8")) || { items: [] } } catch (x) { return { items: [] } } }
    function matRegSave(day, R) { try { e.writeFileSync(r.join(day, ".sb_materials.json"), JSON.stringify(R, null, 1), "utf8") } catch (x) {} }
    function matNum(s) { var mm = /^\s*([0-9٠-٩]+)/.exec(s || ""); return mm ? +mm[1].replace(/[٠-٩]/g, function(ch) { return ch.charCodeAt(0) - 1632 }) : 0 }
    // المادة الحالية بكل تاب: نوعها + عنوانها (لو معروف) + بصمة السكربت (لما ما في عنوان)
    function matCur(kind, url) {
        var md = kind || { vg: "vg", raw: "raw", quote: "quote", reel: "story" }[p("sb.mode", "vg")] || "vg", t = "", src = "";
        try {
            if ("raw" === md) {
                var cl = (ne.clips || []).filter(function(x) { return url && x.url === url })[0] || null;
                t = cl ? cl.title : "", src = url || ""
            } else if ("quote" === md) t = String(i("q-title") && i("q-title").value || ""), src = String(i("q-text") && i("q-text").value || "");
            else if ("story" === md) t = stTitleText(), src = String(i("st-text") && i("st-text").value || "");
            else src = String(i("text") && i("text").value || "")
        } catch (x) {}
        return { kind: md, title: t, src: src }
    }
    // مجلد المادة (بينعمل لو مش موجود). بيرجّع "" لو ما في مجلد يوم.
    async function matDir(M, sub) {
        var day = dayDir();
        if (!day || !M || !MAT_K[M.kind]) return "";
        if (!matNorm(M.title) && !String(M.src || "").trim()) return "";
        var K = MAT_K[M.kind], R = matReg(day), tk = matNorm(M.title), sk = matHash(M.src), it = null;
        R.items = R.items || [];
        tk && R.items.forEach(function(x) { !it && x.kind === M.kind && x.tkey && (x.tkey === tk || tk.length >= 8 && x.tkey.length >= 8 && (0 === x.tkey.indexOf(tk) || 0 === tk.indexOf(x.tkey))) && (it = x) });
        sk && !it && R.items.forEach(function(x) { !it && x.kind === M.kind && x.skey === sk && (!tk || !x.tkey) && (it = x) });
        if (it) {
            var cur = r.join(day, it.folder);
            // كان بلا عنوان وهلّق صار في عنوان ← منزيده لاسم المجلد (ومنصلّح الروابط بالبريمير)
            if (tk && !it.tkey) {
                var nf = K + " " + it.n + " - " + matClean(M.title), np = r.join(day, nf);
                if (e.existsSync(cur) && !e.existsSync(np)) try { e.renameSync(cur, np), await matRelink(cur, np), it.folder = nf, cur = np } catch (x) { console.log("[mat] rename", x) }
                it.tkey = tk
            }
            sk && !it.skey && (it.skey = sk)
        } else {
            var mx = 0, re = new RegExp("^" + K + "\\s+");
            try { e.readdirSync(day).forEach(function(fn) { re.test(fn) && (mx = Math.max(mx, matNum(fn.replace(re, "")))) }) } catch (x) {}
            R.items.forEach(function(x) { x.kind === M.kind && (mx = Math.max(mx, x.n || 0)) });
            it = { kind: M.kind, n: mx + 1, tkey: tk, skey: sk, folder: K + " " + (mx + 1) + (tk ? " - " + matClean(M.title) : "") }, R.items.push(it);
            f("📁 مادة جديدة: " + it.folder, "ok")
        }
        matRegSave(day, R);
        var out = sub ? r.join(day, it.folder, sub) : r.join(day, it.folder);
        e.mkdirSync(out, { recursive: !0 });
        return out
    }
    // بعد ما تغيّر اسم المجلد: البريمير + المسارات المحفوظة باللوحة بتأشّر عالمكان الجديد
    async function matRelink(a0, b0) {
        try { var rs = await m("sb_relinkPrefix", a0, b0); rs && rs.ok && rs.n && f("🔗 صلّحت " + rs.n + " رابط بالبريمير بعد تغيير اسم المجلد", "ok") } catch (x) {}
        try {
            for (var k = 0; k < localStorage.length; k++) {
                var key = localStorage.key(k);
                if (!/^sb\./.test(key)) continue;
                var v = localStorage.getItem(key);
                v && v.indexOf(a0 + r.sep) >= 0 && localStorage.setItem(key, v.split(a0 + r.sep).join(b0 + r.sep))
            }
            "undefined" != typeof ST && ST.rows && ST.rows.forEach(function(rw) { rw.file && 0 === rw.file.indexOf(a0 + r.sep) && (rw.file = b0 + rw.file.slice(a0.length)) })
        } catch (x) {}
    }
    window.sbMat = { dir: matDir, cur: matCur, day: dayDir }; // للفحص من الـ DevTools
    setTimeout(function() { dayChip(), dayDir() || p("sb.day.asked", "") === dayToday() || (h("sb.day.asked", dayToday()), dayPopup(!1)) }, 400);
    function thumbButton() {
        if (document.getElementById("thumb-open")) return;
        var anchor = i("ref-open") || i("raw-now") || i("raw-build");
        if (!anchor) return;
        var bt = document.createElement("button");
        bt.id = "thumb-open", bt.type = "button", bt.className = "pill", bt.style.cssText = "background:var(--accent-t);color:#111", bt.textContent = "📸 الثمبنيل", bt.onclick = function() { thumbPopup("raw") }, anchor.parentNode.insertBefore(bt, anchor.nextSibling);
        // نفس الثمبنيل بالاقتباس، جنب «ابنِ»
        var qa = i("q-build");
        if (qa && !document.getElementById("thumb-open-q")) {
            var bq = document.createElement("button");
            bq.id = "thumb-open-q", bq.type = "button", bq.className = "pill", bq.style.cssText = "background:var(--accent-t);color:#111", bq.textContent = "📸 الثمبنيل", bq.onclick = function() { thumbPopup("quote") }, qa.parentNode.insertBefore(bq, qa.nextSibling)
        }
    }
    // الفيديوغراف والقصة القصيرة كمان
    function thumbButton2() {
        [["thumb-open-vg", "build", "vg", "ref-open-sub"], ["thumb-open-st", "st-build", "story", "ref-open-st"]].forEach(function(x) {
            var an = i(x[1]);
            if (!an || i(x[0])) return;
            var bt = document.createElement("button");
            bt.id = x[0], bt.type = "button", bt.className = "pill", bt.style.cssText = "background:var(--accent-t);color:#111", bt.textContent = "📸 الثمبنيل", bt.onclick = function() { thumbPopup(x[2]) };
            var after = i(x[3]) || an;
            after.parentNode.insertBefore(bt, after.nextSibling)
        })
    }
    setTimeout(thumbButton, 0), setTimeout(thumbButton2, 0);
    // «نسخة عرضي» (كان اسمه ▶️ يوتيوب) — بالشريط العلوي، ظاهر دايماً بأي تبويب: افتح أي سيكونس طولي واكبسه ←
    // نسخة عرضية 1920×1080 (الطولي ما بيتغيّر) بنفس النصوص، والفيديو بيعبّي الشاشة، وبعدها ثمبنيل يوتيوب العرضي
    function ytButton(tries) {
        if (document.getElementById("yt-open")) return;
        var nav = document.getElementById("modes");
        if (!nav) return void((tries || 0) < 40 && setTimeout(function() { ytButton((tries || 0) + 1) }, 300));
        // سطر لحاله فوق التبويبات — ظاهر بكل التبويبات وما بيزاحم العنوان
        var row = document.createElement("div");
        row.id = "yt-row", row.style.cssText = "display:flex;justify-content:flex-start;margin:0 0 8px";
        nav.parentNode.insertBefore(row, nav);
        var yt = document.createElement("button");
        yt.id = "yt-open", yt.type = "button", yt.className = "pill";
        yt.style.cssText = "background:#d91615;color:#fff;border:0;padding:7px 18px;font-size:14px;white-space:nowrap";
        yt.textContent = "نسخة عرضي";
        // شرح الزر بفقاعة بشكل الإضافة (بدل title العادي) لما يجي الماوس عليه
        var ytTipTxt = {
            ar: "بيحوّل أي سيكونس طولي لنسخة عرضية 1920×1080. افتح السيكونس الطولي واضغط الزر: بينعمل سيكونس جديد بنفس النصوص والعناوين، كل عنصر بمكانه بالشكل العرضي، والفيديو والصور بيعبّوا الشاشة، وبعدها بينفتح ثمبنيل العرضي. السيكونس الطولي الأصلي ما بيتغيّر.",
            en: "Turns any vertical sequence into a 1920×1080 landscape copy. Open the vertical sequence and press: a new sequence is made with the same texts and titles placed for landscape, video and images fill the frame, then the landscape thumbnail opens. The original vertical sequence is not changed."
        }, ytTip = null;
        var ytTipShow = function() {
            var lang = "ar"; try { lang = localStorage.getItem("sb.lang") || "ar" } catch (e) {}
            ytTip || (ytTip = document.createElement("div"), ytTip.id = "yt-tip", ytTip.style.cssText = "position:fixed;z-index:100000;max-width:280px;background:var(--card2,#232833);color:var(--text,#eee);border:1px solid var(--line,#2f3542);border-inline-start:3px solid var(--red,#d91615);border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.6;font-weight:400;box-shadow:0 6px 20px rgba(0,0,0,.45);pointer-events:none;white-space:normal;text-align:start;display:none", document.body.appendChild(ytTip));
            ytTip.setAttribute("dir", "en" === lang ? "ltr" : "rtl"), ytTip.textContent = "en" === lang ? ytTipTxt.en : ytTipTxt.ar, ytTip.style.display = "block";
            var r0 = yt.getBoundingClientRect(), W0 = window.innerWidth, H0 = window.innerHeight, tw = ytTip.offsetWidth, th = ytTip.offsetHeight,
                x0 = Math.max(6, Math.min(W0 - tw - 6, r0.left + r0.width / 2 - tw / 2)), y0 = r0.bottom + 6;
            y0 + th > H0 - 6 && (y0 = Math.max(6, r0.top - th - 6)), ytTip.style.left = x0 + "px", ytTip.style.top = y0 + "px"
        }, ytTipHide = function() { ytTip && (ytTip.style.display = "none") };
        yt.onmouseenter = yt.onfocus = ytTipShow, yt.onmouseleave = yt.onblur = ytTipHide;
        yt.onclick = async function() {
            if (yt.disabled) return;
            ytTipHide(), yt.disabled = !0, yt.textContent = "عم يحوّل…";
            try {
                var res = await m("sb_youtube", "{}");
                if (!res || !res.ok) throw new Error(res && res.error || "ما زبط");
                THUMB_HD_INFO = { title: String(res.src || ""), lines: res.lines || [] };
                try { localStorage.setItem("sb.thumbhdinfo", JSON.stringify(THUMB_HD_INFO)) } catch (t) {}
                f("نسخة عرضي: انعمل «" + res.name + "» (1920×1080)" + (res.log && res.log.length ? " — " + res.log.join("، ") : ""), "ok");
                thumbPopup("raw", !0)
            } catch (err) {
                f("نسخة عرضي: " + (err.message || err), "e"), alert("نسخة عرضي: " + (err.message || err))
            } finally { yt.disabled = !1, yt.textContent = "نسخة عرضي" }
        };
        row.appendChild(yt)
    }
    setTimeout(ytButton, 0);

    // ===== 🔧 المحركات: فحص كل اللي بتحتاجه الإضافة على الجهاز + تنزيل الناقص =====
    var SB_WHISPER_DIR = r.join(n.homedir(), ".cache", "huggingface", "hub", "models--mlx-community--whisper-large-v3-mlx");
    // المحرك منزّل مع تسريع MLX (ماك M1 وأحدث) — غير هيك بيشتغل Whisper العادي ونموذجه بمكان تاني
    function sbEngMlx() { var k = "darwin" === process.platform && K(); return !!k && e.existsSync(r.join(r.dirname(k), "mlx_whisper")) }
    function sbExecOk(bin, args, ms) {
        return new Promise(function(res) {
            try {
                a.execFile(bin, args, { timeout: ms || 2e4 }, function(err, so, se) { res(err ? null : String(so || se || "").trim()) })
            } catch (x) { res(null) }
        })
    }
    function sbPsApp() {
        if ("win32" === process.platform) {
            try {
                var pf = process.env.ProgramFiles || "C:\\Program Files", ad = r.join(pf, "Adobe");
                return (e.readdirSync(ad) || []).filter(function(x) { return /^Adobe Photoshop/i.test(x) && e.existsSync(r.join(ad, x, "Photoshop.exe")) }).sort().pop() || ""
            } catch (x) { return "" }
        }
        if ("darwin" !== process.platform) return "";
        try {
            var hit = (e.readdirSync("/Applications") || []).filter(function(x) { return /^Adobe Photoshop/i.test(x) }).sort().pop();
            return hit ? hit : ""
        } catch (x) { return "" }
    }
    var SB_ENGINES = [{
        id: "ffmpeg", name: "ffmpeg", need: "أساسي", size: "win32" === process.platform ? "~150 ميغا" : "~30 ميغا", use: "قص الفيديو وتحويله لبريمير، واستخراج الصوت للتفريغ، والتقاط صورة الثمبنيل",
        check: async function() { var ff = ffFind(); if (!ff) return { ok: !1 }; var v = await sbExecOk(ff, ["-version"]); return { ok: !0, note: v ? v.split("\n")[0].replace(/^ffmpeg version\s*/i, "").split(" ")[0] : "" } },
        install: function(msg) { return ffInstall(msg) }
    }, {
        id: "ytdlp", name: "yt-dlp", need: "أساسي", size: "~35 ميغا", use: "تنزيل الفيديو من يوتيوب وفيسبوك وإكس وإنستغرام وتيك توك وتيليغرام",
        // بتتحدّث لحالها: كل ٢٤ ساعة بالخلفية، وقبل التنزيل إذا صارلها يومين، ولما يفشل تنزيل بتتحدّث وبتعيد المحاولة
        // أي نسخة شغّالة بتكفي: السريعة (مجلد) أو الملف الواحد أو نسخة النظام — قبل كان يفحص الملف الواحد بس،
        // فلما تكون السريعة موجودة كان التنزيل يخلص «100%» بلا ما ينزّل شي والأداة تضل ❌
        check: async function() {
            var L = [ytFast(), _t, "/opt/homebrew/bin/yt-dlp", "/usr/local/bin/yt-dlp"].filter(function(x) { return x && e.existsSync(x) });
            for (var k = 0; k < L.length; k++) { var v = await sbExecOk(L[k], ["--version"]); if (v) return { ok: !0, note: v + " · تتحدّث تلقائياً كل يوم" } }
            return { ok: !1 }
        },
        install: async function(msg) {
            if ((await this.check()).ok) return;
            msg("جارٍ تنزيل أداة التنزيل…");
            // ملف قديم/خربان موجود بيخلّي Lt يرجع بدون تنزيل — منشيله ومننزّل من جديد
            try { e.existsSync(_t) && e.unlinkSync(_t) } catch (x) {}
            await Lt(!0);
            if ("darwin" === process.platform) try { a.execFileSync("/usr/bin/xattr", ["-d", "com.apple.quarantine", _t], { stdio: "ignore" }) } catch (x) {}
            var v = e.existsSync(_t) ? await sbExecOk(_t, ["--version"]) : "";
            if (!v) throw new Error(e.existsSync(_t) ? "نزلت بس ما اشتغلت — ممكن برنامج حماية حاجبها" : "ما نزلت — تأكد من النت")
        }
    }, {
        id: "python", name: "Python", need: "أساسي للأدوات والنماذج", size: "~25 ميغا", use: "تشغيل محرك التعرّف على الكلام وأداة التتبّع ونماذج المحاذاة",
        // النسخة اللي بتستعملها المحركات (3.11/3.12 أفضل) — مش «آخر إصدار»: الأحدث غالباً ما إله مكتبات torch/mlx جاهزة
        check: async function() {
            var hit = sbPyFind();
            if (hit) return { ok: !0, note: "Python " + hit.ver };
            var other = "win32" === process.platform ? "" : sbPyNewest();
            return { ok: !1, note: other ? "النسخة المثبّتة (" + r.basename(other).replace("python", "") + ") غير متوافقة مع المحركات، وستُنزَّل نسخة 3.12 بجانبها" : "" }
        },
        install: async function(msg) { await sbPyGet(msg) }
    }, {
        id: "engine", dep: ["python"], name: "محرك التعرّف على الكلام (Whisper / stable-ts)", need: "أساسي للمطابقة والاقتباس", size: "win32" === process.platform ? "~2.6 غيغا" : "~1.3 غيغا", use: "يستمع إلى الفيديو ويحدّد توقيت كل كلمة، لمطابقة الفيديوغراف وترجمة الاقتباس",
        check: async function() {
            this.lastSt = null;
            var k = K(); if (!k) return { ok: !1 };
            var mlx = e.existsSync(r.join(r.dirname(k), "mlx_whisper"));
            // وجود الملف ما بيكفي: لو التثبيت انقطع أو بايثون انحدّث بتضل stable-ts موجودة وما بتشتغل. منجرّب نستورد المكتبة (مرة بالجلسة)
            if (!window.__sbEngRan) {
                var py = r.join(r.dirname(k), "win32" === process.platform ? "python.exe" : "python"), v = await sbExecOk(py, ["-c", "import stable_whisper"], 9e4);
                if (null === v) return this.lastSt = { ok: !1, broken: !0, note: "المحرك مثبّت لكنه لا يعمل، اضغط «إعادة التثبيت»" };
                window.__sbEngRan = !0
            }
            return { ok: !0, note: mlx ? "مع تسريع MLX" : "" }
        },
        install: async function(msg) {
            if (c.busy) throw new Error("الإضافة مشغولة بمهمة أخرى، انتظر انتهاءها ثم أعد المحاولة.");
            var force = !!(this.lastSt && this.lastSt.broken);
            msg("جارٍ تثبيت المحرك (قد يستغرق ٥–١٠ دقائق)…");
            c.busy = !0, ut();
            try { await ttCore(msg, force) } finally { c.busy = !1, ut() }
        }
    }, {
        id: "whisper", kind: "ai", dep: ["engine", "ffmpeg"], name: "نموذج اللغة Whisper large-v3", need: "أساسي للمطابقة والاقتباس", size: "~3 غيغا", use: "النموذج الذي يتعرّف على الكلام، ويُنزَّل مرة واحدة",
        check: async function() {
            // ويندوز: Whisper العادي بيحفظ النموذج بـ ~/.cache/whisper
            // لازم الملف الكبير نفسه (~3 غيغا) يكون كامل، مش بس المجلد
            // ماك Intel (أو لما MLX ما انركّب): Whisper العادي متل ويندوز — النموذج بـ ~/.cache/whisper
            if (!sbEngMlx()) { var wf = r.join(n.homedir(), ".cache", "whisper", "large-v3.pt"), ws = 0; try { ws = e.statSync(wf).size } catch (x) {} return { ok: ws > 2.8e9, note: ws && ws <= 2.8e9 ? "اكتمل جزء من التنزيل فقط، اضغط «تنزيل» لإكماله" : "" } }
            var wb = sbWeightBytes(SB_WHISPER_DIR); return { ok: wb > 2e9, note: wb && wb <= 2e9 ? "اكتمل جزء من التنزيل فقط، اضغط «تنزيل» لإكماله" : "" }
        },
        install: async function(msg) {
            var k = K();
            if (!k) throw new Error("نزّل محرك التعرّف على الكلام أولاً.");
            var ff = ffFind();
            if (!ff) throw new Error("نزّل ffmpeg أولاً.");
            var tmp = r.join(n.tmpdir(), "sb_warm_" + Date.now()), wav = tmp + ".wav", js = tmp + ".json";
            await thumbExec(ff, ["-v", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=16000:cl=mono", "-t", "1", wav], 3e4);
            msg("جارٍ تنزيل نموذج اللغة (~3 غيغا)، وقد يستغرق بضع دقائق…");
            try { await nt(k, wav, null, js, "large-v3", function(pc) { msg("جارٍ تنزيل نموذج اللغة… " + pc) }, sbEngMlx(), null, 36e5, "auto") } finally {
                try { e.unlinkSync(wav), e.unlinkSync(js) } catch (x) {}
            }
        }
    }, {
        id: "mms", kind: "ai", vgOnly: !0, dep: ["python"], name: "نموذج المحاذاة الدقيقة (Meta MMS)", need: "اختياري", size: "~2.3 غيغا", use: "توقيت أدق للكلمات في الفيديوغراف",
        check: async function() { var py = mmsPaths().python; if (!e.existsSync(py)) return { ok: !1, note: "darwin" === process.platform ? "" : "التنزيل التلقائي متاح على الماك فقط" }; return { ok: null !== await sbExecOk(py, ["-c", "import torch, torchaudio, uroman, soundfile"], 6e4) } },
        install: function() { return installMMS() }, macInstall: !0
    }, {
        id: "qwear", kind: "ai", dep: ["python", "ffmpeg"], size: "win32" === process.platform ? "~5 غيغا" : "~8 غيغا", name: "الأذن الثانية (Qwen3-ASR)", need: "win32" === process.platform ? "اختياري للاقتباس" : "للاقتباس", use: "يستمع إلى كلام ضيف الاقتباس مرة ثانية ويقارنه بنتيجة Whisper، فيصحّح أخطاء التفريغ ويحدّد المواضع غير المؤكدة للمراجعة" + ("win32" === process.platform ? " (أبطأ على المعالج)" : ""),
        check: async function() { return { ok: qwReady() } },
        install: function(msg) { return qwInstall(msg) }
    }, {
        id: "faces", kind: "ai", size: "~1 ميغا", name: "win32" === process.platform ? "كاشف الوجوه (Windows)" : "كاشف الأشخاص (macOS Vision)", need: "للثمبنيل وتتبّع الوجه في الاقتباس", use: "عند وجود أكثر من شخص في اللقطة، يحدّد المتحدث ويضعه في منتصف الكادر",
        check: async function() {
            if ("win32" === process.platform) return { ok: !!sbFacesPs1(), note: "مدمج في ويندوز 10/11 (للوجوه فقط)" };
            return sbFacesCur() ? { ok: !0 } : e.existsSync(SB_FACES_BIN) ? { ok: !1, note: "تتوفر نسخة أحدث، اضغط «تنزيل»" } : { ok: !1, note: "arm64" === process.arch || sbFacesSwiftc() ? "" : "يتطلب أدوات المطوّر من آبل: xcode-select --install" }
        },
        install: function(msg) { return sbFacesBuild(msg) }, macInstall: !0
    }, {
        id: "track", dep: ["python"], name: "أداة التتبّع (OpenCV)", need: "أساسي للتتبّع", size: "~80 ميغا", use: "تتبّع العناصر وتثبيت حركة الكاميرا",
        check: async function() { var N = window.__sbNetEng; if (!N) return { ok: !1, note: "افتح تبويب «شبكات» مرة ثم عد إلى هنا" }; return { ok: !!await N.check() } },
        install: async function(msg) {
            var N = window.__sbNetEng;
            if (!N) throw new Error("افتح تبويب «شبكات» مرة ثم عد إلى هنا.");
            msg("جارٍ تثبيت أداة التتبّع (OpenCV ~50 ميغا)…");
            if (!await N.install()) throw new Error("لم يكتمل تثبيت أداة التتبّع، والتفاصيل في تبويب «شبكات».")
        }
    }, {
        id: "ps", name: "Adobe Photoshop", need: "للثمبنيل", use: "بناء الثمبنيل من القالب",
        check: async function() { var ps = sbPsApp(); return { ok: !!ps, note: ps.replace(/^Adobe Photoshop\s*/i, "") } }
    }, {
        id: "gemini", kind: "key", name: "مفتاح Gemini", need: "اختياري", use: "الفحص الذكي للاقتباس: يستمع إلى الصوت ويقارنه بالترجمة",
        field: "sb.geminikey", fieldPh: "الصق مفتاح Gemini API هنا",
        check: async function() { return { ok: !!String(p("sb.geminikey", "")).trim(), note: String(p("sb.geminikey", "")).trim() ? "محفوظ" : "" } }
    }];
    // قياس نسبة التنزيل من حجم اللي انكتب عالقرص (للأدوات اللي ما بتطبع نسبة)
    var SB_ENG_SIZE = {
        ytdlp: function() { return [_t, "win32" === process.platform ? 18e6 : 36e6] },
        engine: function() { return [r.join(n.homedir(), "collectpro-env"), "win32" === process.platform ? 2.6e9 : 1.35e9] },
        whisper: function() { return sbEngMlx() ? [SB_WHISPER_DIR, 3.08e9] : [r.join(n.homedir(), ".cache", "whisper"), 3.09e9] },
        // المكتبات (~1.6 غيغا) + نموذج السمع والتوقيت (ماك ~6.3 غيغا، ويندوز ~3.6)
        qwear: function() { var P = qwPaths(); return [[P.venv, r.dirname(P.asr)], "win32" === process.platform ? 5.2e9 : 7.9e9] }
    };
    // التنزيلات ما بتضل تستنى النت للأبد: pip و Hugging Face بيعيدوا المحاولة لحالهم بعد دقيقة
    try { process.env.PIP_DEFAULT_TIMEOUT = process.env.PIP_DEFAULT_TIMEOUT || "60", process.env.PIP_RETRIES = process.env.PIP_RETRIES || "8", process.env.HF_HUB_DOWNLOAD_TIMEOUT = process.env.HF_HUB_DOWNLOAD_TIMEOUT || "60", process.env.HF_HUB_ETAG_TIMEOUT = process.env.HF_HUB_ETAG_TIMEOUT || "30" } catch (x) {}
    async function sbDirBytes(fp) {
        var fsp = require("fs").promises, tot = 0;
        async function walk(x, d) {
            var st; try { st = await fsp.lstat(x) } catch (e0) { return }
            if (st.isFile()) return void(tot += st.size);
            if (!st.isDirectory() || d > 12) return;
            var L = []; try { L = await fsp.readdir(x) } catch (e1) {}
            for (var k = 0; k < L.length; k++) await walk(r.join(x, L[k]), d + 1)
        }
        for (var q = [].concat(fp), k = 0; k < q.length; k++) await walk(q[k], 0);
        return tot
    }
    // ترتيب التنزيل حسب الأولوية: مدير البرامج ← Python ← ffmpeg ← yt-dlp ← المحرك ← النموذج ← الباقي
    var SB_ENGINE_ORDER = ["python", "ffmpeg", "ytdlp", "engine", "whisper", "track", "faces", "ps", "mms", "qwear", "gemini"];
    // ماك: أحدث python3.X منزّل (لنعرض إصداره)
    function sbPyNewest() {
        var best = "", bv = 0;
        ["/opt/homebrew/bin", "/usr/local/bin"].forEach(function(d) { try { e.readdirSync(d).forEach(function(f0) { var m0 = /^python3\.(\d+)$/.exec(f0); m0 && +m0[1] >= 10 && +m0[1] > bv && (bv = +m0[1], best = r.join(d, f0)) }) } catch (x) {} });
        return best
    }
    async function sbEnginesStatus() {
        var list = SB_ENGINES.filter(function(x) { return (!x.mac || "darwin" === process.platform) && (!x.win || "win32" === process.platform) }), out = [];
        list.sort(function(a, b) { return SB_ENGINE_ORDER.indexOf(a.id) - SB_ENGINE_ORDER.indexOf(b.id) });
        for (var k = 0; k < list.length; k++) {
            var st;
            try { st = await list[k].check() } catch (x) { st = { ok: !1, note: String(x.message || x) } }
            if (list[k].vgOnly && !st.ok && !sbUsesVg()) continue; // أداة فيديوغراف وهو ما بيستعمله
            out.push({ eng: list[k], st: st })
        }
        return out
    }
    // ===== نافذة «الأدوات والنماذج»: قائمة مرتبة بهوية الأداة (الكلاسات بـ css/style.css تحت .sbe-) =====
    function sbEngOpt(eng) { return /اختياري/.test(eng.need) }
    function sbEngCanInstall(eng) { return !!eng.install && (!eng.macInstall || "darwin" === process.platform) }
    // ناقص «أساسي» = لازم ينزل ومنقدر ننزّله أو نعطي طريقة يدوية (فوتوشوب مثلاً بس معلومة — ما منحسبه ناقص)
    function sbEngNeeded(rw) { return !rw.st.ok && !sbEngOpt(rw.eng) && (sbEngCanInstall(rw.eng) || !!rw.eng.manual || !!rw.eng.field) }
    function sbEsc2(t) { return String(null == t ? "" : t).replace(/[&<>"]/g, function(ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch] }) }
    function sbEnginesPopup() {
        var old = document.getElementById("eng-modal");
        old && old.remove();
        var box = document.createElement("div");
        box.id = "eng-modal", box.className = "sbe-overlay", box.setAttribute("dir", "rtl");
        box.innerHTML = '<div class="sbe-card" role="dialog" aria-labelledby="sbe-title">' +
            '<div class="sbe-head"><div><h2 id="sbe-title">الأدوات والنماذج</h2><p class="muted">كل ما تحتاجه الإضافة على هذا الجهاز. لكل عنصر ناقص زر تنزيل، والتثبيت تلقائي ولا يتطلب كلمة سر.</p></div><button type="button" class="sbe-x" id="eng-close" title="إغلاق" aria-label="إغلاق">✕</button></div>' +
            '<div class="sbe-sum" id="eng-sum"><div class="muted">جارٍ فحص الجهاز…</div></div>' +
            '<div id="eng-list" class="sbe-list"></div>' +
            '<div id="eng-msg" class="sbe-msg" aria-live="polite"></div>' +
            '<div class="sbe-foot"><button type="button" id="eng-re" class="pill">↻ إعادة الفحص</button><button type="button" id="eng-close2" class="pill sbe-ghost">إغلاق</button></div></div>';
        document.body.appendChild(box);
        // النافذة ممكن تتسكّر وهي لسا بتفحص أو بتنزّل: بعدها منكتب على عنصر وهمي بدل ما يطلع خطأ
        var $ = function(x) { return box.isConnected && document.getElementById(x) || (x === "eng-all" ? null : document.createElement("div")) },
            busy = !1, rows = [], byId = {},
            // التقدّم: الأداة الحالية (من رسالتها أو من حجم اللي نزل) + «جاري ٢ من ٥»
            P = { i: 0, n: 0, pc: null, name: "", ix: -1, got: "", line: "" },
            bar = function() {
                // شريط الأداة الشغّالة جوّا سطرها
                if (P.ix > -1) {
                    var el = $("eng-prog-" + P.ix), one = null == P.pc ? null : Math.max(0, Math.min(100, P.pc));
                    el.innerHTML = busy && P.name ? '<div class="sbe-prow"><span>' + sbEsc2(P.got || P.line || "جارٍ التنزيل…") + "</span><b>" + (null == one ? "" : one + "%") + '</b></div><div class="pbar' + (null == one ? " busy" : "") + '"><div class="pbar-fill" style="width:' + (null == one ? "" : one + "%") + '"></div></div>' : ""
                }
                // وبالملخص فوق: الكل
                var sm = $("eng-sum-run");
                if (busy && P.n > 1) {
                    var all = Math.round(100 * ((P.i - 1) + (P.pc || 0) / 100) / P.n);
                    sm.innerHTML = '<div class="sbe-prow"><span>جارٍ ' + P.i + " من " + P.n + ": " + sbEsc2(P.name) + "</span><b>" + all + '%</b></div><div class="pbar"><div class="pbar-fill" style="width:' + all + '%"></div></div>'
                } else sm.innerHTML = ""
            },
            msg = function(t, bad) {
                var line = String(t || "").split("\n").pop(), mp = /(\d{1,3}(?:\.\d+)?)\s*%/.exec(line);
                mp && +mp[1] <= 100 && (P.pc = Math.round(+mp[1]));
                P.line = line.replace(/\s*\(?\d{1,3}(?:\.\d+)?\s*%\)?\s*$/, "").slice(0, 120);
                var m0 = $("eng-msg");
                m0.textContent = line.slice(0, bad ? 500 : 160), m0.className = "sbe-msg" + (bad ? " is-err" : line ? " is-ok" : ""), bar()
            },
            // بيشغّل تنزيل أداة وهو بيقيس النسبة من الحجم إذا الأداة ما بتطبع نسبة
            runOne = async function(rw, i, n) {
                if (window.__sbEngRunning) throw new Error("يوجد تنزيل قيد التشغيل في الخلفية («" + window.__sbEngRunning + "»)، انتظر انتهاءه.");
                window.__sbEngRunning = rw.eng.name;
                P = { i: i, n: n, pc: null, name: rw.eng.name, ix: rows.indexOf(rw), got: "", line: "" };
                var rowEl = $("eng-row-" + P.ix);
                rowEl.classList && rowEl.classList.add("is-run");
                var b0 = rowEl.querySelector && rowEl.querySelector(".sbe-act button");
                b0 && (b0.disabled = !0, b0.textContent = "جارٍ…");
                bar();
                var sz = SB_ENG_SIZE[rw.eng.id] && SB_ENG_SIZE[rw.eng.id](), base = sz ? await sbDirBytes(sz[0]) : 0, tm = null;
                var m0 = msg; msg = function(t, bad) { var keep = P.pc; m0(t, bad), sz && (P.pc = keep, bar()) }; // النسبة من الحجم الكلي، مش من نسبة كل ملف صغير
                var walking = !1;
                sz && (tm = setInterval(async function() {
                    if (walking) return; walking = !0;
                    var got = await sbDirBytes(sz[0]) - base; walking = !1;
                    got > 0 && (P.pc = Math.min(99, Math.round(100 * got / sz[1])), P.got = "تم تنزيل " + sbMB(got) + " من ~" + sbMB(sz[1]), bar())
                }, 3000));
                // مراقب التعليق: أي برنامج بيشغّله التنزيل (pip / brew / Python / النموذج) منسجّله، وكل ما يطبع شي أو يكبر
                // الحجم = في حركة. ٤ دقايق بلا حركة (٦ للمحرك) ← منسكّره ومنعيد المحاولة (لحد ٣ مرات، بيكمّل من وين وقف)
                var kids = [], sp0 = a.spawn, ef0 = a.execFile, live = Date.now(), lastGot = 0, stalled = !1, dog = null,
                    poke = function() { live = Date.now() },
                    track = function(ch) { try { kids.push(ch), ch.stdout && ch.stdout.on("data", poke), ch.stderr && ch.stderr.on("data", poke) } catch (x) {} return ch };
                // بس البرامج اللي ممكن تكون من التثبيت — مش التنزيلات وTelegram والكيبورد وكروم، ولا سكربتات بايثون شغّالة
                // بنفس الوقت (التتبّع، الأذن التانية، المحاذاة: بتشتغل بملف .py والتثبيت ما بيشغّل ملفات .py أبداً)
                var notMine = function(cmd, args) { return /(yt-dlp|ffmpeg|ffprobe|(^|[\/\\])tdl(\.exe)?$|sbtg|sbkeys|chrome|(^|[\/\\])open$|explorer)/i.test(String(cmd || "")) || Array.isArray(args) && args.some(function(x) { return /\.py$/i.test(String(x)) }) };
                a.spawn = function() { var ch = sp0.apply(a, arguments); return notMine(arguments[0], arguments[1]) ? ch : track(ch) }, a.execFile = function() { var ch = ef0.apply(a, arguments); return notMine(arguments[0], arguments[1]) ? ch : track(ch) };
                var m1 = msg; msg = function(t, bad) { poke(), m1(t, bad) };
                var LIMIT = window.__sbStallMs || ("engine" === rw.eng.id ? 6 : 4) * 6e4;
                dog = setInterval(function() {
                    P.got && P.got !== lastGot && (lastGot = P.got, poke());
                    if (Date.now() - live < LIMIT || stalled) return;
                    stalled = !0, f("🔧 " + rw.eng.name + ": توقّف " + Math.round(LIMIT / 6e4) + " دقائق دون تقدّم، ستُعاد المحاولة", "w");
                    kids.forEach(function(ch) { try { ch.kill("SIGKILL") } catch (x) {} })
                }, 15e3);
                try {
                    for (var att = 1; ; att++) {
                        stalled = !1, poke();
                        try { await rw.eng.install(msg); break }
                        catch (err) {
                            if (!stalled || att >= 3) throw stalled ? new Error("توقّف التنزيل " + att + " مرات، جرّب اتصالاً آخر أو أعد المحاولة لاحقاً") : err;
                            m0("توقّف التنزيل، جارٍ إعادة المحاولة (" + (att + 1) + " من 3) من حيث توقّف…")
                        }
                    }
                    // ما منكتب ١٠٠٪ إلا إذا الفحص أكّد إنها فعلاً صارت موجودة وشغّالة
                    var ck = await rw.eng.check(); rw.st = ck;
                    if (!ck.ok) throw new Error("لم يكتمل تثبيت «" + rw.eng.name + "»" + (ck.note ? "، " + ck.note : "") + ". راجع السجل أو اضغط «إعادة الفحص»");
                    P.pc = 100, bar()
                } finally { tm && clearInterval(tm), clearInterval(dog), a.spawn = sp0, a.execFile = ef0, msg = m0, window.__sbEngRunning = "" }
            },
            depMiss = function(rw) { return (rw.eng.dep || []).filter(function(d) { return byId[d] && !byId[d].st.ok }).map(function(d) { return byId[d].eng.name })[0] || "" },
            rowHtml = function(rw, ix) {
                var E = rw.eng, ok = !!rw.st.ok, opt = sbEngOpt(E), can = sbEngCanInstall(E), dm = depMiss(rw),
                    st = ok ? "is-ok" : sbEngNeeded(rw) ? "is-miss" : "is-opt", info = !can && !E.manual && !E.field,
                    kind = { ai: "نموذج ذكاء اصطناعي", key: "مفتاح لنموذج سحابي", file: "ملف" }[E.kind] || "أداة",
                    act = "";
                if (E.field) act = '<span class="sbe-key"><input type="password" data-field="' + ix + '" placeholder="' + sbEsc2(E.fieldPh) + '" dir="ltr"><button type="button" class="sbe-btn" data-fsave="' + ix + '">حفظ</button></span>';
                else if (!ok && E.manual) act = '<button type="button" class="sbe-btn sbe-line" data-copy="' + ix + '">' + (/^ms-windows-store:|^https?:/.test(E.manual) ? "↗ صفحة التنزيل" : "نسخ أمر التنزيل") + "</button>";
                else if (can && rw.st.broken) act = '<button type="button" class="sbe-btn sbe-warn" data-eng="' + ix + '">إعادة التثبيت</button>';
                else if (can && !ok) act = dm ? '<button type="button" class="sbe-btn sbe-wait" disabled title="يُنزَّل بعد «' + sbEsc2(dm) + '»">بعد ' + sbEsc2(dm.split(" (")[0]) + "</button>" : '<button type="button" class="sbe-btn" data-eng="' + ix + '">⬇ تنزيل' + (E.size ? '<small>' + sbEsc2(E.size) + "</small>" : "") + "</button>";
                else if (ok) act = '<span class="sbe-ready">جاهز</span>';
                else if (!can && E.install && E.macInstall) act = '<span class="sbe-na">على الماك فقط</span>';
                else if (info) act = '<span class="sbe-na">غير مثبّت</span>';
                return '<div class="sbe-row ' + st + '" id="eng-row-' + ix + '"><div class="sbe-ic" aria-hidden="true">' + (ok ? "✓" : "is-miss" === st ? "!" : "–") + "</div>" +
                    '<div class="sbe-main"><div class="sbe-name">' + sbEsc2(E.name) + ' <span class="sbe-tag' + (opt || info ? "" : " sbe-tag-req") + '">' + sbEsc2(opt ? "اختياري" : info ? E.need : "أساسي") + '</span></div>' +
                    '<div class="sbe-desc">' + sbEsc2(E.use) + "</div>" +
                    '<div class="sbe-meta">' + sbEsc2(kind) + (E.size ? " · " + sbEsc2(E.size) : "") + (rw.st.note ? ' · <span class="sbe-note">' + sbEsc2(rw.st.note) + "</span>" : "") + "</div>" +
                    '<div class="sbe-prog" id="eng-prog-' + ix + '"></div></div>' +
                    '<div class="sbe-act">' + act + "</div></div>"
            };
        // التسكير وقت التنزيل ما بيوقفه: بيكمّل بالخلفية، ولما ترجع تفتح النافذة بتلاقيه شغّال (وما بيبلّش تنزيل تاني فوقه)
        var close = function() { box.remove() };
        box.onclick = function(ev) { ev.target === box && !busy && box.remove() }, $("eng-close").onclick = close, $("eng-close2").onclick = close;
        var render = async function() {
            $("eng-list").innerHTML = '<div class="sbe-loading"><div class="pbar busy"><div class="pbar-fill"></div></div></div>';
            rows = await sbEnginesStatus(), byId = {};
            rows.forEach(function(rw) { byId[rw.eng.id] = rw });
            var need = rows.filter(function(rw) { return !sbEngOpt(rw.eng) && (rw.st.ok || sbEngNeeded(rw)) }), miss = need.filter(function(rw) { return !rw.st.ok }),
                todo = miss.filter(function(rw) { return sbEngCanInstall(rw.eng) }), done0 = need.length - miss.length,
                G = [["tool", "الأدوات والبرامج"], ["ai", "نماذج الذكاء الاصطناعي"], ["key", "المفاتيح"]], html = "";
            G.forEach(function(g) {
                var part = rows.map(function(rw, ix) { return [rw, ix] }).filter(function(q) { return (q[0].eng.kind && q[0].eng.kind !== "file" ? q[0].eng.kind : "tool") === g[0] });
                if (!part.length) return;
                var okN = part.filter(function(q) { return q[0].st.ok }).length;
                html += '<div class="sbe-group"><div class="sbe-gh"><span>' + g[1] + "</span><span>" + okN + " من " + part.length + " جاهزة</span></div>" + part.map(function(q) { return rowHtml(q[0], q[1]) }).join("") + "</div>"
            });
            $("eng-list").innerHTML = html;
            $("eng-sum").innerHTML = '<div class="sbe-sum-top"><div class="sbe-sum-txt"><b>' + (miss.length ? "ينقص " + miss.length + " من العناصر الأساسية" : "جميع العناصر الأساسية جاهزة ✓") + '</b><span class="muted">' + done0 + " من " + need.length + " جاهزة</span></div>" +
                (todo.length ? '<button type="button" class="pill primary" id="eng-all">⬇ تنزيل كل الناقص (' + todo.length + ")</button>" : "") + "</div>" +
                '<div class="pbar sbe-sum-bar' + (miss.length ? "" : " is-done") + '"><div class="pbar-fill" style="width:' + (need.length ? Math.round(100 * done0 / need.length) : 100) + '%"></div></div><div id="eng-sum-run"></div>';
            // كل الناقص الأساسي واحد ورا التاني بالترتيب؛ اللي بيعتمد على شي فشل منتخطاه، وبالآخر ملخص
            $("eng-all") && ($("eng-all").onclick = async function() {
                if (busy) return;
                busy = !0, this.disabled = !0, this.textContent = "جارٍ التنزيل…";
                [].forEach.call($("eng-list").querySelectorAll("[data-eng]"), function(b) { b.disabled = !0 });
                var okL = [], badL = [], k0 = 0;
                try {
                    for (var q = 0; q < todo.length; q++) {
                        var rw = todo[q];
                        k0++;
                        var dm2 = (rw.eng.dep || []).filter(function(d) { return byId[d] && !byId[d].st.ok })[0];
                        if (dm2) { badL.push(rw.eng.name + " (يتطلب «" + byId[dm2].eng.name + "» أولاً)"); f("🔧 " + rw.eng.name + ": يتطلب «" + byId[dm2].eng.name + "» أولاً", "e"); continue }
                        try {
                            await runOne(rw, k0, todo.length);
                            okL.push(rw.eng.name), f("🔧 " + rw.eng.name + ": تم", "ok");
                            var re = $("eng-row-" + rows.indexOf(rw)); re.className = "sbe-row is-ok";
                            re.querySelector && (re.querySelector(".sbe-ic").textContent = "✓", re.querySelector(".sbe-act").innerHTML = '<span class="sbe-ready">جاهز</span>', re.querySelector(".sbe-prog").innerHTML = "")
                        } catch (err1) {
                            rw.st = { ok: !1 };
                            var why = _sbFlat(err1.message || err1).slice(0, 140);
                            badL.push(rw.eng.name + " (" + why + ")"), f("🔧 " + rw.eng.name + ": " + why, "e")
                        }
                    }
                } finally {
                    busy = !1;
                    await render();
                    badL.length ? msg("اكتمل " + okL.length + "، ولم يكتمل " + badL.length + ": " + badL.join(" · "), !0) : msg("✓ اكتمل تنزيل كل الناقص (" + okL.length + ")")
                }
            });
            [].forEach.call($("eng-list").querySelectorAll("[data-eng]"), function(b) {
                b.onclick = async function() {
                    if (busy) return;
                    var rw = rows[+b.getAttribute("data-eng")];
                    busy = !0, $("eng-all") && ($("eng-all").disabled = !0), msg("جارٍ: " + rw.eng.name + "…");
                    var okD = !1, er = "";
                    try { await runOne(rw, 1, 1), okD = !0, f("🔧 " + rw.eng.name + ": تم", "ok") } catch (err) { er = _sbFlat(err.message || err), f("🔧 " + rw.eng.name + ": " + er, "e") } finally { busy = !1, await render(), okD ? msg("✓ اكتمل: " + rw.eng.name) : msg(er, !0) }
                }
            });
            [].forEach.call($("eng-list").querySelectorAll("[data-field]"), function(inp) {
                var rw = rows[+inp.getAttribute("data-field")];
                inp.value = p(rw.eng.field, "");
                var save = function() {
                    var v = inp.value.trim();
                    h(rw.eng.field, v);
                    var q = i("q-geminikey"); q && (q.value = v);
                    render().then(function() { msg(v ? "✓ تم حفظ المفتاح" : "تم حذف المفتاح") })
                };
                inp.onkeydown = function(ev) { "Enter" === ev.key && save() };
                $("eng-list").querySelector('[data-fsave="' + inp.getAttribute("data-field") + '"]').onclick = save
            });
            [].forEach.call($("eng-list").querySelectorAll("[data-copy]"), function(b) {
                b.onclick = function() {
                    var rw = rows[+b.getAttribute("data-copy")];
                    if (/^ms-windows-store:|^https?:/.test(rw.eng.manual)) { try { Ct(rw.eng.manual) } catch (x) {} return void msg("فُتحت صفحة التنزيل. بعد التنزيل اضغط «إعادة الفحص».") }
                    sbCopyText(rw.eng.manual), msg("تم نسخ الأمر. افتح Terminal والصقه.")
                }
            });
            // نافذة قديمة تسكّرت وتنزيلها لسا شغّال: منوقّف الأزرار هون لحد ما يخلص
            if (window.__sbEngRunning && !busy) {
                [].forEach.call(box.querySelectorAll("[data-eng], #eng-all"), function(b) { b.disabled = !0 });
                msg("جارٍ تنزيل «" + window.__sbEngRunning + "» في الخلفية. اضغط «إعادة الفحص» بعد قليل.")
            }
            return miss.length
        };
        $("eng-re").onclick = function() { busy || (msg(""), render()) };
        render()
    }
    // «تنزيل الناقص» من نافذة البداية: بيفتح قائمة «الأدوات والنماذج» وبيبدأ «تنزيل كل الناقص» بنفسه
    // id = أداة وحدة (زر «تنزيل» بسطرها)، بدونه = «تنزيل الكل»
    function sbMissGo(id) {
        sbEnginesPopup();
        var name = id && (SB_ENGINES.filter(function(x) { return x.id === id })[0] || {}).name;
        var n0 = 0, iv = setInterval(function() {
            if (name) {
                var hit = [].filter.call(document.querySelectorAll("#eng-modal .sbe-row"), function(rw) { var nm = rw.querySelector(".sbe-name"); return nm && nm.textContent.indexOf(name) === 0 })[0];
                if (hit) {
                    var b1 = hit.querySelector("[data-eng]:not([disabled]), [data-copy], [data-field]");
                    clearInterval(iv), hit.scrollIntoView && hit.scrollIntoView({ block: "center" });
                    return void (b1 && (b1.matches("[data-field]") ? b1.focus() : b1.click()))
                }
            } else {
                var b0 = document.getElementById("eng-all");
                if (b0 && !b0.disabled) return clearInterval(iv), b0.click()
            }
            ++n0 > 40 && clearInterval(iv)
        }, 250)
    }
    function sbEnginesButton() {
        if (document.getElementById("eng-open")) return;
        // جنب زر ⚙️ بالهيدر (صف التحديث بيندمج وبيتنقل وقت التحميل)
        var gear = i("sb-gear"), upd = i("upd-check"), host = gear ? gear.parentNode : upd ? upd.parentNode : null;
        if (!host) return;
        var bt = document.createElement("button");
        bt.id = "eng-open", bt.type = "button", bt.className = "link", bt.textContent = "🧰 الأدوات والنماذج", bt.style.cssText = "white-space:nowrap", host.insertBefore(bt, gear || upd);
        // Shift + نقرة = معاينة نافذة البداية (التحديث + الأدوات الناقصة)
        bt.onclick = function(ev) {
            if (ev && ev.shiftKey && window.__sbStartupPreview) return void sbEnginesStatus().then(function(rows) { var m = rows.filter(sbEngNeeded); window.__sbStartupPreview((m.length ? m : rows.slice(0, 3)).map(function(rw) { return { id: rw.eng.id, name: rw.eng.name, size: rw.eng.size || "", mode: sbEngCanInstall(rw.eng) ? "auto" : rw.eng.field ? "key" : "manual" } })) });
            sbEnginesPopup()
        };
        // فحص صامت عند الفتح: إذا في شي أساسي ناقص منكتب بالسجل
        setTimeout(async function() {
            try {
                var rows = await sbEnginesStatus(), miss = rows.filter(sbEngNeeded).map(function(rw) { return rw.eng.name });
                miss.length && (bt.textContent = "🧰 الأدوات والنماذج (ينقص " + miss.length + ")", bt.classList.add("sbe-missing"), f("🧰 ناقص على هالجهاز: " + miss.join("، ") + " — افتح الإعدادات ⚙️ واضغط «🧰 الأدوات والنماذج» لتنزيلهم.", "w"));
                // ناقص شي أساسي ← منفتحله نافذة المحركات لحالها (مرة باليوم) فيها زر تنزيل لكل ناقص
                var today = (new Date).toISOString().slice(0, 10);
                var skip0 = {}; try { skip0 = global.__sbMissSkip || {} } catch (x1) {}
                var missRows = rows.filter(sbEngNeeded).filter(function(rw) { return !skip0[rw.eng.id] }), key = missRows.map(function(rw) { return rw.eng.id }).sort().join(",");
                var items = missRows.map(function(rw) { return { id: rw.eng.id, name: rw.eng.name, size: rw.eng.size || "", mode: sbEngCanInstall(rw.eng) ? "auto" : rw.eng.field ? "key" : "manual" } });
                window.__sbMissLast = items;
                if (window.__sbStartupMiss) {
                    // نافذة البداية الموحّدة (updater.js): قسم التحديث + قسم الأدوات الناقصة بنافذة وحدة
                    var later0 = null; try { later0 = global.__sbMissLater } catch (x0) {}
                    window.__sbStartupMiss(items.length && later0 !== key && !document.getElementById("eng-modal") ? { items: items, key: key, go: sbMissGo } : null)
                } else miss.length && p("sb.eng.nag", "") !== today && !c.busy && !document.getElementById("eng-modal") && !document.getElementById("day-modal") && (h("sb.eng.nag", today), sbEnginesPopup())
            } catch (x) {}
        }, 600)
    }
    setTimeout(sbEnginesButton, 300);

    async function yt(t) {
        if (!c.busy) {
            c.busy = !0, ut();
            try {
                await t()
            } catch (t) {
                f(t.message, "e")
            } finally {
                c.busy = !1, ut();
                if (window.__sbHit) { var hk = window.__sbHit; window.__sbHit = ""; telCount(hk); Promise.resolve(refAuto()) }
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
            }) : "win32" === process.platform ? sbWinChrome(t, function(e) {
                e && Ct(t)
            }) : Ct(t)
        } catch (e) {
            Ct(t)
        }
    }

    // ويندوز: منشغّل chrome.exe مباشرة (بدون cmd) — الرابط ما بيمرّ على سطر الأوامر، فما في حقن أوامر من رابط ملغوم
    function sbWinChrome(url, cb) {
        try {
            if (!/^https?:\/\/\S+$/i.test(String(url || ""))) return cb(new Error("bad url"));
            var bases = [process.env.ProgramFiles, process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA], exe = "";
            for (var q = 0; q < bases.length && !exe; q++) { var cand = bases[q] && r.join(bases[q], "Google", "Chrome", "Application", "chrome.exe"); cand && e.existsSync(cand) && (exe = cand) }
            if (!exe) return cb(new Error("chrome not found"));
            var cp = a.spawn(exe, [url], { detached: !0, stdio: "ignore" });
            cp.on("error", function(x) { cb(x) }), cp.unref(), setTimeout(function() { cb(null) }, 0)
        } catch (x) { cb(x) }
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

    // ===== الفيديوغراف: تنزيل كل الخامات والتعرّف عليها =====
    // روابط التواصل/Drive: بتنزل مباشرة (yt-dlp). روابط الوكالات (رويترز، AP، AFP، شاترستوك…) بدها تسجيل دخولك:
    // منفتحها بكروم واحد ورا التاني، إنت بتكبس Download، ونحن بنلقط الملف الجديد من التنزيلات، بنحطه بمجلد المشروع وبنستورده.
    // وإذا نزّلت إشي لحالك: بنتعرّف عليه من رقم الكليب اللي بالرابط (لما ترجع عالإضافة أو بزر «تعرّف»).
    var VG = { btn: {}, links: [], on: !1, q: [], cur: null, timer: null, snap: {}, at: 0, total: 0, scanAt: 0 },
        VG_MEDIA = /\.(mp4|mov|mxf|m4v|avi|mkv|webm|mts|jpe?g|png|tiff?|webp)$/i, VG_GET = /\.(mp4|mov|mxf|m4v|avi|mkv|webm|mts|jpe?g|png|tiff?|webp|zip)$/i;
    // بعض المواقع (Envato) بتنزّل الفيديو جوّا zip: منفكّه بمجلد المادة ومناخد أكبر فيديو فيه
    async function vgUnzip(fp, dir) {
        var tmp = r.join(dir, ".sbzip_" + Date.now());
        e.mkdirSync(tmp, { recursive: !0 });
        try {
            "win32" === process.platform ? await Z("powershell", ["-NoProfile", "-Command", "Expand-Archive -LiteralPath '" + fp.replace(/'/g, "''") + "' -DestinationPath '" + tmp.replace(/'/g, "''") + "' -Force"]) : await Z("/usr/bin/ditto", ["-x", "-k", fp, tmp]);
            var best = null, walk = function(d) { e.readdirSync(d).forEach(function(nm) { if (/^\.|^__MACOSX$/.test(nm)) return; var q = r.join(d, nm), st = e.statSync(q); st.isDirectory() ? walk(q) : /\.(mp4|mov|mxf|m4v|avi|mkv|webm|mts)$/i.test(nm) && (!best || st.size > best.size) && (best = { p: q, size: st.size }) }) };
            walk(tmp);
            if (!best) throw new Error("ما لقيت فيديو جوّا الـ zip");
            var out = r.join(dir, r.basename(best.p));
            e.existsSync(out) && (out = r.join(dir, r.basename(fp, ".zip") + r.extname(best.p)));
            // الاسمين موجودين: منزيد رقم بدل ما نكتب فوق ملف قديم
            for (var uq = 2, o0 = out; e.existsSync(out); uq++) out = o0.replace(/(\.[^.\/\\]+)?$/, " " + uq + "$1");
            return e.renameSync(best.p, out), out
        } finally { try { e.rmSync(tmp, { recursive: !0, force: !0 }) } catch (x) {} }
    }
    function vgDirect(t) { return !!t.social || /(^|\.)(drive\.google\.com|youtube\.com|youtu\.be|t\.me|telegram\.me|vimeo\.com)$/i.test(t.host || "") }
    function vgKeys(u) { try { return (window.SubStory ? SubStory.urlKeys(u) : []).filter(function(k) { return String(k).length >= 6 }) } catch (x) { return [] } }
    function vgMap() { try { return JSON.parse(p("sb.dlmap", "{}")) || {} } catch (x) { return {} } }
    // سجل الملفات النازلة: منقرا آخر نسخة قبل الكتابة ومنغيّر رابط واحد بس — التنزيلات المتوازية كانت تمسح مدخلات بعض
    function sbDlMapSet(u, fp) { var cur = vgMap(); cur[u] = fp, h("sb.dlmap", JSON.stringify(cur)) }
    function vgFiles(d) {
        var out = [];
        try {
            e.readdirSync(d).forEach(function(nm) {
                if (/^\./.test(nm)) return;
                try { var st2 = e.statSync(r.join(d, nm)); st2.isFile() && out.push({ p: r.join(d, nm), f: nm, size: st2.size, mt: st2.mtimeMs }) } catch (x) {}
            })
        } catch (x) {}
        return out
    }
    async function vgDest(kind) {
        var l = null;
        try { l = await m("sb_info") } catch (x) {}
        var u2 = l && l.ok && l.projectPath ? r.dirname(l.projectPath) : "", d = u2 ? r.join(u2, "01_Video") : r.join(n.homedir(), "Downloads", "SubtitleBuilder_Materials");
        var vMat = await matDir(matCur(kind || "vg"), MAT_VIDEO).catch(function() { return "" });
        vMat && (d = vMat);
        try { e.mkdirSync(d, { recursive: !0 }) } catch (x) {}
        return { dir: d, bin: u2 ? "01_Video" : "" }
    }
    function vgMarkDone() {
        var mp = vgMap();
        VG.links.forEach(function(t) {
            var b = VG.btn[t.url];
            b && mp[t.url] && e.existsSync(mp[t.url]) && (b.textContent = "✓ " + r.basename(mp[t.url]).slice(0, 28), b.title = mp[t.url])
        })
    }
    async function vgAttach(t, fp, move) {
        var dest = await vgDest(), fin = fp;
        /\.zip$/i.test(fp) && (f("الرابط " + (t.no || "") + ": بفكّ الـ zip…"), fin = fp = await vgUnzip(fp, dest.dir));
        if (move && r.dirname(fp) === dest.dir && /^\d\d_/.test(r.basename(fp))) move = !1;
        if (move) {
            fin = r.join(dest.dir, ("0" + (t.no || 0)).slice(-2) + "_" + (vgKeys(t.url)[0] || "clip") + "__" + r.basename(fp));
            sbStoryMove(fp, fin)
        }
        var mp = vgMap();
        mp[t.url] = fin, sbDlMapSet(t.url, mp[t.url]), c.dl = c.dl || {}, c.dl[t.url] = !0;
        var S2 = null;
        try { S2 = await m("sb_importFile", fin, dest.bin) } catch (x) {}
        var b = VG.btn[t.url];
        b && (b.textContent = "✓ " + r.basename(fin).slice(0, 28), b.title = fin);
        f("الرابط " + (t.no || "") + ": " + r.basename(fin) + (S2 && S2.ok ? " — استوردته للمشروع." : "."), "ok")
    }
    // التعرّف: ملف بالتنزيلات أو بمجلد المشروع اسمه فيه رقم الكليب
    async function vgScan(silent) {
        if (!VG.links.length) return;
        var mp = vgMap(), dest = await vgDest(), files = vgFiles(r.join(n.homedir(), "Downloads")).concat(vgFiles(dest.dir)).filter(function(x) { return VG_GET.test(x.f) }), got = 0, used = {};
        Object.keys(mp).forEach(function(u3) { used[mp[u3]] = 1 });
        for (var k = 0; k < VG.links.length; k++) {
            var t = VG.links[k];
            if (mp[t.url] && e.existsSync(mp[t.url])) continue;
            var keys = vgKeys(t.url).map(function(x) { return String(x).toLowerCase() });
            if (!keys.length) continue;
            var hit = files.filter(function(x) { var nm = x.f.toLowerCase(); return !used[x.p] && keys.some(function(kk) { return nm.indexOf(kk) >= 0 }) }).sort(function(x, y) { return y.mt - x.mt })[0];
            if (hit) used[hit.p] = 1, got++, await vgAttach(t, hit.p, !1)
        }
        silent ? got && f("تعرّفت على " + got + " ملف من التنزيلات وربطتهم بروابطهم.", "ok") : f(got ? "تعرّفت على " + got + " ملف وربطتهم بروابطهم." : "ما لقيت ملفات جديدة بتحمل أرقام الكليبات (بالتنزيلات أو مجلد المشروع).", got ? "ok" : "w")
    }
    window.addEventListener("focus", function() {
        VG.on || !VG.links.length || Date.now() - VG.scanAt < 3e3 || (VG.scanAt = Date.now(), vgScan(!0))
    });
    function vgUi(t) {
        var el = i("vg-dlst");
        el && (el.style.display = t ? "flex" : "none", el.querySelector(".t").textContent = t || "")
    }
    function vgChromeStop(msg) {
        VG.timer && clearInterval(VG.timer), VG.timer = null, VG.on = !1, VG.cur = null, vgUi(""), msg && f(msg, "ok")
    }
    function vgChromeNext() {
        if (!VG.on) return;
        var it = VG.q.shift();
        if (!it) return vgChromeStop("خلص تنزيل خامات الوكالات."), void vgScan(!0);
        VG.cur = it, VG.snap = {}, VG.at = Date.now(), it.last = "", it.stable = 0;
        VG.dirs = [r.join(n.homedir(), "Downloads")];
        vgDest().then(function(d) { d && d.dir && VG.dirs.indexOf(d.dir) < 0 && (vgFiles(d.dir).forEach(function(x) { VG.snap[x.p] = x.size + ":" + x.mt }), VG.dirs.push(d.dir)) }).catch(function() {});
        vgFiles(VG.dirs[0]).forEach(function(x) { VG.snap[x.p] = x.size + ":" + x.mt });
        vgUi("(" + (VG.total - VG.q.length) + "/" + VG.total + ") فتحت الرابط " + it.no + " بكروم — اكبس Download، وأنا بلقط الملف لحالي…");
        St(it.url), VG.timer && clearInterval(VG.timer), VG.timer = setInterval(vgChromePoll, 1e3)
    }
    function vgChromePoll() {
        var it = VG.cur;
        if (!it) return;
        var files = [].concat.apply([], (VG.dirs || [r.join(n.homedir(), "Downloads")]).map(vgFiles)), busy = files.some(function(x) { return /\.(crdownload|download|part|tmp|partial)$/i.test(x.f) && x.mt >= VG.at - 2e3 });
        // مجلد المشروع فيه كمان التنزيلات التلقائية (سوشال): من هناك منقبل بس ملف اسمه فيه رقم الكليب، وأي ملف جديد بس من Downloads
        var dlHome = r.resolve(r.join(n.homedir(), "Downloads")), ks = vgKeys(it.url).map(function(x) { return String(x).toLowerCase() }), usedV = {}, mpV = vgMap();
        Object.keys(mpV).forEach(function(u3) { usedV[mpV[u3]] = 1 });
        var fresh = files.filter(function(x) {
            if (!VG_GET.test(x.f) || VG.snap[x.p] === x.size + ":" + x.mt || x.mt < VG.at - 2e3 || usedV[x.p]) return !1;
            var nm = x.f.toLowerCase();
            return r.resolve(r.dirname(x.p)) === dlHome || ks.some(function(kk) { return nm.indexOf(kk) >= 0 })
        }).sort(function(x, y) { return y.mt - x.mt })[0];
        if (!fresh || busy) return;
        if (it.last !== fresh.p + ":" + fresh.size) return void(it.last = fresh.p + ":" + fresh.size, it.stable = 0);
        if (++it.stable < 2) return;
        clearInterval(VG.timer), VG.timer = null;
        vgAttach(it, fresh.p, !0).catch(function(x) { f("ما قدرت أنقل الملف: " + x, "e") }).then(vgChromeNext)
    }
    function vgDlOne(t, btn) {
        if (vgDirect(t)) return Ht(t, btn);
        if (VG.on) return VG.q.push(t), VG.total++, void f("انضاف الرابط " + t.no + " للدور.", "ok");
        VG.on = !0, VG.q = [t], VG.total = 1, vgChromeNext()
    }
    function vgDlAll(u) {
        var mp = vgMap(), dir = 0, q = [];
        u.forEach(function(x) {
            var t = x[0];
            if (mp[t.url] && e.existsSync(mp[t.url])) return;
            vgDirect(t) ? (dir++, Ht(t, x[1])) : q.push(t)
        });
        if (!dir && !q.length) return void f("كل الخامات إلها ملفات — ما في شي ناقص.", "ok");
        dir && f("بدأت تنزيل " + dir + " رابط تواصل/Drive من جوّا الإضافة.", "ok");
        q.length && (VG.on ? (VG.q = VG.q.concat(q), VG.total += q.length) : (VG.on = !0, VG.q = q, VG.total = q.length, f("رح أفتح " + q.length + " رابط وكالة بكروم واحد ورا التاني — اكبس Download بكل واحد.", "ok"), vgChromeNext()))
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
                            }), a.appendChild(i), a.appendChild(o), !t.dup) {
                            var d = document.createElement("button");
                            d.className = "chip", d.textContent = "⬇ تنزيل", a._dl = d, t.no = n + 1, d.addEventListener("click", function() {
                                vgDlOne(t, d)
                            }), a.appendChild(d), VG.btn[t.url] = d;
                            var pk = document.createElement("button");
                            pk.className = "chip", pk.textContent = "📎 ملف…", pk.title = "اختار ملف الفيديو اللي نزّلته لهاد الرابط", pk.addEventListener("click", async function() {
                                var dd = await vgDest().catch(function() { return null }), rr = window.cep.fs.showOpenDialog(!1, !1, "اختار ملف الرابط " + t.no, dd && dd.dir || "", ["mp4", "mov", "mxf", "m4v", "avi", "mkv", "webm", "mts", "jpg", "jpeg", "png", "tif", "tiff", "webp", "zip"]);
                                var fp = rr && rr.data && rr.data[0];
                                fp && vgAttach(t, fp, !0).catch(function(x) { f("ما قدرت أربط الملف: " + x, "e") })
                            }), a.appendChild(pk)
                        }
                        a.appendChild(f), a.appendChild(m), e.appendChild(a), !t.dup && a._dl && u.push([t, a._dl])
                    }), u.length) {
                    var m = document.createElement("button");
                    m.className = "link", m.textContent = "⬇ نزّل كل الخامات (" + u.length + ")", m.title = "روابط التواصل وDrive بتنزل لحالها؛ روابط الوكالات بتفتح بكروم واحد ورا التاني — إنت بتكبس Download وأنا بلقط الملف وبستورده", m.addEventListener("click", function() {
                        vgDlAll(u)
                    }), r.appendChild(m);
                    var sc = document.createElement("button");
                    sc.className = "link", sc.textContent = "🔍 تعرّف على الملفات", sc.title = "بيدوّر بالتنزيلات ومجلد المشروع على ملفات بتحمل رقم الكليب تبع كل رابط", sc.addEventListener("click", function() {
                        vgScan(!1)
                    }), r.appendChild(sc);
                    var st = document.createElement("div");
                    st.id = "vg-dlst", st.style.cssText = "display:none;flex-basis:100%;gap:6px;align-items:center;margin:4px 0;padding:6px;border:1px solid var(--accent-t);border-radius:6px", st.innerHTML = '<span class="t" style="flex:1"></span><button type="button" class="chip" data-a="skip">⏭️ تخطّي</button><button type="button" class="chip" data-a="stop">⏹️ وقف</button>', st.querySelector('[data-a="skip"]').onclick = function() { VG.cur && f("تخطّيت الرابط " + VG.cur.no, "w"), VG.timer && clearInterval(VG.timer), vgChromeNext() }, st.querySelector('[data-a="stop"]').onclick = function() { vgChromeStop("وقفت تنزيل الوكالات.") }, r.appendChild(st)
                }
                VG.links = u.map(function(x) { return x[0] }), vgMarkDone(), vgScan(!0);
                i("o-autodl") && i("o-autodl").checked && u.forEach(function(t) {
                    vgDirect(t[0]) && ((c.dl || {})[t[0].url] || Ht(t[0], t[1]))
                })
            } else e.hidden = !0, VG.links = []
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
    // ===== yt-dlp السريع: النسخة الرسمية «مجلد» (yt-dlp_macos.zip / yt-dlp_win.zip) =====
    // نسخة الملف الواحد بتفك حالها كل مرة بتشتغل (~6 ثواني قبل ما تنزّل ولا بايت)؛ نسخة المجلد بتشتغل بربع ثانية.
    // بتنزل مرة وحدة بالخلفية (مع فحص البصمة من ملف SHA2-256SUMS الرسمي)، ولحد ما تجهز منضل على القديمة.
    var YTF_DIR = r.join(n.homedir(), ".subtitlebuilder", "bin", "yt-dlp-fast"),
        YTF_ASSET = "darwin" === process.platform ? "yt-dlp_macos.zip" : "win32" === process.platform ? ("arm64" === process.arch ? "yt-dlp_win_arm64.zip" : "ia32" === process.arch ? "yt-dlp_win_x86.zip" : "yt-dlp_win.zip") : "",
        YTF_BIN = r.join(YTF_DIR, "darwin" === process.platform ? "yt-dlp_macos" : "yt-dlp.exe"), ytfBusy = !1;
    function ytFast() { try { return e.existsSync(YTF_BIN) && e.existsSync(r.join(YTF_DIR, "_internal")) ? YTF_BIN : "" } catch (x) { return "" } }
    async function ytFastInstall() {
        if (ytfBusy || !YTF_ASSET || Date.now() - (Number(p("sb.ytfFailAt", "0")) || 0) < 216e5) return;
        ytfBusy = !0;
        var base = "https://github.com/yt-dlp/yt-dlp/releases/latest/download/", tmpd = r.join(n.tmpdir(), "sb_ytf_" + Date.now()), zip = r.join(tmpd, YTF_ASSET), xd = YTF_DIR + ".new";
        try {
            e.mkdirSync(tmpd, { recursive: !0 });
            await At(base + "SHA2-256SUMS", r.join(tmpd, "sums"));
            var want = ((new RegExp("^([0-9a-f]{64})\\s+" + YTF_ASSET.replace(/\./g, "\\.") + "$", "m")).exec(e.readFileSync(r.join(tmpd, "sums"), "utf8")) || [])[1];
            if (!want) throw new Error("no sum");
            // نسخة المجلد ما بتحدّث حالها بـ -U: إذا بصمة آخر إصدار نفس اللي عندنا، خلص
            if (ytFast() && p("sb.ytfSha", "") === want) return;
            await At(base + YTF_ASSET, zip);
            if (require("crypto").createHash("sha256").update(e.readFileSync(zip)).digest("hex") !== want) throw new Error("checksum");
            try { e.rmSync(xd, { recursive: !0, force: !0 }) } catch (x) {}
            e.mkdirSync(xd, { recursive: !0 });
            "win32" === process.platform ? a.execFileSync("powershell", ["-NoProfile", "-Command", "Expand-Archive -Force -LiteralPath '" + zip.replace(/'/g, "''") + "' -DestinationPath '" + xd.replace(/'/g, "''") + "'"], { windowsHide: !0 }) : a.execFileSync("/usr/bin/ditto", ["-x", "-k", zip, xd]);
            var exe = r.join(xd, r.basename(YTF_BIN));
            if (!e.existsSync(exe)) throw new Error("bad zip");
            "win32" !== process.platform && e.chmodSync(exe, 493);
            // أول تشغيل بياخد وقت (النظام بيفحص البرنامج الجديد) — منعمله هلقيت بدل ما يصير وقت أول تنزيل
            await jt(exe, ["--version"]).catch(function() {});
            // ننطر التنزيلات الشغّالة تخلص قبل ما نمسح المجلد القديم (لحد ١٠ دقايق، وإلا منأجّل)
            for (var wt = 0; sbYtRun > 0 && wt < 600; wt++) await new Promise(function(ok) { setTimeout(ok, 1e3) });
            if (sbYtRun > 0) throw new Error("busy");
            try { e.rmSync(YTF_DIR, { recursive: !0, force: !0 }) } catch (x) {}
            e.renameSync(xd, YTF_DIR), h("sb.ytfSha", want);
            console.log("[yt-dlp] fast build ready")
        } catch (x) { h("sb.ytfFailAt", String(Date.now())), console.log("[yt-dlp] fast build failed", x && x.message || x); try { e.rmSync(xd, { recursive: !0, force: !0 }) } catch (y) {} }
        finally { ytfBusy = !1; try { e.rmSync(tmpd, { recursive: !0, force: !0 }) } catch (x) {} }
    }

    // ===== deno: مشغّل جافاسكربت لـ yt-dlp (يوتيوب بدونه بيرجع 403) =====
    // تنزيل رسمي من github.com/denoland/deno (إصدار 2.9.10) مع فحص SHA256 من الناشر. مرة وحدة، بالخلفية، فقط إذا ما في مشغّل بالجهاز.
    var DENO_V = "v2.9.10", DENO_SUM = {
        "darwin-arm64": ["aarch64-apple-darwin", "ca251cc3a3e5372d6e3e45fe897f618b85b810996d23397d5c07c2581e7d0b85"],
        "darwin-x64": ["x86_64-apple-darwin", "23cf3f22b41bed39eb3b417f75420125241a6813f82d2e13c582b3d7da54f26c"],
        "win32-x64": ["x86_64-pc-windows-msvc", "a450f28de01bcad49005eb4a1963883e871c19a0a1f642292882e5d079f3482d"],
        "win32-arm64": ["aarch64-pc-windows-msvc", "e596785f62cff5b634258f31b09bb13dc4ed5d545e8a6daad387d48821ca009f"]
    }, denoBusy = !1;
    async function denoInstall() {
        var key = process.platform + "-" + process.arch, A = DENO_SUM[key];
        if (denoBusy || !A || Date.now() - (Number(p("sb.denoFailAt", "0")) || 0) < 216e5) return;
        var W = "win32" === process.platform, dest = r.join(n.homedir(), ".subtitlebuilder", "bin", "deno" + (W ? ".exe" : ""));
        if (e.existsSync(dest)) return;
        denoBusy = !0;
        var tmpd = r.join(n.tmpdir(), "sb_deno_" + Date.now()), zip = r.join(tmpd, "deno.zip");
        try {
            e.mkdirSync(tmpd, { recursive: !0 });
            await At("https://github.com/denoland/deno/releases/download/" + DENO_V + "/deno-" + A[0] + ".zip", zip);
            if (require("crypto").createHash("sha256").update(e.readFileSync(zip)).digest("hex") !== A[1]) throw new Error("checksum");
            W ? a.execFileSync("powershell", ["-NoProfile", "-Command", "Expand-Archive -Force -LiteralPath '" + zip.replace(/'/g, "''") + "' -DestinationPath '" + tmpd.replace(/'/g, "''") + "'"], { windowsHide: !0 }) : a.execFileSync("unzip", ["-o", "-q", zip, "-d", tmpd]);
            var exe = r.join(tmpd, "deno" + (W ? ".exe" : ""));
            if (!e.existsSync(exe)) throw new Error("bad zip");
            e.mkdirSync(r.dirname(dest), { recursive: !0 });
            e.copyFileSync(exe, dest + ".part"), W || e.chmodSync(dest + ".part", 493), e.renameSync(dest + ".part", dest);
            YT_JSR = null;
            console.log("[deno] ready")
        } catch (x) { h("sb.denoFailAt", String(Date.now())), console.log("[deno] failed", x && x.message || x) }
        finally { denoBusy = !1; try { e.rmSync(tmpd, { recursive: !0, force: !0 }) } catch (x) {} }
    }

    // آخر معلومات تنزيل (كم نزل من كم، السرعة، الباقي) — بيعبّيها yt-dlp أو التنزيل المباشر، وبيعرضها sbDlBar تحت الشريط
    var sbDlInfo = null;
    function sbFmtSize(b) { return !(b > 0) ? "" : b >= 1073741824 ? (b / 1073741824).toFixed(2) + " غيغا" : b >= 1048576 ? (b / 1048576).toFixed(1) + " ميغا" : Math.max(1, Math.round(b / 1024)) + " كيلو" }
    function sbParseSize(t) {
        var m0 = /([\d.]+)\s*([KMGT]?)i?B/i.exec(String(t || ""));
        return m0 ? parseFloat(m0[1]) * ({ "": 1, K: 1024, M: 1048576, G: 1073741824, T: 1099511627776 }[m0[2].toUpperCase()] || 1) : 0
    }
    var sbDlSecDur = 0; // طول المقطع المقصوص (ث) — لحساب نسبة تنزيل ffmpeg
    function sbFmtEta(sec) { if (!(sec >= 0) || !isFinite(sec)) return ""; sec = Math.round(sec); var m1 = Math.floor(sec / 60), s1 = sec % 60; return m1 >= 60 ? Math.floor(m1 / 60) + ":" + ("0" + m1 % 60).slice(-2) + ":" + ("0" + s1).slice(-2) : m1 + ":" + ("0" + s1).slice(-2) }
    function sbDlInfoText() {
        var x = sbDlInfo;
        if (!x) return "";
        var parts = [];
        x.got > 0 && parts.push(sbFmtSize(x.got) + (x.total > 0 ? " من " + sbFmtSize(x.total) : ""));
        x.speed > 0 && parts.push(sbFmtSize(x.speed) + "/ث");
        x.eta != null && x.eta !== "" && parts.push("باقي " + x.eta);
        x.frag && parts.push("مقطع " + x.frag);
        return parts.join(" · ")
    }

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
                    lastPct = -1,
                    t0 = Date.now(), tS = t0, gS = 0, spd = 0, lastInfo = 0;
                onProgress && (onProgress.noInfo || (sbDlInfo = { got: 0, total: total, speed: 0, eta: "" }), onProgress(0, 0, total));
                onProgress && t.on("data", function(chunk) {
                    got += chunk.length;
                    var now = Date.now();
                    // السرعة: متوسط آخر ~ثانية (أنعم من لحظي)
                    if (now - tS >= 700) { var inst = (got - gS) / ((now - tS) / 1e3); spd = spd ? .6 * spd + .4 * inst : inst; tS = now, gS = got }
                    else if (!spd && now > t0) spd = got / ((now - t0) / 1e3);
                    var pct = total > 0 ? Math.min(99, Math.floor(got / total * 100)) : Math.min(90, Math.floor(Math.log(got / 1e6 + 1) / Math.log(100) * 90));
                    onProgress.noInfo || (sbDlInfo = { got: got, total: total, speed: spd, eta: total > 0 && spd > 0 ? sbFmtEta((total - got) / spd) : "" });
                    (pct !== lastPct || now - lastInfo > 500) && (lastPct = pct, lastInfo = now, onProgress(pct, got, total))
                });
                var o = n + ".part",
                    s = e.createWriteStream(o);
                // انقطاع بالنص: pipe ما بينقل الخطأ، فبدون هيك الوعد بيضل معلّق للأبد وبيعلّق دور التنزيل كله
                var fail = function(x) { try { s.destroy() } catch (y) {} try { e.unlinkSync(o) } catch (y) {} i(x || new Error("انقطع التنزيل")) };
                t.on("error", fail), t.on("aborted", function() { fail() });
                t.pipe(s), s.on("finish", function() {
                    onProgress && onProgress(100, got, total || got), s.close(function() {
                        try {
                            e.renameSync(o, n), a()
                        } catch (t) {
                            i(t)
                        }
                    })
                }), s.on("error", fail)
            }).on("error", i).setTimeout(9e4, function() { this.destroy(new Error("انتهت مهلة التنزيل")) })
        })
    }
    // التنزيلات صارت تشتغل سوا: تجهيز yt-dlp (تنزيله أو تحديثه) لازم يصير مرة وحدة ويتشاركوه، وإلا كل واحد بيكتب على نفس الملف
    var LtP = {};
    function Lt(t) {
        var k = t ? "1" : "0";
        return LtP[k] || (LtP[k] = Lt0(t).finally(function() { LtP[k] = null }))
    }
    async function Lt0(t) {
        // نسختنا الخاصة أولاً: بتتحدّث لحالها (-U). نسخة brew/pip ما بتقبل -U فبتضل قديمة
        // (مثلاً 2025.07 ← يوتيوب «content is not available on this app»)، فما منستعملها إلا إذا تعذّر تنزيل نسختنا.
        var a = !t && (ytFast() || Q([_t]));
        if (a) {
            // يوتيوب/إنستغرام/فيسبوك بيغيّروا طريقة حمايتهم باستمرار، وyt-dlp بيصدر تحديثات
            // كل كم يوم عشان يلحق هالتغييرات — نسخة قديمة = تنزيل بيفشل بشكل متقطع وغير
            // متوقع بكل المنصات تقريباً. نحدّثها تلقائياً مرة كحد أقصى كل ٢٤ ساعة (بصمت،
            // بدون ما نوقف التنزيل إذا فشل التحديث لأي سبب، مثلاً عدم وجود إنترنت).
            // التحديث اليومي بيصير بالخلفية (sbYtAutoUpdate)؛ هون بس إذا صارلها أكتر من يومين بدون تحديث
            var lastUpd = Number(p("sb.ytdlpUpdatedAt", "0")) || 0;
            if (a !== YTF_BIN && Date.now() - lastUpd > 1728e5) {
                try {
                    await jt(a, ["-U"]), h("sb.ytdlpUpdatedAt", String(Date.now()))
                } catch (t) {}
            }
            return a
        }
        v(r.dirname(_t));
        var i = "darwin" === process.platform ? "yt-dlp_macos" : "win32" === process.platform ? "yt-dlp.exe" : "yt-dlp_linux";
        f("أنزّل أداة yt-dlp مرة واحدة (حوالي 30 ميغا)…", "w");
        try {
            await At("https://github.com/yt-dlp/yt-dlp/releases/latest/download/" + i, _t, 0, sbAtP("⬇️ yt-dlp", function(m) { fLive("dl-ytdlp", m, "w") }))
        } catch (dlErr) {
            var sysY = Q(["/opt/homebrew/bin/yt-dlp", "/usr/local/bin/yt-dlp", r.join(n.homedir(), ".local/bin/yt-dlp")]);
            if (sysY) return sysY;
            throw dlErr
        }
        h("sb.ytdlpUpdatedAt", String(Date.now()));
        try {
            e.chmodSync(_t, 493)
        } catch (t) {}
        return f("جهزت أداة التنزيل.", "ok"), _t
    }

    // تحديث أداة التنزيل تلقائياً كل يوم بالخلفية، بدون ما نسأل وبدون ما نستنّى تنزيل:
    // أول ما تنفتح الإضافة (بعد شوي) وبعدين كل ساعة منفحص إذا مرق ٢٤ ساعة. فشل (ما في نت) = منرجع نحاول بعد ساعة.
    var sbYtUpdBusy = !1;
    async function sbYtAutoUpdate() {
        var last = Number(p("sb.ytdlpUpdatedAt", "0")) || 0, due = Date.now() - last >= 864e5;
        ytJsRt().length || denoInstall();
        (!ytFast() || due) && ytFastInstall().then(function() { ytFast() && due && h("sb.ytdlpUpdatedAt", String(Date.now())) });
        // نسخة الملف الواحد القديمة (احتياط) بتتحدّث بـ -U
        var yb = e.existsSync(_t) ? _t : "";
        if (sbYtUpdBusy || !yb || !due || ytFast()) return;
        sbYtUpdBusy = !0;
        try {
            var out = String(await jt(yb, ["-U"]) || "");
            h("sb.ytdlpUpdatedAt", String(Date.now()));
            /Updated yt-dlp to|Updating to/i.test(out) && console.log("[yt-dlp] " + out.trim().split("\n").pop())
        } catch (x) { console.log("[yt-dlp] auto-update failed", x && x.message || x) }
        finally { sbYtUpdBusy = !1 }
    }
    // تايمرات Node بتضل عايشة بعد إعادة تحميل البانل — واحد بس، وبيتلغى عند الإغلاق
    setTimeout(sbYtAutoUpdate, 8e3);
    try { global.__sbYtUpd && clearInterval(global.__sbYtUpd), global.__sbYtUpd = setInterval(sbYtAutoUpdate, 36e5), window.addEventListener("unload", function() { try { clearInterval(global.__sbYtUpd), global.__sbYtUpd = null } catch (x) {} }) } catch (x) {}

    // عدّاد عمليات yt-dlp الشغّالة — تبديل النسخة السريعة ما بيمسح مجلدها وهي شغّالة
    var sbYtRun = 0;
    // ===== مقطع من يوتيوب بسرعة: بنجيب بايتات المقطع بس بـ8 خطوط مع بعض (بدل ffmpeg اللي يوتيوب بيبطّئه)، وبعدين قص دقيق =====
    // فهرس الملف (sidx) بيقول وين كل ثانية بالبايتات. أي مشكلة = استثناء، والتنزيل بيرجع للطريقة القديمة لحاله.
    function sbYtIndex(b) {
        var o = 0, initEnd = 0;
        while (o + 8 <= b.length) {
            var sz = b.readUInt32BE(o), ty = b.toString("latin1", o + 4, o + 8);
            if ("sidx" === ty) {
                var q = o + 8, v = b[q], ts = b.readUInt32BE(q + 8), ept, fo;
                q += 12;
                v ? (ept = b.readUInt32BE(q) * 4294967296 + b.readUInt32BE(q + 4), fo = b.readUInt32BE(q + 8) * 4294967296 + b.readUInt32BE(q + 12), q += 16) : (ept = b.readUInt32BE(q), fo = b.readUInt32BE(q + 4), q += 8);
                var cnt = b.readUInt16BE(q + 2), off = o + sz + fo, t = ept / ts, segs = [];
                if (q += 4, q + 12 * cnt > b.length || !initEnd) throw new Error("فهرس ناقص");
                for (var k = 0; k < cnt; k++, q += 12) {
                    var s = b.readUInt32BE(q) & 2147483647, d = b.readUInt32BE(q + 4) / ts;
                    segs.push({ o: off, s: s, t: t, d: d }), off += s, t += d
                }
                return { init: b.slice(0, initEnd), segs: segs }
            }
            if (sz < 8) break;
            o += sz, "moov" === ty && (initEnd = o)
        }
        throw new Error("ما في فهرس")
    }
    function sbYtBytes(u, hd, from, to, onN, red) {
        return new Promise(function(ok, no) {
            var q = require("https").get(u, { headers: Object.assign({}, hd, { Range: "bytes=" + from + "-" + to }) }, function(rs) {
                if (rs.statusCode >= 301 && rs.statusCode <= 308 && rs.headers.location && (red || 0) < 5) return rs.resume(), void sbYtBytes(new URL(rs.headers.location, u).href, hd, from, to, onN, (red || 0) + 1).then(ok, no);
                if (206 !== rs.statusCode) return rs.resume(), void no(new Error("HTTP " + rs.statusCode));
                var c0 = [];
                rs.on("data", function(d) { c0.push(d), onN && onN(d.length) }), rs.on("end", function() { ok(Buffer.concat(c0)) }), rs.on("error", no), rs.on("aborted", function() { no(new Error("انقطع")) })
            });
            q.on("error", no), q.setTimeout(2e4, function() { q.destroy(new Error("timeout")) })
        })
    }
    async function sbYtFast(bin, pre, url, ff, from, to, outTpl, hq, pi, say, el) {
        var fmt = Bt(ff, hq), js = JSON.parse(await jt(bin, pre.concat(["-J", "--no-warnings", "--playlist-items", String(pi || 1), "-o", outTpl], fmt, [url])));
        js.entries && (js = js.entries[0]);
        var rf = js.requested_formats, out = js.requested_downloads && js.requested_downloads[0] && js.requested_downloads[0].filename;
        if (!rf || 2 !== rf.length || !out || rf.some(function(x) { return "https" !== x.protocol || "mp4" !== x.ext && "m4a" !== x.ext })) throw new Error("صيغة ما بتزبط بالطريقة السريعة");
        out = r.join(r.dirname(outTpl), r.basename(out).replace(/\.\w+$/, "") + ".mp4");
        // يوتيوب بيفتح الرابط بعد كم ثانية (available_at)
        var wait = Math.max(rf[0].available_at || 0, rf[1].available_at || 0) * 1e3 + 400 - Date.now();
        wait > 0 && await new Promise(function(z) { setTimeout(z, Math.min(wait, 2e4)) });
        var tmpd = e.mkdtempSync(r.join(n.tmpdir(), "sbyt-")), total = 0, got = 0, t0 = Date.now(), outTmp = r.join(tmpd, "o.mp4");
        try {
            var parts = await Promise.all(rf.map(async function(x) {
                var ix = sbYtIndex(await sbYtBytes(x.url, x.http_headers, 0, 524287)), sg = ix.segs.filter(function(z) { return z.t + z.d > from && z.t < to });
                if (!sg.length) throw new Error("الوقت برّا الفيديو");
                var a0 = sg[0].o, b0 = sg[sg.length - 1].o + sg[sg.length - 1].s;
                return total += b0 - a0, { x: x, init: ix.init, a: a0, b: b0, t: sg[0].t }
            }));
            var jobs = [], CH = 1048576;
            parts.forEach(function(pt, k) {
                pt.f = r.join(tmpd, k + ".mp4"), pt.fd = e.openSync(pt.f, "w"), e.writeSync(pt.fd, pt.init, 0, pt.init.length, 0);
                for (var z = pt.a; z < pt.b; z += CH) jobs.push({ pt: pt, a: z, b: Math.min(pt.b, z + CH) - 1 })
            });
            var ji = 0, bad = null, onN = function(c1) {
                got += c1;
                var sp = got / Math.max(.3, (Date.now() - t0) / 1e3);
                sbDlInfo = { got: got, total: total, speed: sp, eta: sbFmtEta((total - got) / Math.max(1, sp)), frag: "" };
                sbDlBar(el, Math.min(100, got / total * 100))
            };
            try {
                await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(async function() {
                    while (ji < jobs.length && !bad) {
                        var J = jobs[ji++], bf = null;
                        for (var tr = 0; tr < 3 && !bf; tr++) try { bf = await sbYtBytes(J.pt.x.url, J.pt.x.http_headers, J.a, J.b) } catch (x) { if (2 === tr) throw bad = x, x }
                        if (bf.length !== J.b - J.a + 1) throw bad = new Error("قطعة ناقصة");
                        e.writeSync(J.pt.fd, bf, 0, bf.length, J.pt.init.length + J.a - J.pt.a), onN(bf.length)
                    }
                }))
            } finally { parts.forEach(function(pt) { try { e.closeSync(pt.fd) } catch (x) {} }) }
            sbDlInfo = null, say("أقصّ المقطع بدقّة…");
            await new Promise(function(ok, no) {
                var er = "", cp = a.spawn(ff, ["-hide_banner", "-y", "-ss", String(Math.max(0, from - parts[0].t)), "-i", parts[0].f, "-ss", String(Math.max(0, from - parts[1].t)), "-i", parts[1].f, "-t", String(to - from), "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264", "-preset", "veryfast", "-crf", "17", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", outTmp]);
                cp.stderr.on("data", function(d) {
                    er = (er + d).slice(-600);
                    var g = /time=\s*(\d+):(\d+):([\d.]+)/.exec(String(d));
                    g && sbDlBar(el, Math.min(100, (+g[1] * 3600 + +g[2] * 60 + +g[3]) / (to - from) * 100))
                }), cp.on("error", no), cp.on("close", function(c1) { c1 ? no(new Error(er.slice(-200))) : ok() })
            });
            e.copyFileSync(outTmp, out);
            return out
        } finally {
            sbDlInfo = null;
            ["0.mp4", "1.mp4", "o.mp4"].forEach(function(z) { try { e.unlinkSync(r.join(tmpd, z)) } catch (x) {} });
            try { e.rmdirSync(tmpd) } catch (x) {}
        }
    }
    function jt(t, e, k) {
        var isYt = /yt-dlp/i.test(String(t || ""));
        isYt && sbYtRun++;
        var pr = jt0(t, e, k), dec = function() { isYt && (sbYtRun = Math.max(0, sbYtRun - 1)) };
        return pr.then(dec, dec), pr
    }
    // يوتيوب صار يطلب مشغّل جافاسكربت (deno أو node أو bun) مع yt-dlp وإلا الفيديو بيرجع 403 أو «Requested format is not available».
    // منفتّش على مشغّل موجود بالجهاز ومنعطيه للأداة
    var YT_JSR = null;
    function ytJsRt() {
        if (YT_JSR) return YT_JSR.a;
        var home = n.homedir(), W = "win32" === process.platform, x = W ? ".exe" : "", cand = [
            ["deno", r.join(home, ".subtitlebuilder", "bin", "deno" + x)], ["deno", r.join(home, ".deno", "bin", "deno" + x)],
            ["deno", "/opt/homebrew/bin/deno"], ["deno", "/usr/local/bin/deno"],
            ["node", "/opt/homebrew/bin/node"], ["node", "/usr/local/bin/node"], ["node", "/usr/bin/node"],
            ["bun", "/opt/homebrew/bin/bun"], ["bun", "/usr/local/bin/bun"], ["bun", r.join(home, ".bun", "bin", "bun")]
        ];
        W && (cand = cand.concat([["node", "C:\\Program Files\\nodejs\\node.exe"], ["deno", r.join(home, ".deno", "bin", "deno.exe")]]));
        try { (process.env.PATH || "").split(W ? ";" : ":").forEach(function(d) { d && ["deno", "node", "bun"].forEach(function(nm) { cand.push([nm, r.join(d, nm + x)]) }) }) } catch (z) {}
        for (var i = 0; i < cand.length; i++) { try { if (e.existsSync(cand[i][1])) return (YT_JSR = { a: ["--js-runtimes", cand[i][0] + ":" + cand[i][1]] }).a } catch (z) {} }
        return (YT_JSR = { a: [] }).a
    }
    function jt0(t, e, k) {
        // yt-dlp: نضيف مشغّل الجافاسكربت (لازم ليوتيوب)
        /yt-dlp/i.test(String(t || "")) && e.indexOf("--js-runtimes") < 0 && e.indexOf("-U") < 0 && (e = ytJsRt().concat(e));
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
            // «--print» بيخلّي yt-dlp ساكت (ما بيطبع نسبة التنزيل) — «--progress» بيرجّعها، و«--newline» سطر لكل تحديث
            e.indexOf("-U") < 0 && (e = ["--progress", "--newline"].concat(e));
            var ffDur = 0, ffT0 = Date.now(), ffPrev = null;
            var ffLine = function(ln) {
                // تنزيل مقطع (--download-sections) بيصير عن طريق ffmpeg: «size= 2048KiB time=00:00:07.50 … speed=1.5x»
                var dm = /Duration:\s*(\d+):(\d+):([\d.]+)/.exec(ln);
                dm && !ffDur && (ffDur = +dm[1] * 3600 + +dm[2] * 60 + +dm[3]);
                var tm = /time=\s*(\d+):(\d+):([\d.]+)/.exec(ln);
                if (!tm) return;
                var sec = +tm[1] * 3600 + +tm[2] * 60 + +tm[3], D = sbDlSecDur || ffDur, got = sbParseSize((/size=\s*([\d.]+\s*[KMGT]?i?B)/i.exec(ln) || [])[1]), now = Date.now();
                var sp = got / Math.max(.5, (now - ffT0) / 1e3); // متوسط من البداية — أثبت من فرق لحظي (الحجم بيتحدّث بقفزات)
                ffPrev = { t: now, g: got };
                var pc0 = D ? Math.min(99.9, sec / D * 100) : 0, xs = (/speed=\s*([\d.]+)x/.exec(ln) || [])[1];
                var eta = D && xs && +xs > 0 ? Math.max(0, (D - sec) / +xs) : 0;
                sbDlInfo = { got: got, total: pc0 > 3 ? got / (pc0 / 100) : 0, speed: sp > 0 ? sp : 0, eta: eta ? sbFmtEta(eta) : "", frag: "" };
                try { k(Math.round(pc0 * 10) / 10) } catch (pe) {}
            };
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
                        // «[download]  42.3% of ~ 12.34MiB at  1.23MiB/s ETA 00:10 (frag 3/40)»
                        var pc0 = parseFloat(m[1]), tot = sbParseSize((/\bof\s+~?\s*([\d.]+\s*[KMGT]?i?B)/i.exec(ln) || [])[1]),
                            sp = sbParseSize((/\bat\s+([\d.]+\s*[KMGT]?i?B)\/s/i.exec(ln) || [])[1]),
                            et = (/ETA\s+([\d:]+)/.exec(ln) || [])[1] || "", fr = (/\(frag\s+(\d+\/\d+)\)/.exec(ln) || [])[1] || "";
                        sbDlInfo = { got: tot ? tot * pc0 / 100 : 0, total: tot, speed: sp, eta: et.replace(/^00:(?=\d\d:\d\d$)/, ""), frag: fr };
                        k(pc0)
                    } catch (pe) {}
                })
            }), cp.stderr && cp.stderr.on("data", function(d) {
                var s2 = d.toString();
                err = (err + s2).slice(-2e4);
                s2.split(/\r|\n/).forEach(ffLine)
            }), cp.on("error", function(e2) {
                done = !0, clearTimeout(kt), r(e2)
            }), cp.on("close", function(code) {
                done = !0, clearTimeout(kt), code ? r(new Error(String(err || out).split("\n").filter(Boolean).slice(-3).join(" "))) : n(out.split(/\r|\n/).filter(function(l0) { return !/^\s*\[download\]/.test(l0) }).join("\n"))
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
        var inf = el.parentNode.querySelector(".dlinfo");
        if (done) return sbDlInfo = null, inf && (inf.hidden = !0), void(bar && (bar.hidden = !0));
        bar || (bar = document.createElement("div"), bar.className = "pbar dlbar", bar.innerHTML = '<div class="pbar-fill"></div>', el.parentNode.insertBefore(bar, el.nextSibling));
        bar.hidden = !1;
        var fill = bar.querySelector(".pbar-fill");
        fill && (fill.style.width = Math.max(0, Math.min(100, pct || 0)) + "%");
        // تحت الشريط: النسبة · كم نزل من كم · السرعة · الوقت الباقي
        inf || (inf = document.createElement("div"), inf.className = "dlinfo", inf.style.cssText = "font-size:11px;opacity:.85;margin-top:3px;direction:rtl", bar.parentNode.insertBefore(inf, bar.nextSibling));
        var it0 = sbDlInfoText();
        inf.hidden = !1, inf.textContent = Math.round(pct || 0) + "٪" + (it0 ? " · " + it0 : "")
    }
    // اسم المنصة من الرابط — نعرضه بدل اسم طريقة الدخول (بملف الكوكيز/بدون تسجيل دخول...)
    // اللي مش مفهوم لمستخدم عادي، وبنستثني ذكر الكوكيز إلا لإنستغرام/فيسبوك وين فعلاً بتُستخدم.
    function sbPlatformName(u) {
        u = String(u || "");
        return /youtube\.com|youtu\.be/i.test(u) ? "يوتيوب" : /instagram\.com/i.test(u) ? "إنستغرام" : /facebook\.com|fb\.watch/i.test(u) ? "فيسبوك" : /(?:twitter|x)\.com/i.test(u) ? "تويتر/X" : /tiktok\.com/i.test(u) ? "تيك توك" : /(?:^|\/\/)(?:www\.)?(?:t|telegram)\.me/i.test(u) ? "تيليغرام" : "الفيديو"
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
    // ===== تيلجرام بحسابك (أداة tdl): الفيديوهات الكبيرة اللي صفحة المعاينة ما بتعرضها («Media is too big») =====
    // تسجيل الدخول بيصير بنافذة تيرمنال: المستخدم بيكتب رقمه والكود بنفسه — الإضافة ما بتشوفهم
    var TG_VER = "v0.20.4", TG_SHA = {
        "tdl_MacOS_arm64.tar.gz": "7ea79e68c3f46a5dccdbd0356220a3a689cc00d715fbce9dcabde7f18bb99365",
        "tdl_MacOS_64bit.tar.gz": "e9c41d70a706e301666e8973cf08c9cb711ba9c11ed0711c8a113835e2fc4e41",
        "tdl_Windows_64bit.zip": "3f219779c07a4be628c34491b9910c18a3b0a0ca0b0aa4f283bb83ab33b007c8",
        "tdl_Windows_arm64.zip": "70d933fb511ffc96f22ee0f896e64e2d1921ba108c527fdf5f4a82c66c4b8ec7"
    };
    function sbIsTg(u) { return /(^|\/\/)(www\.)?(t|telegram)\.me\//i.test(String(u || "")) }
    function tgBin() { return r.join(n.homedir(), ".subtitlebuilder", "bin", "win32" === process.platform ? "tdl.exe" : "tdl") }
    function tgMark() { return r.join(n.homedir(), ".subtitlebuilder", "tg_login_ok") }
    function tgReady() { return e.existsSync(tgBin()) && e.existsSync(tgMark()) }
    var _tgInst = null;
    function tgInstall() {
        if (e.existsSync(tgBin())) return Promise.resolve(tgBin());
        if (_tgInst) return _tgInst;
        _tgInst = (async function() {
            var win = "win32" === process.platform, asset = win ? ("arm64" === process.arch ? "tdl_Windows_arm64.zip" : "tdl_Windows_64bit.zip") : "arm64" === process.arch ? "tdl_MacOS_arm64.tar.gz" : "tdl_MacOS_64bit.tar.gz";
            if ("darwin" !== process.platform && !win) throw new Error("نظام مش مدعوم");
            var dir = r.dirname(tgBin()), tmp = r.join(n.tmpdir(), "sb_" + asset), xd = r.join(n.tmpdir(), "sb_tdl_" + Date.now());
            e.mkdirSync(dir, { recursive: !0 });
            f("بنزّل أداة تيلجرام (tdl، حوالي 14 ميغا، مرة وحدة)…", "w");
            await At("https://github.com/iyear/tdl/releases/download/" + TG_VER + "/" + asset, tmp, 0, sbAtP("⬇️ tdl", function(m) { fLive("dl-tdl", m, "w") }));
            var sh = require("crypto").createHash("sha256").update(e.readFileSync(tmp)).digest("hex");
            if (sh !== TG_SHA[asset]) throw new Error("ملف أداة تيلجرام مش مطابق (checksum) — ما رح أشغّله");
            e.mkdirSync(xd, { recursive: !0 });
            win ? a.execFileSync("powershell", ["-NoProfile", "-Command", "Expand-Archive -Force -LiteralPath '" + tmp.replace(/'/g, "''") + "' -DestinationPath '" + xd.replace(/'/g, "''") + "'"], { windowsHide: !0 }) : a.execFileSync("/usr/bin/tar", ["-xzf", tmp, "-C", xd]);
            e.copyFileSync(r.join(xd, win ? "tdl.exe" : "tdl"), tgBin()), win || e.chmodSync(tgBin(), 493);
            try { e.unlinkSync(tmp), e.rmSync(xd, { recursive: !0, force: !0 }) } catch (x) {}
            return tgBin()
        })().catch(function(x) { _tgInst = null; throw x });
        return _tgInst
    }
    // بيفتح نافذة تيرمنال فيها تسجيل الدخول — بعد ما ينجح بيعمل علامة، واللوحة بتلقطها لحالها
    async function tgLogin(logTab) {
        var f = function(m0, c0) { sbF(m0, c0, logTab || sbLogOwner()) };
        try {
            var bin = await tgInstall(), mk = tgMark();
            try { e.unlinkSync(mk) } catch (x) {}
            if ("win32" === process.platform) {
                var bat = r.join(n.tmpdir(), "sb_tg_login.bat");
                e.writeFileSync(bat, "@echo off\r\nchcp 65001 >nul\r\necho Telegram login - enter your phone number with country code (e.g. +962...), then the code Telegram sends you.\r\n\"" + bin + "\" login -T code && (type nul > \"" + mk + "\" & echo. & echo DONE - close this window and go back to the panel.)\r\npause\r\n");
                a.spawn("powershell", ["-NoProfile", "-Command", "Start-Process -FilePath '" + bat.replace(/'/g, "''") + "'"], { detached: !0, windowsHide: !0 }).unref()
            } else {
                var shf = r.join(n.tmpdir(), "sb_tg_login.command");
                e.writeFileSync(shf, "#!/bin/sh\nclear\necho '— تسجيل دخول تيلجرام للإضافة —'\necho 'اكتب رقمك مع مقدّمة الدولة (مثلاً +962…)، وبعدين الكود اللي بيوصلك على تيلجرام.'\necho\n'" + bin.replace(/'/g, "'\\''") + "' login -T code && touch '" + mk.replace(/'/g, "'\\''") + "' && echo && echo '✓ تم — سكّر هالنافذة وارجع للإضافة.'\n"), e.chmodSync(shf, 493);
                a.execFile("/usr/bin/open", ["-a", "Terminal", shf])
            }
            f("فتحتلك نافذة تيرمنال: اكتب فيها رقمك والكود اللي بيوصلك على تيلجرام (انت بتكتبهم، الإضافة ما بتشوفهم). أول ما يخلص، تيلجرام بيصير ينزّل الفيديوهات الكبيرة.", "w");
            var t0 = Date.now(), iv = setInterval(function() {
                tgReady() ? (clearInterval(iv), f("✓ تيلجرام مربوط بحسابك — جرّب التنزيل من جديد.", "ok"), document.querySelectorAll(".tg-login-btn").forEach(function(b) { b.remove() })) : Date.now() - t0 > 6e5 && clearInterval(iv)
            }, 2e3)
        } catch (x) { f("تسجيل تيلجرام: " + (x.message || x), "e") }
    }
    // تنزيل رسالة تيلجرام بحسابك — بيرجّع مسار الملف
    var sbTgNoMedia = {};
    // ===== sbtg: أداتنا لتيليغرام (tools/sbtg، مبنية على gotd الجديد) — بتشوف المنشورات الجديدة (rich_message) اللي فيها كذا
    // فيديو وصورة برسالة وحدة، والألبومات. بتستعمل تسجيل دخول tdl نفسه (قراءة بس). بتنزل من bin/ بالريبو مع فحص البصمة.
    var SBTG_SHA = {
        "sbtg-darwin-arm64": "ff5e1075d83fc7c7e5838b330f33576b122a56c78d7ab519ca1efc88f69729c9",
        "sbtg-darwin-amd64": "9a41a662f0a659bd4667fc37186294d4dbab799db6d2d2713ec046cb87e54d30",
        "sbtg-windows-amd64.exe": "bf10f016a3d112c3fc00910ba16f497ccfb44713aeacda9670aa3c65faa7a85f",
        "sbtg-windows-arm64.exe": "069f27d85340f06eb96c7c2e0ab2428b855e1d3b83bbe4e891765de3a7caad90"
    };
    function sbtgAsset() { return "win32" === process.platform ? "arm64" === process.arch ? "sbtg-windows-arm64.exe" : "sbtg-windows-amd64.exe" : "darwin" === process.platform ? "arm64" === process.arch ? "sbtg-darwin-arm64" : "sbtg-darwin-amd64" : "" }
    function sbtgBin() { return r.join(n.homedir(), ".subtitlebuilder", "bin", "win32" === process.platform ? "sbtg.exe" : "sbtg") }
    // البرامج المساعدة: من نفس الـ commit اللي اتحدّثت منه الإضافة (بصماتها مكتوبة بـ main.js هاد)، وإذا ما انعرف أو فشل ← من main
    // قبل: دايماً من main، فبعد أي إصدار جديد (أو كاش GitHub لـ ٥ دقايق) كانت تطلع «checksum» وتوقف تيليغرام/الكيبورد
    function sbBinUrls(name) {
        var RAW = "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/", out = [];
        try { var st = JSON.parse(e.readFileSync(r.join(extRoot, "update-state.json"), "utf8")); /^[0-9a-f]{40}$/.test(st && st.commit || "") && out.push(RAW + st.commit + "/bin/" + name) } catch (x) {}
        return out.concat([RAW + "main/bin/" + name])
    }
    window.__sbBinUrls = sbBinUrls;
    // بينزّل البرنامج ويتأكد من بصمته؛ بيجرّب الروابط بالترتيب
    async function sbBinFetch(name, dst, sha, prog) {
        var us = sbBinUrls(name), last = null;
        for (var q = 0; q < us.length; q++) {
            try {
                await At(us[q] + "?t=" + Date.now(), dst, 0, prog);
                if (require("crypto").createHash("sha256").update(e.readFileSync(dst)).digest("hex") === sha) return dst;
                last = new Error("checksum");
            } catch (x) { last = x }
            try { e.unlinkSync(dst) } catch (x) {}
        }
        throw last || new Error("download")
    }
    var _sbtgInst = null;
    function sbtgSha(fp) { try { return require("crypto").createHash("sha256").update(e.readFileSync(fp)).digest("hex") } catch (x) { return "" } }
    function sbtgEnsure() {
        var as = sbtgAsset();
        if (!as) return Promise.reject(new Error("نظام مش مدعوم"));
        if (e.existsSync(sbtgBin()) && sbtgSha(sbtgBin()) === SBTG_SHA[as]) return Promise.resolve(sbtgBin());
        if (_sbtgInst) return _sbtgInst;
        _sbtgInst = (async function() {
            var tmp = r.join(n.tmpdir(), "sb_" + as + "_" + Date.now());
            e.mkdirSync(r.dirname(sbtgBin()), { recursive: !0 });
            f("بنزّل أداة تيليغرام الجديدة (حوالي 16 ميغا، مرة وحدة)…", "w");
            try { await sbBinFetch(as, tmp, SBTG_SHA[as], sbAtP("⬇️ أداة تيليغرام", function(m) { fLive("dl-sbtg", m, "w") })) }
            catch (xd) { throw /checksum/.test(xd && xd.message || "") ? new Error("ملف أداة تيليغرام مش مطابق (checksum) — ما رح أشغّله. حدّث الإضافة وجرّب كمان مرة") : xd }
            e.copyFileSync(tmp, sbtgBin()), "win32" !== process.platform && e.chmodSync(sbtgBin(), 493);
            try { e.unlinkSync(tmp) } catch (x) {}
            return sbtgBin()
        })().catch(function(x) { _sbtgInst = null; throw x });
        return _sbtgInst
    }
    function sbtgRun(args, onLine, ms) {
        return sbtgEnsure().then(function(bin) {
            return new Promise(function(ok, bad) {
                var cp = a.spawn(bin, args, { windowsHide: !0 }), out = "", err = "", buf = "";
                cp.stdout.on("data", function(d) {
                    var s2 = d.toString(); out += s2, buf += s2;
                    var ls = buf.split(/\r?\n/); buf = ls.pop();
                    ls.forEach(function(ln) { try { onLine && onLine(ln) } catch (x) {} })
                });
                cp.stderr.on("data", function(d) { err = (err + d.toString()).slice(-4e3) });
                var kt = setTimeout(function() { try { cp.kill() } catch (x) {} }, ms || 18e5);
                cp.on("error", function(x) { clearTimeout(kt), bad(x) });
                cp.on("close", function(code) {
                    clearTimeout(kt), buf && onLine && onLine(buf);
                    if (0 === code) return ok(out);
                    var m0 = /ERR (.+)/.exec(err);
                    bad(new Error(m0 ? m0[1] : "sbtg: " + err.replace(/\s+/g, " ").slice(-240)))
                })
            })
        })
    }
    async function sbtgScan(url) {
        var out = await sbtgRun(["scan", url], null, 12e4), d = JSON.parse(out.trim().split(/\n/).pop());
        return (d.items || []).map(function(x) { return { kind: x.kind, dur: x.dur || 0, size: x.size || 0, title: x.name || "", url: url, tgi: x.i } })
    }
    // بيرجّع مسار الملف. idx: رقم العنصر بالمنشور، أو "v" = أول فيديو
    async function sbtgDownload(url, idx, dir, onPct) {
        var last = "";
        await sbtgRun(["dl", url, String(null == idx ? "v" : idx), dir], function(ln) {
            var m1 = /^PCT ([\d.]+)/.exec(ln);
            m1 && onPct && onPct(Math.round(10 * parseFloat(m1[1])) / 10);
            var m2 = /^FILE (.+)$/.exec(ln);
            m2 && (last = m2[1].trim())
        });
        if (!last || !e.existsSync(last)) throw new Error("sbtg: ما طلع ملف");
        return last
    }
    // رسالة الفشل لتيليغرام: حسب السبب الحقيقي
    function sbTgHint(url) {
        return sbTgNoMedia[url] ? " — هالمنشور حتى بحسابك ما فيه فيديو أو صورة بتقدر أي أداة تنزّلها: تيليغرام بيعرضه بس جوّا تطبيقه («Please open Telegram to view this post»)، غالباً بث مباشر أو نوع وسائط جديد. افتحه بتطبيق تيليغرام، احفظ الفيديو، وارفعه بزر «ارفع الفيديو من جهازك»." : " — تيليغرام غالباً بيحتاج حجم الفيديو يكون أصغر من حد المعاينة (حوالي ٢٠ ميغا) حتى تقدر الأداة تشوفه بدون تسجيل دخول. لو الفيديو أكبر من هيك ما في طريقة آلية تجيبه — نزّله يدوياً من تطبيق تيليغرام نفسه وارفعه بزر «ارفع الفيديو من جهازك» تحت."
    }
    function tgDownload(url, dir, onPct) {
        return new Promise(function(ok, bad) {
            var u = String(url).replace(/[?#].*$/, "").replace(/\/s\//, "/"), t0 = Date.now(), out = "", buf = "";
            try { e.mkdirSync(dir, { recursive: !0 }) } catch (x) {}
            var cp = a.spawn(tgBin(), ["dl", "-u", u, "-d", dir, "--skip-same", "--template", "tg-{{ .DialogID }}-{{ .MessageID }}-{{ filenamify .FileName }}"], { windowsHide: !0 });
            var on = function(d) {
                var s2 = d.toString();
                out = (out + s2).slice(-4e3), buf += s2;
                var ls = buf.split(/\r|\n/); buf = ls.pop();
                ls.forEach(function(ln) {
                    var m1 = /(\d{1,3}(?:\.\d+)?)%/.exec(ln);
                    if (!m1) return;
                    var pc0 = parseFloat(m1[1]), szs = ln.match(/[\d.]+\s*[KMGT]i?B/gi) || [], sp = sbParseSize(((/([\d.]+\s*[KMGT]i?B)\/s/i.exec(ln) || [])[1]));
                    var got = sbParseSize(szs[0]), tot = pc0 > 1 && got ? got / (pc0 / 100) : 0;
                    sbDlInfo = { got: got, total: tot, speed: sp, eta: ((/ETA:?\s*([\dhms]+)/i.exec(ln) || [])[1] || ""), frag: "" };
                    try { onPct && onPct(Math.round(pc0 * 10) / 10) } catch (x) {}
                })
            };
            cp.stdout.on("data", on), cp.stderr.on("data", on);
            var kt = setTimeout(function() { try { cp.kill() } catch (x) {} }, 18e5);
            cp.on("error", function(x) { clearTimeout(kt), bad(x) });
            cp.on("close", function(code) {
                clearTimeout(kt);
                var best = "", bt = 0, mid0 = (/(\d+)$/.exec(u) || [])[1];
                // أول شي: الملف اللي اسمه فيه رقم هالمنشور (تنزيلين Telegram سوا بنفس المجلد ما بيتبادلوا الملفات)
                try { mid0 && e.readdirSync(dir).some(function(fn) { return !/\.tmp$/i.test(fn) && new RegExp("^tg-[-\\d]+-" + mid0 + "-").test(fn) && (best = r.join(dir, fn)) }) } catch (x) {}
                if (!best) try { e.readdirSync(dir).forEach(function(fn) { if (!/^tg-/.test(fn) || /\.tmp$/i.test(fn)) return; var fp = r.join(dir, fn), st = e.statSync(fp); st.mtimeMs >= t0 - 2e3 && st.mtimeMs > bt && (bt = st.mtimeMs, best = fp) }) } catch (x) {}
                if (best) return ok(best);
                // tdl ما بيطبع السبب — بيكتبه بسجلّه: «Message has no media» = المنشور نوعه ما بينزل بأي أداة
                try {
                    var mid = (/-?(\d+)$/.exec(u) || [])[1], lg = e.readFileSync(r.join(n.homedir(), ".tdl", "log", "latest.log"), "utf8").slice(-6e3);
                    if (mid && new RegExp('Message has no media[^\\n]*"message_id": ?' + mid + "\\b").test(lg)) { sbTgNoMedia[url] = 1; return bad(new Error("tdl: المنشور ما فيه فيديو أو صورة بتنزل (Message has no media)")) }
                } catch (x) {}
                /auth|login|unauthor|session/i.test(out) && (function() { try { e.unlinkSync(tgMark()) } catch (x) {} })();
                bad(new Error("tdl: " + out.replace(/\s+/g, " ").slice(-240)))
            })
        })
    }

    function sbDlFallback(el, url, onPick, onRetry) {
        if (!el || !el.parentNode) return;
        var wrap = el.parentNode.querySelector(".dlfallback");
        wrap || (wrap = document.createElement("div"), wrap.className = "dlfallback", el.parentNode.appendChild(wrap));
        wrap.innerHTML = "";
        // 🔄 حاول مرة تانية — بيشيل رسالة الفشل وبيعيد نفس التنزيل
        if (onRetry) {
            var br = document.createElement("button");
            br.type = "button", br.className = "pill", br.textContent = "🔄 حاول مرة تانية", br.onclick = function() {
                var p0 = el.parentNode;
                if (p0) { var d1 = p0.querySelector(".dlerr"); d1 && d1.remove(); }
                wrap.remove();
                try { onRetry() } catch (x) { f("إعادة المحاولة: " + (x.message || x), "e") }
            };
            wrap.appendChild(br)
        }
        var plat = sbPlatformName(url),
            fast = sbFastSites[plat];
        if (sbIsTg(url) && !tgReady() && "linux" !== process.platform) {
            var bt0 = document.createElement("button");
            bt0.type = "button", bt0.className = "pill tg-login-btn", bt0.style.cssText = "background:#229ed9;color:#fff;border:0", bt0.textContent = "✈ سجّل دخول تيلجرام (للفيديوهات الكبيرة)", bt0.onclick = tgLogin;
            wrap.appendChild(bt0)
        }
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
                var fail = function(x) { try { ws.destroy() } catch (y) {} try { e.unlinkSync(tmp) } catch (y) {} reject(x || new Error("جوجل درايف: انقطع التنزيل")) };
                res.on("error", fail), res.on("aborted", function() { fail() });
                res.pipe(ws), ws.on("finish", function() {
                    onProg(100), ws.close(function() {
                        try {
                            e.renameSync(tmp, dest), resolve(dest)
                        } catch (err) {
                            reject(err)
                        }
                    })
                }), ws.on("error", fail)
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
                }).on("error", reject).setTimeout(9e4, function() { this.destroy(new Error("جوجل درايف: انتهت المهلة")) })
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

    function Bt(t, hq) {
        // hq (تاب «تحميل» ← أعلى جودة): أعلى دقة أول (حتى لو VP9/AV1)، وبعدين بنحوّلها H.264 عشان بريمير
        if (t && hq) return ["-N", "8", "-S", "res,fps,vcodec:h264,acodec:m4a", "-f", "bv*+ba/b", "--merge-output-format", "mp4"].concat(/[\\\/]/.test(t) ? ["--ffmpeg-location", r.dirname(t)] : []);
        // على ويندوز ffFind ممكن يرجّع "ffmpeg" (من الـ PATH) بلا مسار — وقتها yt-dlp بيلاقيه لحاله
        // -N 8: الفيديو بينزل 8 قطع بنفس الوقت (يوتيوب/رويترز/HLS) — أسرع بكتير من خط واحد
        return t ? ["-N", "8", "-S", "vcodec:h264,res,acodec:m4a", "-f", "bv*+ba/b", "--merge-output-format", "mp4"].concat(/[\\\/]/.test(t) ? ["--ffmpeg-location", r.dirname(t)] : []) : ["-N", "8", "-f", "b[ext=mp4][vcodec^=avc]/b[ext=mp4]/b"]
    }
    // ملف «فيديو» طلع صورة (درايف فيه صورة ملتقطة PNG/JPG): منصلّح امتداده وما منحوّله — بريمير بيحطه كصورة ثابتة
    function sbImgFix(t) {
        try {
            var fd = e.openSync(t, "r"), b = Buffer.alloc(12);
            e.readSync(fd, b, 0, 12, 0), e.closeSync(fd);
            var ext = 0x89 === b[0] && 0x50 === b[1] && 0x4e === b[2] ? ".png" : 0xff === b[0] && 0xd8 === b[1] ? ".jpg" : "GIF8" === b.toString("latin1", 0, 4) ? ".gif" : "RIFF" === b.toString("latin1", 0, 4) && "WEBP" === b.toString("latin1", 8, 12) ? ".webp" : "";
            if (!ext) return "";
            if (r.extname(t).toLowerCase() === ext) return t;
            var np = t.replace(/\.[^.\/\\]*$/, "") + ext;
            e.renameSync(t, np);
            try { var h2 = t.replace(/\.mp4$/i, ".h264.mp4"); e.existsSync(h2) && 0 === e.statSync(h2).size && e.unlinkSync(h2) } catch (x) {}
            return np
        } catch (x) { return "" }
    }
    async function Ft(t, n, i) {
        var im0 = sbImgFix(t);
        if (im0) return i && i("صورة (مش فيديو) — بتنحط كصورة ثابتة"), im0;
        if (!n) return t;
        var o = /[\\\/]/.test(n) ? r.join(r.dirname(n), "win32" === process.platform ? "ffprobe.exe" : "ffprobe") : "ffprobe";
        if (/[\\\/]/.test(o) && !e.existsSync(o)) return t;
        var s = await new Promise(function(e) {
            a.execFile(o, ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=codec_name", "-of", "csv=p=0", t], {
                timeout: 6e4
            }, function(t, n) {
                e(t ? null : String(n || "").trim())
            })
        });
        if (null === s) return t;
        if (!s) { try { e.unlinkSync(t) } catch (z) {} } // ملف تالف من محاولة فاشلة: منمسحه حتى المحاولة الجاية تنزّله من جديد (yt-dlp كان يتخطّاه لأنه موجود)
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

    // ===== دور التنزيلات: لحد 3 بنفس الوقت (كان واحد ورا التاني). فشل وحدة ما بيوقف الباقي =====
    var sbDlQ = [], sbDlActive = 0, SB_DL_MAX = 3;
    function sbDlPump() { for (; sbDlActive < SB_DL_MAX && sbDlQ.length;) sbDlQ.shift()() }
    function sbDlSlot(fn) {
        return new Promise(function(res, rej) {
            sbDlQ.push(function() { sbDlActive++, Promise.resolve().then(fn).then(res, rej).then(function() { sbDlActive--, sbDlPump() }) }), sbDlPump()
        })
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
        return o("في الانتظار…"), sbDlSlot(async function() {
            var plat = sbPlatformName(t.url),
                ffp, u, dlDir, startTime = Date.now();

            async function finishWithFile(filePath) {
                try {
                    if (!filePath || !e.existsSync(filePath)) return void f("الملف غير موجود.", "e");
                    o("جاري المعالجة…");
                    var fp = await Ft(filePath, ffp, o);
                    dlmap[t.url] = fp, sbDlMapSet(t.url, dlmap[t.url]);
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
                var hMat = await matDir(matCur("vg"), MAT_VIDEO).catch(function() { return "" });
                hMat && (dlDir = hMat);
                try {
                    e.mkdirSync(dlDir, {
                        recursive: !0
                    })
                } catch (t) {}
                ffp = ffFind();
                if (!ffp) try { ffp = await ffAuto(o) } catch (ffe) {}
                var v = ["--no-playlist", "--no-warnings", "-o", r.join(dlDir, "%(title).50B-%(id)s.%(ext)s"), "--print", "after_move:filepath"];
                v = Bt(ffp).concat(v);
                var g = It(t.url),
                    w = null,
                    b = [],
                    x = !1;
                g = /instagram\.com|facebook\.com|fb\.watch/i.test(t.url) ? Dt(g) : g;
                if (sbIsTg(t.url) && tgReady()) try {
                    o("جاري التنزيل… تيلجرام (حسابك)");
                    w = await tgDownload(t.url, dlDir, function(pc) { o("جاري التنزيل… تيلجرام (حسابك) — " + pc + "٪"), sbDlBar(a, pc) })
                } catch (tgE) { b.push("تيلجرام (حسابك): " + String(tgE.message || tgE).slice(0, 200)), w = null }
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
                // موقع مش معروف/ما لقى فيديو: منطلّع رابط الفيديو من الصفحة (أو بالمتصفح المخفي)
                if (null == w && !/youtube\.com|youtu\.be|instagram\.com|facebook\.com|fb\.watch|tiktok\.com|twitter\.com|\/\/(www\.)?x\.com|t\.me\/|telegram\.me|drive\.google/i.test(t.url) && /Unsupported URL|No video|Unable to extract|\[generic\]/i.test(b.join(" "))) try {
                    o("بدوّر على الفيديو جوا الصفحة…");
                    var hsn = await sbSniff(t.url, o), v2 = v.slice(), oi2 = v2.indexOf("-o");
                    oi2 >= 0 && (v2[oi2 + 1] = r.join(dlDir, hsn.title + ".%(ext)s"));
                    for (var hq0 = 0; hq0 < hsn.cands.length && null == w; hq0++) try { w = await jt(s, ["--referer", t.url].concat(v2, [hsn.cands[hq0]]), function(pc) { o("جاري التنزيل… من الصفحة — " + pc + "٪"), sbDlBar(a, pc) }) } catch (he) { b.push("من الصفحة: " + String(he.message || he).slice(0, 140)) }
                } catch (hse) { b.push("قراءة الصفحة: " + String(hse.message || hse).slice(0, 140)) }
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
                E = await Ft(E, ffp, o), dlmap[t.url] = E, sbDlMapSet(t.url, dlmap[t.url]);
                var S = await m("sb_importFile", E, u ? "01_Video" : "");
                c.dl[t.url] = !0, sbDlBar(a, 0, !0), o(S && S.ok ? "✓ نُزّل واستُورد" : "✓ نُزّل"), f("نُزّل " + r.basename(E) + (S && S.ok ? " واستُورد للمشروع." : " (في " + dlDir + ")."), "ok")
            } catch (e) {
                sbDlBar(a, 0, !0);
                o("⬇ أعد المحاولة");
                var C = String(e.message || e).slice(0, 400),
                    hasCookieFile = !!(i("raw-cookies") && i("raw-cookies").value || p("sb.cookies", "")).trim();
                if (/instagram\.com|facebook\.com|fb\.watch/i.test(t.url) && !hasCookieFile && /sign in|login|rate-?limit|429|403|private|restricted|consent|cookies|not available|unable to extract|HTTP Error 4\d\d/i.test(C)) C += " — إنستغرام/فيسبوك غالباً بيحتاج تسجيل دخول لتنزيل هذا الفيديو. جرّب: حمّل إضافة متصفح مثل «Get cookies.txt LOCALLY» وسجّل دخولك لإنستغرام فيها، صدّر ملف cookies.txt، وحدّده من حقل «ملف كوكيز» بإعدادات الخام — بيصير التنزيل مباشر بدون الاعتماد على فتح متصفحك.";
                /(?:^|\/\/)(?:www\.)?(?:t|telegram)\.me/i.test(t.url) && (C += sbTgHint(t.url));
                if (a && a.parentNode) {
                    var M = a.parentNode.querySelector(".dlerr") || document.createElement("div");
                    M.className = "dlerr", M.style.cssText = "flex-basis:100%;font-size:11px;color:#ff8a80;direction:ltr;text-align:left;word-break:break-all", M.textContent = C, M.parentNode || a.parentNode.appendChild(M)
                }
                sbDlFallback(a, t.url, finishWithFile, function() { Ht(t, a) });
                f("تعذّر تنزيل " + t.url.slice(0, 70) + ": " + C, "e")
            }
        })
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
                        projRoot: r.resolve(r.dirname(t.project)),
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
                    // ملف من برّا مجلد المشروع (مكتبة مشتركة، مشروع تاني، هارد تاني): منسخه بس وما منلمس الأصل
                    var inside = t.projRoot && 0 === r.resolve(i).indexOf(t.projRoot + r.sep);
                    if (!inside) e.copyFileSync(i, o);
                    else try {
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
        // بالواجهة المبسّطة: إذا السكربت فيه «انسرت» باسم وصفة، منفعّل المقابلات لحالها؛ وما منزّل خامات من الروابط
        try {
            if (document.getElementById("view-vg").classList.contains("vg-simple")) {
                var hg = i("o-hasguest"), ad = i("o-autodl");
                hg && !hg.checked && e.inserts.some(function(x) { return x.name }) && (hg.checked = !0, hg.dispatchEvent(new Event("change")));
                ad && ad.checked && (ad.checked = !1, ad.dispatchEvent(new Event("change")))
            }
        } catch (x) {}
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
            }, function(rs) {
                if (rs.statusCode >= 300 && rs.statusCode < 400 && rs.headers.location) return rs.resume(), n(Ut(new URL(rs.headers.location, t).href, (e || 0) + 1));
                var a = [];
                rs.on("error", r), rs.on("aborted", function() { r(new Error("انقطع الاتصال")) });
                rs.on("data", function(t) {
                    a.push(t)
                }), rs.on("end", function() {
                    n({
                        status: rs.statusCode,
                        url: t,
                        body: Buffer.concat(a).toString("utf8")
                    })
                })
            }).on("error", r).setTimeout(6e4, function() { this.destroy(new Error("انتهت المهلة")) })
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

    // ===== توزيع الموقرتات على طريقة المونتير (مبني على 4 فيديوغرافات خلصانة) =====
    // - نص المصدر (رويترز…) بينزل Info Date لحاله، وهون منختار الموقرت للنص المقروء بس.
    // - ستراب/لاين (بالتناوب) تقريباً كل 9 ثواني (~18 كلمة)، على فقرة 2–3 أسطر و4–9 كلمات —
    //   والأولوية للفقرات اللي إلها مصدر (تصريح منسوب لجهة).
    // - هايلايت: أسماء الأشخاص (Word by Word)، الدول/القوائم، العبارات القصيرة المهمة، والأسئلة = Question.
    // - الباقي سطر عادي (سبتايتل). بنستعمل نوعين أو تلاتة هايلايت بالفيديو بس.
    function Zt2() {
        var t = c.text || "";
        if (!t.trim()) return 0;
        var pick = function(re) { return Wt(re) },
            STs = [pick(/text\s*strap(?!.*v\.?\s*2)/i), pick(/text\s*line/i), pick(/text\s*strap.*v\.?\s*2/i)].filter(Boolean),
            HP = pick(/word\s*by\s*word|highlight\s*0?3/i),
            HL = pick(/highlight\s*0?4/i),
            QM = pick(/question|سؤال/i),
            // الهايلايت الأساسي: 04 أو 02 (واحد بالفيديو). 01 Down بس للسطر اللي بينزل تحت بالمجموعة. 01 UP ما منستخدمه.
            phr = [pick(/highlight\s*0?4/i), pick(/highlight\s*0?2\b/i)].filter(Boolean),
            HD = pick(/highlight\s*0?1\s*down/i);
        if (!STs.length && !phr.length && !HP) return f("لا توجد موقرتات في المكتبة؛ أضف أو امسح مجلد القوالب أولاً.", "w"), 0;
        // نوع هايلايت العبارات: واحد بالفيديو كله (بيتغيّر من فيديو لفيديو)
        // كل ضغطة «نفّذ» = توزيعة جديدة: نوع الهايلايت، أنواع الستراب، الإيقاع، وقرارات ستراب/هايلايت بتتغيّر كل مرة
        var rs = (Date.now() ^ Math.floor(1e9 * Math.random())) >>> 0,
            rnd = function() {
                rs = rs + 1831565813 | 0;
                var x = Math.imul(rs ^ rs >>> 15, 1 | rs);
                x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
                return ((x ^ x >>> 14) >>> 0) / 4294967296
            },
            shuffle = function(a) { a = a.slice(); for (var k = a.length - 1; k > 0; k--) { var j = Math.floor(rnd() * (k + 1)), x = a[k]; a[k] = a[j], a[j] = x } return a };
        STs = shuffle(STs).slice(0, STs.length > 2 ? 1 + Math.floor(rnd() * 2) : STs.length);
        var HS = phr.length ? phr[Math.floor(rnd() * phr.length)] : HD || HP || STs[0];
        HP = HP && rnd() < .6 ? HP : HS, HL = HS;
        var EVERY = 13 + Math.floor(rnd() * 6), TAILP = .45 + .4 * rnd(), STRAPP = .55 + .35 * rnd();
        var u = g(t),
            wc = function(x) { return x.split(/\s+/).filter(Boolean).length },
            clean = function(x) { return x.replace(/[ً-ْـ"«»“”]/g, "") },
            marks = [], grpN = 0,
            add = function(a, b, mg, grp) {
                if (!mg || b <= a) return;
                for (var w0 = -1, w1 = -1, k = 0; k < u.length; k++) u[k].e > a && u[k].s < b && (w0 < 0 && (w0 = k), w1 = k);
                if (w0 < 0) return;
                var r = { start: u[w0].s, end: u[w1].e, mg: mg.id };
                null != grp && (r.grp = grp);
                c.marks.some(function(m) { return m.end > r.start && m.start < r.end }) || marks.push(r)
            },
            // سطرين/تلاتة فوق بعض: الأولين بالهايلايت الأساسي والتالت بـ 01 Down تحت؛ أكتر من 3 = مجموعات
            // فوق بعض = موقرتين بس ومن نفس النوع. 3 أسطر: منضمّ السطرين الأقصر جنب بعض (لو ≤5 كلمات) ومنطلع سطرين؛
            // وإلا أول سطرين فوق بعض والتالت لحاله. أكتر من 3 = أزواج.
            stack = function(L, g) {
                L = L.slice();
                // سطر من كلمة وحدة («دفع») بينضم للي قبله (أو بعده) لو المجموع ≤5 كلمات
                var CH = 22, fitJ = function(x, y) { return wc(x.t) + wc(y.t) <= 4 && (x.t + " " + y.t).replace(/ـ/g, "").length <= CH };
                for (var q1 = 0; q1 < L.length && L.length > 1; q1++)
                    if (1 === wc(L[q1].t)) {
                        var cp = q1 > 0 && fitJ(L[q1 - 1], L[q1]) ? L[q1 - 1].t.length : 1e9,
                            cn = q1 + 1 < L.length && fitJ(L[q1], L[q1 + 1]) ? L[q1 + 1].t.length : 1e9,
                            nb = cp === 1e9 && cn === 1e9 ? -1 : cp <= cn ? q1 - 1 : q1 + 1;
                        if (nb < 0) continue;
                        var lo = Math.min(q1, nb);
                        L.splice(lo, 2, { a: L[lo].a, b: L[lo + 1].b, t: L[lo].t + " " + L[lo + 1].t }), q1 = lo
                    }
                if (3 === L.length) {
                    var j1 = wc(L[0].t) + wc(L[1].t) <= wc(L[1].t) + wc(L[2].t) ? 0 : 1;
                    fitJ(L[j1], L[j1 + 1]) && L.splice(j1, 2, { a: L[j1].a, b: L[j1 + 1].b, t: L[j1].t + " " + L[j1 + 1].t })
                }
                for (var k = 0; k < L.length; k += 2) {
                    var part = L.slice(k, k + 2), gg = null != g && 0 === k ? g : ++grpN;
                    part.forEach(function(x) { add(x.a, x.b, HS, part.length > 1 ? gg : null) })
                }
            },
            wOf = function(pos) {
                for (var k = 0; k < u.length; k++) if (u[k].e > pos) return k;
                return u.length - 1
            },
            paras = [], re = /[^\n]+(?:\n[^\n]+)*/g, m;
        for (; m = re.exec(t);) {
            var ls = [], lr = /[^\n]+/g, mm;
            for (; mm = lr.exec(m[0]);) mm[0].trim() && ls.push({ a: m.index + mm.index, b: m.index + mm.index + mm[0].length, t: mm[0].trim() });
            ls.length && paras.push(ls)
        }
        var srcOf = function(L) {
                var a = wOf(L[0].a), b = wOf(L[L.length - 1].b - 1);
                return (c.sources || []).some(function(x) { return x.w1 >= a && x.w0 <= b })
            },
            attrib = /^(و|ف)?(أعلن|أعلنت|قال|قالت|يقول|تقول|أكد|أكدت|ذكر|ذكرت|أفاد|أفادت|حذر|حذرت|أوضح|أوضحت|كشف|كشفت|أضاف|أضافت|بحسب|حسب|وفق|وفقا|نقلا)(\s|$)/,
            lead = /(^|\s)(و)?(باسم|المتحدث|الناطق|وزير|وزيرة|رئيس|رئيسة|نائب|نائبه|نائبها|مدير|مديرة|قائد|السفير|المبعوث|زعيم|زعيمة|المندوب|السيناتور|الدكتور|الرئيس|المستشار|مستشار)(\s|$)/,
            notName = /^(ال|وال|بال|لل|فال|كال)|^(عن|على|في|من|إلى|مع|بعد|قبل|رغم|ضد|أو|ثم|هذا|هذه|الذي|التي)$|[؟?!.،,:]$|^[\d٠-٩]/,
            // سطر هو اسم شخص: 2–3 كلمات بلا «ال»، وقبله لقب بنفس الفقرة
            personLine = function(L, k) {
                var ws = clean(L[k].t).split(/\s+/).filter(Boolean);
                if (ws.length < 2 || ws.length > 3 || ws.some(function(w) { return notName.test(w) })) return !1;
                return k > 0 && lead.test(clean(L[k - 1].t)) || /^(و)?(الرئيس|الدكتور|السيناتور)\s/.test(clean(L[k].t))
            },
            sinceBig = 99, bigN = 0, subRun = 0, hlN = 0, total = u.length, titleCont = !1, titleG = null,
            // قائمة حقيقية (دول/أسماء): 4 أسطر قصيرة أو أكتر، أو من التاني وطالع بتبلّش بـ«و/إلى جانب»
            isList = function(L) {
                return L.every(function(x) { return wc(x.t) <= 3 }) && (L.length >= 4 || L.length >= 3 && L.slice(1).every(function(x) { return /^(و|إلى جانب|الى جانب)/.test(clean(x.t)) }))
            };
        // ===== أهمية الكلام (لأي سكربت): تصريحات، أرقام، كلمات قوية، أفضل/أول، اقتباس، وإلها مصدر =====
        var joinNum = function(L0) {
                var L = [];
                L0.forEach(function(x) {
                    /^[\d٠-٩][\d٠-٩,.٬٫]*[%٪]?$/.test(x.t) && L.length ? L[L.length - 1] = { a: L[L.length - 1].a, b: x.b, t: L[L.length - 1].t + " " + x.t } : L.push(x)
                });
                return L
            },
            impScore = function(L) { return impBase(L) + rnd() * 1.5 },
            // دول/مدن/شخصيات معروفة: هدول بيستاهلوا هايلايت
            GEO = /(السودان|الخرطوم|أم درمان|دارفور|غزة|فلسطين|الضفة|إسرائيل|تل أبيب|القدس|لبنان|بيروت|سوريا|دمشق|العراق|بغداد|إيران|طهران|اليمن|صنعاء|مصر|القاهرة|السعودية|الرياض|قطر|الدوحة|الإمارات|الأردن|تركيا|أنقرة|روسيا|موسكو|أوكرانيا|كييف|الصين|بكين|أمريكا|الولايات المتحدة|واشنطن|أوروبا|الأوروبي|بريطانيا|لندن|فرنسا|باريس|ألمانيا|برلين|فنزويلا|كاراكاس|ليبيا|تونس|الجزائر|المغرب|أفغانستان|باكستان|الهند|الكرملين|البيت الأبيض|الأمم المتحدة|الناتو|نتنياهو|ترمب|ترامب|بوتين|بايدن|زيلينسكي|أردوغان|خامنئي|حماس|حزب الله|الحوثي)/,
            hlOK = function(L) {
                if (!L.length || L.some(function(x) { return wc(x.t) > 4 || x.t.replace(/ـ/g, "").length > 22 })) return !1;
                var tx = clean(L.map(function(x) { return x.t }).join(" "));
                return impBase(L, !0) >= 1 || GEO.test(tx)
            },
            impBase = function(L, core) {
                var tx = clean(L.map(function(x) { return x.t }).join(" ")), sc = 0, m2;
                /(^|\s)(و)?(قال|قالت|أكد|أكدت|حذر|حذرت|أعلن|أعلنت|كشف|كشفت|اعتبر|اعتبرت|وصف|وصفت|أفاد|أفادت|طالب|طالبت|دعا|دعت)(\s|$)/.test(tx) && /(^|\s)(إن|أن|بأن)(\s|$)/.test(tx) && (sc += 3);
                !core && /(الأمم المتحدة|منظمة|وزارة|الحكومة|الجيش|البيت الأبيض|الكرملين|مجلس الأمن|الاتحاد الأوروبي|الرئيس|رئيس الوزراء|اليونيسف|الصحة العالمية|برنامج الأغذية)/.test(tx) && (sc += 1);
                /[\d٠-٩]|(^|\s)(مليون|مليار|ألف|آلاف|عشرات|مئات|نصف|ربع|ثلث|ضعف)(\s|$)/.test(tx) && (sc += 2);
                /(^|\s)(أكبر|أخطر|أعلى|أدنى|أول|أسوأ|أكثر|أقل|الأكبر|الأخطر|الأسوأ|الأعلى|الأدنى|الأول|غير مسبوق|لأول مرة|تاريخي|تاريخية|أبرز)(\s|$)/.test(tx) && (sc += 2);
                m2 = tx.match(/(أزمة|حرب|مقتل|قتلى|ضحايا|جوع|مجاعة|انهيار|هجوم|غارة|غارات|اتفاق|صفقة|عقوبات|تحذير|رفض|انسحاب|انشقاق|استقالة|اعتقال|إبادة|نزوح|لاجئ|تهديد|أطفال|مدني|دمار|حصار|انعدام|خطر|كارثة|كارثي|تصعيد|احتجاج|انتخابات|انقلاب|تفجير|اغتيال|إعدام)/g);
                m2 && (sc += Math.min(3, m2.length));
                /["«“]/.test(L.map(function(x) { return x.t }).join(" ")) && (sc += 2);
                !core && srcOf(L) && (sc += 1);
                return sc
            },
            cands = [],
            titleCont0 = function() {
                var p0 = paras[0], p1 = paras[1];
                return p0 && p1 && 1 === p0.length && 1 === p1.length && wc(p0[0].t) <= 3 && wc(p1[0].t) <= 3
            };
        paras.forEach(function(L0, pi) {
            if (0 === pi || 1 === pi && titleCont0()) return;
            var L = joinNum(L0), n = L.length;
            if (QM && /[؟?]\s*$/.test(L[n - 1].t)) return;
            if (L.every(function(x) { return wc(x.t) <= 3 }) && n >= 4) return;
            var best = null;
            for (var a0 = 0; a0 < n; a0++)
                for (var len = 1; len <= 3 && a0 + len <= n; len++) {
                    var W = L.slice(a0, a0 + len), ww = W.reduce(function(s2, x) { return s2 + wc(x.t) }, 0);
                    if (ww < 4 || ww > 12 || 1 === len && ww > 8) continue;
                    var sc = impScore(W) + (ww >= 5 && ww <= 10 ? 1 : 0) + (a0 + len === n ? .5 : 0) + (len === n ? .5 : 0);
                    (!best || sc > best.sc) && (best = { pi: pi, L: W, sc: sc, w: wOf(W[0].a) })
                }
            best && cands.push(best)
        });
        // كتافة الستراب: واحد كل ~9–13 كلمة من التعليق، وبينهم ≥6 كلمات على الأقل؛ الأهم أولاً
        var picks = {}, picked = [], want = Math.max(2, Math.round(total / (9 + 4 * rnd()))), gapW = 6 + Math.floor(rnd() * 4);
        cands.slice().sort(function(a, b) { return b.sc - a.sc }).forEach(function(cd) {
            if (picked.length >= want) return;
            if (picked.some(function(x) { return Math.abs(x.w - cd.w) < gapW + 6 })) return;
            picked.push(cd), picks[cd.pi] = cd
        });
        paras.forEach(function(L0, pi) {
            // رقم لحاله بسطر بينضم للسطر اللي قبله
            var L = [];
            L0.forEach(function(x) {
                /^[\d٠-٩][\d٠-٩,.٬٫]*[%٪]?$/.test(x.t) && L.length ? L[L.length - 1] = { a: L[L.length - 1].a, b: x.b, t: L[L.length - 1].t + " " + x.t } : L.push(x)
            });
            var n = L.length, words = L.reduce(function(s, x) { return s + wc(x.t) }, 0),
                first = clean(L[0].t), src = srcOf(L), before = marks.length,
                allShort = L.every(function(x) { return wc(x.t) <= 3 });
            // ١. سؤال
            if (QM && /[؟?]\s*$/.test(L[n - 1].t) && words <= 12) {
                L.forEach(function(x) { add(x.a, x.b, QM) });
                sinceBig += words, subRun = 0;
                return
            }
            // ٢. أول فقرة بالفيديو: عنوان قصير = هايلايت مقسوم، وإلا ستراب.
            //    («أزمة خبز» ⏎⏎ «في السودان» = سطرين بفقرتين = نفس العنوان)
            if (1 === pi && titleCont) {
                L.forEach(function(x) { add(x.a, x.b, HS, titleG) });
                return
            }
            if (0 === pi) {
                var nx = paras[1];
                titleCont = allShort && 1 === n && nx && 1 === nx.length && wc(nx[0].t) <= 3;
                if (titleCont) titleG = ++grpN, add(L[0].a, L[0].b, HS, titleG);
                else if (allShort && n <= 3) stack(L);
                else if (n <= 3 && words <= 9 && STs.length) add(L[0].a, L[n - 1].b, STs[bigN++ % STs.length]), sinceBig = 0;
                else add(L[0].a, L[0].b, HS);
                return
            }
            // ٣. أسماء أشخاص بسطر لحالهم = Word by Word
            var named = !1;
            L.forEach(function(x, k) { personLine(L, k) && rnd() < .85 && (add(x.a, x.b, HP), named = !0, hlN++) });
            // ٤. الكلام المهم (مختار مسبقاً بالأهمية) = ستراب/لاين؛ وأحياناً هايلايتات فوق بعض لو أسطره قصار
            var pk = picks[pi];
            if (pk && STs.length) {
                var PL = pk.L.filter(function(x) { return !marks.some(function(mk) { return mk.end > x.a && mk.start < x.b }) });
                if (PL.length === pk.L.length) {
                    var prevStack = marks.length && null != marks[marks.length - 1].grp && marks[marks.length - 1].end >= (paras[pi - 1] || [{ b: 0 }]).slice(-1)[0].b - 1;
                    if (!prevStack && PL.length >= 2 && PL.every(function(x) { return wc(x.t) <= 3 }) && hlOK(PL) && rnd() > STRAPP) stack(PL), hlN++;
                    else add(PL[0].a, PL[PL.length - 1].b, STs[bigN++ % STs.length]);
                    sinceBig = 0, subRun = 0;
                    return
                }
            }
            // ٤ب. (احتياط) ستراب/لاين: فقرة 2–3 أسطر، 4–9 كلمات، وصار وقتها
            var fits = n >= 2 && n <= 3 && words >= 4 && words <= 9 && !named,
                due = sinceBig >= EVERY + 6 || src && sinceBig >= EVERY;
            // نفس الفقرة ممكن تطلع ستراب أو هايلايتات فوق بعض (لو أسطرها قصار) — حسب الضغطة
            if (fits && due && !attrib.test(first) && L.every(function(x) { return wc(x.t) <= 3 }) && hlOK(L) && rnd() > STRAPP) {
                stack(L);
                sinceBig = 0, subRun = 0, hlN++;
                return
            }
            if (fits && due && STs.length && !attrib.test(first)) {
                add(L[0].a, L[n - 1].b, STs[bigN++ % STs.length]);
                sinceBig = 0, subRun = 0;
                return
            }
            // فقرة طويلة إلها مصدر وصار وقتها: الستراب على آخر سطرين
            if (!named && n >= 4 && due && STs.length) {
                var tail = L.slice(-2), tw = tail.reduce(function(s, x) { return s + wc(x.t) }, 0);
                if (tw >= 4 && tw <= 9) {
                    add(tail[0].a, tail[1].b, STs[bigN++ % STs.length]);
                    sinceBig = 0, subRun = 0;
                    return
                }
            }
            // ٥. قائمة أسطر قصيرة (دول/أسماء) = هايلايت لكل سطر
            if (!named && isList(L)) {
                stack(L);
                sinceBig += words, subRun = 0, hlN += n;
                return
            }
            // ٦. سطرين قصار = هايلايت مقسوم (الجزء التاني بيطلع بعده)
            if (!named && allShort && (2 === n || 3 === n) && subRun >= 1 && hlOK(L) && rnd() < .85) {
                stack(L);
                sinceBig += words, subRun = 0, hlN++;
                return
            }
            // ٧. سبتايتل؛ وبعد فقرتين سبتايتل ورا بعض منبرز سطر قصير (2–3 كلمات) بآخر الفقرة
            sinceBig += words;
            if (marks.length > before) return void(subRun = 0);
            subRun++;
            if (subRun >= 2 && n >= 2 && rnd() < TAILP) {
                var lt = L[n - 1], k2 = wc(lt.t);
                k2 >= 1 && k2 <= 3 && hlOK([lt]) && !/^(و)?(في|من|على|إلى|عن|مع)$/.test(clean(lt.t)) && (add(lt.a, lt.b, HS), subRun = 0, hlN++)
            }
        });
        // آخر الفيديو ما بيخلص بسبتايتل عادي: جمل قصيرة = هايلايت، وإلا ستراب
        if (paras.length) {
            var LP = joinNum(paras[paras.length - 1]),
                cov = function(x) { return marks.concat(c.marks).some(function(mk) { return mk.end > x.a && mk.start < x.b }) },
                tl = [];
            for (var kk = LP.length - 1; kk >= 0 && !cov(LP[kk]) && tl.length < 3; kk--) tl.unshift(LP[kk]);
            if (tl.length && !cov(LP[LP.length - 1])) {
                if (tl.length <= 2 && tl.every(function(x) { return wc(x.t) <= 3 && x.t.replace(/ـ/g, "").length <= 22 })) stack(tl);
                else if (STs.length) {
                    for (; tl.length > 1 && tl.reduce(function(s2, x) { return s2 + wc(x.t) }, 0) > 12;) tl.shift();
                    add(tl[0].a, tl[tl.length - 1].b, STs[bigN++ % STs.length])
                } else stack(tl.slice(-2))
            }
        }
        try { marks = sbMgFixMarks(marks) } catch (x) {}
        marks.forEach(function(x) { c.marks.push(x) }), c.marks.sort(function(a, b) { return a.start - b.start }), h("sb.marks", c.marks);
        try { R(), G(), it() } catch (x) {}
        return marks.length
    }

    function autoMarks() {
        return /\n\s*\n/.test(c.text || "") ? Zt2() : Yt()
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
                    sbRawTableHide("text"), i("text").value = a, Jt(a), n.textContent = "تم الجلب ✓", sbRawTableView(r.body, "text");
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
                var fresh = i("view-vg") && i("view-vg").classList.contains("vg-simple");
                // كل ضغطة بالواجهة المبسّطة: نشيل شغل المرة الماضية (والصوت بينشال وبيرجع ينزل مع المطابقة) ومنبني من الصفر
                var cp = await vgCopyIfTemplate();
                if (!1 === cp) return;
                fresh && (cp || await clearBuilt(), c.built = null, c.times = null);
                if ((!c.times || i("o-novo") && i("o-novo").checked) && await rt(), !c.times) return void f("ما في توقيت للكلمات بعد المطابقة، فما نزّلت شي. شوف الرسائل اللي فوق.", "e");
                var how = vgHow();
                if ("sub" === how) c.marks = c.marks.filter(function(m) { var x = w(m.mg); return !x || "caption" === x.kind }), h("sb.marks", c.marks), f("📝 كله سبتايتل: رح أنزّل كل التسجيل سبتايتل بدون موقرتات نصوص.", "ok");
                else if ("pick" === how) lt().length ? f("🎯 رح أنزّل " + lt().length + " موقرت اخترتهم، والباقي سبتايتل.", "ok") : f("🎯 ما اخترت ولا موقرت، فرح ينزل كله سبتايتل.", "w");
                else if (fresh && (c.marks = [], h("sb.marks", c.marks)), lt().length) f("في " + lt().length + " موقرت معلّمة من قبل، رح أستخدمها.", "ok");
                else try {
                    var t = autoMarks();
                    f("تحليل النص: " + t + " موقرت أضيفت تلقائياً.", t ? "ok" : "w")
                } catch (err) {
                    f("تعذّر تحليل النص تلقائياً: " + (err && err.message || err) + " — رح أنزّل السبتايتل بدون موقرتات.", "e"), console.error(err)
                }
                c.extrasDone = !1, c.layout = null, c.useLayout = !0, c.mgPlaced = null, f("جاري التنزيل على التايم لاين…", "ok");
                try {
                    await yt(async function() {
                        if (!await dt(!1)) return void f("ما قدرت أنزّل السبتايتل (شوف الرسالة اللي فوق).", "e");
                        (lt().length || c.sources.length || c.guests.length) && await ht()
                    })
                } finally { c.useLayout = !1 }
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
            // لون الهوية (أزرق الجزيرة) — لون واحد للكل، فما في أزرار اختيار ألوان
            try { if (!document.getElementById("sb-font-css")) { var fl = document.createElement("link"); fl.id = "sb-font-css", fl.rel = "stylesheet", fl.href = "css/font.css", document.head.appendChild(fl) } } catch (x) {}
            var THEMES = {
                aj: {
                    a: "#1046e5",
                    o: "#ffffff"
                }
            };
            var applyTheme = function(name) {
                var th = THEMES[name] || THEMES.aj,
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
            applyTheme("aj"), themeRow && Object.keys(THEMES).length < 2 && (themeRow.querySelectorAll(".swatch").forEach(function(sw) { sw.style.display = "none" }));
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
    // ================= القصة القصيرة (بدل الريل) =================
    // سكربت بدون تعليق صوتي: النصوص بموقرتات Text Strap v.3 / Text Line v.1 (بالتناوب) و AJ_Highlight 01 UP (المقاطع الفرعية)،
    // والمصدر بموقرت المصدر تبع الفيديوغراف. الفيديو من مجلد الوكالات مقصوص حسب التايم كود.
    var ST = { rows: [], files: [], title: [] },
        ST_MEDIA = /\.(mp4|mov|mxf|m4v|avi|mkv|webm|mts|png|jpe?g|webp)$/i,
        ST_ROLE = { strap: "ستراب", line: "تكست لاين", hl: "هايلايت", int: "مقابلة / إنسيرت" };

    function sbStoryLoad() {
        return window.SubStory ? Promise.resolve() : new Promise(function(res) {
            var sc = document.createElement("script");
            sc.src = "js/story.js", sc.onload = sc.onerror = function() { res() }, document.head.appendChild(sc)
        })
    }

    // المسار ممكن ينلصق كرابط file:///…%20… أو بين علامات تنصيص
    function sbStoryDir(v) {
        v = String(v || "").trim().replace(/^["'«]+|["'»]+$/g, "");
        if (/^file:\/\//i.test(v)) {
            v = v.replace(/^file:\/\/(localhost)?/i, "");
            try { v = decodeURIComponent(v) } catch (x) {}
            "win32" === process.platform && /^\/[a-zA-Z]:/.test(v) && (v = v.slice(1))
        }
        return v.length > 1 ? v.replace(/[\/\\]+$/, "") : v
    }

    // تعديلات المستخدم بالجدول (النوع، الملف، المدة…) محفوظة حسب نص السطر
    function sbStoryEdits() { try { return JSON.parse(p("sb.story.edits", "{}")) || {} } catch (x) { return {} } }
    function sbStoryKey(rw) { return rw.block + "|" + rw.orig }
    function sbStorySave(rw, f2) {
        var E = sbStoryEdits(), k = sbStoryKey(rw);
        E[k] = E[k] || {}, E[k][f2] = "lines" === f2 ? rw.lines : rw[f2], h("sb.story.edits", E)
    }

    function sbStoryFiles(dir) {
        var out = [];
        if (!dir) return out;
        (function walk(d, depth) {
            var ls = [];
            try { ls = e.readdirSync(d) } catch (x) { return }
            ls.forEach(function(nm) {
                if (/^\./.test(nm)) return;
                var fp = r.join(d, nm), stt;
                try { stt = e.statSync(fp) } catch (x) { return }
                stt.isDirectory() ? depth < 3 && walk(fp, depth + 1) : ST_MEDIA.test(nm) && out.push({ path: fp, name: nm, size: stt.size, mt: stt.mtimeMs })
            })
        })(dir, 0);
        return out.sort(function(a, b) { return a.name.localeCompare(b.name) })
    }

    // روابط سوشال ميديا / درايف / يوتيوب / تيليغرام: الإضافة بتنزّلها لحالها (yt-dlp) أول ما ينلصق السكربت.
    // نفس الرابط مكرر ببلوكات مختلفة = تنزيل واحد، وكل بلوك بياخد التايم كود تبعه من نفس الملف.
    // روابط القصة اللي بتنزل لحالها: سوشال/درايف + أي موقع عادي (محرك التنزيل بيقرا الصفحة). وكالات بدها تسجيل دخول
    // (رويترز كونكت، AP نيوزروم، AFP…) لا — بيطلع منها معاينة بعلامة مائية — هدول بتنفتح بكروم تنزّلهم بإيدك
    function sbStoryAuto(u) {
        u = String(u || "");
        if (!/^https?:\/\//i.test(u)) return !1;
        var hs = u.replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\.|^m\./, "").toLowerCase();
        return sbStoryDirect(u) || !/(^|\.)(reutersconnect\.com|newsroom\.ap\.org|aparchive\.com|afpforum\.com|afp\.com|gettyimages\.[a-z.]+|storyful\.com|newsflare\.com|jukinmedia\.com|viralhog\.com|collab\.(?:com|net)|apvideohub\.ap\.org|dropbox\.com|wetransfer\.com|we\.tl|mega\.nz)$/i.test(hs)
    }
    function sbStoryDirect(u) {
        var hs = String(u || "").replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\.|^m\./, "").toLowerCase();
        return /(^|\.)(facebook\.com|fb\.watch|fb\.com|instagram\.com|twitter\.com|x\.com|t\.co|tiktok\.com|youtube\.com|youtu\.be|t\.me|telegram\.me|vimeo\.com|drive\.google\.com)$/i.test(hs)
    }
    function sbStoryDlFile(u) {
        var mp = {};
        try { mp = JSON.parse(p("sb.dlmap", "{}")) || {} } catch (x) {}
        var fp = mp[u + "#v1"] || mp[u];
        return fp && e.existsSync(fp) ? fp : ""
    }
    var STA = { busy: {}, st: {}, fail: {} };
    function sbStoryAutoDl() {
        var f = function(m0, c0) { sbF(m0, c0, "reel") };
        var urls = [];
        // اللي فشل قبل ما منعيد نجرّبه مع كل لصقة — بيضل معلّم ✖ وزر «الناقص من الوكالات» بيفتحله صفحته
        var mk = 0;
        ST.rows.forEach(function(rw) { rw.url && !rw.file && STA.fail[rw.url] && (rw.dl = "✖ ما نزل — نزّله بإيدك (زر الناقص بيفتحلك صفحته)", mk++) });
        mk && sbStoryRender();
        ST.rows.forEach(function(rw) { rw.url && !rw.file && sbStoryAuto(rw.url) && !STA.busy[rw.url] && !STA.fail[rw.url] && !sbStoryDlFile(rw.url) && urls.indexOf(rw.url) < 0 && urls.push(rw.url) });
        if (!urls.length) return;
        f("بنزّل " + urls.length + " فيديو للقصة لحالي (3 بنفس الوقت) (كل رابط مرة وحدة حتى لو متكرر)…", "ok");
        urls.forEach(function(u) {
            var st = document.createElement("span"), bl = ST.rows.filter(function(rw) { return rw.url === u }).map(function(rw) { return rw.block }).filter(function(b, k, A) { return A.indexOf(b) === k });
            ST.rows.forEach(function(rw) { rw.url === u && !rw.file && (rw.dl = "⏳ بالدور للتنزيل…") });
            st.__set = function() { var tx = st.textContent; ST.rows.forEach(function(rw) { rw.url === u && !rw.file && (rw.dl = "⏳ " + tx) }); sbStoryDlCell(u) };
            new MutationObserver(st.__set).observe(st, { childList: !0, characterData: !0, subtree: !0 });
            STA.st[u] = st, STA.busy[u] = Se({ url: u, from: null, to: null, pi: 1, pick: "", _st: st, logTab: "reel" }, !0).then(function(res) {
                var fp = res && res.file;
                if (!fp || !e.existsSync(fp)) throw new Error(st.textContent || "ما نزل");
                ST.rows.forEach(function(rw) { rw.url === u && (rw.dl = ""), rw.url === u && !rw.fileManual && (rw.file = fp, rw.suggested = !1) });
                ST.files.some(function(x) { return x.path === fp }) || ST.files.push({ path: fp, name: r.basename(fp), size: 0, mt: Date.now() });
                f("✔ القصة — البلوك " + bl.join("، ") + ": نزل " + r.basename(fp), "ok"), sbStoryRender()
            }).catch(function(err) {
                STA.fail[u] = 1, ST.rows.forEach(function(rw) { rw.url === u && !rw.file && (rw.dl = "✖ ما نزل — نزّله بإيدك (زر الناقص بيفتحلك صفحته)") }), sbStoryRender();
                f("القصة — البلوك " + bl.join("، ") + ": ما قدرت أنزّل " + u + " — " + String(err && err.message || err).slice(0, 160) + " (نزّله بإيدك واختاره من الجدول)", "w")
            }).then(function() { delete STA.busy[u] })
        })
    }

    function sbStoryDlCell(u) {
        var box = i("st-table");
        box && ST.rows.forEach(function(rw, k) {
            if (rw.url !== u) return;
            var c0 = box.querySelector('tr[data-k="' + k + '"] .st-dl');
            c0 && (c0.textContent = rw.dl || "")
        })
    }

    function sbStoryMatch(row, urlNo) {
        // نزّلته الإضافة قبل (سوشال/درايف)
        var dl0 = row.url && sbStoryAuto(row.url) ? sbStoryDlFile(row.url) : "";
        if (dl0) { ST.files.some(function(x) { return x.path === dl0 }) || ST.files.push({ path: dl0, name: r.basename(dl0), size: 0, mt: 0 }); return dl0 }
        var keys = (row.keys || []).map(function(k) { return String(k).toLowerCase() }).filter(function(k) { return k.length >= 5 });
        var hit = ST.files.filter(function(f) {
            var nm = f.name.toLowerCase();
            return keys.some(function(k) { return nm.indexOf(k) > -1 })
        });
        // ملفات مسمّاة بترتيب الرابط بالسكربت (01_…)
        !hit.length && urlNo && (hit = ST.files.filter(function(f) { return parseInt(f.name, 10) === urlNo && /^\d{1,3}[\s_.\-]/.test(f.name) }));
        return hit.length ? hit.sort(function(a, b) { return b.size - a.size })[0].path : ""
    }

    // نوع الملف حسب اسمه (متل ما بتسمّيه كل وكالة)
    function sbStoryFileAgency(nm) {
        return /RTRW|_L(WD|VA)\d|reuters/i.test(nm) ? "reuters" : /^AFP_|afp/i.test(nm) ? "afp" : /shutterstock/i.test(nm) ? "sstk" : /^AP|_AP_/i.test(nm) ? "ap" : ""
    }
    // روابط ما إلها ملف بالاسم: إذا عدد ملفات نفس الوكالة الفاضية = عدد روابطها، منقترح الربط حسب ترتيب التنزيل
    // (أول رابط بالسكربت ↔ أول ملف نزل). اقتراح بس — ما بيدخل البناء قبل ما المستخدم يعتمده.
    function sbStorySuggest() {
        ST.rows.forEach(function(rw) { rw.suggested && (rw.file = "", rw.suggested = !1) });
        var used = {};
        ST.rows.forEach(function(rw) { rw.file && (used[rw.file] = 1) });
        var byAg = {};
        ST.rows.forEach(function(rw) {
            if (rw.file || !rw.url || rw.fileManual || sbStoryDirect(rw.url)) return;
            var g = byAg[rw.agency] = byAg[rw.agency] || { urls: [] };
            g.urls.indexOf(rw.url) < 0 && g.urls.push(rw.url)
        });
        var conf = {};
        try { conf = JSON.parse(p("sb.story.sugok", "{}")) || {} } catch (x) {}
        Object.keys(byAg).forEach(function(ag) {
            var g = byAg[ag], free = ST.files.filter(function(f) { return !used[f.path] && sbStoryFileAgency(f.name) === ag }).sort(function(a, b) { return a.mt - b.mt });
            if (!g.urls.length || free.length !== g.urls.length) return;
            g.urls.forEach(function(u, k) {
                ST.rows.forEach(function(rw) { rw.url === u && !rw.file && (rw.file = free[k].path, rw.suggested = conf[u] !== free[k].path) })
            })
        })
    }

    function sbStoryFmt(s) {
        if (s == null || isNaN(s)) return "";
        s = Math.round(s);
        return Math.floor(s / 60) + ":" + (s % 60 < 10 ? "0" : "") + s % 60
    }

    function sbStoryTc(v) {
        v = String(v || "").trim().replace(/[٠-٩]/g, function(c) { return c.charCodeAt(0) - 1632 });
        if (!v) return null;
        var p = v.split(":").map(Number);
        if (p.some(isNaN)) return null;
        for (var s = 0, k = 0; k < p.length; k++) s = 60 * s + p[k];
        return s
    }

    function sbStoryParse() {
        var txt = i("st-text").value;
        h("sb.story.text", txt);
        if (!window.SubStory || !txt.trim()) return ST.rows = [], void sbStoryRender();
        var P = SubStory.parse(txt), urlNo = {}, n = 0;
        // سكربت جديد (روابطه غير روابط السكربت اللي اختير معه المجلد) = مجلد القصة القديمة ما إله علاقة:
        // منفضّيه بدل ما نربط روابط اليوم بفيديوهات مبارح (3.mp4، 7.mp4…)
        var curL = [];
        P.blocks.forEach(function(b) { b.segs.forEach(function(s) { s.url && curL.push(s.url); (s.alts || []).forEach(function(a) { curL.push(a.url) }) }) });
        var savedL = null;
        try { savedL = JSON.parse(p("sb.story.dirlinks", "null")) } catch (x) {}
        if (curL.length >= 2 && i("st-dir").value.trim()) {
            if (!savedL) h("sb.story.dirlinks", JSON.stringify(curL));
            else {
                var same = curL.filter(function(u) { return savedL.indexOf(u) > -1 }).length;
                if (same / curL.length < .3) {
                    var oldDir = i("st-dir").value.trim();
                    i("st-dir").value = "", h("sb.story.dir", ""), ST.files = [], h("sb.story.sugok", "{}"), h("sb.story.dirlinks", "null");
                    f("سكربت جديد — شلت مجلد الفيديوهات القديم (" + r.basename(oldDir) + ") حتى ما يربط فيديوهات شغل قديم. اختار مجلد هالقصة.", "w")
                }
            }
        }
        P.blocks.forEach(function(b) { b.segs.forEach(function(s) { s.url && (urlNo[s.url] || (urlNo[s.url] = ++n)); (s.alts || []).forEach(function(a) { urlNo[a.url] || (urlNo[a.url] = ++n) }) }) });
        ST.title = P.title;
        ST.rows = [];
        // السكربت الحر: كذا نص على نفس الرابط ← كل واحد بيكمّل الفيديو من وين وقف اللي قبله
        var contEnd = {};
        P.segs.forEach(function(s) {
            // نص طويل ما بيساعه موقرت واحد → صفّين (لقطتين من نفس الفيديو ورا بعض)
            // تعديل النوع من المستخدم (محفوظ على النص الكامل) بينطبق قبل قرار التقسيم
            var edS = sbStoryEdits()[s.block + "|" + s.text] || {}, role0 = edS.role || s.role;
            // رابطين لنفس الجملة (بدون نص بيناتهم) = لقطتين: النص بينقسم عليهم، وكل لقطة برابطها وتوقيتها
            var mats = [{ url: s.url, keys: s.keys, agency: s.agency, tc: s.tc, tcEnd: s.tcEnd }].concat("int" === role0 ? [] : s.alts || []).slice(0, 2);
            // الجملة ما بتنقسم: نفس النص فوق اللقطتين (التانية «تكملة» بدون موقرت جديد)
            var parts = mats.length > 1 ? [s.lines, s.lines] : "int" === role0 ? [s.lines] : SubStory.needSplit(role0, s.lines) ? SubStory.splitHalves(s.lines) : [s.lines], tcAcc = s.tc;
            parts.forEach(function(pl, pi) {
                var mt = mats.length > 1 ? mats[Math.min(pi, mats.length - 1)] : mats[0], own = mats.length > 1,
                    txt = pl.join(" "), row = {
                    block: s.block, sub: s.sub, part: parts.length > 1 ? pi + 1 : 0, role: role0, src: s.src, url: mt.url, keys: mt.keys, agency: mt.agency,
                    tc: own ? mt.tc : pi && null != tcAcc ? tcAcc : 0 === pi ? s.tc : null, brk: !pi && !!s.brk,
                    lines: "hl" === role0 ? SubStory.hlLines(pl) : "int" === role0 ? pl.slice() : SubStory.strapLines(pl), dur: SubStory.readSec(txt),
                    guest: s.guest || null, notes: (s.notes || []).join(" · ")
                };
                // مقابلة بدون مدة مكتوبة: وقت الكلام تقريباً (كلمتين بالثانية)
                "int" === role0 && (row.dur = Math.max(3, Math.round(txt.split(/\s+/).length / 2 * 10) / 10)), s.durHint && !own && (row.dur = s.durHint), s.insert && (row.insert = !0);
                // «00:28 - 00:34»: المحرر حدد طول اللقطة
                var te = own ? mt.tcEnd : parts.length === 1 ? s.tcEnd : null;
                own && (row.dur = Math.max(2, Math.round(row.dur / 2 * 10) / 10), pi && (row.cont = !0, txt += " #" + (pi + 1)));
                null != row.tc && null != te && te - row.tc >= 1.5 && (row.dur = Math.round((te - row.tc) * 10) / 10);
                own || null != tcAcc && (tcAcc = (pi ? tcAcc : s.tc) + row.dur);
                P.free && row.url && null == row.tc && null != contEnd[row.url] && (row.tc = contEnd[row.url]);
                P.free && row.url && (contEnd[row.url] = (row.tc || 0) + row.dur);
                row.urlNo = urlNo[row.url], row.orig = txt, row.file = sbStoryMatch(row, row.urlNo);
                var ed = sbStoryEdits()[sbStoryKey(row)];
                ed && Object.keys(ed).forEach(function(k) {
                    if ("file" !== k) return void(row[k] = ed[k]);
                    // الملف اللي اخترته بيرجع حتى لو مش بمجلد القصة (انت حافظه بفولدر تاني)
                    var ef = ed.file && sbStoryDir(ed.file);
                    ef && e.existsSync(ef) && (ST.files.some(function(f) { return f.path === ef }) || ST.files.push({ path: ef, name: r.basename(ef), size: 0, mt: 0 }), row.file = ef, row.fileManual = !0)
                });
                // تغيير النوع لهايلايت/ستراب بعدين: الأسطر بتنعاد حسب الموقرت
                ST.rows.push(row)
            })
        });
        sbStorySuggest(), sbStoryRender(), sbStoryAutoDl()
    }

    function sbStoryRescan() {
        var dir = sbStoryDir(i("st-dir").value);
        i("st-dir").value = dir, h("sb.story.dir", dir), ST.files = sbStoryFiles(dir), h("sb.story.dirlinks", "null");
        !ST.files.length && dir && f(e.existsSync(dir) ? "ما في فيديوهات بالمجلد: " + dir : "المجلد مش موجود: " + dir, "w");
        sbStoryParse()
    }

    function sbStoryRender() {
        var box = i("st-table"), sum = i("st-sum");
        if (!box) return;
        var esc = function(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;") };
        if (!ST.rows.length) return box.innerHTML = "", void(sum.textContent = "");
        var tot = 0, miss = 0;
        ST.rows.forEach(function(rw) { tot += rw.dur, rw.file || miss++ });
        var nSug = ST.rows.filter(function(rw) { return rw.suggested }).length;
        sum.textContent = ST.rows.length + " نص · المدة ≈ " + sbStoryFmt(tot) + (ST.title.length ? " · عنوان الثمبنيل: " + ST.title.join(" ") : "") + (miss ? " · " + miss + " بدون ملف فيديو" : " · كل النصوص إلها فيديو");
        var fopts = function(sel) {
            return '<option value="">— بدون فيديو —</option>' + ST.files.map(function(f) { return '<option value="' + esc(f.path) + '"' + (f.path === sel ? " selected" : "") + ">" + esc(f.name) + "</option>" }).join("")
        };
        if (nSug) {
            var sb2 = document.createElement("div");
            sb2.style.cssText = "margin:4px 0;color:var(--accent-t)", sb2.textContent = nSug + " ملف مقترح حسب ترتيب التنزيل (ما في رقم بالاسم يربطه بالرابط) — تأكد منهم ";
            var ok2 = document.createElement("button");
            ok2.type = "button", ok2.textContent = "✔️ اعتمد الاقتراحات", ok2.onclick = function() {
                var conf = {};
                try { conf = JSON.parse(p("sb.story.sugok", "{}")) || {} } catch (x) {}
                ST.rows.forEach(function(rw) { rw.suggested && (conf[rw.url] = rw.file, rw.suggested = !1) }), h("sb.story.sugok", conf), sbStoryRender()
            }, sb2.appendChild(ok2), sum.appendChild(sb2)
        }
        box.innerHTML = '<table class="st-tbl" style="width:100%;border-collapse:collapse;font-size:12px"><thead><tr><th>#</th><th>الموقرت</th><th>النص</th><th>المصدر</th><th>الفيديو</th><th>من</th><th>المدة</th></tr></thead><tbody>' + ST.rows.map(function(rw, k) {
            return '<tr data-k="' + k + '" style="border-top:1px solid #444;vertical-align:top"><td class="muted">' + (rw.brk ? '<div title="فلاش الانتقال (فاصل) قبل هالنص">⚡</div>' : "") + rw.block + (rw.sub ? "." + rw.sub : "") + (rw.part ? "<br>ج" + rw.part : "") + '</td><td><select data-f="role"' + (rw.cont ? " disabled" : "") + '>' + ["strap", "line", "hl", "int"].map(function(o) { return '<option value="' + o + '"' + (o === rw.role ? " selected" : "") + ">" + ST_ROLE[o] + "</option>" }).join("") + '</select></td><td>' + (rw.cont ? '<div class="muted" title="لقطة تانية لنفس الجملة — النص اللي فوق ممدود عليها">↳ تكملة نفس النص (لقطة تانية)</div>' : '<textarea data-f="lines" dir="rtl" rows="' + Math.max(1, rw.lines.length) + '" style="width:100%;min-width:150px">' + esc(rw.lines.join("\n")) + '</textarea>') + ("int" === rw.role ? '<div class="muted" style="font-size:11px">' + (rw.insert ? "🎬 إنسيرت: الفيديو بصوته الأصلي بدون نص على الشاشة" : "🎙️ صوت الفيديو الأصلي + سبتايتل") + (rw.guest && rw.guest.name ? " · الاسم: " + esc(rw.guest.name) + (rw.guest.title ? " — " + esc(rw.guest.title) : "") : " · بدون اسم (ما في تعريف ضيف)") + "</div>" : "") + (rw.notes ? '<div class="muted" style="font-size:11px" title="ملاحظة المحرر — ما بتنكتب على الشاشة">📝 ' + esc(rw.notes) + "</div>" : "") + '</td><td><input data-f="src" dir="auto" style="width:80px" value="' + esc(rw.src) + '"></td><td><select data-f="file" style="max-width:150px' + (rw.suggested ? ";border:1px dashed #4ea3ff" : rw.file ? "" : ";border-color:#e0a000") + '">' + fopts(rw.file) + "</select>" + '<div class="st-dl muted" style="font-size:10px;max-width:150px">' + esc(rw.file ? "" : rw.dl || "") + "</div>" + (rw.suggested ? '<div style="font-size:10px;color:var(--accent-t)">مقترح حسب ترتيب التنزيل</div>' : "") + (rw.url ? '<div class="muted" style="font-size:10px">' + esc(rw.agency) + ("afp" === rw.agency ? " (+7ث مقدمة)" : "") + "</div>" : "") + '</td><td><input data-f="tc" dir="ltr" style="width:44px" placeholder="أي" value="' + esc(sbStoryFmt(rw.tc)) + '"></td><td><input data-f="dur" type="number" step="0.1" min="1" dir="ltr" style="width:48px" value="' + rw.dur + '"></td></tr>'
        }).join("") + "</tbody></table>";
        box.querySelectorAll("[data-f]").forEach(function(el) {
            el.onchange = function() {
                var rw = ST.rows[+el.closest("tr").getAttribute("data-k")], f2 = el.getAttribute("data-f");
                "lines" === f2 ? rw.lines = el.value.split(/\n/).map(function(s) { return s.trim() }).filter(Boolean) : "dur" === f2 ? rw.dur = Math.max(1, parseFloat(el.value) || rw.dur) : "tc" === f2 ? rw.tc = sbStoryTc(el.value) : "file" === f2 ? (rw.file = el.value, rw.fileManual = !0) : rw[f2] = el.value;
                "role" === f2 && "int" !== rw.role && (rw.lines = "hl" === rw.role ? SubStory.hlLines(rw.lines) : SubStory.strapLines(rw.lines), sbStorySave(rw, "lines"));
                "file" === f2 && (rw.suggested = !1);
                sbStorySave(rw, f2);
                // نفس الرابط مكرر: نفس الملف لكل مقاطعه
                "file" === f2 && rw.url && ST.rows.forEach(function(o) { o !== rw && o.url === rw.url && (o.file = rw.file, o.fileManual = !0, sbStorySave(o, "file")) });
                "file" !== f2 && "lines" !== f2 && "src" !== f2 || sbStoryRender(), "dur" === f2 && sbStoryRender()
            }
        })
    }

    // ===== تنزيل الناقص من الوكالات: بنفتح كل رابط بكروم (المستخدم مسجّل دخوله)، هو بيكبس Download،
    // ونحن بنلقط الملف الجديد من مجلد التنزيلات، بنحط مفتاح الرابط باسمه وبننقله لمجلد القصة — هيك الربط أكيد مش تخمين.
    var STD = { on: !1, q: [], cur: null, timer: null, snap: {}, at: 0 };
    function sbStoryDlDir() { return sbStoryDir(p("sb.story.dldir", "") || r.join(n.homedir(), "Downloads")) }
    // وين ممكن ينحفظ الملف: مجلد التنزيلات، سطح المكتب، مجلدات كروم (التنزيل الافتراضي وآخر «حفظ باسم» بكل بروفايل)،
    // مجلد القصة، ومجلدات المشروع وحواليه (لو حفظته بفولدر تاني جنب الشغل)
    function sbChromeDirs() {
        var out = [], base = "win32" === process.platform ? r.join(process.env.LOCALAPPDATA || r.join(n.homedir(), "AppData", "Local"), "Google", "Chrome", "User Data") : r.join(n.homedir(), "Library", "Application Support", "Google", "Chrome");
        try {
            e.readdirSync(base).forEach(function(pf) {
                if (!/^(Default|Profile )/.test(pf)) return;
                try {
                    var d = JSON.parse(e.readFileSync(r.join(base, pf, "Preferences"), "utf8"));
                    [d.download && d.download.default_directory, d.savefile && d.savefile.default_directory].forEach(function(x) { x && out.indexOf(x) < 0 && out.push(x) })
                } catch (x) {}
            })
        } catch (x) {}
        return out
    }
    function sbStoryWatch() {
        var W = [], add = function(d, depth) { d && !W.some(function(w) { return w.d === d }) && e.existsSync(d) && W.push({ d: d, depth: depth }) };
        add(sbStoryDlDir(), 0), add(r.join(n.homedir(), "Desktop"), 0), add(r.join(n.homedir(), "Downloads"), 0);
        (STD.chrome || []).forEach(function(d) { add(d, 0) });
        add(sbStoryDir(i("st-dir") && i("st-dir").value), 1);
        // مجلد المشروع وأبوه وجدّه، لعمق فولدرين
        // (ما منطلع لجذر الهارد — هاد كبير وبيبطّئ)
        for (var pd = STD.proj || "", k = 0; pd && k < 3 && pd.split(/[\\\/]/).filter(Boolean).length > 2; k++, pd = r.dirname(pd)) add(pd, k ? 2 : 1);
        return W
    }
    function sbStoryDlList() {
        var out = [], seen = {};
        sbStoryWatch().forEach(function(w) {
            (function walk(d, depth) {
                var ls = [];
                try { ls = e.readdirSync(d, { withFileTypes: !0 }) } catch (x) { return }
                ls.forEach(function(de) {
                    var nm = de.name;
                    if (/^\./.test(nm) || /^(node_modules|\$RECYCLE\.BIN|Library|Adobe Premiere Pro Auto-Save)$/i.test(nm)) return;
                    var fp = r.join(d, nm), st2;
                    if (de.isDirectory()) return void(depth > 0 && walk(fp, depth - 1));
                    // بس ملفات الميديا وملفات التنزيل الناقصة
                    if (seen[fp] || !(ST_MEDIA.test(nm) || /\.(crdownload|download|part|tmp|partial)$/i.test(nm))) return;
                    try { st2 = e.statSync(fp) } catch (x) { return }
                    seen[fp] = 1, out.push({ p: fp, f: nm, size: st2.size, mt: st2.mtimeMs })
                })
            })(w.d, w.depth)
        });
        return out
    }
    // ملف موجود أصلاً (أو انحفظ بأي مكان) اسمه فيه معرّف الرابط
    function sbStoryKeyHit(files, it) {
        var ks = (it.keys || []).map(function(k) { return String(k).toLowerCase() }).filter(function(k) { return k.length >= 6 });
        if (!ks.length) return null;
        return files.filter(function(x) {
            var nm = x.f.toLowerCase();
            return ST_MEDIA.test(x.f) && ks.some(function(k) { return nm.indexOf(k) > -1 })
        }).sort(function(a, b) { return b.mt - a.mt })[0] || null
    }
    function sbStoryDlUi(t, kind) {
        var el = i("st-dl");
        el && (el.style.display = t ? "flex" : "none", el.querySelector(".t").textContent = t || "", el.querySelector(".t").className = "t " + (kind || ""))
    }
    function sbStoryDlStop(msg) {
        STD.timer && clearInterval(STD.timer), STD.timer = null, STD.on = !1, STD.cur = null, sbStoryDlUi(msg || ""), msg && f(msg, "ok")
    }
    function sbStoryMove(src, dst) {
        try { e.renameSync(src, dst) } catch (x) {
            if ("EXDEV" !== x.code) throw x;
            e.copyFileSync(src, dst), e.unlinkSync(src)
        }
    }
    // نربط الملف بالبلوك: لو بمجلد التنزيلات بننقله لمجلد القصة، ولو انت حافظه بفولدر تاني بنتركه مكانه
    function sbStoryTake(it, fp, how) {
        try {
            var dst = fp, dir = sbStoryDir(i("st-dir").value), from = r.dirname(fp);
            // بس من مجلد التنزيلات العادي؛ أي فولدر تاني انت اخترته بيضل الملف فيه
            var dl = [sbStoryDlDir(), r.join(n.homedir(), "Downloads")];
            if (dir && dl.indexOf(from) > -1 && from !== dir) {
                e.existsSync(dir) || e.mkdirSync(dir, { recursive: !0 });
                dst = r.join(dir, ("0" + it.n).slice(-2) + "_" + (it.key || "clip") + "__" + r.basename(fp)), sbStoryMove(fp, dst)
            }
            f("البلوك " + it.label + (how ? " (" + how + ")" : "") + ": " + r.basename(dst) + (dst !== fp ? " ← نقلته لمجلد القصة" : " — من " + from), "ok");
            ST.files.some(function(x) { return x.path === dst }) || ST.files.push({ path: dst, name: r.basename(dst), size: 0, mt: Date.now() });
            ST.rows.forEach(function(rw) { rw.url === it.url && (rw.file = dst, rw.dl = "", rw.fileManual = !0, rw.suggested = !1, sbStorySave(rw, "file")) }), sbStoryRender()
        } catch (x) { f("ما قدرت أربط الملف: " + x, "e") }
    }
    function sbStoryDlNext() {
        if (!STD.on) return;
        STD.timer && clearInterval(STD.timer), STD.timer = null;
        var it = STD.q.shift();
        if (!it) return sbStoryDlStop("خلص تنزيل خامات الوكالات."), void sbStoryRescan();
        STD.cur = it, STD.snap = {}, STD.at = Date.now(), STD.n = 0;
        var files = sbStoryDlList(), had = sbStoryKeyHit(files, it);
        // نزّلته قبل وحافظه بأي فولدر من اللي منراقبها: منربطه بدون ما نفتح كروم
        if (had) return sbStoryTake(it, had.p, "كان نازل"), void sbStoryDlNext();
        files.forEach(function(x) { STD.snap[x.p] = x.size + ":" + x.mt });
        sbStoryDlUi("(" + it.n + "/" + STD.total + ") فتحت رابط البلوك " + it.label + " بكروم — اكبس Download، وأنا بلقط الملف لحالي (لو حفظته بمكان غريب دوس «📂 اختار الملف»)…");
        if ("win32" === process.platform) sbWinChrome(it.url, function(x) { x && Ct(it.url) });
        else a.execFile("open", ["-a", "Google Chrome", it.url], function(x) { x && Ct(it.url) });
        STD.timer = setInterval(sbStoryDlPoll, 1500)
    }
    function sbStoryDlPoll() {
        var it = STD.cur;
        if (!it) return;
        ++STD.n % 8 || (STD.chrome = sbChromeDirs());
        var files = sbStoryDlList(), busy = files.some(function(x) { return /\.(crdownload|download|part|tmp|partial)$/i.test(x.f) && x.mt >= STD.at - 2e3 });
        var nw = files.filter(function(x) { return ST_MEDIA.test(x.f) && STD.snap[x.p] !== x.size + ":" + x.mt && x.mt >= STD.at - 2e3 });
        // «أحدث ملف» كاحتياط بس من مجلدات تنزيل كروم/Downloads — مش من مجلد المشروع (فيه تنزيلات السوشال التلقائية وملفات بريمير)
        var dlDirs = [sbStoryDlDir(), r.join(n.homedir(), "Downloads")].concat(STD.chrome || []).map(function(d) { return r.resolve(String(d || "")) });
        var nwDl = nw.filter(function(x) { return dlDirs.indexOf(r.resolve(r.dirname(x.p))) > -1 });
        var fresh = sbStoryKeyHit(nw, it) || nwDl.sort(function(x, y) { return y.mt - x.mt })[0];
        // ما حدا نزّل شي لهالبلوك من ٢٠ دقيقة: منكمّل عالتالي بدل ما يضل يدوّر للأبد
        if (!fresh && Date.now() - STD.at > 12e5) return f("البلوك " + it.label + ": ما لقيت ملف نازل خلال ٢٠ دقيقة — كمّلت عالتالي.", "w"), void sbStoryDlNext();
        if (!fresh || busy) return;
        // ننطر الحجم يثبت
        if (it.last !== fresh.p + ":" + fresh.size) return void(it.last = fresh.p + ":" + fresh.size, it.stable = 0);
        if (++it.stable < 2) return;
        sbStoryTake(it, fresh.p), sbStoryDlNext()
    }
    function sbStoryDlPick() {
        var it = STD.cur;
        if (!it) return void f("ما في رابط شغّال الآن — دوس «الناقص من الوكالات» أول.", "w");
        var rr = window.cep.fs.showOpenDialog(!1, !1, "اختار ملف البلوك " + it.label, STD.proj || "", ["mp4", "mov", "mxf", "m4v", "avi", "mkv", "jpg", "jpeg", "png", "webp"]);
        // الماك بيرجّع file:///… مرمّز — منحوّله لمسار عادي
        rr && rr.data && rr.data.length && (sbStoryTake(it, sbStoryDir(rr.data[0]), "اخترته بإيدك"), sbStoryDlNext())
    }
    async function sbStoryDlStart() {
        if (STD.on || STD.starting) return;
        STD.starting = !0;
        try { await sbStoryDlStart0() } finally { STD.starting = !1 }
    }
    async function sbStoryDlStart0() {
        var dir = sbStoryDir(i("st-dir").value);
        // ما في مجلد مختار: منحط الخامات بمجلد 01_Video جنب المشروع (نفس مكان تنزيلات السوشال)
        try { var inf0 = await m("sb_info"); STD.proj = inf0 && inf0.ok && inf0.projectPath ? r.dirname(inf0.projectPath) : "" } catch (x) { STD.proj = "" }
        STD.chrome = sbChromeDirs();
        // في مجلد يوم: الخامات بـ «قصة قصيرة N - العنوان/فيديو» (إلا لو المجلد المختار أصلاً جوّا مجلد اليوم)
        var dDay = dayDir();
        if (dDay && (!dir || 0 !== r.resolve(dir).indexOf(r.resolve(dDay) + r.sep))) {
            var sMat = await matDir(matCur("story"), MAT_VIDEO).catch(function() { return "" });
            sMat && sMat !== dir && (dir = sMat, i("st-dir").value = dir, h("sb.story.dir", dir), sbStoryRescan(), f("📁 خامات القصة رح تنزل بـ " + dir, "ok"))
        }
        if (!dir) {
            dir = (await vgDest("story")).dir, i("st-dir").value = dir, sbStoryRescan();
            f("ما كان في مجلد للقصة — رح حط الخامات بـ " + dir, "ok")
        }
        var seen = {}, q = [], wait = 0;
        ST.rows.forEach(function(rw) {
            if (!rw.url || seen[rw.url] || rw.file && !rw.suggested && e.existsSync(rw.file)) return;
            // سوشال/درايف: بتنزل لحالها؛ اللي فشل منها بنفتحله صفحته بكروم لتنزّله بإيدك
            if (sbStoryAuto(rw.url) && !STA.fail[rw.url]) return void(seen[rw.url] = 1, STA.busy[rw.url] ? wait++ : sbStoryAutoDl());
            seen[rw.url] = 1, q.push({ url: rw.url, key: (rw.keys || [])[0] || "", keys: rw.keys || [], label: rw.block + (rw.sub ? "." + rw.sub : ""), n: rw.urlNo || q.length + 1 })
        });
        if (!q.length) return void f(wait ? "في " + wait + " رابط سوشال/درايف لسا عم ينزل لحاله — نطّر، واللي بيفشل منها بيفتحلك صفحته بكروم لما تكبس الزر مرة تانية." : "كل الروابط إلها ملفات — ما في شي ناقص.", "ok");
        STD.on = !0, STD.q = q, STD.total = q.length, f("رح أفتح " + q.length + " رابط واحد ورا التاني. التنزيلات من: " + sbStoryDlDir()), sbStoryDlNext()
    }

    async function sbStoryTplPopulate() {
        var sel = i("st-tpl");
        if (!sel) return;
        var res = await m("sb_listSequences");
        if (!res || !res.ok) return;
        sel.innerHTML = "", res.list.forEach(function(s) {
            var o = document.createElement("option");
            o.value = s.id, o.textContent = s.name, sel.appendChild(o)
        });
        var saved = p("sb.story.tpl", ""),
            by = function(re) { return res.list.filter(function(s) { return re.test(String(s.name).trim()) })[0] },
            mt = res.list.filter(function(s) { return s.name === saved })[0] || by(/^فيديو\s*غراف$/) || by(/فيديو\s*غراف|videograph/i);
        mt && (sel.value = mt.id), sel.onchange = function() {
            var s = res.list.filter(function(s) { return s.id === sel.value })[0];
            s && h("sb.story.tpl", s.name)
        }
    }

    async function sbStoryBuild() {
        if (c.busy) return;
        if (!ST.rows.length) return void f("الصق سكربت القصة القصيرة أولاً.", "w");
        var tplId = i("st-tpl").value;
        if (!tplId) return void f("اختر سيكونس الفيديوغراف (القالب).", "w");
        if (ST.rows.some(function(rw) { return rw.suggested })) return void f("في ملفات مقترحة حسب ترتيب التنزيل (بالأزرق) — اعتمدها بزر «✔️ اعتمد الاقتراحات» أو اختار الملف الصح لكل واحد، وبعدين ابنِ.", "w");
        c.busy = !0, i("st-build").disabled = !0;
        try {
            var name = (ST.title.length ? ST.title.slice(-2).join(" ") : "قصة قصيرة").replace(/\.\.+/g, " ").trim();
            f("بنسخ سيكونس «" + i("st-tpl").selectedOptions[0].textContent + "»…");
            var cl = await m("sb_cloneSequence", tplId, name, null);
            if (!cl.ok) return void f("ما قدرت أنسخ السيكونس: " + cl.error, "e");
            f("السيكونس الجديد: " + cl.name, "ok");
            // القالب كان فيه شغل مبني (صوت/نصوص فيديوغراف): منفضّي النسخة قبل البناء
            try {
                var cb = await m("sb_cleanBuilt", cl.id, !0);
                cb && cb.ok && cb.removed && f("نضّفت النسخة من شغل كان بالقالب (" + cb.removed + " كليب: " + (cb.names || []).join("، ") + ") — القالب الأصلي ما تغيّر.", "w")
            } catch (x) {}
            var inf = await m("sb_info"), fps = inf && inf.ok && inf.fps || 25, fr = function(x) { return Math.round(x * fps) / fps }, t = 0;
            var segs = ST.rows.map(function(rw) {
                var t0 = fr(t), t1 = fr(t + rw.dur);
                return t = t1, { t0: t0, t1: t1, role: rw.role, lines: "hl" === rw.role ? [rw.lines.join(" ")] : rw.lines, file: rw.file || "", vin: rw.tc, offset: "afp" === rw.agency ? 7 : 0, src: "int" === rw.role ? "" : (rw.src || "").trim(), brk: !!rw.brk, cont: !!rw.cont }
            });
            // النص بيضل ممدود فوق لقطات «التكملة» اللي بعده
            for (var sgi = segs.length - 1, nxE = null; sgi >= 0; sgi--) segs[sgi].cont ? nxE = Math.max(nxE || 0, segs[sgi].t1) : (null != nxE && (segs[sgi].mgEnd = nxE), nxE = null);
            var lib = {}, srcE = w(p("sb.srcmg", ""));
            [["strap", /text\s*strap\s*v?\.?\s*3/i, /text\s*strap/i], ["line", /text\s*line\s*v?\.?\s*1/i, /text\s*line/i], ["hl", /highlight\s*0?1\s*up/i, /highlight\s*0?1/i]].forEach(function(z) {
                var en = Wt(z[1]) || Wt(z[2]);
                en && en.file && (lib[z[0]] = en.file)
            });
            if (srcE && srcE.file) {
                var mn = A(srcE, 1);
                srcE.menus.forEach(function(mu, k) {
                    srcE.pick && null != srcE.pick[k] || mu.options.forEach(function(o, j) { /^\s*source\s*$|مصدر/i.test(o) && !/colou?r|لون/i.test(mu.label || "") && (mn[k] = j) })
                });
                lib.src = { path: srcE.file, menus: mn, menuNames: srcE.menus.map(function(x) { return x.label }), textNames: srcE.texts.map(function(x) { return x.label }) }
            } else segs.some(function(s) { return s.src }) && f("في مصادر بالسكربت بس ما اخترت موقرت المصدر من «قوالب السكربت» بالفيديوغراف — ما رح ينزل المصدر.", "w");
            f("بنزّل " + segs.length + " نص والفيديوهات…");
            var res = await m("sb_storyBuild", { seqId: cl.id, vTrack: 1, bin: "قصة قصيرة - " + cl.name, segs: segs, lib: lib });
            if (!res.ok) return void f("فشل البناء: " + res.error, "e");
            (res.log || []).forEach(function(x) { f(x) });
            var bad = 0;
            res.placed.forEach(function(pr, k) {
                var rw = ST.rows[k], s = segs[k], tag = rw.block + (rw.sub ? "." + rw.sub : "") + " " + ST_ROLE[rw.role] + " (" + sbStoryFmt(s.t0) + "): ";
                pr.mg && "ok" !== pr.mg && (bad++, f(tag + pr.mg, "e"));
                pr.video && f(tag + pr.video, "w");
                s.file ? pr.short && f(tag + "الفيديو خلص بعد " + (Math.round((pr.vout - pr.vin) * 10) / 10) + "ث — ضل " + (Math.round((s.t1 - s.t0 - (pr.vout - pr.vin)) * 10) / 10) + "ث فاضية تعبّيها إنت.", "w") : f(tag + "ما في فيديو — المكان فاضي.", "w");
                s.src && pr.src && !/^ok/.test(pr.src) && f(tag + "المصدر: " + pr.src, "w");
                pr.flash && f(tag + (/^ok/.test(pr.flash) ? "حطيت فلاش الانتقال (فاصل) قبله." : "الفاصل: " + pr.flash), /^ok/.test(pr.flash) ? "ok" : "w")
            });
            var nInt = segs.filter(function(s) { return "int" === s.role }).length;
            nInt && await sbStoryInts(segs, fps);
            f("خلصت القصة القصيرة: " + segs.length + " نص، المدة " + sbStoryFmt(res.end) + (bad ? " — في " + bad + " نص بدها تحقق." : "."), bad ? "w" : "ok");
            try { window.__sbHit = ""; telCount("story") } catch (x) {}
            await refAuto();
        } catch (er) {
            f("خطأ: " + er, "e")
        } finally {
            c.busy = !1, i("st-build").disabled = !1
        }
    }

    // مقابلات القصة: الفيديو بصوته الأصلي (نزل مع البناء)، والكلام سبتايتل بموقرت مقابلات الفيديوغراف،
    // واسم الضيف وصفته بموقرت الاسم بس إذا مكتوب تعريفه تحت كلامه بالسكربت
    async function sbStoryInts(segs, fps) {
        var fr = function(x) { return Math.round(x * fps) / fps },
            capW = w(p("sb.capmg", "")), capY = w(p("sb.capmg2", "")) || capW, nmE = w(p("sb.namemg", ""));
        if (!capW && !capY) return void f("القصة: في مقابلة بس ما في موقرت سبتايتل مختار بإعدادات الفيديوغراف — ما نزلت ترجمتها.", "w");
        var cc = i("o-capcolor") ? i("o-capcolor").value : p("sb.capcolor", "split"), yel = "white" !== cc,
            ci = capW ? xt(capW) : -1, mg = ci >= 0 ? capW : yel ? capY : capW,
            mn = ci >= 0 ? capW.menus.map(function(m0, k) { return k === ci ? yel ? 1 : 0 : Math.max(0, (parseInt(m0.def, 10) || 1) - 1) }) : A(mg, 1),
            QMX = Math.max(12, Math.min(40, parseInt(p("sb.qmaxc", "24"), 10) || 24)),
            qOpt = { maxChars: QMX, maxWords: Math.max(3, Math.round(QMX / 4.6)), target: Math.round(QMX * .72) },
            subs = [], names = [], lo = 1e9, hi = 0, noName = 0;
        var nb = nmE ? A(nmE, nmE.texts.length > 1 ? 2 : 1) : [], nv = nmE ? xt(nmE) : -1;
        nmE && nv >= 0 && nmE.menus[nv].options.forEach(function(o, k) { /[اأآ]زرق|blue/i.test(o) && !(nmE.pick && null != nmE.pick[nv]) && (nb[nv] = k) });
        segs.forEach(function(s, k) {
            if ("int" !== s.role) return;
            var rw = ST.rows[k], words = (rw.lines || s.lines).join(" ").split(/\s+/).filter(Boolean);
            if (!words.length) return;
            var chunks = sbChunkAtoms(words.map(function(x) { return [x] }), qOpt).map(function(ca) { return ca.map(function(a) { return a.join(" ") }).join(" ") }),
                L = chunks.map(function(tx) { return tx.replace(/[ً-ْٰـ،,.؛;:!?؟"«»]/g, "").length + 1 }),
                tot = L.reduce(function(a, b) { return a + b }, 0) || 1, t = s.t0, span = s.t1 - s.t0;
            lo = Math.min(lo, s.t0), hi = Math.max(hi, s.t1);
            chunks.forEach(function(tx, j) {
                var en = j === chunks.length - 1 ? s.t1 : fr(t + span * L[j] / tot);
                subs.push({ path: mg.file, label: _(mg, yel ? "capy" : "capw"), mname: mg.name, name: "Sub-Int", start: fr(t), end: en, lines: [tx.replace(/[.،,؛:]+$/, "")], menus: mn,
                    menuNames: mg.menus.map(function(x) { return x.label }), textNames: mg.texts.map(function(x) { return x.label }) });
                t = en
            });
            if (!rw.guest || !rw.guest.name) return;
            if (!nmE) return void noName++;
            var a0 = fr(s.t0 + Math.max(0, Math.min(d("o-namedelay", 2), span - 1.4))), b0 = fr(Math.min(s.t1 - .2, a0 + 5));
            b0 - a0 >= 1 && names.push({ path: nmE.file, label: _(nmE, "name"), mname: nmE.name, name: nmE.name + " — " + rw.guest.name, start: a0, end: b0,
                lines: nmE.texts.length > 1 ? [rw.guest.name, rw.guest.title || " "] : [rw.guest.name], menus: nb,
                menuNames: nmE.menus.map(function(x) { return x.label }), textNames: nmE.texts.map(function(x) { return x.label }) })
        });
        if (!subs.length) return;
        var ly = null;
        try { ly = await m("sb_layout", names.length ? 2 : 1, lo, hi) } catch (x) {}
        var tS = ly && ly.tracks && ly.tracks[0] || 0, tN = ly && ly.tracks && ly.tracks[1] || 0;
        f("بنزّل سبتايتل المقابلات (" + subs.length + ") بموقرت «" + mg.name + "»…");
        var cr = await m("sb_placeAll", subs, tS), ok = cr && cr.ok && cr.results ? cr.results.filter(function(x) { return x.ok }).length : 0;
        if (cr && cr.ok) try { await m("sb_labelClips", cr.track, subs.map(function(x) { return { start: x.start, label: x.label } })) } catch (x) {}
        f("المقابلات: نزل " + ok + " من " + subs.length + " سبتايتل على V" + (cr && cr.track || tS) + (cr && cr.ok ? "" : " — " + (cr && cr.error || "")), ok === subs.length ? "ok" : "w");
        if (names.length) {
            var nr = await m("sb_placeAll", names, tN), nok = nr && nr.ok && nr.results ? nr.results.filter(function(x) { return x.ok }).length : 0;
            if (nr && nr.ok) try { await m("sb_labelClips", nr.track, names.map(function(x) { return { start: x.start, label: x.label } })) } catch (x) {}
            f("اسم الضيف: نزل " + nok + " من " + names.length + " على V" + (nr && nr.track || tN), nok === names.length ? "ok" : "w")
        }
        noName && f("في تعريف ضيف بالسكربت بس ما في موقرت اسم مختار بإعدادات الفيديوغراف — ما نزل الاسم.", "w")
    }

    function sbStoryInit() {
        var v = i("view-reel"), btn = document.querySelector('#modes button[data-mode="reel"]');
        btn && !btn.__sbLbl && (btn.__sbLbl = 1, (btn.querySelector("span") || btn).textContent = "قصة قصيرة");
        if (!v || i("st-text")) return;
        v.classList.remove("soon"), v.innerHTML = '<section class="step" id="st-s1"><div class="num">١</div><div class="body"><h2>السكربت</h2><p class="sbh-hint muted">سكربت بدون تعليق صوتي: النصوص بالستراب والتكست لاين بالتناوب، والمقاطع الفرعية بالهايلايت. «فاصل» ما بينكتب.</p><textarea id="st-text" dir="rtl" rows="7" placeholder="الصق سكربت القصة القصيرة هون (الجدول كامل: النص، الخامة البصرية، التايم كود)"></textarea></div></section><section class="step" id="st-s2"><div class="num">٢</div><div class="body"><h2>القالب والفيديوهات</h2><div class="sbh-field"><label class="sbh-lbl" for="st-tpl">القالب</label><div class="sbh-line"><select id="st-tpl"></select><button type="button" id="st-tpl-r" class="sbe-btn sbe-line sbh-ib" title="تحديث">⟳</button></div></div><div class="sbh-field"><label class="sbh-lbl" for="st-dir">مجلد فيديوهات الوكالات</label><div class="sbh-line"><input id="st-dir" dir="ltr" placeholder="/Users/…/Downloads/القصة"><button type="button" id="st-dir-b" class="sbe-btn sbe-line">📁 اختر</button><button type="button" id="st-dir-r" class="sbe-btn sbe-line sbh-ib" title="إعادة فحص المجلد">⟳</button></div></div><div class="sbh-line sbh-dlrow"><button type="button" id="st-dlgo" class="sbe-btn">⬇️ نزّل الناقص من الوكالات</button><span class="muted">بيفتح كل رابط ما إله ملف بكروم، إنت بتكبس Download وهو بيربط الملف بالرابط لحاله</span></div><div id="st-dl" class="sbh-dlbox" style="display:none"><span class="t"></span><button type="button" id="st-dlpick" class="sbe-btn">📂 اختار الملف</button><button type="button" id="st-dlskip" class="sbe-btn sbe-line">⏭️ تخطّي</button><button type="button" id="st-dlstop" class="sbe-btn sbe-line">⏹️ وقف</button></div></div></section><section class="step" id="st-s3"><div class="num">٣</div><div class="body"><h2>المراجعة</h2><div id="st-sum" class="muted"></div><div id="st-table"></div></div></section><section class="step" id="st-s4"><div class="num">٤</div><div class="body"><h2>البناء</h2><div class="sbh-acts"><button type="button" id="st-build" class="pill primary">🎬 ابنِ القصة</button><button type="button" id="st-clear" class="pill">🗑️ حذف النصوص</button></div></div></section>';
        i("st-text").value = p("sb.story.text", ""), i("st-dir").value = p("sb.story.dir", "");
        var tmr = null;
        sbTablePaste("st-text");
        i("st-text").oninput = function() { clearTimeout(tmr), tmr = setTimeout(sbStoryParse, 300) };
        i("st-dir").onchange = sbStoryRescan, i("st-dir-r").onclick = sbStoryRescan;
        i("st-dir-b").onclick = function() {
            var rr = window.cep.fs.showOpenDialog(!1, !0, "مجلد فيديوهات الوكالات", i("st-dir").value || "");
            rr && rr.data && rr.data.length && (i("st-dir").value = rr.data[0], sbStoryRescan())
        };
        i("st-tpl-r").onclick = sbStoryTplPopulate, i("st-build").onclick = sbStoryBuild, refButton(), thumbButton2();
        i("st-dlgo").onclick = sbStoryDlStart, i("st-dlpick").onclick = sbStoryDlPick, i("st-dlstop").onclick = function() { sbStoryDlStop("وقفت التنزيل.") }, i("st-dlskip").onclick = function() { STD.cur && f("تخطّيت البلوك " + STD.cur.label, "w"), STD.timer && clearInterval(STD.timer), sbStoryDlNext() };
        i("st-clear").onclick = function() {
            STD.on && sbStoryDlStop(), sbRawTableHide("st-text"), i("st-text").value = "", h("sb.story.text", ""), h("sb.story.edits", "{}"), h("sb.story.sugok", "{}"), ST.rows = [], ST.title = [], sbStoryRender(), i("log") && (i("log").innerHTML = "")
        };
        sbStoryLoad().then(function() { i("st-dir").value = sbStoryDir(i("st-dir").value), ST.files = sbStoryFiles(i("st-dir").value), sbStoryParse() });
        sbStoryTplPopulate()
    }
    try { sbStoryInit() } catch (x) {}

    var te = ["vg", "reel", "raw", "quote"];

    function ee(t) {
        te.indexOf(t) < 0 && (t = "vg");
        var prevMode = p("sb.mode", "vg");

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
        if ("reel" === t) try {
            sbStoryInit(), sbStoryTplPopulate()
        } catch (t) {}
        setTimeout(sbLogRender, 0)
    }
    // أي كبسة على شريط التابات (كمان التحميل والشبكات): منعرض رسائل التاب اللي صار ظاهر
    document.addEventListener("click", function(ev) { ev.target && ev.target.closest && ev.target.closest("#modes") && setTimeout(sbLogRender, 0) }, !0);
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
                location: t.location || "",
                notes: t.notes || "",
                zoom: !!t.zoom,
                mute: !!t.mute,
                srcFull: !!t.srcFull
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

    // خانات «من / إلى» بكرت الفيديو: وقت ما انقرى ما بيتمسح بصمت (وكان الفيديو ينزل كامل) — بيضل
    // مكتوب بالأحمر مع رسالة، و«ابنِ» بيوقف لحد ما ينصلّح. مدى كامل بخانة وحدة («1:20 - 1:45») بيتقسم عالخانتين.
    function sbTimeEdit(c, which, el, rf, rt, idx) {
        var txt = String(el.value || "").trim(), rg = window.SubRaw && SubRaw.range ? SubRaw.range(txt) : null;
        if (rg) c.from = rg[0], c.to = rg[1], c.badFrom = c.badTo = null;
        else if (!txt) c[which] = null, c["from" === which ? "badFrom" : "badTo"] = null;
        else {
            var v = oe(txt);
            null == v ? (c["from" === which ? "badFrom" : "badTo"] = txt, f("⚠ ما قدرت أقرأ التوقيت «" + txt + "». اكتبه متل 1:20 أو 01:20 أو 00:01:20:00 أو 80 (بالثواني).", "e")) : (c[which] = v, c["from" === which ? "badFrom" : "badTo"] = null)
        }
        // أي تعديل يدوي على توقيت هالفيديو بيلغي تحذير «وقت بالسكربت ما انقرى»
        (idx || []).forEach(function(n0) { ne.clips[n0] && (ne.clips[n0].badTimes = null) }), c.badTimes = null;
        // نعيد كتابة الخانة اللي انعدلت بشكل موحّد (والتانية بس إذا انكتب مدى كامل وانقسم)
        ("from" === which || rg) && null == c.badFrom && (rf.value = ie(c.from)), ("to" === which || rg) && null == c.badTo && (rt.value = ie(c.to)), sbTimeMark(c, rf, rt), re()
    }

    function sbTimeErr(c) {
        if (!c) return "";
        if (null != c.badFrom) return "ما قدرت أقرأ وقت البداية «" + c.badFrom + "»";
        if (null != c.badTo) return "ما قدرت أقرأ وقت النهاية «" + c.badTo + "»";
        if (null != c.from && null != c.to && c.to <= c.from) return "وقت النهاية (" + ie(c.to) + ") لازم يكون بعد البداية (" + ie(c.from) + ")";
        if (c.badTimes && c.badTimes.length) return "ما قدرت أقرأ التوقيت بالسكربت: «" + c.badTimes.join("»، «") + "»";
        return ""
    }

    function sbTimeMark(c, rf, rt) {
        var bf = null != c.badFrom, bt = null != c.badTo || !bf && null != c.from && null != c.to && c.to <= c.from;
        rf.style.borderColor = bf ? "#ff6b6b" : "", rt.style.borderColor = bt ? "#ff6b6b" : "";
        rf.title = bf ? "ما انقرى — اكتبه متل 1:20" : "", rt.title = bt ? (null != c.badTo ? "ما انقرى — اكتبه متل 1:45" : "النهاية لازم تكون بعد البداية") : ""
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
    // كلمات ما بتنفع آخر السطر (حرف جر، نفي «لا/لن/لم»، «قد»، «كل»، «الذي»…) — لازم تنزل مع اللي بعدها
    var fe = /^(في|من|إلى|الى|على|عن|مع|بين|حتى|لدى|عند|ب|ل|ك|و|أن|ان|أنه|لـ|لا|ولا|لن|لم|قد|كل|هل|يا|الذي|التي|الذين)$/;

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
        o = o.concat(sbMgRoots());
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
                if (!i && "src" === a.key && sbIsAjSource(a.name)) {
                    var pf = pe(t);
                    if (pf) for (var d0 = 0; d0 < SB_SRC_ICONS.length; d0++) if (pf[2].test(SB_SRC_ICONS[d0])) { e.icon = d0; break }
                    continue
                }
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
                // (علي: الصندوق انشال من الواجهة؛ «الصوت من المصدر الأصلي» صار من ملاحظات السكربت بس)
                var v = this.checked;
                ne.clips.forEach(function(x) { x && (x.rep = v) }), re()
            }, q(".rc-rep-row").remove(), q(".rc-url").oninput = function() {
                setAll("url", this.value.trim())
            }, q(".rc-del").onclick = function() {
                for (var k = idx.length - 1; k >= 0; k--) ne.clips.splice(idx[k], 1);
                re(), ke()
            }, q(".rc-pick").onclick = function() {
                var t = b(!1, "اختر الفيديو", ["mp4", "mov", "m4v", "mkv", "webm"]);
                t && t[0] && (setAll("file", t[0]), ke())
            }, e._st = q(".rc-st"), sbMiniCard(e._st, e.url);
            // one row per time range sharing this video
            var timesEl = q(".rc-times");
            // «احذف صوت الفيديو الأصلي»: صوت الفيديو بينشال، والموسيقى بالقالب بتضل
            if (!a.querySelector(".rc-mute")) {
                var ml = document.createElement("label");
                ml.className = "chk", ml.style.cssText = "display:block;margin:4px 0", ml.innerHTML = '<input type="checkbox" class="rc-mute"> 🔇 احذف صوت الفيديو الأصلي';
                timesEl && timesEl.parentNode ? timesEl.parentNode.insertBefore(ml, timesEl) : a.appendChild(ml);
                ml.querySelector("input").checked = idx.some(function(n) { return ne.clips[n] && ne.clips[n].mute }), ml.querySelector("input").onchange = function() {
                    var v = this.checked;
                    idx.forEach(function(n) { ne.clips[n] && (ne.clips[n].mute = v) }), re()
                }
            }
            idx.forEach(function(n, ri) {
                var c = ne.clips[n],
                    row = document.createElement("div");
                var isFold = !!sbGDriveFolder(c.url) && !c.file;
                row.className = "rc-r rc-range", row.innerHTML = (isFold ? '<label>فيديو <input type="text" class="rc-pk" placeholder="رقم/اسم" style="width:5em"></label>' : "") + '<label>من <input type="text" class="rc-f" placeholder="0:00"></label><label>إلى <input type="text" class="rc-to" placeholder="النهاية"></label>' + (idx.length > 1 ? '<button class="link rc-rangedel" type="button">حذف هذا التوقيت</button>' : "");
                var rf = row.querySelector(".rc-f"),
                    rt = row.querySelector(".rc-to");
                rf.value = null != c.badFrom ? c.badFrom : ie(c.from), rt.value = null != c.badTo ? c.badTo : ie(c.to), rf.onchange = function() {
                    sbTimeEdit(c, "from", this, rf, rt, idx)
                }, rt.onchange = function() {
                    sbTimeEdit(c, "to", this, rf, rt, idx)
                }, sbTimeMark(c, rf, rt);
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
                // في سطر توقيت فاضي أصلاً (أول سطر بالكرت مثلاً): منكتب فيه بدل ما نزيد سطر تاني —
                // السطر الفاضي معناه «الفيديو كامل»، وكان بينزل الفيديو كامل جنب التوقيت الجديد
                var emptyRow = -1;
                idx.forEach(function(n0, r0) { emptyRow < 0 && ne.clips[n0] && null == ne.clips[n0].from && null == ne.clips[n0].to && null == ne.clips[n0].badFrom && null == ne.clips[n0].badTo && (emptyRow = r0) });
                if (emptyRow >= 0) {
                    var ef = timesEl.querySelectorAll(".rc-f")[emptyRow];
                    return void (ef && (ef.focus(), ef.style.outline = "2px solid #7aa7ff", setTimeout(function() { ef.style.outline = "" }, 1500), f("اكتب التوقيت بهالسطر الفاضي (من … إلى …) — سطر فاضي يعني الفيديو كامل.", "w")))
                }
                var last = idx[idx.length - 1],
                    clone = {};
                for (var k2 in e) "_pv" !== k2 && "_st" !== k2 && (clone[k2] = e[k2]);
                clone.from = null, clone.to = null, clone.pick = "", clone.badFrom = clone.badTo = null, clone.badTimes = null, clone.zoom = !1, ne.clips.splice(last + 1, 0, clone), re(), ke()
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
                thumbWPL: t.thumbWPL || 0, // «كلمتان لكل سطر» تحت «ثامنيل» بالسكربت
                thumbLines: t.thumbLines || null,
                notes: t.notes || "",
                // "الصوت من المصدر الأصلي" بالملاحظات = نضيف موقرت "AJ - Name Reporter" تلقائياً؛
                // صندوق البطاقة بيخلي المحرر يفعّلها يدوياً لو نسي يكتبها بالسكربت.
                rep: /الصوت\s*من\s*المصدر\s*الأصلي/.test(t.notes || ""),
                // «رجاء إبقاء المصدر طوال الفيديو» (تحت المصدر أو بالملاحظات) = موقرت المصدر بينشدّ لآخر الفيديو
                srcFull: !!t.srcFull || /المصدر[^\n]{0,30}(?:طوال|طيلة|طول (?:مدة )?(?:ال)?فيديو|كامل (?:ال)?فيديو|(?:لآخر|لاخر|حتى (?:نهاية|آخر|اخر)) (?:ال)?فيديو)/.test(t.notes || ""),
                // الزووم انشال من الأداة (ما بيلزم)، و«احذف صوت الفيديو الأصلي» بالملاحظات = كتم صوت الفيديو
                zoom: !1,
                badTimes: t.badTimes && t.badTimes.length ? t.badTimes.slice(0, 5) : null,
                mute: /(احذف|حذف|شيل|اكتم|كتم|الغ|إلغاء|بدون)\s*(ال)?صوت|موسيقى\s*(فقط|بس)/.test(t.notes || "")
            }
        }), re(), ke(), i("raw-state") && (i("raw-state").textContent = ne.clips.length ? "وجدت " + ne.clips.length + " فيديو. راجع البطاقات وعدّلها." : "لم أجد فيديو. أضف بطاقة يدوياً.")) : f("وحدة الخام غير محمّلة.", "e");
        var badT = [];
        ne.clips.forEach(function(c0) { c0.badTimes && c0.badTimes.forEach(function(b0) { badT.indexOf(b0) < 0 && badT.push(b0) }) });
        badT.length && f("⚠ ما قدرت أقرأ التوقيت المكتوب بالسكربت: «" + badT.join("»، «") + "». اكتبه بخانات «من / إلى» بكرت الفيديو (متل 1:20 أو 00:01:20:00) — ما رح نزّل هالفيديو كامل لحد ما ينصلّح.", "e");
        sbAutoPrefetchRaw()
    }

    // نبدأ تنزيل فيديوهات البطاقات بالخلفية فوراً بعد تحليل السكربت (مش بعدين وقت الضغط
    // على «ابنِ الخام») — هيك لما يوصل لزر البناء يكون التنزيل خلص (أو فشل وبانت رسالة
    // التعذّر فوراً من هلق، قبل ما يضيّع وقت بمراجعة النصوص والرجوع يكتشف إن الفيديو ما نزل).
    // Se() نفسها بتتحقق من الكاش أول شي، فـ«ابنِ الخام» لما يستدعيها بعدين رح يلاقي الفيديو
    // جاهز مباشرة من غير تنزيل ثاني.
    function sbAutoPrefetchRaw() {
        var items = ne.clips.filter(function(t) {
            return t.url && !t.file && !sbTimeErr(t)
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
        btn.type = "button", btn.id = "raw-rep-now", btn.className = "pill", btn.textContent = "📻 صوت المصدر الأصلي", btn.title = "أضف الصوت من المصدر الأصلي";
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
        var seTab = t.lane ? "dl" : t.logTab || sbLogOwner(), f = function(m0, c0) { sbF(m0, c0, seTab) };
        var seMat = t.outDir ? null : t.mat || matCur(null, t.url);
        // نفس ملاحظة Ht() فوق: لازم نمتص أي رفض سابق بالسلسلة المشتركة قبل ما نضيف
        // تنزيل جديد، وإلا أي فشل قديم (حتى لفيديو/رابط تاني كلياً) بيفشّل كل تنزيل
        // جاي بعده تلقائياً بنفس الخطأ القديم، من غير ما ينفّذ أي محاولة فعلية جديدة.
        // تاب «تحميل» (t.lane): كل تنزيل بخطه لحاله — كذا واحد بنفس الوقت، بدون ما يستنوا دور باقي الإضافة
        // 3 تنزيلات بنفس الوقت بكل التابات (تاب «تحميل» إله دوره لحاله)
        return (t.lane ? function(fn) { return fn() } : sbDlSlot)(async function() {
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
                silent ? sbDlFallback(t._st, t.url, onUpload, onRetry) : sbDlFailModal(t.url, onUpload, function() { sbDlFallback(t._st, t.url, onUpload, onRetry) }, customMsg)
            }
            // 🔄 نفس التنزيل من جديد؛ إذا زبط بنكمّل متل ما كان رح يكمّل (نفس مسار «ارفع من جهازك»)
            function onRetry() {
                Se(t, silent).then(function(res) {
                    if (!res || !res.file) return;
                    if (t.onPicked) return void t.onPicked(res.file);
                    if (silent) return;
                    var sameRaw = c.rawLastSeqId && c.rawLastText === (i("raw-text") && i("raw-text").value || "");
                    yt(function() { return Ce(sameRaw ? c.rawLastSeqId : null) })
                }).catch(function() {})
            }
            try {
                o = JSON.parse(p("sb.dlmap", "{}")) || {}
            } catch (t) {}
            var s = null == t.from && null != t.to ? 0 : t.from,
                toSec = t.to,
                // بداية بلا نهاية = من البداية لآخر الفيديو («*20-inf» عند yt-dlp)
                l = (t.forceCut || !(!i("raw-trim") || !i("raw-trim").checked)) && null != s && (null != toSec ? toSec > s : s > 0),
                u = t.url + "#v" + Math.max(1, t.pi || 1) + (t.pick ? "#p" + t.pick : "") + (l ? "#" + s + "-" + (null != toSec ? toSec : "end") : "");
            // ملفات رفعها المستخدم يدوياً (زر «ارفع الفيديو من جهازك») هي الفيديو الكامل
            // بدون أي قص — حتى لو هاد العنصر إله تايم كود (from/to)، لازم نرجّع trimmed:false
            // حتى Ce() يطبّق التايم كود كنقطتي دخول/خروج على الكليب لما يحطّه بالتايم لاين،
            // عوض ما يفترض غلط إن الملف المحفوظ متقصوص مسبقاً زي الملف يلي ينزل عادي بـ ffmpeg.
            var untrimmedManual = {};
            try {
                untrimmedManual = JSON.parse(p("sb.dlmap.manual", "{}")) || {}
            } catch (t) {}
            // فولدر درايف بدون اسم فيديو: أي ملف محفوظ لهالرابط من قبل غلط (كان ينزل أول فيديو بالفولدر)
            if (o[u] && e.existsSync(o[u]) && !t.outDir && !(sbGDriveFolder(t.url) && !t.pick)) return a("✓ موجود مسبقاً", "ok"), {
                file: o[u],
                trimmed: l && !untrimmedManual[u]
            };
            var modalShown = !1;
            // محسوبة هون، قبل أي خطوة ممكن تفشل (زي تجهيز أداة yt-dlp)، عشان زر
            // «ارفع الفيديو من جهازك» بنافذة الفشل يضل شغّال حتى لو صار الفشل
            // بدري جداً قبل ما توصل منطق التنزيل الفعلي أصلاً.
            var x = ffFind();
            if (!x) try { x = await ffAuto(function(m0) { a(m0) }) } catch (ffe) { console.log("[ffmpeg] auto", ffe && ffe.message || ffe) }
            l && !x && (l = !1);

            async function onManualPick(filePath) {
                sbForceRepaint();
                try {
                    if (!filePath || !e.existsSync(filePath)) return void f("الملف غير موجود.", "e");
                    a("جاري المعالجة…");
                    var fp = await Ft(filePath, x, a);
                    o[u] = fp, sbDlMapSet(u, o[u]);
                    // الملف يلي رفعه المستخدم كامل وغير مقصوص — لو هذا العنصر إله تايم كود (from/to)
                    // سجّل إنه "غير مقصوص" حتى يُطبَّق التايم كود كنقطتي دخول/خروج بالتايم لاين بدل
                    // ما يُفترض غلط إنه متقصوص مسبقاً زي ملف نزل عادي وقصّه ffmpeg.
                    try {
                        var um = JSON.parse(p("sb.dlmap.manual", "{}")) || {}
                    } catch (e9) { um = {} }
                    um[u] = !0, h("sb.dlmap.manual", JSON.stringify(um));
                    if (t.onPicked) return a("✓ تم حفظ الملف", "ok"), void t.onPicked(fp);
                    a("✓ تم حفظ الملف — أُكمل البناء تلقائياً الآن…", "ok");
                    f("حُفظ الفيديو اللي رفعته يدوياً، وأُكمل البناء تلقائياً على التايم لاين الآن.", "ok");
                    // نكمل البناء تلقائياً بدل ما نطلب من المستخدم يضغط الزر مرة ثانية — على نفس
                    // السيكونس يلي كان شغّال عليه (لو كان فيه، حتى ما ننسخ قالب جديد مكرر).
                    // نكمل على نفس السيكونس بس إذا السكربت ما تغيّر من محاولة البناء الماضية — وإلا سكربت جديد = قالب جديد
                    var sameRaw = c.rawLastSeqId && c.rawLastText === (i("raw-text") && i("raw-text").value || "");
                    yt(function() {
                        return Ce(sameRaw ? c.rawLastSeqId : null)
                    }).then(function() {
                        sbForceRepaint()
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
                    var gMat = t.outDir ? "" : await matDir(seMat, MAT_VIDEO).catch(function() { return "" });
                    gMat && (gb = gMat), t.outDir && (gb = t.outDir);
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
                    gFile = await Ft(gFile, x, a), o[u] = gFile, sbDlMapSet(u, o[u]);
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
            var bMat = t.outDir ? "" : await matDir(seMat, MAT_VIDEO).catch(function() { return "" });
            bMat && (b = bMat), t.outDir && (b = t.outDir); // تاب «تحميل»: المكان اللي اختاره المستخدم
            try {
                e.mkdirSync(b, {
                    recursive: !0
                })
            } catch (t) {}
            var k = l ? "-" + Math.round(s) + "s-" + (null != toSec ? Math.round(toSec) + "s" : "end") : "",
                y = Math.max(1, t.pi || 1),
                E = ["--playlist-items", String(y), "--no-warnings", "-o", r.join(b, "%(title).50B-%(id)s" + (y > 1 ? "-" + y : "") + k + ".%(ext)s"), "--print", "after_move:filepath"];
            E = Bt(x, t.hq).concat(E);
            var wantCut = l, Efull = E.map(function(z) { return z.replace(k + ".%(ext)s", ".%(ext)s") });
            l && (E = ["--download-sections", "*" + s + "-" + (null != toSec ? toSec : "inf"), "--force-keyframes-at-cuts"].concat(E));
            var plat2 = sbPlatformName(t.url);
            sbDlSecDur = l && null != toSec ? Math.max(0, toSec - s) : 0;
            var S = It(t.url),
                C = null,
                M = [],
                N = !1;
            S = /instagram\.com|facebook\.com|fb\.watch/i.test(t.url) ? Dt(S) : S;
            var seUnsup = !1;
            // تيلجرام مربوط بحسابك: أول إشي عن طريق الحساب (أي حجم)
            if (sbIsTg(t.url) && tgReady()) try {
                a("جاري التنزيل… تيلجرام (حسابك)");
                C = await sbtgDownload(t.url, t.tgi, b, function(pc) { a("جاري التنزيل… تيلجرام (حسابك) — " + pc + "٪"), sbDlBar(t._st, pc) }), l = !1
            } catch (sbE) { M.push("تيلجرام (sbtg): " + String(sbE.message || sbE).slice(0, 200)), C = null, /ما فيه فيديو أو صورة/.test(sbE.message) && (sbTgNoMedia[t.url] = 1) }
            if (null == C && sbIsTg(t.url) && tgReady() && null == t.tgi) try {
                a("جاري التنزيل… تيلجرام (حسابك)");
                C = await tgDownload(t.url, b, function(pc) { a("جاري التنزيل… تيلجرام (حسابك) — " + pc + "٪"), sbDlBar(t._st, pc) }), l = !1
            } catch (tgE) { M.push("تيلجرام (حسابك): " + String(tgE.message || tgE).slice(0, 200)), C = null }
            // مقطع من يوتيوب: الطريقة السريعة أول، وإذا ما زبطت منكمّل عادي
            if (null == C && l && null != toSec && x && toSec - s <= 3600 && /youtube\.com|youtu\.be/i.test(t.url) && S[0]) try {
                a("جاري التنزيل… " + plat2);
                C = await sbYtFast(v, S[0][1], Ot(t.url), x, s, toSec, E[E.indexOf("-o") + 1], t.hq, y, a, t._st)
            } catch (fe) { C = null, console.log("[yt-fast]", fe && fe.message), sbDlBar(t._st, 0, !0) }
            for (var _ = 0; _ < S.length && null == C; _++) {
                a("جاري التنزيل… " + plat2 + ("بملف الكوكيز" === S[_][0] ? " (بملف الكوكيز)" : ""));
                try {
                    C = await jt(v, S[_][1].concat(E, [Ot(t.url)]), function(pc) {
                        a("جاري التنزيل… " + plat2 + ("بملف الكوكيز" === S[_][0] ? " (بملف الكوكيز)" : "") + " — " + pc + "٪"), sbDlBar(t._st, pc)
                    })
                } catch (e) {
                    if (/Unsupported URL/i.test(e.message)) { M.push(S[_][0] + ": " + String(e.message).slice(0, 200)), seUnsup = !0; break }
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
            // موقع مش معروف لـ yt-dlp (DHA…): منطلّع رابط الفيديو من الصفحة ومنزّله بـ yt-dlp (مع Referer الصفحة)
            // وكمان لمواقع عادية (مش يوتيوب/انستا/…) لما yt-dlp يفشل لأنه ما لقى فيديو بالصفحة
            null != C || seUnsup || /youtube\.com|youtu\.be|instagram\.com|facebook\.com|fb\.watch|tiktok\.com|twitter\.com|\/\/(www\.)?x\.com|t\.me\/|telegram\.me|drive\.google/i.test(t.url) || !/Unsupported URL|No video|Unable to extract|\[generic\]/i.test(M.join(" ")) || (seUnsup = !0);
            if (null == C && seUnsup) {
                a("بدوّر على الفيديو جوا الصفحة…");
                try {
                    var sn = await sbSniff(t.url, function(m0) { a(m0) }), E2 = E.slice(), oi = E2.indexOf("-o");
                    oi >= 0 && (E2[oi + 1] = r.join(b, sn.title + (y > 1 ? "-" + y : "") + k + ".%(ext)s"));
                    sn.cands.length || M.push("الصفحة: ما لقيت رابط فيديو فيها");
                    for (var sq = 0; sq < sn.cands.length && null == C; sq++) try {
                        a("جاري التنزيل… من الصفحة");
                        C = await jt(v, ["--referer", t.url].concat(E2, [sn.cands[sq]]), function(pc) { a("جاري التنزيل… من الصفحة — " + pc + "٪"), sbDlBar(t._st, pc) })
                    } catch (se2) { M.push("من الصفحة: " + String(se2.message || se2).slice(0, 160)) }
                } catch (se1) { M.push("قراءة الصفحة: " + String(se1.message || se1).slice(0, 160)) }
            }
            // القص فشل (غالباً المدى أطول من الفيديو، أو ffmpeg ما قدر يقص) — منزّل الفيديو كامل ومنطبّق المدى بالتايم لاين
            if (null == C && l && /ffmpeg|download-sections|section/i.test(M.join(" "))) {
                a("أنزّل الفيديو كامل (القص المسبق ما زبط)…");
                try {
                    sbDlSecDur = 0;
                    C = await jt(v, S[0][1].concat(Efull, [Ot(t.url)]), function(pc) {
                        a("جاري التنزيل… " + plat2 + " — " + pc + "٪"), sbDlBar(t._st, pc)
                    }), l = !1
                } catch (e) {
                    M.push("كامل: " + String(e.message).slice(0, 160))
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
                /(?:^|\/\/)(?:www\.)?(?:t|telegram)\.me/i.test(t.url) && (finalMsg += sbTgHint(t.url));
                modalShown = !0, sbDlBar(t._st, 0, !0), showFail(onManualPick);
                throw new Error(finalMsg)
            }
            var I = C.split("\n").filter(function(t) {
                return t.trim()
            }).length;
            // كان بدنا قص بس نزل كامل: نسجّله «غير مقصوص» حتى المرة الجاية المدى ينطبق بالتايم لاين
            if (wantCut && !l) try {
                var umF = JSON.parse(p("sb.dlmap.manual", "{}")) || {};
                umF[u] = !0, h("sb.dlmap.manual", JSON.stringify(umF))
            } catch (t) {}
            return I > 1 && f("الرابط أنزل " + I + " ملفات؛ اخترت الأخير. حدّد «رقم الفيديو داخل الرابط» إن أردت غيره.", "w"), L = await Ft(L, x, a), o[u] = L, sbDlMapSet(u, o[u]), sbDlBar(t._st, 0, !0), a("✓ نُزّل", "ok"), {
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
                // السبب الحقيقي (رسالة yt-dlp) — كان بيضيع وبيطلع بس «ما قدرت أنزّل»
                var why = String(outerErr && (outerErr.message || outerErr)).replace(/\s+/g, " ").slice(0, 400);
                try {
                    if (t._st && t._st.parentNode) {
                        var de = t._st.parentNode.querySelector(".dlerr") || document.createElement("div");
                        de.className = "dlerr", de.style.cssText = "flex-basis:100%;font-size:11px;color:#ff8a80;direction:ltr;text-align:left;word-break:break-all;user-select:text", de.textContent = why, de.parentNode || t._st.parentNode.appendChild(de)
                    }
                    f("تعذّر تنزيل " + String(t.url).slice(0, 70) + ": " + why, "w")
                } catch (x) {}
                throw new Error(why.slice(0, 220))
            }
        })
    }
    // «ابنِ الخام» جوّا كرت المراحل
    function Ce(resumeSeqId) { return sbFlowRun("raw", i("raw-build"), "أبني الخام", SB_FLOW_R, "raw-bstate", function(fl) { return sbRawBuild0(resumeSeqId, fl) }) }
    async function sbRawBuild0(resumeSeqId, fl) {
        !ne.clips.length && i("raw-url") && i("raw-url").value.trim() && !i("raw-text").value.trim() ? await Ee() : !ne.clips.length && i("raw-text").value.trim() && ye();
        var t = ne.clips.filter(function(t) {
            return t.url || t.file
        });
        // توقيت ما انقرى (بالسكربت أو بخانات من/إلى): منوقف برسالة واضحة بدل ما ينزل الفيديو كامل بصمت
        var tErr = [];
        t.forEach(function(c0, k0) { var m0 = sbTimeErr(c0); m0 && tErr.push("الفيديو " + (k0 + 1) + ": " + m0) });
        if (tErr.length) return void f("⚠ صلّح التوقيت قبل البناء — " + tErr.join(" | ") + ". اكتبه بخانات «من / إلى» متل 1:20 أو 01:20 أو 00:01:20:00 أو 80، أو امسحه إذا بدك الفيديو كامل.", "e");
        // سطر توقيت فاضي بكرت فيه توقيتات تانية لنفس الفيديو = مش مقصود (كان بينزّل الفيديو كامل زيادة)
        var hasRange = {};
        t.forEach(function(c0) { (null != c0.from || null != c0.to) && (hasRange[(c0.file || c0.url) + "#" + (c0.pick || "")] = 1) });
        var t0n = t.length;
        t = t.filter(function(c0) { return null != c0.from || null != c0.to || !hasRange[(c0.file || c0.url) + "#" + (c0.pick || "")] });
        t.length < t0n && f("تجاهلت " + (t0n - t.length) + " سطر توقيت فاضي لفيديو إله توقيتات تانية (السطر الفاضي معناه الفيديو كامل).", "w");
        t.length && await matEnsure(t[0].mat || matCur("raw", t[0].url));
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
                var rto = i("raw-tpl").options[i("raw-tpl").selectedIndex],
                    s = (fl && fl.go("seq", "أنسخ القالب باسم «" + r + "»…"), await m("sb_cloneSequence", i("raw-tpl").value, o, r, rto ? String(rto.text || "") : ""));
                // قائمة القوالب ممكن تكون من مشروع تاني (انفتح مشروع جديد): منحدّثها ومنجرب مرة كمان
                if (s && !s.ok && /not found/i.test(s.error || "")) {
                    var tplWas = rto ? String(rto.text || "") : "";
                    try { await Ne() } catch (t) {}
                    var rt2 = i("raw-tpl").options[i("raw-tpl").selectedIndex];
                    if (i("raw-tpl").value) s = await m("sb_cloneSequence", i("raw-tpl").value, o, r, rt2 ? String(rt2.text || "") : "");
                    if (!s || !s.ok) return void f("ما لقيت سيكونس القالب" + (tplWas ? " «" + tplWas + "»" : "") + " بالمشروع المفتوح الآن. افتح المشروع اللي فيه القالب، أو اختار قالب تاني من قائمة «سيكونس القالب» بتبويب الخام، وجرّب كمان مرة.", "e")
                }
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
                c.rawLastSeqId = e || (curActiveSeq && curActiveSeq.ok ? curActiveSeq.id : null), c.rawLastText = i("raw-text") && i("raw-text").value || ""
            } catch (eA) {
                c.rawLastSeqId = e || null, c.rawLastText = i("raw-text") && i("raw-text").value || ""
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
                fl && fl.go("dl", "فيديو " + (k + 1) + " من " + x.length + "…", y.file ? null : y._st);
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
                    scale: d("raw-scale", 0) || 0,
                    zoom: 0,
                    mute: !(!t.c || !t.c.mute)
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
                    G = await (fl && fl.go("ttl", "أعبّي العناوين على القالب…"), m)("sb_fillRaw", {
                        seqId: e,
                        sw: O.length ? Math.min(Math.max(1, d("raw-sw", 5)), O[0].dur) : Math.max(1, d("raw-sw", 5)),
                        end: B,
                        icon: ve(P.url) >= 0 ? ve(P.url) : q.icon,
                        color2: isFinite(R) ? R : ge() >= 0 ? ge() : q.blue,
                        disableLow: !i("raw-dis-low") || i("raw-dis-low").checked,
                        disableSrc: !(!i("raw-dis-src") || !i("raw-dis-src").checked),
                        srcFull: !!P.srcFull,
                        title: H,
                        sub: $,
                        loc: ae(P.location),
                        src: sbFixHandleAt(teClean(P.source) || le(P.url)),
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
                    return fl && (fl.done = ["ok", ""]), i("raw-bstate") && (i("raw-bstate").textContent = ""), void f("الخام: ملأت القالب الموجود على التايم لاين (" + G.found + " عنصر) وقصصت الطبقات الطويلة على طول الفيديو.", "ok")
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
                et || f("لم أجد قوالب الخام في المكتبة (أضفها أولاً)، وُضعت الفيديوهات فقط.", "w"), fl && (fl.go("ttl"), fl.done = ["ok", ""]), i("raw-bstate") && (i("raw-bstate").textContent = ""), f("الخام: وُضع " + nt + " فيديو" + (et ? " مع " + et + " عنصر نصي." : "."), "ok")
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
                    src: sbFixHandleAt(teClean(t.source) || le(t.url)),
                    srcFull: !!t.srcFull,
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
    function sbTablePaste(taId) { i(taId) && !i(taId).sbTP && (i(taId).sbTP = 1, i(taId).addEventListener("paste", function(ev) {
        try {
            var cd = ev.clipboardData, h = cd && cd.getData("text/html");
            if (!h || !/<a\s|<table/i.test(h) || !window.SubGDoc) return;
            // الفيديوغراف: منقرا الجدول حسب أعمدته (التعليق الصوتي + الخامة بس — الملاحظات ما بتدخل)
            // القصة القصيرة: نفس الشي، والكابشن والعنوان اللي فوق الجدول بيضلوا
            var txt = "text" === taId && /<table/i.test(h) && SubGDoc.toText(h) || "st-text" === taId && /<table/i.test(h) && (function() {
                var tb = SubGDoc.toText(h, { story: !0 });
                if (!tb) return "";
                var outside = SubGDoc.plain(h.replace(/<table[\s\S]*?<\/table>/gi, "\n"));
                return (outside ? outside + "\n\n" : "") + tb
            })() || SubGDoc.plain(h);
            if (!txt || !txt.trim()) return;
            ev.preventDefault();
            var ta = this, a0 = ta.selectionStart, a1 = ta.selectionEnd;
            ta.value = ta.value.slice(0, a0) + txt + ta.value.slice(a1), ta.selectionStart = ta.selectionEnd = a0 + txt.length;
            ta.dispatchEvent(new Event("input", { bubbles: !0 }));
            /<table/i.test(h) && sbRawTableView(h, taId)
        } catch (x) {}
    })) }
    ["raw-text", "q-text", "text", "st-text"].forEach(sbTablePaste);
    // نعرض الجدول الملصوق متل ما هو بالمتصفح (نسخة نظيفة: نص وروابط بس، بلا ستايلات أو سكربتات)،
    // والنص اللي بيقرأه المحلل بيضل بالصندوق المخفي — «تعديل كنص» بيرجّعه.
    function sbTviewId(taId) { return "q-text" === taId ? "q-tview" : "text" === taId ? "vg-tview" : "st-text" === taId ? "st-tview" : "raw-tview" }
    function sbRawTableView(html, taId) {
        taId = taId || "raw-text";
        var ta = i(taId);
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
        var box = i(sbTviewId(taId));
        box || (box = document.createElement("div"), box.id = sbTviewId(taId), ta.parentNode.insertBefore(box, ta));
        box.innerHTML = "", box.setAttribute("dir", "rtl"), box.style.cssText = "max-height:420px;overflow:auto;border:1px solid rgba(255,255,255,.12);border-radius:8px;padding:8px;margin-bottom:6px;font-size:13px;line-height:1.5";
        var bar = document.createElement("div");
        bar.style.cssText = "display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;opacity:.85";
        bar.innerHTML = '<span>📋 الجدول الملصوق</span>';
        var ed = document.createElement("button");
        ed.type = "button", ed.className = "link", ed.textContent = "✏️ تعديل كنص", ed.onclick = function() { sbRawTableHide(taId) }, bar.appendChild(ed), box.appendChild(bar);
        var body = document.createElement("div");
        clean(doc.body, body), [].forEach.call(body.querySelectorAll("table"), function(tb) { tb.style.cssText = "border-collapse:collapse;width:100%" }), box.appendChild(body);
        ta.style.display = "none"
    }
    function sbRawTableHide(taId) {
        taId = "string" == typeof taId ? taId : "raw-text";
        var b = i(sbTviewId(taId));
        b && b.remove(), i(taId) && (i(taId).style.display = "")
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
        yt(Ce)
    }, i("raw-dltest") && (i("raw-dltest").onclick = function() {
        yt(_e)
    }), i("raw-apply") && (i("raw-apply").onclick = function() {
        yt(Ae)
    }), i("raw-now") && (i("raw-now").onclick = async function() {
        var btn = i("raw-now"), nowExtra = window.__sbNowExtra || [];
        window.__sbNowExtra = null, btn.disabled = !0;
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
            // من الاقتباس: اسم الضيف (AJ - Name) كمان بيصير أحمر
            var titleNames = ["AJ - RAW Title 1", "AJ - Title 2 RAW", "AJ - Name Reporter"].concat(nowExtra),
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
            try {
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
                byName = function(re) { return sbQuoteTpls.filter(function(t) { return re.test(String(t.name).trim()) })[0] },
                // القالب التلقائي للاقتباس = «خام ترجمة» (إلا إذا المستخدم اختار غيره بإيده)
                match = sbQuoteTpls.filter(function(t) {
                    return t.name === saved
                })[0] || byName(/^خام\s*ترجمة$/) || byName(/اقتباس|quote/i);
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

    // ===== اقتباس: الأسطر اللي المحرر لوّنها أصفر بالسكربت (لون الخط أو التظليل) بتنعلّم أصفر لحالها =====
    // اللون بيوصل بس مع النسخ من جوجل دوكس (لصق) أو زر «جلب»، لأنه النص العادي ما فيه ألوان.
    function sbQYelColor(v) {
        v = String(v || "").trim().toLowerCase();
        var m = /^#([0-9a-f]{3}|[0-9a-f]{6})\b/.exec(v), r, g, b;
        if (m) { var hx = m[1].length === 3 ? m[1].replace(/./g, "$&$&") : m[1]; r = parseInt(hx.slice(0, 2), 16), g = parseInt(hx.slice(2, 4), 16), b = parseInt(hx.slice(4, 6), 16) }
        else if ((m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(v))) r = +m[1], g = +m[2], b = +m[3];
        else return "yellow" === v || "gold" === v;
        return r >= 200 && g >= 170 && b <= 215 && r - b >= 40 && Math.abs(r - g) <= 80
    }
    function sbQYelCss(css) {
        var re = /(?:^|;)\s*(color|background-color|background)\s*:\s*([^;]+)/gi, m;
        while ((m = re.exec(String(css || "")))) if (sbQYelColor(m[2].split(/\s+(?![^(]*\))/)[0])) return !0;
        return !1
    }
    function sbQNorm(t) { return String(t || "").replace(/[\u064B-\u065F\u0670\u0640]/g, "").replace(/[^\p{L}\p{N}]+/gu, "") }
    // من HTML المستند: نص كل فقرة الملوّن أصفر (مقاطع)
    function sbQYelFrags(html) {
        var out = [];
        try {
            var doc = new DOMParser().parseFromString(String(html || ""), "text/html"), cls = {};
            [].forEach.call(doc.querySelectorAll("style"), function(st) { var re = /\.([\w-]+)\s*\{([^}]*)\}/g, m; while ((m = re.exec(st.textContent))) sbQYelCss(m[2]) && (cls[m[1]] = 1) });
            var isY = function(el) { return sbQYelCss(el.getAttribute("style")) || [].some.call(el.classList || [], function(c0) { return cls[c0] }) };
            var blocks = new Map();
            [].forEach.call(doc.body ? doc.body.querySelectorAll("*") : [], function(el) {
                if (!isY(el) || /^(TABLE|TBODY|TR|BODY)$/.test(el.tagName)) return;
                // عنصر جوّا عنصر أصفر: النص انحسب مع الأب
                for (var up = el.parentElement; up; up = up.parentElement) if (isY(up)) return;
                var blk = el.closest("p,li,td,th,h1,h2,h3,h4,div") || el;
                blocks.set(blk, (blocks.get(blk) || "") + " " + el.textContent)
            });
            blocks.forEach(function(t) { var n = sbQNorm(t); n && out.push(n) })
        } catch (x) {}
        return out
    }
    // بعد التحليل: كل سطر ترجمة نصّه ملوّن أصفر بالمستند بيصير أصفر، والباقي أبيض (والمحرر بيقدر يبدّل بإيده بعدين)
    function sbQuoteMarkYellow(q) {
        var fr = (i("q-text") || {}).__sbYel || [];
        if (!q || !q.lines || !fr.length) return 0;
        var key = function(l) { var k = l.spk || ""; return q.guestName && "" === k ? q.guestName : k };
        var yel = q.lines.map(function(l) {
            var n = sbQNorm(l.text);
            return !!n && fr.some(function(f0) { return f0.indexOf(n) > -1 || n.length > 3 && f0.length >= 4 && n.indexOf(f0) > -1 })
        });
        var nY = yel.filter(Boolean).length;
        if (!nY) return 0;
        var cnt = {};
        q.lines.forEach(function(l, k) { yel[k] || (cnt[key(l)] = (cnt[key(l)] || 0) + 1) });
        var white = Object.keys(cnt).sort(function(a, b) { return cnt[b] - cnt[a] })[0];
        null == white && (white = q.guestName || "");
        var other = Object.keys(cnt).concat(q.lines.map(key)).filter(function(k) { return k !== white })[0] || "المحاور";
        q.whiteKey = white;
        q.lines.forEach(function(l, k) {
            if (yel[k]) key(l) === white && (l.spk = other);
            else key(l) !== white && (l.spk = q.guestName && white === q.guestName ? "" : white)
        });
        return nY
    }
    // اللصق من جوجل دوكس: منحفظ النص الأصفر (ما منغيّر شي باللصق نفسه)
    !function() {
        var ta = i("q-text");
        ta && !ta.__sbYelOn && (ta.__sbYelOn = 1, ta.addEventListener("paste", function(ev) {
            try { var h = ev.clipboardData && ev.clipboardData.getData("text/html"); ta.__sbYel = h ? sbQYelFrags(h) : [] } catch (x) {}
        }, !0), ta.addEventListener("input", function() { ta.value.trim() || (ta.__sbYel = []) }));
    }();
    function sbQuoteRender(q) {
        i("q-title").value = q.title || "", i("q-source").value = q.source || "", i("q-location").value = q.location || "", i("q-gname").value = q.guestName || "", i("q-gtitle").value = q.guestTitle || "";
        i("q-n").textContent = q.lines.length;
        var fmt = function(s) {
            if (s == null) return "";
            var h = Math.floor(s / 3600), m2 = Math.floor(s % 3600 / 60), sec = Math.floor(s % 60);
            return (h ? h + ":" : "") + (h && m2 < 10 ? "0" : "") + m2 + ":" + (sec < 10 ? "0" : "") + sec
        };
        // مين بيحكي: الضيف الأساسي (أكتر جمل) أبيض، والتاني أصفر — نفس حساب البناء. الزر بيبدّل السطر بين الاتنين
        // (السكربت ما فيه «المحاور:» قبل أسئلة المذيع ← المستخدم بيعلّمها هون)
        var spkKey = function(l) { var k = l.spk || ""; return q.guestName && "" === k ? q.guestName : k }, cnt = {};
        q.lines.forEach(function(l) { var k = spkKey(l); cnt[k] = (cnt[k] || 0) + 1 });
        // مين الأبيض منحسبه مرة وحدة (أول ما ينقرا السكربت) ومنثبّته: قبل كان ينحسب من جديد بعد كل كبسة، فلما يصير
        // الأصفر أكتر من الأبيض كانت الألوان تنقلب لحالها (علي: «بعد ٥ سطور صارت تغيّر اللي حددتهم لأبيض»)
        null == q.whiteKey && (q.whiteKey = Object.keys(cnt).sort(function(a2, b2) { return cnt[b2] - cnt[a2] })[0] || "");
        var mainK = q.whiteKey;
        i("q-lines").innerHTML = q.lines.map(function(ln, idx) {
            var yel = spkKey(ln) !== mainK;
            return '<div class="rc-row" style="display:flex;gap:8px;align-items:center;margin:4px 0"><button type="button" class="link" data-qs="' + idx + '" title="' + (yel ? "متحدث تاني (أصفر) — " + String(ln.spk || "").replace(/"/g, "") + " · اكبس ليصير الضيف" : "الضيف (أبيض) · اكبس ليصير متحدث تاني أصفر") + '" style="min-width:22px;font-size:15px">' + (yel ? "🟡" : "⚪") + '</button><span class="muted" dir="ltr" style="min-width:48px">' + fmt(ln.start) + "</span><input data-qi=\"" + idx + '" type="text" dir="auto" style="flex:1" value="' + String(ln.text || "").replace(/"/g, "&quot;") + '"><button type="button" class="q-del" data-qd="' + idx + '" title="احذف هالسطر" aria-label="احذف هالسطر">✕</button></div>'
        }).join(""), i("q-lines").querySelectorAll("button[data-qd]").forEach(function(bt) {
            // ✕ جنب كل سطر: بيشيله من الترجمة (والعدد بيتحدّث)
            bt.onclick = function() {
                var k = parseInt(bt.getAttribute("data-qd"), 10);
                c.quote && c.quote.lines[k] && (c.quote.lines.splice(k, 1), sbQuoteRender(c.quote), i("q-state") && (i("q-state").textContent = "تم: " + c.quote.lines.length + " سطر ترجمة."))
            }
        }), i("q-lines").querySelectorAll("button[data-qs]").forEach(function(bt) {
            bt.onclick = function() {
                var L = c.quote && c.quote.lines[parseInt(bt.getAttribute("data-qs"), 10)];
                if (!L) return;
                if (spkKey(L) !== mainK) L.spk = q.guestName && mainK === q.guestName ? "" : mainK;
                else {
                    // اسم المتحدث التاني اللي بالسكربت لو موجود، وإلا «المحاور»
                    var other = Object.keys(cnt).filter(function(k) { return k !== mainK })[0];
                    L.spk = other || "المحاور"
                }
                sbQuoteRender(c.quote)
            }
        }), i("q-lines").querySelectorAll("input[data-qi]").forEach(function(inp) {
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
            q.hookNote && f("🪝 السكربت فيه هوك — تخطّيته هو ونصوصه (ما بيدخل بالترجمة ولا بالاسم)، ورح أذكّرك فيه بعد البناء.", "w");
            // سطر ملاحظة متل «كلام المذيعة باللون الأصفر» (بلا توقيت) مش ترجمة
            q.lines = (q.lines || []).filter(function(l) { return !(null == l.start && /باللون\s*(?:ال)?[أا]صفر/.test(l.text || "") && String(l.text || "").length < 70) });
            var nYel = sbQuoteMarkYellow(q);
            c.quote = q, sbQuoteRender(q), i("q-state").textContent = "تم: " + q.lines.length + " سطر ترجمة" + (nYel ? "، منها " + nYel + " بالأصفر من تلوين المحرر." : "."), nYel && f("🟡 علّمت " + nYel + " سطر أصفر متل ما لوّنهم المحرر بالسكربت.", "ok"), f("حلّلت سكربت الاقتباس: العنوان، " + (q.guestName ? "الضيف (" + q.guestName + ")، " : "") + q.lines.length + " سطر ترجمة بتوقيت.", "ok");
            // كتابة توقيت ما بنعرفها: منبيّنها للمستخدم، ومنبعتها لشيت الأخطاء حتى نضيفها للأداة
            if (q.warn && q.warn.length) {
                i("q-state").textContent += " ⚠️ " + q.warn.length + " سطر ما فهمت توقيته";
                f("⚠️ في " + q.warn.length + " سطر شكله توقيت بس ما فهمت كتابته، فما نزل كسبتايتل لحاله: «" + q.warn.slice(0, 3).join("» · «") + "»" + (q.warn.length > 3 ? " …" : "") + " — اكتبه متل 00:12 - 00:15 أو كمّل وهو بيتسجّل للمطوّر.", "w");
                try { telErr("سكربت اقتباس: كتابة توقيت غير معروفة (" + q.warn.length + " سطر)", "الأسطر:\n" + q.warn.join("\n")) } catch (x) {}
            } else if (!q.lines.length && /\d{1,2}\s*[:.،\s]\s*\d{2}/.test(txt)) {
                f("⚠️ ما لقيت ولا سطر ترجمة بتوقيت، مع إنو بالسكربت أرقام شكلها توقيت. تأكد إنو في عنوان «السابتيتل» فوق الترجمة.", "w");
                try { telErr("سكربت اقتباس: صفر أسطر ترجمة", txt.slice(0, 3e3)) } catch (x) {}
            }
            // رابط فيديو باللينك ← بلّش ننزّله بالخلفية فوراً (الفيديو كامل، والمقاطع بتنقص بالتايم لاين)
            c.quoteDl = null, c.quoteBuildWaiting = !1, sbQuoteVideoUrl(q) && !(i("q-vfile").value || "").trim() && (c.quoteDl = sbQuoteDownload(sbQuoteVideoUrl(q), !0, void 0, sbQuoteWin(q)), c.quoteDl.catch(function() { c.quoteDl = null }));
            // اقتباس من كذا فيديو: باقي الروابط بتنزل كمان، كل واحد إله مصدره وضيفه
            c.quoteDlX = {};
            if (q.videos && q.videos.length > 1) {
                f("🎬 الاقتباس من " + q.videos.length + " فيديوهات: " + q.videos.map(function(v) { return v.vid + ") " + (v.source || "بدون مصدر") + (v.guest ? " — " + v.guest.name : "") }).join(" | "), "ok");
                q.videos.slice(1).forEach(function(v) { var pr = sbQuoteDownload(v.url, !0, !0); c.quoteDlX[v.vid] = pr, pr.catch(function() { c.quoteDlX[v.vid] = null }) })
            }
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
            sbRawTableHide("q-text"), i("q-text").value = a, i("q-text").__sbYel = sbQYelFrags(r.body), st.textContent = "تم الجلب ✓", /<table/i.test(r.body) && sbRawTableView(r.body, "q-text")
        } catch (e) {
            var msg = String(e.message || e).slice(0, 200);
            st.textContent = "تعذّر الجلب: " + msg, f("تعذّر جلب سكربت الاقتباس: " + msg, "e")
        }
    });

    // رابط الفيديو من حقل «اللينك» (مش رابط مستند جوجل)
    function sbQuoteVideoUrl(q) {
        var u = String(q && q.link || "").trim().split(/\s+/)[0];
        return /^https?:\/\//i.test(u) && !/docs\.google\.com\/document/i.test(u) ? u : ""
    }
    // ===== كرت تحميل مصغّر (نفس ستايل تاب «تحميل») حوالين عنصر الحالة: أيقونة ومنصّة ورابط والحالة وشريط التقدّم تحتهم =====
    function sbMiniCard(st, url) {
        if (!st || !st.parentNode) return st;
        var card = st.closest ? st.closest(".sbm-card") : null;
        if (!card) {
            card = document.createElement("div"), card.className = "sbm-card";
            card.innerHTML = '<div class="sbm-ic">⬇</div><div class="sbm-main"><div class="sbm-top"><span class="sbm-plat"></span><span class="sbm-url" dir="ltr"></span></div></div>';
            st.parentNode.insertBefore(card, st), card.querySelector(".sbm-main").appendChild(st);
            var ic = card.querySelector(".sbm-ic"), sync = function() {
                var cl = st.className || "", tx = String(st.textContent || "").trim(), k = /(^|\s)ok(\s|$)/.test(cl) ? "is-ok" : /(^|\s)e(\s|$)/.test(cl) ? "is-err" : /(^|\s)w(\s|$)/.test(cl) ? "is-warn" : tx ? "is-run" : "";
                card.className = "sbm-card" + (k ? " " + k : ""), ic.textContent = "is-ok" === k ? "✓" : "is-err" === k ? "!" : "is-warn" === k ? "!" : "⬇"
            };
            try { new MutationObserver(sync).observe(st, { attributes: !0, childList: !0, characterData: !0, subtree: !0 }) } catch (x) {}
            sync()
        }
        if (url) { card.querySelector(".sbm-plat").textContent = sbPlatformName(url), card.querySelector(".sbm-url").textContent = String(url).replace(/^https?:\/\/(www\.)?/, "").slice(0, 70) }
        return st
    }
    function sbQuoteDlEl(url) {
        var el = i("q-dlst");
        if (!el) {
            var row = document.createElement("div");
            row.className = "actions", row.style.cssText = "flex-wrap:wrap";
            el = document.createElement("span"), el.id = "q-dlst", row.appendChild(el);
            var anchor = i("q-state") && i("q-state").closest(".actions");
            anchor ? anchor.parentNode.insertBefore(row, anchor.nextSibling) : document.body.appendChild(row)
        }
        sbMiniCard(el, url);
        var old = el.parentNode.querySelector(".dlfallback");
        old && old.remove();
        var er = el.parentNode.querySelector(".dlerr");
        er && er.remove();
        return el
    }
    // بينزّل فيديو الاقتباس (أو بياخد الملف اللي رفعه المستخدم) وبيستورده للمشروع وبيعبّي «اسم ملف الفيديو»
    // ===== اقتباس: نزّل المقطع المطلوب بس (من بداية السكربت لنهايته + هامش) بدل الفيديو كامل =====
    function sbQuoteWin(q) {
        if (!q || q.hook || q.videos && q.videos.length > 1 || !q.lines || !q.lines.length) return null;
        var a = [], b = [];
        q.timeRange && (null != q.timeRange.from && a.push(q.timeRange.from), null != q.timeRange.to && b.push(q.timeRange.to));
        (q.ranges || []).forEach(function(rg) { rg && (null != rg.from && a.push(rg.from), null != rg.to && b.push(rg.to)) });
        q.lines.forEach(function(l) { null != l.start && a.push(l.start) });
        if (!b.length) q.lines.forEach(function(l) { null != l.end && !l.estEnd && b.push(l.end) });
        if (!a.length || !b.length) return null;
        var from = Math.max(0, Math.floor(Math.min.apply(null, a)) - 10), to = Math.ceil(Math.max.apply(null, b)) + 10;
        // المقطع من أول الفيديو تقريباً أو طويل جداً: ما في فايدة من القص
        return from > 5 && to - from <= 1800 ? { from: from, to: to } : null
    }
    // الفيديو نزل مقصوص: منشيل بداية القص من كل أوقات السكربت وقت البناء بس (ورجّعها بعد)
    function sbQuoteShift(q, B) {
        if (!q || q._sb) return;
        q._sb = { tr: q.timeRange ? { from: q.timeRange.from, to: q.timeRange.to } : null, rg: (q.ranges || []).map(function(r) { return { from: r.from, to: r.to } }), ln: q.lines.map(function(l) { return [l.start, l.end] }) };
        var d = function(v) { return null == v ? v : v - B };
        q.timeRange && (q.timeRange.from = d(q.timeRange.from), q.timeRange.to = d(q.timeRange.to));
        (q.ranges || []).forEach(function(r) { r.from = d(r.from), r.to = d(r.to) });
        q.lines.forEach(function(l) { l.start = d(l.start), l.end = d(l.end) })
    }
    function sbQuoteUnshift(q) {
        var s = q && q._sb;
        if (!s) return;
        q.timeRange && s.tr && (q.timeRange.from = s.tr.from, q.timeRange.to = s.tr.to);
        (q.ranges || []).forEach(function(r, k) { s.rg[k] && (r.from = s.rg[k].from, r.to = s.rg[k].to) });
        q.lines.forEach(function(l, k) { s.ln[k] && (l.start = s.ln[k][0], l.end = s.ln[k][1]) });
        delete q._sb
    }
    // ===== كرت المراحل الحي: شو عم بصير هلقيت بالترتيب (خلص ✓ / شغّال / بالدور) مع نسبة ووقت =====
    var SB_FLOWS = {};
    function sbFlow(id, btn, title, steps) {
        SB_FLOWS[id] && SB_FLOWS[id].kill();
        var act = btn && btn.parentNode, old = i("sbf-" + id);
        old && old.remove();
        if (!act || !act.parentNode) return null;
        var box = document.createElement("div"), T0 = Date.now(), cur = -1, stepT = 0, src = null, over = !1, seen = {}, last = "";
        var clock = function(ms) { var s = Math.max(0, Math.round(ms / 1e3)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2) };
        box.id = "sbf-" + id, box.className = "sbf is-run", box.setAttribute("role", "status");
        box.innerHTML = '<button type="button" class="sbf-hd"><span class="sbf-hi"></span><span class="sbf-ht"><b></b><small></small></span><span class="sbf-tm" dir="ltr">0:00</span></button><div class="sbf-bar"><i></i></div><ol class="sbf-ls"></ol>';
        box.querySelector(".sbf-ht b").textContent = title;
        var ls = box.querySelector(".sbf-ls"), sub = box.querySelector(".sbf-ht small"), bar = box.querySelector(".sbf-bar i"), tm = box.querySelector(".sbf-tm");
        var rows = steps.map(function(s, k) {
            var li = document.createElement("li");
            li.innerHTML = '<span class="sbf-dot"></span><div class="sbf-tx"><div class="sbf-nm"></div><div class="sbf-dt" hidden></div><div class="sbf-pb" hidden><i></i></div></div><span class="sbf-st" dir="ltr"></span>';
            li.querySelector(".sbf-dot").textContent = k + 1, li.querySelector(".sbf-nm").textContent = s.n, ls.appendChild(li);
            return { el: li, dot: li.querySelector(".sbf-dot"), dt: li.querySelector(".sbf-dt"), pb: li.querySelector(".sbf-pb"), st: li.querySelector(".sbf-st") }
        });
        act.parentNode.insertBefore(box, act.nextSibling);
        box.querySelector(".sbf-hd").onclick = function() { over && box.classList.toggle("is-open") };
        var set = function(k, s) { rows[k].el.className = "is-" + s, rows[k].dot.textContent = "ok" === s ? "✓" : "err" === s ? "!" : "skip" === s ? "–" : String(k + 1) };
        // النص الحي تحت المرحلة + النسبة (إذا موجودة بالنص أو بشريط التنزيل)
        var note = function(t, pc) {
            if (cur < 0) return;
            t = String(t || "").trim(), last = t || last;
            var w = rows[cur], g0 = /(\d{1,3})\s*[%٪]/.exec(t);
            null == pc && g0 && (pc = +g0[1]);
            w.dt.textContent = t, w.dt.hidden = !t;
            w.pb.hidden = null == pc, null != pc && (w.pb.firstChild.style.width = Math.max(0, Math.min(100, pc)) + "%");
            bar.style.width = Math.round(100 * (cur + (null != pc ? Math.min(100, pc) / 100 : .35)) / steps.length) + "%"
        };
        var tick = function() {
            if (over) return;
            if (!document.body.contains(box)) return void clearInterval(iv);
            tm.textContent = clock(Date.now() - T0), cur >= 0 && (rows[cur].st.textContent = clock(Date.now() - stepT));
            if (src && src.textContent) {
                var fl = src.parentNode && src.parentNode.querySelector(".dlbar:not([hidden]) .pbar-fill"), inf = src.parentNode && src.parentNode.querySelector(".dlinfo:not([hidden])");
                note(src.textContent + (inf && inf.textContent ? " · " + inf.textContent : ""), fl ? parseFloat(fl.style.width) || 0 : null)
            }
        }, iv = setInterval(tick, 500);
        var api = {
            go: function(key, t, el) {
                if (over) return;
                var k = -1;
                steps.forEach(function(s, q) { s.k === key && (k = q) });
                // المراحل بتمشي لقدّام بس
                if (k < 0 || k < cur) return;
                if (k > cur) {
                    cur >= 0 && (set(cur, "ok"), rows[cur].dt.hidden = rows[cur].pb.hidden = !0);
                    for (var q = cur + 1; q < k; q++) set(q, steps[q].pre ? "ok" : "skip");
                    cur = k, stepT = Date.now(), seen[k] = 1, set(k, "run"), sub.textContent = "المرحلة " + (k + 1) + " من " + steps.length
                }
                src = el || null, note(t || ""), tick()
            },
            note: note,
            // نص حالة من البناء: بيلاقي مرحلته لحاله، وغير هيك بيطلع تحت المرحلة الشغّالة
            feed: function(t) {
                if (over || !(t = String(t || "").trim())) return;
                last = t;
                for (var k = 0; k < steps.length; k++) if (steps[k].re && steps[k].re.test(t) && k >= cur) return api.go(steps[k].k, t, steps[k].src ? steps[k].src() : null);
                src || note(t)
            },
            end: function(state, t) {
                if (over) return;
                over = !0, clearInterval(iv);
                if (cur < 0) return api.kill();
                tm.textContent = clock(Date.now() - T0), rows[cur].pb.hidden = !0, rows[cur].st.textContent = clock(Date.now() - stepT);
                box.classList.remove("is-run"), box.classList.add("is-" + state);
                if ("ok" === state) { set(cur, "ok"), rows[cur].dt.hidden = !0; for (var q = cur + 1; q < steps.length; q++) set(q, "skip"); bar.style.width = "100%" }
                else set(cur, "err"), rows[cur].dt.textContent = t || last, rows[cur].dt.hidden = !(t || last);
                box.querySelector(".sbf-ht b").textContent = "ok" === state ? "خلص البناء" : "وقف البناء";
                sub.textContent = "ok" === state ? t || "" : steps[cur].n, "ok" === state || box.classList.add("is-open")
            },
            kill: function() { over = !0, clearInterval(iv), box.remove(), SB_FLOWS[id] === api && delete SB_FLOWS[id] }
        };
        return SB_FLOWS[id] = api
    }
    // البناء جوّا كرت المراحل: بيراقب سطر الحالة القديم (stId) وبيحوّله لمراحل
    async function sbFlowRun(id, btn, title, steps, stId, run) {
        var st = i(stId), fl = null, mo = null, errT = "";
        try { fl = sbFlow(id, btn, title, steps) } catch (x) { console.log("[flow]", x) }
        // السطر القديم بيختفي طول ما الكرت شغّال، إلا إذا جوّاه زر (متل «تخطّى Gemini»)
        var sync = function() { try { fl.feed(st.textContent), st.style.display = st.children.length ? "" : "none" } catch (x) {} };
        if (fl && st) st.textContent = "", mo = new MutationObserver(sync), mo.observe(st, { childList: !0, characterData: !0, subtree: !0 });
        try { return await run(fl) } catch (x) { errT = String(x && x.message || x); throw x } finally {
            mo && mo.disconnect(), st && (st.style.display = "");
            try { fl && (errT ? fl.end("err", errT.slice(0, 220)) : fl.done ? fl.end(fl.done[0], fl.done[1]) : fl.end(st && /^تم/.test(st.textContent) ? "ok" : "err", st && st.textContent || (window.__sbLog || []).slice(-3).filter(function(x) { return / \[(e|w)\] /.test(x) }).map(function(x) { return x.replace(/^\S+ \[\w\] /, "") }).pop() || "")), st && fl && /^تم/.test(st.textContent) && (st.style.display = "none") } catch (x) {}
        }
    }
    var SB_FLOW_Q = [
        { k: "dl", n: "تنزيل الفيديو", pre: !0, re: /تنزيل الفيديو/, src: function() { return i("q-dlst") } },
        { k: "seq", n: "تجهيز السيكونس", re: /أنسخ سيكونس/ },
        { k: "hear", n: "سماع المقابلة وتحديد البداية والنهاية", re: /أجهّز المقطع|بسمع المقابلة|ما فيه وقت نهاية/ },
        { k: "place", n: "وضع الفيديو على التايم لاين", re: /^أضع |أزيح باقي/ },
        { k: "cut", n: "تقطيع المشاهد وتتبّع الوجه", re: /بتتبّع وجه/ },
        { k: "ttl", n: "تعبئة العنوان والاسم والمصدر", re: /أعدّل الموقرتات|الهايلايت/ },
        { k: "match", n: "مطابقة الترجمة مع كلام الضيف", re: /أسمع كلام|سكتات الضيف|^MMS|الأذن التانية|أطابق كلمات|أربط الترجمة|ترانسكربت/ },
        { k: "subs", n: "تنزيل السبتايتل", re: /أنزّل السبتايتل|أبني تراك كابشن/ }
    ], SB_FLOW_R = [
        { k: "seq", n: "تجهيز السيكونس" },
        { k: "dl", n: "تنزيل الفيديوهات" },
        { k: "place", n: "وضع الفيديوهات على التايم لاين", re: /^أضع / },
        { k: "ttl", n: "تعبئة العناوين والمكان والمصدر" }
    ];
    function sbQuoteDownload(url, silent, extra, win) {
        var st = sbQuoteDlEl(url), plat = sbPlatformName(url), trimBase = 0;
        st.textContent = "🎬 لقيت فيديو " + ("الفيديو" === plat ? "" : plat + " ") + "باللينك — بنزّله…";
        var useFile = async function(fp) {
            var imp = await m("sb_importFile", fp, "01_Video");
            if (imp && imp.ok === !1) throw new Error("ما قدرت أستورد الملف للمشروع: " + (imp.error || ""));
            var nm = r.basename(fp);
            extra || (i("q-vfile").value = nm, c.quoteBase = { file: nm, b: trimBase }), st.textContent = "✓ الفيديو جاهز بالمشروع: " + nm, st.className = "rc-st ok";
            return nm
        };
        return new Promise(function(res, rej) {
            var t = { url: url, from: win ? win.from : null, to: win ? win.to : null, forceCut: !!win, pi: 1, _st: st, onPicked: function(fp) {
                trimBase = 0, useFile(fp).then(function(nm) {
                    f("استخدمت الفيديو اللي رفعته: " + nm, "ok"), res(nm);
                    // كان البناء واقف على هالفيديو ← كمّله لحاله
                    !extra && c.quoteBuildWaiting && (c.quoteBuildWaiting = !1, yt(sbQuoteBuild))
                }, function(e2) { f(String(e2.message || e2), "e") })
            } };
            Se(t, silent).then(function(rv) {
                trimBase = win && rv.trimmed ? win.from : 0;
                return useFile(rv.file)
            }).then(res, function(err) {
                // الفشل: زر «ارفع الفيديو من جهازك» ظاهر جنب الحالة؛ لما يرفع، onPicked بيكمّل
                st.textContent = "⚠ ما قدرت أنزّل الفيديو — ارفعه من جهازك 👇", st.className = "rc-st e";
                rej(err)
            })
        })
    }

    // ===== تتبّع وجه المتحدث بفيديو الاقتباس (فيديو عرضي بفريم طولي) =====
    // منقسم الفيديو للقطات (قطع المونتاج بـ ffmpeg)، ومنلاقي الوجوه كل نص ثانية (Vision على الماك / FaceAnalysis على ويندوز).
    // كل لقطة: الوجه الأكبر (لو ٣ وجوه أو أقل) = المتحدث ← موضع ثابت للقطة كلها. جمهور أو لقطة واسعة بلا وجه واضح = النص.
    function sbRunErr(bin, args, ms) {
        return new Promise(function(res) {
            try { a.execFile(bin, args, { timeout: ms || 12e4, maxBuffer: 64 * 1024 * 1024 }, function(err, so, se) { res({ err: err, out: String(so || ""), log: String(se || "") }) }) } catch (x) { res({ err: x, out: "", log: "" }) }
        })
    }
    async function sbFaceDetect(img) {
        if ("win32" === process.platform) {
            var ps1 = sbFacesPs1();
            if (!ps1) return null;
            var rw = await sbRunErr("powershell", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", ps1, img], 6e4);
            try { var dw = JSON.parse(rw.out.trim().split(/\r?\n/).pop()); return dw && !dw.error ? dw : null } catch (x) { return null }
        }
        var rm = await sbRunErr(SB_FACES_BIN, [img], 6e4);
        try { var dm = JSON.parse(rm.out.trim().split(/\r?\n/)[0]); return dm && !dm.error ? dm : null } catch (x) { return null }
    }
    // كذا صورة بمرة وحدة (الكاشف الجديد بالماك بياخد كل الصور بنفس التشغيلة — أسرع بكتير)
    async function sbFaceDetectMany(files, msg) {
        var out = [];
        if ("darwin" === process.platform && sbFacesCur()) {
            for (var i = 0; i < files.length; i += 40) {
                msg && msg("بلاقي الأشخاص باللقطات… " + Math.min(files.length, i + 40) + "/" + files.length);
                var ch = files.slice(i, i + 40), rr = await sbRunErr(SB_FACES_BIN, ch, 3e5), ls = rr.out.trim().split(/\r?\n/);
                if (ls.length !== ch.length) { out = null; break }
                ls.forEach(function(l) { try { var d = JSON.parse(l); out.push(d && !d.error ? d : null) } catch (x) { out.push(null) } })
            }
            if (out) return out;
            out = []
        }
        for (var k = 0; k < files.length; k++) msg && msg("بلاقي الأشخاص باللقطات… " + (k + 1) + "/" + files.length), out.push(await sbFaceDetect(files[k]));
        return out
    }
    // مين بيتسنتر بكل لقطة: كل شخص (جسم + وجه)، ومنجمّعهم عبر الفريمات حسب مكانهم.
    // وجه للكاميرا بيرجّح إنه الضيف؛ بروفايل أو ظهر (المحاور قدّام الكاميرا) بيرجّح العكس.
    function sbFramePersons(d) {
        var W = +d.w, H = +d.h, out = [];
        if (!W || !H) return out;
        var fs = (d.faces || []).filter(function (f) { return f.h >= H * 0.04; }), used = {};
        (d.people || []).filter(function (p) { return p.h >= H * 0.2 && p.w > 4; }).forEach(function (p) {
            var fi = -1;
            fs.forEach(function (f, k) { var fx = f.x + f.w / 2, fy = f.y + f.h / 2; fi < 0 && !used[k] && fx > p.x && fx < p.x + p.w && fy < p.y + p.h * 0.45 && (fi = k); });
            var f = fi >= 0 ? fs[fi] : null;
            f && (used[fi] = 1);
            out.push({ cx: (f ? f.x + f.w / 2 : p.x + p.w / 2) / W, bx: (p.x + p.w / 2) / W, fb: f ? [f.x, f.y, f.w, f.h] : null, pb: [p.x, p.y, p.w, p.h], face: !!f, yaw: f && f.yaw != null ? +f.yaw : null, m: f && f.m != null ? +f.m : null, h: p.h / H, edge: p.x <= W * 0.01 || p.x + p.w >= W * 0.99 });
        });
        // وجه بلا جسم: بس لو كبير (لقطة قريبة) — وجوه صغيرة بلا أجسام = جمهور، ما منسنتر حدا منهم
        fs.forEach(function (f, k) { used[k] || f.h < H * 0.15 || out.push({ cx: (f.x + f.w / 2) / W, fb: [f.x, f.y, f.w, f.h], pb: null, face: true, yaw: f.yaw != null ? +f.yaw : null, m: f.m != null ? +f.m : null, h: Math.min(1, f.h * 4 / H), edge: false }); });
        return out;
    }
    // fr: [{t, ps:[persons]}] لكل الفريمات باللقطة ← fx للشخص المختار أو null
    // prior: مواضع الضيف اللي اخترناه بثقة بلقطات قبل (نفس الكادر بيرجع بالمقابلة)
    function sbPickShot(fr, prior) {
        var all = [];
        fr.forEach(function (q) { q.ps.length && q.ps.length <= 3 && q.ps.forEach(function (p) { all.push(p); }); });
        var withAny = fr.filter(function (q) { return q.ps.length && q.ps.length <= 3; }).length;
        if (!all.length || withAny < fr.length / 2) return null;
        all.sort(function (a, b) { return a.cx - b.cx; });
        var cl = [];
        all.forEach(function (p) { var c = cl[cl.length - 1]; c && p.cx - c.last <= 0.1 ? (c.m.push(p), c.last = p.cx) : cl.push({ m: [p], last: p.cx }); });
        var best = null, bs = -1e9;
        cl.forEach(function (c) {
            var s = 0, fx = [];
            c.m.forEach(function (p) {
                s += 0.05 + 0.15 * p.h;
                if (p.face) {
                    fx.push(p.cx);
                    var y = p.yaw == null ? 0.4 : Math.abs(p.yaw);
                    // وجه للكاميرا = الضيف؛ وجه جانبي (بروفايل) أو ظهر = المحاور/المصوّر
                    s += y < 0.4 ? 1 : y < 1.2 ? 0.5 : -0.5;
                } else s -= 0.1;
                p.edge && (s -= 0.15);
                // جسم مقصوص من فوق وتحت = واقف قدّام الكاميرا (المحاور من ورا كتفه)
                p.h >= 0.9 && !p.face && (s -= 0.12);
            });
            // اللي تمّه بيتحرّك أكتر هو اللي عم يحكي
            var ms = c.m.filter(function (p) { return p.m != null && (p.yaw == null || Math.abs(p.yaw) < 1.2); }).map(function (p) { return p.m; }).sort(function (a, b) { return a - b; });
            if (ms.length >= 3) {
                var md = ms[ms.length >> 1], act = 0;
                ms.forEach(function (v) { act += Math.abs(v - md); });
                s += ms.length * Math.min(1, act / ms.length / 0.02);
            }
            fx.sort(function (a, b) { return a - b; });
            var bx = c.m.map(function (p) { return p.cx; });
            c.fx = fx.length >= 2 ? fx[fx.length >> 1] : bx[bx.length >> 1];
            (prior || []).some(function (q) { return Math.abs(q - c.fx) < 0.08; }) && (s += 0.1 * c.m.length);
            c.s = s;
            s > bs && (bs = s, best = c);
        });
        var sc2 = cl.map(function (c) { return c.s; }).sort(function (a, b) { return b - a; });
        // مسار الضيف جوّا اللقطة (لو بيتحرّك منمشي معه): الوجه أدق من الجسم، فمنصحّح الجسم بفرق الوجه عنه
        var trk = null;
        if (best) {
            var offs = [];
            best.m.forEach(function (p) { p.face && p.bx != null && offs.push(p.cx - p.bx); });
            offs.sort(function (a, b) { return a - b; });
            var off = offs.length ? offs[offs.length >> 1] : 0, byT = {};
            best.m.forEach(function (p) {
                if (p.t == null) return;
                var v = p.face ? p.cx : p.bx != null ? p.bx + off : p.cx, k = p.t.toFixed(3);
                (byT[k] = byT[k] || []).push(v);
            });
            trk = Object.keys(byT).map(function (k) { var a = byT[k]; return { t: +k, x: a.reduce(function (u, v) { return u + v; }, 0) / a.length }; }).sort(function (a, b) { return a.t - b.t; });
        }
        return best && best.m.length >= withAny * 0.3 ? { fx: best.fx, trk: trk, mem: best.m, n: cl.length, sure: cl.length === 1 || sc2[0] - sc2[1] > Math.max(3, sc2[0] * 0.3), cl: cl.map(function (c) { return [+c.fx.toFixed(3), +c.s.toFixed(1), c.m.length]; }) } : null;
    }
    // تتبّع الضيف فريم بفريم جوّا اللقطة (Vision tracker): منبدأ من أوضح فريم إله (وجه، وإلا راس الجسم) ومنمشي لقدّام ولورا
    var sbTrackCorr = 0;
    async function sbTrackShot(mem, files, FPS, a0, b0) {
        var seed = null, sk = -1;
        mem.forEach(function(p) { p.fb && (!seed || p.fb[3] > seed[3]) && (seed = p.fb, sk = p.k) });
        if (seed) { var cx = seed[0] + seed[2] / 2, cy = seed[1] + seed[3] / 2, ww = seed[2] * 1.4, hh = seed[3] * 1.8; seed = [cx - ww / 2, cy - hh / 2, ww, hh] }
        else mem.forEach(function(p) { !seed && p.pb && (seed = [p.pb[0] + p.pb[2] * 0.28, p.pb[1], p.pb[2] * 0.44, p.pb[3] * 0.3], sk = p.k) });
        if (!seed || sk < 0) return null;
        var k0 = Math.max(0, Math.ceil(a0 * FPS - .5)), k1 = Math.min(files.length - 1, Math.floor(b0 * FPS - .5));
        if (k1 - k0 < 3 || sk < k0 || sk > k1) return null;
        var bx = seed.map(function(v) { return Math.round(v * 10) / 10 }).join(","), xs = {};
        var run = async function(list, ks) {
            var rr = await sbRunErr(SB_FACES_BIN, ["--track", bx].concat(list), 3e5), ls = rr.out.trim().split(/\r?\n/);
            ls.forEach(function(l, i) { try { var d = JSON.parse(l); !d.error && d.c >= 0.3 && (xs[ks[i]] = d.x + d.w / 2) } catch (x) {} })
        };
        var fwd = [], fk = [], bwd = [], bk = [];
        for (var k = sk; k <= k1; k++) fwd.push(files[k]), fk.push(k);
        for (k = sk; k >= k0; k--) bwd.push(files[k]), bk.push(k);
        await run(fwd, fk), bwd.length > 1 && await run(bwd, bk);
        // المتتبّع بيزيح شوي عن نص الوجه: منقيس الفرق بكل فريم انكشف فيه الوجه ومنصحّح المسار كله فيه
        var dfs = [];
        mem.forEach(function(p) { p.fb && null != xs[p.k] && dfs.push(p.fb[0] + p.fb[2] / 2 - xs[p.k]) });
        dfs.sort(function(a, b) { return a - b });
        // لقطة ما انكشف فيها الوجه: منستعمل تصحيح اللقطة اللي قبلها (نفس الشخص ونفس المتتبّع)
        var corr = dfs.length ? dfs[dfs.length >> 1] : sbTrackCorr;
        dfs.length && (sbTrackCorr = corr);
        for (var kc in xs) xs[kc] += corr;
        var W0 = mem[0].W || 1, ser = [], last = null;
        for (k = k0; k <= k1; k++) null != xs[k] && (last = xs[k] / W0), null != last && ser.push({ t: (k + .5) / FPS, x: last });
        if (ser.length < 3) return null;
        // وسيط على ثانية (بيشيل الرجفة) وبعدين تبسيط (Douglas–Peucker) لمفاتيح قليلة
        var med = function(arr) { var c = arr.slice().sort(function(a, b) { return a - b }); return c[c.length >> 1] };
        var sm = ser.map(function(q) { return { t: q.t, x: med(ser.filter(function(z) { return Math.abs(z.t - q.t) <= 0.5 }).map(function(z) { return z.x })) } });
        sm[0].t = a0, sm[sm.length - 1].t = b0 - 0.04;
        var keep = new Array(sm.length);
        keep[0] = keep[sm.length - 1] = !0;
        (function rdp(a, b) {
            var mx = 0, mi = -1;
            for (var i = a + 1; i < b; i++) { var u = (sm[i].t - sm[a].t) / (sm[b].t - sm[a].t || 1), d = Math.abs(sm[i].x - (sm[a].x + u * (sm[b].x - sm[a].x))); d > mx && (mx = d, mi = i) }
            mx > 0.02 && (keep[mi] = !0, rdp(a, mi), rdp(mi, b))
        })(0, sm.length - 1);
        var keys = sm.filter(function(q, i) { return keep[i] }), xs2 = sm.map(function(q) { return q.x }), lo = Math.min.apply(null, xs2), hi = Math.max.apply(null, xs2);
        return { fx: med(xs2), keys: hi - lo > 0.03 && keys.length > 2 ? keys : null }
    }
    async function sbFaceShots(path, from, to, msg) {
        var ff = ffFind();
        if (!ff || !path || !e.existsSync(path)) return null;
        if ("darwin" === process.platform && !sbFacesCur()) {
            try { await sbFacesBuild(msg) } catch (x) { console.log("[faces]", x) }
            if (!e.existsSync(SB_FACES_BIN)) return null
        }
        if ("darwin" !== process.platform && "win32" !== process.platform) return null;
        from = Math.max(0, +from || 0);
        var span = to != null && to > from ? ["-ss", String(from), "-to", String(to)] : ["-ss", String(from)];
        var dir = r.join(n.tmpdir(), "sb_face_" + Date.now());
        e.mkdirSync(dir, { recursive: !0 });
        try {
            var FPS = "win32" === process.platform ? 1 : 3;
            var sc = await sbRunErr(ff, ["-hide_banner"].concat(span, ["-i", path, "-vf", "select='gt(scene,0.3)',showinfo", "-an", "-f", "null", "-"]), 3e5);
            var dm = /Video:.*?\b(\d{2,5})x(\d{2,5})\b(?:\s*\[SAR (\d+):(\d+))?/.exec(sc.log), srcW = dm ? +dm[1] : 0;
            // بكسلات مش مربّعة (SAR): الفيديو بيظهر ببريمير بعرض أكبر من المخزّن — منحسب على العرض الظاهر وإلا السنتر بيزيح
            dm && dm[3] && +dm[4] > 0 && (srcW = Math.round(srcW * +dm[3] / +dm[4]));
            if (!srcW) return null;
            var cuts = [], mm, re = /pts_time:([\d.]+)/g;
            var vs0 = await new Promise(function(ok) {
                var pr = r.join(r.dirname(ff), "win32" === process.platform ? "ffprobe.exe" : "ffprobe");
                a.execFile(e.existsSync(pr) ? pr : "ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=start_time:format=start_time", "-of", "default=nk=1:nw=1", path], { timeout: 2e4 }, function(er, out) { var z = String(out || "").trim().split(/\s+/).map(parseFloat), dz = z[0] - (z[1] || 0); ok(!er && dz > 0 && dz < 1 ? dz : 0) })
            });
            while ((mm = re.exec(sc.log))) cuts.push(+mm[1] - vs0);
            await sbRunErr(ff, ["-v", "error", "-y"].concat(span, ["-i", path, "-vf", "fps=" + FPS + ",scale=640:-2", r.join(dir, "f%04d.jpg")]), 3e5);
            var files = e.readdirSync(dir).filter(function(x) { return /^f\d+\.jpg$/.test(x) }).sort(), fr = [];
            var dets = await sbFaceDetectMany(files.map(function(x) { return r.join(dir, x) }), msg);
            for (var k = 0; k < files.length; k++) fr.push({ t: (k + .5) / FPS, ps: dets[k] ? sbFramePersons(dets[k]).map(function(p0) { p0.t = (k + .5) / FPS, p0.k = k, p0.W = dets[k].w; return p0 }) : [] });
            var dur = to != null && to > from ? to - from : fr.length / FPS, bounds = [0].concat(cuts.filter(function(c0) { return c0 > .3 && c0 < dur - .3 }), [dur]), shots = [], prior = [];
            sbTrackCorr = 0;
            for (var b = 0; b + 1 < bounds.length; b++) {
                var a0 = bounds[b], b0 = bounds[b + 1], pk = sbPickShot(fr.filter(function(q1) { return q1.t > a0 && q1.t < b0 }), prior), fxS = pk ? pk.fx : null;
                pk && pk.sure && pk.n > 1 && prior.push(pk.fx);
                // كل لقطة بتنقص لحالها على التايم لاين (حتى لو نفس الموضع)
                var pth = null;
                if (pk && "darwin" === process.platform && sbFacesCur()) try { pth = await sbTrackShot(pk.mem, files.map(function(x) { return r.join(dir, x) }), FPS, a0, b0) } catch (eT) { console.log("[faces] track", eT) }
                pth && (fxS = pth.fx);
                shots.push({ from: from + a0, to: from + b0, fx: fxS, np: pk ? pk.n : 0, moving: !!(pth && pth.keys), path: pth && pth.keys ? pth.keys.map(function(q2) { return { t: from + q2.t, x: q2.x } }) : null })
            }
            return { srcW: srcW, shots: shots, cuts: cuts.length }
        } finally { try { e.rmSync(dir, { recursive: !0, force: !0 }) } catch (x) {} }
    }
    // تقسيم جملة السبتايتل لقطع مقروءة: ما منقص بعد حرف جر/نفي/عطف، ولا قبل «بهم/لهم/عليه…»، ولا بين موصوف وصفة
    // ===== «تعلّم من تعديلي»: دروس من تعديلات المونتير على كابشنات الاقتباس — بتنحفظ عالجهاز وبتنطبّق دايماً =====
    var SB_LEARN_F = r.join(n.homedir(), ".subtitlebuilder", "learn.json");
    function sbLearnNrm(w) { return String(w || "").replace(/[ً-ْٰـ]/g, "").replace(/[أإآ]/g, "ا").replace(/[^؀-ۿA-Za-z0-9]/g, "") }
    function sbLearnLoad() {
        var L = {};
        try { L = JSON.parse(e.readFileSync(SB_LEARN_F, "utf8")) || {} } catch (x) {}
        ["join", "cut", "noEnd", "endOk", "snaps", "pairs"].forEach(function(k) { L[k] && "object" == typeof L[k] || (L[k] = {}) });
        Array.isArray(L.lead) || (L.lead = []);
        return L
    }
    var sbLearn = sbLearnLoad();
    function sbLearnSave() { try { e.mkdirSync(r.dirname(SB_LEARN_F), { recursive: !0 }), e.writeFileSync(SB_LEARN_F, JSON.stringify(sbLearn), "utf8") } catch (x) {} }
    function sbLearnCount() { return Object.keys(sbLearn.join).length + Object.keys(sbLearn.cut).length + Object.keys(sbLearn.pairs || {}).length + (sbLearn.lead.length >= 4 ? 1 : 0) }
    // تقديم/تأخير ثابت بيعمله المونتير لكل كابشن (الوسيط، بس إذا تكرّر كفاية)
    function sbLearnLead() {
        var a = sbLearn.lead.slice().sort(function(x, y) { return x - y });
        if (a.length < 4) return 0;
        var md = a[a.length >> 1];
        return Math.abs(md) >= .03 && Math.abs(md) <= .6 ? md : 0
    }
    // بيقارن الكابشنات زي ما الإضافة عملتها (snap) مع الموجودة هلقيت بالسيكونس (cur)
    function sbLearnDiff(snap, cur, srcWords) {
        var toks = function(items) {
            var o = [];
            items.forEach(function(it, ii) {
                var ws = String(it.t || "").split(/\s+/).map(sbLearnNrm).filter(Boolean);
                ws.forEach(function(w, k) { o.push({ w: w, end: k === ws.length - 1, first: 0 === k, it: ii }) })
            });
            return o
        };
        var O = toks(snap), C = toks(cur), N = O.length, M = C.length;
        // LCS عالكلمات (لو عدّل نص، الكلمات اللي ما تطابقت ما بنتعلّم منها)
        var dp = [];
        for (var i = 0; i <= N; i++) { dp.push(new Int32Array(M + 1)) }
        for (i = N - 1; i >= 0; i--) for (var j = M - 1; j >= 0; j--) dp[i][j] = O[i].w === C[j].w ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
        var mo = new Int32Array(N).fill(-1);
        for (i = 0, j = 0; i < N && j < M;) O[i].w === C[j].w ? (mo[i] = j, i++, j++) : dp[i + 1][j] >= dp[i][j + 1] ? i++ : j++;
        var res = { join: [], cut: [], lead: [], moved: [], pairs: [], textEdits: M - dp[0][0] + (N - dp[0][0]) };
        for (i = 0; i + 1 < N; i++) {
            if (mo[i] < 0 || mo[i + 1] !== mo[i] + 1) continue;
            var bo = O[i].end, bc = C[mo[i]].end, pr = O[i].w + " " + O[i + 1].w;
            bo && !bc && res.join.push(pr), !bo && bc && res.cut.push(pr)
        }
        // التوقيت: كابشن بيبلّش بنفس الكلمة بالحالتين
        for (i = 0; i < N; i++) {
            if (!O[i].first || mo[i] < 0 || !C[mo[i]].first) continue;
            var d = cur[C[mo[i]].it].s - snap[O[i].it].s;
            Math.abs(d) < 1.5 && res.lead.push(Math.round(d * 1e3) / 1e3);
            // صلّحت بداية كابشن: الكلمة العربية الأولى بتقابل كلمة الكلام اللي بتبلّش هون (منتعلّمها للربط المحلي)
            if (Math.abs(d) >= .12) {
                // أول كلمة «مليانة» بالكلام بعد البداية الجديدة (مش I/the/and…)
                var ns = cur[C[mo[i]].it].s, sw = null, STOPW = /^(i|you|he|she|it|we|they|me|him|her|us|them|my|your|his|its|our|their|a|an|the|and|or|but|so|to|of|in|on|at|for|with|by|from|is|are|was|were|be|been|am|do|does|did|have|has|had|that|this|these|those|there|here|not|no|yes|well|oh|uh|um|very|just|will|would|can|could|el|la|los|las|de|del|y|que|en|un|una|le|les|des|et|der|die|das|und)$/;
                (srcWords || []).some(function(x) { var w0 = String(x[0]).toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\u0400-\u04ff]/g, ""); return x[1] >= ns - .15 && x[1] <= ns + .7 && w0.length > 1 && !STOPW.test(w0) && (sw = x, !0) });
                res.moved.push(O[i].w);
                sw && (sw = String(sw[0]).toLowerCase().replace(/[^a-z0-9\u00c0-\u024f\u0400-\u04ff]/g, "")) && res.pairs.push(O[i].w + "\t" + sw)
            }
        }
        return res
    }
    function sbLearnApply(res) {
        res.join.forEach(function(pr) { sbLearn.join[pr] = (sbLearn.join[pr] || 0) + 1, delete sbLearn.cut[pr]; var w = pr.split(" ")[0]; sbLearn.noEnd[w] = (sbLearn.noEnd[w] || 0) + 1 });
        res.cut.forEach(function(pr) { sbLearn.cut[pr] = (sbLearn.cut[pr] || 0) + 1, delete sbLearn.join[pr]; var w = pr.split(" ")[0]; sbLearn.endOk[w] = (sbLearn.endOk[w] || 0) + 1 });
        // التوقيت بنتعلّمه بس لو المونتير حرّك كابشنات فعلاً (مش كلها صفر)
        var moved = res.lead.filter(function(d) { return Math.abs(d) >= .02 });
        res.pairs.forEach(function(k) { sbLearn.pairs[k] = (sbLearn.pairs[k] || 0) + 1 });
        moved.length >= Math.max(2, res.lead.length / 3) && (sbLearn.lead = sbLearn.lead.concat(res.lead).slice(-60))
    }
    function sbLearnSnap(seqId, items, names, srcWords) {
        if (!seqId) return;
        sbLearn.snaps[seqId] = { t: Date.now(), names: names || [], items: items, src: srcWords || (sbLearn.snaps[seqId] || {}).src || null };
        var ks = Object.keys(sbLearn.snaps).sort(function(a, b) { return sbLearn.snaps[b].t - sbLearn.snaps[a].t });
        ks.slice(30).forEach(function(k) { delete sbLearn.snaps[k] });
        sbLearnSave()
    }
    async function sbLearnFromEdits() {
        var bt = i("q-learn"), st = i("q-learn-st");
        try {
            bt && (bt.disabled = !0);
            var sq = await m("sb_activeSeq");
            if (!sq || !sq.ok || !sq.id) throw new Error("افتح السيكونس اللي عدّلت فيه أول");
            var snap = sbLearn.snaps[sq.id];
            if (!snap) throw new Error("هالسيكونس ما انبنى فيه اقتباس من الإضافة بعد هالتحديث، فما عندي نسخة أصلية أقارن فيها. ابنِ اقتباس، عدّل، وبعدين اكبس.");
            var rd = await m("sb_readSubs", snap.names || []);
            if (!rd || !rd.ok) throw new Error(rd && rd.error || "ما قدرت أقرأ الكابشنات");
            if (!rd.items.length) throw new Error("ما لقيت كابشنات بالسيكونس");
            var res = sbLearnDiff(snap.items, rd.items, snap.src);
            sbLearnApply(res);
            sbLearnSnap(sq.id, rd.items, snap.names); // النسخة الجديدة صارت الأصل — الكبسة التانية ما بتعدّ نفس التعديل مرتين
            var ld = sbLearnLead(), parts = [];
            res.join.length && parts.push(res.join.length + " مكان ما لازم ينقص (" + res.join.slice(0, 3).map(function(x) { return "«" + x + "»" }).join("، ") + ")");
            res.cut.length && parts.push(res.cut.length + " مكان قص جديد (" + res.cut.slice(0, 3).map(function(x) { return "«" + x.replace(" ", " | ") + "»" }).join("، ") + ")");
            res.moved.length && parts.push("صلّحت توقيت " + res.moved.length + " كابشن" + (res.pairs.length ? " — حفظت " + res.pairs.length + " ربط كلمة بكلام الضيف (" + res.pairs.slice(0, 3).map(function(x) { return "«" + x.replace("\t", "» = ") }).join("، ") + ")" : snap.src ? "" : " (هالسيكونس انبنى قبل ما أحفظ كلام الضيف، فمن الاقتباس الجاي بتعلّم منها كمان)"));
            ld && parts.push("الكابشن " + (ld < 0 ? "بيتقدّم " : "بيتأخّر ") + Math.abs(ld).toFixed(2) + " ث");
            parts.length ? f("🧠 تعلّمت من تعديلك: " + parts.join(" · ") + ". من الاقتباس الجاي بطبّقهم لحالي.", "ok") : f("🧠 ما لقيت تعديلات جديدة على القص أو التوقيت بهالسيكونس.", "w");
            res.textEdits && f("ملاحظة: في " + res.textEdits + " كلمة متغيّرة بالنص — هاي ما بتعلّمها، لأنه النص لازم يضل من السكربت.", "w")
        } catch (x) {
            f("🧠 " + (x.message || x), "w")
        } finally {
            bt && (bt.disabled = !1), st && (st.textContent = sbLearnCount() ? "محفوظ: " + sbLearnCount() + " درس" : "")
        }
    }
    function sbLearnUI() {
        var qb = i("q-build");
        if (!qb || i("q-learn")) return;
        var bt = document.createElement("button");
        bt.id = "q-learn", bt.type = "button", bt.className = "pill";
        bt.textContent = "🧠 تعلّم من تعديلي";
        bt.title = "عدّل الكابشنات ببريمير متل ما بدك (دمج، قص، تقديم)، وبعدين اكبس هون وهو السيكونس مفتوح: الإضافة بتقارن مع اللي عملته وبتحفظ ذوقك للمرات الجاية";
        bt.onclick = sbLearnFromEdits;
        var st = document.createElement("span");
        st.id = "q-learn-st", st.className = "muted", st.style.cssText = "font-size:11px;cursor:pointer";
        st.title = "كبسة = امسح كل اللي تعلّمته";
        st.textContent = sbLearnCount() ? "محفوظ: " + sbLearnCount() + " درس" : "";
        st.onclick = function() {
            if (!sbLearnCount() || !confirm("أمسح كل اللي تعلّمته الإضافة من تعديلاتك؟")) return;
            sbLearn.join = {}, sbLearn.cut = {}, sbLearn.noEnd = {}, sbLearn.endOk = {}, sbLearn.lead = [], sbLearn.pairs = {}, sbLearnSave(), st.textContent = "", f("انمسح التعلّم.", "ok")
        };
        qb.parentNode.insertBefore(st, qb.nextSibling), qb.parentNode.insertBefore(bt, qb.nextSibling)
    }
    setTimeout(sbLearnUI, 0);

    // ===== «🧠 تعلّم من تعديلي عالموقرتات» (الفيديوغراف): بعد ما الإضافة تنزّل الموقرتات منصوّر وضعهم، والمونتير بيعدّل
    // (توقيت، نوع، مكان/حجم، كسر الأسطر)، ولما يكبس منقارن ومنحفظ — ومن البناء الجاي منطبّق لحالنا =====
    function sbMgL() {
        var M = sbLearn.mg && "object" == typeof sbLearn.mg ? sbLearn.mg : sbLearn.mg = {};
        ["t", "swap", "drop", "keep", "mot", "join", "cut", "snaps"].forEach(function(k) { M[k] && "object" == typeof M[k] || (M[k] = {}) });
        return M
    }
    function sbMgKey(n) { return String(n || "").replace(/\s+/g, " ").trim().toLowerCase() }
    function sbMgWords(L) { return (L || []).join(" ").split(/\s+/).map(sbLearnNrm).filter(Boolean) }
    function sbMgSim(a, b) {
        if (!a.length || !b.length) return 0;
        var A = {}, n = 0; a.forEach(function(w) { A[w] = 1 });
        var B = {}; b.forEach(function(w) { B[w] || (B[w] = 1, A[w] && n++) });
        return n / (Object.keys(A).length + Object.keys(B).length - n)
    }
    function sbMgMed(a) { if (!a || !a.length) return 0; var b = a.slice().sort(function(x, y) { return x - y }); return b[b.length >> 1] }
    function sbMgTpl(name) { var k = sbMgKey(name); return l.filter(function(t) { return sbMgKey(t.name) === k })[0] || null }
    async function sbMgSnapNow() {
        try {
            var rd = await m("sb_readMogrts");
            if (!rd || !rd.ok || !rd.id) return;
            var M = sbMgL();
            M.snaps[rd.id] = { t: Date.now(), items: rd.items };
            Object.keys(M.snaps).sort(function(a, b) { return M.snaps[b].t - M.snaps[a].t }).slice(20).forEach(function(k) { delete M.snaps[k] });
            sbLearnSave()
        } catch (x) {}
    }
    // مطابقة: نفس الكلام تقريباً وقريب بالوقت؛ موقرت بلا نص (متل Info Date فاضي) = نفس الاسم وقريب كتير
    function sbMgDiff(snap, cur) {
        var used = {}, res = { t: [], swap: [], drop: [], keep: [], mot: [], join: [], cut: [], added: 0 };
        snap.forEach(function(a) {
            var wa = sbMgWords(a.lines), best = -1, bs = 0;
            cur.forEach(function(b, j) {
                if (used[j] || Math.abs(b.s - a.s) > 6) return;
                var wb = sbMgWords(b.lines), sc = wa.length || wb.length ? sbMgSim(wa, wb) : sbMgKey(a.n) === sbMgKey(b.n) && Math.abs(b.s - a.s) < 1 ? 1 : 0;
                sc -= Math.abs(b.s - a.s) / 100;
                sc >= .5 && sc > bs && (bs = sc, best = j)
            });
            if (best < 0) return void res.drop.push(a.n);
            used[best] = 1;
            var b = cur[best];
            sbMgKey(a.n) !== sbMgKey(b.n) ? res.swap.push([a.n, b.n]) : res.keep.push(a.n);
            sbMgKey(a.n) === sbMgKey(b.n) && res.t.push({ n: b.n, ds: b.s - a.s, de: b.e - a.e });
            sbMgKey(a.n) === sbMgKey(b.n) && null != a.x && null != b.x && a.sc > 0 && b.sc > 0 && res.mot.push({ n: b.n, dx: b.x - a.x, dy: b.y - a.y, rs: b.sc / a.sc });
            // كسر الأسطر: نفس الكلمات بالحالتين، بس مكان نهاية السطر تغيّر
            var tok = function(L) { var o = []; (L || []).forEach(function(x) { var ws = x.split(/\s+/).map(sbLearnNrm).filter(Boolean); ws.forEach(function(w, k) { o.push({ w: w, end: k === ws.length - 1 }) }) }); return o };
            var O = tok(a.lines), C2 = tok(b.lines);
            if (O.length > 1 && O.length === C2.length && O.every(function(x, k) { return x.w === C2[k].w }))
                for (var k = 0; k + 1 < O.length; k++) {
                    var pr = O[k].w + " " + O[k + 1].w;
                    O[k].end && !C2[k].end && res.join.push(pr), !O[k].end && C2[k].end && res.cut.push(pr)
                }
        });
        var s0 = snap.length ? snap[0].s - 5 : 0, s1 = snap.length ? snap[snap.length - 1].e + 5 : 0;
        cur.forEach(function(b, j) { used[j] || b.s < s0 || b.s > s1 || res.added++ });
        return res
    }
    function sbMgApply(res) {
        var M = sbMgL(), push = function(o, k, v, mx) { (o[k] = o[k] || []).push(v), o[k].length > mx && o[k].splice(0, o[k].length - mx) };
        res.t.forEach(function(x) { Math.abs(x.ds) < 3 && Math.abs(x.de) < 3 && push(M.t, sbMgKey(x.n), [Math.round(1e3 * x.ds) / 1e3, Math.round(1e3 * x.de) / 1e3], 60) });
        res.swap.forEach(function(x) { var f0 = sbMgKey(x[0]); M.swap[f0] = M.swap[f0] || {}, M.swap[f0][x[1]] = (M.swap[f0][x[1]] || 0) + 1 });
        res.drop.forEach(function(n) { M.drop[sbMgKey(n)] = (M.drop[sbMgKey(n)] || 0) + 1 });
        res.keep.forEach(function(n) { M.keep[sbMgKey(n)] = (M.keep[sbMgKey(n)] || 0) + 1 });
        res.mot.forEach(function(x) { push(M.mot, sbMgKey(x.n), [x.dx, x.dy, x.rs], 40) });
        res.join.forEach(function(pr) { M.join[pr] = (M.join[pr] || 0) + 1, delete M.cut[pr] });
        res.cut.forEach(function(pr) { M.cut[pr] = (M.cut[pr] || 0) + 1, delete M.join[pr] });
        sbLearnSave()
    }
    // القرارات اللي تعلّمناها (لكل نوع موقرت)
    function sbMgTiming(name) {
        var a = sbMgL().t[sbMgKey(name)];
        if (!a || a.length < 3) return null;
        var ds = sbMgMed(a.map(function(x) { return x[0] })), de = sbMgMed(a.map(function(x) { return x[1] }));
        return Math.abs(ds) >= .04 || Math.abs(de) >= .04 ? { ds: Math.abs(ds) >= .04 ? ds : 0, de: Math.abs(de) >= .04 ? de : 0 } : null
    }
    function sbMgMotion(name) {
        var a = sbMgL().mot[sbMgKey(name)];
        if (!a || a.length < 2) return null;
        var dx = sbMgMed(a.map(function(x) { return x[0] })), dy = sbMgMed(a.map(function(x) { return x[1] })), rs = sbMgMed(a.map(function(x) { return x[2] }));
        var big = Math.abs(dx) > .002 || Math.abs(dy) > .002 || Math.abs(rs - 1) > .01;
        return big ? { dx: Math.abs(dx) > .002 ? dx : 0, dy: Math.abs(dy) > .002 ? dy : 0, rs: Math.abs(rs - 1) > .01 ? rs : 1 } : null
    }
    function sbMgSwapTo(name) {
        var M = sbMgL(), k = sbMgKey(name), sw = M.swap[k];
        if (!sw) return null;
        var to = Object.keys(sw).sort(function(a, b) { return sw[b] - sw[a] })[0];
        return to && sw[to] >= 2 && sw[to] >= (M.keep[k] || 0) ? sbMgTpl(to) : null
    }
    function sbMgDropped(name) {
        var M = sbMgL(), k = sbMgKey(name), d0 = M.drop[k] || 0, sw = M.swap[k] || {}, tot = d0 + (M.keep[k] || 0);
        Object.keys(sw).forEach(function(x) { tot += sw[x] });
        return d0 >= 3 && d0 / tot >= .6
    }
    // توزيعة الموقرتات: نبدّل النوع اللي المونتير دايماً بيغيّره، ونشيل النوع اللي دايماً بيمسحه (كلامه بيرجع سبتايتل)
    function sbMgFixMarks(marks) {
        var sw = 0, dr = 0;
        var out = marks.filter(function(x) {
            var t = w(x.mg);
            if (!t) return !0;
            if (sbMgDropped(t.name)) return dr++, !1;
            var to = sbMgSwapTo(t.name);
            to && to.id !== t.id && (x.mg = to.id, sw++);
            return !0
        });
        (sw || dr) && f("🧠 من تعديلاتك السابقة: " + (sw ? "بدّلت نوع " + sw + " موقرت" : "") + (sw && dr ? " · " : "") + (dr ? "شلت " + dr + " موقرت من نوع بتمسحه عادة" : "") + ".", "ok");
        return out
    }
    // كسر أسطر الموقرت متل ما المونتير بيكسرها
    function sbMgRebreak(lines, tpl) {
        var M = sbMgL();
        if (!Object.keys(M.join).length && !Object.keys(M.cut).length || !lines || !lines.length) return lines;
        var mx = tpl && tpl.maxChars || 25, maxL = tpl && tpl.texts && tpl.texts.length > 1 ? tpl.texts.length : 3, L = lines.slice();
        for (var q = 0; q + 1 < L.length; q++) {
            var a = L[q].split(/\s+/), b = L[q + 1].split(/\s+/), pr = sbLearnNrm(a[a.length - 1]) + " " + sbLearnNrm(b[0]);
            (M.join[pr] || 0) >= 2 && (L[q] + " " + L[q + 1]).replace(/ـ/g, "").length <= mx + 4 && (L.splice(q, 2, L[q] + " " + L[q + 1]), q--)
        }
        for (q = 0; q < L.length && L.length < maxL; q++) {
            var ws = L[q].split(/\s+/);
            for (var k = 0; k + 1 < ws.length; k++)
                if ((M.cut[sbLearnNrm(ws[k]) + " " + sbLearnNrm(ws[k + 1])] || 0) >= 2) { L.splice(q, 1, ws.slice(0, k + 1).join(" "), ws.slice(k + 1).join(" ")); break }
        }
        return L
    }
    function sbMgCount() {
        var M = sbMgL(), n = 0;
        Object.keys(M.t).forEach(function(k) { sbMgTiming(k) && n++ }), Object.keys(M.mot).forEach(function(k) { sbMgMotion(k) && n++ });
        Object.keys(M.swap).forEach(function(k) { sbMgSwapTo(k) && n++ }), Object.keys(M.drop).forEach(function(k) { sbMgDropped(k) && n++ });
        Object.keys(M.join).forEach(function(k) { M.join[k] >= 2 && n++ }), Object.keys(M.cut).forEach(function(k) { M.cut[k] >= 2 && n++ });
        return n
    }
    async function sbMgLearnFromEdits() {
        var bt = i("mg-learn"), st = i("mg-learn-st");
        try {
            bt && (bt.disabled = !0);
            var rd = await m("sb_readMogrts");
            if (!rd || !rd.ok || !rd.id) throw new Error(rd && rd.error || "افتح السيكونس اللي عدّلت فيه أول");
            var M = sbMgL(), snap = M.snaps[rd.id];
            if (!snap) throw new Error("هالسيكونس ما نزلت فيه موقرتات من الإضافة بعد هالتحديث، فما عندي نسخة أصلية أقارن فيها. نزّل الموقرتات، عدّل، وبعدين اكبس.");
            var res = sbMgDiff(snap.items, rd.items);
            sbMgApply(res), M.snaps[rd.id] = { t: Date.now(), items: rd.items }, sbLearnSave(); // النسخة الجديدة صارت الأصل
            var moved = res.t.filter(function(x) { return Math.abs(x.ds) >= .04 || Math.abs(x.de) >= .04 }).length,
                movd = res.mot.filter(function(x) { return Math.abs(x.dx) > .002 || Math.abs(x.dy) > .002 || Math.abs(x.rs - 1) > .01 }).length, parts = [];
            moved && parts.push("توقيت " + moved + " موقرت");
            res.swap.length && parts.push("غيّرت نوع " + res.swap.length + " (" + res.swap.slice(0, 2).map(function(x) { return x[0] + " ← " + x[1] }).join("، ") + ")");
            res.drop.length && parts.push("مسحت " + res.drop.length);
            movd && parts.push("مكان/حجم " + movd);
            res.join.length + res.cut.length && parts.push("كسر الأسطر بـ" + (res.join.length + res.cut.length) + " مكان");
            parts.length ? f("🧠 تعلّمت من تعديلك عالموقرتات: " + parts.join(" · ") + ". كل درس بيتطبّق لحاله لما يتكرّر (مرتين–تلاتة).", "ok") : f("🧠 ما لقيت تعديلات جديدة عالموقرتات بهالسيكونس من آخر مرة.", "ok");
            res.added && f("ملاحظة: في " + res.added + " موقرت انضاف بإيدك — هاد ما بتعلّمه لسا.", "w")
        } catch (x) {
            f("🧠 " + (x.message || x), "w")
        } finally {
            bt && (bt.disabled = !1), st && (st.textContent = sbMgCount() ? "محفوظ: " + sbMgCount() + " درس" : "")
        }
    }
    function sbMgLearnUI() {
        var pb = i("place");
        if (!pb || i("mg-learn")) return;
        var bt = document.createElement("button");
        bt.id = "mg-learn", bt.type = "button", bt.className = "pill";
        bt.textContent = "🧠 تعلّم من تعديلي عالموقرتات";
        bt.title = "بعد ما تنزّل الموقرتات وتعدّلهم ببريمير (توقيت، نوع، مكان وحجم، كسر الأسطر) اكبس هون وهو السيكونس مفتوح: الإضافة بتقارن مع اللي نزّلته وبتطبّق ذوقك بالبناء الجاي";
        bt.onclick = sbMgLearnFromEdits;
        var st = document.createElement("span");
        st.id = "mg-learn-st", st.className = "muted", st.style.cssText = "font-size:11px;cursor:pointer";
        st.title = "كبسة = امسح كل اللي تعلّمته عن الموقرتات";
        st.textContent = sbMgCount() ? "محفوظ: " + sbMgCount() + " درس" : "";
        st.onclick = function() {
            if (!sbMgCount() || !confirm("أمسح كل اللي تعلّمته الإضافة من تعديلاتك عالموقرتات؟")) return;
            var sn = sbMgL().snaps; sbLearn.mg = { snaps: sn }, sbMgL(), sbLearnSave(), st.textContent = "", f("انمسح تعلّم الموقرتات.", "ok")
        };
        pb.parentNode.insertBefore(st, pb.nextSibling), pb.parentNode.insertBefore(bt, pb.nextSibling)
    }
    setTimeout(sbMgLearnUI, 0);

    // ===== تاب «⬇️ تحميل»: نزّل أي رابط (يوتيوب، درايف، فيسبوك/إكس/تيك توك، صور…) لمجلد بتختاره =====
    // «🔍 شو بالمنشور؟»: قائمة باللي جوّا الرابط (كم فيديو/صورة، مدة كل واحد) — كل عنصر بزر تنزيل لحاله
    function sbFmtDur(d) { d = Math.round(+d || 0); return d ? Math.floor(d / 60) + ":" + ("0" + d % 60).slice(-2) : "" }
    async function sbTgScan(url) {
        var mm = /(?:t|telegram)\.me\/(?:s\/)?(c\/)?([\w]+)\/(\d+)/i.exec(url);
        if (!mm) throw new Error("رابط تيليغرام مش مفهوم");
        var chan = mm[2], id = +mm[3], base = "https://t.me/" + (mm[1] ? "c/" : "") + chan + "/", out = r.join(n.tmpdir(), "sb_tgscan_" + Date.now() + ".json");
        await new Promise(function(ok, bad) {
            a.execFile(tgBin(), ["chat", "export", "-c", chan, "-T", "id", "-i", Math.max(1, id - 12) + "," + (id + 12), "--all", "--raw", "-o", out], { timeout: 9e4, maxBuffer: 8 * 1024 * 1024 }, function(err, so, se) { err && !e.existsSync(out) ? bad(new Error("tdl: " + String(se || err.message).replace(/\x1b\[[0-9;]*[A-Za-z]/g, "").slice(-200))) : ok() })
        });
        var D = JSON.parse(e.readFileSync(out, "utf8"));
        try { e.unlinkSync(out) } catch (x) {}
        var ms = D.messages || [], me = ms.filter(function(x) { return +x.id === id })[0];
        if (!me) throw new Error("ما لقيت المنشور — يمكن انحذف أو القناة خاصة ومش مشترك فيها");
        var gid = me.raw && me.raw.GroupedID, grp = gid && "0" !== String(gid) ? ms.filter(function(x) { return x.raw && String(x.raw.GroupedID) === String(gid) }) : [me];
        grp.sort(function(x, y) { return x.id - y.id });
        var items = [];
        grp.forEach(function(x) {
            var md = x.raw && x.raw.Media || {}, doc = md.Document && "object" == typeof md.Document ? md.Document : null, mime = doc && doc.MimeType || "", dur = 0;
            doc && (doc.Attributes || []).forEach(function(at) { at && at.Duration && (dur = at.Duration) });
            var kind = md.Photo ? "photo" : doc ? /^video\//.test(mime) || dur ? "video" : /^audio\//.test(mime) ? "audio" : "file" : "";
            kind && items.push({ kind: kind, dur: dur, title: x.file || "", url: base + x.id, size: doc && doc.Size || 0 })
        });
        return { items: items, note: items.length ? "" : "لا يحتوي هذا المنشور على فيديو أو صورة قابلة للتحميل — يعرضه تيليغرام داخل تطبيقه فقط (غالبًا بث مباشر أو نوع جديد). افتحه في التطبيق واحفظ الفيديو يدويًا." }
    }
    // ===== مواقع أخبار عادية (DHA، يونيسيف…) اللي yt-dlp ما بيعرفها: منقرا الصفحة ومنطلّع رابط الفيديو منها =====
    // m3u8/mp4 جوا الكود (حتى «//…» بدون https أو «\/» من JSON)، og:video، أو مشغّل يوتيوب/فيميو/… مضمّن
    var sbBr = (function() {
        // ===== متصفح مخفي (Chrome/Edge اللي على الجهاز، بروفايل فاضي مؤقت): بيفتح الصفحة، بيشغّل الفيديو، وبيلقط رابط
        // الفيديو (m3u8/mpd/mp4) من طلبات الشبكة — لمواقع الفيديو فيها ما بيبيّن إلا لما المشغّل يشتغل =====
        var cpm = require("child_process"), fs = require("fs"), path = require("path"), os = require("os");
        function sbChromePath() {
            var c = process.platform === "darwin" ? ["/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", path.join(os.homedir(), "Applications/Google Chrome.app/Contents/MacOS/Google Chrome"), "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge", "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser", "/Applications/Chromium.app/Contents/MacOS/Chromium"]
                : process.platform === "win32" ? [process.env["ProgramFiles"], process.env["ProgramFiles(x86)"], process.env.LOCALAPPDATA].filter(Boolean).reduce(function(a, b) { return a.concat([path.join(b, "Google/Chrome/Application/chrome.exe"), path.join(b, "Microsoft/Edge/Application/msedge.exe"), path.join(b, "BraveSoftware/Brave-Browser/Application/brave.exe")]) }, []) : [];
            for (var i = 0; i < c.length; i++) try { if (fs.existsSync(c[i])) return c[i] } catch (x) {}
            return ""
        }

        function sbBrowserSniff(pageUrl, prog, maxMs) {
            prog = prog || function() {};
            maxMs = maxMs || 35e3;
            return new Promise(function(resolve, reject) {
                var exe = sbChromePath();
                if (!exe) return reject(new Error("ما لقيت Chrome أو Edge على الجهاز"));
                var prof = fs.mkdtempSync(path.join(os.tmpdir(), "sb_br_")), proc = null, ws = null, done = !1, id = 0, cbs = {}, found = {}, list = [], title = "", t0 = Date.now(), timers = [];
                var finish = function(err) {
                    if (done) return;
                    done = !0, timers.forEach(clearTimeout);
                    try { ws && ws.close() } catch (x) {}
                    try { proc && proc.kill() } catch (x) {}
                    setTimeout(function() { try { fs.rmSync(prof, { recursive: !0, force: !0 }) } catch (x) {} }, 1500);
                    if (err && !list.length) return reject(err);
                    // الترتيب: m3u8 الرئيسي (master) ← m3u8 ← mpd ← mp4 الأكبر
                    var sc = function(c) { return (/\.m3u8/i.test(c.url) || /mpegurl/i.test(c.mime) ? 400 : /\.mpd/i.test(c.url) || /dash/i.test(c.mime) ? 300 : 100) + (/master|playlist|index/i.test(c.url) ? 50 : 0) + Math.min(49, (c.len || 0) / 2e6) };
                    list.sort(function(a, b) { return sc(b) - sc(a) });
                    resolve({ cands: list.map(function(c) { return c.url }).slice(0, 6), title: title })
                };
                var bad = /doubleclick|googlesyndication|imasdk|googleads|taboola|outbrain|adserver|preroll|\/vast|\/ads?\/|analytics|beacon|\.ts(\?|$)|\.m4s(\?|$)|\.aac(\?|$)|init\.mp4|segment|\/seg-|chunk|frag/i;
                var consider = function(u, mime, len) {
                    if (!u || !/^https?:/i.test(u) || bad.test(u) || found[u.split("#")[0]]) return;
                    var isV = /\.(m3u8|mpd)(\?|$)/i.test(u) || /mpegurl|dash\+xml/i.test(mime || "") || (/^video\//i.test(mime || "") || /\.mp4(\?|$)/i.test(u)) && (!len || len > 3e5);
                    if (!isV) return;
                    found[u.split("#")[0]] = 1, list.push({ url: u, mime: mime || "", len: len || 0 }), prog("لقيت الفيديو بالصفحة…");
                    // لقينا ملف قائمة (m3u8/mpd): منستنى ثانيتين كمان لو في جودة أعلى، وبعدين خلص
                    timers.push(setTimeout(finish, 2500))
                };
                var send = function(method, params, sid) {
                    return new Promise(function(ok) { var k = ++id; cbs[k] = ok; var m = { id: k, method: method, params: params || {} }; sid && (m.sessionId = sid); try { ws.send(JSON.stringify(m)) } catch (x) { ok({}) } })
                };
                var UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
                var setup = function(sid) {
                    send("Network.enable", {}, sid), send("Network.setUserAgentOverride", { userAgent: UA }, sid);
                    send("Target.setAutoAttach", { autoAttach: !0, waitForDebuggerOnStart: !1, flatten: !0 }, sid)
                };
                // يشغّل الفيديو: كل <video> + أزرار التشغيل المعروفة + ضغطة بنص أكبر مشغّل/إطار
                var PLAY = "(function(){var n=0;document.querySelectorAll('video').forEach(function(v){try{v.muted=true;v.play();n++}catch(e){}});" +
                    "document.querySelectorAll('.vjs-big-play-button,.jw-display-icon-container,.jw-icon-display,.ytp-large-play-button,.plyr__control--overlaid,.fp-play,[class*=play-button],[class*=playButton],[class*=PlayButton],button[aria-label*=lay],[data-testid*=play]').forEach(function(b){try{b.click();n++}catch(e){}});" +
                    "var best=null,ba=0;document.querySelectorAll('video,iframe,[class*=player],[id*=player]').forEach(function(e){var r=e.getBoundingClientRect(),a=r.width*r.height;r.width>150&&r.height>90&&a>ba&&(ba=a,best=r)});" +
                    "if(best)window.scrollTo(0,Math.max(0,window.scrollY+best.top-100));var r2=best&&best.getBoundingClientRect();return JSON.stringify({n:n,x:r2?r2.left+r2.width/2:0,y:r2?r2.top+r2.height/2:0,t:(document.querySelector('meta[property=\"og:title\"]')||{}).content||document.title})})()";
                var poke = async function(sid) {
                    var r = await send("Runtime.evaluate", { expression: PLAY, returnByValue: !0 }, sid), v = {};
                    try { v = JSON.parse(r.result && r.result.result && r.result.result.value || "{}") } catch (x) {}
                    v.t && !title && (title = v.t);
                    if (v.x && v.y) for (var ev of ["mousePressed", "mouseReleased"]) await send("Input.dispatchMouseEvent", { type: ev, x: v.x, y: v.y, button: "left", clickCount: 1 }, sid)
                };
                proc = cpm.spawn(exe, ["--headless=new", "--remote-debugging-port=0", "--remote-allow-origins=*", "--user-data-dir=" + prof, "--no-first-run", "--no-default-browser-check", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "--window-size=1280,900", "--disable-extensions", "about:blank"], { windowsHide: !0, stdio: "ignore" });
                proc.on("error", function(x) { finish(x) }), proc.on("exit", function() { done || finish(new Error("المتصفح سكّر لحاله")) });
                timers.push(setTimeout(function() { finish(list.length ? null : new Error("ما لقيت فيديو بالصفحة حتى بعد ما شغّلتها")) }, maxMs));
                prog("بفتح الصفحة بمتصفح مخفي وبشغّل الفيديو…");
                // Chrome بيكتب البورت بملف DevToolsActivePort
                var waitPort = function() {
                    if (done) return;
                    var f = path.join(prof, "DevToolsActivePort");
                    if (!fs.existsSync(f) || fs.readFileSync(f, "utf8").split("\n").length < 2) return void(Date.now() - t0 > 2e4 ? finish(new Error("المتصفح المخفي ما اشتغل")) : timers.push(setTimeout(waitPort, 200)));
                    var ln = fs.readFileSync(f, "utf8").split("\n");
                    ws = new WebSocket("ws://127.0.0.1:" + ln[0].trim() + ln[1].trim());
                    ws.onerror = function() { finish(new Error("ما قدرت أتصل بالمتصفح المخفي")) };
                    ws.onmessage = function(ev) {
                        var m; try { m = JSON.parse(ev.data) } catch (x) { return }
                        if (m.id && cbs[m.id]) return cbs[m.id](m), void delete cbs[m.id];
                        if (m.method === "Network.requestWillBeSent") consider(m.params.request.url, "", 0);
                        else if (m.method === "Network.responseReceived") consider(m.params.response.url, m.params.response.mimeType, +(m.params.response.headers || {})["content-length"] || +(m.params.response.headers || {})["Content-Length"] || 0);
                        else if (m.method === "Target.attachedToTarget") { var s2 = m.params.sessionId; setup(s2), send("Runtime.runIfWaitingForDebugger", {}, s2), /iframe/.test(m.params.targetInfo.type) && timers.push(setTimeout(function() { poke(s2) }, 2500)) }
                    };
                    ws.onopen = async function() {
                        var tg = await send("Target.createTarget", { url: "about:blank" }), tid = tg.result && tg.result.targetId;
                        var at = await send("Target.attachToTarget", { targetId: tid, flatten: !0 }), sid = at.result && at.result.sessionId;
                        setup(sid), await send("Page.enable", {}, sid);
                        await send("Page.navigate", { url: pageUrl }, sid);
                        // نحاول نشغّل الفيديو كذا مرة (المشغّلات بتحمّل متأخر)
                        [3e3, 6e3, 1e4, 15e3, 22e3].forEach(function(d0) { timers.push(setTimeout(function() { done || poke(sid) }, d0)) })
                    }
                };
                waitPort()
            })
        }
        return { sniff: sbBrowserSniff, chrome: sbChromePath }
    })();
    var sbSniffCache = {};
    function sbCleanTitle(tt) {
        return String(tt || "").replace(/&#(\d+);/g, function(x, c0) { return String.fromCharCode(+c0) }).replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/[\\\/:*?"<>|\x00-\x1f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60)
    }
    // أول: قراءة كود الصفحة (سريع)؛ ما لقينا إشي ← المتصفح المخفي. النتيجة بتنحفظ 10 دقايق (القراءة والتنزيل ما بيعيدوا الشغل)
    async function sbSniff(pg, prog) {
        var ck = sbSniffCache[pg];
        if (ck && Date.now() - ck.t < 6e5) return ck.r;
        var st = null, res;
        try { st = await sbSniffStatic(pg) } catch (x) {}
        res = st;
        if (!st || !st.cands.length) {
            try {
                var br = await sbBr.sniff(pg, prog || function() {});
                res = { cands: br.cands, title: sbCleanTitle(br.title) || st && st.title || "video" }
            } catch (x) { if (!st) throw x; console.log("[sniff] browser", x && x.message || x) }
        }
        res.cands.length && (sbSniffCache[pg] = { t: Date.now(), r: res });
        return res
    }
    async function sbSniffStatic(pg) {
        var res = await Ut(String(pg).replace(/^http:/i, "https:"), 0);
        if (res.status >= 400) throw new Error("الصفحة رجّعت " + res.status);
        var base = res.url || pg, h0 = String(res.body || "").replace(/\\u002F/gi, "/").replace(/\\\//g, "/").replace(/&amp;/g, "&"),
            seen = {}, out = [], m;
        var add = function(u) {
            u = String(u || "").trim();
            if (/^\/\//.test(u)) u = "https:" + u;
            else if (/^\//.test(u)) try { u = new URL(u, base).href } catch (x) { return }
            if (!/^https?:\/\//i.test(u) || seen[u] || /doubleclick|googlesyndication|imasdk|taboola|outbrain|adserver|preroll|vast|\/ads?\//i.test(u)) return;
            seen[u] = 1, out.push(u)
        };
        // الفيديو الرئيسي للصفحة أول إشي: embedUrl/contentUrl من بيانات الصفحة (JSON-LD) وبرايتكوف (الجزيرة وغيرها).
        // ولو الرابط فيه رقم فيديو بعد # (متل #flips-6366546971112) منختار هداك بالزبط، مش أول فيديو بالصفحة.
        var fragId = (/#.*?(\d{8,})/.exec(String(pg)) || [])[1] || "", pri = [],
            bcp = /players\.brightcove\.net\/(\d+)\/([A-Za-z0-9_-]+?)_default/.exec(h0),
            bcUrl = function(id) { return bcp ? "https://players.brightcove.net/" + bcp[1] + "/" + bcp[2] + "_default/index.html?videoId=" + id : "" };
        fragId && bcp && pri.push(bcUrl(fragId));
        for (var reL = /"(?:embedUrl|contentUrl)"\s*:\s*"([^"]+)"/gi; m = reL.exec(h0);) pri.push(m[1]);
        var fmBc = /name=["']featuredMedia["'][^>]*content=["']BC-(\d+)/i.exec(h0);
        fmBc && bcp && pri.push(bcUrl(fmBc[1]));
        fragId && pri.sort(function(x, y) { return (y.indexOf(fragId) >= 0) - (x.indexOf(fragId) >= 0) });
        pri.forEach(add);
        [/["'(\s=]((?:https?:)?\/\/[^"'\s<>()]+?\.m3u8(?:\?[^"'\s<>()]*)?)/gi, /["'(\s=]((?:https?:)?\/\/[^"'\s<>()]+?\.mp4(?:\?[^"'\s<>()]*)?)/gi,
            /<meta[^>]+(?:property|name)=["'](?:og:video(?::secure_url|:url)?|twitter:player:stream)["'][^>]*content=["']([^"']+)/gi,
            /<meta[^>]+content=["']([^"']+)["'][^>]*(?:property|name)=["'](?:og:video(?::secure_url|:url)?|twitter:player:stream)["']/gi
        ].forEach(function(re) { for (; m = re.exec(h0);) add(m[1]) });
        for (var re4 = /<iframe[^>]+src=["']([^"']+)/gi; m = re4.exec(h0);) /youtube(-nocookie)?\.com\/embed|player\.vimeo|dailymotion\.com\/embed|facebook\.com\/plugins\/video|platform\.twitter|jwplayer|jwplatform|brightcove|vk\.com\/video_ext|rumble\.com\/embed|streamable\.com/i.test(m[1]) && add(m[1]);
        var tt = (/<meta[^>]+property=["']og:title["'][^>]*content=["']([^"']+)/i.exec(h0) || /<title[^>]*>([^<]+)/i.exec(h0) || [])[1] || "video";
        tt = sbCleanTitle(tt) || "video";
        return { cands: out.slice(0, 6), title: tt }
    }
    async function sbYtScan(url) {
        var v = await Lt(!1), S = It(url), last = null;
        for (var k = 0; k < S.length; k++) {
            try {
                var raw = await jt(v, S[k][1].concat(["-J", "--flat-playlist", "--no-warnings", Ot(url)])), d = JSON.parse(String(raw).trim().split(/\n/).pop());
                if (!d) throw new Error("ما رجع إشي");
                var en = d.entries && d.entries.length ? d.entries : null;
                if (!en) return { items: [{ kind: d.vcodec === "none" && /^(jpe?g|png|webp)$/i.test(d.ext || "") ? "photo" : "video", dur: d.duration || 0, title: d.title || "", url: url, pi: 1 }], note: "" };
                return { items: en.map(function(x, q) { return { kind: x.ie_key === "Image" || /^(jpe?g|png|webp)$/i.test(x.ext || "") ? "photo" : "video", dur: x.duration || 0, title: x.title || "", url: url, pi: q + 1 } }), note: "" }
            } catch (x) {
                // الموقع مش معروف لـ yt-dlp: الكوكيز ما بتفيد — منقرا الصفحة نفسها
                if (/Unsupported URL/i.test(x.message)) {
                    var sn = await sbSniff(url).catch(function() { return null });
                    if (sn && sn.cands.length) return { items: [{ kind: "video", dur: 0, title: sn.title, url: url, pi: 1 }], note: "" };
                    throw new Error(sbBr.chrome() ? "هذا الموقع غير مدعوم، وقد فتحت الصفحة في متصفح مخفي وشغّلتها، لكن لم أجد فيها فيديو قابلًا للتحميل (ربما محمي أو يتطلب تسجيل الدخول)" : "هذا الموقع غير مدعوم، ولم أجد رابط فيديو داخل الصفحة. ثبّت Google Chrome لأتمكن من فتح الصفحة والتقاط الفيديو منها")
                }
                last = last || x
            }
        }
        throw last || new Error("ما قدرت أقرا الرابط")
    }
    async function sbDlScan(url) {
        if (sbIsTg(url) && tgReady()) {
            try {
                var its = await sbtgScan(url);
                its.length || (sbTgNoMedia[url] = 1);
                return { items: its, note: its.length ? "" : "لا يحتوي هذا المنشور على فيديو أو صورة قابلة للتحميل (ربما بث مباشر أو نص فقط)." }
            } catch (x) { if (/ما لقيت المنشور|مش لقناة/.test(x.message)) throw x }
            try { return await sbTgScan(url) } catch (x) { if (/ما لقيت المنشور/.test(x.message)) throw x }
        }
        if (/\.(jpe?g|png|webp|gif|mp4|mov|m4v|webm)(\?|$)/i.test(url)) return { items: [{ kind: /\.(mp4|mov|m4v|webm)/i.test(url) ? "video" : "photo", dur: 0, title: r.basename(url.split("?")[0]), url: url, pi: 1 }], note: "" };
        return await sbYtScan(url)
    }
    // أيقونة التحميل: سهم بخط ناعم فوق صينية مدوّرة (بتاخد لون النص — بتصير بيضا لما التاب مختار)
    var SB_DL_ICON = '<svg class="sb-dl-ic" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M4.5 15.5v2a3 3 0 0 0 3 3h9a3 3 0 0 0 3-3v-2"/></svg>';
    var SB_FOLDER_ICON = '<svg class="sb-dl-ic" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7.5a2 2 0 0 1 2-2h4l2 2.5h8a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>';
    !function() {
        var st0 = document.createElement("style");
        st0.textContent = "#modes button.sb-dl-tab{display:inline-flex;align-items:center;justify-content:center;gap:6px}#modes button.sb-dl-tab .sb-dl-ic{flex:none;transition:transform .2s}#modes button.sb-dl-tab:hover .sb-dl-ic{transform:translateY(1px)}#modes button.sb-dl-tab.on .sb-dl-ic{animation:sbDlBob 1.6s ease-in-out 1}@keyframes sbDlBob{0%,100%{transform:none}40%{transform:translateY(2px)}}#view-dl .sb-ic-btn{display:inline-flex;align-items:center;gap:6px}#view-dl .sb-ic-btn .sb-dl-ic{flex:none}#view-dl h2 .sb-dl-ic{vertical-align:-2px;margin-inline-end:6px;color:var(--accent,#3b6cff)}";
        document.head.appendChild(st0)
    }();
    // «من / إلى» بتاب التحميل ← {from,to} بالثواني أو {err}. «1:00» و«2» = من دقيقة لدقيقتين (الرقم لحاله بعد وقت بنقطتين = دقايق)
    function sbDlSpan(a0, b0, dur) {
        var norm = function(x) { return String(x || "").replace(/[٠-٩]/g, function(ch) { return ch.charCodeAt(0) - 1632 }).replace(/：/g, ":").trim() };
        a0 = norm(a0), b0 = norm(b0);
        // المدى كله بخانة وحدة: «1:00 - 2:00»
        var rg = /^([\d:.]+)\s*(?:[-–—~]|إلى|الى|لـ?|to)\s*([\d:.]+)$/i, mm = rg.exec(a0) || !a0 && rg.exec(b0);
        mm && (!b0 || !a0) && (a0 = mm[1], b0 = mm[2]);
        if (!a0 && !b0) return { err: "اكتب وقت البداية والنهاية، مثلًا 1:00 و 2:00", empty: !0 };
        var ok = /^\d+([:.]\d{1,2}){0,2}$/, from = a0 ? ok.test(a0) ? oe(a0) : null : 0, to = b0 ? ok.test(b0) ? oe(b0) : null : null;
        if (null == from || b0 && null == to) return { err: "وقت غير مفهوم، اكتبه هكذا: 1:00" };
        if (null != to && to <= from && /^\d+$/.test(b0) && /[:.]/.test(a0)) to *= 60;
        if (null != to && to <= from) return { err: "وقت النهاية قبل البداية" };
        if (dur > 0 && from >= dur) return { err: "البداية بعد نهاية الفيديو (مدته " + ie(Math.round(dur)) + ")" };
        dur > 0 && null != to && to > dur && (to = null);
        if (0 === from && null == to) return { err: "هذا الفيديو كامل، استعمل زر «تحميل كامل»" };
        return { from: from, to: to }
    }
    function sbDlTab() {
        var f = function(m0, c0) { sbF(m0, c0, "dl") };
        var modes = i("modes");
        if (!modes || i("view-dl")) return;
        var btn = document.createElement("button");
        btn.type = "button", btn.setAttribute("data-mode", "dl"), btn.innerHTML = SB_DL_ICON + '<span>تحميل</span>', btn.classList.add("sb-dl-tab");
        modes.appendChild(btn);
        var view = document.createElement("div");
        view.id = "view-dl", view.hidden = !0;
        // الشكل بهوية الإضافة (الستايل .sbd-* بـ style.css): شريط أزرق فوق، وتلات خطوات مرقّمة متل باقي التابات
        view.innerHTML = '<div class="sbd-hero"><div class="sbd-hero-ic">' + SB_DL_ICON.replace('width="15" height="15"', 'width="22" height="22"') + '</div>' +
            '<div class="sbd-hero-tx"><h2>تحميل الفيديوهات والصور</h2><p>الصق رابطًا أو أكثر، وسأعرض لك ما يحتويه كل رابط مع زر تحميل بجانب كل عنصر.</p></div></div>' +
            '<section class="step sbd-step"><div class="num">١</div><div class="body"><h2>الروابط <span id="dl-count" class="sbd-badge" hidden></span></h2>' +
            '<textarea id="dl-urls" dir="ltr" rows="5" placeholder="https://…"></textarea>' +
            '<div class="sbd-urlbar"><p class="sbd-hint">رابط في كل سطر، أو الصق النص كاملًا وسأستخرج الروابط منه.</p><button id="dl-clear" type="button" class="sbe-btn sbe-line" hidden>مسح الروابط</button></div>' +
            '<div class="sbd-sites"><span>يوتيوب</span><span>جوجل درايف</span><span>فيسبوك</span><span>إكس</span><span>تيك توك</span><span>إنستغرام</span><span>تيليغرام</span><span>روابط مباشرة للصور والفيديو</span></div></div></section>' +
            '<section class="step sbd-step"><div class="num">٢</div><div class="body"><h2>الخيارات</h2>' +
            '<div class="sbd-opt"><div class="sbd-opt-tx"><b>أعلى جودة متوفرة</b><span>حتى 4K، والتحميل أبطأ والملفات أكبر</span></div><label class="sbd-sw" title="أعلى جودة متوفرة"><input type="checkbox" id="dl-hq"><i></i></label></div>' +
            '<div class="sbd-opt"><div class="sbd-opt-tx"><b>تيليغرام</b><span id="dl-tgst"></span></div><button id="dl-tg" type="button" class="sbe-btn sbe-line"></button></div>' +
            '<div class="sbd-opt"><div class="sbd-opt-tx"><b>مكان الحفظ</b><span>أسألك أين تحفظ الملفات بعد انتهاء التحميل. آخر مكان: <bdi id="dl-dir" dir="ltr"></bdi></span></div><button id="dl-open" type="button" class="sbe-btn sbe-line">فتح المجلد</button></div>' +
            '</div></section>' +
            '<section class="step sbd-step"><div class="num">٣</div><div class="body"><h2>التحميل</h2>' +
            '<button id="dl-go" type="button" class="pill primary sb-ic-btn sbd-go">' + SB_DL_ICON + '<span>تحميل كل الروابط</span></button>' +
            '<div id="dl-sum" class="sbd-sum" hidden></div>' +
            '<div id="dl-list" class="sbd-list"></div></div></section>';
        var ref = i("view-vg");
        ref && ref.parentNode ? ref.parentNode.insertBefore(view, ref) : document.body.appendChild(view);
        var dirOf = function() {
            var d = sbStoryDir(p("sb.dl.dir", ""));
            return d && e.existsSync(d) ? d : r.join(n.homedir(), "Downloads")
        };
        var showDir = function() { i("dl-dir").textContent = dirOf() };
        showDir();
        // ===== تيلجرام: زر ربط/حالة بالتاب نفسه =====
        var tgUi = function() {
            var ok = tgReady(), b = i("dl-tg"), s0 = i("dl-tgst");
            b.textContent = ok ? "إعادة الربط" : "ربط الحساب";
            s0.textContent = ok ? "✓ مرتبط بحسابك، وتُحمَّل فيديوهات المنشورات كلها حتى الكبيرة" : "غير مرتبط: الفيديوهات الكبيرة ومنشورات القنوات تحتاج ربطًا بحسابك (مرة واحدة)";
            s0.className = ok ? "is-ok" : "is-warn"
        };
        tgUi();
        i("dl-hq").checked = "1" === p("sb.dl.hq", "0");
        i("dl-hq").onchange = function() { h("sb.dl.hq", i("dl-hq").checked ? "1" : "0") };
        // ===== دقة الفيديو + تحويل VP9/AV1 لـ H.264 (بريمير بيعلّق عليهم) =====
        var vInfo = function(fp) {
            return new Promise(function(ok) {
                var ff = ffFind();
                if (!ff) return ok(null);
                a.execFile(ff, ["-hide_banner", "-i", fp], { windowsHide: !0, maxBuffer: 4e6 }, function(er, so, se) {
                    var m0 = /Stream[^\n]*Video: (\w+)[^\n]*?, (\d{2,5})x(\d{2,5})/.exec(String(se || ""));
                    ok(m0 ? { codec: m0[1], w: +m0[2], h: +m0[3] } : null)
                })
            })
        };
        var resTag = function(v) { if (!v) return ""; var q = Math.min(v.w, v.h); return " · " + (q >= 2100 ? "4K" : q >= 1400 ? "1440p" : q + "p") };
        i("dl-tg").onclick = async function() {
            await tgLogin("dl");
            var t0 = Date.now(), iv = setInterval(function() { tgUi(); (tgReady() || Date.now() - t0 > 6e5) && clearInterval(iv) }, 2e3)
        };
        // ===== التنزيل لمجلد مؤقت، وبعد ما يخلص كل شي: «وين بدك تحفظ؟» =====
        var STAGE = r.join(n.homedir(), ".subtitlebuilder", "dl-staging"), pend = [], active = 0;
        var moveFile = function(src, dir) {
            var to = r.join(dir, r.basename(src));
            for (var q = 2; e.existsSync(to); q++) to = r.join(dir, r.basename(src).replace(/(\.[^.]+)?$/, " " + q + "$1"));
            try { e.renameSync(src, to) } catch (x) { e.copyFileSync(src, to), e.unlinkSync(src) }
            return to
        };
        // ===== «أين تريد الحفظ؟»: نافذة اختيار مجلد. إذا سكّرها بدون اختيار ما منحفظ لحالنا بآخر مجلد —
        // الملفات بتضل بالمجلد المؤقت وبيطلع فوق القائمة مربع «اختيار مكان الحفظ» لحد ما يختار =====
        var pickDir = function(title) {
            return new Promise(function(done) {
                var start = dirOf(), fs0 = window.cep && window.cep.fs, rr = null, failed = !fs0 || "darwin" === process.platform; // ماك: نافذة النظام (فيها «مجلد جديد» وجانب الأماكن)، نافذة CEP ما بتخلّيك تضيف مكان
                try { fs0 && "darwin" !== process.platform && (rr = (fs0.showOpenDialogEx || fs0.showOpenDialog)(!1, !0, title, start)) } catch (x) { failed = !0 }
                if (rr && rr.data && rr.data[0]) return done(sbStoryDir(rr.data[0]));
                if (!failed || "darwin" !== process.platform) return done("");
                // نافذة CEP ما اشتغلت: نافذة الماك نفسها (العنوان والمسار وسطاء، مش جوّا نص السكربت)
                a.execFile("osascript", ["-e", "on run argv", "-e", "try", "-e", "return POSIX path of (choose folder with prompt (item 1 of argv) default location (POSIX file (item 2 of argv)))", "-e", "on error", "-e", "return \"\"", "-e", "end try", "-e", "end run", title, start], { timeout: 6e5 }, function(er, so) { done(String(so || "").trim().replace(/\/$/, "")) })
            })
        };
        var saveBox = function() {
            var bx = i("dl-save");
            if (!pend.length) return void(bx && (bx.hidden = !0));
            if (!bx) {
                bx = document.createElement("div"), bx.id = "dl-save", bx.className = "sbd-save";
                bx.innerHTML = '<div class="sbd-save-tx"><b></b><span>لم تختر مكانًا للحفظ بعد، والملفات محفوظة مؤقتًا حتى تختار.</span></div><div class="sbd-save-act"><button type="button" class="pill primary sbd-save-pick">اختيار مكان الحفظ</button><button type="button" class="pill sbd-save-last">الحفظ في آخر مجلد</button></div>';
                bx.querySelector(".sbd-save-pick").onclick = function() { askSave() };
                bx.querySelector(".sbd-save-last").onclick = function() { moveAll(pend.splice(0), dirOf()) };
                var ls0 = i("dl-list");
                ls0.parentNode.insertBefore(bx, ls0)
            }
            bx.hidden = !1;
            bx.querySelector("b").textContent = "اكتمل تحميل " + cnt(pend.length, "file") + " — أين تريد حفظها؟";
            var bl = bx.querySelector(".sbd-save-last");
            bl.title = dirOf(), bl.textContent = "الحفظ في: " + r.basename(dirOf());
            pend.forEach(function(it) { it.st.textContent = "✓ اكتمل التحميل — بانتظار اختيار مكان الحفظ", it.st.className = "rc-st ok" })
        };
        var picking = !1;
        var askSave = async function() {
            if (active || !pend.length || picking) { var bx0 = i("dl-save"); return void(pend.length && !picking && bx0 && !bx0.hidden && saveBox()) }
            picking = !0;
            var n0 = pend.length, dir = await pickDir("اكتمل تحميل " + cnt(n0, "file") + " — أين تريد حفظها؟");
            picking = !1;
            if (!dir || !e.existsSync(dir)) return saveBox(), void f("لم تختر مكانًا للحفظ — الملفات محفوظة مؤقتًا. اضغط «اختيار مكان الحفظ» فوق القائمة.", "w");
            moveAll(pend.splice(0), dir)
        };
        var moveAll = function(items, dir) {
            if (!items.length) return saveBox();
            try { e.mkdirSync(dir, { recursive: !0 }) } catch (x) {}
            var moved = 0;
            items.forEach(function(it) {
                try {
                    var fin = 0 === it.file.indexOf(STAGE) ? moveFile(it.file, dir) : (function() {
                        // ملف بنفس الاسم موجود بالمكان: منزيد رقم بدل ما نكتب فوقه
                        var dst = r.join(dir, r.basename(it.file)), d0 = dst;
                        if (r.resolve(dst) === r.resolve(it.file)) return dst;
                        for (var uq = 2; e.existsSync(dst); uq++) dst = d0.replace(/(\.[^.\/\\]+)?$/, " " + uq + "$1");
                        return e.copyFileSync(it.file, dst), dst
                    })();
                    // بقايا المجلد المؤقت (مثلاً الـ webm الأصلي بعد التحويل لـ H.264)
                    if (0 === it.file.indexOf(STAGE + r.sep)) try { e.rmSync(r.dirname(it.file), { recursive: !0, force: !0 }) } catch (x) {}
                    moved++, it.st.textContent = "✓ حُفظ: " + r.basename(fin) + (it.tag || ""), it.st.className = "rc-st ok", it.st.title = fin;
                    try { it.onSaved && it.onSaved(fin) } catch (x) {}
                } catch (x) { it.st.textContent = "⚠ اكتمل التحميل لكن تعذّر نقل الملف: " + String(x.message || x).slice(0, 120), it.st.className = "rc-st w" }
            });
            // المجلدات المؤقتة اللي فضيت
            try { e.readdirSync(STAGE).forEach(function(d0) { var pd = r.join(STAGE, d0); try { e.statSync(pd).isDirectory() && !e.readdirSync(pd).length && e.rmdirSync(pd) } catch (x) {} }) } catch (x) {}
            h("sb.dl.dir", dir), showDir(), saveBox();
            f("📁 حُفظ " + cnt(moved, "file") + " في " + dir, "ok")
        };
        // 3 تنزيلات بنفس الوقت (بدل واحد ورا التاني)
        var pool = async function(jobs, n0) {
            var k0 = 0, run = async function() { for (; k0 < jobs.length;) { var j = jobs[k0++]; await j() } };
            var ws = [];
            for (var q = 0; q < Math.min(n0, jobs.length); q++) ws.push(run());
            await Promise.all(ws)
        };
        i("dl-open").onclick = function() { try { a.execFile("darwin" === process.platform ? "open" : "explorer", [dirOf()], function() {}) } catch (x) {} };
        // يفتح Finder/Explorer على الملف نفسه (محدّد). المسار بيروح كوسيط مباشر للبرنامج، مش عبر shell.
        // الملف انحذف أو انتقل: منفتح المجلد اللي كان فيه (أو مجلد الحفظ)
        // الملف موجود؟ (اسم عربي ممكن ينكتب بصيغة يونيكود تانية NFC/NFD): منرجّع المسار الموجود فعلاً
        var realPath = function(fp) {
            if (!fp) return "";
            var c = [fp, fp.normalize("NFC"), fp.normalize("NFD")];
            for (var k = 0; k < c.length; k++) try { if (e.existsSync(c[k])) return c[k] } catch (x) {}
            // بالاسم جوّا مجلده (مقارنة بعد توحيد الصيغة)
            try {
                var d0 = r.dirname(fp), b0 = r.basename(fp).normalize("NFC"), hit = e.readdirSync(d0).filter(function(x) { return x.normalize("NFC") === b0 })[0];
                if (hit) return r.join(d0, hit)
            } catch (x) {}
            return ""
        };
        // يفتح Finder/Explorer ومحدّد الملف نفسه. المسار بيروح وسيط مباشر للبرنامج، مش عبر shell.
        // الماك: نفس طريقة «Show in Finder» بالنظام (NSWorkspace) — بتجيب Finder لقدّام والملف محدّد، وما بتحتاج إذن
        // للتحكم بـ Finder. لو ما زبطت: open -R. الملف انحذف أو انتقل: منفتح المجلد اللي كان فيه
        var REVEAL_JXA = 'function run(argv){ObjC.import("AppKit");var u=$.NSURL.fileURLWithPath(argv[0]);$.NSWorkspace.sharedWorkspace.activateFileViewerSelectingURLs($([u]));return "ok"}';
        var reveal = function(fp0) {
            var fp = realPath(fp0), has = !!fp, cb = function() {};
            var dir = fp0 && e.existsSync(r.dirname(fp0)) ? r.dirname(fp0) : dirOf();
            try {
                if ("darwin" === process.platform) has ? a.execFile("osascript", ["-l", "JavaScript", "-e", REVEAL_JXA, fp], { timeout: 15e3 }, function(er, so) { (er || !/ok/.test(String(so || ""))) && a.execFile("open", ["-R", fp], cb) }) : a.execFile("open", [dir], cb);
                else "win32" === process.platform ? a.execFile("explorer.exe", has ? ["/select,", fp] : [dir], cb) : a.execFile("xdg-open", [has ? r.dirname(fp) : dir], cb)
            } catch (x) { f("تعذّر فتح المجلد: " + String(x.message || x).slice(0, 120), "w") }
            has || f("لم أجد الملف في مكانه (ربما نُقل أو حُذف)، ففتحت المجلد.", "w")
        };
        var dlUrls = function() {
            var seen = {}, urls = [];
            (String(i("dl-urls").value || "").match(/https?:\/\/[^\s"'<>«»]+/g) || []).forEach(function(u) { u = u.replace(/[),.،؛]+$/, ""), seen[u] || (seen[u] = 1, urls.push(u)) });
            return urls
        };
        // عنصر واحد: تنزيل لمجلد الحفظ، والحالة جنبه
        var dlOne = async function(it, st, batch, onSaved) {
            // كل تنزيل بمجلد مؤقت لحاله (تنزيلين بنفس الوقت ما بيتلخبطوا)
            var dir = r.join(STAGE, Date.now() + "-" + Math.random().toString(36).slice(2, 7));
            try { e.mkdirSync(dir, { recursive: !0 }) } catch (x) {}
            st.textContent = "جارٍ التحميل…", st.className = "rc-st", active++;
            var ok = !1;
            try {
                var dlCut = !!it.cut,
                    res = await Se({ url: it.url, from: dlCut ? it.cut.from : null, to: dlCut ? it.cut.to : null, forceCut: dlCut, pi: it.pi || 1, tgi: it.tgi, _st: st, outDir: dir, lane: !0, hq: i("dl-hq").checked, onPicked: function(fp) { try { var to = r.join(dir, r.basename(fp)); fp !== to && e.copyFileSync(fp, to) } catch (x) {} } }, !0);
                if (res && res.file) {
                    var inStage = r.join(dir, r.basename(res.file)), fp0 = e.existsSync(inStage) ? inStage : res.file, vi = await vInfo(fp0);
                    // التحويل لـ H.264 (VP9/AV1) بيصير جوا محرك التنزيل وبيطلع «….h264.mp4» — منرجّع الاسم نظيف
                    if (/\.h264\.mp4$/i.test(fp0) && 0 === fp0.indexOf(STAGE)) { var cl = fp0.replace(/\.h264\.mp4$/i, ".mp4"); try { e.existsSync(cl) || (e.renameSync(fp0, cl), fp0 = cl) } catch (x) {} }
                    pend.push({ file: fp0, st: st, tag: resTag(vi), onSaved: onSaved }), st.textContent = "✓ اكتمل التحميل: " + r.basename(fp0) + resTag(vi), st.className = "rc-st ok", ok = !0
                }
            } catch (x) {}
            active--, batch || setTimeout(askSave, 300);
            return ok
        };

        // ===== القائمة: بطاقة لكل رابط، وجوّاها سطر لكل فيديو/صورة بزر تحميل لحاله وحالته وشريط تقدّمه =====
        // البطاقات بتنحفظ حسب الرابط: تعديل النص ما بيمسح سطر شغّال (التنزيل بيكمّل وتقدّمه بيضل ظاهر)
        var list = i("dl-list"), cards = {};
        var IC = function(d) { return '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + "</svg>" };
        var KIND = {
            video: ["فيديو", IC('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 9 5 3-5 3z" fill="currentColor"/>')],
            photo: ["صورة", IC('<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-8 8"/>')],
            audio: ["صوت", IC('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>')],
            file: ["ملف", IC('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>')],
            any: ["عنصر", IC('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>')]
        };
        var platOf = function(u) {
            var p0 = sbPlatformName(u);
            if ("الفيديو" !== p0) return p0;
            if (/drive\.google|docs\.google/i.test(u)) return "جوجل درايف";
            try { return new URL(u).hostname.replace(/^www\./i, "") } catch (x) { return "رابط" }
        };
        // العدد بالفصحى: «فيديو واحد، فيديوهان، 3 فيديوهات، 11 فيديو»
        var CNT = { video: ["فيديو واحد", "فيديوهان", "فيديوهات", "فيديو"], photo: ["صورة واحدة", "صورتان", "صور", "صورة"], audio: ["ملف صوتي واحد", "ملفان صوتيان", "ملفات صوتية", "ملفًا صوتيًا"], file: ["ملف واحد", "ملفان", "ملفات", "ملفًا"], link: ["رابط واحد", "رابطان", "روابط", "رابطًا"] };
        var cnt = function(nn, k) { var w = CNT[k]; return 1 === nn ? w[0] : 2 === nn ? w[1] : nn + " " + (nn <= 10 ? w[2] : w[3]) };
        var emptyUi = function() {
            var em = list.querySelector(".sbd-empty"), has = !!list.querySelector(".sbd-post");
            if (has) return void(em && em.remove());
            em || (em = document.createElement("div"), em.className = "sbd-empty", em.textContent = "ستظهر هنا الروابط بعد لصقها، وما في كل رابط من فيديوهات وصور مع زر تحميل لكل عنصر.", list.appendChild(em))
        };
        var setRow = function(row, s) {
            ["run", "wait", "ok", "err"].forEach(function(k) { row.el.classList.toggle("is-" + k, k === s) });
            var b = row.b;
            b.disabled = "run" === s || "wait" === s;
            b.className = "sbe-btn sbd-dl" + ("ok" === s ? " sbe-line" : "err" === s ? " sbe-warn" : "wait" === s ? " sbe-wait" : "");
            b.innerHTML = "run" === s ? "جارٍ التحميل" : "wait" === s ? "في الانتظار" : "ok" === s ? "تحميل مجددًا" : "err" === s ? "إعادة المحاولة" : SB_DL_ICON + "<span>" + (row.yt ? "تحميل كامل" : "تحميل") + "</span>";
            if (!row.yt) return;
            row.cutB.disabled = row.cutGo.disabled = b.disabled, row.cutB.hidden = b.disabled, row.cutBox.hidden = !row.cutOn;
            // بعد ما يخلص مقطع: زر «تحميل كامل» بيضل متل ما هو (مش «تحميل مجددًا»)
            "ok" === s && row.it.cut && (b.className = "sbe-btn sbd-dl", b.innerHTML = SB_DL_ICON + "<span>تحميل كامل</span>")
        };
        var isYt = function(u) { return /(^|[\/.])(youtube\.com|youtu\.be|youtube-nocookie\.com)\//i.test(u || "") };
        // فيديو يوتيوب: «اختيار وقت» (مقطع من – إلى) جنب «تحميل كامل»
        var ytUi = function(row) {
            var yt = isYt(row.it.url) && (!row.it.kind || "video" === row.it.kind);
            if (!yt || row.yt) return;
            row.yt = !0, row.cutOn = !1;
            row.cutB = document.createElement("button"), row.cutB.type = "button", row.cutB.className = "sbe-btn sbe-line sbd-cutb", row.cutB.textContent = "✂ اختيار وقت";
            row.b.parentNode.insertBefore(row.cutB, row.b);
            var bx = row.cutBox = document.createElement("div");
            bx.className = "sbd-cut", bx.hidden = !0;
            bx.innerHTML = '<label>من <input type="text" dir="ltr" placeholder="1:00" class="sbd-cf"></label><label>إلى <input type="text" dir="ltr" placeholder="2:00" class="sbd-ct"></label><button type="button" class="sbe-btn sbd-cutgo">' + SB_DL_ICON + '<span>تحميل المقطع</span></button><div class="sbd-cutst"></div>';
            row.main.appendChild(bx), row.cutGo = bx.querySelector(".sbd-cutgo");
            var fi = bx.querySelector(".sbd-cf"), ti = bx.querySelector(".sbd-ct"), cs = bx.querySelector(".sbd-cutst");
            row.span = function(show) {
                var s0 = sbDlSpan(fi.value, ti.value, row.it.dur);
                cs.className = "sbd-cutst" + (s0.err && (show || !s0.empty) ? " is-err" : "");
                cs.textContent = s0.err ? s0.empty && !show ? "" : "⚠ " + s0.err : "المقطع: من " + ie(s0.from) + " إلى " + (null == s0.to ? "نهاية الفيديو" : ie(s0.to) + " (" + ie(s0.to - s0.from) + ")");
                return s0
            };
            fi.oninput = ti.oninput = function() { row.span() };
            var go = function() { if (row.running) return; var s0 = row.span(!0); s0.err || (row.it.cut = s0, runRow(row)) };
            row.cutGo.onclick = go, fi.onkeydown = ti.onkeydown = function(ev) { "Enter" === ev.key && go() };
            row.cutB.onclick = function() { row.cutOn = !row.cutOn, bx.hidden = !row.cutOn, row.cutB.classList.toggle("is-on", row.cutOn), row.cutOn && fi.focus() }
        };
        var rowLabel = function(row, q) {
            var it = row.it, k = KIND[it.kind] || KIND.any, nm = row.el.querySelector(".sbd-name"), tt = row.el.querySelector(".sbd-ttl");
            row.el.querySelector(".sbd-ic").innerHTML = k[1];
            nm.textContent = "";
            var b0 = document.createElement("b");
            b0.textContent = it.direct ? "الرابط" : k[0] + " " + (q + 1), nm.appendChild(b0);
            var meta = [it.dur ? sbFmtDur(it.dur) : "", it.size ? sbFmtSize(it.size) : ""].filter(Boolean);
            meta.length && nm.appendChild(document.createTextNode(" · " + meta.join(" · ")));
            tt.textContent = "", tt.hidden = !it.title;
            if (it.title) { var bd = document.createElement("bdi"); bd.textContent = String(it.title).slice(0, 90), tt.appendChild(bd), tt.title = String(it.title) }
        };
        var mkRow = function(c, it) {
            var row = { card: c, it: it, el: document.createElement("div") };
            row.el.className = "sbd-row";
            row.el.innerHTML = '<div class="sbd-ic"></div><div class="sbd-main"><div class="sbd-name"></div><div class="sbd-ttl" hidden></div><div class="rc-st"></div></div><div class="sbd-act"><button type="button" class="sbe-btn sbd-show" hidden></button><button type="button" class="sbe-btn sbd-dl"></button></div>';
            // الحالة وشريط التقدّم وأزرار «حاول مرة تانية/ارفع من جهازك» كلها بتنحط جوّا .sbd-main (sbDlBar/sbDlFallback بيستخدموا أهل الحالة)
            row.main = row.el.querySelector(".sbd-main"), row.st = row.el.querySelector(".rc-st"), row.b = row.el.querySelector(".sbd-dl"), row.show = row.el.querySelector(".sbd-show");
            // «إعادة المحاولة» بتعيد نفس اللي فشل (مقطع أو كامل)، غير هيك الزر = الفيديو كامل
            row.b.onclick = function() { row.el.classList.contains("is-err") || (row.it.cut = null); runRow(row) };
            row.show.innerHTML = SB_FOLDER_ICON + "<span>إظهار في المجلد</span>", row.show.title = "يفتح المجلد ويحدّد الملف";
            row.show.onclick = function() { reveal(row.file) };
            c.rows.push(row), c.rowsEl.appendChild(row.el), rowLabel(row, c.rows.length - 1), ytUi(row), setRow(row, "");
            return row
        };
        var runRow = async function(row, batch) {
            if (row.running) return !1;
            row.running = !0, setRow(row, "run"), row.show.hidden = !0, row.file = "";
            Array.prototype.forEach.call(row.main.querySelectorAll(".dlfallback,.dlerr"), function(x) { x.remove() });
            var ok = !1;
            try { ok = await dlOne(row.it, row.st, batch, function(fp) { row.file = fp, row.show.hidden = !1 }) } catch (x) {}
            row.running = !1, setRow(row, ok ? "ok" : "err");
            // البطاقة انشالت من النص وهو شغّال: هلق منشيلها
            var c0 = row.card;
            c0.gone && !c0.rows.some(function(x) { return x.running }) && (c0.el.remove(), cards[c0.url] === c0 && delete cards[c0.url], emptyUi());
            return ok
        };
        // كذا سطر سوا (زر «تحميل الكل» بالبطاقة، أو «تحميل كل الروابط»): 3 بنفس الوقت والباقي بالدور
        var runAll = async function(rows, onEach) {
            rows = rows.filter(function(x) { return !x.running });
            // «تحميل الكل»: الفيديو اللي مفتوح عنده «اختيار وقت» ومكتوب فيه وقت بينزل المقطع بس. وقت غلط = منوقف عليه بدل ما ينزل كامل
            rows = rows.filter(function(x) {
                x.it.cut = null;
                if (!x.yt || !x.cutOn) return !0;
                var s0 = x.span();
                if (s0.empty) return !0;
                if (s0.err) return onEach && onEach(!1), !1;
                return x.it.cut = s0, !0
            });
            rows.forEach(function(x) { setRow(x, "wait"), x.st.textContent = "في الانتظار…", x.st.className = "rc-st" });
            await pool(rows.map(function(x) { return function() { return runRow(x, !0).then(function(ok) { onEach && onEach(ok) }) } }), 3);
            askSave();
            return rows.length
        };
        var mkCard = function(u) {
            var c = { url: u, rows: [], el: document.createElement("div") };
            c.el.className = "sbd-post";
            c.el.innerHTML = '<div class="sbd-ph"><span class="sbd-plat"></span><span class="sbd-url" dir="ltr"></span><button type="button" class="sbe-btn sbd-all" hidden></button></div><div class="sbd-pst is-busy">جارٍ قراءة الرابط…</div><div class="sbd-rows"></div>';
            c.el.querySelector(".sbd-plat").textContent = platOf(u);
            var ue = c.el.querySelector(".sbd-url");
            ue.textContent = u, ue.title = u;
            c.pst = c.el.querySelector(".sbd-pst"), c.rowsEl = c.el.querySelector(".sbd-rows"), c.all = c.el.querySelector(".sbd-all");
            c.all.onclick = async function() { c.all.disabled = !0, await runAll(c.rows), c.all.disabled = !1 };
            return c
        };
        var showScan = function(c, sc) {
            c.scanned = !0;
            var its = sc.items || [], by = {};
            its.forEach(function(x) { by[x.kind] = (by[x.kind] || 0) + 1 });
            var parts = ["video", "photo", "audio", "file"].filter(function(k) { return by[k] }).map(function(k) { return cnt(by[k], k) });
            c.pst.className = "sbd-pst" + (its.length ? "" : " is-warn");
            c.pst.textContent = its.length ? "يحتوي على " + parts.join(" و") : "⚠ " + (sc.note || "لا يوجد في هذا الرابط فيديو أو صورة قابلة للتحميل.");
            its.forEach(function(it, q) {
                var row = c.rows[q];
                // سطر «الرابط» اللي انعمل من زر «تحميل كل الروابط» قبل ما تخلص القراءة: بيصير هو العنصر الأول
                if (row) { row.running || (row.it = it), row.it === it || (row.it.kind = it.kind, row.it.dur = it.dur, row.it.title = it.title, row.it.size = it.size, row.it.direct = 0), rowLabel(row, q) }
                else mkRow(c, it)
            });
            c.all.hidden = c.rows.length < 2, c.all.innerHTML = SB_DL_ICON + "<span>تحميل الكل (" + c.rows.length + ")</span>"
        };
        var scanFail = function(c, x) {
            c.scanned = !0, c.pst.className = "sbd-pst is-err";
            c.pst.textContent = "⚠ تعذّرت قراءة الرابط: " + String(x && x.message || x).slice(0, 200) + " — يمكنك تجربة التحميل مباشرة.";
            // حتى لو القراءة فشلت: زر تحميل للرابط نفسه (متل «تحميل كل الروابط»)
            c.rows.length || mkRow(c, { url: c.url, pi: 1, kind: "", direct: 1 })
        };
        // روابط الوكالات اللي بدها تسجيل دخول بحساب مشترك (رويترز كونكت، AFP، AP…): ما في تحميل تلقائي منها
        var loginSite = function(u) { return sbAgencyName(u) || (/(^|[\/.])shutterstock\.com/i.test(u) ? "شترستوك" : "") };
        var agencyCard = function(c) {
            c.scanned = !0, c.agency = !0, c.pst.className = "sbd-pst is-warn";
            c.pst.textContent = "⛔ " + loginSite(c.url) + " يتطلب تسجيل الدخول بحساب مشترك، فلا يمكن التحميل منه تلقائيًا. حمّل الفيديو يدويًا من الموقع."
        };
        var syncCards = function(urls) {
            var keep = {};
            urls.forEach(function(u) { keep[u] = 1; var c = cards[u] || (cards[u] = mkCard(u)); c.gone = !1, c.el.classList.remove("is-gone"), list.appendChild(c.el) });
            Object.keys(cards).forEach(function(u) {
                if (keep[u]) return;
                var c = cards[u];
                c.gone = !0;
                // فيها تنزيل شغّال: بتضل (باهتة) لحد ما يخلص، وإذا رجع الرابط بترجع هي نفسها
                c.rows.some(function(x) { return x.running }) ? (c.el.classList.add("is-gone"), list.appendChild(c.el)) : (c.el.remove(), delete cards[u])
            });
            var bd = i("dl-count");
            bd.hidden = !urls.length, bd.textContent = urls.length ? cnt(urls.length, "link") : "";
            i("dl-clear").hidden = !urls.length && !list.querySelector(".sbd-post");
            emptyUi()
        };
        // أول ما تلصق/تكتب روابط: بنقرا كل منشور لحاله وبنعرض شو فيه (اللي انقرا قبل ما بينعاد)
        var scCache = {}, scBusy = !1, scAgain = !1;
        var doScan = async function() {
            var urls = dlUrls();
            syncCards(urls);
            urls.forEach(function(u) { var c = cards[u]; c && !c.scanned && loginSite(u) && agencyCard(c) });
            if (scBusy) return void(scAgain = !0);
            scBusy = !0;
            for (var k = 0; k < urls.length; k++) {
                var c = cards[urls[k]];
                if (!c || c.scanned) continue;
                try { showScan(c, scCache[c.url] || (scCache[c.url] = await sbDlScan(c.url))) } catch (x) { scanFail(c, x) }
                if (scAgain) break
            }
            scBusy = !1;
            scAgain && (scAgain = !1, doScan())
        };
        var scT = null;
        i("dl-urls").addEventListener("input", function() { clearTimeout(scT), scT = setTimeout(doScan, 600) });
        // «مسح الروابط»: بيفضّي المربع والقائمة. التحميلات الشغّالة ما بتنقطع: سطرها بيضل (باهت) لحد ما يخلص
        i("dl-clear").onclick = function() {
            clearTimeout(scT), i("dl-urls").value = "", i("dl-sum").hidden = !0, i("dl-sum").textContent = "";
            syncCards([]);
            var run = Object.keys(cards).length;
            run && f("مُسحت الروابط، وستكمل التحميلات الجارية حتى تنتهي.", "w");
            i("dl-urls").focus()
        };
        emptyUi();
        // «تحميل كل الروابط»: متل قبل — عنصر واحد من كل رابط (الأول)، بدون ما يستنى القراءة. سطره هو نفس سطر البطاقة
        i("dl-go").onclick = async function() {
            var urls = dlUrls();
            if (!urls.length) return void f("لم أجد أي رابط — الصق رابطًا يبدأ بـ https://", "w");
            clearTimeout(scT), syncCards(urls);
            urls.forEach(function(u) { var c = cards[u]; c && !c.scanned && loginSite(u) && agencyCard(c) });
            var skip = urls.filter(function(u) { return cards[u].agency });
            var rows = urls.filter(function(u) { return !cards[u].agency }).map(function(u) { var c = cards[u]; return c.rows[0] || mkRow(c, { url: u, pi: 1, kind: "", direct: 1 }) }).filter(function(x) { return !x.running });
            skip.length && f("⛔ تخطّيت " + cnt(skip.length, "link") + " من مواقع تتطلب تسجيل الدخول (مثل رويترز وشترستوك) — حمّلها يدويًا.", "w");
            if (!rows.length) return void(skip.length || f("كل الروابط قيد التحميل الآن.", "w"));
            var go = i("dl-go"), sum = i("dl-sum"), ok = 0, bad = 0, tot = rows.length;
            var upd = function() { sum.textContent = "اكتمل " + ok + " من " + tot + (bad ? " · تعذّر " + bad : "") };
            go.disabled = !0, sum.hidden = !1, upd();
            doScan();
            await runAll(rows, function(r0) { r0 ? ok++ : bad++, upd() });
            go.disabled = !1;
            var multi = urls.some(function(u) { return cards[u] && cards[u].rows.length > 1 });
            multi && (sum.textContent += " — بعض الروابط فيها أكثر من عنصر: حُمّل الأول منها، واستخدم «تحميل الكل» داخل بطاقتها لتحميل الباقي.");
            bad && f("⬇️ تعذّر تحميل " + bad + " من " + tot + " — بجانب كل عنصر لم يكتمل زر «إعادة المحاولة».", "w")
        };
        var others = Array.prototype.filter.call(modes.querySelectorAll("button"), function(b) { return b !== btn });
        btn.addEventListener("click", function() {
            Array.prototype.forEach.call(document.querySelectorAll('[id^="view-"]'), function(v) { v !== view && /^view-[a-z]+$/.test(v.id) && (v.hidden = !0) });
            Array.prototype.forEach.call(modes.querySelectorAll("button"), function(b) { b.classList.toggle("on", b === btn) });
            view.hidden = !1
        });
        others.forEach(function(b) { b.addEventListener("click", function() { view.hidden = !0, btn.classList.remove("on") }) });
        // تبويبات بتنضاف بعدين (شبكات، قصة قصيرة): كمان بتخبّي التحميل
        new MutationObserver(function() {
            Array.prototype.forEach.call(modes.querySelectorAll("button"), function(b) { b === btn || b.sbDlHook || (b.sbDlHook = 1, b.addEventListener("click", function() { view.hidden = !0, btn.classList.remove("on") })) });
            modes.lastElementChild !== btn && modes.appendChild(btn)
        }).observe(modes, { childList: !0 });
        others.forEach(function(b) { b.sbDlHook = 1 })
    }
    setTimeout(sbDlTab, 0);

    function sbChunkAtoms(atoms, opt) {
        opt = opt || {};
        var MAXC = opt.maxChars || 34, MAXW = opt.maxWords || 7, TGT = opt.target || 24;
        var nrm = function (w) { return String(w || "").replace(/[ً-ْٰـ]/g, "").replace(/[أإآ]/g, "ا").replace(/[^؀-ۿA-Za-z0-9]/g, ""); };
        var NO_END = /^(في|من|الى|على|عن|مع|بين|حتى|لدى|عند|منذ|نحو|خلال|ضد|حول|دون|بعد|قبل|امام|وراء|تحت|فوق|ب|ل|ك|و|ف|ثم|او|ام|بل|لكن|ولكن|لان|لانني|لانه|لانها|ان|انه|انها|انني|اننا|انهم|كان|كانت|كانوا|كنت|كنا|كانتا|يكون|تكون|لذا|لذلك|اذن|لا|ولا|لن|لم|ما|قد|وقد|لقد|كل|بعض|اي|هل|يا|الذي|التي|الذين|اللذين|اللواتي|اللاتي|هذا|هذه|هؤلاء|ذلك|تلك|هناك|حيث|كما|مثل|غير|سوى|اذا|لو|عندما|بينما|حين|لكي|كي|الا|يجب|يمكن|يمكنك|يمكنني|يمكننا|لا يمكن|اريد|نريد|نحن|انا|هو|هي|هم|انت|انتم|كيف|لماذا|متى|اين|ماذا|جدا|لمن|ممن|فيما|بما|مما|عما|اكثر|اقل|نحو|حوالي|قرابة|بنسبة|وبنسبة|بنسبه|بقيمة|بقيمه|بمبلغ|بحوالي|بنحو|بلغ|بلغت|يبلغ|تبلغ)$/;
        var NO_START = /^(به|بها|بهم|بهما|بهن|بي|بنا|بك|بكم|له|لها|لهم|لهما|لي|لنا|لك|لكم|منه|منها|منهم|مني|منا|فيه|فيها|فيهم|عليه|عليها|عليهم|علي|علينا|اليه|اليها|اليهم|اليهما|الي|الينا|عنه|عنها|عنهم|معه|معها|معهم|معي|معنا|عنده|عندها|عندهم|ايضا|جدا|فقط|ابدا|حقا|معا|كثيرا|بالفعل|بالكامل|فعلا|فعليا|ذلك|هناك|هنا|نفسه|نفسها|انفسهم)$/;
        var START_OK = /^(و\S{2,}|لان|لانني|لانه|لكن|ولكن|عندما|حين|بينما|حتى|او|ثم|بل|اذا|لكي|كي)$/;
        var n = atoms.length;
        if (n <= 1) return [atoms];
        var info = atoms.map(function (a) {
            var first = a[0], last = a[a.length - 1];
            return { w: a.length, c: a.map(function (x) { return x.replace(/[،,.؟?!:؛"«»]/g, ""); }).join(" ").length, f: nrm(first), l: nrm(last), p: /[،,.؟?!:؛]["»”]?$/.test(last), tn: /ً[اى]?$|اً$|ىً$/.test(String(first).replace(/[،,.؟?!:؛"«»]+$/, "")), num: /^[\d٠-٩][\d٠-٩.,٫%]*$/.test(String(last).replace(/[،,.؟?!:؛"«»]+$/, "")) };
        });
        var cut = function (k) { // قص بين atoms[k-1] و atoms[k]
            var a = info[k - 1], b = info[k], s = 0;
            a.p && (s -= 8);
            // «وسيكون»، «وأعتقد»، «فسنرى»، «ولكن»: كلمة بتفتح جملة جديدة — ما بتسكّر كابشن، مكانها أول الكابشن الجاي
            var CL_OPEN = /^[وف](س?[يتنا]\S{2,}|لكن|لان|لانه|اذا|عندما|حين|بينما|كان|كانت|قد|لقد|هو|هي|هم)$/;
            !a.p && CL_OPEN.test(a.l) && (s += 45);
            !a.p && CL_OPEN.test(b.f) && (s -= 10);
            // «المثير | للاهتمام»، «الخاضعة | للعقوبات»: «لل…» بعد كلمة معرّفة بتكمّل معناها
            !a.p && /^ال/.test(a.l) && /^لل/.test(b.f) && (s += 24);
            // اللي تعلّمته من تعديلاتك (🧠)
            var lpr = a.l + " " + b.f, lj = sbLearn.join[lpr] || 0, lc = sbLearn.cut[lpr] || 0, lne = sbLearn.noEnd[a.l] || 0, leo = sbLearn.endOk[a.l] || 0;
            lj > lc && (s += 40 + 10 * Math.min(3, lj - lc));
            lc > lj && (s -= 20 + 6 * Math.min(3, lc - lj));
            lne > leo && (s += Math.min(30, 10 * (lne - leo)));
            leo > lne && (s -= Math.min(12, 4 * (leo - lne)));
            NO_END.test(a.l) && (s += 30);
            NO_START.test(b.f) && (s += 25);
            !a.p && START_OK.test(b.f) && (s -= 6);
            // القطعة الجديدة بتبلّش بحرف جر («في السودان»، «إلى الميليشيا») = مكان طبيعي للقص
            !a.p && /^(في|من|الى|على|عن|مع|بين|خلال|ضد|حول|نحو|لدى|عند)$/.test(b.f) && !NO_END.test(a.l) && (s -= 6);
            // «الفتيات | الصغيرات» / «إدخال | المساعدات»: كلمة معرّفة بعد اسم = صفة أو إضافة
            var relB = /^(التي|الذي|الذين|اللواتي|اللاتي|اللذين|اللتين)$/.test(b.f);
            !a.p && /^ال/.test(b.f) && !START_OK.test(b.f) && !relB && (s += /^ال/.test(a.l) ? 22 : /ة$|^(اصحاب|زياده|زيادة|سكان|كبرى|كبري|معظم|اغلب|جميع|عدد|نسبه|نسبة|رئيس|وزير|وزارة|دول|مكاتب|صناديق|ارباح|ضرائب|قيمة|حجم|اسعار|ملايين|مليارات|الاف|آلاف|مئات|عشرات|بقية|باقي|نصف|ثلث|ربع|منطقة|مدينة|قطاع)$/.test(a.l) ? 26 : /(ها|هم|هما|هن|نا|كم)$/.test(a.l) ? 22 : 10);
            // «زيادة | ضريبية»: اسم نكرة وبعده صفته النكرة
            !a.p && /ة$/.test(a.l) && !/^ال/.test(b.f) && /(ية|يه|ة)$/.test(b.f) && !START_OK.test(b.f) && (s += 34);
            // «الأقل | دخلاً»، «أكثر | قليلاً»: التمييز/الحال المنوّن بيلحق اللي قبله
            !a.p && b.tn && (s += 24);
            // «8 | مليارات»: الرقم ما بينفصل عن المعدود
            !a.p && a.num && !/^(و|ب|ل|ف|ك|ال)/.test(b.f) && !/^(في|من|على|الى|عن|مع|منذ|حتى)$/.test(b.f) && (s += 30);
            // «مليارات | دولار»
            !a.p && /^(مليون|مليار|مليارات|ملايين|الف|الاف|الفا)$/.test(a.l) && /^(دولار|يورو|جنيه|ريال|درهم|دينار|ليرة|شيكل|روبل|يوان|ين)/.test(b.f) && (s += 30);
            return s;
        };
        var dp = [0], from = [0];
        for (var i = 1; i <= n; i++) {
            dp[i] = Infinity;
            for (var j = i - 1; j >= 0; j--) {
                var w = 0, c = -1;
                for (var k = j; k < i; k++) w += info[k].w, c += info[k].c + 1;
                // حرف أو حرفين زيادة عن الحد مسموح بكلفة (أحسن من قصّة بتكسر المعنى زي «المثير | للاهتمام»)
                if ((c > MAXC + 2 || w > MAXW) && i - j > 1) break;
                var cost = Math.abs(c - TGT) * 0.25 + (w === 1 ? 14 : w === 2 ? 4 : 0) + (c < 10 ? 6 : 0) + (c > MAXC ? (c - MAXC) * 9 : 0) + (j > 0 ? cut(j) : 0) + 2;
                dp[j] + cost < dp[i] && (dp[i] = dp[j] + cost, from[i] = j);
            }
        }
        var out = [], e = n;
        while (e > 0) { out.unshift(atoms.slice(from[e], e)); e = from[e]; }
        return out;
    }

    // سطور ترجمة برّا المقاطع المكتوبة تحت اللينك (مثلاً المقطع 0:20-0:41 والترجمة لحد 1:00):
    // كانت بتنحذف. هلقيت: سطر لاصق بمقطع (فرق ثانية ونص أو أقل) بيمدّه، وغيره بيصير مقطع جديد مكانه بالترتيب.
    function sbQuoteCoverLines(ranges, lines) {
        var R = ranges.map(function(x) { return { from: x.from, to: x.to } }), add = [];
        (lines || []).forEach(function(l) {
            if (l.start == null || l.end == null) return;
            var inside = R.some(function(x) { return x.from != null && l.start >= x.from - .05 && (x.to == null || l.end <= x.to + .05) });
            if (inside) return;
            var near = R.filter(function(x) { return x.from != null && x.to != null && l.start <= x.to + 1.5 && l.end >= x.from - 1.5 })[0];
            near ? (near.from = Math.min(near.from, l.start), near.to = Math.max(near.to, l.end)) : R.push({ from: l.start, to: l.end }), add.push(l.start)
        });
        if (!add.length) return ranges;
        R.sort(function(a, b) { return a.from - b.from });
        var out = [];
        R.forEach(function(x) { var pv = out[out.length - 1]; pv && pv.to != null && x.from <= pv.to + .05 ? pv.to = Math.max(pv.to, x.to) : out.push(x) });
        f("🎞 في " + add.length + " سطر ترجمة برّا الوقت المكتوب تحت اللينك، فزدت الفيديو ليغطّيهم: " + out.map(function(x) { return sbQuoteMmss(x.from) + "–" + sbQuoteMmss(x.to) }).join(" ، "), "w");
        return out
    }
    // السكربت فيه وقت بداية بس (بدون نهاية): النهاية كانت تخمين من عدد الكلمات (2.6 كلمة/ث) — ضيف بيحكي على مهله
    // بياخد ضعفها، فالفيديو بينقص والترجمة بتنحشر. هون منسمع الصوت من البداية لقدّام، ومنلاقي وين بيقول آخر كلام السكربت.
    function sbArNorm(w) { return String(w || "").toLowerCase().replace(/[\u064B-\u0652\u0670\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/[^\p{L}\p{N}]/gu, "").replace(/^(وال|بال|فال|كال|لل|ال)(?=..)/, "") }
    // مربع الفيديو ممكن يكون فيه اسم الملف بس (متل ما بيبيّن ببريمير): منلاقي المسار الكامل — مجلد اليوم أول، بعدين من بريمير
    async function sbQuoteSrc(nm) {
        nm = String(nm || "").trim();
        if (!nm) return "";
        if (r.isAbsolute(nm) && e.existsSync(nm)) return nm;
        var bn = r.basename(nm), hit = "";
        try {
            var dd = dayDir();
            dd && (function walk(d, dep) {
                if (hit || dep > 3) return;
                var xs = []; try { xs = e.readdirSync(d, { withFileTypes: !0 }) } catch (x) {}
                for (var k = 0; k < xs.length && !hit; k++) { var q2 = r.join(d, xs[k].name); xs[k].isFile() && xs[k].name === bn ? hit = q2 : xs[k].isDirectory() && "." !== xs[k].name.charAt(0) && walk(q2, dep + 1) }
            })(dd, 0)
        } catch (x) {}
        if (hit) return hit;
        try { var pr = await m("sb_itemPathByName", bn); if (pr && pr.ok && pr.path && e.existsSync(pr.path)) return pr.path } catch (x) {}
        return ""
    }
    async function sbQuoteFindEnd(src, from, estTo, lines, bst) {
        var eng = K();
        src = await sbQuoteSrc(src);
        if (!eng || !src) return null;
        // المحرر ما حط وقت نهاية: منسمع الفيديو كله من وقت البداية (مش بس كم دقيقة) ومنمشي مع السكربت لآخر كلمة
        var full = await sbMediaDur(src), est = Math.max(10, estTo - from), win = full && full > from ? Math.min(1800, full - from + 1) : Math.max(240, 4 * est), wav = r.join(n.tmpdir(), "sb_qend_" + Date.now() + ".wav"), js = wav.replace(/\.wav$/, ".json");
        try {
            await Z(ffFind() || "ffmpeg", ["-v", "error", "-y", "-i", src, "-ss", String(from), "-t", String(win), "-ac", "1", "-ar", "16000", "-f", "wav", wav]);
            var mlx = "mlx" === (i("o-engine") ? i("o-engine").value : "") && "darwin" === process.platform;
            await nt(eng, wav, null, js, "large-v3", function(pc) { bst && (bst.textContent = "السكربت ما فيه وقت نهاية — بسمع وين بيخلص الضيف كلامه… " + pc) }, mlx, null, 6e5, "auto");
            var W = SubAlign.flatten(JSON.parse(e.readFileSync(js, "utf8"))).map(function(w) { return { n: sbArNorm(w.t), s: w.s, e: w.e } }).filter(function(w) { return w.n });
            var T = lines.map(function(l) { return l.text || "" }).join(" ").split(/\s+/).map(sbArNorm).filter(Boolean);
            if (T.length < 4 || !W.length) return null;
            var sim = function(x, y) { return x === y || x.length >= 3 && y.length >= 3 && (x.indexOf(y) === 0 || y.indexOf(x) === 0 || x.slice(0, 3) === y.slice(0, 3) && Math.abs(x.length - y.length) <= 2) };
            // مطابقة بالترتيب: كل كلمة مسموعة بتدوّر على أقرب كلمة من السكربت لقدّام (لحد 5 كلمات)
            var j = 0, hit = 0, lastE = null, lastK = -1;
            for (var k = 0; k < W.length && j < T.length; k++) for (var d = 0; d < 5 && j + d < T.length; d++) if (sim(W[k].n, T[j + d])) { j += d + 1, hit++, lastE = W[k].e, lastK = k; break }
            if (hit < .5 * T.length || j < .85 * T.length || lastE == null) return null;
            // نقص بعد آخر كلمة بشوي — بس قبل ما يبلّش بالكلمة اللي بعدها (مش بالسكربت)
            var cut = lastE + .4, nx = W[lastK + 1];
            nx && null != nx.s && nx.s - .05 < cut && (cut = Math.max(lastE + .05, nx.s - .05));
            return Math.round((from + cut) * 100) / 100
        } catch (x) { return null } finally { try { e.unlinkSync(wav) } catch (x) {} try { e.unlinkSync(js) } catch (x) {} }
    }
    // مستوى الصوت كل 10ms من ملف wav (16k mono)
    function sbWavDb(file) {
        var b = e.readFileSync(file), off = 12, d0 = -1, len = 0;
        while (off + 8 <= b.length) {
            var id = b.toString("ascii", off, off + 4), sz = b.readUInt32LE(off + 4);
            if ("data" === id) { d0 = off + 8, len = Math.min(sz, b.length - off - 8); break }
            off += 8 + sz + (sz & 1)
        }
        if (d0 < 0) return null;
        for (var F = 160, nf = Math.floor(len / 2 / F), db = [], x = 0; x < nf; x++) {
            for (var acc = 0, k = 0; k < F; k++) { var v = b.readInt16LE(d0 + 2 * (x * F + k)); acc += v * v }
            db.push(20 * Math.log10(Math.sqrt(acc / F) + 1))
        }
        return db
    }
    // بيسمع المقابلة وبيحدّد بدايتها ونهايتها من الصوت (وقت المحرر تقريبي بس). الضيف بيحكي عربي ← منطابق كلمات السكربت،
    // وأي لغة تانية ← أقرب بداية/نهاية جملة لوقت المحرر
    async function sbQuoteFindSpan(src, from, to, lines, bst) {
        var eng = K();
        src = await sbQuoteSrc(src);
        if (!eng) return { err: "محرك التعرّف على الكلام مش منزّل" };
        if (!src) return { err: "ما لقيت ملف الفيديو" };
        var PAD = 8, w0 = Math.max(0, from - PAD), wav = r.join(n.tmpdir(), "sb_qspan_" + Date.now() + ".wav"), js = wav.replace(/\.wav$/, ".json");
        try {
            await Z(ffFind() || "ffmpeg", ["-v", "error", "-y", "-ss", String(w0), "-i", src, "-t", String(to + PAD - w0), "-vn", "-ac", "1", "-ar", "16000", "-f", "wav", wav]);
            var mlx = "mlx" === (i("o-engine") ? i("o-engine").value : "") && "darwin" === process.platform, say = function(pc) { bst && (bst.textContent = "بسمع المقابلة وبحدّد بدايتها ونهايتها من الصوت… " + pc) };
            try { await nt(eng, wav, null, js, "large-v3", say, mlx, null, 6e5, "auto") } catch (x) { if (!mlx) throw x; await nt(eng, wav, null, js, "large-v3", say, !1, null, 6e5, "auto") }
            var W = SubAlign.flatten(JSON.parse(e.readFileSync(js, "utf8"))), db = sbWavDb(wav), sp = null;
            if (!W.length) return { err: "ما سمعت كلام بالمقطع" };
            if (SubQuote.isArabicSpeech(W)) {
                var A = W.map(function(w) { return sbArNorm(w.t) }), T = lines.map(function(l) { return l.text || "" }).join(" ").split(/\s+/).map(sbArNorm).filter(Boolean);
                var sim = function(x, y) { return x === y || x.length >= 3 && y.length >= 3 && (x.indexOf(y) === 0 || y.indexOf(x) === 0 || x.slice(0, 3) === y.slice(0, 3) && Math.abs(x.length - y.length) <= 2) };
                for (var k0 = 0; T.length >= 4 && k0 < W.length && !sp; k0++) {
                    if (!A[k0] || !sim(A[k0], T[0])) continue;
                    for (var j = 0, hit = 0, last = -1, k = k0; k < W.length && j < T.length; k++) for (var d = 0; A[k] && d < 5 && j + d < T.length; d++) if (sim(A[k], T[j + d])) { j += d + 1, hit++, last = k; break }
                    hit >= .6 * T.length && j >= .85 * T.length && (sp = SubQuote.spanEdges(W, k0, last, db))
                }
            }
            sp || (sp = SubQuote.sentenceSpan(W, from - w0, to - w0, db));
            if (!sp) return { err: "ما لقيت بداية ونهاية جملة قريبة من وقت المحرر" };
            return { from: Math.round((w0 + sp.from) * 100) / 100, to: Math.round((w0 + sp.to) * 100) / 100, first: W.slice(sp.k0, sp.k0 + 4).map(function(w) { return String(w.t).trim() }).join(" "), last: W.slice(Math.max(sp.k0, sp.k1 - 3), sp.k1 + 1).map(function(w) { return String(w.t).trim() }).join(" ") }
        } catch (x) { return { err: _sbFlat(x.message || x) } } finally { try { e.unlinkSync(wav) } catch (x) {} try { e.unlinkSync(js) } catch (x) {} }
    }
    function sbMediaDur(fp) {
        return new Promise(function(ok) {
            var fb = ffFind(), pr = fb ? r.join(r.dirname(fb), "win32" === process.platform ? "ffprobe.exe" : "ffprobe") : "ffprobe";
            e.existsSync(pr) || (pr = Q(["/opt/homebrew/bin/ffprobe", "/usr/local/bin/ffprobe"]) || "ffprobe");
            a.execFile(pr, ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", fp], { timeout: 2e4 }, function(err, out) { var d0 = parseFloat(String(out || "")); ok(err || !(d0 > 0) ? null : d0) })
        })
    }
    function sbQuoteMmss(t) { t = Math.round(t || 0); return Math.floor(t / 60) + ":" + ("0" + t % 60).slice(-2) }
    // اقتباس من كذا فيديو: كل فيديو إله توقيته الخاص (الأول 7:02، التاني 0:15). عشان كل الحسابات تضل متل ما هي
    // منعطي كل فيديو «مساحة وقت» لحاله (فيديو ٢ = +١٠٠٠٠٠ث) وقت البناء بس، ومنرجّع التوقيت الأصلي بعده.
    var QV_OFF = 1e5;
    async function sbQuoteBuild() {
        var q = c.quote, qv0 = c.quoteVideo, res;
        try { res = await sbFlowRun("quote", i("q-build"), "أبني الاقتباس", SB_FLOW_Q, "q-bstate", function() { return sbQuoteBuild1() }) } finally { sbQuoteUnshift(q) }
        // السكربت فيه هوك: الأداة تخطّته (بيتعمل بالإيد) — منذكّر فيه بعد البناء
        q && q.hookNote && c.quoteVideo && c.quoteVideo !== qv0 && (f("🪝 تذكير: بالسكربت في هوك ما نزّلته — اعمله بإيدك: «" + q.hookNote + "»", "w"), sbHookReminder(q.hookNote));
        return res
    }
    function sbHookReminder(txt) {
        var ov = document.createElement("div");
        ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;direction:rtl";
        var bx = document.createElement("div");
        bx.style.cssText = "background:#1e1f24;color:#eee;border:1px solid #c0392b;border-radius:10px;padding:16px;width:86%;display:flex;flex-direction:column;gap:10px;font-size:13px";
        bx.innerHTML = '<div style="font-size:15px;font-weight:700">🪝 لا تنسى الهوك</div><div style="color:#bbb">السكربت فيه هوك، والأداة ما نزّلته — اعمله بإيدك على التايم لاين:</div><div class="t" style="background:#26272e;border-radius:6px;padding:8px;white-space:pre-wrap;line-height:1.7"></div><button class="pill" style="align-self:flex-start">تمام</button>';
        bx.querySelector(".t").textContent = String(txt).split(" | ").join("\n");
        ov.appendChild(bx), document.body.appendChild(ov);
        bx.querySelector("button").onclick = function() { ov.remove() }
    }
    async function sbQuoteBuild1() {
        var q = c.quote, mv = q && q.videos && q.videos.length > 1 && q.lines && q.lines.length;
        if (!mv) return sbQuoteBuild0();
        q.lines.forEach(function(l) { var o = ((l.vid || 1) - 1) * QV_OFF; l._s0 = l.start, l._e0 = l.end, null != l.start && (l.start += o), null != l.end && (l.end += o) });
        try { return await sbQuoteBuild0() } finally { q.lines.forEach(function(l) { "_s0" in l && (l.start = l._s0, l.end = l._e0, delete l._s0, delete l._e0) }) }
    }
    async function sbQuoteBuild0() {
        var bst = i("q-bstate"),
            q = c.quote;
        if (!q || !q.lines || !q.lines.length) return bst.textContent = "حلّل السكربت أولاً.", void f("حلّل سكربت الاقتباس أولاً (الخطوة ١).", "w");
        // اللي عدّله المحرر بخانات «راجع البيانات» هو اللي بينزل (مش اللي انقرأ من السكربت)
        [["q-title", "title"], ["q-source", "source"], ["q-location", "location"], ["q-gname", "guestName"], ["q-gtitle", "guestTitle"]].forEach(function(z) { var el = i(z[0]); el && (q[z[1]] = String(el.value || "").trim()) });
        await matEnsure(matCur("quote"));
        var vfile = (i("q-vfile").value || "").trim();
        if (!vfile && sbQuoteVideoUrl(q)) {
            bst.textContent = "أستنّى تنزيل الفيديو…";
            var dlTimer = null;
            try {
                c.quoteDl || (c.quoteDl = sbQuoteDownload(sbQuoteVideoUrl(q), !1, void 0, sbQuoteWin(q)));
                vfile = await c.quoteDl
            } catch (dlE) {
                c.quoteBuildWaiting = !0;
                return bst.textContent = "تعذّر تنزيل الفيديو — ارفعه من جهازك وبكمّل البناء لحاله.", void f("تعذّر تنزيل فيديو الاقتباس: " + String(dlE && dlE.message || dlE).slice(0, 200), "e")
            }
        }
        if (!vfile) return bst.textContent = "اكتب اسم ملف الفيديو.", void f("اكتب اسم ملف الفيديو كما أضفته للمشروع.", "w");
        var MV = q.videos && q.videos.length > 1 ? q.videos : null, vFiles = { 1: vfile };
        if (MV) for (var mvi = 1; mvi < MV.length; mvi++) {
            var mvv = MV[mvi];
            bst.textContent = "أستنّى تنزيل الفيديو " + mvv.vid + "…";
            try {
                (c.quoteDlX = c.quoteDlX || {})[mvv.vid] || (c.quoteDlX[mvv.vid] = sbQuoteDownload(mvv.url, !1, !0));
                vFiles[mvv.vid] = await c.quoteDlX[mvv.vid]
            } catch (dlX) {
                c.quoteDlX[mvv.vid] = null;
                return bst.textContent = "تعذّر تنزيل الفيديو " + mvv.vid + ".", void f("تعذّر تنزيل الفيديو " + mvv.vid + " (" + mvv.url + "): " + String(dlX && dlX.message || dlX).slice(0, 300) + " — نزّله وجرّب «ابنِ» كمان مرة.", "e")
            }
        }
        // الفيديو نزل مقصوص (بس المقطع المطلوب): أوقات السكربت بتنزاح لتطابق الملف
        var qB = !MV && c.quoteBase && c.quoteBase.b > 0 && c.quoteBase.file === vfile ? c.quoteBase.b : 0;
        qB && (sbQuoteShift(q, qB), f("✂ نزّلت المقطع المطلوب بس من الفيديو (من " + sbQuoteMmss(qB) + ") بدل الفيديو كامل", "ok"));
        // كل مقطع بيعرف فيديوه: الملف والوقت الحقيقي فيه (بدون إزاحة «مساحة الوقت»)
        var qvOf = function(rg) { return rg && rg.vid ? rg.vid : 1 }, qvFile = function(rg) { return vFiles[qvOf(rg)] || vfile }, qvOff = function(rg) { return (qvOf(rg) - 1) * QV_OFF },
            qvR = function(x, rg) { return null == x ? x : x - qvOff(rg) };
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
            var tplOpt = i("q-tpl").options[i("q-tpl").selectedIndex];
            bst.textContent = "أنسخ سيكونس القالب «" + (tplOpt ? tplOpt.text : "") + "»…";
            var cl = await m("sb_cloneSequence", i("q-tpl").value, baseName, baseName, tplOpt ? String(tplOpt.text || "").replace(/^\s*[★⭐]\s*/, "") : "");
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
        bst.textContent = "أجهّز المقطع…";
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
        // مقاطع الفيديو: كل «من - لـ» تحت اللينك مقطع، بينزلوا ورا بعض. segs = وين كل مقطع من المصدر صار عالتايم لاين
        var ranges = (q.ranges || []).filter(function(rr) { return rr && rr.from != null }),
            segs = [];
        ranges.length || (ranges = [{ from: tFrom, to: tTo }]);
        if (MV) {
            // كل فيديو: مقطع واحد من أول سطر لآخر سطر إله (بالسكربت «7:02 - 7:10» / «0:15 - 0:28»)
            ranges = MV.map(function(v) {
                var ls = q.lines.filter(function(l) { return (l.vid || 1) === v.vid && null != l.start });
                if (!ls.length) return null;
                return { vid: v.vid, from: Math.min.apply(null, ls.map(function(l) { return l.start })), to: Math.max.apply(null, ls.map(function(l) { return null != l.end ? l.end : l.start + 3 })) }
            }).filter(Boolean);
            f("🎬 " + ranges.length + " فيديوهات ورا بعض: " + ranges.map(function(rg) { return "فيديو " + rg.vid + " (" + sbQuoteMmss(qvR(rg.from, rg)) + "–" + sbQuoteMmss(qvR(rg.to, rg)) + ")" }).join(" ثم "))
        } else ranges = sbQuoteCoverLines(ranges, q.lines);
        tFrom = ranges[0].from, tTo = ranges[ranges.length - 1].to;
        var qLast = q.lines[q.lines.length - 1];
        if (!MV && ranges.length === 1 && tFrom != null && qLast && qLast.estEnd && !(q.timeRange && q.timeRange.to != null) && !(q.ranges || []).some(function(rr) { return rr && rr.to != null })) {
            bst.textContent = "السكربت ما فيه وقت نهاية — بسمع الفيديو كله وبمشي مع السكربت لآخر كلمة…";
            var qEnd = await sbQuoteFindEnd(qvFile(ranges[0]), tFrom, tTo, q.lines, bst);
            qEnd && qEnd > tFrom + 2 ? (f("⏱ السكربت فيه وقت بداية بس — سمعت الصوت ولقيت الضيف بيخلص كلامه عند " + sbQuoteMmss(qEnd) + " (بدل التخمين " + sbQuoteMmss(tTo) + ").", "ok"), ranges[0].to = tTo = qEnd, qLast.end = qEnd, qLast.estEnd = !1) : (qEnd = await sbMediaDur(await sbQuoteSrc(qvFile(ranges[0]))), qEnd && qEnd > tFrom + 2 ? (ranges[0].to = tTo = qEnd, qLast.end = qEnd, qLast.estEnd = !1, f("⚠ السكربت فيه وقت بداية بس، وما قدرت أحدّد من الصوت وين بيخلص الضيف — أخدت الفيديو لآخره (" + sbQuoteMmss(qEnd) + ") والترجمة رح تنحط على الكلام من الصوت. قصّ الزيادة بالتايم لاين، أو اكتب النهاية بالسكربت (مثلاً «00:24 - 02:47»).", "w")) : f("⚠ السكربت فيه وقت بداية بس وما قدرت أقرأ الصوت — اكتب النهاية بالسكربت (مثلاً «00:24 - 02:47») وابنِ من جديد.", "e"))
        }
        // تحديد البداية والنهاية من الصوت بدل أوقات المحرر (بيغلط بثانية أحياناً)
        if (!MV && ranges.length === 1 && !(q.hook && q.hook.start != null && q.hook.text) && ranges[0].from != null && ranges[0].to != null && ranges[0].to - ranges[0].from <= 900) {
            bst.textContent = "بسمع المقابلة وبحدّد بدايتها ونهايتها من الصوت…";
            var spn = await sbQuoteFindSpan(qvFile(ranges[0]), ranges[0].from, ranges[0].to, q.lines, bst), s2 = function(t) { t += qB; return Math.floor(t / 60) + ":" + ("0" + (t % 60).toFixed(1)).slice(-4) };
            if (!spn.err && Math.abs(spn.from - ranges[0].from) <= 8 && Math.abs(spn.to - ranges[0].to) <= 8 && spn.to > spn.from + 2) {
                f("🎧 حدّدت المقطع من الصوت: " + s2(spn.from) + " «" + spn.first + "…» لحد " + s2(spn.to) + " «…" + spn.last + "» (المحرر كاتب " + s2(ranges[0].from) + " – " + s2(ranges[0].to) + ")", "ok");
                ranges = [{ from: spn.from, to: spn.to }], tFrom = spn.from, tTo = spn.to
            } else f("ما قدرت أحدّد بداية ونهاية المقابلة من الصوت (" + (spn.err || "النتيجة بعيدة عن وقت المحرر") + ") — أخدت أوقات المحرر.", "w")
        }
        bst.textContent = "أضع الفيديو على التايم لاين…";
        var vr, dur, hookDur = 0;
        if (q.hook && q.hook.start != null && q.hook.text) {
            bst.textContent = "أضع الهوك ثم الفيديو الرئيسي…";
            vr = await m("sb_placeQuoteVideoHook", vfile, vtrack, q.hook.start, q.hook.end, ranges[0].from, ranges[0].to, null);
            if (!vr || !vr.ok) return bst.textContent = "تعذّر وضع الهوك والفيديو.", void f("تعذّر وضع مقطعي الهوك والفيديو: " + (vr && vr.error || "غير معروف") + ". تأكد أن اسم الملف مطابق لملف مستورد بالمشروع.", "e");
            hookDur = vr.hookDur || 0, dur = vr.totalDur || hookDur + (vr.mainDur || 0);
            segs.push({ from: ranges[0].from || 0, to: (ranges[0].from || 0) + (vr.mainDur || dur - hookDur), at: hookDur });
            f("وضعت الهوك (" + Math.round(hookDur * 10) / 10 + " ث) ثم الفيديو الرئيسي (" + Math.round((vr.mainDur || 0) * 10) / 10 + " ث) على V" + vtrack + " — إجمالي " + Math.round(dur * 10) / 10 + " ث. " + (vr.log || []).join(" | "), "ok");
            if (hookDur > 0) {
                bst.textContent = "أزيح باقي العناصر على التايم لاين بعد الهوك…";
                var shr = await m("sb_shiftTracksForHook", vr.clipName || "", hookDur);
                shr && shr.ok ? f("أُزيحت باقي العناصر (العنوان/الاسم/المصدر/المكان والجرافيكس) بمقدار " + Math.round(hookDur * 10) / 10 + " ث عشان تبلش بعد الهوك تماماً." + (shr.log && shr.log.length ? " (" + shr.log.join(" | ") + ")" : ""), "ok") : f("تعذّر إزاحة باقي العناصر على التايم لاين بعد الهوك: " + (shr && shr.error || "غير معروف"), "e")
            }
        } else {
            vr = await m("sb_placeQuoteVideo", qvFile(ranges[0]), vtrack, 0, null, qvR(ranges[0].from, ranges[0]), qvR(ranges[0].to, ranges[0]));
            if (!vr || !vr.ok) return bst.textContent = "تعذّر وضع الفيديو.", void f("تعذّر وضع الفيديو: " + (vr && vr.error || "غير معروف") + ". تأكد أن اسم الملف مطابق لملف مستورد بالمشروع.", "e");
            f("وضعت الفيديو على V" + vtrack + (ranges[0].from != null || ranges[0].to != null ? " (مقصوص " + (ranges[0].from || 0) + "–" + (ranges[0].to != null ? ranges[0].to : "…") + " ث)" : "") + " — المدة على التايم لاين: " + Math.round((vr.dur || 0) * 10) / 10 + " ث. " + (vr.log || []).join(" | "), "ok"), dur = vr.dur || (q.lines.length ? q.lines[q.lines.length - 1].end : 10);
            segs.push({ from: ranges[0].from || 0, to: (ranges[0].from || 0) + dur, at: 0, vid: qvOf(ranges[0]), path: vr.path || "" })
        }
        // باقي المقاطع ورا بعض على نفس التراك
        for (var rgi = 1; rgi < ranges.length; rgi++) {
            if (!await ensureSeq("وضع الفيديو")) return;
            var vr2 = await m("sb_placeQuoteVideo", qvFile(ranges[rgi]), vtrack, dur, null, qvR(ranges[rgi].from, ranges[rgi]), qvR(ranges[rgi].to, ranges[rgi]));
            if (!vr2 || !vr2.ok || !vr2.dur) { f("تعذّر وضع المقطع " + (rgi + 1) + " (" + ranges[rgi].from + "–" + ranges[rgi].to + " ث): " + (vr2 && vr2.error || "غير معروف"), "e"); continue }
            segs.push({ from: ranges[rgi].from, to: ranges[rgi].from + vr2.dur, at: dur, vid: qvOf(ranges[rgi]), path: vr2.path || "" }), f("وضعت المقطع " + (rgi + 1) + " (" + ranges[rgi].from + "–" + ranges[rgi].to + " ث) بعد اللي قبله — " + Math.round(vr2.dur * 10) / 10 + " ث.", "ok"), dur += vr2.dur
        }
        // تتبّع وجه المتحدث (sb.qface = "0" بيطفيه)
        if ("0" !== p("sb.qface", "1") && vr.path) for (var fsi = 0; fsi < segs.length; fsi++) {
            try {
                bst.textContent = "بتتبّع وجه المتحدث…";
                var fOff = ((segs[fsi].vid || 1) - 1) * QV_OFF;
                var fsh = await sbFaceShots(segs[fsi].path || vr.path, segs[fsi].from - fOff, segs[fsi].to - fOff, function(t0) { bst.textContent = t0 });
                if (!fsh || !fsh.shots.length) { f("تتبّع الوجه: ما قدرت أحلّل الفيديو — خلّيته بالنص.", "w"); break }
                var ftr = await m("sb_faceTrack", { track: vtrack, start: segs[fsi].at, srcW: fsh.srcW, shots: fsh.shots });
                ftr && ftr.ok ? f("🎯 تتبّع وجه المتحدث" + (segs.length > 1 ? " (مقطع " + (fsi + 1) + ")" : "") + ": " + fsh.shots.length + " لقطة — " + fsh.shots.map(function(s0) { return Math.round(10 * (s0.from - segs[fsi].from)) / 10 + "ث " + (null == s0.fx ? "نص" : (s0.np > 1 ? "الضيف من " + s0.np : "وجه") + (s0.moving ? " (بيلحقه)" : "")) }).join("، ") + (ftr.cuts ? " — قصّيت الفيديو " + ftr.cuts + " مرّة على التايم لاين" : "") + (ftr.note ? " — " + ftr.note : "") + (ftr.log && ftr.log.length ? " (" + ftr.log.join("; ") + ")" : ""), "ok") : f("تتبّع الوجه: " + (ftr && ftr.error || "تعذّر"), "w")
            } catch (eF) { f("تتبّع الوجه: " + (eF.message || eF), "w") }
        }
        c.quoteVideo = {
            path: vr.path || "",
            tFrom: tFrom || 0,
            tTo: tTo != null ? tTo : (tFrom || 0) + dur
        };
        // وقت بالمصدر ← وقت عالتايم لاين (حسب المقطع اللي هو فيه). strict: برّا كل المقاطع = null
        function segAt(t) { for (var k = 0; k < segs.length; k++) if (t >= segs[k].from - .05 && t < segs[k].to + .05) return k; return -1 }
        function mapT(t) { var k = segAt(t); return k < 0 ? null : segs[k].at + Math.max(0, Math.min(segs[k].to - segs[k].from, t - segs[k].from)) }
        segs.length && (c.quoteVideo.tFrom = segs[0].from, c.quoteVideo.tTo = segs[segs.length - 1].to);
        MV && (c.quoteVideo.multi = !0);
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
                // نفس تقسيم عنوان الخام (أسطر متوازنة)، والرقم بيضل لازق باللي قبله («فورمولا 1» ما بتنقسم).
                // سطر واحد ← منضيف سطر فاضي حتى ما يرجع الهوست يقسمه على عدد الكلمات
                title: q.title ? function(L) { return 1 === L.length ? L.concat([""]) : L }(me(cleanPunct(q.title).replace(/(\S)\s+(?=["'«»“”(]*[\d٠-٩])/g, "$1\u2060"), d("raw-mxt", 22)).map(function(x) { return x.replace(/\u2060/g, " ") })) : [],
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
            var srcRes = fr.filled && fr.filled.src, qIconMenu = null;
            // ما في مصدر بالسكربت ← ما في داعي ندوّر على أيقونة
            if (srcRes && srcRes.ok && srcRes.path && q.link && String(q.source || "").trim()) try {
                // الموقرت على السيكونس ممكن يكون نسخة مجمّعة (.aegraphic) فيها مشروع AE بس بلا قائمة الخيارات —
                // بهالحالة منقرا الخيارات من نفس الموقرت بالمكتبة (بنفس الاسم)
                var srcInfo = null;
                try { srcInfo = await F(srcRes.path, !1) } catch (eF) {
                    var libSrc = Wt(new RegExp("^\\s*" + String(srcRes.name || "AJ - Source").replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s*") + "\\s*$", "i")) || Wt(/AJ\s*-?\s*Source|مصدر/i);
                    if (!libSrc) {
                        // آخر حل: نفس الموقرت بمجلد موقرتات بريمير الأساسي
                        var stdMg = we(String(srcRes.name || "AJ - Source"), "");
                        if (stdMg) libSrc = { file: stdMg };
                        else if (sbIsAjSource(srcRes.name)) libSrc = { menus: [{ label: "الأيقونة", options: SB_SRC_ICONS }] };
                        else throw eF
                    }
                    srcInfo = libSrc.menus && libSrc.menus.length ? libSrc : await F(libSrc.file || libSrc.path, !1)
                }
                var iconMenu = (srcInfo.menus || []).filter(function(mm) {
                        return /ايقون|أيقون|icon/i.test(String(mm.label || ""))
                    })[0] || (srcInfo.menus || [])[0],
                    plat = pe(q.link);
                qIconMenu = iconMenu;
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
            // كذا فيديو: موقرت المصدر والاسم بينقصّوا عند بداية كل فيديو، وكل قطعة بتاخد مصدر/ضيف فيديوها
            if (MV) for (var mvk = 1; mvk < MV.length; mvk++) {
                var mvV = MV[mvk], mvSeg = segs.filter(function(sg) { return sg.vid === mvV.vid })[0];
                if (!mvSeg) continue;
                var mvJobs = [];
                fr.filled.src && fr.filled.src.ok && mvV.source && mvJobs.push(["المصدر", fr.filled.src, [cleanPunct(mvV.source)], (function() {
                    var pl = pe(mvV.url), ix = -1;
                    if (qIconMenu && pl) for (var oi = 0; oi < qIconMenu.options.length; oi++) if (pl[2].test(String(qIconMenu.options[oi]))) { ix = oi; break }
                    return ix
                })()]);
                fr.filled.name && fr.filled.name.ok && mvV.guest && mvJobs.push(["الاسم", fr.filled.name, [cleanPunct(mvV.guest.name), cleanPunct(mvV.guest.title || "")], -1]);
                for (var mj = 0; mj < mvJobs.length; mj++) {
                    var J = mvJobs[mj], sr = await m("sb_quoteSplitAt", { track: J[1].track, name: J[1].name, at: mvSeg.at, texts: J[2], menuRe: J[3] >= 0 ? "ايقون|أيقون|icon" : "", menuVal: J[3] >= 0 ? J[3] : null });
                    sr && sr.ok ? f("فيديو " + mvV.vid + ": " + J[0] + " «" + J[2].filter(Boolean).join(" — ") + "» من " + sbQuoteMmss(mvSeg.at), "ok") : f("فيديو " + mvV.vid + ": ما قدرت أغيّر " + J[0] + " — " + (sr && sr.error || "غير معروف") + " (عدّله بإيدك من " + sbQuoteMmss(mvSeg.at) + ")", "w")
                }
                mvV.guest || f("فيديو " + mvV.vid + ": ما في اسم ضيف إله بالتوصيف.", "w")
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
        // كلمات الضيف بوقت السيكونس (من المحرك/MMS/ترانسكربت بريمير) — منها بنحط بداية كل سبتايتل على أول كلمة فيه بالضبط
        var qWords = null;
        var setQWords = function(list, off) {
            var ws = (list || []).map(function(w) { var s0 = mapT(off + w.s), e0 = mapT(off + w.e); return null != s0 && null != e0 && e0 >= s0 ? { s: s0, e: e0, p: /[.?!؟]["'”»)]*$/.test(String(w.t || "").trim()), c: /[,،;:؛]["'”»)]*$/.test(String(w.t || "").trim()) } : null }).filter(Boolean).sort(function(a, b) { return a.s - b.s });
            qWords = ws.length >= 2 ? ws : null
        };
        // نشاط الكلام من الصوت نفسه (علو الصوت كل 10 ملي ثانية): المحرك (Whisper) بيبلع السكتة جوّا الكلمة اللي
        // بعدها، فبتبيّن الكلمة إنها بلّشت لما بلّشت السكتة. من الصوت منعرف وين رجع الحكي فعلاً.
        var qVad = null, qEarDoubts = [];
        function sbVadWav(file) {
            var b = e.readFileSync(file), off = 12, dataOff = -1, dataLen = 0;
            while (off + 8 <= b.length) {
                var id = b.toString("ascii", off, off + 4), sz = b.readUInt32LE(off + 4);
                if ("data" === id) { dataOff = off + 8, dataLen = Math.min(sz, b.length - off - 8); break }
                off += 8 + sz + (sz & 1)
            }
            if (dataOff < 0) return null;
            var N = Math.floor(dataLen / 2), F = 160, nf = Math.floor(N / F), db = new Float64Array(nf);
            for (var fi = 0; fi < nf; fi++) {
                var acc = 0;
                for (var k = 0; k < F; k++) { var v = b.readInt16LE(dataOff + 2 * (fi * F + k)); acc += v * v }
                db[fi] = 20 * Math.log10(Math.sqrt(acc / F) + 1)
            }
            if (nf < 20) return null;
            var srt = Array.prototype.slice.call(db).sort(function(x, y) { return x - y }), fl = srt[Math.floor(.1 * nf)], pk = srt[Math.floor(.95 * nf)];
            if (pk - fl < 8) return null;
            var th = fl + .35 * (pk - fl), sp = [];
            for (fi = 0; fi < nf; fi++) sp.push(db[fi] > th);
            var fix = function(val, minLen) {
                for (var i0 = 0; i0 < nf;) {
                    var j0 = i0;
                    while (j0 < nf && sp[j0] === sp[i0]) j0++;
                    sp[i0] === val && j0 - i0 < minLen && i0 > 0 && j0 < nf && sp.fill(!val, i0, j0);
                    i0 = j0
                }
            };
            fix(!1, 6), fix(!0, 6);
            var segs0 = [];
            for (fi = 0; fi < nf;) { var j1 = fi; while (j1 < nf && sp[j1] === sp[fi]) j1++; sp[fi] && segs0.push({ s: fi / 100, e: j1 / 100 }); fi = j1 }
            return segs0.length ? segs0 : null
        }
        // كلمة بادئة (أو مخلّصة) جوّا سكتة ← بدايتها (نهايتها) على حافة الكلام الفعلية
        function sbClampWords(ws, vad) {
            return ws.map(function(w) {
                var ov = vad.filter(function(v) { return v.e > w.s && v.s < w.e });
                if (!ov.length) return w;
                var s1 = ov[0].s > w.s ? ov[0].s : w.s, e1 = ov[ov.length - 1].e < w.e ? ov[ov.length - 1].e : w.e;
                if (!(e1 > s1)) return w;
                var o = {};
                for (var k in w) o[k] = w[k];
                return o.s = s1, o.e = e1, o
            })
        }
        var pauses = null,
            ptPath = (i("q-ptranscript") && i("q-ptranscript").value || "").trim();
        MV && f("الاقتباس من كذا فيديو: الترجمة نازلة على توقيت السكربت (بدون مطابقة مع الصوت).", "w");
        if (!MV && ptPath && e.existsSync(ptPath)) {
            bst.textContent = "أقرأ ترانسكربت بريمير…";
            try {
                var ptWords = sbParsePremiereTranscriptWords(ptPath);
                if (!ptWords.length) f("ما لقيت كلمات بتوقيت بملف ترانسكربت بريمير — تأكد إنه مصدّر من Export transcript (json)… بعد ما خلص التفريغ. رح أكمل بدونه.", "w");
                else {
                    // نفس افتراض توقيت السابتيتل بالسكربت: الترانسكربت مصدّر من الكليب المصدر الكامل (Source Monitor)،
                    // فبنرجّعه لنفس توقيت الكليب المقصوص على التايم لاين (نطرح tFrom).
                    var pOff = tFrom || 0;
                    setQWords(ptWords, 0);
                    pauses = [];
                    for (var pwi2 = 1; pwi2 < ptWords.length; pwi2++) {
                        var pGap2 = ptWords[pwi2].s - ptWords[pwi2 - 1].e;
                        var pm2 = pGap2 >= .08 ? mapT(ptWords[pwi2 - 1].e + pGap2 / 2) : null;
                        null != pm2 && pauses.push(pm2)
                    }
                    f("قريت ترانسكربت بريمير (" + ptWords.length + " كلمة، " + pauses.length + " سكتة) — الكابشن رح يتقص عندها. (افتراض: صدّرته من الكليب المصدر الكامل بالـ Source Monitor — إذا طلع التوقيت مزاح، قولّي عشان أعدّل الافتراض)", "ok")
                }
            } catch (errPt) {
                f("تعذّر قراءة ملف ترانسكربت بريمير (رح أكمل من غيره): " + String(errPt.message || errPt), "w"), pauses = null
            }
        }
        if (!MV && !pauses && i("q-pause-align") && i("q-pause-align").checked && vr.path && e.existsSync(vr.path)) {
            var pauseWav = r.join(n.tmpdir(), "SubtitleBuilder_QuotePause_" + Date.now() + ".wav"),
                pWords = null,
                usedMMS = !1;
            try {
                await new Promise(function(resolve, reject) {
                    var ff = ffFind() || "ffmpeg";
                    a.execFile(ff, ["-v", "error", "-y", "-i", vr.path, "-ss", String(c.quoteVideo.tFrom), "-to", String(c.quoteVideo.tTo), "-ac", "1", "-ar", "16000", "-f", "wav", pauseWav], function(err) {
                        err ? reject(err) : resolve()
                    })
                });
                var vadRel = null;
                try { vadRel = sbVadWav(pauseWav), vadRel && (qVad = vadRel.map(function(v) { return { s: c.quoteVideo.tFrom + v.s, e: c.quoteVideo.tFrom + v.e } })) } catch (eVad) { vadRel = null }
                // MMS forced alignment (against our own known-correct script text) is far more precise than Whisper's own word
                // timestamps, since Whisper is built to guess the transcript, not to time one we already trust — use it when installed and enabled.
                // الضيف بيحكي لغة تانية والسكربت فيه ترجمة عربية: MMS بيحاذي نص بنفس لغة الصوت بس،
                // فهون المحرك (Whisper) بيفرّغ الكلام بلغته الأصلية، ومنطابق الترجمة عليه
                var qHasOrig = q.lines.some(function(l) { return l.orig }), engineBin = K(), mmsW = null;
                var qScriptText = q.lines.map(function(l) { return l.text }).filter(Boolean).join(" ");
                if (!engineBin && !qHasOrig && mmsWanted()) {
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
                    if (engineBin) {
                        bst.textContent = "أسمع كلام الضيف وأطابقه مع الترجمة…";
                        var pauseJson = r.join(n.tmpdir(), "SubtitleBuilder_QuotePause_" + Date.now() + ".json"),
                            // اقتباس بيحتاج دقة أعلى من فيديوغراف (مطابقة سكتات على مستوى الكلمة بلغات مختلفة)،
                            // فبنستخدم دايماً large-v3 هون بدل ما ناخد موديل تبويب فيديوغراف (o-model) اللي ممكن
                            // يكون small لأجل السرعة بذاك الوضع — ما منأثر على اختيار موديل فيديوغراف نفسه.
                            pModel = "large-v3",
                            pMlx = "mlx" === (i("o-engine") ? i("o-engine").value : "") && "darwin" === process.platform;
                        try {
                            try {
                                await nt(engineBin, pauseWav, null, pauseJson, pModel, function(pc) { bst.textContent = "أسمع كلام الضيف… " + pc }, pMlx, null, 6e5, "auto")
                            } catch (eAlign) {
                                if (!pMlx) throw eAlign;
                                await nt(engineBin, pauseWav, null, pauseJson, pModel, null, !1, null, 6e5, "auto")
                            }
                            pWords = SubAlign.flatten(JSON.parse(e.readFileSync(pauseJson, "utf8")))
                        } finally {
                            try {
                                e.unlinkSync(pauseJson)
                            } catch (t) {}
                        }
                    } else if (!usedMMS) f("محرك التعرّف على الكلام مش منزّل — الترجمة رح تنزل على توقيت السكربت. نزّله من زر «⬇️ تنزيل المحرك» بقسم الاقتباس.", "w")
                }
                pWords && pWords.length && vadRel && (pWords = sbClampWords(pWords, vadRel));
                // 🎧 الأذن التانية: Qwen بيسمع نفس الصوت لحاله ومنقارن (الكلام المتفق عليه أكيد، Whisper لحاله بالسكوت = هلوسة، الاختلاف = شك)
                qEarDoubts = [];
                if (pWords && pWords.length && !usedMMS && qwWanted()) {
                    var qwT0 = Date.now(), qwIv = setInterval(function() { bst.textContent = "🎧 الأذن التانية (Qwen) عم تسمع كلام الضيف… " + Math.round((Date.now() - qwT0) / 1e3) + " ث" }, 1e3);
                    try {
                        var qwR = await runQwenEar(pauseWav, c.quoteVideo.tTo - c.quoteVideo.tFrom), ear = SubQuote.secondEar(pWords, qwR, vadRel);
                        if (ear.used) {
                            pWords = ear.words;
                            qEarDoubts = ear.doubts.map(function(d) { return { s: c.quoteVideo.tFrom + d.s, e: c.quoteVideo.tFrom + d.e, why: d.why, w: d.w, q: d.q } });
                            f("🎧 الأذن التانية (" + (qwR.language || "?") + "): اتفقت مع Whisper على " + Math.round(100 * ear.agree) + "% من الكلام" + (ear.retimed ? " · صلّحت توقيت " + ear.retimed + " كلمة" : "") + (ear.dropped ? " · شالت " + ear.dropped + " كلمة هلوسة بالسكوت" : "") + (ear.added ? " · زادت " + ear.added + " كلمة فوّتها Whisper" : "") + (ear.doubts.length ? " · " + ear.doubts.length + " مكان شك رح يطلع بالمراجعة" : "") + " (" + ((Date.now() - qwT0) / 1e3).toFixed(0) + " ث)", ear.doubts.length ? "w" : "ok")
                        } else f("🎧 الأذن التانية (" + (qwR.language || "?") + ") ما اتفقت مع Whisper كفاية (" + Math.round(100 * ear.agree) + "%) — يمكن اللغة مش مدعومة عندها (متل العبري). كمّلت على Whisper لحاله.", "w")
                    } catch (qwE) { f("🎧 الأذن التانية ما اشتغلت: " + _sbFlat(qwE.message || qwE) + " — كمّلت على Whisper لحاله.", "w") } finally { clearInterval(qwIv) }
                }
                var qArSpeech = !!(pWords && pWords.length && !usedMMS && SubQuote.isArabicSpeech(pWords));
                // الضيف بيحكي عربي ← MMS بيحاذي نص السكربت نفسه على الصوت (أدق حدود كلمات من Whisper)، ومنقارنه مع Whisper جملة جملة
                if (qArSpeech && !qHasOrig && mmsWanted() && qScriptText.trim()) {
                    bst.textContent = "أطابق كلمات السكربت مع صوت الضيف بدقة (MMS)…";
                    try {
                        var mmsRaw = await runMMSAlign(pauseWav, qScriptText, function(m) { bst.textContent = "MMS… " + m });
                        mmsRaw && mmsRaw.length && (mmsW = mmsRaw.map(function(w) { return { t: w.t, s: c.quoteVideo.tFrom + w.s, e: c.quoteVideo.tFrom + w.e } }))
                    } catch (eMms2) { f("MMS ما زبط (رح أعتمد على Whisper): " + _sbFlat(eMms2.message || eMms2), "w") }
                }
                if (usedMMS && pWords && pWords.length) {
                    // MMS لحاله (ما في Whisper): كلماته هي كلمات السكربت نفسها
                    var mOnly = SubQuote.mergeMMS(q.lines.map(function(l) { var o = Object.assign({}, l); o.how = "speech"; return o }), pWords.map(function(w) { return { s: c.quoteVideo.tFrom + w.s, e: c.quoteVideo.tFrom + w.e } }));
                    mOnly.used && (q = Object.assign({}, q, { lines: mOnly.lines }), f("طابقت " + mOnly.used + " جملة كلمة بكلمة على صوت الضيف (MMS).", "ok"))
                }
                if (pWords && pWords.length && !usedMMS) {
                    // الترجمة العربية من السكربت ← على توقيت الكلام الفعلي
                    var srcW = pWords.map(function(w) { return { t: w.t, s: c.quoteVideo.tFrom + w.s, e: c.quoteVideo.tFrom + w.e, b: w.b } }),
                        rtL = SubQuote.retime(q.lines, srcW, { arabic: qArSpeech }),
                        rtN = { words: 0, speech: 0, snap: 0, script: 0 };
                    if (mmsW) {
                        var mg = SubQuote.mergeMMS(rtL, mmsW);
                        rtL = mg.lines, mg.used && f("MMS: " + mg.used + " من " + mg.total + " جملة أخدت حدود الكلمات الدقيقة" + (mg.used < mg.total ? " (الباقي على Whisper لأنه MMS اختلف معه)" : "") + ".", "ok")
                    }
                    // الضيف بلغة تانية: Gemini بيربط الترجمة بكلامه بالمعنى (جملة جملة وجوّا كل جملة) — إذا في مفتاح
                    var gKey = (i("q-geminikey") && i("q-geminikey").value || p("sb.geminikey", "") || "").trim();
                    sbQKeep = [];
                    // الضيف بلغة تانية: أول إشي الربط المحلي (بثواني، بدون نت). إذا زبط ما منحتاج Gemini
                    var xlUsed = !1;
                    if (!qArSpeech && rtL.length) {
                        if (xlReady()) {
                            try {
                                bst.textContent = "أربط الترجمة بكلام الضيف بالمعنى (نموذج محلي)…";
                                var xT0 = Date.now(), xr = await runXAlign(srcW.map(function(w) { return w.t }), rtL.map(function(l) { return l.text })),
                                    xa = SubQuote.applyAnchors(rtL, srcW, xr, !0);
                                if (xa.used) rtL = xa.lines, sbQKeep = xa.keep || [], xlUsed = !0, f("ربطت " + xa.used + " جملة بكلام الضيف بالمعنى (محلي، " + ((Date.now() - xT0) / 1e3).toFixed(1) + " ث)" + (sbQKeep.length ? " · أسامي ما بتنقسم: " + sbQKeep.join("، ") : "") + ".", "ok")
                            } catch (xE) { f("الربط المحلي: " + _sbFlat(xE.message || xE) + " — بكمّل بغيره.", "w") }
                        } else if (e.existsSync(mmsPaths().python)) xlInstall().catch(function() {})
                    }
                    if (!xlUsed && !qArSpeech && gKey && (!i("q-ai-align") || i("q-ai-align").checked)) {
                        bst.textContent = "أربط الترجمة بكلام الضيف بالمعنى (Gemini)…";
                        try {
                            // عدّاد بيمشي كل ثانية + زر «تخطّى» (بيوقف الطلب وبيكمّل بالطريقة العادية)
                            var gT0 = Date.now(), gNc = 0;
                            bst.innerHTML = '<span id="gm-st"></span> <button type="button" class="pill" id="gm-skip" style="padding:1px 8px;font-size:11px">تخطّى Gemini</button>';
                            var gTick = function() { var e0 = i("gm-st"); e0 && (e0.textContent = "أربط الترجمة بكلام الضيف بالمعنى (Gemini)… " + Math.round((Date.now() - gT0) / 1e3) + " ث" + (gNc ? " · وصل " + gNc + " حرف" : " · لسا ما رد")) };
                            gTick();
                            var gIv = setInterval(function() { gTick() }, 1e3);
                            var gSkip = !1, gPrompt = SubQuote.geminiPrompt(rtL, srcW), gRes;
                            var gSkipR, gSkipP = new Promise(function(r) { gSkipR = r });
                            i("gm-skip").onclick = function() { gSkip = !0, gSkipR({ model: "", notes: ["تخطّيته إنت"] }), window.__sbGemAbort && window.__sbGemAbort("تخطّيته إنت") };
                            var gSay = function(t0) { gTick = function() { var e0 = i("gm-st"); e0 && (e0.textContent = t0() ) } },
                                gLbl = function(m) { return function() { return "أربط الترجمة بكلام الضيف (Gemini «" + m + "»)… " + Math.round((Date.now() - gT0) / 1e3) + " ث" + (gNc ? " · وصل " + gNc + " حرف" : " · لسا ما رد") } };
                            try {
                                // الموديل: اللي اختاره الفحص التلقائي آخر ٦ ساعات، وإلا منفحص هلقيت ومنختار أحسن واحد شغّال
                                var gAuto = {};
                                try { gAuto = JSON.parse(p("sb.geminiAuto", "{}")) || {} } catch (x) {}
                                var gModel = gAuto.m && Date.now() - (gAuto.t || 0) < 216e5 ? gAuto.m : "";
                                if (!gModel) {
                                    gT0 = Date.now(), gSay(function() { return "بدوّر على أحسن موديل Gemini شغّال على حسابك… " + Math.round((Date.now() - gT0) / 1e3) + " ث" }), gTick();
                                    var pk = await Promise.race([sbGeminiPick(gKey), gSkipP]);
                                    f("Gemini: " + pk.notes.join(" · "), pk.model ? "ok" : "w");
                                    if (gSkip) throw new Error("تخطّيته إنت");
                                    if (!pk.model) throw new Error("ولا موديل Gemini رد على حسابك الآن");
                                    gModel = pk.model, f("اخترت «" + gModel + "» (أحسن موديل ردّ).", "ok")
                                }
                                gT0 = Date.now(), gNc = 0, gSay(gLbl(gModel)), gTick();
                                try {
                                    gRes = await sbGeminiText(gKey, gPrompt, function(nc) { gNc = nc }, gModel)
                                } catch (eG1) {
                                    if (gSkip) throw eG1;
                                    // الموديل علق بالطلب الحقيقي: منشيله ومنختار غيره مرة وحدة
                                    f("«" + gModel + "» ما كمّل: " + _sbFlat(eG1.message || eG1) + " — بجرّب موديل تاني.", "w");
                                    gT0 = Date.now(), gSay(function() { return "بدوّر على موديل Gemini تاني… " + Math.round((Date.now() - gT0) / 1e3) + " ث" }), gTick();
                                    h("sb.geminiAuto", "{}");
                                    var pk2 = await Promise.race([sbGeminiPick(gKey, [gModel]), gSkipP]);
                                    f("Gemini: " + pk2.notes.join(" · "), pk2.model ? "ok" : "w");
                                    if (!pk2.model || gSkip) throw eG1;
                                    gModel = pk2.model, gT0 = Date.now(), gNc = 0, gSay(gLbl(gModel)), gTick();
                                    gRes = await sbGeminiText(gKey, gPrompt, function(nc) { gNc = nc }, gModel)
                                }
                                h("sb.geminiAuto", JSON.stringify({ m: gModel, t: Date.now() }));
                            } finally { clearInterval(gIv), window.__sbGemAbort = null, bst.textContent = "" }
                            var ga = SubQuote.applyAnchors(rtL, srcW, gRes, !0);
                            // الأسامي اللي Gemini قال ما تنقسم (مثلاً «غادي آيزنكوت») بتنضاف للعبارات الممنوع قصها
                            sbQKeep = ga.keep || [], sbQKeep.length && console.log("[gemini] keep: " + sbQKeep.join(" | "));
                            ga.used ? (rtL = ga.lines, f("Gemini ربط " + ga.used + " جملة بكلام الضيف بالمعنى (وبدايات الكابشنات جوّاها).", "ok")) : f("Gemini ما رجّع ربط صالح — كمّلت بالطريقة العادية.", "w")
                        } catch (eG) { f("Gemini (ربط الترجمة): " + _sbFlat(eG.message || eG) + " — كمّلت بالطريقة العادية.", "w") }
                    } else if (!xlUsed && !qArSpeech && !gKey) f("💡 الضيف بيحكي بلغة تانية: إذا حطيت مفتاح Gemini (بقسم التحقق بالذكاء الاصطناعي) بربط كل كابشن بكلام الضيف بالمعنى بدقة أعلى.", "ok")
                    rtL.forEach(function(l) { rtN[l.how] = (rtN[l.how] || 0) + 1 });
                    rtN.mms && (rtN.words = (rtN.words || 0) + rtN.mms), rtN.ai && (rtN.speech = (rtN.speech || 0) + rtN.ai);
                    q = Object.assign({}, q, { lines: rtL });
                    f("طابقت الترجمة مع كلام الضيف: " + (rtN.words ? rtN.words + " جملة على الكلام بالحرف" : "") + (rtN.speech ? (rtN.words ? "، " : "") + rtN.speech + " جملة على مقاطع الكلام المسموع" : "") + (rtN.snap ? "، " + rtN.snap + " على أقرب بداية كلام" : "") + (rtN.script ? "، " + rtN.script + " على توقيت السكربت" : "") + ".", rtN.words || rtN.speech || rtN.snap ? "ok" : "w")
                }
                if (pWords && pWords.length) {
                    setQWords(pWords, c.quoteVideo.tFrom);
                    pauses = [];
                    for (var pwi = 1; pwi < pWords.length; pwi++) {
                        var pGap = pWords[pwi].s - pWords[pwi - 1].e;
                        var pm1 = pGap >= .12 ? mapT(c.quoteVideo.tFrom + pWords[pwi - 1].e + pGap / 2) : null;
                        null != pm1 && pauses.push(pm1)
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
            unsplitPhrases = defaultUnsplit.concat(customUnsplitRaw, sbQKeep);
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
                            if (normAr(String(words[wi + k]).replace(/[،,.؟?!:؛"«»”“]/g, "")) !== ph[k]) {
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
        // توزيع قطع الجملة على كلام الضيف: القص بين قطعتين بيصير بفراغ بين كلمتين (أفضل سكتة قريبة من مكانها
        // المتوقع حسب طول النص ووقت الحكي)، وبداية القطعة = بداية أول كلمة فيها (ناقص لمحة صغيرة).
        // بين جملتين من السكربت (سطر جديد عند المحرر) لازم سكتة أوضح. بيرجع null إذا الكلمات ما بتكفي.
        function sbPlaceChunks(t0, t1, lens, newPart, W) {
            var LEAD = .08, n = lens.length;
            var ws = W.filter(function(w) { var mid = (w.s + w.e) / 2; return mid >= t0 - .25 && mid <= t1 + .25 });
            if (n === 1) return [{ s: t0, e: t1 }];
            if (ws.length < n) return null;
            var spk = [0], tot = 0;
            ws.forEach(function(w) { tot += Math.max(.05, w.e - w.s), spk.push(tot) });
            var sumL = lens.reduce(function(a, b) { return a + b }, 0) || 1, cum = 0, exp = [];
            for (var i = 0; i < n - 1; i++) cum += lens[i], exp.push(cum / sumL);
            // مكان قص محتمل k = قبل الكلمة k (k من 1 لـ ws.length-1)
            var K = ws.length, INF = 1e9, dur = Math.max(.5, t1 - t0);
            var cost = function(ci, k) {
                var g = Math.max(0, ws[k].s - ws[k - 1].e), f = spk[k] / tot, strong = newPart[ci + 1];
                var c = Math.abs(f - exp[ci]) * dur * (strong ? .8 : 1.3);
                var need = strong ? .45 : .25;
                g < need && (c += (need - g) / need * (strong ? 2.2 : .9));
                // آخر جملة عند الضيف (نقطة/علامة استفهام بالتفريغ) = مكان قص طبيعي، وأقوى بين جملتين من السكربت
                ws[k - 1].p && (c -= strong ? .9 : .35);
                return c - .4 * Math.min(g, 1)
            };
            // DP: اختيار n-1 مكان قص متزايدين
            var dp = [], fr = [];
            for (i = 0; i < n - 1; i++) {
                dp.push(new Float64Array(K).fill(INF)), fr.push(new Int32Array(K).fill(-1));
                for (var k = 1; k < K; k++) {
                    if (k < i + 1 || K - k < n - 1 - i) continue;
                    var base = 0, bk = -1;
                    if (i > 0) { base = INF; for (var k2 = 1; k2 < k; k2++) dp[i - 1][k2] < base && (base = dp[i - 1][k2], bk = k2) }
                    if (base >= INF) continue;
                    dp[i][k] = base + cost(i, k), fr[i][k] = bk
                }
            }
            var last = n - 2, bestK = -1, bv = INF;
            for (k = 1; k < K; k++) dp[last][k] < bv && (bv = dp[last][k], bestK = k);
            if (bestK < 0) return null;
            var cuts = [];
            for (i = last, k = bestK; i >= 0; i--) cuts.unshift(k), k = fr[i][k];
            // البداية نفسها: إذا أول كلمة قريبة من بداية الجملة، منبلّش قبلها بلمحة
            var out = [], st = Math.abs(ws[0].s - t0) < .3 ? Math.max(0, Math.min(t0, ws[0].s - LEAD)) : t0;
            cuts.forEach(function(kc) {
                var cs = Math.max(ws[kc - 1].e, ws[kc].s - LEAD);
                cs = Math.max(st + .3, Math.min(t1 - .3, cs));
                out.push({ s: st, e: cs }), st = cs
            });
            out.push({ s: st, e: t1 });
            return out.every(function(o) { return o.e > o.s }) ? out : null
        }

        // wt: وقت لكل كلمة من نص الجملة (أو null). الكلمات اللي ما إلها وقت بنقدّرها بين أقرب كلمتين معروفتين حسب الحروف.
        function sbChunksFromWt(ln, chunks, words) {
            var raw = String(ln.text || "").split(/\s+/).filter(Boolean);
            if (raw.length !== ln.wt.length) return null;
            var kept = [];
            raw.forEach(function(w0, k0) { cleanPunct(w0) && kept.push(ln.wt[k0]) });
            var nTok = chunks.reduce(function(n0, ca) { return n0 + ca.reduce(function(n1, a1) { return n1 + a1.length }, 0) }, 0);
            if (kept.length !== nTok || kept.length !== words.length) return null;
            var known = kept.filter(Boolean).length;
            if (known < 2) return null; // حتى لو قليلة (روابط Gemini كل كم كلمة): الباقي بينقدّر بينها
            var LEAD = .08, out = [], k = 0, st = ln.start, prevE = ln.start;
            var startOf = function(j) {
                if (kept[j]) return kept[j].s;
                // تقدير: بين أقرب كلمة معروفة قبل وبعد، بنسبة الحروف
                var a = j - 1, b = j + 1;
                while (a >= 0 && !kept[a]) a--;
                while (b < kept.length && !kept[b]) b++;
                var ta = a >= 0 ? kept[a].e : ln.start, tb = b < kept.length ? kept[b].s : ln.end;
                var len = function(x) { return String(words[x] || "").length + 1 }, tot = 0, part = 0;
                for (var x = a + 1; x < b; x++) tot += len(x), x < j && (part += len(x));
                return ta + (tb - ta) * (tot ? part / tot : .5)
            };
            for (var ci = 0; ci < chunks.length; ci++) {
                var nW = chunks[ci].reduce(function(n1, a1) { return n1 + a1.length }, 0);
                if (ci > 0) {
                    var cs = startOf(k) - LEAD;
                    var pk = k - 1; while (pk >= 0 && !kept[pk]) pk--;
                    pk >= 0 && (cs = Math.max(cs, Math.min(kept[pk].e, startOf(k))));
                    cs = Math.max(st + .35, Math.min(ln.end - .35, cs));
                    if (!(cs > st)) return null;
                    out.push({ s: st, e: cs }), st = cs
                }
                k += nW
            }
            out.push({ s: st, e: ln.end });
            return out.every(function(o) { return o.e - o.s >= .3 }) ? out : null
        }

        function pushLineCues(ln) {
            if (ln.end <= 0) return;
            if (ln.start < 0) ln.start = 0;
            var end = ln.end;
            if (!(end > ln.start)) return;
            // الكلمات بعلامات ترقيمها (عشان نفضّل القص بعد «،» و«.») — التنظيف بيصير على كل قطعة
            var words = String(ln.text || "").split(/\s+/).filter(function(w) { return cleanPunct(w) });
            if (!words.length) return;
            // one full translated sentence per script line reads better broken into a few short, timed phrases
            // rather than one long caption cue sitting on screen for the whole span. Cap by word count AND
            // character count (whichever hits first) so a chunk is less likely to wrap to a second line —
            // but never split a known multi-word phrase (country/org/person names) across two chunks.
            // تقسيم ذكي (sbChunkAtoms): أفضل قسمة للجملة كلها مش أول ما يمتلي السطر
            // سطر واحد قصير ضمن المنطقة الآمنة بالفريم الطولي (34 حرف كان يطلع برّا). القيمة: sb.qmaxc
            // وأسطر السكربت نفسها (المحرر بيكسر الجملة بسطر جديد) = نقاط قص إجبارية: «وثانيا بالطبع» | «وقف أي نوع…»
            var QMX = Math.max(12, Math.min(40, parseInt(p("sb.qmaxc", "24"), 10) || 24)),
                qOpt = { maxChars: QMX, maxWords: Math.max(3, Math.round(QMX / 4.6)), target: Math.round(QMX * .72) },
                parts = ln.parts && ln.parts.length > 1 ? ln.parts : [ln.text],
                atoms = atomizeWords(words), chunks = [];
            parts.forEach(function(pt) {
                var pw = String(pt || "").split(/\s+/).filter(function(w0) { return cleanPunct(w0) });
                pw.length && (chunks = chunks.concat(sbChunkAtoms(atomizeWords(pw), qOpt)))
            });
            chunks.length || (chunks = [
                [words]
            ]);
            var chLen = function(ca) { return ca.reduce(function(n2, a2) { return n2 + a2.join(" ").replace(/[ً-ْٰـ،,.؛;:!?؟"«»]/g, "").length + 1 }, 0) },
                totalWords = chunks.reduce(function(n2, ca) { return n2 + chLen(ca) }, 0) || 1,
                tcur = ln.start;
            // أي قطعة بتبلّش جملة جديدة من السكربت (سطر جديد عند المحرر)
            var newPart = [];
            parts.forEach(function(pt, pk) {
                var pw = String(pt || "").split(/\s+/).filter(function(w0) { return cleanPunct(w0) });
                if (!pw.length) return;
                var nC = sbChunkAtoms(atomizeWords(pw), qOpt).length;
                for (var ci0 = 0; ci0 < nC; ci0++) newPart.push(ci0 === 0 && pk > 0);
            });
            newPart.length !== chunks.length && (newPart = chunks.map(function() { return !1 }));
            // كل كلمة من الجملة معروف وقتها (ضيف عربي: Whisper/MMS، أجنبي: Gemini) ← كل كابشن بيبلّش مع أول كلمة فيه بالظبط
            if (ln.wt && chunks.length > 1) {
                var placedW = sbChunksFromWt(ln, chunks, words);
                if (placedW) {
                    placedW.forEach(function(pc, idx) {
                        cues.push({ start: pc.s, end: pc.e, spk: ln.spk || "", how: ln.how, sb: 0 === idx || newPart[idx], text: cleanPunct(chunks[idx].map(function(a) { return a.join(" ") }).join(" ")) })
                    });
                    return
                }
            }
            // كلمات الضيف معروفة: كل سبتايتل بيبلّش مع أول كلمة بيحكيها فيه (مش بنسبة الحروف ولا بنص السكتة)
            if (qWords && chunks.length) {
                var placed = sbPlaceChunks(ln.start, end, chunks.map(chLen), newPart, qWords);
                if (placed) {
                    placed.forEach(function(pc, idx) {
                        cues.push({ start: pc.s, end: pc.e, spk: ln.spk || "", how: ln.how, sb: 0 === idx || newPart[idx], text: cleanPunct(chunks[idx].map(function(a) { return a.join(" ") }).join(" ")) })
                    });
                    return
                }
            }
            chunks.forEach(function(chunkAtoms, idx) {
                var chunkWords = chLen(chunkAtoms),
                    share = chunkWords / totalWords,
                    cStart = tcur,
                    isLast = idx === chunks.length - 1,
                    cEnd = isLast ? end : Math.min(end, tcur + (end - ln.start) * share);
                var spkKey = ln.spk || "";
                isLast || (cEnd = Math.min(end - .15, Math.max(cStart + .3, snapToPause(cEnd, !1)))), cEnd <= cStart && (cEnd = cStart + .4), tcur = cEnd, cues.push({
                    start: cStart,
                    end: cEnd,
                    spk: spkKey,
                    how: ln.how,
                    sb: 0 === idx || newPart[idx],
                    text: cleanPunct(chunkAtoms.map(function(a) {
                        return a.join(" ")
                    }).join(" "))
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
            // الجملة لازم تبلش جوّا مقطع؛ نهايتها ما بتطلع برّا نفس المقطع
            var sk = segAt(ln0.start);
            if (sk < 0) {
                // بدايتها بفراغ بين مقطعين (أو قبل الأول) بس آخرها جوّا مقطع — منبلّشها من أول هالمقطع
                for (var k2 = 0; k2 < segs.length; k2++) if (segs[k2].from > ln0.start && segs[k2].from < rawEnd) { sk = k2; break }
                if (sk < 0) return
            }
            var sg = segs[sk],
                ln = {
                    start: sg.at + Math.max(0, ln0.start - sg.from),
                    end: sg.at + Math.min(sg.to - sg.from, rawEnd - sg.from),
                    text: ln0.text,
                    parts: ln0.parts,
                    spk: ln0.spk || "",
                    wt: ln0.wt ? ln0.wt.map(function(w0) { if (!w0) return null; var a0 = mapT(w0.s), b0 = mapT(w0.e); return null == a0 || null == b0 ? null : { s: a0, e: b0 } }) : null
                };
            if (!(ln.end > ln.start)) return;
            pushLineCues(ln)
        });
        // تصحيح أخير من الصوت: سبتايتل بادئ جوّا سكتة بيستنى لحد ما يرجع الحكي؛ وبداية جملة جديدة بادئة على
        // شوية نفَس/صوت قصير قبل كلام حقيقي بعد سكتة واضحة ← على بداية هالكلام. (ما منقدّم أي سبتايتل لورا أبداً)
        // ✂ القصّة بين كابشنين على حد جملة/فاصلة/سكتة بكلام الضيف إذا قريب (مش قبل آخر كلمة بالجملة ولا بعد «and Mayor»)
        try {
            cues.sort(function(a2, b2) { return a2.start - b2.start });
            var nCut = qWords ? SubQuote.snapCuts(cues, qWords, { minDur: .8 }) : 0;
            nCut && f("✂ زحت " + nCut + " قصّة بين كابشنين لنهاية الجملة/الفاصلة بكلام الضيف.", "ok")
        } catch (eCut) { console.log("[snapCuts]", eCut) }
        // ⏱ كابشن ما بينقرا: أقل من ٠.٨ ث، أو كلمة لحالها («ومن»، «والخطيرة») ← بيندمج مع جاره بنفس الجملة إذا الطول بيسمح،
        // وإلا بياخد وقت من جاره الأطول. (السبب: الربط بالكلمات ممكن يحشر الكابشن بين كلمتين قراب)
        try {
            var MINC = .8, QMXm = Math.max(12, Math.min(40, parseInt(p("sb.qmaxc", "24"), 10) || 24)) + 8,
                cLen = function(t) { return String(t || "").replace(/[ً-ْٰـ]/g, "").length },
                nW = function(t) { return String(t || "").split(/\s+/).filter(Boolean).length },
                nMg = 0, nSt = 0;
            cues.sort(function(a2, b2) { return a2.start - b2.start });
            for (var mi = 0; mi < cues.length; mi++) {
                var cu = cues[mi], du = cu.end - cu.start;
                if (du >= MINC && nW(cu.text) > 1) continue;
                // الجار اللي بنفس الجملة: اللي قبله (إذا هاد مش بداية جملة) أو اللي بعده (إذا هو مش بداية جملة)
                var pv = mi > 0 && !cu.sb && cues[mi - 1].spk === cu.spk ? cues[mi - 1] : null,
                    nx = mi + 1 < cues.length && !cues[mi + 1].sb && cues[mi + 1].spk === cu.spk ? cues[mi + 1] : null,
                    pOk = pv && cLen(pv.text) + 1 + cLen(cu.text) <= QMXm, nOk = nx && cLen(cu.text) + 1 + cLen(nx.text) <= QMXm,
                    // كابشن بيخلص بكلمة ربط («ومن»، «في»، «ثم») مكانه مع اللي بعده؛ وكابشن بيبلّش بصفة/مضاف إليه مكانه مع اللي قبله
                    lastW = String(cu.text).trim().split(/\s+/).pop().replace(/[إأآ]/g, "ا"),
                    FWD = /^(و|ف)?(من|في|على|عن|الى|مع|ثم|او|لكن|بل|حتى|منذ|بين|ضد|حول|عند|لدى|ان|التي|الذي|الذين|هو|هي|قد|لقد|كما|بعد|قبل|خلال)$/,
                    endW = function(t) { return String(t).trim().split(/\s+/).pop().replace(/[إأآ]/g, "ا") },
                    fwd = FWD.test(lastW),
                    // الجار اللي بعده كلمة ربط لحالها رح يروح لقدّام — ما منلزق فيه
                    nOk = nOk && !(nW(nx.text) === 1 && FWD.test(endW(nx.text))),
                    tgt = pOk && nOk ? (fwd ? "n" : cLen(pv.text) <= cLen(nx.text) ? "p" : "n") : pOk && !(fwd && nx) ? "p" : nOk ? "n" : pOk ? "p" : "";
                if ("p" === tgt) { pv.text = pv.text + " " + cu.text, pv.end = cu.end, cues.splice(mi, 1), mi -= 2, nMg++; mi < -1 && (mi = -1); continue }
                if ("n" === tgt) { nx.text = cu.text + " " + nx.text, nx.start = cu.start, nx.sb = cu.sb, cues.splice(mi, 1), mi--, nMg++; continue }
                if (du >= MINC) continue;
                // ما بينفع يندمج: بياخد وقت من الجار الأطول (بدون ما ينزل الجار تحت الحد)
                var need = MINC - du, L0 = mi > 0 ? cues[mi - 1] : null, R0 = mi + 1 < cues.length ? cues[mi + 1] : null,
                    lSp = L0 && Math.abs(L0.end - cu.start) < .05 ? Math.max(0, L0.end - L0.start - MINC) : 0,
                    rSp = R0 && Math.abs(R0.start - cu.end) < .05 ? Math.max(0, R0.end - R0.start - MINC) : 0;
                if (lSp + rSp <= 0) continue;
                var tR = Math.min(rSp, need * (rSp >= lSp ? .7 : .3)), tL = Math.min(lSp, need - tR);
                tR = Math.min(rSp, need - tL);
                tL > 0 && (L0.end -= tL, cu.start -= tL), tR > 0 && (R0.start += tR, cu.end += tR), nSt++
            }
            // آخر كابشن بيضل لآخر الفيديو (إذا الفرق ≤ ٢.٥ ث) — ما بيختفي قبل ما يخلص الكادر
            var lastC = cues[cues.length - 1];
            lastC && dur && dur > lastC.end && dur - lastC.end <= 2.5 && (lastC.end = dur);
            (nMg || nSt) && f("⏱ " + (nMg ? "دمجت " + nMg + " كابشن قصير/كلمة لحالها مع جاره" : "") + (nMg && nSt ? " · " : "") + (nSt ? "طوّلت " + nSt + " كابشن ليصير بينقرا (من وقت جاره)" : "") + ".", "ok")
        } catch (eMg) { console.log("[merge]", eMg) }
        if (qVad && cues.length) try {
            var vs = qVad.map(function(v) { return { s: mapT(v.s), e: mapT(v.e) } }).filter(function(v) { return null != v.s && null != v.e && v.e > v.s }).sort(function(x, y) { return x.s - y.s });
            var LEADV = .1, movedV = 0;
            var inSp = function(t) { return vs.some(function(v) { return t >= v.s && t < v.e }) };
            var voiced = function(t0, t1) { var acc = 0; vs.forEach(function(v) { acc += Math.max(0, Math.min(t1, v.e) - Math.max(t0, v.s)) }); return acc };
            cues.sort(function(x, y) { return x.start - y.start });
            cues.forEach(function(cq, ix) {
                var t = cq.start, cand = t, k;
                if (!inSp(t)) for (k = 0; k < vs.length; k++) if (vs[k].s > t) { vs[k].s - t <= 2 && (cand = vs[k].s - LEADV); break }
                if (cq.sb) for (k = 1; k < vs.length; k++) {
                    if (vs[k].s <= t) continue;
                    if (vs[k].s - t > 1.8) break;
                    if (vs[k].s - vs[k - 1].e >= .3 && voiced(t, vs[k].s) < .4) { cand = Math.max(cand, vs[k].s - LEADV); break }
                }
                var lim = Math.min(cq.end - .3, ix + 1 < cues.length ? cues[ix + 1].start - .3 : 1e9);
                cand > t + .02 && cand <= lim && (cq.start = cand, movedV++)
            });
            movedV && f("ضبطت بداية " + movedV + " سبتايتل على رجوع الكلام الفعلي بالصوت (بعد السكتات).", "ok")
        } catch (eSnap) {}
        // حارس: كل كلمة بالكابشنات لازم تكون من السكربت نفسه (الأدوات بتحدد الأوقات بس، ما بتكتب نص)
        try {
            var scrW = {}, nW0 = function(w) { return normAr(cleanPunct(String(w || ""))).replace(/[^\u0600-\u06FFA-Za-z0-9]/g, "") };
            [].concat(q.lines || [], c.quote && c.quote.lines || []).forEach(function(l) { String(l && l.text || "").split(/\s+/).forEach(function(w) { var k = nW0(w); k && (scrW[k] = 1) }) });
            JSON.stringify(c.quote || {}).split(/[\s"\\]+/).forEach(function(w) { var k = nW0(w); k && (scrW[k] = 1) });
            var extra = [];
            cues.forEach(function(cq) { String(cq.text || "").split(/\s+/).forEach(function(w) { var k = nW0(w); k && !scrW[k] && extra.indexOf(w) < 0 && extra.push(w) }) });
            extra.length && f("⚠ في كلمات بالكابشنات مش موجودة بالسكربت: " + extra.slice(0, 10).join("، ") + " — بلّغني فيها.", "w")
        } catch (xG) {}
        if (!cues.length) return await setIO(), bst.textContent = "تم وضع الفيديو. ما في أسطر ترجمة صالحة للتراك.", void f("ما في أسطر ترجمة بحدود الفيديو المقصوص لأبنيها كتراك كابشن.", "w");
        // 🔎 المراجعة قبل التطبيق: كل كابشن فيه شك (توقيت غريب، ما انربط، المحركين اختلفوا) بيطلع بقائمة — إنت بتقرر تكمّل أو توقف
        if (!MV && "0" !== p("sb.qReview", "1")) try {
            var rvVad = (qVad || []).map(function(v) { return { s: mapT(v.s), e: mapT(v.e) } }).filter(function(v) { return null != v.s && null != v.e && v.e > v.s }),
                rvD = (qEarDoubts || []).map(function(d) { return { s: mapT(d.s), e: mapT(d.e), why: d.why, w: d.w, q: d.q } }).filter(function(d) { return null != d.s && null != d.e }),
                rvC = cues.slice().sort(function(a2, b2) { return a2.start - b2.start }),
                rv = SubQuote.reviewCues(rvC, rvD, rvVad);
            if (rv.length) {
                f("🔎 المراجعة: " + rv.length + " من " + rvC.length + " كابشن بدهم نظرة.", "w");
                if (!await sbQuoteReview(rv, rvC.length)) return bst.textContent = "وقّفت قبل التطبيق — ما انحط إشي.", void await setIO()
            } else f("🔎 المراجعة: كل الكابشنات (" + rvC.length + ") توقيتها ونصها تمام.", "ok")
        } catch (rvE) { console.log("[review]", rvE) }
        if (!await ensureSeq("بناء تراك الترجمة")) return;
        // السبتايتل بموقرت السبتايتل تبع الفيديوغراف (AJ_Subtitle): الضيف الأساسي (أكتر جمل بالسكربت) أبيض،
        // وأي ضيف تاني (جمله أقل) أصفر. لو الموقرت مش موجود بالمكتبة منرجع لتراك الكابشن متل قبل.
        var capW = w(p("sb.capmg", "")), capY = w(p("sb.capmg2", "")) || capW;
        if (capW) {
            var spkCount = {};
            q.lines.forEach(function(l) { var k = l.spk || ""; spkCount[k] = (spkCount[k] || 0) + 1 });
            // الجمل بدون اسم متحدث = الضيف الأساسي اللي بالعنوان
            q.guestName && spkCount[q.guestName] && (spkCount[q.guestName] += spkCount[""] || 0, delete spkCount[""]);
            var mainSpk = Object.keys(spkCount).sort(function(a2, b2) { return spkCount[b2] - spkCount[a2] })[0] || "",
                isY = function(k) { k = k || ""; q.guestName && "" === k && spkCount[q.guestName] != null && (k = q.guestName); return k !== mainSpk };
            // الأبيض اللي ثبّته المحرر بقائمة «أسطر الترجمة» (نفس حساب القائمة بالظبط، مش الأكتر عددًا هلق)
            null != q.whiteKey && (mainSpk = q.whiteKey, isY = function(k) { k = k || ""; q.guestName && "" === k && (k = q.guestName); return k !== mainSpk });
            var
                capItem = function(cq) {
                    var yel = isY(cq.spk), ci = xt(capW), mg, mn;
                    if (ci >= 0) mg = capW, mn = capW.menus.map(function(t, e2) { return e2 === ci ? yel ? 1 : 0 : Math.max(0, (parseInt(t.def, 10) || 1) - 1) });
                    else mg = yel ? capY : capW, mn = A(mg, 1);
                    return {
                        path: mg.file, label: _(mg, yel ? "capy" : "capw"), mname: mg.name, name: yel ? "Sub-Int" : "Sub",
                        start: cq.start, end: cq.end, lines: [cleanPunct(cq.text)], menus: mn,
                        menuNames: mg.menus.map(function(t) { return t.label }), textNames: mg.texts.map(function(t) { return t.label })
                    }
                },
                capItems = cues.slice().sort(function(a2, b2) { return a2.start - b2.start }).map(capItem);
            // 🧠 تقديم/تأخير تعلّمته من تعديلاتك
            var lLead = sbLearnLead();
            lLead && capItems.forEach(function(ci2, k2) { var ns = Math.max(k2 ? capItems[k2 - 1].start + .1 : 0, ci2.start + lLead); ns < ci2.end - .2 && (ci2.start = ns) });
            // ملاصقة: كل سبتايتل بيخلص بالظبط وين بيبلّش اللي بعده — بدون أي فراغ
            for (var gq = 0; gq + 1 < capItems.length; gq++) {
                var gp = capItems[gq + 1].start - capItems[gq].end;
                gp > 0 && (capItems[gq].end = capItems[gq + 1].start), capItems[gq].end > capItems[gq + 1].start && (capItems[gq].end = capItems[gq + 1].start)
            }
            // تراك فاضي فوق الفيديو والجرافيكس (ما منكتب فوق شي موجود)
            var capTrk = ttrack;
            try { var lyq = await m("sb_layout", 1, 0, dur); lyq && lyq.ok && lyq.tracks && lyq.tracks[0] && (capTrk = lyq.tracks[0]) } catch (t) {}
            bst.textContent = "أنزّل السبتايتل بموقرت " + capW.name + "…";
            var cr = await m("sb_placeAll", capItems, capTrk),
                cOk = cr && cr.ok && cr.results ? cr.results.filter(function(t) { return t.ok }).length : 0,
                nY = capItems.filter(function(t) { return "Sub-Int" === t.name }).length;
            if (cr && cr.ok) try { await m("sb_labelClips", cr.track, capItems.map(function(t) { return { start: t.start, label: t.label } })) } catch (t) {}
            // 🧠 نسخة من الكابشنات زي ما عملناها — عشان «تعلّم من تعديلي» يقارن معها
            if (cr && cr.ok) try { var lsq = await m("sb_activeSeq"); lsq && lsq.ok && sbLearnSnap(lsq.id, capItems.map(function(t) { return { s: t.start, e: t.end, t: t.lines[0] } }), [capW.name, capY.name], "undefined" != typeof srcW && srcW && srcW.map ? srcW.map(function(x) { return [x.t, Math.round(x.s * 1e3) / 1e3] }) : null) } catch (t) {}
            f("نزّلت " + cOk + " من " + capItems.length + " سبتايتل بموقرت «" + capW.name + "» على V" + (cr && cr.track || capTrk) + (nY ? " — " + (capItems.length - nY) + " أبيض (" + (mainSpk || q.guestName || "الضيف") + ") و" + nY + " أصفر (" + Object.keys(spkCount).filter(function(k) { return k !== mainSpk }).map(function(k) { return k || "بدون اسم" }).join("، ") + ")" : " (أبيض)") + "." + (cr && cr.error ? " خطأ: " + cr.error : ""), cOk === capItems.length ? "ok" : cOk ? "w" : "e");
            return bst.textContent = "تم ✓ (فيديو + " + cOk + " سبتايتل)", void await setIO()
        }
        f("ما لقيت موقرت السبتايتل (AJ_Subtitle) بمكتبتك — رح أنزّل الترجمة كتراك كابشن متل قبل.", "w");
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
        e.writeFileSync(srtPath, "﻿" + sbQuotes(SubSplit.toSrt(srtCues, fps)), "utf8");
        var br = await m("sb_build", [{
            name: "ترجمة الاقتباس",
            path: srtPath
        }]);
        if (!br || !br.ok) return bst.textContent = "تعذّر بناء تراك الكابشن.", void f("تعذّر بناء تراك الكابشن: " + (br && br.error || "غير معروف"), "e");
        (br.results || []).forEach(function(t) {
            t.ok ? f("تم إنشاء تراك كابشن الترجمة (" + cues.length + " سطر). حدّد الستايل من لوحة Captions بالبريمير.", "ok") : f("تعذّر إنشاء تراك الكابشن: " + (t.error || "ملف SRT موجود في فولدر Subtitles بالمشروع، اسحبه للتايم لاين يدوياً إن لزم.") + " — المسار: " + srtPath, "e")
        }), bst.textContent = "تم ✓ (فيديو + تراك كابشن ترجمة)", await setIO()
    }
    // زر «🗑️ حذف النصوص» للفيديوغراف: بيمسح السكربت ورابط المستند والجدول والروابط والسجل (الصوت بيضل)
    !function() {
        var al = i("align"), row = al && al.closest(".actions");
        if (!row || document.getElementById("vg-clear")) return;
        var btn = document.createElement("button");
        btn.type = "button", btn.id = "vg-clear", btn.className = "link", btn.textContent = "🗑️ حذف النصوص", row.appendChild(btn);
        btn.onclick = function() {
            try { VG.on && vgChromeStop() } catch (x) {}
            sbRawTableHide("text"), i("text") && (i("text").value = ""), i("gdoc-url") && (i("gdoc-url").value = ""), i("gdoc-state") && (i("gdoc-state").textContent = "");
            VG.links = [], VG.btn = {}, Jt("");
            ["script-info", "align-state"].forEach(function(id) { i(id) && (i(id).textContent = "") }), i("script-info") && (i("script-info").hidden = !0);
            var logEl = i("log");
            logEl && (logEl.innerHTML = "")
        }
    }();
    // زر «🗑️ حذف النصوص» للاقتباس (نفس زر الخام): بيمسح السكربت وكل الحقول المستخرجة وحالة التنزيل وصندوق السجل تحت
    !function() {
        var pb = i("q-parse"), row = pb && pb.closest(".actions");
        if (!row || document.getElementById("q-clear")) return;
        var btn = document.createElement("button");
        btn.type = "button", btn.id = "q-clear", btn.className = "link", btn.textContent = "🗑️ حذف النصوص", row.appendChild(btn);
        btn.onclick = function() {
            ["q-text", "q-url", "q-title", "q-source", "q-location", "q-gname", "q-gtitle", "q-vfile"].forEach(function(id) { i(id) && (i(id).value = "") }); sbRawTableHide("q-text");
            i("q-lines") && (i("q-lines").innerHTML = ""), i("q-n") && (i("q-n").textContent = "0");
            ["q-state", "q-bstate"].forEach(function(id) { i(id) && (i(id).textContent = "") });
            i("q-st2") && (i("q-st2").hidden = !0), i("q-st3") && (i("q-st3").hidden = !0);
            var dl = i("q-dlst");
            dl && dl.parentNode && dl.parentNode.remove();
            c.quote = null, c.quoteVideo = null, c.quoteDl = null, c.quoteBuildWaiting = !1;
            var logEl = i("log");
            logEl && (logEl.innerHTML = "")
        }
    }();
    // نافذة المراجعة قبل التطبيق (بترجع true = طبّق، false = وقّف)
    function sbQuoteReview(items, total) {
        return new Promise(function(done) {
            var tc = function(t) { t = Math.max(0, t || 0); var m0 = Math.floor(t / 60), s0 = t - 60 * m0; return m0 + ":" + (s0 < 10 ? "0" : "") + s0.toFixed(1) };
            var ov = document.createElement("div");
            ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:99999;display:flex;align-items:center;justify-content:center;direction:rtl";
            var bx = document.createElement("div");
            bx.style.cssText = "background:#1e1f24;color:#eee;border:1px solid #3a3b44;border-radius:10px;padding:14px;width:92%;max-height:82vh;display:flex;flex-direction:column;gap:10px;font-size:12px";
            bx.innerHTML = '<div style="font-size:14px;font-weight:700">🔎 مراجعة قبل التطبيق</div><div style="color:#bbb">' + items.length + " من " + total + ' كابشن فيهم إشي بدّه نظرة. باقي الكابشنات تمام.</div><div id="qrv-list" style="overflow:auto;display:flex;flex-direction:column;gap:6px"></div><div style="display:flex;gap:8px;justify-content:flex-start"><button type="button" class="pill" id="qrv-ok" style="background:#2f7d4f;color:#fff">✓ طبّق هيك</button><button type="button" class="pill" id="qrv-no">✕ وقّف (بدي أعدّل)</button></div>';
            var L = bx.querySelector("#qrv-list");
            items.forEach(function(it) {
                var d = document.createElement("div");
                d.style.cssText = "border:1px solid #33343c;border-radius:6px;padding:6px 8px;background:#26272e";
                var t1 = document.createElement("div");
                t1.style.cssText = "display:flex;gap:8px;align-items:baseline";
                t1.innerHTML = '<span style="color:#8ab4f8;font-family:monospace;direction:ltr">' + tc(it.start) + " → " + tc(it.end) + "</span>";
                var tx = document.createElement("span");
                tx.textContent = it.text, t1.appendChild(tx), d.appendChild(t1);
                it.why.forEach(function(w0) { var z = document.createElement("div"); z.style.cssText = "color:#f0c674;margin-top:2px"; z.textContent = "• " + w0; d.appendChild(z) });
                L.appendChild(d)
            });
            ov.appendChild(bx), document.body.appendChild(ov);
            var fin = function(v) { ov.remove(), done(v) };
            bx.querySelector("#qrv-ok").onclick = function() { fin(!0) }, bx.querySelector("#qrv-no").onclick = function() { fin(!1) }
        })
    }
    // حالة محرك التعرّف على الكلام بقسم الاقتباس: منزّل ← بيكمّل؛ مش منزّل ← زر تنزيل
    function sbQuoteEngineUi() {
        var lab = i("q-pause-align") && i("q-pause-align").closest("label");
        if (!lab) return;
        lab.lastChild && 3 === lab.lastChild.nodeType && (lab.lastChild.textContent = " طابق الترجمة العربية مع كلام الضيف الفعلي (المحرك بيسمع الفيديو بلغته الأصلية، والترجمة من السكربت)");
        var row = i("q-engine");
        row || (row = document.createElement("div"), row.id = "q-engine", row.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12px;margin:4px 0 8px", lab.parentNode.insertBefore(row, lab.nextSibling));
        var ok = !!K(), model = r.join(n.homedir(), ".cache", "huggingface", "hub", "models--mlx-community--whisper-large-v3-mlx");
        row.innerHTML = ok ? '<span style="color:#7bd88f">✔ محرك التعرّف على الكلام منزّل' + (e.existsSync(model) ? "" : " (أول استعمال بينزّل نموذج اللغة ~3 جيجا)") + "</span>" : '<span style="color:#ffb347">⚠️ محرك التعرّف على الكلام مش منزّل — بدونه الترجمة بتنزل على توقيت السكربت</span><button id="q-engine-install" class="pill" type="button" style="background:#ffb347;color:var(--card2)">⬇️ تنزيل المحرك</button>';
        ok || (i("q-engine-install").onclick = async function() {
            this.disabled = !0, this.textContent = "جاري التنزيل… (دقائق)";
            await yt(tt);
            sbQuoteEngineUi()
        })
    }
    setTimeout(sbQuoteEngineUi, 0);
    i("q-build") && (i("q-build").onclick = function() {
        yt(sbQuoteBuild)
    });
    i("q-geminikey") && (i("q-geminikey").value = p("sb.geminikey", ""), i("q-geminikey").onchange = function() {
        h("sb.geminikey", this.value.trim())
    });
    // موديل محفوظ مش بالقائمة (مثلاً لقاه الفحص التلقائي بحساب المستخدم): منضيفه عشان ما يرجع للأول
    i("q-geminimodel") && p("sb.geminimodel", "") && ![].some.call(i("q-geminimodel").options, function(o) { return o.value === p("sb.geminimodel", "") }) && i("q-geminimodel").appendChild(new Option(p("sb.geminimodel", ""), p("sb.geminimodel", "")));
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

    // طلب نصّي لـ Gemini (رد JSON)، مع إعادة المحاولة لما يكون مزدحم
    var sbQKeep = [];
    async function sbGeminiText(key, prompt, onProg, forceModel, plain) {
        var model = (forceModel || i("q-geminimodel") && i("q-geminimodel").value || p("sb.geminimodel", "") || "gemini-3.8-flash").trim(),
            url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(model) + ":streamGenerateContent?alt=sse&key=" + encodeURIComponent(key),
            body = { contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0, responseMimeType: "application/json" } },
            resp = null, t0 = Date.now();
        // الربط مهمة بسيطة: «التفكير» الطويل بالموديلات الجديدة كان ياخد أكتر من دقيقتين ويخلّص المهلة.
        // منطلب أقل تفكير ممكن حسب نوع الموديل، وإذا الموديل ما قبل الإعداد منبعت بدونه.
        var tc = /2\.5-flash/i.test(model) ? { thinkingBudget: 0 } : /2\.5-pro/i.test(model) ? { thinkingBudget: 128 } : /gemini-([3-9]|\d\d)/i.test(model) ? { thinkingLevel: "low" } : null;
        tc && (body.generationConfig.thinkingConfig = tc);
        plain && (body.generationConfig = { temperature: 0 }); // محاولة تانية بأبسط إعدادات
        for (var at = 0; at < 3; at++) {
            // بنستقبل الرد وهو بينكتب (stream): المهلة على السكوت (٦٠ ث بلا ولا حرف)، مش على طول الرد كله
            resp = await sbHttpsPostSSE(url, body, 6e4, 3e5, onProg, model);
            if (400 === resp.status && body.generationConfig.thinkingConfig && /think/i.test(resp.body || "")) { delete body.generationConfig.thinkingConfig, at--; continue }
            if (resp.status !== 503 && resp.status !== 429) break;
            at < 2 && await new Promise(function(res) { setTimeout(res, [3000, 8000][at]) })
        }
        if (resp.status < 200 || resp.status >= 300) throw new Error("Gemini (" + model + ") رد " + resp.status + ": " + String(resp.body || "").slice(0, 160));
        console.log("[gemini] " + model + " " + ((Date.now() - t0) / 1e3).toFixed(1) + "s, " + resp.text.length + " chars");
        return resp.text
    }
    // اختيار تلقائي لأحسن موديل Gemini شغّال على حساب المستخدم: بنجيب قائمة موديلات حسابه، ومنجرّب
    // الأحسن مع بعض (طلب صغير «ok»)، ومنختار أعلى واحد بالترتيب ردّ. Flash أول (أسرع)، الأحدث قبل الأقدم،
    // والثابت قبل التجريبي. النتيجة بتنحفظ ٦ ساعات (sb.geminiAuto) عشان ما نعيد الفحص كل اقتباس.
    async function sbGeminiPick(key, exclude, onStep) {
        var base = "https://generativelanguage.googleapis.com/v1beta/", notes = [];
        var L = await new Promise(function(res) {
            var rq = require("https").get(base + "models?pageSize=200&key=" + encodeURIComponent(key), { timeout: 2e4 }, function(r) { var d = ""; r.setEncoding("utf8"), r.on("data", function(c0) { d += c0 }), r.on("end", function() { res({ status: r.statusCode, body: d }) }) });
            rq.on("timeout", function() { rq.destroy(), res({ status: 0, body: "" }) }), rq.on("error", function(e) { res({ status: -1, body: String(e.message) }) })
        });
        if (L.status !== 200) return { model: "", notes: [L.status === 0 ? "جوجل ما رد على قائمة الموديلات خلال 20 ث" : L.status === 400 || L.status === 403 ? "المفتاح مرفوض (" + L.status + "): " + String(L.body).replace(/\s+/g, " ").slice(0, 140) : "قائمة الموديلات رجّعت " + L.status] };
        var names = [];
        try { names = (JSON.parse(L.body).models || []).filter(function(m) { return (m.supportedGenerationMethods || []).indexOf("generateContent") > -1 }).map(function(m) { return String(m.name).replace(/^models\//, "") }) } catch (x) {}
        var ver = function(n) { return parseFloat((/gemini-(\d+(?:\.\d+)?)/.exec(n) || [])[1]) || 0 },
            score = function(n) { return (/flash/i.test(n) ? 1e3 : /pro/i.test(n) ? 0 : -1e3) + ver(n) * 10 - (/lite/i.test(n) ? 3 : 0) - (/preview|exp/i.test(n) ? 5 : 0) - (/\d{3,}$|-\d{2}-\d{2}$/.test(n) ? 1 : 0) };
        var cands = names.filter(function(n) { return /^gemini-/i.test(n) && (exclude || []).indexOf(n) < 0 && !/image|tts|audio|live|embed|vision|thinking|native|computer|robotics|learnlm|nano/i.test(n) })
            .sort(function(a, b) { return score(b) - score(a) || a.length - b.length }).slice(0, 8);
        notes.push("بحسابك " + names.length + " موديل، جرّبت: " + cands.join("، "));
        if (!cands.length) return { model: "", notes: notes };
        onStep && onStep(cands.length);
        // كلهم مع بعض. أول ما يرد واحد منستنى ٣ ثواني بالكتير لعل يرد واحد أحسن منه بالترتيب، وبعدين منختار
        var res = cands.map(function() { return null });
        await new Promise(function(done) {
            var grace = null, left = cands.length, fin = function() { clearTimeout(grace), done() };
            setTimeout(fin, 26e3);
            cands.forEach(function(m, k) {
                var t0 = Date.now();
                sbHttpsPostJson(base + "models/" + encodeURIComponent(m) + ":generateContent?key=" + encodeURIComponent(key), { contents: [{ parts: [{ text: "Reply with: ok" }] }], generationConfig: { maxOutputTokens: 20 } }, 25e3)
                    .then(function(r) { return r.status === 200 ? { ok: 1, ms: Date.now() - t0 } : { err: "رد " + r.status } }, function() { return { err: "ما رد" } })
                    .then(function(r) {
                        res[k] = r, left--;
                        // كل اللي قبله بالترتيب خلصوا (فشلوا) وهو ردّ = هو الأحسن، خلص
                        var firstOk = res.findIndex(function(x) { return x && x.ok });
                        if (!left || firstOk > -1 && res.slice(0, firstOk).every(Boolean)) return fin();
                        firstOk > -1 && !grace && (grace = setTimeout(fin, 3e3))
                    })
            })
        });
        res = res.map(function(x) { return x || { err: "ما رد" } });
        var ok = cands.filter(function(m, k) { return res[k].ok });
        notes.push("ردّوا: " + (ok.length ? ok.map(function(m) { return m + " (" + (res[cands.indexOf(m)].ms / 1e3).toFixed(1) + " ث)" }).join("، ") : "ولا واحد"));
        var best = ok[0] || "";
        best && h("sb.geminiAuto", JSON.stringify({ m: best, t: Date.now() }));
        return { model: best, notes: notes }
    }
    // طلب Gemini بالبث (SSE): بنجمّع النص قطعة قطعة. idleMs = أقصى سكوت، maxMs = أقصى وقت كلي
    function sbHttpsPostSSE(url, bodyObj, idleMs, maxMs, onProg, model) {
        return new Promise(function(resolve, reject) {
            var done = !1, text = "", raw = "", buf = "", it = null, mt = null, t0 = Date.now();
            function finish(fn, arg) { done || (done = !0, clearTimeout(it), clearTimeout(mt), fn(arg)) }
            function fail(msg) { try { req.destroy() } catch (x) {} finish(reject, new Error(msg)) }
            window.__sbGemAbort = fail;
            function idle() { var ms = raw ? idleMs : Math.max(idleMs, 45e3); clearTimeout(it), it = setTimeout(function() { fail(text ? "Gemini (" + model + ") وقف بالنص (" + Math.round(idleMs / 1e3) + " ث بلا رد) بعد " + text.length + " حرف." : "Gemini (" + model + ") ما بلّش يرد خلال " + Math.round(Math.max(idleMs, 45e3) / 1e3) + " ث — الموديل مشغول أو بطيء الآن، جرّب موديل تاني (Flash أسرع).") }, ms) }
            var body = JSON.stringify(bodyObj), u = new URL(url),
                req = require("https").request({ hostname: u.hostname, path: u.pathname + u.search, method: "POST", headers: { "Content-Type": "application/json", "Content-Length": Buffer.byteLength(body) } }, function(res) {
                    res.setEncoding("utf8");
                    res.on("data", function(c) {
                        idle(), raw += c;
                        if (res.statusCode !== 200) return;
                        buf += c;
                        var ls = buf.split(/\r?\n/);
                        buf = ls.pop();
                        ls.forEach(function(ln) {
                            if (!/^data:/.test(ln)) return;
                            try {
                                var d = JSON.parse(ln.slice(5)), c0 = d && d.candidates && d.candidates[0];
                                c0 && c0.content && c0.content.parts && c0.content.parts.forEach(function(x) { x.thought || (text += x.text || "") })
                            } catch (x) {}
                        });
                        onProg && onProg(text.length, (Date.now() - t0) / 1e3)
                    });
                    res.on("end", function() { finish(resolve, { status: res.statusCode, body: raw, text: text }) });
                    res.on("error", function(e) { finish(reject, e) })
                });
            req.on("error", function(e) { finish(reject, e) });
            idle(), mt = setTimeout(function() { fail("Gemini (" + model + ") طوّل أكتر من " + Math.round(maxMs / 6e4) + " دقايق.") }, maxMs);
            req.write(body), req.end()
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
        if (vid && vid.multi) return st.textContent = "الفحص الذكي لسا بيشتغل على فيديو واحد بس.", void f("الفحص الذكي لسا مش مدعوم لاقتباس من كذا فيديو.", "w");
        if (!vid || !vid.path) return st.textContent = "ابنِ الاقتباس أولاً.", void f("اضغط «ابنِ الاقتباس على التايم لاين» أولاً عشان أعرف مسار الفيديو ومدى القص.", "w");
        if (!e.existsSync(vid.path)) return st.textContent = "ملف الفيديو غير موجود.", void f("ملف الفيديو غير موجود على القرص: " + vid.path, "e");
        out.textContent = "", st.textContent = "أستخرج الصوت…";
        var ff = ffFind() || "ffmpeg",
            wav = r.join(n.tmpdir(), "SubtitleBuilder_QuoteAI_" + Date.now() + ".wav");
        try {
            await new Promise(function(resolve, reject) {
                a.execFile(ff, ["-v", "error", "-y", "-i", vid.path, "-ss", String(vid.tFrom), "-to", String(vid.tTo), "-ac", "1", "-ar", "16000", "-f", "wav", wav], function(err) {
                    err ? reject(err) : resolve()
                })
            })
        } catch (err) {
            try { e.unlinkSync(wav) } catch (x) {}
            return st.textContent = "تعذّر استخراج الصوت.", void f("تعذّر استخراج الصوت عبر ffmpeg: " + String(err.message || err), "e")
        }
        st.textContent = "أرسل الصوت لـ Gemini… (ممكن تاخذ لحظات)";
        var b64;
        try {
            b64 = e.readFileSync(wav).toString("base64")
        } catch (err) {
            try { e.unlinkSync(wav) } catch (x) {}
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
                sbRawTableHide("q-text"), i("q-text") && (i("q-text").value = ""), i("q-url") && (i("q-url").value = ""), i("q-title") && (i("q-title").value = ""), i("q-source") && (i("q-source").value = ""), i("q-location") && (i("q-location").value = ""), i("q-gname") && (i("q-gname").value = ""), i("q-gtitle") && (i("q-gtitle").value = ""), i("q-vfile") && (i("q-vfile").value = ""), i("q-lines") && (i("q-lines").innerHTML = ""), i("q-n") && (i("q-n").textContent = "0"), i("q-state") && (i("q-state").textContent = ""), i("q-bstate") && (i("q-bstate").textContent = ""), i("q-st2") && (i("q-st2").hidden = !0), i("q-st3") && (i("q-st3").hidden = !0), c.quote = null, c.quoteVideo = null;
                return
            }
            sbRawTableHide("text"), i("text") && (i("text").value = ""), i("gdoc-url") && (i("gdoc-url").value = ""), Jt(""), Y(""), c.guests = [], c.placed = {}, c.capTrack = 0, c.fullBuilt = !1, c.fullCaps = !1, c.exAudio = null, c.extrasDone = !1, c.editHist = [], R(), G(), it(), ct(), ut()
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
                        sbRawTableHide("q-text"), i("q-text") && (i("q-text").value = picked.qtext || ""), picked.quote ? (c.quote = picked.quote, sbQuoteRender(picked.quote), i("q-state") && (i("q-state").textContent = "تم: " + (picked.quote.lines ? picked.quote.lines.length : 0) + " سطر ترجمة.")) : c.quote = null, applySettings(picked.settings), ee("quote"), f("استرجعت مشروع اقتباس سابق من السجلّ.", "ok");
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
// الاقتباس — «البناء على التايم لاين»: زر البناء لحاله، وتحته «بعد البناء» (خانات متساوية)، والقالب وتحديث القائمة بسطر،
// وكل أيقونة شرح جنب الخانة اللي بتشرحها
!function () {
    var tries = 0;
    (function fix() {
        var b = document.getElementById("q-build"), act = b && b.parentNode, sc = b && b.closest(".step-content");
        if (act && sc) {
            act.classList.add("q-actions");
            if (!act.querySelector(".q-after")) {
                var hd = document.createElement("span");
                hd.className = "tag q-after", hd.textContent = "بعد البناء";
                act.insertBefore(hd, b.nextSibling);
            }
            if (!document.getElementById("q-now") && document.getElementById("raw-now")) {
                var qn = document.createElement("button");
                qn.type = "button", qn.id = "q-now", qn.className = "pill danger", qn.textContent = "🔴 نسخة أحمر «الآن»";
                qn.title = "بينسخ السيكونس المفتوح باسمه + «الآن»، وبيلوّن العنوان أحمر وبيبدّل اللوقو لـ AJA Now";
                qn.onclick = function() { window.__sbNowExtra = ["AJ - Name"], document.getElementById("raw-now").click(), window.__sbNowExtra = null };
                act.appendChild(qn);
            }
            var tpl = document.getElementById("q-tpl"), tl = tpl && tpl.closest("label");
            tl && tl.classList.add("q-tplrow");
            // «راجع البيانات»: كل اسم فوق خانته، والخانات بعرض كامل فوق بعض
            var qt = document.getElementById("q-title"), rv = qt && qt.closest(".step-content");
            rv && rv.classList.add("q-review");
            // أيقونة شرح «نزّل الفيديو بنفسك…» كانت لحالها فوق ← جنب «اسم ملف الفيديو»، وأيقونة «العنوان بيستخدم موقرت…» ← جنب القالب
            var vf = document.getElementById("q-vfile"), vl = vf && vf.closest("label"), loose = sc.querySelector(":scope > .sb-i"), inV = vl && vl.querySelector(".sb-i");
            if (loose && vl && inV && tl && !sc.__sbIcons) {
                sc.__sbIcons = 1;
                var ref = document.getElementById("q-tpl-r");
                ref ? tl.insertBefore(inV, ref) : tl.appendChild(inV);
                vl.appendChild(loose);
            }
            if (sc.__sbIcons && act.querySelector(".q-after")) return;
        }
        ++tries < 40 && setTimeout(fix, 300)
    })()
}();

// الخام — «القوالب والبناء»: عنوان «بعد البناء» لمجموعة الأزرار الإضافية، وأيقونة الشرح جوّا زر «الآن» (الشرح عنه)
!function () {
    var tries = 0;
    (function fix() {
        var box = document.querySelector("#view-raw .actions-special");
        if (box) {
            var tag = box.querySelector(".tag");
            tag && /إجراء خاص/.test(tag.textContent) && (tag.textContent = "بعد البناء");
            var ic = box.querySelector(":scope > .sb-i"), now = document.getElementById("raw-now");
            if (ic && now) { now.appendChild(ic); return }
        }
        ++tries < 40 && setTimeout(fix, 300)
    })()
}();

!function () {
    try {
        // اسم الأداة بكل النسخ: DNR Creative، بنص الهيدر
        var h1 = document.querySelector("header h1");
        if (h1) h1.textContent = "DNR Creative", h1.setAttribute("dir", "ltr");
        // شرائح "الصوت / المطابقة / الموقرتات" مالها داعي بنسخة كيمو (خام بس) — نشيلها
        // بهاد النسخة تحديداً وما منأثر على النسخة الرسمية (reel/quote) يلي لسا محتاجتها.
        // شرائح الحالة (الصوت / المطابقة / الموقرتات) وزر الأدوات والنماذج بينتقلوا لتبويب «عام» بالإعدادات
        (function moveToSettings(tries) {
            var gen = document.querySelector('#sb-settings-overlay .sb-tab-panel[data-panel="gen"]');
            var chips = document.getElementById("chips"), eng = document.getElementById("eng-open");
            if (gen && eng && !document.getElementById("sb-set-tools")) {
                var bx = document.createElement("div");
                bx.id = "sb-set-tools", bx.className = "sb-loc";
                bx.innerHTML = '<p class="muted">🧰 الأدوات والنماذج على هالجهاز</p><div class="sb-loc-row" id="sb-set-tools-row"></div>';
                gen.insertBefore(bx, gen.firstChild);
                eng.className = "pill" + (eng.classList.contains("sbe-missing") ? " sbe-missing" : ""), eng.style.cssText = "", bx.querySelector("#sb-set-tools-row").appendChild(eng);
            }
            if (gen && chips && chips.parentNode && !chips.closest("#sb-settings-overlay")) {
                var bc = document.createElement("div");
                bc.className = "sb-loc", bc.innerHTML = '<p class="muted">حالة الأدوات</p>';
                bc.appendChild(chips);
                var after = document.getElementById("sb-set-tools");
                gen.insertBefore(bc, after ? after.nextSibling : gen.firstChild);
            }
            var done = (!chips || chips.closest("#sb-settings-overlay")) && (!eng ? false : !!eng.closest("#sb-settings-overlay"));
            !done && (tries || 0) < 40 && setTimeout(function () { moveToSettings((tries || 0) + 1) }, 250);
        })(0);
        // flex:1 لحالها ما كانت كافية تخلي العنوان بمنتصف الهيدر فعلياً، لأنه الشعار
        // وزر الإعدادات مش بنفس العرض بالضبط فالمساحة المتبقية مش متناظرة. هون منوسّم
        // الهيدر بكلاس خاص بنسخة كيمو عشان نثبّت العنوان بمنتصف الهيدر فعلياً (بوضعه
        // position:absolute بمنتصف العرض تماماً) بغض النظر عن عرض العناصر المجاورة.
        var hdr = document.querySelector("header");
        if (hdr) hdr.classList.add("kimo-header");
        // العنوان بالنص (position:absolute) — لما اللوحة تضيق بنصغّر خط العنوان والاسم تحته
        // على قد المساحة الفاضية بين العناصر اللي على جنبيه، عشان ما يركبوا على بعض
        var logo = hdr && hdr.querySelector(".logo"), au = logo && logo.querySelector(".author");
        if (h1 && logo) {
            var H0 = parseFloat(getComputedStyle(h1).fontSize) || 19, A0 = au ? parseFloat(getComputedStyle(au).fontSize) || 10 : 0;
            var fit = function () {
                try {
                    h1.style.fontSize = H0 + "px"; au && (au.style.fontSize = A0 + "px", au.style.letterSpacing = "");
                    logo.style.left = ""; logo.style.width = ""; logo.style.whiteSpace = "";
                    // المساحة الفاضية الحقيقية: بين أقرب عنصر من اليسار وأقرب عنصر من اليمين (بنفس مستوى العنوان)
                    var hr = hdr.getBoundingClientRect(), lr = logo.getBoundingClientRect(), hc = hr.left + hr.width / 2, L = hr.left, R = hr.right;
                    Array.prototype.forEach.call(hdr.querySelectorAll("*"), function (el) {
                        if (logo.contains(el) || el.contains(logo)) return;
                        var r = el.getBoundingClientRect();
                        if (!r.width || !r.height || r.bottom <= lr.top || r.top >= lr.bottom) return;
                        if (el.children.length && !/^(BUTTON|A|IMG|SVG|INPUT|SELECT|LABEL)$/i.test(el.tagName)) return;
                        (r.left + r.right) / 2 < hc ? L = Math.max(L, r.right) : R = Math.min(R, r.left);
                    });
                    var avail = Math.max(40, R - L - 16);
                    logo.style.left = ((L + R) / 2 - hr.left).toFixed(1) + "px";
                    // أكبر خط بيساع بسطر واحد (لحد 12px)؛ إذا ما ساع، سطرين كحد أقصى بأكبر خط ممكن (لحد 8px)
                    var sz, done = false, rg = document.createRange();
                    var nLines = function () { rg.selectNodeContents(h1); var tops = {}; Array.prototype.forEach.call(rg.getClientRects(), function (q) { q.width && (tops[Math.round(q.top)] = 1) }); return Object.keys(tops).length || 1 };
                    var fitsH = function (lines) { return h1.scrollWidth <= avail + 0.5 && nLines() <= lines };
                    for (sz = H0; sz >= 12; sz -= 0.5) { h1.style.fontSize = sz + "px"; if (fitsH(1)) { done = true; break } }
                    if (!done) {
                        logo.style.whiteSpace = "normal"; logo.style.width = avail.toFixed(0) + "px";
                        for (sz = Math.min(H0, 15); sz >= 8; sz -= 0.5) { h1.style.fontSize = sz + "px"; if (fitsH(2)) break }
                    }
                    if (au) {
                        au.style.whiteSpace = "nowrap";
                        for (var as = A0, ls = 0.25; as >= 6; as -= 0.5, ls = Math.max(0.05, ls - 0.03)) {
                            au.style.fontSize = as + "px"; au.style.letterSpacing = ls + "em";
                            if (au.scrollWidth <= avail + 0.5) break;
                        }
                    }
                } catch (e2) {}
            };
            fit(); setTimeout(fit, 300); setTimeout(fit, 1500);
            window.addEventListener("resize", fit);
            try { new ResizeObserver(fit).observe(hdr) } catch (e3) {}
            try { document.fonts && document.fonts.ready.then(fit) } catch (e4) {}
        }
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
        // «(الخام فقط)» جنب الاسم انشالت — سواء كانت نص عادي أو بعنصر لحالها
        var walk = document.createTreeWalker(p, NodeFilter.SHOW_TEXT, null, false), tn, hit = [];
        while ((tn = walk.nextNode())) /الخام\s*فقط|Raw\s*only/i.test(tn.textContent) && hit.push(tn);
        hit.forEach(function (n) {
            n.textContent = n.textContent.replace(/[\s·•\-–—|]*[(（]?\s*(?:الخام\s*فقط|Raw\s*only)\s*[)）]?/gi, "").replace(/\s+$/, " ");
            var el = n.parentNode;
            while (el && el !== p && !el.textContent.trim()) { var up = el.parentNode; el.remove(); el = up; }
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
    gear.type = "button", gear.id = "sb-gear", gear.title = "الإعدادات", header.appendChild(gear);
    // أيقونة مرسومة (مش إيموجي) عشان تكون بنص الدائرة بالزبط
    gear.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true" style="display:block"><path fill="currentColor" d="M19.14 12.94a7.07 7.07 0 0 0 .05-.94 7.07 7.07 0 0 0-.05-.94l2.03-1.58a.5.5 0 0 0 .12-.64l-1.92-3.32a.5.5 0 0 0-.6-.22l-2.39.96a7.03 7.03 0 0 0-1.63-.94l-.36-2.54A.5.5 0 0 0 13.9 2.4h-3.8a.5.5 0 0 0-.49.42l-.36 2.54c-.59.24-1.13.56-1.63.94l-2.39-.96a.5.5 0 0 0-.6.22L2.71 8.88a.5.5 0 0 0 .12.64l2.03 1.58a7.07 7.07 0 0 0 0 1.88l-2.03 1.58a.5.5 0 0 0-.12.64l1.92 3.32c.13.22.39.3.6.22l2.39-.96c.5.38 1.04.7 1.63.94l.36 2.54c.04.24.25.42.49.42h3.8c.24 0 .45-.18.49-.42l.36-2.54c.59-.24 1.13-.56 1.63-.94l2.39.96c.22.08.47 0 .6-.22l1.92-3.32a.5.5 0 0 0-.12-.64l-2.03-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z"/></svg>';

    var overlay = document.createElement("div");
    overlay.id = "sb-settings-overlay", overlay.hidden = !0;
    overlay.innerHTML = '<div id="sb-settings-modal" role="dialog" aria-label="الإعدادات">' +
        '<div id="sb-settings-head"><h2>الإعدادات</h2><button type="button" id="sb-settings-close" title="إغلاق">✕</button></div>' +
        '<nav id="sb-settings-tabs" role="tablist">' +
        '<button type="button" class="on" data-tab="gen">عام</button>' +
        "</nav>" +
        '<div id="sb-settings-body">' +
        '<div class="sb-tab-panel" data-panel="gen">' +
        '<div class="sb-loc" id="sb-loc-thumb"><p class="muted">📸 قالب الثمبنيل على الجهاز (PSD)</p><div class="sb-loc-row"><span class="sb-loc-path">—</span><button type="button" class="pill">📂 تغيير</button></div></div>' +
        '<div class="sb-loc" id="sb-loc-ref"><p class="muted">🔗 مجلد الإحالات على الجهاز</p><div class="sb-loc-row"><span class="sb-loc-path">—</span><button type="button" class="pill">📂 تغيير</button></div></div>' +
        '<div id="sb-settings-credit"><p class="muted">المطوّر</p><p id="sb-dev-name">Motaz Wael</p></div>' +
        '<div id="sb-settings-ver"><p class="muted" id="sb-ver-label">رقم الإصدار</p><p id="sb-ver-num">—</p></div>' +
        '<div id="sb-settings-lang"><p class="muted" id="sb-lang-label">لغة الواجهة</p>' +
        '<div id="sb-lang-btns"><button type="button" data-lang="ar" class="on">العربية</button><button type="button" data-lang="en">English</button></div>' +
        "</div>" +
        "</div>" +
        // خيارات الفيديوغراف/الخام/الاقتباس انشالت من الواجهة، بس عناصرها بتضل هون مخفية (الكود بيقرأ قيمها المحفوظة)
        '<div class="sb-tab-panel" data-panel="vg" hidden style="display:none!important"></div>' +
        '<div class="sb-tab-panel" data-panel="raw" hidden style="display:none!important"></div>' +
        '<div class="sb-tab-panel" data-panel="quote" hidden style="display:none!important"></div>' +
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

    // مكان قالب الثمبنيل ومجلد الإحالات: بيتبيّن المسار الحالي وبتقدر تغيّره من هون
    var locShow = function () {
        var LS = function (k) { try { return localStorage.getItem(k) || "" } catch (x) { return "" } }, fsL = require("fs");
        var set = function (id, v, fallback) {
            var el = overlay.querySelector("#" + id + " .sb-loc-path"); if (!el) return;
            var ok = v && fsL.existsSync(v);
            el.textContent = v ? "\u2066" + v + "\u2069" : fallback, el.title = v || "", el.style.color = v && !ok ? "var(--warn)" : "";
            v && !ok && (el.textContent += "  (مش موجود)")
        };
        set("sb-loc-thumb", LS("sb.thumbtpl") || "/Volumes/Crucial X9/الهوية الجديدة/ثمبنيل الفديوغراف + الخام/Thumbnail story + HD V03.psd", "—");
        set("sb-loc-ref", LS("sb.refdir"), "بتدوّر عليه لحالها (مجلد Floating Live) — أو اختاره");
    };
    overlay.querySelector("#sb-loc-thumb button").onclick = function () {
        var rr = window.cep.fs.showOpenDialog(!1, !1, "اختار قالب الثمبنيل (PSD)", "", ["psd", "psb"]);
        rr && rr.data && rr.data[0] && (localStorage.setItem("sb.thumbtpl", rr.data[0]), locShow())
    };
    overlay.querySelector("#sb-loc-ref button").onclick = function () {
        var rr = window.cep.fs.showOpenDialog(!1, !0, "اختار مجلد الإحالات", localStorage.getItem("sb.refdir") || "");
        rr && rr.data && rr.data[0] && (localStorage.setItem("sb.refdir", rr.data[0]), locShow())
    };
    function openModal() { locShow(), overlay.hidden = !1 }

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
        // شريط كل تاب والخطوات الجديدة (هوية موحّدة)
        "اختر ملف الصوت والصق النص، وسأطابقهما وأنزّل السبتايتل والموقرتات على التايم لاين.": "Pick the audio file and paste the text. I'll align them and place the subtitles and MOGRTs on the timeline.",
        "الصق سكربت الخام، وسأنزّل الفيديو وأقصّه، ثم أبني السيكونس من القالب بالعناوين والمصدر والموقع.": "Paste the raw script. I'll download and cut the video, then build the sequence from the template with the titles, source and location.",
        "الصق سكربت الاقتباس، وراجع البيانات والترجمة، ثم أبني الاقتباس على التايم لاين.": "Paste the quote script, review the details and translation, then I'll build the quote on the timeline.",
        "سكربت بدون تعليق صوتي: أوزّع النصوص على الستراب والتكست لاين، وأربط كل مقطع بفيديو الوكالة، ثم أبني القصة.": "A script without voice-over: I spread the texts over the strap and text line, link each shot to its agency video, then build the story.",
        "سيكونس عمودي للشبكات: اختر الفيديو وحدّد المذيع، وسأحرّك الإطار معه، ثم طبّق وصدّر.": "A vertical sequence for social: pick the video and mark the presenter, I'll move the frame with them, then apply and export.",
        "قصة قصيرة": "Short story",
        "شبكات": "Social",
        "السكربت": "Script",
        "القالب والفيديوهات": "Template and videos",
        "القالب": "Template",
        "مجلد فيديوهات الوكالات": "Agency videos folder",
        "المراجعة": "Review",
        "البناء": "Build",
        "السجل": "Log",
        "الفيديو والقالب": "Video and template",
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

// قفل رول الخلفية طول ما في نافذة منبثقة مفتوحة (Chrome 99 بالـ CEP ما بيدعم :has)
(function () {
    var SEL = "#day-modal,#ref-modal,#thumb-modal,#eng-modal,.sb-dlfail-overlay,#sb-settings-overlay:not([hidden])";
    function chk() { document.documentElement.classList.toggle("sb-modal-open", !!document.querySelector(SEL)) }
    function start() { chk(), new MutationObserver(chk).observe(document.body, { childList: !0, subtree: !0, attributes: !0, attributeFilter: ["hidden"] }) }
    document.body ? start() : document.addEventListener("DOMContentLoaded", start)
})();

// تبويب «شبكات» (تتبع المذيع). بعض التركيبات فيها مُحدِّث قديم بقائمة ملفات ثابتة — بيحدّث main.js بس ما بينزّل
// ملفات جديدة زي js/net.js (نفس مشكلة سكربت الفوتوشوب، شوف thumbEnsure). فهون main.js بينزّل ملفات «شبكات»
// بنفسه إذا ناقصة أو أقدم من المطلوب (SB_NET_V)، وبعدين بيشغّلها.
! function() {
    var NEED = 10, FILES = ["js/net.js", "jsx/net.jsx", "js/sbtrack.py"];
    function run(text) {
        var s = document.createElement("script");
        text ? s.textContent = text : s.src = "js/net.js";
        s.onerror = function() {};
        document.body.appendChild(s)
    }
    try {
        var fs = require("fs"), pa = require("path"), p = decodeURIComponent(window.location.pathname);
        "win32" === process.platform && /^\/[a-zA-Z]:/.test(p) && (p = p.slice(1));
        var root = pa.dirname(p), cur = "";
        try { cur = fs.readFileSync(pa.join(root, "js", "net.js"), "utf8") } catch (e0) {}
        var m = /SB_NET_V=(\d+)/.exec(cur);
        if (m && +m[1] >= NEED) return run();
        var base = String(window.SB_UPDATE_BASE || "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/").trim();
        "/" !== base.charAt(base.length - 1) && (base += "/");
        Promise.all(FILES.map(function(rel) {
            return fetch(base + rel + "?t=" + Date.now(), { cache: "no-store" }).then(function(r) {
                if (!r.ok) throw new Error(rel + " HTTP " + r.status);
                return r.text()
            })
        })).then(function(tx) {
            if (!/SB_NET_V=\d+/.test(tx[0])) throw new Error("net.js ناقص");
            FILES.forEach(function(rel, i) {
                try {
                    var f = pa.join(root, rel);
                    fs.mkdirSync(pa.dirname(f), { recursive: !0 }), fs.writeFileSync(f, tx[i], "utf8")
                } catch (e1) {}
            });
            run(tx[0])
        }).catch(function() { cur && run() })
    } catch (t) { run() }
}();

// تبويب «نقاش الساعة»: صار بالتحديث العام. متل «شبكات»: إذا المُحدِّث القديم ما نزّل ملفاته (أو نسخة أقدم من SB_DEB_V)،
// main.js بينزّلها بنفسه من نفس مكان التحديثات وبعدين بيشغّل التبويب.
! function() {
    var NEED = 32, FILES = ["js/debate.js", "jsx/debate.jsx", "js/sbtrack.py"];
    function run(text) {
        var s = document.createElement("script");
        text ? s.textContent = text : s.src = "js/debate.js";
        s.onerror = function() {};
        document.body.appendChild(s)
    }
    try {
        var fs = require("fs"), pa = require("path"), p = decodeURIComponent(window.location.pathname);
        "win32" === process.platform && /^\/[a-zA-Z]:/.test(p) && (p = p.slice(1));
        var root = pa.dirname(p), cur = "";
        try { cur = fs.readFileSync(pa.join(root, "js", "debate.js"), "utf8") } catch (e0) {}
        var m = /SB_DEB_V=(\d+)/.exec(cur);
        if (m && +m[1] >= NEED) return run();
        var base = String(window.SB_UPDATE_BASE || "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/").trim();
        "/" !== base.charAt(base.length - 1) && (base += "/");
        Promise.all(FILES.map(function(rel) {
            return fetch(base + rel + "?t=" + Date.now(), { cache: "no-store" }).then(function(r) {
                if (!r.ok) throw new Error(rel + " HTTP " + r.status);
                return r.text()
            })
        })).then(function(tx) {
            if (!/SB_DEB_V=\d+/.test(tx[0])) throw new Error("debate.js ناقص");
            FILES.forEach(function(rel, i) {
                try {
                    var f = pa.join(root, rel);
                    fs.mkdirSync(pa.dirname(f), { recursive: !0 }), fs.writeFileSync(f, tx[i], "utf8")
                } catch (e1) {}
            });
            run(tx[0])
        }).catch(function() { cur && run() })
    } catch (t) { cur && run() }
}();

// ===== ⓘ شرح مختصر عند المرور بالماوس: النصوص التوضيحية الطويلة بتتحوّل لأيقونة جنب العنوان أو الزر =====
!function () {
    // [بداية النص الأصلي، الشرح بالفصحى]
    var TIPS = [
        ["نزّل الفيديو بنفسك وأضِفه للمشروع", "حمِّل الفيديو يدويًا وأضِفه إلى المشروع (من رويترز أو AFP أو أي مصدر لا تدعمه الإضافة تلقائيًا)، ثم اكتب اسم الملف هنا."],
        ["العنوان بيستخدم نفس موقرت عنوان الخام", "يستخدم العنوانُ قالبَ عنوان الخام نفسه (AJ - RAW Title 1)، ويستخدم المكانُ قالب Aj - Location Date، بإعدادات الخام ذاتها."],
        ["صدّر الترانسكربت من بريمير", "صدِّر النص المفرَّغ من بريمير: افتح Window ← Text، ثم تبويب Transcript وفرِّغ الصوت، ثم اختر من قائمة النقاط الثلاث Export transcript (json) وحدِّد الملف هنا. عند توفّره تعتمد عليه الإضافة في التوقيت بدلًا من التحليل المحلي."],
        ["بعد البناء: بيفرّغ كلام الضيف", "بعد البناء تُفرِّغ الإضافة كلام الضيف من الفيديو المقصوص فعليًا وتترجمه، ثم تعرض النتيجة بجانب ترجمة السكربت لتقارن بينهما يدويًا. لا تُغيِّر ترجمة السكربت تلقائيًا، فهي المعتمدة."],
        ["افتح سيكونس قالب الخام", "افتح تسلسل قالب الخام (وفيه القوالب جاهزة على الخط الزمني)، وستملؤها الإضافة تلقائيًا. وإن لم تكن القوالب موجودة في التسلسل، تُضاف من المكتبة وفق الخيارات أدناه."],
        ["إنستغرام بالعادة بيحتاج تسجيل دخول", "يتطلّب إنستغرام عادةً تسجيل الدخول للتنزيل. تحاول الأداة استخدام تسجيل دخولك من فايرفوكس أو كروم أو Brave أو Edge أو سفاري تلقائيًا، فإن لم تنجح حاولت دون تسجيل دخول. ولتنزيل أضمن: ثبِّت إضافة متصفح مثل «Get cookies.txt LOCALLY»، وسجِّل دخولك إلى إنستغرام في المتصفح، ثم صدِّر منها ملف cookies.txt وحدِّده هنا."],
        ["موقرتات العنوان والمصدر والموقع والتاريخ", "لا تُقصَّر قوالب العنوان والمصدر والموقع والتاريخ ولا تُمدَّد أبدًا؛ بل تبقى بتوقيتها الأصلي على الخط الزمني كما صُمِّمت في القالب، ويتغيّر نصها فقط. أما نقطتا بداية التسلسل ونهايته (في شريط العمل أعلاه) فتتبعان مدة الفيديو تلقائيًا، أو مجموع مدد الفيديوهات إن كان هناك أكثر من فيديو."],
        ["ينسخ السيكونس النشط حالياً", "ينسخ التسلسل النشط بكل محتواه باسمه مضافًا إليه «الآن»، ويلوِّن عناوينه بالأحمر، ويستبدل شعار Logo AJA بشعار AJA NOW، دون أي تغيير على الفيديو أو النصوص أو التوقيت."],
        ["المناطق الحمراء بعيدة عن الأيقونات", "تُظهر المناطق الحمراء المواضع التي تغطيها أيقونات إنستغرام وشعاراته، فأبقِ النص بعيدًا عنها. اختر قالب الهايلايت ثم انقر على الإطار في موضع ظهور نصه، لتُحسَب نقطة التصغير دون قفزة."],
        ["— تُختار تلقائياً من الموقرتات الموجودة", "تُختار تلقائيًا من القوالب الموجودة، وتُضاف مع زر «طابق»، ويمكنك تغييرها."],
        ["(بديل عن سحب الحافة", "بديل عن سحب حافة الكليب بالماوس حين يرفض بريمير ذلك."],
        ["اضغط مرة على الكليب بالتايم لاين", "انقر مرة على الكليب في الخط الزمني، ثم اضغط «اقرأ المحدد»، وعدِّل المدة، ثم اضغط «طبّق»."],
        ["لو ما تبي المطابقة التلقائية", "إن لم تُرِد المطابقة التلقائية: قسِّم النص، وضع علامة (M) عند بداية كل سطر ترجمة، ثم اضغط هذا الزر."],
        ["يصنّف ملفات المشروع في مجلدات", "يصنِّف ملفات المشروع في المجلدات 01_Video و02_Audio و03_Images و06_Subtitles و15_Generated، وينقلها في بريمير إلى الحاويات المقابلة، ويعيد ربطها بمسارها الجديد. يعرض الخطة أولًا، ولا ينفِّذ شيئًا إلا بعد أن تضغط «نفّذ»."],
        ["سكربت بدون تعليق صوتي", "سكربت دون تعليق صوتي: تتناوب النصوص بين الشريط (Strap) وسطر النص (Text Line)، وتظهر المقاطع الفرعية بقالب الهايلايت. أما كلمة «فاصل» فلا تُكتب على الشاشة."],
        ["بيفتح كل رابط ما إله ملف بكروم", "يفتح في كروم كل رابط لا ملف له؛ اضغط Download وستربط الإضافة الملف بالرابط تلقائيًا."],
        ["حط فيديو المذيع (FHD)", "ضع فيديو المذيع (FHD) على تسلسل الريل، وانقر عليه مرة في الخط الزمني، ثم اضغط الزر."],
        ["اختار فريم واضح فيه المذيع", "اختر إطارًا يظهر فيه المذيع بوضوح، وارسم مربعًا حول وجهه وكتفيه (لا الجسم كاملًا ولا الخلفية)."],
        ["تثبيت الاهتزاز:", "يُلغي تثبيت الاهتزاز ارتجاف يد المصوّر (حين ترتجف الخلفية كلها)، لأن التكبير يُضخِّم الارتجاف. وإن بقي ارتجاف عمودي، فزِد التكبير الإضافي قليلًا (مثلًا 108%) لتتوفّر مساحة للحركة.", "sn-stab"],
        ["النعومة: كل ما زادت", "كلما زادت النعومة صارت حركة الكاميرا أهدأ وأبطأ.", "sn-smooth", [["لا يتحرك الكادر إلا إذا ابتعد المذيع عن المركز أكثر من هذه المسافة، كما يفعل المصوّر المحترف بدل ملاحقة كل حركة.", "sn-dz"]]],
        ["كل خانة = شريط بالثمبنيل", "كل خانة شريط في الثمبنيل (حتى ٣ أسطر)، والدائرة بجانبها تبدّل لون الشريط بين الأبيض والأزرق، ولون النص يتبعه. عدِّل العنوان أو اللون أو الصورة وحرّكها. «👁️ معاينة» تعرض النتيجة دون حفظ، و«💾 طبّق» يحفظها، وتبقى النافذة مفتوحة."],
        ["بيحط كيفريمات Position", "يضع إطارات مفتاحية للموضع (Position) وقيمة الحجم (Scale) على الكليب نفسه. يجب أن يكون خيار «Scale to Frame Size» مُعطَّلًا على الكليب."]
    ];
    var norm = function (t) { return String(t || "").replace(/\s+/g, " ").trim() };
    var css = document.createElement("style");
    css.textContent = ".sb-i{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:50%;border:1px solid var(--muted,#888);color:var(--muted,#888);font:700 10px/1 Georgia,serif;font-style:italic;cursor:help;margin-inline-start:6px;vertical-align:middle;flex:none;user-select:none}" +
        ".sb-i:hover{color:var(--accent,#7cc4ff);border-color:var(--accent,#7cc4ff)}" +
        "#sb-tip{position:fixed;z-index:100000;max-width:280px;background:#262626;color:#eee;border:1px solid #555;border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.6;font-weight:400;font-style:normal;box-shadow:0 6px 20px rgba(0,0,0,.45);pointer-events:none;white-space:normal;text-align:start}";
    document.head.appendChild(css);
    var tip = null;
    function show(ic) {
        var lang = ""; try { lang = localStorage.getItem("sb.lang") || "ar" } catch (e) {}
        var src = ic.__sbSrc, txt = "en" === lang && src ? norm(src.textContent) : ic.__sbTxt;
        tip || (tip = document.createElement("div"), tip.id = "sb-tip", document.body.appendChild(tip));
        tip.setAttribute("dir", "en" === lang ? "ltr" : "rtl"), tip.textContent = txt, tip.style.display = "block";
        var r = ic.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight, tw = tip.offsetWidth, th = tip.offsetHeight;
        var x = Math.max(6, Math.min(W - tw - 6, r.left + r.width / 2 - tw / 2)), y = r.bottom + 6;
        y + th > H - 6 && (y = Math.max(6, r.top - th - 6));
        tip.style.left = x + "px", tip.style.top = y + "px"
    }
    function hide() { tip && (tip.style.display = "none") }
    function icon(txt, src) {
        var ic = document.createElement("span");
        ic.className = "sb-i", ic.textContent = "i", ic.tabIndex = 0, ic.__sbTxt = txt, ic.__sbSrc = src;
        ic.onmouseenter = ic.onfocus = function () { show(ic) }, ic.onmouseleave = ic.onblur = hide;
        ic.onclick = function (ev) { ev.preventDefault(), ev.stopPropagation(), show(ic) };
        return ic
    }
    // مكان الأيقونة لما يكون الشرح لخيار معيّن: جوّا الـ label تبعه، أو بعد اسمه بالشبكة
    function anchorOf(id) {
        var x = document.getElementById(id);
        if (!x) return null;
        var lb = x.closest("label");
        return lb ? { box: lb } : x.previousElementSibling ? { box: x.previousElementSibling } : null
    }
    function convert(el) {
        if (el.__sbTip) return;
        var t = norm(el.textContent), hit = null;
        for (var k = 0; k < TIPS.length; k++) if (0 === t.indexOf(TIPS[k][0])) { hit = TIPS[k]; break }
        if (!hit) return;
        el.__sbTip = 1;
        var ic = icon(hit[1], el), prev = el.previousElementSibling, an = hit[2] && anchorOf(hit[2]);
        (hit[3] || []).forEach(function (x) { var a2 = anchorOf(x[1]); a2 && a2.box.appendChild(icon(x[0], null)) });
        if (an) return an.box.appendChild(ic), void (el.style.display = "none");
        while (prev && (prev.hidden || "none" === getComputedStyle(prev).display || prev.classList.contains("sb-i"))) prev = prev.previousElementSibling;
        if (prev && /^(BUTTON|INPUT|SELECT|TEXTAREA|A|SPAN)$/.test(prev.tagName)) prev.parentNode.insertBefore(ic, prev.nextSibling);
        else if (prev && /^(H1|H2|H3|H4|LABEL|SUMMARY|B|STRONG)$/.test(prev.tagName)) prev.appendChild(ic);
        else if (prev && /^(P|DIV)$/.test(prev.tagName) && prev.children.length <= 6 && prev.lastElementChild && /^(BUTTON|LABEL|SPAN|INPUT|SELECT)$/.test(prev.lastElementChild.tagName)) prev.appendChild(ic); // صف أزرار/خيارات
        else el.parentNode.insertBefore(ic, el);
        el.style.display = "none"
    }
    function scan(root) {
        try { [].forEach.call((root || document).querySelectorAll(".muted, .sn-hint"), convert) } catch (e) {}
    }
    scan();
    try {
        var pend = 0;
        new MutationObserver(function () { pend || (pend = setTimeout(function () { pend = 0, scan() }, 120)) }).observe(document.body, { childList: !0, subtree: !0 })
    } catch (e) {}
    document.addEventListener("scroll", hide, !0);
}();

// تنظيف: ملفات ومجلدات مؤقتة قديمة (أكتر من يومين) ضلّت بمجلد النظام المؤقت من مرات فشلت أو انلغت فيها العملية.
// بس أشياء الشغل المؤقت — مش SubtitleBuilder_*.srt ولا sb_safe_*.png لأنهم مستوردين بمشروع بريمير.
!function() {
    try {
        var fs = require("fs"), pa = require("path"), os = require("os"), dir = os.tmpdir(), now = Date.now();
        setTimeout(function() {
            try {
                fs.readdirSync(dir).forEach(function(nm) {
                    if (!/^(sb_thumb_|sb_net_|sb_warm_|sb_face_|sb_faces_|sb_mms_|sbfollow_)/.test(nm)) return;
                    var p = pa.join(dir, nm);
                    try { now - fs.statSync(p).mtimeMs > 1728e5 && fs.rmSync(p, { recursive: !0, force: !0 }) } catch (x) {}
                })
            } catch (x) {}
        }, 15e3)
    } catch (x) {}
}();

// ===== الأسهم والكيبورد جوّا خانات النص =====
// بريمير بياخد الأسهم وHome/End والمسح لحاله (بيحرّك المؤشر على التايم لاين) إلا إذا اللوحة طلبتهم.
// منطلبهم بس وانت كاتب بخانة نص، ومنرجّعهم لبريمير أول ما تطلع منها — فاختصارات بريمير بتضل شغّالة برّا الخانات.
(function () {
    var cep = window.__adobe_cep__;
    if (!cep || !cep.registerKeyEventsInterest) return;
    var mac = "darwin" === process.platform,
        // ماك: أكواد المفاتيح الافتراضية؛ ويندوز: VK
        nav = mac ? [123, 124, 125, 126, 115, 119, 116, 121, 51, 117, 48, 36, 76] : [37, 38, 39, 40, 36, 35, 33, 34, 8, 46, 9, 13],
        // نسخ/لصق/قص/تحديد الكل/تراجع
        edit = mac ? [0, 8, 9, 7, 6, 16] : [65, 67, 86, 88, 90, 89],
        list = [];
    nav.forEach(function (k) {
        [0, 1].forEach(function (sh) { [0, 1].forEach(function (al) { [0, 1].forEach(function (cm) {
            var o = { keyCode: k };
            sh && (o.shiftKey = !0), al && (o.altKey = !0), cm && (mac ? o.metaKey = !0 : o.ctrlKey = !0);
            list.push(o)
        }) }) })
    });
    edit.forEach(function (k) { [0, 1].forEach(function (sh) { var o = { keyCode: k }; mac ? o.metaKey = !0 : o.ctrlKey = !0; sh && (o.shiftKey = !0); list.push(o) }) });
    var on = !1, isText = function (el) {
        if (!el) return !1;
        if (el.isContentEditable) return !0;
        if ("TEXTAREA" === el.tagName) return !0;
        return "INPUT" === el.tagName && !/^(button|checkbox|radio|range|color|file|submit|reset|image)$/i.test(el.type || "text")
    };
    var set = function (want) {
        if (want === on) return;
        try { cep.registerKeyEventsInterest(JSON.stringify(want ? list : [])), on = want } catch (x) {}
    };
    // بريمير بيعطي اللوحة هالمفاتيح بس وهي اللي عليها التركيز (كبست فيها)؛ لما تكبس عالتايم لاين بترجعله.
    // فمنطلبهم دايماً (مش بس لما نكشف خانة نص) — وبنعيد الطلب كل ما ترجع للوحة عشان بريمير أحياناً بينساه
    var reg = function () { try { cep.registerKeyEventsInterest(JSON.stringify(list)), on = !0 } catch (x) {} };
    reg();
    document.addEventListener("focusin", reg, !0);
    document.addEventListener("mousedown", reg, !0);
    window.addEventListener("focus", reg);
    void set;
    // ثغرة ببريمير 25.4+ على الماك: والسيكونس مفتوح، السهم يمين/يسار بيروح للتايم لاين (بيمشّي فريم) ومش بيوصل
    // للخانة أبداً مهما طلبناه — بس «رفعة» المفتاح (keyup) بتوصل. فمنحرّك المؤشر إحنا لما ترفع إصبعك عن السهم.
    // إذا الكبسة وصلت طبيعي (ويندوز، أو بدون سيكونس) منتركها للمتصفح وما منحرّك مرتين.
    if (!mac) return;
    // ===== sbkeys: برنامج صغير بيمسك ←/→ و⌘Z قبل بريمير ويحوّلهم لـ ⌃J/⌃L/⌃Z (بيوصلوا كاملين وبيتكرروا وانت كابس) =====
    // بيشتغل بس وانت بخانة نص، وبيسكّر أول ما تطلع منها. بدّه إذن Accessibility لبريمير مرة وحدة.
    var KEYS_SHA = "306e2b779667dc7c67bdd234e62e616319ee114debe96943a971bc8ab9726ade", keysBin = require("path").join(require("os").homedir(), ".subtitlebuilder", "bin", "sbkeys"),
        keysProc = null, keysReady = !1, keysNoPerm = !1, keysBusy = null;
    var fsx = require("fs"), sha256 = function (p) { try { return require("crypto").createHash("sha256").update(fsx.readFileSync(p)).digest("hex") } catch (x) { return "" } };
    var keysEnsure = function () {
        if (fsx.existsSync(keysBin) && sha256(keysBin) === KEYS_SHA) return Promise.resolve(keysBin);
        if (keysBusy) return keysBusy;
        return keysBusy = new Promise(function (ok, bad) {
            var tmp = keysBin + ".dl" + Date.now();
            fsx.mkdirSync(require("path").dirname(keysBin), { recursive: !0 });
            // نفس commit الإضافة أول (بصمة KEYS_SHA من هالنسخة)، وإلا main
            var kU = (window.__sbBinUrls ? window.__sbBinUrls("sbkeys-darwin") : [])[0] || "https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/main/bin/sbkeys-darwin";
            require("https").get(kU, function (res) {
                if (200 !== res.statusCode) return res.resume(), bad(new Error("HTTP " + res.statusCode));
                var w = fsx.createWriteStream(tmp);
                res.pipe(w), w.on("finish", function () {
                    w.close();
                    if (sha256(tmp) !== KEYS_SHA) { try { fsx.unlinkSync(tmp) } catch (x) {} return bad(new Error("checksum")) }
                    fsx.renameSync(tmp, keysBin), fsx.chmodSync(keysBin, 493), ok(keysBin)
                })
            }).on("error", bad)
        }).catch(function (x) { keysBusy = null; throw x })
    };
    var keysNote = function () {
        if (document.getElementById("sb-keys-note")) return;
        var d = document.createElement("div");
        d.id = "sb-keys-note", d.setAttribute("dir", "rtl");
        d.style.cssText = "position:fixed;top:6px;left:6px;right:6px;z-index:99999;background:#2b2140;border:1px solid #7c5cff;border-radius:8px;padding:8px 10px;font-size:12px;line-height:1.6;color:#fff";
        d.innerHTML = "⌨️ عشان الأسهم تمشي جوّا خانات الإضافة (بريمير بيبلعها): افتح <b>System Settings ← Privacy &amp; Security ← Accessibility</b> وفعّل <b>Adobe Premiere Pro</b> (إذا مش موجود: زر + واختاره من Applications). بعدها ارجع كبّس بالخانة. <a href='#' style='color:#c9b8ff'>تمام</a>";
        d.querySelector("a").onclick = function (ev) { ev.preventDefault(), d.remove() };
        document.body.appendChild(d)
    };
    var keysStart = function () {
        if (keysProc || keysNoPerm) return;
        keysEnsure().then(function (bin) {
            if (keysProc || !isText(document.activeElement) || !document.hasFocus()) return;
            var cp = require("child_process").spawn(bin, [], { stdio: ["pipe", "pipe", "ignore"] });
            keysProc = cp, keysReady = !1;
            cp.stdout.on("data", function (dd) {
                var t = String(dd);
                /READY/.test(t) && (keysReady = !0);
                /NOPERM/.test(t) && (keysNoPerm = !0, keysNote(), setTimeout(function () { keysNoPerm = !1 }, 2e4))
            });
            cp.on("exit", function () { keysProc === cp && (keysProc = null, keysReady = !1) });
            cp.on("error", function () { keysProc === cp && (keysProc = null) })
        }).catch(function () {})
    };
    var keysStop = function () { var cp = keysProc; keysProc = null, keysReady = !1; if (cp) try { cp.stdin.end(), cp.kill() } catch (x) {} };
    document.addEventListener("focusin", function (ev) { isText(ev.target) && keysStart() }, !0);
    document.addEventListener("focusout", function () { setTimeout(function () { isText(document.activeElement) || keysStop() }, 0) }, !0);
    // كبسة عالتايملاين: اللوحة بتخسر التركيز بس الخانة بتضل «نشطة» جوّاها — لازم يوقف، وإلا الأسهم و⌘Z بيتغيّروا ببريمير كله
    window.addEventListener("blur", keysStop);
    window.addEventListener("focus", function () { isText(document.activeElement) && keysStart() });
    window.addEventListener("beforeunload", keysStop);
    var natural = {}, ph = null, es = function (code, cb) { try { cep.evalScript(code, cb || function () {}) } catch (x) {} };
    // مكان مؤشر التايم لاين لما تدخل الخانة — بريمير بيمشّيه فريم مع كل سهم، فمنرجّعه لمكانه
    var phSave = function () { es("(function(){var q=app.project.activeSequence;return q?String(q.getPlayerPosition().ticks):''})()", function (r) { ph = /^\d+$/.test(r) ? r : null }) };
    var phBack = function () { null != ph && es("(function(){var q=app.project.activeSequence;q&&q.setPlayerPosition('" + ph + "')})()") };
    document.addEventListener("focusin", function (ev) { isText(ev.target) && phSave() }, !0);
    document.addEventListener("keydown", function (ev) { /^Arrow(Left|Right)$/.test(ev.key) && (natural[ev.key] = !0) }, !0);
    // تحريك المؤشر بالخانة: fwd = لقدّام بالكلام (بالعربي يعني لليسار)، mod = {shift, alt(كلمة), meta(أول/آخر السطر)}
    var moveCaret = function (el, fwd, mod) {
        var v = String(el.value || ""), s0 = el.selectionStart, e0 = el.selectionEnd, n = v.length,
            back = el.selectionDirection === "backward", head = back ? s0 : e0, anchor = back ? e0 : s0;
        if (!mod.shift && s0 !== e0) { var p0 = fwd ? e0 : s0; return void el.setSelectionRange(p0, p0) }
        var pos = head;
        if (mod.meta) pos = fwd ? (v.indexOf("\n", pos) < 0 ? n : v.indexOf("\n", pos)) : v.lastIndexOf("\n", pos - 1) + 1;
        else if (mod.alt) {
            if (fwd) { while (pos < n && /\s/.test(v[pos])) pos++; while (pos < n && !/\s/.test(v[pos])) pos++; }
            else { while (pos > 0 && /\s/.test(v[pos - 1])) pos--; while (pos > 0 && !/\s/.test(v[pos - 1])) pos--; }
        } else pos = Math.max(0, Math.min(n, pos + (fwd ? 1 : -1)));
        mod.shift ? (pos < anchor ? el.setSelectionRange(pos, anchor, "backward") : el.setSelectionRange(anchor, pos, "forward")) : el.setSelectionRange(pos, pos)
    };
    var okField = function (el) { return isText(el) && !el.isContentEditable && null != el.selectionStart };
    // الأسهم: بريمير بيبلع الكبسة وبيوصلنا بس رفعها ← منحرّك حرف (أو كلمة مع ⌥) لما ترفع إصبعك، ومنرجّع مؤشر التايم لاين
    document.addEventListener("keyup", function (ev) {
        if (!/^Arrow(Left|Right)$/.test(ev.key)) return;
        if (natural[ev.key]) return void(natural[ev.key] = !1);
        var el = ev.target;
        if (!okField(el)) return;
        phBack();
        var rtl = "rtl" === getComputedStyle(el).direction;
        moveCaret(el, "ArrowRight" === ev.key ? !rtl : rtl, { shift: ev.shiftKey, alt: ev.altKey, meta: ev.metaKey })
    }, !0);
    // ⌃F لقدّام و⌃B لورا (اختصارات الماك للكتابة): بريمير ما بيبلعهم، فبيمشوا وانت كابس وما بيحرّكوا التايم لاين.
    // مع ⇧ بيحدّدوا، مع ⌥ كلمة كلمة. ⌃A/⌃E أول وآخر السطر. (منقرا المفتاح الفعلي مش الحرف — الكيبورد العربي بيطلّع «ب» بدل F)
    document.addEventListener("keydown", function (ev) {
        if (!ev.ctrlKey || ev.metaKey) return;
        var c = ev.code, el = ev.target;
        if (!/^Key[FBAEZYJLHK]$/.test(c) || !okField(el)) return;
        ev.preventDefault(), ev.stopPropagation();
        // من sbkeys: ⌃J = ← ، ⌃L = → ، ⌃H = ⌘← ، ⌃K = ⌘→ (اتجاه على الشاشة — بالعربي الشمال لقدّام)
        if (/^Key[JLHK]$/.test(c)) {
            var rtl0 = "rtl" === getComputedStyle(el).direction, right = "KeyL" === c || "KeyK" === c;
            return void moveCaret(el, right ? !rtl0 : rtl0, { shift: ev.shiftKey, alt: ev.altKey, meta: "KeyH" === c || "KeyK" === c })
        }
        // ⌃Z تراجع و⌃⇧Z (أو ⌃Y) إعادة — ⌘Z بيبلعه بريمير ونفّذه على المشروع مش عالنص
        if ("KeyZ" === c || "KeyY" === c) { try { document.execCommand("KeyY" === c || ev.shiftKey ? "redo" : "undo") } catch (x) {} return }
        if ("KeyA" === c || "KeyE" === c) return void moveCaret(el, "KeyE" === c, { shift: ev.shiftKey, meta: !0 });
        moveCaret(el, "KeyF" === c, { shift: ev.shiftKey, alt: ev.altKey })
    }, !0)
})();

// ===== هوية موحّدة لكل التابات (متل «تحميل» و«نقاش الساعة»): أيقونة جنب اسم كل تبويب، وشريط أزرق فوق كل تاب =====
// شكل بس: ما منغيّر ولا زر ولا خانة شغّالة. index.html ما بيتحدّث، فمنضيفهم هون بالـ JS. الستايل .sbh-* بـ css/style.css.
// التابات اللي بتنبنى متأخرة (شبكات، قصة قصيرة) منعيد الفحص إلها كل شوي بأول نص دقيقة، ولما تنكبس التبويبات.
!function () {
    "use strict";
    if (window.__sbBrandTabs) return;
    window.__sbBrandTabs = 1;
    function svg(w, body, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' viewBox="0 0 24 24" width="' + w + '" height="' + w + '" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>" }
    var IC = {
        vg: '<path d="M4 10v4"/><path d="M8 7v10"/><path d="M12 4v16"/><path d="M16 8v8"/><path d="M20 10.5v3"/>',
        raw: '<rect x="3" y="9.5" width="18" height="10.5" rx="2.2"/><path d="m3.6 9.4-.5-2.7a1.6 1.6 0 0 1 1.3-1.9l12.7-2.3a1.6 1.6 0 0 1 1.9 1.3l.5 2.7z"/><path d="m8 4.4 2.3 3.2"/><path d="m13 3.5 2.3 3.2"/>',
        quote: '<path d="M20 15a2 2 0 0 1-2 2H8.5L4 20.5V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2z"/><path d="M9.5 8.5v3"/><path d="M14.5 8.5v3"/>',
        reel: '<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10.5 9.2v5.6l4.4-2.8z"/>',
        net: '<rect x="7" y="2.5" width="10" height="19" rx="2.6"/><circle cx="12" cy="10.2" r="2.4"/><path d="M8.8 17c.8-1.5 1.9-2.2 3.2-2.2s2.4.7 3.2 2.2"/>'
    };
    var HERO = {
        vg: ["الفيديوغراف", "اختر ملف الصوت والصق النص، وسأطابقهما وأنزّل السبتايتل والموقرتات على التايم لاين."],
        raw: ["الخام", "الصق سكربت الخام، وسأنزّل الفيديو وأقصّه، ثم أبني السيكونس من القالب بالعناوين والمصدر والموقع."],
        quote: ["اقتباس", "الصق سكربت الاقتباس، وراجع البيانات والترجمة، ثم أبني الاقتباس على التايم لاين."],
        reel: ["قصة قصيرة", "سكربت بدون تعليق صوتي: أوزّع النصوص على الستراب والتكست لاين، وأربط كل مقطع بفيديو الوكالة، ثم أبني القصة."],
        net: ["شبكات", "سيكونس عمودي للشبكات: اختر الفيديو وحدّد المذيع، وسأحرّك الإطار معه، ثم طبّق وصدّر."]
    };
    // التبويب: أيقونة + الاسم بـ span (منحرّك عقدة النص نفسها عشان الترجمة للإنجليزي تضل شغّالة)
    function tab(b, k) {
        if (b.querySelector("svg.sbh-ic")) return;
        if (!b.textContent.trim()) return;
        var sp = document.createElement("span");
        while (b.firstChild) sp.appendChild(b.firstChild);
        b.insertAdjacentHTML("afterbegin", svg(15, IC[k], "sbh-ic"));
        b.appendChild(sp), b.classList.add("sbh-tab");
    }
    function hero(k) {
        var v = document.getElementById("view-" + k);
        if (!v || v.classList.contains("soon")) return;
        var fst = v.firstElementChild;
        if (fst && fst.classList.contains("sbh-hero")) return;
        Array.prototype.forEach.call(v.querySelectorAll(":scope > .sbh-hero"), function (x) { x.remove() });
        var d = document.createElement("div");
        d.className = "sbh-hero", d.setAttribute("data-sbh", k);
        d.innerHTML = '<div class="sbh-hero-ic">' + svg(22, IC[k]) + '</div><div class="sbh-hero-tx"><h2></h2><p></p></div>';
        d.querySelector("h2").textContent = HERO[k][0], d.querySelector("p").textContent = HERO[k][1];
        v.insertBefore(d, v.firstChild);
    }
    // شريط الأدوات تحت الهيدر (بدل ما كانوا مبعثرين): «مجلد اليوم» بجهة، و«فحص الجهاز» و«تحقق من تحديث» و«نسخة عرضي» بالجهة التانية،
    // كلهم حبوب صغيرة بسطر واحد. منحرّك نفس الأزرار (مش نسخ عنها) فكل كودها بيضل شغّال؛ سطر ألوان الإضافة (لون واحد مخفي) بيختفي إذا فضي.
    function bar() {
        var modes = document.getElementById("modes");
        if (!modes || !modes.parentNode) return;
        var b = document.getElementById("sbh-bar");
        if (!b) {
            b = document.createElement("div");
            b.id = "sbh-bar", b.innerHTML = '<div class="sbh-bar-s"></div><div class="sbh-bar-e"></div>';
            var yr = document.getElementById("yt-row");
            modes.parentNode.insertBefore(b, yr && yr.parentNode === modes.parentNode ? yr : modes);
        }
        var S = b.firstChild, E = b.lastChild;
        var day = document.getElementById("day-open");
        day && day.parentNode !== S && S.appendChild(day);
        var up = document.querySelector(".upd-inline") || document.getElementById("upd-row");
        up && up.parentNode !== E && E.insertBefore(up, E.firstChild);
        var yt = document.getElementById("yt-open");
        if (yt && yt.parentNode !== E) {
            var yr2 = yt.parentNode;
            E.appendChild(yt);
            yr2 && "yt-row" === yr2.id && !yr2.children.length && yr2.remove();
        }
        var tr = document.getElementById("theme-row");
        if (tr) {
            var vis = Array.prototype.some.call(tr.querySelectorAll(".swatch"), function (c) { return c.getBoundingClientRect().width > 0 });
            tr.classList.toggle("sbh-empty", !vis);
        }
    }
    // مراحل العمل متل «نقاش الساعة»: خطوة «القوالب والبناء» بتنقسم لخطوتين مرقّمتين (القالب، البناء)
    // منحرّك نفس صفوف الأزرار لخطوة جديدة (مش نسخ)، فكل شي بيضل شغّال. منستنّى الكود اللي بيرتّب الأزرار يخلص أول.
    var T0 = Date.now();
    function retitle(h, txt) {
        if (!h) return;
        for (var nd = h.firstChild; nd; nd = nd.nextSibling) if (3 === nd.nodeType && nd.nodeValue.trim()) { nd.__sbOrig = txt, nd.nodeValue = txt; return }
        h.insertBefore(document.createTextNode(txt), h.firstChild);
    }
    function split(src, id, num, title, rows) {
        if (!src || document.getElementById(id) || !rows.length) return null;
        var sec = document.createElement("section");
        sec.className = "step", sec.id = id;
        sec.innerHTML = '<div class="num">' + num + '</div><div class="body"><h2></h2><div class="step-content"></div></div>';
        sec.querySelector("h2").textContent = title;
        var box = sec.querySelector(".step-content");
        rows.forEach(function (r) { r && box.appendChild(r) });
        src.parentNode.insertBefore(sec, src.nextSibling);
        return sec;
    }
    function stages() {
        // الخام: ٣ القالب، ٤ البناء (البناء + «بعد البناء»)
        var r3 = document.getElementById("raw-st3"), rb = document.getElementById("raw-build"), sp = r3 && r3.querySelector(".actions-special");
        if (r3 && rb && sp && !document.getElementById("raw-st4") && r3.contains(rb)) {
            var row = rb.closest(".actions");
            split(r3, "raw-st4", "٤", "البناء", [row, sp]) && retitle(r3.querySelector(".body > h2"), "القالب");
        }
        // اقتباس: ٣ الفيديو والقالب، ٤ البناء (بيبيّن ويختفي مع الخطوة ٣)
        var q3 = document.getElementById("q-st3"), qb = document.getElementById("q-build"), qa = qb && qb.closest(".actions");
        var ready = qa && qa.querySelector(".q-after") && (qb.closest(".step-content") && qb.closest(".step-content").__sbIcons || Date.now() - T0 > 14e3);
        if (q3 && ready && !document.getElementById("q-st4") && q3.contains(qb)) {
            var q4 = split(q3, "q-st4", "٤", "البناء", [qa]);
            if (q4) {
                retitle(q3.querySelector(".body > h2"), "الفيديو والقالب");
                q4.hidden = q3.hidden;
                new MutationObserver(function () { q4.hidden = q3.hidden }).observe(q3, { attributes: !0, attributeFilter: ["hidden"] });
            }
        }
    }
    // مربع الرسائل تحت التابات (الخام، اقتباس، الفيديوغراف…) متل «نقاش الساعة»: كرت صغير فيه آخر مرحلة وشريط تقدّم،
    // والرسائل كلها مطويّة تحت «السجل». #log نفسه بيضل متل ما هو (الكود بيكتب فيه)، منقرا منه بس.
    function status() {
        var L = document.getElementById("log");
        if (!L || document.getElementById("sbh-st")) return;
        var st = document.createElement("div");
        st.id = "sbh-st", st.className = "sbh-st", st.hidden = !0;
        st.innerHTML = '<div class="sbh-st-row"><span class="sbh-st-tx"></span><span class="sbh-st-pct"></span></div><div class="sbh-st-bar" hidden><div class="sbh-st-fill"></div></div>';
        var w = document.createElement("details");
        w.id = "sbh-logw", w.className = "sbh-logw", w.innerHTML = "<summary>السجل <span class=\"sbh-logn\"></span></summary>";
        try { w.open = "1" === localStorage.getItem("sb.logopen") } catch (e) {}
        w.addEventListener("toggle", function () { try { localStorage.setItem("sb.logopen", w.open ? "1" : "0") } catch (e) {} });
        // الكرت والسجل جوّا التاب نفسه (آخر خطوة فيه)، مش صندوق مشترك تحت كل التابات. «تحميل» و«شبكات» و«نقاش الساعة» إلهم حالتهم.
        var box = document.createElement("div"), home = L.parentNode, homeNext = L;
        box.id = "sbh-stw", box.appendChild(st), box.appendChild(w), home.insertBefore(box, L), w.appendChild(L);
        var SPOT = { vg: ["st4"], raw: ["raw-st4", "raw-st3"], quote: ["q-st4", "q-st3", "q-st1"], reel: ["st-s4"] };
        function place() {
            var at = null;
            Object.keys(SPOT).some(function (k) {
                var v = document.getElementById("view-" + k);
                if (!v || v.hidden) return !1;
                SPOT[k].some(function (id) { var x = document.getElementById(id); return x && !x.hidden && v.contains(x) && (at = x.querySelector(".body > .step-content") || x.querySelector(".body")) });
                return !0;
            });
            at ? box.parentNode !== at && at.appendChild(box) : box.parentNode !== home && home.insertBefore(box, homeNext.parentNode === home ? homeNext : null);
            box.hidden = !at;
        }
        var tx = st.querySelector(".sbh-st-tx"), pc = st.querySelector(".sbh-st-pct"), br = st.querySelector(".sbh-st-bar"), fl = st.querySelector(".sbh-st-fill"), cnt = w.querySelector(".sbh-logn");
        var pend = 0;
        function render() {
            pend = 0;
            try { place() } catch (e) {}
            var deb = document.getElementById("view-deb"), off = "none" === L.style.display || !!(deb && !deb.hidden), last = L.lastElementChild, t = last ? last.textContent.trim() : "", k = last ? last.className || "" : "";
            w.hidden = off || !L.children.length, st.hidden = off || !t;
            cnt.textContent = L.children.length ? "(" + L.children.length + ")" : "";
            if (st.hidden) return;
            var pm = /(\d+(?:\.\d+)?)\s*%(?!.*\d\s*%)/.exec(t), kind = /\be\b/.test(k) ? "err" : /\bw\b/.test(k) ? "warn" : /\bok\b/.test(k) ? "ok" : "";
            var run = !kind && (pm || /(…|\.\.\.)\s*$/.test(t));
            st.className = "sbh-st" + (kind ? " is-" + kind : run ? " is-run" : "");
            tx.textContent = t, pc.textContent = pm ? Math.round(+pm[1]) + "%" : "";
            br.hidden = !(pm || run) || !!kind, br.classList.toggle("is-ind", !pm), fl.style.width = pm ? Math.min(100, +pm[1]) + "%" : "";
        }
        new MutationObserver(function () { pend || (pend = setTimeout(render, 60)) }).observe(L, { childList: !0, subtree: !0, characterData: !0, attributes: !0, attributeFilter: ["style", "class"] });
        // «نقاش الساعة» إله حالته وسجلّه، فما منعرض رسائل التاب التاني تحته
        document.addEventListener("click", function (ev) { ev.target && ev.target.closest && ev.target.closest("#modes") && setTimeout(render, 30) }, !0);
        render();
    }
    // «شبكات»: علي ما بدّه شرح «بيعمل سيكونس جديد عمودي…» ولا زر «اكسبورت شبكات» (منخبّيهم بس، الكود ما بيتغيّر)
    function netTidy() {
        var x = document.getElementById("sn-nexp");
        x && !x.hidden && (x.hidden = !0, x.style.setProperty("display", "none", "important"));
        Array.prototype.forEach.call(document.querySelectorAll("#view-net .sn-hint"), function (h) { /^بيعمل سيكونس جديد عمودي/.test(h.textContent.trim()) && h.remove() });
        // رسالة «اعمل السيكونس» كانت تقول «وبعدين اكسبورت»
        var m = document.getElementById("sn-nmsg");
        m && !m.__sbObs && (m.__sbObs = 1, new MutationObserver(function () {
            var t = m.textContent, t2 = t.replace(/،\s*وبعدين «اكسبورت»\./, ".");
            t2 !== t && (m.textContent = t2);
        }).observe(m, { childList: !0, characterData: !0, subtree: !0 }));
    }
    // التحديث: أيقونة صغيرة جنب الترس (كبستها بتفحص وبتفتح نافذة التحديث إذا في)، وزر أخضر «ثبّت التحديث» جنبها
    // بيبيّن لحاله لما ينزل تحديث والأداة مفتوحة. نفس الأزرار تبع js/updater.js (منحرّكها ومنغيّر شكلها بس).
    function updIcon() {
        var gear = document.getElementById("sb-gear"), chk = document.getElementById("upd-check"), go = document.getElementById("upd-go");
        if (!gear || !chk || !gear.parentNode) return;
        var g = document.getElementById("sbh-hbtns");
        if (!g) { g = document.createElement("span"); g.id = "sbh-hbtns"; gear.parentNode.insertBefore(g, gear); g.appendChild(gear); }
        if (!chk.__sbIc) {
            chk.__sbIc = 1;
            chk.className = "sbh-hic", chk.title = "", chk.setAttribute("data-tip", "تحقق من التحديث"), chk.setAttribute("aria-label", "تحقق من التحديث");
            chk.innerHTML = svg(17, '<path d="M20 11.5A8 8 0 0 0 5.6 7"/><path d="M4 4.5V8h3.5"/><path d="M4 12.5A8 8 0 0 0 18.4 17"/><path d="M20 19.5V16h-3.5"/>');
        }
        chk.parentNode !== g && g.appendChild(chk);
        if (go) {
            go.parentNode !== g && g.appendChild(go);
            go.classList.add("sbh-updgo"), /☁/.test(go.textContent) && (go.textContent = "ثبّت التحديث");
        }
    }
    function ensure() {
        try { bar() } catch (e) {}
        try { updIcon() } catch (e) {}
        try { netTidy() } catch (e) {}
        try { status() } catch (e) {}
        try { stages() } catch (e) {}
        try {
            var modes = document.getElementById("modes");
            modes && Array.prototype.forEach.call(modes.querySelectorAll("button[data-mode]"), function (b) {
                var k = b.getAttribute("data-mode");
                IC[k] && tab(b, k);
            });
            Object.keys(HERO).forEach(hero);
            // أيقونة الشرح ⓘ بخطوات «قصة قصيرة» بتطلع لحالها فوق الخانة ← جنب عنوان الخطوة
            Array.prototype.forEach.call(document.querySelectorAll("#view-reel .step-content > .sb-i:first-child"), function (ic) {
                var h = ic.parentNode.parentNode.querySelector(":scope > h2");
                h && h.appendChild(ic);
            });
        } catch (e) {}
    }
    ensure();
    var n = 0, t = setInterval(function () { ensure(), ++n >= 75 && clearInterval(t) }, 400);
    // كل تبويب بيبيّن محتواه بس: التابات اللي بتنضاف متأخرة («شبكات»، «نقاش الساعة»، «تحميل») كل وحدة كانت بتخبّي
    // اللي بتعرفه بس، فمثلاً «شبكات» كانت تفتح و«نقاش الساعة» لسا ظاهر تحتها. بعد ما يخلص كود التبويب منخبّي أي تاب تاني.
    function only(btn) {
        var k = btn && btn.getAttribute("data-mode"), v = k && document.getElementById("view-" + k);
        if (!v || v.hidden || !v.parentNode) return;
        Array.prototype.forEach.call(v.parentNode.children, function (x) { x !== v && /^view-/.test(x.id || "") && !x.hidden && (x.hidden = !0) });
        Array.prototype.forEach.call(btn.parentNode.querySelectorAll("button[data-mode]"), function (b) { b.classList.toggle("on", b === btn) });
    }
    document.addEventListener("click", function (ev) {
        var b = ev.target && ev.target.closest && ev.target.closest("#modes button[data-mode]");
        ev.target && ev.target.closest && ev.target.closest("#modes") && setTimeout(function () { ensure(), b && only(b) }, 0);
    }, !0);
}();
