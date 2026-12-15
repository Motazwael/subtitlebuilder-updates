# قفل الأجهزة ولوحة المسؤول — خطوات التجهيز

بتعملها مرة وحدة، وبتاخد حوالي ربع ساعة. كلها على حسابك بجوجل، ومجانية.

## ١. مفتاح التوقيع (على الماك)
1. نزّل هالفرع من GitHub (Code ← Download ZIP) وفكّه.
2. اضغط مرتين على `device-lock/make-key.command`.
   - إذا قال الماك إنه ما قدر يتحقق من الملف: System Settings ← Privacy & Security ← Open Anyway.
3. بيطلع مجلد `SubtitleBuilder-Keys` على سطح المكتب فيه ملفين:
   - `PRIVATE-signing-key.txt`: سرّي، بيروح لجوجل بس (الخطوة ٢).
   - `PUBLIC-key.txt`: مش سرّي، بتبعته لـ Claude.

## ٢. السيرفر (Google Sheet + Apps Script)
1. اعمل Google Sheet جديد باسم «Subtitle Builder Devices».
2. من القائمة: Extensions ← Apps Script.
3. امسح الموجود بملف `Code.gs` والصق محتوى `device-lock/server/Code.gs`.
4. اضغط + جنب Files ← HTML، وسمّيه `admin` بالضبط، والصق فيه محتوى `device-lock/server/admin.html`.
5. احفظ (Ctrl/Cmd + S).
6. من الشريط الجانبي: Project Settings (رمز الترس) ← Script properties ← Add script property:
   - `ADMIN_PASSWORD` = كلمة سر قوية إلك (هاي بتدخل فيها على لوحة المسؤول).
   - `SIGNING_KEY` = افتح `PRIVATE-signing-key.txt` وانسخ السطر كله والصقه.
   - اختياري: `OFFLINE_DAYS` = كم يوم الجهاز المفعّل بيضل شغال بدون نت (افتراضي 7).
7. ارجع للمحرّر، اختار الدالة `setup` من القائمة فوق واضغط Run.
   - أول مرة بيطلب صلاحيات: Review permissions ← اختار حسابك ← Advanced ← Go to … (unsafe) ← Allow.
     هاي طبيعية لأنه السكربت إلك ومش منشور بمتجر جوجل.
   - بالـ Execution log لازم تشوف ✓ جنب الاثنين.
8. Deploy ← New deployment ← رمز الترس ← Web app:
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Deploy، وانسخ الرابط اللي بينتهي بـ `/exec`.

## ٣. ابعت لـ Claude
- رابط `/exec`
- محتوى `PUBLIC-key.txt`

وببني نسخة `js/license.js` فيها القفل شغّال.

## ٤. لوحة المسؤول على جهازك
1. اضغط مرتين على `installer/make-packages.command` (بريمير مسكّر).
2. بمجلد `SubtitleBuilder-Installers` على سطح المكتب، افتح `SB-Admin-Installer` واضغط `Install-Mac.command`.
3. افتح بريمير: Window ← Extensions ← **SB Admin**. أول مرة بتحط رابط `/exec` وكلمة السر، وبتنحفظ على جهازك بس.

صفحة الويب الاحتياطية: نفس رابط `/exec` بالمتصفح، بتطلب كلمة السر بس.

## ٥. التشغيل للموظفين
- الموظفين الحاليين: بعد ما ندمج الفرع ونرفع رقم الإصدار، كل واحد بيضغط «تحديث» بالأداة، وبتطلب منه يكتب اسمه ويبعت طلب.
- الموظفين الجداد: ابعتلهم `SubtitleBuilder-Mac.zip` أو `SubtitleBuilder-Windows.zip` من مجلد `SubtitleBuilder-Installers`.
- الطلبات بتظهر بلوحة SB Admin، وبتوافق بكبسة (أو «موافقة على الكل»).

## الوضع التلقائي (الافتراضي من هلقيت)
- أي جهاز بيفتح الإضافة بيشتغل فوراً، بدون ما يكتب اسمه أو يستنى موافقة.
- الجهاز الجديد بيطلع بلوحة SB Admin فوق تحت «أجهزة جديدة فتحت الإضافة»، مع اسم الجهاز ونظامه ونسخته وأول مرة فتح. هاد بيشمل لو حدا عطى الإضافة لحدا تاني.
- بتكبس «تمام، معروف» فبينزل لقائمة الأجهزة العادية، أو «إيقاف» فبيوقف خلال ربع ساعة.
- لترجع نظام الطلب والموافقة القديم: خاصية `AUTO_APPROVE` = `no`.

### تركيب التعديل (مرة وحدة)
1. افتح Apps Script تبع شيت «Subtitle Builder Devices».
2. امسح محتوى `Code.gs` والصق الجديد، وامسح محتوى `admin` والصق `server/admin.html`. احفظ.
3. Deploy ← Manage deployments ← ✏️ ← Version: New version ← Deploy (الرابط ما بيتغيّر).

## ملاحظات
- لو عدّلت كود Apps Script بعدين: Deploy ← Manage deployments ← ✏️ ← Version: New version ← Deploy. هيك الرابط ما بيتغيّر.
- إيقاف جهاز بيوصل خلال ربع ساعة إذا الجهاز على النت. إذا كان بدون نت، بيضل شغّال لحد ما تخلص أيام `OFFLINE_DAYS`.
- كل شي بينحفظ بالشيت: تبويب Devices (الأجهزة وحالتها) وتبويب Daily (شغل كل يوم). بتقدر تعدّل الحالة من الشيت كمان: approved / pending / revoked.
- لا تحط `PRIVATE-signing-key.txt` ولا كلمة السر بالريبو أو تبعتهم لحدا.
