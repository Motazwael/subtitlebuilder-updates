#!/bin/bash
# Subtitle Builder — مثبّت الماك
# بينسخ كل إضافة موجودة جنب هالملف (أي مجلد فيه CSXS/manifest.xml) لمجلد إضافات بريمير
# الخاص بالمستخدم، وبيفعّل PlayerDebugMode عشان بريمير يقبل الإضافة. ما بيحتاج كلمة سر.

cd "$(dirname "$0")" || exit 1
HERE="$(pwd)"
DEST_ROOT="$HOME/Library/Application Support/Adobe/CEP/extensions"

dialog() { # $1 = النص، $2 = أزرار مفصولة بفاصلة (اختياري)
  osascript - "$1" "${2:-تمام}" <<'APPLESCRIPT' 2>/dev/null
on run argv
  set AppleScript's text item delimiters to ","
  set btns to text items of (item 2 of argv)
  set r to display dialog (item 1 of argv) buttons btns default button (count of btns) with title "Subtitle Builder"
  return button returned of r
end run
APPLESCRIPT
}

bundle_id() { sed -n 's/.*ExtensionBundleId="\([^"]*\)".*/\1/p' "$1/CSXS/manifest.xml" | head -1; }
menu_name() { sed -n 's/.*<Menu>\(.*\)<\/Menu>.*/\1/p' "$1/CSXS/manifest.xml" | head -1; }

# 1) نلاقي الإضافات اللي جنب المثبّت
SRCS=()
for d in "$HERE"/*/; do
  d="${d%/}"
  [ -f "$d/CSXS/manifest.xml" ] && SRCS+=("$d")
done
if [ ${#SRCS[@]} -eq 0 ]; then
  dialog "ما لقيت ملفات الأداة جنب المثبّت. تأكد إنك فكّيت ملف الـ ZIP كامل وإن مجلد الأداة بنفس المكان."
  exit 1
fi

# 2) بريمير لازم يكون مسكّر
while pgrep -f "Adobe Premiere Pro" >/dev/null 2>&1; do
  r="$(dialog "بريمير مفتوح. سكّره (واحفظ شغلك أول)، وبعدين اضغط «متابعة»." "إلغاء,متابعة")"
  [ "$r" = "متابعة" ] || exit 0
done

mkdir -p "$DEST_ROOT" || { dialog "ما قدرت أعمل مجلد الإضافات."; exit 1; }

MENUS=""
for SRC in "${SRCS[@]}"; do
  BID="$(bundle_id "$SRC")"
  NAME="$(basename "$SRC")"
  DEST="$DEST_ROOT/$NAME"
  # لو الأداة مثبّتة من قبل باسم مجلد ثاني، منحدّث نفس المجلد بدل ما نعمل نسخة ثانية
  if [ -n "$BID" ]; then
    for e in "$DEST_ROOT"/*/; do
      e="${e%/}"
      [ -f "$e/CSXS/manifest.xml" ] && [ "$(bundle_id "$e")" = "$BID" ] && { DEST="$e"; break; }
    done
  fi
  mkdir -p "$DEST"
  # ditto بينسخ فوق الموجود وبيحافظ على أي ملفات إضافية بالمجلد (ما بيمسح شي)
  if ! ditto "$SRC" "$DEST"; then
    dialog "صار خطأ وأنا عم انسخ الأداة. جرّب مرة ثانية أو تواصل مع المسؤول."
    exit 1
  fi
  rm -f "$DEST/.debug"                                  # ما في أدوات مطوّر على أجهزة الموظفين
  xattr -dr com.apple.quarantine "$DEST" 2>/dev/null    # عشان الماك ما يمنع ملفات الأداة
  chmod +x "$DEST"/bin/* 2>/dev/null
  m="$(menu_name "$SRC")"; [ -n "$m" ] && MENUS="$MENUS$m، "
done

# 3) السماح لبريمير بتشغيل الإضافات غير الموقّعة (كل الإصدارات من 2019 لليوم)
for v in 8 9 10 11 12 13 14; do
  defaults write "com.adobe.CSXS.$v" PlayerDebugMode 1 2>/dev/null
done

MENUS="${MENUS%، }"
dialog "تم التثبيت ✓

افتح بريمير، ومن القائمة فوق: Window ← Extensions ← ${MENUS:-Subtitle Builder}

أول مرة بتفتح الأداة رح تطلب منك تكتب اسمك وتبعت طلب تفعيل."
exit 0
