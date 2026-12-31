// «تتبّع» — أربع أشياء بس: ريبل خلف الشخص (AJ_Ripple)، كاميرا تلحقه، تثبيت ريبل/نص على جدار أو أرض، تثبيت الكادر.
// إذا على الكليب ماسك بريمير (Object Mask) متتبَّع: منحفظ المشروع ومناخد الماسك وحركته منه. غير هيك: sbtrack.py (pick / smart / cutout / rigid).
(function () {
    "use strict";
    if (window.__sbTrk) return;
    var fs = require("fs"), path = require("path"), os = require("os"), cp = require("child_process"), csi = new CSInterface(), WIN = process.platform === "win32";
    var root = decodeURIComponent(location.pathname); WIN && /^\/[a-zA-Z]:/.test(root) && (root = root.slice(1)); root = path.dirname(root);
    var STORE = path.join(os.homedir(), ".subtitlebuilder", "track"), S = null, E = function () { return window.__sbNetEng; };
    function $(id) { return document.getElementById(id); }
    function esc(v) { return JSON.stringify(v).replace(/[\u007f-\uffff]/g, function (c) { return "\\u" + ("0000" + c.charCodeAt(0).toString(16)).slice(-4); }); }
    function jsx(fn, arg, ms) {
        return new Promise(function (ok) {
            var d = false, to = setTimeout(function () { d || (d = true, ok({ ok: false, error: "لم يستجب بريمير." })); }, ms || 60000);
            var f = function (n) { return "$.evalFile(new File(" + esc(path.join(root, "jsx", n).replace(/\\/g, "/")) + "));"; };
            csi.evalScript(f("net.jsx") + f("track.jsx") + fn + "(" + (arg === undefined ? "" : esc(arg)) + ")", function (r) { if (d) return; d = true; clearTimeout(to); try { ok(JSON.parse(r)); } catch (e) { ok({ ok: false, error: "رد غير متوقع من بريمير: " + String(r).slice(0, 160) }); } });
        });
    }
    function py(a, p) { return E().py(a, p); }
    function load(p) { return new Promise(function (ok, no) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { no(new Error("تعذّر فتح الصورة")); }; im.src = url(p); }); }
    function url(p) { return "file://" + (WIN ? "/" : "") + p.replace(/\\/g, "/").split("/").map(encodeURIComponent).join("/").replace(/^([a-zA-Z])%3A/, "$1:") + "?" + (S ? S.id + (S.ver || 0) : 0); }

    // ---------------------------------------------------------------- أشكال وأيقونات
    var I = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + d + "</svg>"; };
    var ICON = '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="10" r="2.2"/><path d="M8.2 16.4c.5-1.9 2-2.9 3.8-2.9s3.3 1 3.8 2.9"/>';
    var MAN = '<circle cx="12" cy="9.5" r="2.4"/><path d="M7.6 18c.4-3 2.1-4.6 4.4-4.6s4 1.6 4.4 4.6"/>';
    var LOOKS = [
        { id: "ripple", n: "ريبل خلف الشخص", kind: "person", h: "انقر على الشخص", ic: MAN + '<path d="M5.6 5.6a9 9 0 0 0 0 12.8M18.4 5.6a9 9 0 0 1 0 12.8"/>', cut: 1, drag: 1, rip: 1 },
        { id: "dim", n: "تعتيم الخلفية", kind: "person", h: "انقر على الشخص", ic: '<rect x="3.5" y="4" width="17" height="16" rx="2.5" stroke-dasharray="2.5 2.5"/>' + MAN, cut: 1 },
        { id: "camera", n: "كاميرا تلحقه", kind: "person", h: "انقر على الشخص", ic: '<rect x="3" y="7" width="12" height="10" rx="2.5"/><path d="m15 11 6-3v8l-6-3z"/>' },
        { id: "pin", n: "على جدار أو أرض", kind: "pin", h: "انقر على المكان الذي تريد التثبيت عليه", ic: '<path d="M12 21s6-5.7 6-10.500a6 6 0 0 0-12 0C6 15.3 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/>', rip: 1, drag: 1 },
        { id: "lock", n: "تثبيت الكادر", kind: "lock", ic: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><rect x="9" y="11" width="6" height="4.5" rx="1"/><path d="M10.3 11V9.800a1.7 1.7 0 0 1 3.4 0V11"/>' }
    ];
    function look() { return LOOKS.filter(function (l) { return l.id === S.o.look; })[0]; }
    var CSS = "#tk{position:fixed;inset:0;z-index:9999;background:var(--bg);color:var(--text);display:flex;flex-direction:column;direction:rtl}#tk *{box-sizing:border-box}#tk [hidden]{display:none!important}" +
        "#tk .h{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--line);flex:none}#tk .h svg{width:20px;height:20px;color:var(--accent-t)}#tk .h b{font-size:15px;flex:1}" +
        "#tk button{font:inherit;color:inherit;cursor:pointer}#tk .p{height:32px;padding:0 13px;border-radius:99px;border:1px solid var(--line);background:transparent;font-size:12.5px;display:inline-flex;align-items:center;gap:6px;box-shadow:none}#tk .p:hover{border-color:var(--accent2)}#tk .p.on{border-color:var(--accent2);background:rgba(16,70,229,.22)}#tk .p svg{width:16px;height:16px}" +
        "#tk .b{flex:1;min-height:0;display:flex;gap:12px;padding:10px 12px}#tk .st{flex:1;min-width:0;display:flex;flex-direction:column;gap:7px;align-items:center}#tk .cv{flex:1;min-height:0;width:100%;position:relative;display:flex;align-items:center;justify-content:center}" +
        "#tk canvas{max-width:100%;max-height:100%;border-radius:10px;background:#000;display:block;touch-action:none}#tk .hint{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:rgba(10,13,20,.86);padding:7px 14px;border-radius:99px;font-size:13px;white-space:nowrap;pointer-events:none;max-width:96%;overflow:hidden;text-overflow:ellipsis}#tk .hint.e{background:#5a1717;white-space:normal;border-radius:12px;text-align:center}" +
        "#tk .bar{width:100%;height:4px;border-radius:9px;background:var(--card2);overflow:hidden;flex:none}#tk .bar i{display:block;height:100%;width:0;background:var(--accent2);transition:width .25s}" +
        "#tk .tl{width:100%;display:flex;align-items:center;gap:9px;flex:none;direction:ltr}#tk .tl>button{width:32px;padding:0;justify-content:center;flex:none}#tk .rg{position:relative;flex:1;height:30px;cursor:pointer;touch-action:none}#tk .rg .l{position:absolute;top:13px;left:0;right:0;height:4px;border-radius:9px;background:var(--card2)}#tk .rg .f{position:absolute;top:13px;height:4px;background:var(--accent2)}#tk .rg .k{position:absolute;top:6px;width:9px;height:18px;margin-left:-4.5px;border-radius:4px;background:#fff;cursor:ew-resize}#tk .rg .c{position:absolute;top:2px;width:2px;height:26px;margin-left:-1px;background:var(--red)}" +
        "#tk .sd{width:292px;flex:none;display:flex;flex-direction:column;gap:9px;min-height:0}#tk .sc{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:9px}#tk .g{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}" +
        "#tk .g button{height:62px;border-radius:12px;border:1px solid var(--line);background:var(--card);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:11.5px;padding:0 3px;line-height:1.2}#tk .g svg{width:21px;height:21px;color:var(--accent-t)}#tk .g button:hover{border-color:var(--accent2)}#tk .g button.on{border-color:var(--accent2);background:rgba(16,70,229,.24)}#tk .g button.on svg{color:#fff}" +
        "#tk input[type=text]{width:100%;height:34px;border-radius:10px;border:1px solid var(--line);background:var(--card2);color:var(--text);padding:0 10px;font:inherit}#tk .r{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--muted)}#tk .r input[type=range]{flex:1;min-width:0;accent-color:var(--accent2)}#tk .r span{min-width:40px}" +
        "#tk .d{width:22px;height:22px;border-radius:50%;border:2px solid var(--line);padding:0}#tk .d.on{outline:2px solid var(--accent2);outline-offset:2px}#tk .go{height:44px;width:100%;border:0;border-radius:99px;background:var(--accent)!important;color:#fff!important;font-weight:700;font-size:14px;flex:none}#tk .go:disabled{opacity:.4;cursor:default}" +
        "@media(max-width:560px){#tk .b{flex-direction:column}#tk .st{flex:1.15}#tk .sd{width:100%;flex:1}#tk .g button{height:56px}}";

    function ui() {
        var o = $("tk"); o && o.remove();
        var d = document.createElement("div"); d.id = "tk";
        d.innerHTML = "<style>" + CSS + '</style><div class="h">' + I(ICON) + '<b>تتبّع</b><button class="p" id="tk-new" hidden>اختيار شخص آخر</button><button class="p" id="tk-x">إغلاق</button></div>' +
            '<div class="b"><div class="st"><div class="cv"><canvas id="tk-cv"></canvas><div class="hint" id="tk-hint"></div></div><div class="bar" id="tk-bar" hidden><i></i></div>' +
            '<div class="tl" id="tk-tl" hidden><button class="p" id="tk-play"></button><div class="rg" id="tk-rg"><div class="l"></div><div class="f"></div><div class="c"></div><div class="k" data-k="a" title="بداية الظهور"></div><div class="k" data-k="b" title="نهاية الظهور"></div></div></div>' +
            '<div class="r" id="tk-lv" hidden><button class="p" data-l="-1">تحديد أضيق</button><button class="p" data-l="1">تحديد أوسع</button></div></div>' +
            '<div class="sd" id="tk-sd"><div class="sc"><div class="g">' + LOOKS.map(function (l) { return '<button data-k="' + l.id + '">' + I(l.ic) + l.n + "</button>"; }).join("") + "</div>" +
            '<div class="r" id="tk-w"><button class="p" data-w="ripple">ريبل</button><button class="p" data-w="own">نص أو عنصر آخر</button></div>' +
            '<div class="r" id="tk-f"><button class="p" data-f="0">على الجدار</button><button class="p" data-f="1">على الأرض</button></div>' +
            '<div class="r" id="tk-e" style="flex-wrap:wrap"><span id="tk-en" style="flex:1 1 100%;color:var(--text)"></span><button class="p" id="tk-eg">خذ العنصر المحدّد</button></div>' +
            '<label class="r" id="tk-sr"><span>الحجم</span><input type="range" id="tk-size" min="40" max="220"></label><label class="r" id="tk-ar"><span>القوة</span><input type="range" id="tk-al" min="10" max="100"></label>' +
            '<label class="r" id="tk-dr"><input type="checkbox" id="tk-dim">مع تعتيم الخلفية</label><label class="r" id="tk-kr"><span>التعتيم</span><input type="range" id="tk-dk" min="15" max="95"></label>' +
            '<div class="r" id="tk-note" style="line-height:1.6"></div></div><button class="go" id="tk-go" disabled>إضافة إلى التايم لاين</button><button class="p" id="tk-undo" hidden style="justify-content:center">تراجع عن الإضافة</button></div></div>';
        document.body.appendChild(d); document.documentElement.style.overflow = "hidden";
        $("tk-x").onclick = close; $("tk-new").onclick = function () { stop(); S.prem = null; S.pstill = 0; S.cache = {}; again(); };
        d.querySelectorAll(".g button").forEach(function (b) { b.onclick = function () { if (S.st === "busy" || S.st === "load") return; mode(b.dataset.k); }; });
        d.querySelectorAll("#tk-w button").forEach(function (b) { b.onclick = function () { S.o.what = b.dataset.w; S.o.dx = S.o.dy = 0; S.o.size = 100; keep(); sync(); draw(); }; });
        d.querySelectorAll("#tk-f button").forEach(function (b) { b.onclick = function () { S.o.flat = Number(b.dataset.f); keep(); sync(); draw(); }; });
        $("tk-eg").onclick = async function () { var e = await jsx("tk_elem"); if (e.ok && e.elem) { S.c.elem = e.elem; S.o.dx = S.o.dy = 0; S.o.size = 100; } sync(); sprite(); if (!e.elem) { hint("حدّد النص أو العنصر في التايم لاين أولًا", 1); } };
        d.querySelectorAll("#tk-lv button").forEach(function (b) { b.onclick = function () { var n = S.pk.best + Number(b.dataset.l); if (S.pk.levels[n]) { S.pk.best = n; track(); } }; });
        [["tk-size", "size"], ["tk-al", "al"], ["tk-dk", "dk"]].forEach(function (q) { $(q[0]).oninput = function () { S.o[q[1]] = this.type === "range" ? Number(this.value) : this.value; keep(); S.play || draw(); }; });
        $("tk-dim").onchange = function () { S.o.dim = this.checked; keep(); sync(); draw(); };
        $("tk-play").onclick = function () { S.play ? stop() : play(); }; $("tk-go").onclick = apply; $("tk-undo").onclick = undo;
        var cv = $("tk-cv"), g = null;
        // بريمير بيبعت أحداث mouse بس، مش pointer. الحركة والإفلات على النافذة كلها حتى ما يضيع السحب برّا الصورة
        cv.onmousedown = function (e) { if (e.button) return; e.preventDefault();
            var p = pt(e); if (S.st === "pick") return look().kind === "pin" ? pin(p) : look().kind === "person" ? pick(p) : 0;
            if (S.st === "ready" && look().drag) { g = [p, S.o.dx, S.o.dy]; }
        };
        var cvMove = function (e) { if (!g) return; S.real = null; var p = pt(e); S.o.dx = g[1] + p[0] - g[0][0]; S.o.dy = g[2] + p[1] - g[0][1]; S.play || draw(); }; var cvUp = function (e) { // نقرة بدون سحب على شخص تاني: بتختاره
            var q = g; g = null; if (!q || S.kind !== "person" || S.pstill || S.st !== "ready") return; var p = pt(e), i = S.cur || 0, a = at2(i); if (Math.hypot(p[0] - q[0][0], p[1] - q[0][1]) > 8 || !look().cut && !look().drag) return;
            if (Math.abs(p[0] - a.x) < a.w * .8 && p[1] > a.ty - a.h * .15 && p[1] < a.ty + a.h * 1.15) return; var f = image("f", i); if (!okI(f)) return;
            S.o.dx = S.o.dy = 0; stop(); S.t = S.tr.frames[i].t; S.x0 = S.V[i]; S.still = f; S.prem = null; S.cache = {}; S.tr = null; pick(p);
        };
        var rg = $("tk-rg"), m = null;
        function at(e) { var r = rg.getBoundingClientRect(); return Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (S.n - 1); }
        rg.onmousedown = function (e) { if (e.button) return; e.preventDefault(); m = e.target.dataset.k || "c"; rgMove(e); };
        var rgMove = function (e) { if (!m) return; var v = Math.round(at(e)); if (m === "a") S.a = Math.min(v, S.b - 12 > 0 ? S.b - 12 : 0); else if (m === "b") S.b = Math.max(v, Math.min(S.n - 1, S.a + 12)); stop(); S.cur = v; draw(); }; window.onmousemove = function (e) { if (!$("tk") || !S) return; cvMove(e); rgMove(e); }; window.onmouseup = function (e) { if (!$("tk") || !S) return; cvUp(e); m = null; };
    }
    function pt(e) { var c = $("tk-cv"), r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * S.W, (e.clientY - r.top) / r.height * S.H]; }
    function hint(t, err) { var h = $("tk-hint"); if (!h) return; h.hidden = !t; h.textContent = t || ""; h.className = "hint" + (err ? " e" : ""); }
    function bar(v) { var b = $("tk-bar"); if (!b) return; b.hidden = v == null; b.firstChild.style.width = Math.round((v || 0) * 100) + "%"; }
    function wait(ms) { return new Promise(function (q) { setTimeout(q, ms); }); }
    function keep() { if (S) S.real = null; try { localStorage.setItem("sb.trk", JSON.stringify({ look: S.o.look, size: S.o.size, al: S.o.al, flat: S.o.flat, what: S.o.what, dim: S.o.dim, dk: S.o.dk })); } catch (e) {} }
    function own() { return !!look().rip && S.o.what === "own"; }
    function dim() { return S.o.look === "dim" || S.o.look === "ripple" && S.o.dim; }
    function sync() {
        var l = look(), r = S.st === "ready", d = $("tk"), rp = l.rip && !own(); if (!d) return; if (r && !S.busy) sprite();
        d.querySelectorAll(".g button").forEach(function (b) { b.classList.toggle("on", b.dataset.k === l.id); }); d.querySelectorAll("#tk-w button").forEach(function (b) { b.classList.toggle("on", b.dataset.w === S.o.what); }); d.querySelectorAll("#tk-f button").forEach(function (b) { b.classList.toggle("on", Number(b.dataset.f) === (S.o.flat ? 1 : 0)); });
        $("tk-w").hidden = !l.rip; $("tk-dr").hidden = l.id !== "ripple"; $("tk-dim").checked = S.o.dim; $("tk-kr").hidden = !dim(); $("tk-dk").value = S.o.dk; $("tk-f").hidden = !(l.id === "pin" && !own()); $("tk-e").hidden = !own(); $("tk-sr").hidden = !l.rip; $("tk-ar").hidden = !rp;
        $("tk-en").textContent = S.c && S.c.elem ? "العنصر: " + S.c.elem.name : "لم تحدّد عنصرًا بعد";
        $("tk-size").value = S.o.size; $("tk-al").value = S.o.al;
        $("tk-note").textContent = own() ? (l.id === "pin" ? "ضع النص أو العنصر فوق الفيديو، ثم انقر على الجدار أو الأرض خلفه. اسحبه على الصورة لتغيير مكانه." : "ضع النص أو العنصر فوق الفيديو. يظهر خلف الشخص ويتحرك معه. اسحبه على الصورة لتغيير مكانه.") : l.kind === "person" ? (S.prem ? "القصّ من ماسك بريمير، والحركة من تتبّع الأداة. لتستخدم قصّ الأداة أو تختار شخصًا آخر: اضغط «اختيار شخص آخر»." : l.cut ? "لاستخدام ماسك بريمير: ارسم Object Mask على الشخص واضغط Track، ثم افتح «تتبّع». من دون ماسك تقصّ الأداة الشخص بنفسها." : "") : l.id === "lock" ? S.lockMsg || "" : l.rip ? "اسحب الريبل على الصورة لتغيير مكانه." : "";
        $("tk-tl").hidden = !r || S.n < 2 || !!(S.pstill && S.kind === "person"); $("tk-new").hidden = !(r && l.kind !== "lock"); $("tk-new").textContent = l.kind === "pin" ? "اختيار مكان آخر" : "اختيار شخص آخر"; $("tk-go").disabled = !r || own() && !S.c.elem; $("tk-lv").hidden = !(r && l.kind === "person" && S.pk && S.pk.levels.length > 1);
        $("tk-go").textContent = l.id === "camera" ? "تطبيق على الفيديو" : l.id === "lock" ? "تثبيت الكادر" :  S.edit || S.last === "own" ? "تحديث على التايم لاين" : "إضافة إلى التايم لاين";
        $("tk-cv").style.cursor = S.st === "pick" ? "crosshair" : r && l.drag ? "move" : "default"; $("tk-play").innerHTML = S.play ? I('<path d="M9 6v12M15 6v12"/>') : I('<path d="M8 5.5v13l10.5-6.5z"/>');
        hint(S.st === "pick" && l.h ? l.h : "");
    }
    // كل نوع تتبّع (شخص / مكان / كادر) بيضل محفوظ لما تتنقّل بين الخيارات
    var KEEP = ["tr", "n", "fps", "V", "P", "vis", "cam", "a", "b", "im", "pk", "sel", "person", "pd", "keysL"];
    function stash() { if (!S.tr) return; var o = {}; KEEP.forEach(function (k) { o[k] = S[k]; }); S.cache[S.kind] = o; }
    function again() { S.kind = look().kind; S.tr = S.sel = S.dot = S.cur = null; S.n = 1; S.st = "pick"; sync(); draw(); if (S.kind === "lock") pin(null); }
    function mode(id) {
        stop(); stash(); S.o.look = id; S.o.dx = S.o.dy = 0; keep(); var k = look().kind, c = S.cache[k]; if (S.kind === k && S.tr) return again2();
        if (c) { KEEP.forEach(function (q) { S[q] = c[q]; }); S.kind = k; S.st = "ready"; return again2(); }
        if (k === "person" && S.prem) return S.pstill ? premReady() : premTrack(); again();
    }

    // مكان الفيديو على الشاشة بيتغيّر (كاميرا تلحقه، تراجع، أو تعديل بالإيد): منعيد الحساب عليه بدون تتبّع جديد
    async function fresh() {
        if (!S.tr) return; var me = S, a = S.a, b = S.b, st = S.st, cur = S.cur; S.a0 = a; S.b0 = b; await ready(S.tr, 1); if (me !== S) return; stop(); S.a = a; S.b = b; S.a0 = S.b0 = null; S.cur = cur; S.st = st; S.x0 = S.V[S.j0]; draw();
    }
    async function again2() { var me = S; S.st = "busy"; sync(); try { await fresh(); if (me !== S) return; S.st = "ready"; sync(); restart(); } catch (e) { if (me === S) { S.st = "ready"; sync(); hint(e.message, 1); } } }

    // ---------------------------------------------------------------- فتح
    async function open() {
        var o = {}; try { o = JSON.parse(localStorage.getItem("sb.trk") || "{}"); } catch (e) {}
        S = { id: Date.now().toString(36), st: "load", o: Object.assign({ look: "ripple", size: 100, al: 100, flat: 0, what: "ripple", dim: false, dk: 60 }, o, { dx: 0, dy: 0 }), W: 1080, H: 1920, im: {}, n: 1, cache: {}, pd: "p" };
        if (!look()) S.o.look = "ripple"; var me = S; ui(); sync(); hint("جارٍ قراءة الفيديو…"); clean();
        try {
            if (!E()) throw new Error("محرك التتبّع لم يُحمَّل بعد. أغلق اللوحة وافتحها من جديد.");
            if (!await E().check()) { hint("أول مرة: جارٍ تجهيز محرك التتبّع…"); if (!await E().install()) throw new Error("تعذّر تجهيز محرك التتبّع. جرّب من تبويب «شبكات»."); }
            var c = await jsx("tk_read"); if (!c.ok) throw new Error(c.error); if (c.reversed) throw new Error("الفيديو معكوس. ألغِ العكس ثم أعد المحاولة.");
            if (me !== S) return; S.c = c; S.W = c.seqW; S.H = c.seqH; S.dir = path.join(STORE, S.id); fs.mkdirSync(path.join(S.dir, "p"), { recursive: true }); fs.mkdirSync(path.join(S.dir, "m"), { recursive: true });
            var old = null; if (c.own) try { old = JSON.parse(fs.readFileSync(path.join(STORE, c.own, "state.json"), "utf8")); if (old.c.path !== c.path) old = null; } catch (e) {}
            var sp = c.speed || 1; S.src = function (T) { return c.inPoint + (T - c.start) * sp; }; S.T = function (t) { return c.start + (t - c.inPoint) / sp; };
            if (old) { // فتح إضافة سابقة للتعديل: نفس التتبّع بدون إعادة
                fs.rmSync(S.dir, { recursive: true, force: true }); S.back = old.back; S.backE = old.backE; S.mvId = old.mvId; S.pl = old.pl || { look: old.o.look, what: old.o.what }; S.id = c.own; S.dir = path.join(STORE, c.own); S.o = old.o; S.pk = old.pk; S.t = old.t; S.k0 = old.k0; S.x0 = old.x0; S.a0 = old.a; S.b0 = old.b; S.kill = c.ownIds; S.edit = 1; S.last = "place"; S.kind = look().kind; S.pd = "p"; S.prem = old.prem; S.pstill = old.pstill; S.moved = old.moved; if (S.pstill) { S.still = await load(path.join(S.dir, "f.jpg")); S.moved = old.moved; await premReady(); $("tk-undo").hidden = false; return; }
                // تموّج على جدار أو تثبيت كادر: تتبّعه بملفه هو، مش بملف الشخص
                var kf = path.join(S.dir, S.kind + "-t.json"); if (S.kind !== "person" && fs.existsSync(kf)) S.pd = S.kind + "-p"; else kf = path.join(S.dir, "track.json");
                await ready(JSON.parse(fs.readFileSync(kf, "utf8"))); $("tk-undo").hidden = false; return;
            }
            var mv = c.keyed && movAll()[movKey(c)]; if (mv && mv.back) { S.back = mv.back; S.back.id = c.nodeId; S.mvId = mv.id; $("tk-undo").hidden = false; }
            S.t = Math.min(S.src(c.end) - 0.05, Math.max(c.inPoint, S.src(c.playhead)));
            var f = path.join(S.dir, "f.jpg"), sb = path.join(S.dir, "seq"); await Promise.all([py(["frame", c.path, String(S.t), f, "1280"]), jsx("sbn_seqFrame", { path: sb })]);
            S.still = await load(f); if (!c.mediaW) { c.mediaW = S.still.naturalWidth; c.mediaH = S.still.naturalHeight; }
            var x = await jsx("tk_xf", { seqId: c.seqId, ref: ref(), times: [S.t] }); if (!x.ok) throw new Error(x.error);
            S.k0 = 1; // «ملاءمة لحجم الإطار» بتغيّر الحجم بدون ما تبيّن بالـ Scale: منقيسه من الشاشة نفسها
            try { for (var w = 0; w < 25 && !fs.existsSync(sb + ".png"); w++) await new Promise(function (r) { setTimeout(r, 100); }); await new Promise(function (r) { setTimeout(r, 150); }); var g = await py(["register", f, sb + ".png"]); if (g.view) { var q = S.W / ((g.view[2] - g.view[0]) * c.mediaW) / (x.xf[0][2] / 100); if (Math.abs(q - 1) > 0.04 && q > 0.05 && q < 20) S.k0 = q; } } catch (e) {}
            S.x0 = x.xf[0]; if (me !== S) return;
            try { S.seqI = await load(sb + ".png"); } catch (e) {}
            // ماسك بريمير: منحفظ المشروع (الماسك وحركته بينكتبوا جنب ملف المشروع وقت الحفظ) ومنقرأه
            if (await hasMasks()) { hint("جارٍ حفظ المشروع وقراءة ماسك بريمير…"); var sv = await jsx("tk_save", null, 180000); if (sv.ok) { var pm = await readMask(sv.path, c); if (me !== S) return; S.prem = pm; } }
            if (me !== S) return; S.kind = look().kind; if (S.prem && S.kind === "person") await premTrack(); else again();
        } catch (e) { me === S && (hint(e.message, 1), S.st = "err"); }
    }
    // حالة الكليب قبل «كاميرا تلحقه» أو «تثبيت الكادر»: ما في إضافة فوق الفيديو ندلّ عليها، فمنحفظها بملف
    // لحتى يضل «تراجع» شغال بعد إغلاق اللوحة أو المشروع
    var MOVES = path.join(STORE, "moves.json");
    function movKey(c) { return c.seqId + "|" + c.path + "|" + Math.round(c.startAbs * 100); }
    function movAll() { try { return JSON.parse(fs.readFileSync(MOVES, "utf8")) || {}; } catch (e) { return {}; } }
    function movSet(v) { try { var m = movAll(), k = movKey(S.c), ks; delete m[k]; if (v) m[k] = v; ks = Object.keys(m); while (ks.length > 200) delete m[ks.shift()]; fs.writeFileSync(MOVES, JSON.stringify(m)); } catch (e) {} }
    async function hasMasks() { var r = await jsx("sbn_projPath"), p = r && r.path; if (!p) return false; try { return fs.readdirSync(p.replace(/\.prproj$/i, "") + " Masks").some(function (f) { return /\.prmf$/.test(f); }); } catch (e) { return false; } }
    async function readMask(pj, c) {
        try {
            var best = null; (await E().findMasks(pj, c)).masks.forEach(function (m) { var f = []; try { f = E().readMask(m.file).filter(function (q) { return q.bw > 2 && q.bh > 2; }); } catch (e) {} if (f.length > 3 && (!best || f.length > best.length)) best = f; });
            if (!best) return null; var kx = c.mediaW / best[0].dim[0], ky = c.mediaH / best[0].dim[1]; return best.map(function (q) { return { t: q.t, x: q.x * kx, y: q.y * ky, w: q.bw * kx, h: q.bh * ky }; });
        } catch (e) { return null; }
    }
    // عليه ماسك بريمير: مين الشخص بنعرفه من الماسك، والحركة من تتبّع الأداة (أنعم، وما بتتأثر لما حدا يغطيه)
    async function premTrack() {
        var me = S, c = S.c, q = S.prem.reduce(function (a, b) { return Math.abs(b.t - S.t) < Math.abs(a.t - S.t) ? b : a; }), B = [(q.x - q.w / 2) / c.mediaW, (q.y - q.h / 2) / c.mediaH, q.w / c.mediaW, q.h / c.mediaH], best = null;
        S.kind = "person"; S.st = "busy"; S.busy = 1; S.tr = null; sync(); hint("جارٍ قراءة ماسك بريمير…"); draw();
        for (var d of [.25, 0, .35]) { try { var k = await withModel(function () { return py(["pick", c.path, String(S.t), String(q.x / c.mediaW), String((q.y - q.h * d) / c.mediaH), path.join(S.dir, "pk")]); }); if (me !== S) return;
            k.levels.forEach(function (l, i) { var b = l.box, w = Math.min(B[0] + B[2], b[0] + b[2]) - Math.max(B[0], b[0]), h = Math.min(B[1] + B[3], b[1] + b[3]) - Math.max(B[1], b[1]), n = w > 0 && h > 0 ? w * h : 0, u = n / (B[2] * B[3] + b[2] * b[3] - n); if (!best || u > best.u) best = { u: u, i: i, k: k }; }); if (best && best.u > .6 && best.k === k) break; } catch (e) {} if (me !== S) return; best = null; }
        if (best) { S.pk = best.k; S.pk.best = best.i; await track(); if (me !== S || S.st === "ready") return; }
        S.pstill = 1; S.busy = 0; S.sel = null; bar(null); await premReady();
    }
    async function premReady() {
        var c = S.c, m = S.prem, b0 = m[0], d = [], i; for (i = 1; i < m.length; i++) d.push(m[i].t - m[i - 1].t); d.sort(function (a, b) { return a - b; });
        var fr = m.filter(function (q) { return q.t >= c.inPoint - .06 && q.t <= S.src(c.end) + .06; }); if (fr.length < 4) fr = m;
        S.kind = "person"; await ready({ fps: 1 / d[d.length >> 1], bw: b0.w, bh: b0.h, bx: 0, by: 0, frames: fr.map(function (q) { return { t: q.t, x: q.x, y: q.y, s: q.h / b0.h, tx: q.x, ty: q.y - q.h / 2, w: q.w, h: q.h, st: "ok" }; }) }, 1);
        S.cur = Math.max(0, Math.min(S.n - 1, Math.round((S.t - S.tr.frames[0].t) * S.fps))); S.pd = null; sync(); draw(); if (!S.cutP) { var me = S, q = await shot(ref()); if (me === S && q) { S.cutP = q.im; draw(); } }
    }
    // تثبيت على مكان بالمشهد، أو الكادر كله (p = null)
    async function pin(p) {
        var me = S, c = S.c, k = p ? "pin" : "lock", cfg = path.join(S.dir, k + ".json"), out = path.join(S.dir, k + "-t.json"), pd = k + "-p", box = [.03, .03, .94, .94], cl = null;
        if (p) { var u = unmap(S.x0, p[0], p[1]); cl = [u[0] / c.mediaW, u[1] / c.mediaH]; if (cl[0] < 0 || cl[1] < 0 || cl[0] > 1 || cl[1] > 1) return; }
        S.st = "busy"; S.busy = 1; S.dot = p; sync(); hint(p ? "جارٍ تتبّع المكان…" : "جارٍ تحليل حركة الكاميرا…"); bar(.02); draw();
        try {
            fs.mkdirSync(path.join(S.dir, pd), { recursive: true }); fs.writeFileSync(cfg, JSON.stringify({ video: c.path, t0: Math.max(0, c.inPoint), t1: S.src(c.end) - 1e-3, tInit: S.t, click: cl, box: box, proxyDir: path.join(S.dir, pd), out: out }));
            await py(["scene", cfg], function (v) { me === S && bar(v); }); if (me !== S) return; S.busy = 0; S.pd = pd; S.kind = k; S.im = {}; S.pin0 = p; await ready(JSON.parse(fs.readFileSync(out, "utf8"))); bar(null);
        } catch (e) { if (me === S) { S.busy = 0; S.st = "pick"; S.dot = null; sync(); hint(e.message, 1); bar(null); draw(); } }
    }
    function ref() { return { nodeId: S.c.nodeId, track: S.c.track, startAbs: S.c.startAbs, path: S.c.path }; }
    function close() { stop(); if (S && (S.busy)) E().kill(); S = null; document.documentElement.style.overflow = ""; var d = $("tk"); d && d.remove(); }
    // نتائج أقدم من ١٤ يوم بتنمسح (صور معاينة بس، الملفات النهائية بمجلد المشروع)
    function clean() { try { fs.readdirSync(STORE).forEach(function (d) { var p = path.join(STORE, d); if (/^[a-z0-9]{7,10}$/.test(d) && Date.now() - (fs.existsSync(path.join(p, "state.json")) ? fs.statSync(path.join(p, "state.json")) : fs.statSync(p)).mtimeMs > 12096e5) fs.rmSync(p, { recursive: true, force: true }); }); } catch (e) {} }
    // إحداثيات الفيديو ← السيكونس
    function map(v, x, y) { var P = v[0], Q = v[1], a = v[4], b = v[5], pix = Math.abs(P) > 8 || Math.abs(Q) > 8, k = v[2] / 100 * S.k0, r = v[3] * Math.PI / 180, dx = (x - a * S.c.mediaW) * k, dy = (y - b * S.c.mediaH) * k; return [(pix ? P : P * S.W) + dx * Math.cos(r) - dy * Math.sin(r), (pix ? Q : Q * S.H) + dx * Math.sin(r) + dy * Math.cos(r)]; }
    function unmap(v, X, Y) { var o = map(v, 0, 0), k = v[2] / 100 * S.k0, r = -v[3] * Math.PI / 180, dx = (X - o[0]) / k, dy = (Y - o[1]) / k; return [dx * Math.cos(r) - dy * Math.sin(r), dx * Math.sin(r) + dy * Math.cos(r)]; }
    function img(cx, im, v, sh) { var o = map(v, 0, 0), k = v[2] / 100 * S.k0; cx.save(); cx.translate(o[0] + (sh || 0), o[1]); cx.rotate(v[3] * Math.PI / 180); cx.scale(k, k); cx.drawImage(im, 0, 0, S.c.mediaW, S.c.mediaH); cx.restore(); }

    // ---------------------------------------------------------------- اختيار وتتبّع
    async function withModel(f) {
        try { return await f(); } catch (e) {
            if (!/غير منزّل|مش منزّل/.test(e.message)) throw e;
            hint("أول مرة: جارٍ تنزيل نموذج التحديد (نحو 40 ميغابايت)…"); await py(["samget"], bar); bar(null); return await f();
        }
    }
    async function pick(p) {
        var u = unmap(S.x0, p[0], p[1]), x = u[0] / S.c.mediaW, y = u[1] / S.c.mediaH, me = S; if (x < 0 || y < 0 || x > 1 || y > 1) return;
        S.st = "busy"; S.busy = 1; S.dot = p; hint("جارٍ التحديد…"); draw();
        try { S.pk = await withModel(function () { return py(["pick", S.c.path, String(S.t), String(x), String(y), path.join(S.dir, "pk")]); }); if (me === S) await track(); }
        catch (e) { if (me === S) { S.busy = 0; S.st = "pick"; S.dot = null; sync(); hint(e.message, 1); bar(null); draw(); } }
    }
    async function track() {
        var me = S, l = S.pk.levels[S.pk.best], c = S.c, cfg = path.join(S.dir, "t.json"), out = path.join(S.dir, "track.json"); stop(); S.tr = null; S.im = {}; S.st = "busy"; S.busy = 1; S.sel = l.poly; S.dot = null; S.ver = (S.ver || 0) + 1; S.kind = "person"; S.pd = "p"; sync(); hint("جارٍ التتبّع…"); bar(0.02); draw();
        try {
            fs.writeFileSync(cfg, JSON.stringify({ video: c.path, t0: Math.max(0, c.inPoint), t1: S.src(c.end) - 1e-3, tInit: S.t, mask: l.mask, box: l.box, masks: true, masksDir: path.join(S.dir, "m"), proxyDir: path.join(S.dir, "p"), out: out }));
            await py(["smart", cfg], function (v) { me === S && bar(v); }); if (me !== S) return;
            await ready(JSON.parse(fs.readFileSync(out, "utf8"))); S.busy = 0; bar(null); save();
            if (S.tr.cutA || S.tr.cutB) { hint("توقّف التتبّع عند تغيّر اللقطة"); setTimeout(function () { me === S && S.st === "ready" && sync(); }, 3500); }
        } catch (e) { if (me === S) { S.busy = 0; S.st = "pick"; S.sel = null; sync(); hint(e.message, 1); bar(null); draw(); } }
    }
    function smooth(v, sg) { // منحنى تربيعي محلي: ناعم وبدون تأخير
        var n = v.length, r = Math.ceil(3 * sg), o = new Array(n); if (n < 5 || sg <= 0) return v.slice();
        for (var i = 0; i < n; i++) { var a = 0, b = 0, c = 0, d = 0, e = 0, p = 0, q = 0, s = 0; for (var j = Math.max(0, i - r); j <= Math.min(n - 1, i + r); j++) { var x = j - i, w = Math.exp(-x * x / (2 * sg * sg)), x2 = x * x; a += w; b += w * x; c += w * x2; d += w * x2 * x; e += w * x2 * x2; p += w * v[j]; q += w * x * v[j]; s += w * x2 * v[j]; }
            var D = a * (c * e - d * d) - b * (b * e - c * d) + c * (b * d - c * c); o[i] = Math.abs(D) < 1e-9 ? p / a : (p * (c * e - d * d) - b * (q * e - d * s) + c * (q * d - c * s)) / D; }
        return o;
    }
    async function ready(tr, still) {
        S.tr = tr; var F = tr.frames, c = S.c; S.n = F.length; S.fps = tr.fps; var x = await jsx("tk_xf", { seqId: c.seqId, ref: ref(), times: F.map(function (f) { return f.t; }) }); if (!x.ok) throw new Error(x.error);
        S.V = F.map(function (f, i) { return x.xf[x.keyed ? i : 0]; }); if (S.kind !== "person") return sceneReady(tr, still); var R = { x: [], y: [], tx: [], ty: [], w: [], h: [], s: [] };
        F.forEach(function (f, i) { var v = S.V[i], k = v[2] / 100 * S.k0 * f.s, a = map(v, f.x, f.y), b = map(v, f.tx, f.ty); R.x.push(a[0] + tr.bx * k); R.y.push(a[1] + tr.by * k); R.tx.push(b[0]); R.ty.push(b[1]); R.w.push(f.w ? f.w * k / f.s : tr.bw * k); R.h.push(tr.bh * k); R.s.push(k); });
        var q = tr.fps / 25, sm = function (g) { var o = {}; for (var k in R) o[k] = smooth(R[k], (k === "w" || k === "h" || k === "s" ? Math.max(g, 6) : g) * q); return o; };
        S.P = { tight: sm(1), mid: sm(4), soft: sm(8) }; S.lost = F.map(function (f) { return f.st === "lost" ? 1 : 0; });
        // الشي بيختفي؟ العنصر بيروح ويرجع بنعومة بدل ما يفقع
        S.vis = smooth(S.lost.map(function (v) { return 1 - v; }), 3 * q).map(function (v) { return Math.max(0, Math.min(1, v)); });
        S.a = S.a0 != null ? S.a0 : 0; S.b = S.b0 != null ? S.b0 : S.n - 1; S.a0 = S.b0 = null; // لقطة قريبة (الجسم أعرض من الشاشة): منمشي عالراس، لأن نص الجسم مع الكتف بيطلّع الوجه برّا الكادر
            var cam = smooth(R.x.map(function (X, i) { var z = Math.max(0, Math.min(1, (R.w[i] / S.W - .75) / .5)); return X + (R.tx[i] - X) * z; }), 16 * q), v0; S.cam = cam.map(function (X, i) { v0 = S.V[i]; var L = map(v0, 0, 0)[0], w = c.mediaW * v0[2] / 100 * S.k0; return w <= S.W ? 0 : Math.min(-L, Math.max(S.W - L - w, S.W / 2 - X)); }); S.cam = smooth(S.cam, 10 * q);
        S.person = tr.bh / tr.bw > 1.15; S.j0 = 0; F.forEach(function (f, i) { if (Math.abs(f.t - S.t) < Math.abs(F[S.j0].t - S.t)) S.j0 = i; }); S.st = "ready"; if (still) return; sync(); restart();
    }
    function sceneReady(tr, still) {
        var F = tr.frames, c = S.c, q = tr.fps / 25, i, j; S.a = 0; S.b = S.n - 1; S.vis = F.map(function () { return 1; }); S.person = false; S.j0 = 0; F.forEach(function (f, i) { if (Math.abs(f.t - S.t) < Math.abs(F[S.j0].t - S.t)) S.j0 = i; });
        if (S.kind === "pin") {
            var R = { x: [], y: [], s: [], r: [] }; F.forEach(function (f, i) { var v = S.V[i], a = map(v, f.x, f.y); R.x.push(a[0]); R.y.push(a[1]); R.s.push(f.s * v[2] / S.V[S.j0][2]); R.r.push(f.r + v[3] - S.V[S.j0][3]); });
            var z = {}; for (var k in R) z[k] = smooth(R[k], (k === "s" || k === "r" ? 3 : 1) * q); S.P = { tight: z, mid: z, soft: z }; S.st = "ready"; if (still) return; sync(); return restart();
        }
        // الكادر: منلغي حركة الكاميرا كلها إذا التكبير اللازم صغير، وإلا بس الرجّة (مسار أنعم فأنعم لحد ما يكفي الفيديو يغطّي الشاشة)
        var X = F.map(function (f) { return f.x; }), Y = F.map(function (f) { return f.y; }), L = F.map(function (f) { return Math.log(f.s); }), A = F.map(function (f) { return f.r; }), try_ = [0, 60, 40, 26, 17, 11, 7], best = null;
        for (j = 0; j < try_.length && !best; j++) {
            var g = try_[j], zx = g ? smooth(X, g * q) : null, sy = g && smooth(Y, g * q), sl = g && smooth(L, g * q), sa = g && smooth(A, g * q), K = [], z = 1;
            for (i = 0; i < S.n; i++) {
                var v = S.V[i], v0 = g ? v : S.V[S.j0], ds = L[i] - (g ? sl[i] : 0), dr = A[i] - (g ? sa[i] : 0), T = map(v0, g ? zx[i] : X[S.j0], g ? sy[i] : Y[S.j0]), sc = v0[2] / Math.exp(ds), ro = v0[3] - dr, m = map([0, 0, sc, ro, v[4], v[5]], X[i], Y[i]);
                K.push([T[0] - m[0], T[1] - m[1], sc, ro]);
                // كم لازم نكبّر حوالين نص الشاشة ليغطّي الفيديو الزوايا الأربعة
                [[0, 0], [S.W, 0], [0, S.H], [S.W, S.H]].forEach(function (p) { var lo = 1, hi = 3, ok = function (w) { var u = unmapA([K[i][0], K[i][1], sc, ro, v[4], v[5]], S.W / 2 + (p[0] - S.W / 2) / w, S.H / 2 + (p[1] - S.H / 2) / w); return u[0] >= -.5 && u[1] >= -.5 && u[0] <= c.mediaW + .5 && u[1] <= c.mediaH + .5; }; if (ok(z)) return; if (!ok(hi)) { z = 9; return; } lo = Math.min(z, hi); for (var n = 0; n < 14; n++) { var md = (lo + hi) / 2; ok(md) ? hi = md : lo = md; } z = hi; });
            }
            if (z <= (g ? 1.22 : 1.3) || j === try_.length - 1) best = { K: K, z: Math.min(z, 1.3), g: g };
        }
        S.keysL = best.K.map(function (k) { return [S.W / 2 + (k[0] - S.W / 2) * best.z, S.H / 2 + (k[1] - S.H / 2) * best.z, k[2] * best.z, k[3]]; });
        S.lockMsg = best.g ? "حركة الكاميرا كبيرة، فأُزيل الاهتزاز وبقيت الحركة نفسها ناعمة (تكبير " + Math.round(best.z * 100 - 100) + "%)." : "الكادر ثابت بالكامل (تكبير " + Math.round(best.z * 100 - 100) + "%)."; S.st = "ready"; if (still) return; sync(); restart();
    }
    // map بإحداثيات بكسل صريحة (بدون تخمين نسبة/بكسل)
    function unmapA(v, X, Y) { var k = v[2] / 100 * S.k0, r = -v[3] * Math.PI / 180, dx = (X - v[0]) / k, dy = (Y - v[1]) / k; return [dx * Math.cos(r) - dy * Math.sin(r) + v[4] * S.c.mediaW, dx * Math.sin(r) + dy * Math.cos(r) + v[5] * S.c.mediaH]; }
    function imgA(cx, im, v) { var k = v[2] / 100 * S.k0; cx.save(); cx.translate(v[0], v[1]); cx.rotate(v[3] * Math.PI / 180); cx.scale(k, k); cx.drawImage(im, -v[4] * S.c.mediaW, -v[5] * S.c.mediaH, S.c.mediaW, S.c.mediaH); cx.restore(); }
    function save() { try { fs.writeFileSync(path.join(S.dir, "state.json"), JSON.stringify({ c: S.c, o: S.o, a: S.a, b: S.b, t: S.t, k0: S.k0, x0: S.x0, pk: S.pk, kill: S.kill, prem: S.prem, pstill: S.pstill, moved: S.moved, back: S.back, backE: S.backE, mvId: S.mvId, pl: S.pl })); } catch (e) {} }
    window.addEventListener("resize", function () { S && draw(); });
    function image(k, i) { var K = k + i, q = S.im[K]; if (!q) { q = S.im[K] = new Image(); q.src = url(path.join(S.dir, S.pd || "p", k + ("00000" + i).slice(-5) + (k === "f" ? ".jpg" : ".webp"))); var ks = Object.keys(S.im); if (ks.length > 260) delete S.im[ks[0]]; } return q; }
    function okI(q) { return q && q.complete && q.naturalWidth; }
    function restart() { S.cur = S.a; play(); }
    function stop() { if (S && S.play) { cancelAnimationFrame(S.play); S.play = 0; $("tk") && sync(); } }
    function play() {
        var me = S, t0 = performance.now(); if (!S.tr) return; if (S.pstill && S.kind === "person") { S.cur = Math.max(0, Math.min(S.n - 1, Math.round((S.t - S.tr.frames[0].t) * S.fps))); return draw(); } cancelAnimationFrame(S.play); if (S.cur == null || S.cur >= S.b) S.cur = S.a; var c0 = S.cur;
        (function f(t) { if (me !== S) return; var L = S.b - S.a + 1, i = Math.floor(c0 + Math.max(0, (t || t0) - t0) / 1000 * S.fps * (S.c.speed || 1)); if (i > S.b) { t0 = t; c0 = S.a; i = S.a; } if (i !== S.cur || !t) { for (var a = 1; a < 9; a++) if (i + a < S.n) { image("f", i + a); need() && image("c", i + a); } if (okI(image("f", i))) { S.cur = i; draw(); } } me.play = requestAnimationFrame(f); })(); sync();
    }
    function need() { return look().cut && !S.pstill; }

    // ---------------------------------------------------------------- الرسم (إحداثيات السيكونس)
    var eo = function (x) { x = Math.max(0, Math.min(1, x)); return x >= 1 ? 1 : 1 - Math.pow(2, -10 * x); }, io = function (x) { x = Math.max(0, Math.min(1, x)); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    function at(k, i) { var P = S.P[k], a = Math.max(0, Math.min(S.n - 1, Math.floor(i))), b = Math.min(S.n - 1, a + 1), t = Math.max(0, Math.min(1, i - a)), o = {}; for (var q in P) o[q] = P[q][a] + (P[q][b] - P[q][a]) * t; return o; }
    // خواص الريبل: مركزه ونصف قطره — نفس الأرقام للمعاينة ولموقرت AJ_Ripple
    function at2(i) { return at("mid", i); }
    function rip(i) {
        var p = at("soft", i), z = S.o.size / 100; if (S.kind === "pin") return { x: p.x + S.o.dx * p.s, y: p.y + S.o.dy * p.s, r: Math.min(S.W, S.H) * .2 * z * p.s, f: S.o.flat ? .34 : 1 };
        // لقطة قريبة: مركزه الرأس، وحلقاته بتضل جوّا الشاشة
        var c = Math.max(0, Math.min(1, (p.w / S.W - .75) / .5)), x = S.person ? p.x * .35 + p.tx * .65 : p.x, h = p.ty + Math.min(p.w * .62, p.h * .5), y = S.person ? h : p.y, r = Math.max(p.w * .95, p.h * .3, S.W * .17 * p.s / at("soft", S.j0 || 0).s);
        return { x: x + (p.tx - x) * c + S.o.dx, y: y + (h - y) * c + S.o.dy, r: (r + (Math.min(r, S.W * .8) - r) * c) * z, f: 1 };
    }
    // مكان العنصر: متل ما حطّه بفريم رأس التشغيل، بعدها بيلحق المكان/الشخص. السحب والحجم من الأداة بينضافوا فوقه
    function elem(i) {
        var e = S.c.elem || { pos: [.5, .5], scale: 100, rot: 0 }, pin = S.kind === "pin", T = pin ? "tight" : "soft", p = at(T, i), q = at(T, S.j0 || 0), px = Math.abs(e.pos[0]) > 8 || Math.abs(e.pos[1]) > 8, ks = p.s / q.s, th = pin ? (p.r - q.r) * Math.PI / 180 : 0, hx = pin ? "x" : "tx", hy = pin ? "y" : "ty", dx = (px ? e.pos[0] : e.pos[0] * S.W) + S.o.dx - q[hx], dy = (px ? e.pos[1] : e.pos[1] * S.H) + S.o.dy - q[hy];
        return { x: p[hx] + ks * (dx * Math.cos(th) - dy * Math.sin(th)), y: p[hy] + ks * (dx * Math.sin(th) + dy * Math.cos(th)), k: ks * S.o.size / 100, r: e.rot + th * 180 / Math.PI, px: px };
    }
    function paint(cx, i, el, left) { // معاينة قريبة من الموقرت (الموقرت نفسه بينزل على التايم لاين)
        var A = S.vis[Math.max(0, Math.min(S.n - 1, Math.round(i)))] * io(Math.min(1, Math.max(0, left / .4))), u = Math.min(S.W, S.H) / 1080;
        if (dim()) { cx.save(); cx.globalAlpha = A * io(el / .5) * S.o.dk / 100; cx.fillStyle = "#000"; cx.fillRect(-9, -9, S.W + 18, S.H + 18); cx.restore(); }
        if (own()) { var p = elem(i), t = 60 * u * p.k; if (!S.c.elem) return; if (S.spr && S.spr.im) { var z = S.spr, zx = p.px ? z.pos[0] : z.pos[0] * S.W, zy = p.px ? z.pos[1] : z.pos[1] * S.H; cx.save(); cx.translate(p.x, p.y); cx.rotate((p.r - z.rot) * Math.PI / 180); cx.scale(p.k * S.c.elem.scale / z.scale, p.k * S.c.elem.scale / z.scale); cx.drawImage(z.im, -zx, -zy, S.W, S.H); cx.restore(); return; } cx.strokeStyle = "#fff"; cx.lineWidth = 4 * u; cx.shadowColor = "rgba(0,0,0,.6)"; cx.shadowBlur = 8; cx.beginPath(); cx.arc(p.x, p.y, t, 0, 7); cx.moveTo(p.x - t * 1.7, p.y); cx.lineTo(p.x + t * 1.7, p.y); cx.moveTo(p.x, p.y - t * 1.7); cx.lineTo(p.x, p.y + t * 1.7); cx.stroke(); return; }
        if (!look().rip) return; var q = rip(i), f = el * 25 % 50, sc = q.r / 400;
        [[166 + 2.2 * f, Math.min(1, f / 12)], [286 + 2.2 * f, 1 - Math.max(0, f - 20) / 30 * .85]].forEach(function (w) { var r = w[0] * sc; cx.save(); cx.translate(q.x, q.y); cx.scale(1, q.f); var g = cx.createRadialGradient(0, 0, r * .72, 0, 0, r); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(.75, "rgba(255,255,255,.12)"); g.addColorStop(1, "rgba(255,255,255,.62)"); cx.globalAlpha = A * eo(el / .6) * w[1] * S.o.al / 100; cx.fillStyle = g; cx.beginPath(); cx.arc(0, 0, r, 0, 7); cx.fill(); cx.restore(); });
    }
    function secs(i) { return (i - S.a) / S.fps / (S.c.speed || 1); }
    function draw() {
        var cv = $("tk-cv"); if (!cv || !S) return; var bx = cv.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1, k = Math.min(1, Math.min(bx.width / S.W, bx.height / S.H) * dpr), cx = cv.getContext("2d"); cv.width = Math.max(2, Math.round(S.W * k)); cv.height = Math.max(2, Math.round(S.H * k)); cv.style.width = cv.width / dpr + "px";
        cx.setTransform(k, 0, 0, k, 0, 0); cx.__k = k; cx.fillStyle = "#000"; cx.fillRect(0, 0, S.W, S.H);
        if (!S.tr) {
            if (!S.still) return; if ((S.o.look === "pin" || own()) && S.seqI) cx.drawImage(S.seqI, 0, 0, S.W, S.H); else img(cx, S.still, S.x0);
            if (S.sel) { cx.save(); cx.beginPath(); S.sel.forEach(function (q) { q.forEach(function (p, i) { var m = map(S.x0, p[0] * S.c.mediaW, p[1] * S.c.mediaH); i ? cx.lineTo(m[0], m[1]) : cx.moveTo(m[0], m[1]); }); cx.closePath(); }); cx.fillStyle = "rgba(58,108,255,.38)"; cx.fill(); cx.lineWidth = 3 / k; cx.strokeStyle = "#fff"; cx.stroke(); cx.restore(); }
            if (S.dot) { cx.beginPath(); cx.arc(S.dot[0], S.dot[1], 9 / k, 0, 7); cx.fillStyle = "#3a6cff"; cx.fill(); cx.lineWidth = 2.5 / k; cx.strokeStyle = "#fff"; cx.stroke(); }
            return;
        }
        if (S.pstill && S.kind === "person") { // الماسك من بريمير: الفريم كما هو، وبعد الإضافة صورة التايم لاين الحقيقية
            if (S.real) return cx.drawImage(S.real, 0, 0, S.W, S.H); img(cx, S.still, S.x0); paint(cx, S.cur, 1.4, 9); if (S.cutP && look().cut) cx.drawImage(S.cutP, 0, 0, S.W, S.H); return;
        }
        var i = Math.round(S.cur || 0), f = image("f", i), v = S.V[i], sh = S.o.look === "camera" ? S.cam[i] : 0; f.onload = f.onload || function () { S && !S.play && draw(); }; if (okI(f)) S.kind === "lock" ? imgA(cx, f, S.keysL[i].concat(v[4], v[5])) : img(cx, f, v, sh);
        if (i >= S.a && i <= S.b) { var e = secs(i), l = (S.b - i) / S.fps / (S.c.speed || 1); cx.save(); paint(cx, i, e, l); cx.restore(); if (need()) { var q = image("c", i); q.onload = q.onload || function () { S && !S.play && draw(); }; cx.shadowColor = "transparent"; cx.globalAlpha = 1; okI(q) && img(cx, q, v); } }
        var R = $("tk-rg").children, pc = function (x) { return x / Math.max(1, S.n - 1) * 100 + "%"; }; R[1].style.left = pc(S.a); R[1].style.width = pc(S.b - S.a); R[2].style.left = pc(i); R[3].style.left = pc(S.a); R[4].style.left = pc(S.b);
    }

    // ---------------------------------------------------------------- الملف النهائي
    function mogrt() {
        var d = WIN ? path.join(process.env.APPDATA || "", "Adobe/Common/Motion Graphics Templates") : path.join(os.homedir(), "Library/Application Support/Adobe/Common/Motion Graphics Templates"), hit = null;
        (function w(p, n) { try { fs.readdirSync(p, { withFileTypes: true }).forEach(function (x) { if (hit) return; if (x.isDirectory()) n < 2 && w(path.join(p, x.name), n + 1); else if (/^AJ_Ripple\s*\.mogrt$/i.test(x.name)) hit = path.join(p, x.name); }); } catch (e) {} })(d, 0); return hit;
    }
    async function black() { // لون أسود سادة بمجلد الأداة بالمشروع (منه بنعمل التعتيم)
        var f = path.join(await outDir(), "SB-TRK-أسود.png"); if (!fs.existsSync(f)) { var k = document.createElement("canvas"); k.width = k.height = 1920; var x = k.getContext("2d"); x.fillStyle = "#000"; x.fillRect(0, 0, 1920, 1920); fs.writeFileSync(f, Buffer.from(k.toDataURL("image/png").split(",")[1], "base64")); } return f;
    }
    // صورة شفافة لعنصر المستخدم (نص، شعار…) أو للشخص اللي عليه ماسك بريمير، للمعاينة
    async function shot(ref, mid) {
        var me = S, f = path.join(S.dir, "sp" + Date.now()), r = await jsx("tk_sprite", { ref: ref, path: f, mid: mid }), j; if (!r.ok) return null; f = f + ".png";
        for (j = 0; j < 40; j++) { if (fs.existsSync(f) && fs.statSync(f).size > 100) { await wait(150); break; } await wait(100); } if (me !== S || !fs.existsSync(f)) return null;
        r.im = await new Promise(function (ok) { var m = new Image(); m.onload = function () { ok(m); }; m.onerror = function () { ok(null); }; m.src = url(f); }); return r.im ? r : null;
    }
    async function sprite() {
        var me = S, e = S && S.c && S.c.elem; if (S && S.st !== "ready") return; if (!e || !own() || S.spr && S.spr.id === e.nodeId) return; S.spr = { id: e.nodeId }; try { var r = await shot({ nodeId: e.nodeId, track: -1, startAbs: e.startAbs }, 1); if (me === S && r && S.spr.id === e.nodeId) { r.id = e.nodeId; S.spr = r; S.play || draw(); } } catch (x) {}
    }
    function rate(f) { var r = Math.round(f); return Math.abs(f - r) < .005 ? String(r) : Math.abs(f - r * 1000 / 1001) < .01 ? r * 1000 + "/1001" : f.toFixed(5); }
    async function outDir() { var r = await jsx("sbn_projPath"), b = r && r.path ? path.dirname(r.path) : ""; var d = b ? path.join(b, "SB-تتبّع") : path.join(os.homedir(), "Documents", "SB-تتبّع"); try { fs.mkdirSync(d, { recursive: true }); fs.accessSync(d, fs.constants.W_OK); } catch (e) { d = path.join(os.homedir(), "Documents", "SB-تتبّع"); fs.mkdirSync(d, { recursive: true }); } return d; }
    async function unplace() { // بيشيل الإضافة بس، وحركة الكاميرا بتضل
        var r = { ok: true }; if (S.kill && S.kill.length || S.moved) r = await jsx("tk_remove", { seqId: S.c.seqId, ids: S.kill || [], moved: S.moved });
        if (r.ok && S.backE) r = await jsx("tk_back", { seqId: S.c.seqId, refs: S.backE.refs, snaps: S.backE.snaps }); if (!r.ok) throw new Error(r.error); S.kill = S.moved = S.real = S.backE = S.pl = null; S.edit = 0; if (S.last === "own" || S.last === "place") S.last = null;
    }
    async function unmove() { var r = await jsx("tk_back", { seqId: S.c.seqId, refs: S.back.refs, snaps: S.back.snaps }); if (!r.ok) throw new Error(r.error); S.back = S.mvId = S.real = null; movSet(null); }
    async function apply() {
        if (S.st !== "ready") return; var me = S, id = S.o.look, cam = /camera|lock/.test(id), pl = null; stop(); S.st = "busy"; S.busy = 1; sync(); hint("جارٍ التجهيز…");
        try {
            if (cam) {
                if (S.mvId !== id) { await fresh(); if (id === "camera") room(); }
                if (S.kill && S.kill.length || S.backE) { pl = S.pl; await unplace(); } if (S.mvId === id) await unmove();
            } else if (S.moved && !S.prem) await unplace(); // صار شخص تاني بدون ماسك بريمير: الكليب بيرجع لتراكه أول
            await fresh(); if (me !== S) return; S.st = "ready"; S.okd = 0; await place(); if (me !== S || !cam) return; if (S.okd) { S.mvId = id; movSet({ back: S.back, id: id }); }
            S.seqI = null; await fresh(); if (S.pstill && S.cutP) { var q = await shot(ref()); if (me !== S) return; if (q) S.cutP = q.im; } save(); draw(); if (!pl) return;
            // كان في ريبل أو عنصر: منرجّعه على الحركة الجديدة
            stash(); S.o.look = pl.look; S.o.what = pl.what; keep(); var k = look().kind, c = S.cache[k]; if (S.kind !== k) { if (!c) throw new Error("تحرّك الكادر. أضف الريبل من جديد."); KEEP.forEach(function (x) { S[x] = c[x]; }); S.kind = k; }
            await fresh(); S.st = "ready"; sync(); await place(); await fresh();
        } catch (e) { if (S === me) { S.st = "ready"; sync(); hint(e.message || String(e), 1); } } finally { if (S === me) { S.busy = 0; bar(null); if (S.back || S.kill && S.kill.length) $("tk-undo").hidden = false; } }
    }
    function room() { if (!S.cam.some(function (x) { return Math.abs(x) > 2; })) throw new Error("لا مساحة لتحريك الكادر، أو أن الشخص في الوسط أصلًا. كبّر الفيديو قليلًا ثم أعد المحاولة."); }
    async function place() {
        if (S.st !== "ready") return; var me = S, L = look(), c = S.c, o = S.o;
        stop(); S.st = "busy"; S.busy = 1; sync(); hint("جارٍ التجهيز…"); bar(.02); $("tk-undo").hidden = true;
        try {
            var fps = c.fps, F = S.tr.frames, T0 = Math.max(c.start, S.T(F[S.a].t)), T1 = Math.min(c.end, S.T(F[S.b].t + 1 / S.fps)); T0 = Math.round(T0 * fps - .01) / fps; T1 = Math.round(T1 * fps - .01) / fps; var n = Math.max(1, Math.round((T1 - T0) * fps)), z0 = c.startAbs - c.start, ix = function (T) { var q = (S.src(T) - F[0].t) * S.fps; if (S.kind !== "person") q = Math.floor(q + .02); /* بريمير بيكرّر الفريم لما سرعة الفيديو غير سرعة السيكونس: الثابت على المكان بياخد قيمة الفريم المعروض نفسه */ return Math.max(0, Math.min(S.n - 1, q)); }, j, K;
            if (own() && !c.elem) throw new Error("حدّد النص أو العنصر في التايم لاين، ثم اضغط «خذ العنصر المحدّد».");
            if (/camera|lock/.test(L.id)) return await keys(L.id, T0, n, fps, ix); if (own()) await keys("own", T0, n, fps, ix); if (own() && L.id === "pin") S.pl = { look: L.id, what: o.what }; if (own() && L.id === "pin") return done("العنصر ثابت على المكان الآن");
            S.st = "busy"; S.busy = 1; sync(); bar(.05);
            var mg = mogrt(), rp = L.rip && !own(); if (rp && !mg) throw new Error("موقرت AJ_Ripple غير مثبّت على هذا الجهاز."); if (rp && T1 - T0 > 20) { T1 = T0 + 20; n = Math.round(20 * fps); }
            var tag = S.id + "-" + Date.now().toString(36).slice(-4), lay = [], jobs = [], cut = look().cut && !S.prem, nm = "SB-TRK " + S.id + " ", base = { start: T0 + z0, end: T1 + z0 }, ps = [], sc = [], D = n / fps;
            if (dim()) lay.push(Object.assign({ kind: "file", path: await black(), opacity: [[0, 0], [Math.min(.5, D / 3), o.dk], [Math.max(.1, D - .44), o.dk], [D - 1 / fps, 0]], scale: [[0, 100 * Math.max(S.W, S.H) / 1920 * 1.02]], name: nm + "تعتيم" }, base));
            if (rp) for (j = 0; j <= n; j++) { var r = rip(ix(T0 + j / fps)); ps.push([j / fps, r.x / S.W, r.y / S.H]); sc.push([j / fps, r.r / 4]); }
            if (rp) lay.push(Object.assign({ kind: "mogrt", path: mg, pos: ps, scale: sc, flat: r.f < 1 ? r.f : 0, opacity: [[0, o.al], [Math.max(.1, D - .44), o.al], [D - 1 / fps, 0]], name: nm + "ريبل" }, base));
            if (cut) {
                var ff = await window.__sbFF(function (m) { hint(m); }), dir = await outDir(), cf = path.join(dir, "SB-TRK-" + tag + "-قص.mov"), tmp = path.join(S.dir, "c"); hint("جارٍ قصّ الشخص…"); fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); var inf = String(cp.spawnSync(ff, ["-hide_banner", "-i", c.path], { encoding: "utf8", windowsHide: true }).stderr), cc = path.join(S.dir, "c.json");
                fs.writeFileSync(cc, JSON.stringify({ video: c.path, track: path.join(S.dir, "track.json"), masksDir: path.join(S.dir, "m"), out: cf, ffmpeg: ff, tmp: tmp, t0: F[S.a].t, t1: Math.min(F[S.b].t, S.src(T1)), field: /top first|top coded first/.test(inf) ? "tt" : /bottom first|bottom coded first/.test(inf) ? "bb" : "", rate: rate(S.fps) }));
                var cl = Object.assign({ kind: "file", path: cf, motionOf: true, speed: c.speed || 1, name: nm + "الشخص" }, base); lay.push(cl); jobs.push(py(["cutout", cc], function (v) { me === S && bar(.03 + .92 * v); }).then(function (r) { cl["in"] = Math.max(0, S.src(T0) - r.t0); cl.k = r.k; }));
            }
            await Promise.all(jobs); if (me !== S) return; hint("جارٍ الإضافة إلى التايم لاين…"); var mk = L.kind === "person" && S.prem, old = S.kill; if (old && mk) await jsx("tk_remove", { seqId: c.seqId, ids: old, keepBase: 1 });
            // الجديد بينزل أول، والقديم بينشال بس لما ينجح (مع ماسك بريمير الكليب نفسه بيتحرك، فالقديم لازم ينشال قبل)
            var r2 = await jsx(mk ? "tk_mask" : "tk_place", { seqId: c.seqId, ref: ref(), layers: lay, moved: S.moved, above: own() ? { nodeId: c.elem.nodeId, track: -1, startAbs: c.elem.startAbs } : null, base: nm + "أساس" }, 300000); if (!r2.ok) { r2.done && r2.done.length && await jsx("tk_remove", { seqId: c.seqId, ids: r2.done.map(function (q) { return q.nodeId; }) }); throw new Error(r2.error); }
            if (old && !mk) await jsx("tk_remove", { seqId: c.seqId, ids: old, keepBase: 1 });
            S.kill = r2.done.map(function (q) { return q.nodeId; }); S.edit = 1; S.last = "place"; S.pl = { look: L.id, what: o.what }; if (S.prem) S.moved = r2.moved; if (S.pstill) { try { var sp = path.join(S.dir, "real" + Date.now()); await jsx("sbn_seqFrame", { path: sp }); for (j = 0; j < 30 && !fs.existsSync(sp + ".png"); j++) await new Promise(function (q) { setTimeout(q, 100); }); await new Promise(function (q) { setTimeout(q, 200); }); S.real = await load(sp + ".png"); } catch (e) {} draw(); } done(L.id === "dim" ? "الخلفية معتّمة والشخص واضح" : L.id === "ripple" ? (own() ? "العنصر خلف الشخص الآن" : "الريبل خلف الشخص الآن") : "الريبل ثابت على المكان الآن");
        } catch (e) { S === me && (E().kill(), S.st = "ready", sync(), hint(e.message || String(e), 1)); }
        finally { if (S === me) { S.busy = 0; bar(null); } }
    }
    function done(t) { var me = S; S.okd = 1; S.st = "ready"; save(); sync(); $("tk-undo").hidden = false; hint(t); setTimeout(function () { me === S && S.st === "ready" && sync(); }, 4000); }
    // كيفريمات على الكليب وكل نسخة منه بنفس المكان. الأصل محفوظ مرة وحدة للتراجع
    async function move(rf, k, px, tw) {
        var B = tw ? "back" : "backE", s = S[B], r, i; if (!s || s.id !== rf.nodeId) { s = await jsx("tk_snap", { ref: rf, twins: tw }); if (!s.ok) return s; if (tw && s.own) return { ok: false, error: "أزل الإضافة الموجودة فوق هذا الفيديو أولًا، ثم حرّك الكادر، وبعدها أضفها من جديد." }; s.id = rf.nodeId; S[B] = s; }
        for (i = 0; i < s.refs.length; i++) { r = await jsx("sbn_rigid", { seqId: S.c.seqId, ref: s.refs[i], keys: k, posPixels: px }, 600000); if (!r.ok) return r; } return r;
    }
    async function keys(id, T0, n, fps, ix) {
        var c = S.c, k = [], j, r;
        if (id === "lock") {
            for (j = 0; j < n; j++) { var i1 = ix(T0 + j / fps), a1 = Math.floor(i1), b1 = Math.min(S.n - 1, a1 + 1), w1 = i1 - a1, m1 = [0, 1, 2, 3].map(function (q) { return S.keysL[a1][q] + (S.keysL[b1][q] - S.keysL[a1][q]) * w1; }); k.push([S.src(T0 + j / fps), m1[0] / S.W, m1[1] / S.H, m1[2], m1[3]]); }
            r = await move(ref(), k, Math.abs(S.V[0][0]) > 8, 1);
        } else if (id === "camera") {
            for (j = 0; j < n; j++) { var T = T0 + j / fps, i = ix(T), v = S.V[Math.round(i)], a = Math.floor(i), b = Math.min(S.n - 1, a + 1), sh = S.cam[a] + (S.cam[b] - S.cam[a]) * (i - a), px = Math.abs(v[0]) > 8 || Math.abs(v[1]) > 8; k.push([S.src(T), (px ? v[0] / S.W : v[0]) + sh / S.W, px ? v[1] / S.H : v[1]]); }
            room();
            r = await move(ref(), k, Math.abs(S.V[0][0]) > 8, 1);
        } else {
            var e = c.elem; if (!e) throw new Error("حدّد النص أو العنصر في التايم لاين، ثم اضغط «خذ العنصر المحدّد»."); var A = Math.max(e.start, T0), B = Math.min(e.end, T0 + n / fps); if (B - A < .08) throw new Error("العنصر المحدّد خارج مدة الفيديو.");
            var px2; for (j = 0; j < Math.round((B - A) * fps); j++) { var p = elem(ix(A + j / fps)); px2 = p.px; k.push([e.inPoint + A - e.start + j / fps, p.x / S.W, p.y / S.H, e.scale * p.k, p.r]); }
            var er = { nodeId: e.nodeId, track: e.track, startAbs: e.startAbs, path: e.path }; r = await move(er, k, px2, 0);
        }
        if (!r.ok) throw new Error(r.error); if (id === "own") { S.last = "own"; return; } S.last = "keys"; done(id === "camera" ? "الكادر يلحق الشخص الآن" : "الكادر ثابت الآن");
    }
    async function undo() {
        if (S.st === "pick" && S.back) { // انفتحت من جديد: تراجع بدون ما نعيد التتبّع
            var m0 = S; $("tk-undo").hidden = true; S.st = "busy"; sync();
            try { await unmove(); if (m0 !== S) return; close(); await open(); hint("رجع الكادر كما كان"); } catch (e) { if (m0 === S) { S.st = "pick"; sync(); hint(e.message, 1); $("tk-undo").hidden = false; } } return;
        }
        if (S.st !== "ready") return; var me = S, t = "أُزيلت الإضافة"; $("tk-undo").hidden = true; stop(); S.st = "busy"; sync();
        // خطوة خطوة: الإضافة أول، وبعدها حركة الكادر
        try { if (S.kill && S.kill.length || S.moved || S.backE) await unplace(); else if (S.back) { await unmove(); t = "رجع الكادر كما كان"; } await fresh(); if (me !== S) return; S.st = "ready"; save(); sync(); hint(t); }
        catch (e) { if (me === S) { S.st = "ready"; sync(); hint(e.message, 1); } } if (me === S) { $("tk-undo").hidden = !S.back; setTimeout(function () { me === S && S.st === "ready" && sync(); }, 2500); }
    }

    // ---------------------------------------------------------------- الأزرار
    var tries = 0, iv = setInterval(function () {
        var add = function (id, host) { if (!host || $(id)) return; var b = document.createElement("button"); b.id = id; b.type = "button"; b.className = "pill"; b.title = "ريبل خلف الشخص، كاميرا تلحقه، تثبيت نص أو ريبل على جدار أو أرض، تثبيت الكادر"; b.innerHTML = I(ICON).replace("<svg", '<svg width="17" height="17" style="vertical-align:-4px;margin-inline-end:6px"') + "تتبّع"; b.onclick = open; host.appendChild(b); };
        add("trk-open-raw", document.querySelector("#view-raw .actions-special")); add("trk-open-q", $("q-build") && $("q-build").parentNode); if ($("trk-open-raw") && $("trk-open-q") || ++tries > 60) clearInterval(iv);
    }, 500);
    window.__sbTrk = { open: open, close: close, S: function () { return S; }, pick: pick, apply: apply, draw: draw, stop: stop, undo: undo, sync: sync, mode: mode, pin: pin };
})();
