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

LOG="$HOME/Library/Logs/SubtitleBuilder-install.log"
mkdir -p "$(dirname "$LOG")" 2>/dev/null
echo "== $(date) — $HERE" >> "$LOG"
WORK="$(mktemp -d /tmp/sbinst.XXXXXX)" || { dialog "ما قدرت أبلّش التثبيت."; exit 1; }
cleanup() { [ -n "$WORK" ] && [ -d "$WORK" ] && rm -rf "$WORK"; }
trap cleanup EXIT
PAIRS="$WORK/pairs.txt"   # النسخ اللي بمجلد النظام: مصدر<TAB>وجهة
: > "$PAIRS"

user_copy() { # نسخ لمجلد المستخدم (بدون كلمة سر)
  mkdir -p "$2" && ditto "$1" "$2" || return 1      # ditto بينسخ فوق الموجود وما بيمسح شي
  rm -f "$2/.debug"                                  # ما في أدوات مطوّر على أجهزة الموظفين
  xattr -dr com.apple.quarantine "$2" 2>/dev/null
  chmod +x "$2"/bin/* 2>/dev/null
  return 0
}

MENUS=""
ALL_DESTS=()
n=0
for SRC in "${SRCS[@]}"; do
  n=$((n + 1))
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
  STAGED=""
  for DEST in "${DESTS[@]}"; do
    echo "$SRC -> $DEST" >> "$LOG"
    ALL_DESTS+=("$SRC|$DEST")
    case "$DEST" in
      "$SYS_ROOT"/*)
        # نسخة مؤقتة بـ /tmp: حساب المدير ما بيقدر يقرأ من Downloads أو Desktop على الماكات الجديدة
        if [ -z "$STAGED" ]; then
          STAGED="$WORK/src$n"
          ditto "$SRC" "$STAGED" 2>>"$LOG" || { dialog "صار خطأ وأنا عم جهّز الملفات. جرّب مرة ثانية."; exit 1; }
        fi
        printf '%s\t%s\n' "$STAGED" "$DEST" >> "$PAIRS"
        ;;
      *)
        user_copy "$SRC" "$DEST" 2>>"$LOG" || { dialog "صار خطأ وأنا عم انسخ الأداة. جرّب مرة ثانية أو تواصل مع المسؤول."; exit 1; }
        ;;
    esac
  done
  m="$(menu_name "$SRC")"; [ -n "$m" ] && MENUS="$MENUS$m، "
done

# النسخ اللي بمجلد النظام: كلها بطلب كلمة سر واحد
if [ -s "$PAIRS" ]; then
  cat > "$WORK/priv.sh" <<'PRIV'
#!/bin/bash
while IFS=$'\t' read -r s d; do
  [ -n "$s" ] || continue
  /bin/mkdir -p "$d" && /usr/bin/ditto "$s" "$d" || { echo "copy failed: $d" >&2; exit 1; }
  /bin/rm -f "$d/.debug"
  /usr/bin/xattr -dr com.apple.quarantine "$d" 2>/dev/null
  /bin/chmod +x "$d"/bin/* 2>/dev/null
  /bin/chmod -R a+rX "$d"
done < "$1"
exit 0
PRIV
  chmod 755 "$WORK/priv.sh"
  OUT="$(osascript - "$WORK/priv.sh" "$PAIRS" 2>&1 <<'APPLESCRIPT'
on run argv
  do shell script "/bin/bash " & quoted form of (item 1 of argv) & " " & quoted form of (item 2 of argv) with prompt "Subtitle Builder بدها كلمة سر الجهاز لتحديث النسخة المثبّتة لكل المستخدمين." with administrator privileges
end run
APPLESCRIPT
)"
  RC=$?
  echo "osascript rc=$RC: $OUT" >> "$LOG"
  if [ $RC -ne 0 ]; then
    case "$OUT" in
      *-128*) dialog "انلغى التثبيت. شغّل المثبّت مرة ثانية واكتب كلمة سر الجهاز لما تنطلب."; exit 1 ;;
    esac
    # احتياطي: كلمة السر بنافذة Terminal نفسها
    dialog "رح يطلب منك كلمة سر الجهاز بنافذة Terminal (النافذة السودا). اكتبها واضغط Enter. الحروف ما بتبين وانت عم تكتب، وهاد طبيعي."
    echo
    echo "Subtitle Builder: اكتب كلمة سر الجهاز واضغط Enter"
    sudo -p "Password: " /bin/bash "$WORK/priv.sh" "$PAIRS" 2>>"$LOG"
    echo "sudo rc=$?" >> "$LOG"
  fi
fi

# تأكيد إنه كل النسخ انكتبت فعلاً
# (كل ملف بالنسخة، مش بس ملف واحد: نسخ وقف بالنص أو كلمة سر غلط بيبانوا هون)
same_copy() {
  local f
  while IFS= read -r -d '' f; do
    cmp -s "$1/$f" "$2/$f" || { echo "different or missing: $2/$f" >> "$LOG"; return 1; }
  done < <(cd "$1" && find . -type f ! -name .debug ! -name .DS_Store -print0)
  return 0
}
for pair in "${ALL_DESTS[@]}"; do
  S="${pair%%|*}"; D="${pair#*|}"
  if ! same_copy "$S" "$D"; then
    echo "verify failed: $D" >> "$LOG"
    case "$D" in
      "$SYS_ROOT"/*) dialog "في نسخة من الأداة مثبّتة لكل المستخدمين، وما قدرت أحدّثها (بدها كلمة سر مدير الجهاز). جرّب مرة ثانية، أو اطلب من المسؤول.

التفاصيل محفوظة بـ ~/Library/Logs/SubtitleBuilder-install.log" ;;
      *) dialog "التثبيت ما كمل صح. جرّب مرة ثانية أو تواصل مع المسؤول." ;;
    esac
    exit 1
  fi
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
