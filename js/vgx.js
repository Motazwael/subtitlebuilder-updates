// تاب «فيديوغراف» الجديد: فيديوغراف (مع تعليق صوتي) وقصة قصيرة (بلا تعليق) بتاب واحد وأربع خطوات:
// ١ المدخلات (الصوت + السكربت: رابط Google Doc أو ملف وورد أو لصق) · ٢ المراجعة (كل صف بلونه وبيتصلّح بكبسة)
// ٣ البناء (بمحرك الفيديوغراف/القصة الموجود) · ٤ الخامات (كل خامة مرة وحدة مهما تكرر رابطها).
// القراءة بـ vgparse.js (SubVGX)، والشغل مع بريمير عن طريق الجسر window.__sbVgx بـ main.js.
// SB_VGX_V=2
(function () {
    "use strict";
    if (typeof window === "undefined" || !window.__sbVgx || !window.SubVGX || window.__sbVgxUi) return;
    window.__sbVgxUi = 1;
    var B = window.__sbVgx, V = window.SubVGX, fs = require("fs"), path = require("path");
    function lsGet(k, store) { try { return (store || window.localStorage).getItem(k); } catch (x) { return null; } }
    function lsSet(k, v, store) { try { (store || window.localStorage).setItem(k, v); } catch (x) {} }
    var SS = (function () { try { return window.sessionStorage; } catch (x) { return null; } })();
    var S = { mode: lsGet("sb.vgx.mode") === "story" ? "story" : "vg", res: null, srcName: "", busy: !1 };
    function $(id) { return document.getElementById(id); }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
    function log(t, k) { try { B.log(t, k); } catch (x) {} }
    var SOCIAL = /(^|\.)(facebook\.com|fb\.watch|fb\.com|instagram\.com|twitter\.com|x\.com|t\.co|tiktok\.com|vm\.tiktok\.com)$/i;
    function host(u) { try { return String(u).replace(/^https?:\/\//i, "").split(/[\/?#]/)[0].replace(/^www\./, "").toLowerCase(); } catch (x) { return ""; } }
    function hostName(h) {
        return /reuters/.test(h) ? "رويترز" : /afp\.com/.test(h) ? "AFP" : /ap\.org/.test(h) ? "AP" : /instagram/.test(h) ? "إنستغرام" : /(^|\.)(x|twitter)\.com/.test(h) ? "إكس" :
            /facebook|fb\./.test(h) ? "فيسبوك" : /tiktok/.test(h) ? "تيك توك" : /t\.me|telegram/.test(h) ? "تيليغرام" : /youtu/.test(h) ? "يوتيوب" : /drive\.google/.test(h) ? "درايف" :
            /envato/.test(h) ? "إنفاتو" : /shutterstock/.test(h) ? "شاترستوك" : h;
    }
    var IC = {
        vg: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="13" height="14" rx="2.5"/><path d="m16 10 5-3v10l-5-3"/><path d="M7 10h5M7 14h3"/></svg>'
    };
    var KINDS = { vo: "تعليق", guest: "ضيف", trans: "فاصل", skip: "تجاهل" };

    // ------------------------------------------------------------ الشكل
    var CSS = [
        "#modes button.vgx-tab{display:inline-flex;align-items:center;justify-content:center;gap:6px}",
        "#view-vgx .vgx-hero{display:flex;align-items:center;gap:12px;margin:0 0 10px;padding:16px;border-radius:18px;color:#fff;background:linear-gradient(135deg,#1046e5,#0b2c8f)}",
        "#view-vgx .vgx-hero-ic{flex:none;width:44px;height:44px;border-radius:14px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center}",
        "#view-vgx .vgx-hero h2{margin:0 0 2px;font-size:16px;font-weight:800;color:#fff}",
        "#view-vgx .vgx-hero p{margin:0;font-size:12px;line-height:1.6;color:rgba(255,255,255,.86)}",
        "#view-vgx .vgx-seg{display:flex;gap:4px;padding:4px;border-radius:999px;background:var(--card2,#232833);border:1px solid var(--line,#2f3542);margin-bottom:10px}",
        "#view-vgx .vgx-seg button{flex:1;height:32px;border:0;border-radius:999px;background:transparent;color:var(--muted,#8c94a4);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}",
        "#view-vgx .vgx-seg button.on{background:var(--accent,#1046e5);color:#fff}",
        "#view-vgx .vgx-row{display:flex;align-items:center;gap:8px;margin:6px 0}",
        "#view-vgx .vgx-row input[type=text]{flex:1;min-width:0;height:34px;padding:6px 12px;font:inherit;font-size:12.5px;border-radius:999px;box-sizing:border-box}",
        "#view-vgx .vgx-name{flex:1;min-width:0;font-size:12px;color:var(--muted,#8c94a4);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        "#view-vgx .vgx-name.ok{color:var(--text,#f4f5f7)}",
        "#view-vgx textarea#vgx-paste{display:block;width:100%;box-sizing:border-box;min-height:70px;padding:8px 12px;font:inherit;font-size:12px;line-height:1.6;border-radius:12px;resize:vertical}",
        "#view-vgx .vgx-hint{margin:4px 2px 0;font-size:11.5px;line-height:1.6;color:var(--muted,#8c94a4)}",
        "#view-vgx .vgx-sum{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 8px}",
        "#view-vgx .vgx-chip{padding:1px 10px;border-radius:999px;font-size:11px;font-weight:700;color:var(--accent-t,#7fa2ff);border:1px solid rgba(127,162,255,.35)}",
        "#view-vgx .vgx-chip.warn{color:var(--warn,#f5c451);border-color:rgba(245,196,81,.45)}",
        "#view-vgx .vgx-list{max-height:560px;overflow:auto;border-radius:12px;border:1px solid var(--line,#2f3542)}",
        "#view-vgx .vgx-tbl{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px}",
        "#view-vgx .vgx-tbl th{position:sticky;top:0;z-index:1;padding:6px;font-size:11px;font-weight:800;text-align:right;color:var(--muted,#8c94a4);background:var(--card2,#232833);border-bottom:1px solid var(--line,#2f3542)}",
        "#view-vgx .vgx-tbl td{padding:6px;vertical-align:top;border-top:1px solid var(--line,#2f3542);word-break:break-word}",
        "#view-vgx .vgx-tbl td+td{border-inline-start:1px solid rgba(255,255,255,.06)}",
        "#view-vgx .vgx-c0{text-align:center;box-shadow:inset -3px 0 0 #7fa2ff}",
        "#view-vgx tr.k-guest .vgx-c0{box-shadow:inset -3px 0 0 #fabb0e}",
        "#view-vgx tr.k-trans .vgx-c0{box-shadow:inset -3px 0 0 #8c94a4}",
        "#view-vgx tr.k-skip{opacity:.45}",
        "#view-vgx tr.k-skip .vgx-c0{box-shadow:none}",
        "#view-vgx .vgx-no{font-size:11px;font-weight:800;color:var(--accent-t,#7fa2ff);margin-bottom:4px}",
        "#view-vgx .vgx-kind{width:100%;height:22px;padding:0 2px;font:inherit;font-size:10.5px;border-radius:6px}",
        "#view-vgx .vgx-trans{text-align:center;font-size:11.5px;color:var(--muted,#8c94a4);padding:2px}",
        "#view-vgx .vgx-tag{display:inline-block;margin-bottom:3px;padding:0 8px;border-radius:999px;font-size:10.5px;font-weight:800;color:#1a1300;background:#fabb0e}",
        "#view-vgx .vgx-m1{font-size:11px;color:var(--text,#f4f5f7);margin-bottom:3px}",
        "#view-vgx .vgx-n1{font-size:11px;line-height:1.55;color:var(--muted,#8c94a4);margin-bottom:2px}",
        "#view-vgx .vgx-mat{font-size:10.5px;color:var(--muted,#8c94a4);direction:ltr;unicode-bidi:isolate;margin-inline-start:4px}",
        "#view-vgx .vgx-flag{margin-top:3px;font-size:10.5px;font-weight:700;color:var(--warn,#f5c451)}",
        "#view-vgx .vgx-tx{font-size:12.5px;line-height:1.75;color:var(--text,#f4f5f7);padding:2px 4px;border-radius:6px;outline:none;white-space:pre-wrap;user-select:text;-webkit-user-select:text}",
        "#view-vgx .vgx-tx:focus{background:rgba(255,255,255,.06)}",
        "#view-vgx tr.k-guest .vgx-tx{color:#fabb0e}",
        "#view-vgx .vgx-ln{display:flex;gap:6px;align-items:flex-start;padding:1px 0}",
        "#view-vgx .vgx-ln+.vgx-ln{border-top:1px dashed rgba(255,255,255,.07)}",
        "#view-vgx .vgx-ln .vgx-tx{flex:1;min-width:0}",
        "#view-vgx .vgx-mg{flex:0 0 112px;max-width:112px;font-size:11px;padding:2px 4px;border-radius:6px;background:var(--card2,#232833);color:var(--muted,#8c94a4);border:1px solid var(--line,#2f3542)}",
        "#view-vgx .vgx-mg.on{color:var(--text,#f4f5f7);border-color:#1046e5;background:rgba(16,70,229,.18)}",
        "#view-vgx .vgx-mg.sub{color:var(--text,#f4f5f7)}",
        "#view-vgx .vgx-mgbar{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:0 0 6px;font-size:11.5px;color:var(--muted,#8c94a4)}",
        "#view-vgx .vgx-f{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}",
        "#view-vgx .vgx-f input{flex:1 1 90px;min-width:0;height:24px;padding:2px 8px;font:inherit;font-size:11px;border-radius:999px;box-sizing:border-box}",
        "#view-vgx .vgx-f input.miss{border-color:var(--warn,#f5c451)}",
        "#view-vgx .vgx-go{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:44px;font-size:14px}",
        "#view-vgx .vgx-go:disabled{opacity:.45;cursor:default}",
        "#view-vgx .vgx-mt{display:flex;align-items:center;gap:8px;padding:7px 10px;border-radius:12px;background:rgba(255,255,255,.035);border:1px solid var(--line,#2f3542);margin-bottom:6px}",
        "#view-vgx .vgx-mt-n{flex:none;width:22px;height:22px;border-radius:999px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;background:rgba(127,162,255,.15);color:var(--accent-t,#7fa2ff)}",
        "#view-vgx .vgx-mt-m{flex:1;min-width:0}",
        "#view-vgx .vgx-mt-t{font-size:12px;color:var(--text,#f4f5f7)}",
        "#view-vgx .vgx-mt-s{font-size:11px;color:var(--muted,#8c94a4);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
        "#view-vgx .vgx-mt.ok .vgx-mt-n{background:rgba(34,197,94,.18);color:#4ade80}",
        "#view-vgx .vgx-mt.bad .vgx-mt-n{background:rgba(245,196,81,.18);color:var(--warn,#f5c451)}",
        "#view-vgx .vgx-mt .chip{flex:none;font-size:11px;padding:3px 10px}",
        "#view-vgx .vgx-off{display:none !important}"
    ].join("\n");

    // ------------------------------------------------------------ التاب
    function mount() {
        var modes = $("modes");
        if (!modes || $("view-vgx")) return;
        var st = document.createElement("style");
        st.textContent = CSS, document.head.appendChild(st);
        var btn = document.createElement("button");
        btn.type = "button", btn.setAttribute("data-mode", "vgx"), btn.className = "vgx-tab", btn.innerHTML = IC.vg + "<span>فيديوغراف</span>";
        modes.insertBefore(btn, modes.firstChild);
        var view = document.createElement("div");
        view.id = "view-vgx", view.hidden = !0;
        view.innerHTML =
            '<div class="vgx-hero"><div class="vgx-hero-ic">' + IC.vg.replace(/width="15" height="15"/, 'width="22" height="22"') + '</div><div><h2>فيديوغراف وقصة قصيرة</h2><p>هات السكربت (رابط أو ملف وورد)، راجعه بنظرة، وأنا بنزّل النصوص والضيوف والموقرتات، وبعدين الخامات بلا تكرار.</p></div></div>' +
            '<section class="step" id="vgx-s1"><div class="num">١</div><div class="body"><h2>المدخلات</h2>' +
            '<div class="vgx-seg" id="vgx-seg"><button type="button" data-m="vg">فيديوغراف (مع تعليق صوتي)</button><button type="button" data-m="story">قصة قصيرة (بلا تعليق)</button></div>' +
            '<div class="vgx-row" id="vgx-vo"><button type="button" class="pill" id="vgx-audio">🎙 التعليق الصوتي</button><span class="vgx-name" id="vgx-aname">ما اخترت ملف</span></div>' +
            '<div class="vgx-row"><input type="text" id="vgx-url" dir="ltr" placeholder="رابط السكربت على Google Docs"><button type="button" class="pill" id="vgx-fetch">اجلب</button><button type="button" class="pill" id="vgx-docx">ملف وورد…</button></div>' +
            '<textarea id="vgx-paste" dir="auto" placeholder="أو الصق السكربت هون (انسخ الجدول من المستند نفسه حتى تنحفظ الروابط الحقيقية والألوان)"></textarea>' +
            '<p class="vgx-hint" id="vgx-srcst"></p></div></section>' +
            '<section class="step" id="vgx-s2"><div class="num">٢</div><div class="body"><h2>المراجعة</h2>' +
            '<div class="vgx-sum" id="vgx-sum"></div><div class="vgx-list" id="vgx-list"><p class="vgx-hint" style="padding:8px">بعد ما تجيب السكربت، بيبيّن هون بجدوله نفسه: النص من أول عمود من اليمين، وجنبه الخامة والملاحظات. الشريط على يمين الصف: أزرق تعليق، أصفر ضيف، رمادي فاصل. صلّح النوع أو النص أو المصدر من مكانه.</p></div></div></section>' +
            '<section class="step" id="vgx-s3"><div class="num">٣</div><div class="body"><h2>البناء</h2>' +
            '<button type="button" class="pill primary vgx-go" id="vgx-build" disabled>✨ ابنِ على التايم لاين</button>' +
            '<p class="vgx-hint" id="vgx-bhint"></p></div></section>' +
            '<section class="step" id="vgx-s4"><div class="num">٤</div><div class="body"><h2>الخامات <span class="vgx-chip" id="vgx-mcount" hidden></span></h2>' +
            '<div class="vgx-row"><button type="button" class="pill primary" id="vgx-dlall" disabled>⬇ نزّل كل الخامات</button><button type="button" class="pill" id="vgx-scan" disabled>🔍 تعرّف على الملفات</button></div>' +
            '<div id="vgx-mats"></div><p class="vgx-hint">كل خامة بتنزل مرة وحدة حتى لو رابطها متكرر بالسكربت، وبتدخل المشروع على 01_Video. روابط التواصل ودرايف بتنزل من جوّا الإضافة، والوكالات بتنفتح بكروم وأنا بلقط الملف لما يخلص.</p>' +
            '</div></section>';
        var ref = $("view-vg");
        ref && ref.parentNode ? ref.parentNode.insertBefore(view, ref) : document.body.appendChild(view);
        // التنقل بين التابات (نفس طريقة «تحميل»)
        var show = function () {
            [].forEach.call(document.querySelectorAll('[id^="view-"]'), function (v) { v !== view && /^view-[a-z]+$/.test(v.id) && (v.hidden = !0); });
            [].forEach.call(modes.querySelectorAll("button"), function (b) { b.classList.toggle("on", b === btn); });
            view.hidden = !1, lsSet("sb.vgx.on", "1");
        };
        var hide = function () { view.hidden = !0, btn.classList.remove("on"), lsSet("sb.vgx.on", "0"); };
        B.hideMe = hide, B.showMe = show;
        btn.addEventListener("click", show);
        var hook = function () { [].forEach.call(modes.querySelectorAll("button"), function (b) { b === btn || b.vgxHook || (b.vgxHook = 1, b.addEventListener("click", hide)); }); };
        hook(), new MutationObserver(hook).observe(modes, { childList: !0 });
        lsGet("sb.vgx.on") === "1" && setTimeout(show, 50);
        wire();
    }

    function setMode(m) {
        S.mode = m === "story" ? "story" : "vg", lsSet("sb.vgx.mode", S.mode);
        [].forEach.call($("vgx-seg").children, function (b) { b.classList.toggle("on", b.getAttribute("data-m") === S.mode); });
        $("vgx-vo").classList.toggle("vgx-off", S.mode === "story");
        S.res && renderList(), hintBuild();
    }
    function setAudio(p) {
        S.audio = p || "";
        var n = $("vgx-aname");
        n.textContent = p ? path.basename(p) : "ما اخترت ملف", n.title = p || "", n.classList.toggle("ok", !!p);
        p && S.mode !== "vg" && setMode("vg"), hintBuild();
    }
    function srcState(t, k) { var e = $("vgx-srcst"); e.textContent = t || "", e.style.color = k === "e" ? "var(--bad,#ef4444)" : k === "ok" ? "" : ""; }

    function wire() {
        [].forEach.call($("vgx-seg").children, function (b) { b.onclick = function () { setMode(b.getAttribute("data-m")); }; });
        setMode(S.mode);
        try { setAudio(B.audioPath() || ""); } catch (x) {}
        $("vgx-audio").onclick = function () { var p = B.pickFile("اختر ملف التعليق الصوتي", ["wav", "mp3", "m4a", "aac", "aif", "aiff", "mp4", "mov"]); p && setAudio(p); };
        $("vgx-fetch").onclick = async function () {
            var u = $("vgx-url").value.trim();
            if (!u) return srcState("الصق رابط المستند أولاً.", "e");
            srcState("عم جيب المستند…");
            try { var html = await B.fetchDoc(u); load(V.parseAny(html), "المستند"); lsSet("sb.vgx.src", JSON.stringify({ k: "html", d: html, n: "المستند" }), SS); }
            catch (e) { srcState(String(e && e.message || e), "e"); }
        };
        $("vgx-url").addEventListener("keydown", function (e) { e.key === "Enter" && $("vgx-fetch").click(); });
        $("vgx-docx").onclick = function () {
            var p = B.pickFile("اختر ملف السكربت (وورد)", ["docx"]);
            if (!p) return;
            try { load(V.parseAny(fs.readFileSync(p)), path.basename(p)); lsSet("sb.vgx.src", JSON.stringify({ k: "docx", d: p, n: path.basename(p) }), SS); }
            catch (e) { srcState("ما قدرت إقرا الملف: " + (e && e.message || e), "e"); }
        };
        var ta = $("vgx-paste"), tmr = null;
        ta.addEventListener("paste", function (ev) {
            var html = ev.clipboardData && ev.clipboardData.getData("text/html");
            if (html && /<table[\s>]/i.test(html)) {
                ev.preventDefault();
                ta.value = ev.clipboardData.getData("text/plain");
                load(V.parseAny(html), "اللصق");
                lsSet("sb.vgx.src", JSON.stringify({ k: "html", d: html, n: "اللصق" }), SS);
            }
        });
        ta.addEventListener("input", function () {
            clearTimeout(tmr);
            tmr = setTimeout(function () {
                var t = ta.value;
                if (!t.trim()) return;
                load(V.parseAny(t), "النص الملصوق", !0);
                lsSet("sb.vgx.src", JSON.stringify({ k: "text", d: t, n: "النص الملصوق" }), SS);
            }, 400);
        });
        $("vgx-build").onclick = build;
        $("vgx-dlall").onclick = dlAll;
        $("vgx-scan").onclick = function () { Promise.resolve(B.scan()).then(renderMats); };
        window.addEventListener("focus", function () { S.res && !$("view-vgx").hidden && setTimeout(renderMats, 300); });
        // آخر سكربت بنفس الجلسة
        try {
            var sv = JSON.parse(lsGet("sb.vgx.src", SS) || "null");
            if (sv) {
                if (sv.k === "docx" && fs.existsSync(sv.d)) load(V.parseAny(fs.readFileSync(sv.d)), sv.n, !1, !0);
                else if (sv.k === "html") load(V.parseAny(sv.d), sv.n, !1, !0);
                else if (sv.k === "text") ta.value = sv.d, load(V.parseAny(sv.d), sv.n, !0, !0);
            }
        } catch (x) {}
    }

    // ------------------------------------------------------------ المراجعة
    function load(res, name, plain, quiet) {
        S.res = res, S.srcName = name;
        var n = res.items.filter(function (it) { return it.kind !== "trans"; }).length;
        if (!n) { srcState("ما لقيت صفوف نص بالسكربت." + (res.warn.length ? " " + res.warn.join(" ") : ""), "e"); renderList(); return; }
        var g = res.items.filter(function (it) { return it.kind === "guest"; }).length;
        srcState("✓ " + name + ": " + n + " صف" + (g ? " · " + g + " ضيف" : "") + " · " + res.mats.length + " خامة" + (plain ? " — لصق كنص عادي: الروابط المقطوعة ما بتنصلّح، الأفضل رابط المستند أو ملف الوورد." : ""), "ok");
        // في ضيف وما في صوت مختار: غالباً فيديوغراف
        quiet || log("السكربت (" + name + "): " + n + " صف، " + g + " ضيف، " + res.mats.length + " خامة.", "ok");
        renderList(), renderMats();
        try { B.setLinks(matLinks()); } catch (x) {}
    }
    function matLabel(m) { var M = S.res.mats[m.mat]; return M ? "خامة " + (m.mat + 1) + " · " + hostName(host(M.url)) : "خامة"; }
    function tcTxt(m) { return m.tin != null ? " · " + V.fmtTc(m.tin) + (m.tout != null ? "–" + V.fmtTc(m.tout) : "") : ""; }
    function renderSum() {
        var it = S.res ? S.res.items : [], c = { vo: 0, guest: 0, trans: 0 }, src = 0, fl = 0, noName = 0;
        it.forEach(function (x) { c[x.kind] != null && c[x.kind]++; x.src && x.kind === "vo" && src++; x.flags && x.flags.length && fl++; x.kind === "guest" && !(x.guest && x.guest.name) && noName++; });
        $("vgx-sum").innerHTML = S.res ? [
            '<span class="vgx-chip">' + c.vo + (S.mode === "vg" ? " تعليق" : " نص") + "</span>",
            c.guest ? '<span class="vgx-chip">' + c.guest + " ضيف</span>" : "",
            src ? '<span class="vgx-chip">' + src + " مصدر</span>" : "",
            c.trans ? '<span class="vgx-chip">' + c.trans + " فاصل</span>" : "",
            '<span class="vgx-chip">' + S.res.mats.length + " خامة</span>",
            noName ? '<span class="vgx-chip warn">' + noName + " ضيف بلا اسم</span>" : "",
            fl ? '<span class="vgx-chip warn">' + fl + " صف بدها نظرة</span>" : ""
        ].join("") : "";
    }
    // المراجعة بجدول السكربت نفسه: # | النص (أول عمود من اليمين) | الخامة البصرية | ملاحظات، وبنفس تقسيم الأسطر
    function visCell(it) {
        var out = it.mats.map(function (m) { return '<div class="vgx-m1">' + esc(matLabel(m)) + '<span class="vgx-mat">' + esc(tcTxt(m).replace(/^ · /, " ")) + "</span>" + (m.cont ? ' <span class="vgx-mat">تكملة</span>' : "") + "</div>"; });
        ((it.raw && it.raw.vis) || []).forEach(function (t) { /^https?:\/\//i.test(t) || V.tcLine(t) || out.push('<div class="vgx-n1">' + esc(t) + "</div>"); });
        return out.join("");
    }
    function noteCell(it) { return ((it.raw && it.raw.note) || []).map(function (t) { return '<div class="vgx-n1">' + esc(t) + "</div>"; }).join(""); }
    // الموقرت لكل سطر (فيديوغراف): «تلقائي» = الأداة بتختار، «سبتايتل» = سبتايتل بس، أو موقرت بعينه
    function mogrts() { try { return B.mogrts() || []; } catch (x) { return []; } }
    function mgOptions(cur) {
        var L = mogrts(), grp = function (lbl, a) { return a.length ? '<optgroup label="' + lbl + '">' + a.map(function (t) { return '<option value="' + esc(t.id) + '"' + (t.id === cur ? " selected" : "") + ">" + esc(t.name) + "</option>"; }).join("") + "</optgroup>" : ""; };
        var known = !cur || cur === "sub" || L.some(function (t) { return t.id === cur; });
        return '<option value=""' + (cur ? "" : " selected") + '>✨ تلقائي</option><option value="sub"' + (cur === "sub" ? " selected" : "") + ">سبتايتل</option>" +
            (known ? "" : '<option value="' + esc(cur) + '" selected>(موقرت مش بالمكتبة)</option>') +
            grp("★ المفضلة", L.filter(function (t) { return t.fav; })) + grp("نصوص وهايلايت", L.filter(function (t) { return !t.fav && t.tx; })) + grp("الباقي", L.filter(function (t) { return !t.fav && !t.tx; }));
    }
    function mgClass(v) { return "vgx-mg" + (v === "sub" ? " sub" : v ? " on" : ""); }
    function textCell(it) {
        if (!(S.mode === "vg" && it.kind === "vo")) return '<div class="vgx-tx" contenteditable="true" data-f="lines">' + esc(it.lines.join("\n")) + "</div>";
        it.mg = it.mg || [];
        return it.lines.map(function (ln, j) {
            var v = it.mg[j] || "";
            return '<div class="vgx-ln"><div class="vgx-tx" contenteditable="true" data-f="line" data-j="' + j + '">' + esc(ln) + '</div><select class="' + mgClass(v) + '" data-f="mg" data-j="' + j + '" title="الموقرت لهالسطر">' + mgOptions(v) + "</select></div>";
        }).join("");
    }
    function mgBar() {
        if (S.mode !== "vg" || !S.res || !S.res.items.some(function (x) { return x.kind === "vo"; })) return "";
        var n = 0;
        S.res.items.forEach(function (x) { x.kind === "vo" && (x.mg || []).forEach(function (v, j) { v && j < x.lines.length && n++; }); });
        return '<div class="vgx-mgbar"><span>الموقرت لكل سطر: اختار من القائمة جنب السطر. اللي بتتركه «تلقائي» بتختارله الأداة.' + (mogrts().length ? "" : " (مكتبة الموقرتات لسا ما انقرت، افتح تاب الفيديوغراف القديم مرة أو امسح مجلد القوالب.)") + "</span>" +
            (n ? '<button type="button" class="pill" id="vgx-mgclr">↺ رجّع الكل تلقائي (' + n + ")</button>" : "") +
            '<button type="button" class="pill" id="vgx-mgsub">كله سبتايتل</button></div>';
    }
    function renderList() {
        var box = $("vgx-list");
        if (!S.res) return;
        renderSum();
        var head = '<table class="vgx-tbl"><colgroup><col style="width:38px"><col style="width:50%"><col style="width:28%"><col></colgroup><thead><tr><th>#</th><th>النص' + (S.mode === "vg" ? " والتعليق" : "") + "</th><th>الخامة البصرية</th><th>ملاحظات</th></tr></thead><tbody>";
        box.innerHTML = mgBar() + head + S.res.items.map(function (it, k) {
            var flags = (it.flags || []).filter(function (f0) { return !(f0 === "ضيف بلا اسم" && it.guest && it.guest.name); }).map(function (f0) { return '<div class="vgx-flag">⚠ ' + esc(f0) + "</div>"; }).join("");
            var kinds = Object.keys(KINDS).map(function (x) { return '<option value="' + x + '"' + (x === it.kind ? " selected" : "") + ">" + (x === "vo" && S.mode === "story" ? "نص" : KINDS[x]) + "</option>"; }).join("");
            var no = '<td class="vgx-c0"><div class="vgx-no">' + esc(it.no || "") + '</div><select class="vgx-kind" data-f="kind" title="نوع الصف">' + kinds + "</select></td>";
            if (it.kind === "trans") return '<tr class="vgx-it k-trans" data-k="' + k + '">' + no + '<td colspan="3" class="vgx-c1"><div class="vgx-trans">— ' + esc(it.lines.join(" ")) + " —</div></td></tr>";
            var f = it.kind === "guest" ?
                '<div class="vgx-f"><input data-f="gname" placeholder="اسم الضيف" value="' + esc(it.guest && it.guest.name) + '"' + (it.guest && it.guest.name ? "" : ' class="miss"') + '><input data-f="gtitle" placeholder="صفته" value="' + esc(it.guest && it.guest.title) + '"></div>' :
                it.kind === "vo" ? '<div class="vgx-f"><input data-f="src" placeholder="المصدر" value="' + esc(it.src) + '"></div>' : "";
            return '<tr class="vgx-it k-' + it.kind + '" data-k="' + k + '">' + no +
                '<td class="vgx-c1">' + (it.kind === "guest" ? '<div class="vgx-tag">ضيف</div>' : "") + textCell(it) + f + flags + "</td>" +
                '<td class="vgx-c2">' + visCell(it) + '</td><td class="vgx-c3">' + noteCell(it) + "</td></tr>";
        }).join("") + "</tbody></table>";
        var clr = $("vgx-mgclr"), allSub = $("vgx-mgsub");
        clr && (clr.onclick = function () { S.res.items.forEach(function (x) { x.mg = []; }); renderList(); });
        allSub && (allSub.onclick = function () { S.res.items.forEach(function (x) { x.kind === "vo" && (x.mg = x.lines.map(function () { return "sub"; })); }); renderList(); });
        // المكتبة بتنقرا بعد ما يفتح التاب أحياناً: أول ما تفتح القائمة منعبّيها من جديد
        [].forEach.call(box.querySelectorAll('select[data-f="mg"]'), function (el) {
            el.addEventListener("mousedown", function () { el.options.length <= 2 && mogrts().length && (el.innerHTML = mgOptions(el.value)); });
        });
        [].forEach.call(box.querySelectorAll("[data-f]"), function (el) {
            var it = S.res.items[+el.closest(".vgx-it").getAttribute("data-k")], f2 = el.getAttribute("data-f");
            var save = function () {
                if (f2 === "kind") {
                    it.kind = el.value;
                    it.kind === "guest" && !it.guest && (it.guest = { name: "", title: "" });
                    return renderList(), hintBuild();
                }
                if (f2 === "mg") return it.mg = it.mg || [], it.mg[+el.getAttribute("data-j")] = el.value, void renderList();
                if (f2 === "line") {
                    // سطر انقسم (Enter) أو انمسح: منحدّث الأسطر ومنخلي موقرت السطر مع أول جزء
                    var j = +el.getAttribute("data-j"), nw = el.innerText.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean), mg = it.mg || [];
                    if (nw.length === 1 && nw[0] === it.lines[j]) return;
                    it.lines.splice.apply(it.lines, [j, 1].concat(nw));
                    mg.splice.apply(mg, [j, 1].concat(nw.map(function () { return mg[j] || ""; })));
                    it.mg = mg;
                    return void renderList();
                }
                if (f2 === "lines") it.lines = el.innerText.split(/\n/).map(function (s) { return s.trim(); }).filter(Boolean);
                else if (f2 === "src") it.src = el.value.trim();
                else if (f2 === "gname") it.guest.name = el.value.trim(), el.classList.toggle("miss", !it.guest.name), renderSum();
                else if (f2 === "gtitle") it.guest.title = el.value.trim();
            };
            el.addEventListener(f2 === "kind" || f2 === "mg" ? "change" : f2 === "lines" || f2 === "line" ? "blur" : "input", save);
        });
        hintBuild();
    }
    function hintBuild() {
        var b = $("vgx-build"), h = $("vgx-bhint"), it = S.res ? S.res.items.filter(function (x) { return x.kind === "vo" || x.kind === "guest"; }) : [];
        var why = !S.res ? "جيب السكربت أولاً." : !it.length ? "ما في نص." : S.mode === "vg" && !S.audio ? "اختر ملف التعليق الصوتي بالخطوة ١." : "";
        b.disabled = !!why || S.busy;
        h.textContent = why || (S.mode === "vg" ?
            "بطابق النص المدقق مع الصوت، وبقص الصوت وبفتح فراغ لكل ضيف بسبتايتل أصفر واسمه وصفته، وبنزّل المصادر. الموقرتات والتراكات من إعدادات الفيديوغراف." :
            "بحط النصوص بموقرتاتها (ستراب، تكست لاين، هايلايت)، والضيف سبتايتل أبيض مع اسمه. بيلزم سيكونس القالب ومجلد الفيديوهات بتاب «قصة قصيرة».");
    }
    async function build() {
        if (S.busy || !S.res) return;
        S.busy = !0, hintBuild();
        try {
            if (S.mode === "vg") {
                var noName = S.res.items.filter(function (x) { return x.kind === "guest" && !(x.guest && x.guest.name); }).length;
                noName && log("في " + noName + " ضيف بلا اسم: رح ينزل سبتايتله بس بدون موقرت الاسم. اكتب اسمه بالمراجعة إذا بدك ياه.", "w");
                await B.runVg({ audio: S.audio, items: S.res.items });
            } else {
                await B.runStory(V.toStoryText(S.res), !0);
            }
        } catch (e) { log("ما قدرت أبني: " + (e && e.message || e), "e"); }
        finally { S.busy = !1, hintBuild(); }
    }

    // ------------------------------------------------------------ الخامات
    function matLinks() {
        return S.res.mats.map(function (M, k) {
            var h = host(M.url);
            return { url: M.url, host: h, social: SOCIAL.test(h), no: k + 1, ctx: "", tcs: [], dup: !1, mat: k };
        });
    }
    function renderMats() {
        var box = $("vgx-mats");
        if (!S.res || !box) return;
        var L = matLinks(), done = 0;
        $("vgx-mcount").hidden = !L.length, $("vgx-mcount").textContent = L.length + " خامة";
        $("vgx-dlall").disabled = !L.length, $("vgx-scan").disabled = !L.length;
        box.innerHTML = "";
        L.forEach(function (t, k) {
            var M = S.res.mats[k], file = "";
            try { file = B.fileOf(t.url); } catch (x) {}
            file && done++;
            var uses = M.uses.map(function (u) { var it = S.res.items[u.item]; return (it && it.no ? "#" + it.no : "") + (u.tin != null ? " " + V.fmtTc(u.tin) : ""); }).filter(Boolean);
            var row = document.createElement("div");
            row.className = "vgx-mt" + (file ? " ok" : M.broken ? " bad" : "");
            row.innerHTML = '<span class="vgx-mt-n">' + (k + 1) + '</span><div class="vgx-mt-m"><div class="vgx-mt-t">' + esc(hostName(t.host)) + " · " +
                (M.uses.length > 1 ? "مستعملة " + M.uses.length + " مرات" : "مرة وحدة") + (uses.length ? ' <span class="vgx-mat">' + esc(uses.join("، ")) + "</span>" : "") + "</div>" +
                '<div class="vgx-mt-s" title="' + esc(file || t.url) + '">' + esc(file ? "✓ " + path.basename(file) : M.broken ? "⚠ الرابط ناقص بالسكربت: " + t.url : t.url) + "</div></div>";
            if (!M.broken) {
                var d = document.createElement("button");
                d.type = "button", d.className = "chip", d.textContent = file ? "✓" : "⬇ تنزيل", d.title = file || "";
                d.onclick = function () { B.dlOne(t, d); };
                row.appendChild(d);
                t._btn = d;
            }
            var pk = document.createElement("button");
            pk.type = "button", pk.className = "chip", pk.textContent = "📎", pk.title = "اختار ملف نزّلته لهالخامة";
            pk.onclick = function () {
                var p = B.pickFile("اختار ملف الخامة " + (k + 1), ["mp4", "mov", "m4v", "mkv", "webm", "jpg", "jpeg", "png", "zip"]);
                p && Promise.resolve(B.attach(t, p)).then(renderMats).catch(function (e) { log("ما قدرت أربط الملف: " + e, "e"); });
            };
            var op = document.createElement("button");
            op.type = "button", op.className = "chip", op.textContent = "↗", op.title = "افتح الرابط بكروم";
            op.onclick = function () { B.open(t.url); };
            row.appendChild(pk), row.appendChild(op), box.appendChild(row);
        });
        var ex = S.res.extra || [];
        if (ex.length) {
            var x = document.createElement("p");
            x.className = "vgx-hint";
            x.textContent = "روابط إضافية برّا الجدول (مش مربوطة بنص): " + ex.map(function (e) { return e.url; }).join("  ·  ");
            box.appendChild(x);
        }
        S.matsDone = done;
        try { B.setLinks(L); } catch (x) {}
    }
    function dlAll() {
        if (!S.res) return;
        var L = matLinks().filter(function (t, k) { return !S.res.mats[k].broken; });
        renderMats();
        var rows = $("vgx-mats").querySelectorAll(".vgx-mt"), pairs = [];
        L.forEach(function (t) { var btn = null; [].some.call(rows, function (r) { var n = r.querySelector(".vgx-mt-n"); if (n && +n.textContent === t.no) { btn = r.querySelector(".chip"); return !0; } }); pairs.push([t, btn]); });
        B.dlAll(pairs);
        var bad = S.res.mats.filter(function (M) { return M.broken; }).length;
        bad && log(bad + " خامة رابطها ناقص بالسكربت: نزّلها بإيدك واربطها بزر 📎.", "w");
    }

    // vgparse.js لازم يكون محمّل قبل
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
