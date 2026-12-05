// نسخة "الخام" الخاصة — كيمو
// يخلي الخام والاقتباس بس ظاهرين (يخبي تبويبات الفيديوغراف/القصة القصيرة).
// ملاحظة: نظام قفل الجهاز/رمز التفعيل انشال بالكامل بناءً على طلب المطوّر —
// صار بيسبب مشاكل متكررة (طلب كود جديد كل شوي)، فهاد الملف هلق بس بيفرض وضع الخام.
(function () {
    "use strict";

    // يخبي باقي التبويبات؛ إذا كان على تبويب مخفي بيرجع للخام
    try {
        /^(raw|quote)$/.test(localStorage.getItem("sb.mode") || "") || localStorage.setItem("sb.mode", "raw");
        var st = document.createElement("style");
        st.textContent = '#modes button[data-mode="vg"], #modes button[data-mode="reel"] { display:none !important; }';
        document.head.appendChild(st)
    } catch (e) {}
})();
