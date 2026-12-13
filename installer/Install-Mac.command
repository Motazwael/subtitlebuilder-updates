#!/bin/bash
# Subtitle Builder — مثبّت الماك
# بينسخ كل إضافة موجودة جنب هالملف (أي مجلد فيه CSXS/manifest.xml) لمجلد إضافات بريمير
# الخاص بالمستخدم، وبيفعّل PlayerDebugMode عشان بريمير يقبل الإضافة. ما بيحتاج كلمة سر.

cd "$(dirname "$0")" || exit 1
HERE="$(pwd)"
DEST_ROOT="$HOME/Library/Application Support/Adobe/CEP/extensions"
SYS_ROOT="/Library/Application Support/Adobe/CEP/extensions"   # تثبيت لكل المستخدمين (بيحتاج كلمة سر الجهاز)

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

# نسخ لمجلد واحد. مجلد النظام بيحتاج كلمة سر مدير الجهاز (الماك بيطلبها بنافذته)
copy_to() { # $1 = المصدر، $2 = الوجهة
  case "$2" in
    "$SYS_ROOT"/*)
      osascript - "$1" "$2" <<'APPLESCRIPT' >/dev/null 2>&1
on run argv
  set s to quoted form of (item 1 of argv)
  set d to quoted form of (item 2 of argv)
  do shell script "/bin/mkdir -p " & d & " && /usr/bin/ditto " & s & " " & d & " || exit 1; /bin/rm -f " & d & "/.debug; /usr/bin/xattr -dr com.apple.quarantine " & d & "; /bin/chmod +x " & d & "/bin/* 2>/dev/null; exit 0" with prompt "Subtitle Builder بدها كلمة سر الجهاز لتحديث النسخة المثبّتة لكل المستخدمين." with administrator privileges
end run
APPLESCRIPT
      ;;
    *)
      mkdir -p "$2" && ditto "$1" "$2" || return 1   # ditto بينسخ فوق الموجود وما بيمسح شي
      rm -f "$2/.debug"                              # ما في أدوات مطوّر على أجهزة الموظفين
      xattr -dr com.apple.quarantine "$2" 2>/dev/null
      chmod +x "$2"/bin/* 2>/dev/null
      ;;
  esac
  # تأكيد إنه الملفات انكتبت فعلاً
  [ ! -f "$1/js/license.js" ] || cmp -s "$1/js/license.js" "$2/js/license.js"
}

MENUS=""
for SRC in "${SRCS[@]}"; do
  BID="$(bundle_id "$SRC")"
  # لو الأداة مثبّتة من قبل (عند المستخدم أو لكل الجهاز) منحدّث كل نسخة بنفس الهوية بمكانها،
  # عشان ما يضل في نسخة قديمة بريمير ممكن يفتحها
  DESTS=()
  if [ -n "$BID" ]; then
    for e in "$DEST_ROOT"/*/ "$SYS_ROOT"/*/; do
      e="${e%/}"
      [ -f "$e/CSXS/manifest.xml" ] && [ "$(bundle_id "$e")" = "$BID" ] && DESTS+=("$e")
    done
  fi
  [ ${#DESTS[@]} -eq 0 ] && DESTS=("$DEST_ROOT/$(basename "$SRC")")
  for DEST in "${DESTS[@]}"; do
    if ! copy_to "$SRC" "$DEST"; then
      case "$DEST" in
        "$SYS_ROOT"/*) dialog "في نسخة قديمة من الأداة مثبّتة لكل المستخدمين، وما قدرت أحدّثها (بدها كلمة سر مدير الجهاز). جرّب مرة ثانية، أو اطلب من المسؤول." ;;
        *) dialog "صار خطأ وأنا عم انسخ الأداة. جرّب مرة ثانية أو تواصل مع المسؤول." ;;
      esac
      exit 1
    fi
  done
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
