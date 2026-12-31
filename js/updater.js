// تحديث عن بعد: يتحقق من نسخة أحدث على GitHub ويستبدل ملفات الكود المشتركة
// (js/*.js الأساسية + jsx/host.jsx + css/style.css) وملفات أصول اختيارية (مثل الشعار) —
// ما يلمس index.html ولا manifest.xml ولا js/license.js ولا js/update.config.js،
// عشان ما يكسر أي نسخة مخصصة (مثل نسخة كيمو).
(function () {
    "use strict";
    var fs;
    try { fs = require("fs"); } catch (e) { return; }

    var BASE = String(window.SB_UPDATE_BASE || "").trim();
    if (!BASE) return; // ما انضبط رابط التحديث بعد (js/update.config.js)
    if (BASE.charAt(BASE.length - 1) !== "/") BASE += "/";

    var FILES = [
        "js/cs.js", "js/split.js", "js/script.js", "js/align.js", "js/gdoc.js",
        "js/numwords.js", "js/onset.js", "js/verify.js", "js/shape.js",
        "js/raw.js", "js/quote.js", "js/main.js", "js/updater.js", "jsx/host.jsx", "css/style.css"
    ];

    // ملفات نصّية اختيارية خاصة ببناء معيّن (مثلاً css/kimo.css خاص بنسخة كيمو بس) —
    // لو فشل تنزيل أي واحد منها (مش موجود بالريبو بعد، أو مش لازم لهذا البناء) نتجاهله
    // بصمت وما نوقف باقي التحديث، عكس FILES يلي فشلها يوقف كل العملية.
    var OPTIONAL_FILES = ["css/kimo.css", "js/license.js"];

    // ملفات ثنائية (صور وغيرها) تُنزّل وتُكتب كـ bytes بدل نص — مثل الشعار.
    // لو ملف مش موجود أصلاً بهذا البناء (مثلاً النسخة الرسمية ما فيها شعار) بنتجاهله بصمت.
    var ASSETS = ["assets/logo.png"];

    var csi, extRoot = null, stateFile = null, localVer = "0.0.0", busy = false, busyAt = 0;
    var upd = { running: false, at: 0, waiters: [], token: null };
    // شكل الزر الأخضر «ثبّت التحديث» حسب حالة التحديث
    function goState(st) {
        var g = el("upd-go"); if (!g) return;
        g.disabled = st === "run" || st === "ok";
        g.classList.toggle("is-run", st === "run");
        g.textContent = st === "run" ? "جارٍ التحديث…" : st === "ok" ? "تم التحديث ✓" : st === "err" ? "أعد التحديث" : "ثبّت التحديث";
    }
    try { csi = new CSInterface(); } catch (e) { return; }

    function el(id) { return document.getElementById(id); }

    function say(msg, cls) {
        var s = el("upd-msg");
        if (s) { s.textContent = msg; s.className = cls || "muted"; }
    }
    // رسالة صغيرة جنب أيقونة التحديث (لما تكبسها): «عندك آخر إصدار» أو خطأ، وبتختفي لحالها. بلا نص = بتختفي فوراً.
    var toastT = null;
    function toast(msg, cls) {
        var b = el("upd-check"); if (b) b.classList.remove("is-busy");
        var t = el("upd-toast");
        if (!msg) { t && (t.hidden = true); return; }
        if (!t) { t = document.createElement("div"); t.id = "upd-toast"; document.body.appendChild(t); }
        t.textContent = msg; t.className = cls || ""; t.hidden = false;
        // وجوّا اللوحة دايماً (ما بيطلع برّا الحافة)
        if (b) {
            var r = b.getBoundingClientRect(), W = window.innerWidth || document.documentElement.clientWidth, tw = t.offsetWidth;
            // جنب الأيقونة (لجوّا اللوحة)، بنفس مستواها
            var th = t.offsetHeight, x = r.left - tw - 8;
            x < 6 && (x = Math.min(W - tw - 6, r.right + 8));
            t.style.top = Math.max(4, r.top + r.height / 2 - th / 2) + "px";
            t.style.left = Math.max(6, x) + "px";
        }
        clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 3500);
    }

    // نقطة حمراء نابضة جنب زر "تحقق من تحديث" تظهر تلقائياً لما يكون في إصدار جديد،
    // حتى لو المستخدم ما ضغط الزر — عشان يلاحظ فوراً إنه في تحديث بانتظاره.
    function ensureDot() {
        var dot = el("upd-dot");
        if (dot) return dot;
        var css = document.createElement("style");
        css.textContent = "#upd-dot{display:inline-block;width:8px;height:8px;border-radius:50%;" +
            "background:#ff6b6b;margin-inline-start:6px;vertical-align:middle;" +
            "animation:upd-pulse 1.3s ease-in-out infinite}" +
            "@keyframes upd-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.35;transform:scale(1.5)}}";
        document.head.appendChild(css);
        dot = document.createElement("span");
        dot.id = "upd-dot";
        dot.title = "في تحديث جديد متوفر";
        dot.hidden = true;
        var btn = el("upd-check");
        if (btn && btn.parentNode) btn.parentNode.insertBefore(dot, btn.nextSibling);
        return dot;
    }

    // ---------------------------------------------------------------- نافذة «يوجد تحديث»
    // بتطلع مرة وحدة لما تنفتح الأداة ويكون في إصدار أحدث. «لاحقاً» بيخبيها لهالإصدار لحد ما يتسكّر بريمير
    // (global بالـ Node بيضل عايش طول ما بريمير مفتوح، حتى لو انعمل reload للوحة). زر التحديث بيمشي بنفس
    // طريق زر «حدّث» بالظبط (applyUpdate بنفس fetchBase وبصمات sha256).
    var popEl = null;
    function popCss() {
        if (el("upd-pop-css")) return;
        var st = document.createElement("style"); st.id = "upd-pop-css";
        st.textContent =
            "#upd-pop{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);animation:upd-in .16s ease-out}" +
            "@keyframes upd-in{from{opacity:0}to{opacity:1}}@keyframes upd-up{from{transform:translateY(10px);opacity:0}to{transform:none;opacity:1}}" +
            "#upd-pop .uc{width:100%;max-width:340px;background:var(--card,#1a1e26);color:var(--text,#f4f5f7);border:1px solid var(--line,#2f3542);border-radius:20px;box-shadow:0 16px 48px rgba(0,0,0,.5);overflow:hidden;animation:upd-up .2s ease-out;direction:rtl;text-align:right}" +
            "#upd-pop .uh{position:relative;padding:18px 18px 14px;background:linear-gradient(135deg,var(--accent,#1046e5),#0a2f9e);color:#fff}" +
            "#upd-pop .uh .ui{width:38px;height:38px;border-radius:12px;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:20px;margin-bottom:10px}" +
            "#upd-pop .uh h3{margin:0;font-size:16px;font-weight:800}" +
            "#upd-pop .uh .uv{display:inline-block;margin-top:6px;padding:2px 10px;border-radius:999px;background:rgba(255,255,255,.18);font-size:12px;font-weight:700;direction:ltr}" +
            "#upd-pop .ux{position:absolute;top:12px;left:12px;width:28px;height:28px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:13px;cursor:pointer;line-height:1}" +
            "#upd-pop .ux:hover{background:rgba(255,255,255,.3)}" +
            "#upd-pop .ub{padding:14px 18px 6px;font-size:13px;line-height:1.7}" +
            "#upd-pop .un{white-space:pre-line;color:var(--text,#f4f5f7)}#upd-pop .ul{margin:6px 0 0;padding-inline-start:18px;font-size:12px}#upd-pop .usx{padding:12px 14px 0;display:flex;flex-direction:column;gap:10px;max-height:60vh;overflow:auto}#upd-pop .usec{background:var(--card2,#232833);border:1px solid var(--line,#2f3542);border-radius:14px;padding:12px;font-size:13px;line-height:1.7}#upd-pop .ust{display:flex;align-items:center;gap:8px;margin-bottom:4px}#upd-pop .ust b{font-size:14px;color:#fff}#upd-pop .usi{font-size:16px}#upd-pop .usb{margin-inline-start:auto;font-size:11px;font-weight:700;padding:1px 9px;border-radius:999px;background:rgba(16,70,229,.25);color:var(--accent-t,#7fa2ff);direction:ltr}#upd-pop .usec .p{width:100%;margin-top:10px;padding:8px 14px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:0;background:var(--accent,#1046e5);color:#fff;box-shadow:0 4px 14px rgba(16,70,229,.35)}#upd-pop .usec .p:disabled{opacity:.5;cursor:default}#upd-pop .urows{display:flex;flex-direction:column;gap:6px;margin-top:8px}#upd-pop .urow{display:flex;align-items:center;gap:8px;padding:7px 10px;background:var(--card,#1a1e26);border:1px solid var(--line,#2f3542);border-radius:12px}#upd-pop .urt{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.4}#upd-pop .urt b{font-size:12.5px;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#upd-pop .urt small{font-size:10.5px;color:var(--muted,#8c94a4)}#upd-pop .urow .ud{flex:none;padding:4px 12px;border-radius:999px;border:0;background:var(--accent,#1046e5);color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer}#upd-pop .urow .uk{flex:none;width:24px;height:24px;border-radius:50%;border:1px solid var(--line,#2f3542);background:transparent;color:var(--muted,#8c94a4);cursor:pointer;font-size:11px;line-height:1}#upd-pop .urow .uk:hover{color:#fff;border-color:var(--accent,#1046e5)}#upd-pop .ul li{margin:2px 0}" +
            "#upd-pop .um{margin-top:6px;font-size:11px;color:var(--muted,#8c94a4)}" +
            "#upd-pop .us{min-height:18px;margin-top:8px;font-size:12px;color:var(--muted,#8c94a4)}#upd-pop .us.e{color:var(--err,#ff6b6b)}#upd-pop .us.ok{color:var(--ok,#3dd68c)}" +
            "#upd-pop .ubar{height:5px;margin-top:8px;border-radius:3px;background:var(--card2,#232833);overflow:hidden}#upd-pop .ubar i{display:block;height:100%;width:40%;background:var(--accent,#1046e5);border-radius:3px;animation:upd-slide 1.1s ease-in-out infinite alternate}" +
            "@keyframes upd-slide{from{margin-inline-start:0}to{margin-inline-start:60%}}" +
            "#upd-pop .ua{display:flex;gap:8px;padding:12px 18px 18px}" +
            "#upd-pop .ua button{flex:1;padding:9px 14px;border-radius:999px;font:inherit;font-weight:700;cursor:pointer;border:1px solid var(--line,#2f3542);background:rgba(255,255,255,.07);color:#fff}" +
            "#upd-pop .ua button.p{flex:1.4;background:var(--accent,#1046e5);border-color:transparent;box-shadow:0 4px 14px rgba(16,70,229,.35)}" +
            "#upd-pop .ua button:disabled{opacity:.5;cursor:default}";
        document.head.appendChild(st);
    }
    // نافذة تنبيه عامة بنفس الشكل (التحديث، والأدوات الناقصة من main.js عبر window.__sbNotice)
    // o: { icon, title, badge, text, items[], meta, goLabel, laterLabel, onGo(ctx), laterKey, laterVal }
    // ctx: { busy(msg), fail(msg, retryLabel), ok(msg), close() }
    var popQueue = [];
    function popClose(o, later) {
        if (later && o && o.laterKey) { try { global[o.laterKey] = o.laterVal; } catch (e) {} }
        if (popEl && popEl.parentNode) popEl.parentNode.removeChild(popEl);
        popEl = null;
        var nx = popQueue.shift(); nx && setTimeout(function () { nx.__st ? startupNotice.apply(null, nx.__st) : notice(nx); }, 400);
    }
    function notice(o) {
        if (!document.body) return;
        if (popEl) { popQueue.push(o); return; }   // لا تتكدّس نافذتان: الثانية تظهر بعد إغلاق الأولى
        popCss();
        var d = document.createElement("div"); d.id = "upd-pop";
        d.innerHTML = '<div class="uc" role="dialog" aria-modal="true"><div class="uh"><button class="ux" title="إغلاق">✕</button>' +
            '<div class="ui"></div><h3></h3><span class="uv"></span></div>' +
            '<div class="ub"><div class="un"></div><ul class="ul"></ul><div class="um"></div><div class="us"></div></div>' +
            '<div class="ua"><button class="p"></button><button class="l"></button></div></div>';
        var q = function (c) { return d.querySelector(c); };
        q(".ui").textContent = o.icon || "⬆";
        q("h3").textContent = o.title || "";
        if (o.badge) q(".uv").textContent = o.badge; else q(".uv").remove();
        q(".un").textContent = o.text || "";
        var ul = q(".ul");
        (o.items || []).forEach(function (t) { var li = document.createElement("li"); li.textContent = t; ul.appendChild(li); });
        if (!(o.items || []).length) ul.remove();
        q(".um").textContent = o.meta || "";
        var go = q(".p"), later = q(".l"), msg = q(".us"), x = q(".ux"), working = false, bar = null;
        go.textContent = o.goLabel || "حسناً"; later.textContent = o.laterLabel || "لاحقاً";
        var lock = function (v) { go.disabled = v; later.disabled = v; x.disabled = v; };
        var ctx = {
            busy: function (m) { working = true; lock(true); msg.className = "us"; msg.textContent = m || ""; if (!bar) { bar = document.createElement("div"); bar.className = "ubar"; bar.innerHTML = "<i></i>"; msg.parentNode.appendChild(bar); } },
            fail: function (m, retry) { working = false; lock(false); if (bar) bar.remove(); bar = null; msg.className = "us e"; msg.textContent = m || ""; if (retry) go.textContent = retry; },
            ok: function (m) { if (bar) bar.remove(); bar = null; msg.className = "us ok"; msg.textContent = m || ""; },
            close: function () { working = false; popClose(o, false); }
        };
        go.onclick = function () { if (working) return; if (o.onGo) o.onGo(ctx); else popClose(o, false); };
        var dismiss = function () { if (!working) popClose(o, true); };
        later.onclick = dismiss; x.onclick = dismiss;
        d.addEventListener("mousedown", function (e) { if (e.target === d) dismiss(); });
        d.addEventListener("keydown", function (e) { if (e.key === "Escape") dismiss(); });
        document.body.appendChild(d); popEl = d;
        setTimeout(function () { try { go.focus(); } catch (e) {} }, 50);
    }
    window.__sbNotice = notice;
    window.__sbNoticeBusy = function () { return !!popEl || popQueue.length > 0; };
    // run(onDone) = نفس عملية التحديث؛ preview = معاينة فقط (Shift + «تحقق من تحديث»)
    function popShow(data, run, preview) {
        notice({
            icon: "⬆", title: preview ? "معاينة نافذة التحديث" : "يتوفّر تحديث جديد", badge: "v" + data.version,
            text: data.notes ? String(data.notes) : "تحسينات وإصلاحات.",
            meta: "إصدارك الحالي: " + localVer + ". يستغرق التحديث ثوانيَ، ثم تُعاد تهيئة الأداة تلقائياً.",
            goLabel: preview ? "حسناً" : "حدّث الآن", laterLabel: "لاحقاً",
            laterKey: preview ? null : "__sbUpdLater", laterVal: data.version,
            onGo: preview ? null : function (ctx) {
                ctx.busy("جارٍ تنزيل التحديث…");
                run(function (err) {
                    if (err) return ctx.fail("تعذّر التحديث: " + (err.message || err), "أعد المحاولة");
                    ctx.ok("✓ تم التحديث إلى الإصدار " + data.version + "، جارٍ إعادة التشغيل…");
                });
            }
        });
    }
    function popWanted(ver) {
        var g = null; try { g = global.__sbUpdLater; } catch (e) {}
        return !popEl && g !== ver;
    }

    // ---------------------------------------------------------------- نافذة البداية الموحّدة
    // عند فتح الأداة: نافذة واحدة فيها قسم التحديث (إن وُجد) وقسم الأدوات الناقصة (إن وُجد)، لكل قسم زرّه،
    // و«لاحقاً» واحدة للاثنين. تظهر حين ينتهي الفحصان (أو بعد ١٢ ثانية بما هو جاهز).
    var SU = { upd: undefined, miss: undefined, shown: false };
    function suTry(force) {
        if (SU.shown) return;
        if (!force && (SU.upd === undefined || SU.miss === undefined)) return;
        SU.shown = true;
        if (SU.upd || SU.miss) startupNotice(SU.upd || null, SU.miss || null, false);
    }
    function suUpd(v) {
        if (!SU.shown) { SU.upd = v; suTry(false); }
        // فحص دوري لاحق وجد إصداراً أحدث: ما منفتح نافذة بنص الشغل، بيبيّن زر «ثبّت التحديث» الأخضر بس
    }
    window.__sbStartupMiss = function (m) {
        if (!SU.shown) { SU.miss = m || null; suTry(false); }
        else if (m) startupNotice(null, m, false);
    };
    setTimeout(function () { suTry(true); }, 12000);
    function startupNotice(u, m, preview) {
        if (!document.body) return;
        if (popEl) { popQueue.push({ __st: [u, m, preview] }); return; }
        popCss();
        var d = document.createElement("div"); d.id = "upd-pop";
        var both = u && m;
        d.innerHTML = '<div class="uc" role="dialog" aria-modal="true"><div class="uh"><button class="ux" title="إغلاق">✕</button>' +
            '<div class="ui"></div><h3></h3><span class="uv"></span></div><div class="usx"></div>' +
            '<div class="ua"><button class="l">لاحقاً</button></div></div>';
        var q = function (c) { return d.querySelector(c); };
        q(".ui").textContent = u ? "⬆" : "🧰";
        q("h3").textContent = (preview ? "معاينة: " : "") + (both ? "تحديث وأدوات بانتظارك" : u ? "يتوفّر تحديث جديد" : "بعض الأدوات غير مثبّتة");
        if (u && !both) q(".uv").textContent = "v" + u.data.version; else q(".uv").remove();
        var wrap = q(".usx"), working = false, x = q(".ux"), later = q(".l");
        var lockAll = function (v) { [].forEach.call(d.querySelectorAll("button"), function (b) { b.disabled = v; }); };
        function section(icon, title, badge, text, items, meta, goLabel, onGo) {
            var s = document.createElement("div"); s.className = "usec";
            s.innerHTML = '<div class="ust"><span class="usi"></span><b></b><span class="usb"></span></div><div class="un"></div><ul class="ul"></ul><div class="um"></div><div class="us"></div><button class="p"></button>';
            var g = function (c) { return s.querySelector(c); };
            g(".usi").textContent = icon; g("b").textContent = title; g(".usb").textContent = badge || ""; badge || g(".usb").remove();
            g(".un").textContent = text || ""; text || g(".un").remove();
            (items || []).forEach(function (t) { var li = document.createElement("li"); li.textContent = t; g(".ul").appendChild(li); });
            (items || []).length || g(".ul").remove();
            g(".um").textContent = meta || ""; meta || g(".um").remove();
            var btn = g(".p"), msg = g(".us"), bar = null;
            btn.textContent = goLabel;
            var ctx = {
                busy: function (t) { working = true; lockAll(true); msg.className = "us"; msg.textContent = t || ""; if (!bar) { bar = document.createElement("div"); bar.className = "ubar"; bar.innerHTML = "<i></i>"; msg.parentNode.insertBefore(bar, btn); } },
                fail: function (t, retry) { working = false; lockAll(false); if (bar) bar.remove(); bar = null; msg.className = "us e"; msg.textContent = t || ""; if (retry) btn.textContent = retry; },
                ok: function (t) { if (bar) bar.remove(); bar = null; msg.className = "us ok"; msg.textContent = t || ""; },
                close: function () { working = false; close(false); }
            };
            btn.onclick = function () { if (working) return; if (preview) return close(false); onGo(ctx); };
            wrap.appendChild(s);
        }
        if (u) section("⬆", "تحديث جديد", both ? "v" + u.data.version : "", u.data.notes ? String(u.data.notes) : "تحسينات وإصلاحات.", null,
            "إصدارك الحالي: " + localVer + ". يستغرق التحديث ثوانيَ، ثم تُعاد تهيئة الأداة تلقائياً.", "حدّث الآن", function (ctx) {
                ctx.busy("جارٍ تنزيل التحديث…");
                u.run(function (err) {
                    if (err) return ctx.fail("تعذّر التحديث: " + (err.message || err), "أعد المحاولة");
                    ctx.ok("✓ تم التحديث إلى الإصدار " + u.data.version + "، جارٍ إعادة التشغيل…");
                });
            });
        if (m) {
            // كل أداة ناقصة بسطر لحالها: «تنزيل» لها وحدها، و✕ لتجاهلها بهالجلسة؛ وتحت «تنزيل الكل»
            var its = m.items || (m.names || []).map(function (nm) { return { name: nm, mode: "auto" }; });
            var allAuto = its.every(function (it) { return it.mode === "auto"; });
            var ms = document.createElement("div"); ms.className = "usec";
            ms.innerHTML = '<div class="ust"><span class="usi">🧰</span><b>أدوات غير مثبّتة</b><span class="usb"></span></div>' +
                '<div class="un">تحتاج الإضافة إلى ما يلي على هذا الجهاز لتعمل كل ميزاتها:</div><div class="urows"></div>' +
                (allAuto ? '<div class="um">يجري التنزيل والتثبيت تلقائياً، ولا يتطلب كلمة سر.</div>' : '') + '<button class="p"></button>';
            var rowsEl = ms.querySelector(".urows"), allBtn = ms.querySelector(".p"), badgeEl = ms.querySelector(".usb");
            var cnt = function () { var k = rowsEl.children.length; badgeEl.textContent = k + (k === 1 ? " عنصر" : k === 2 ? " عنصران" : k <= 10 ? " عناصر" : " عنصراً"); allBtn.textContent = k > 1 ? "تنزيل الكل (" + k + ")" : "تنزيل"; allBtn.hidden = k < 2; };
            its.forEach(function (it) {
                var r = document.createElement("div"); r.className = "urow";
                r.innerHTML = '<div class="urt"><b></b><small></small></div><button class="ud">تنزيل</button><button class="uk" title="تجاهل هذه الأداة الآن">✕</button>';
                r.querySelector("b").textContent = it.name;
                var note = it.mode === "manual" ? "تثبيت يدوي، وقد يتطلب كلمة سر الجهاز" : it.mode === "key" ? "يتطلب إدخال مفتاح" : (it.size || "");
                if (!allAuto && it.mode === "auto") note = (it.size ? it.size + " · " : "") + "تلقائي دون كلمة سر";
                r.querySelector("small").textContent = note;
                r.querySelector(".ud").textContent = it.mode === "key" ? "إدخال" : "تنزيل";
                r.querySelector(".ud").onclick = function () { if (preview) return close(false); close(false); m.go && m.go(it.id || null); };
                r.querySelector(".uk").onclick = function () {
                    if (!preview) { try { (global.__sbMissSkip = global.__sbMissSkip || {})[it.id || it.name] = 1; } catch (e) {} }
                    r.remove(); cnt();
                    if (!rowsEl.children.length) { ms.remove(); if (!wrap.children.length) close(false); }
                };
                rowsEl.appendChild(r);
            });
            allBtn.onclick = function () { if (preview) return close(false); close(false); m.go && m.go(null); };
            cnt(); wrap.appendChild(ms);
        }
        function close(isLater) {
            if (isLater && !preview) {
                try { if (u) global.__sbUpdLater = u.data.version; if (m) global.__sbMissLater = m.key; } catch (e) {}
            }
            if (d.parentNode) d.parentNode.removeChild(d);
            popEl = null;
            var nx = popQueue.shift();
            nx && setTimeout(function () { nx.__st ? startupNotice.apply(null, nx.__st) : notice(nx); }, 400);
        }
        var dismiss = function () { if (!working) close(true); };
        later.onclick = dismiss; x.onclick = dismiss;
        d.addEventListener("mousedown", function (e) { if (e.target === d) dismiss(); });
        d.addEventListener("keydown", function (e) { if (e.key === "Escape") dismiss(); });
        document.body.appendChild(d); popEl = d;
        setTimeout(function () { try { d.querySelector(".p").focus(); } catch (e) {} }, 50);
    }
    // معاينة النافذة بالقسمين (Shift + «تحقق من تحديث» أو Shift + «🧰 الأدوات والنماذج»)
    window.__sbStartupPreview = function (names) {
        startupNotice({ data: { version: localVer, notes: "هكذا يظهر قسم التحديث عند صدور إصدار جديد." }, run: null },
            { items: (names && names.length ? names : ["ffmpeg", "نموذج Whisper"]).map(function (nm) { return typeof nm === "string" ? { name: nm, mode: "auto" } : nm; }), key: "", go: null }, true);
    };

    function cmpVer(a, b) {
        var pa = String(a).split(".").map(Number), pb = String(b).split(".").map(Number), n = Math.max(pa.length, pb.length);
        for (var i = 0; i < n; i++) {
            var x = pa[i] || 0, y = pb[i] || 0;
            if (x !== y) return x - y;
        }
        return 0;
    }

    function readState() {
        try {
            var j = JSON.parse(fs.readFileSync(stateFile, "utf8"));
            if (j && j.version) return String(j.version);
        } catch (e) {}
        return "0.0.0";
    }

    // commit: الـ SHA اللي انجابت منه الملفات — main.js بينزّل منه البرامج المساعدة (sbtg/sbkeys/…) حتى بصمتها تطابق نسخته
    function writeState(v, commit) {
        var o = { version: v };
        commit && (o.commit = commit);
        try { fs.writeFileSync(stateFile, JSON.stringify(o), "utf8"); } catch (e) {}
    }

    var lastErr = ""; // آخر سبب فشل لتحديد مجلد الإضافة، لعرضه بالرسالة لو فشل كل شي

    function getExtRoot(cb) {
        // الطريقة الأساسية: واجهة CEP الرسمية مباشرة (getSystemPath) — ما تعتمد على
        // محرّك الإكستند سكريبت (jsx) إطلاقاً، فما تتأثر بتخزينه المؤقت.
        try {
            if (csi.getSystemPath) {
                var p = csi.getSystemPath(SystemPath.EXTENSION);
                if (p && typeof p === "string") return cb(p.replace(/\\/g, "/"));
            }
        } catch (e0) { lastErr = "getSystemPath: " + (e0.message || e0); }
        // احتياطي: دالة jsx القديمة (sb_extRoot) لو الطريقة الأولى مش متوفرة لأي سبب.
        csi.evalScript("sb_extRoot()", function (res) {
            var bad = !res || typeof res !== "string" || res === "undefined" ||
                res.indexOf("ERR") === 0 || /error/i.test(res);
            if (bad) { lastErr = "sb_extRoot: " + String(res).slice(0, 80); cb(null); }
            else cb(res.replace(/\\/g, "/"));
        });
    }

    // raw.githubusercontent.com بيرجع cache-control: max-age=300 ويتجاهل أي
    // query string (زي ?t=...) بتحديد الكاش — يعني ممكن يرجع نسخة الملف القديمة
    // لعدة دقائق بعد كل push، وبشكل مستقل لكل ملف (ملف ممكن يتحدث قبل غيره).
    // هيك صار update-state.json يسجل نجاح التحديث بإصدار جديد بينما بعض الملفات
    // (زي main.js) انكتبت فعلياً بمحتوى قديم. الحل: نحل أحدث commit SHA على GitHub
    // ونجيب كل الملفات من رابط مثبّت على هاد الـ SHA (رابط جديد كل مرة تماماً،
    // ما انكاش قبل هيك، فمستحيل يرجع محتوى قديم) بدل رابط الفرع "main" المتغيّر.
    // GitHub بيسمح بـ ٦٠ طلب/ساعة بس من غير تسجيل دخول لواجهة الـ API (لكل جهاز/IP) —
    // لو المستخدم ضغط "تحقق من تحديث" كتير متتالي (بالتست مثلاً)، منقدر نستهلك الحد
    // هاد بسرعة، وبعدها resolveBase() بترجع للرابط العادي (البديل) يلي فيه بالضبط نفس
    // مشكلة الكاش يلي كنا عم نتجنبها (راجع الملاحظة فوق). لهيك منكاش الـ SHA المحلول
    // لمدة قصيرة (90 ثانية) حتى الضغطات المتكررة بفترة قصيرة ما تستهلك الحد من غير داعي.
    var resolvedCache = null, resolvedAt = 0;
    function resolveBase(cb) {
        var m = BASE.match(/^https:\/\/raw\.githubusercontent\.com\/([^\/]+)\/([^\/]+)\/[^\/]+\/$/);
        if (!m) return cb(BASE); // شكل رابط غير متوقع — نكمل بالطريقة العادية
        if (resolvedCache && Date.now() - resolvedAt < 90000) return cb(resolvedCache);
        var apiUrl = "https://api.github.com/repos/" + m[1] + "/" + m[2] + "/commits/main";
        fetch(apiUrl, { cache: "no-store", headers: { Accept: "application/vnd.github.v3+json" } })
            .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
            .then(function (j) {
                if (j && j.sha) {
                    resolvedCache = "https://raw.githubusercontent.com/" + m[1] + "/" + m[2] + "/" + j.sha + "/";
                    resolvedAt = Date.now();
                    cb(resolvedCache);
                } else cb(BASE);
            })
            // أي فشل (تقييد معدل الطلبات، مشكلة شبكة..) نرجع لرابط الفرع العادي
            // بدل ما نوقف التحديث بالكامل — احتياطي، مش يفترض يصير غالباً.
            .catch(function () { cb(BASE); });
    }

    // كل طلب إله مهلة دقيقة: طلب علّق (شبكة) كان يخلي التحديث «شغّال» للأبد لحد ما تنسكّر اللوحة
    function fetchT(url) {
        var ac = typeof AbortController !== "undefined" ? new AbortController() : null, t = ac && setTimeout(function () { ac.abort(); }, 60000);
        return fetch(url, ac ? { cache: "no-store", signal: ac.signal } : { cache: "no-store" }).then(function (r) { t && clearTimeout(t); return r; }, function (e) { t && clearTimeout(t); throw e; });
    }
    function fetchText(url, cb) {
        fetchT(url).then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.text();
        }).then(function (t) { cb(null, t); }).catch(function (e) { cb(e); });
    }

    function fetchBinary(url, cb) {
        fetchT(url).then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.arrayBuffer();
        }).then(function (buf) { cb(null, buf); }).catch(function (e) { cb(e); });
    }

    // كتابة آمنة: منكتب بملف مؤقت جنب الأصلي وبعدين منبدّل الاسم — ما بيضل ملف نصّه مكتوب لو انقطع شي
    function stageFile(rel, data, isBinary) {
        var full = extRoot + "/" + rel, dir = full.substring(0, full.lastIndexOf("/")), tmp = full + ".sbupd";
        try { fs.mkdirSync(dir, { recursive: true }); } catch (e2) {}
        var buf = isBinary ? Buffer.from(data) : Buffer.from(data, "utf8");
        fs.writeFileSync(tmp, buf);
        if (fs.statSync(tmp).size !== buf.length) throw new Error("لم يُكتب الملف كاملًا");
        return { rel: rel, full: full, tmp: tmp, old: full + ".sbold", had: fs.existsSync(full), done: false };
    }
    // كل الملفات سوا أو ولا واحد: منكتب الجديد كله جنب القديم، وبعدين منبدّل. أي فشل بالنص = منرجّع كل اللي انبدل
    function writeAllFiles(list) {
        var st = [], q, rm = function (f) { try { fs.unlinkSync(f); } catch (e) {} };
        try {
            for (q = 0; q < list.length; q++) { try { st.push(stageFile(list[q].rel, list[q].data, list[q].bin)); } catch (e1) { rm(extRoot + "/" + list[q].rel + ".sbupd"); throw new Error(list[q].rel + ": " + (e1.message || e1)); } }
            for (q = 0; q < st.length; q++) { try { if (st[q].had) fs.copyFileSync(st[q].full, st[q].old); } catch (e2) { throw new Error(st[q].rel + ": " + (e2.message || e2)); } }
            for (q = 0; q < st.length; q++) { try { fs.renameSync(st[q].tmp, st[q].full); st[q].done = true; } catch (e3) { throw new Error(st[q].rel + ": " + (e3.message || e3)); } }
        } catch (err) {
            var stuck = [];
            st.forEach(function (x) {
                if (x.done) { try { if (x.had) fs.copyFileSync(x.old, x.full); else fs.unlinkSync(x.full); } catch (e4) { stuck.push(x.rel); return; } }
                rm(x.tmp); rm(x.old);
            });
            if (stuck.length) err = new Error(err.message + " — وتعذّر إرجاع: " + stuck.join("، ") + ". أعد تثبيت الأداة.");
            throw err;
        }
        st.forEach(function (x) { rm(x.old); });
    }

    // بصمة SHA-256 إجبارية لكل ملف ("sha256" بـ version.json، بيكتبها stamp.py وقت النشر). ملف بلا بصمة = ما بينزل
    function hashOk(rel, data, sums) {
        if (!sums || !sums[rel]) return false;
        try {
            var h = require("crypto").createHash("sha256").update(typeof data === "string" ? Buffer.from(data, "utf8") : Buffer.from(data)).digest("hex");
            return h === String(sums[rel]).toLowerCase();
        } catch (e) { return false; }
    }

    // توقيع الإصدار: المفتاح الخاص عند صاحب الأداة بس (مش على GitHub)، وهون المفتاح العام. اللي بيسيطر على الحساب ما بيقدر يوقّع.
    // فاضي = التوقيع لسا مش مفعّل (البصمات بس). النص الموقّع: رقم الإصدار وبعده كل ملف وبصمته، بالترتيب
    var UPD_KEY = "-----BEGIN PUBLIC KEY-----\nMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEJer/Feqz3IlQ/POYw/uK1YtW9xok\n0m7WhOy0qyInZ5HpHDUXSpX1ifmv9eCp+x7WfRzj1LUBucBfkGfCIWvKCw==\n-----END PUBLIC KEY-----\n";/*UPD_KEY*/
    function sigText(v, sums) { return "SB1\n" + v + "\n" + Object.keys(sums).sort().map(function (k) { return k + " " + sums[k]; }).join("\n") + "\n"; }
    function sigOk(data, key) {
        if (!key) return true;
        try { return require("crypto").createVerify("SHA256").update(Buffer.from(sigText(data.version, data.sha256), "utf8")).verify(key, String(data.sig || ""), "base64"); }
        catch (e) { return false; }
    }
    window.__sbUpdSig = { text: sigText, ok: sigOk };

    // بننزّل كل الملفات أول (بالذاكرة) وبنتأكد منها، وبعدين بس بنكتبها — لو فشل تنزيل أي ملف أساسي
    // ما بيتغيّر ولا ملف على الجهاز، بدل ما تطلع نسخة نصها جديد ونصها قديم.
    function applyUpdate(remoteVer, fetchBase, done, sums) {
        var base = fetchBase || BASE;
        var got = [], i = 0, k = 0, j = 0;
        (function nextFile() {
            if (i >= FILES.length) return nextOptional();
            var rel = FILES[i++];
            fetchText(base + rel + "?t=" + Date.now(), function (err, text) {
                if (err) return done(new Error(rel + ": " + (err.message || err)));
                if (!text) return done(new Error(rel + ": ملف فارغ"));
                if (!hashOk(rel, text, sums)) return done(new Error(rel + ": البصمة غير مطابقة"));
                got.push({ rel: rel, data: text, bin: false, must: true });
                nextFile();
            });
        })();
        function nextOptional() {
            if (k >= OPTIONAL_FILES.length) return nextAsset();
            var rel = OPTIONAL_FILES[k++];
            fetchText(base + rel + "?t=" + Date.now(), function (err, text) {
                // اختياري: مش موجود بهالإصدار (404 أو بلا بصمة) عادي. بس إذا إله بصمة وما نزل صح منوقف، وإلا بتطلع نسخة ناقصة مسجّلة كأنها كاملة
                if (sums && sums[rel] && !(err && /HTTP 404/.test(err.message || "")) && (err || !text || !hashOk(rel, text, sums))) return done(new Error(rel + ": " + (err ? err.message || err : "البصمة غير مطابقة")));
                if (!err && text && hashOk(rel, text, sums)) got.push({ rel: rel, data: text, bin: false });
                nextOptional();
            });
        }
        function nextAsset() {
            if (j >= ASSETS.length) return writeAll();
            var rel = ASSETS[j++];
            fetchBinary(base + rel + "?t=" + Date.now(), function (err, buf) {
                // ملف الأصول ممكن ما يكون موجود بكل البناءات (مثلاً الشعار بس بنسخة كيمو)
                if (sums && sums[rel] && !(err && /HTTP 404/.test(err.message || "")) && (err || !buf || !hashOk(rel, buf, sums))) return done(new Error(rel + ": " + (err ? err.message || err : "البصمة غير مطابقة")));
                if (!err && buf && hashOk(rel, buf, sums)) got.push({ rel: rel, data: buf, bin: true });
                nextAsset();
            });
        }
        function writeAll() {
            try { writeAllFiles(got); } catch (e3) { return done(e3); }
            writeState(remoteVer, (/\/([0-9a-f]{40})\/$/.exec(base) || [])[1] || "");
            done(null);
        }
    }

    function check(showUpToDate) {
        if (busy) return;
        if (!extRoot) {
            say("جارِ التحقق…", "muted");
            busy = true;
            getExtRoot(function (root) {
                busy = false;
                if (!root) {
                    say("تعذّر تحديد مجلد الإضافة" + (lastErr ? " (" + lastErr + ")" : "") + ".", "w");
                    return;
                }
                extRoot = root;
                stateFile = extRoot + "/update-state.json";
                localVer = readState();
                check(showUpToDate);
            });
            return;
        }
        say("جارِ التحقق…", "muted");
        resolveBase(function (fetchBase) {
            fetchText(fetchBase + "version.json?t=" + Date.now(), function (err, text) {
                setTimeout(function () { window.__sbUpdDone = true; }, 300);   // main.js بيستنى هالإشارة قبل نافذة «أدوات ناقصة»
                if (err) { suUpd(null); say("تعذّر الاتصال بخادم التحديثات.", "w"); showUpToDate && toast("تعذّر الاتصال بخادم التحديثات.", "w"); return; }
                var data;
                try { data = JSON.parse(text); } catch (e) { suUpd(null); say("ملف إصدار غير صالح على الخادم.", "w"); showUpToDate && toast("ملف إصدار غير صالح على الخادم.", "w"); return; }
                if (!data || !data.version) { suUpd(null); say("ملف إصدار ناقص على الخادم.", "w"); showUpToDate && toast("ملف إصدار ناقص على الخادم.", "w"); return; }
                // ملفات جديدة مذكورة بـ version.json (مثلاً jsx/thumb_ps.jsx) — بنضيفها للقائمة حتى تنزل كمان
                if (data.files && data.files.length) data.files.forEach(function (f) {
                    f = String(f || "");
                    if (/^(js|jsx|css)\/[A-Za-z0-9_.\-]+$/.test(f) && FILES.indexOf(f) < 0) FILES.push(f);
                });
                var goBtn = el("upd-go"), dot = ensureDot();
                if (cmpVer(data.version, localVer) > 0) {
                    dot.hidden = false;
                    // شرح التحديث بالنافذة المنبثقة بس، مش بالواجهة الرئيسية
                    say("يوجد إصدار جديد: " + data.version, "ok");
                    // عملية التحديث نفسها (زر «حدّث» والنافذة بيستعملوها هي بالظبط)
                    // تحديث وحيد بكل مرة: الزر الأخضر ونافذة التحديث كانوا كل واحد يبلّش تحديث لحاله، فالتاني يطلّع
                    // «تعذّر التحديث: التحديث شغّال الآن» (كذا مرة مع «أعد المحاولة») والأول شغّال ورا. هلق أي كبسة وقت
                    // التحديث شغّال بتنضم إله وبتستنّى نتيجته (بلا رسالة خطأ)، والزر الأخضر بيبيّن إنه عم يحدّث.
                    var runUpdate = function (onDone) {
                        var U = upd;
                        // شغّال من أقل من ٣ دقايق؟ منستنّاه معه. أقدم من هيك = علّق، فمنبلّش من جديد (واللي كانوا مستنيين بيستنّوا الجديد)
                        if (U.running && Date.now() - U.at < 180000) { onDone && U.waiters.push(onDone); return; }
                        onDone && U.waiters.push(onDone);
                        U.running = true; U.at = Date.now(); U.token = {}; busy = true; busyAt = U.at;
                        goState("run");
                        say("جارِ تنزيل التحديث…", "muted");
                        // نفس الـ fetchBase (مثبّت على الـ commit SHA) المستخدم بقراءة
                        // version.json، حتى نضمن إن الملفات المنزّلة من نفس اللحظة
                        // بالضبط ومتوافقة مع الإصدار المعلن، مش نسخة أقدم أو أحدث.
                        var tok = U.token, after = function (err2) {
                            if (tok !== U.token) return; U.token = null;
                            U.running = false; busy = false;
                            var ws = U.waiters; U.waiters = [];
                            if (err2) {
                                goState("err"); say("فشل التحديث: " + (err2.message || err2), "w");
                                ws.forEach(function (f) { try { f(err2); } catch (e) {} }); return;
                            }
                            localVer = data.version; goState("ok");
                            say("تم التحديث لإصدار " + data.version + " — جارِ إعادة التحميل…", "ok");
                            ws.forEach(function (f) { try { f(null); } catch (e) {} });
                            setTimeout(function () { location.reload(); }, 700);
                        };
                        try {
                            if (!data.sha256) return after(new Error("الإصدار بلا بصمات، فلم يُثبَّت"));
                            if (!sigOk(data, UPD_KEY)) return after(new Error("توقيع الإصدار غير صحيح، فلم يُثبَّت. تواصل مع معتز."));
                            applyUpdate(data.version, fetchBase, after, data.sha256);
                        } catch (eA) { after(eA); }
                    };
                    if (goBtn) {
                        goBtn.hidden = false;
                        upd.running || goState("");
                        goBtn.onclick = function () { runUpdate(null); };
                    }
                    // علي: كل ما تنفتح الأداة وفي تحديث، بتطلع النافذة (مش مرة بالجلسة). وكبسة أيقونة التحديث بتفتحها كمان.
                    if (showUpToDate) toast("");
                    if (showUpToDate && SU.shown) popEl || popShow(data, runUpdate, false);
                    else suUpd({ data: data, run: runUpdate });
                } else {
                    suUpd(null);
                    dot.hidden = true;
                    if (goBtn) goBtn.hidden = true;
                    if (showUpToDate) { say("لديك آخر إصدار (" + localVer + ").", "ok"); toast("لديك آخر إصدار (" + localVer + ")", "ok"); }
                    else say("");
                }
            });
        });
    }

    // نربط زر "تحقق من تحديث" فوراً بغض النظر عن نجاح تحديد مجلد الإضافة، عشان الضغطة
    // دايماً تعطي رد فعل مرئي (رسالة) بدل ما تضل بدون أي استجابة لو فشل التحديد بصمت.
    var checkBtn = el("upd-check");
    if (checkBtn) checkBtn.onclick = function (e) {
        // Shift + نقرة = معاينة نافذة التحديث (دون تحديث)
        if (e && e.shiftKey) return window.__sbStartupPreview(window.__sbMissLast || null);
        checkBtn.classList.add("is-busy"); setTimeout(function () { checkBtn.classList.remove("is-busy"); }, 15000);
        check(true);
    };

    getExtRoot(function (root) {
        if (!root) { window.__sbUpdDone = true; suUpd(null); return; } // فحص صامت فشل عند فتح اللوحة — رح نعيد المحاولة لما يضغط الزر يدوياً
        extRoot = root;
        stateFile = extRoot + "/update-state.json";
        localVer = readState();
        check(false); // فحص صامت عند فتح اللوحة
        // وفحص دوري كل 10 دقايق طول ما اللوحة مفتوحة، عشان لو نزّلنا تحديث وهو شغّال
        // عندك، تظهره النقطة الحمراء بدون ما يحتاج يسكر/يفتح اللوحة من جديد.
        // تايمرات Node بتضل عايشة بعد إعادة تحميل البانل بالـ CEP — فبنخلي واحد بس وبنلغيه عند الإغلاق
        try { global.__sbUpdWatch && clearInterval(global.__sbUpdWatch); } catch (eG) {}
        try { global.__sbUpdWatch = setInterval(function () { check(false); }, 10 * 60 * 1000); } catch (eS) {}
        window.addEventListener("unload", function () { try { clearInterval(global.__sbUpdWatch); global.__sbUpdWatch = null; } catch (eU) {} });
    });
})();
