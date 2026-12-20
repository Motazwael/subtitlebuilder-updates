#!/bin/bash
# للمسؤول بس (على الماك): بيجهّز ملفات التثبيت للموظفين على سطح المكتب.
# بياخد نسخة الأداة المثبّتة عندك (أو مجلد بتختاره)، وبيطلع:
#   SubtitleBuilder-Mac.zip       ← للموظفين على ماك
#   SubtitleBuilder-Windows.zip   ← للموظفين على ويندوز
#   SB-Admin-Installer/           ← لوحة المسؤول لجهازك إنت بس (لا تبعتها لحدا)

cd "$(dirname "$0")" || exit 1
INST="$(pwd)"
REPO="$(cd .. && pwd)"
EXT_ROOTS=("$HOME/Library/Application Support/Adobe/CEP/extensions" "/Library/Application Support/Adobe/CEP/extensions")
OUT="$HOME/Desktop/SubtitleBuilder-Installers"

dialog() {
  osascript - "$1" <<'APPLESCRIPT' 2>/dev/null
on run argv
  display dialog (item 1 of argv) buttons {"تمام"} default button 1 with title "Subtitle Builder"
end run
APPLESCRIPT
}
bundle_id() { sed -n 's/.*ExtensionBundleId="\([^"]*\)".*/\1/p' "$1/CSXS/manifest.xml" | head -1; }

main_html() { # ملف الواجهة حسب MainPath بالـ manifest (عادةً index.html)
  local m; m="$(sed -n 's/.*<MainPath>\.\{0,1\}\/\{0,1\}\([^<]*\)<\/MainPath>.*/\1/p' "$1/CSXS/manifest.xml" | head -1)"
  echo "$1/${m:-index.html}"
}
is_tool() { [ -f "$1/CSXS/manifest.xml" ] && [ -f "$1/js/updater.js" ] && [ "$(bundle_id "$1")" != "com.subtitlebuilder.admin" ]; }
is_kimo() { grep -q 'kimo.css' "$(main_html "$1")" 2>/dev/null; }

# 1) مجلد الأداة: إما مسحوب على هالملف، أو نسخة كيمو المثبّتة عندك (عند المستخدم أو لكل الجهاز)
SRC="${1%/}"
if [ -z "$SRC" ]; then
  ALL=(); KIMO=()
  for root in "${EXT_ROOTS[@]}"; do
    for d in "$root"/*/; do
      d="${d%/}"
      is_tool "$d" || continue
      ALL+=("$d")
      is_kimo "$d" && KIMO+=("$d")
    done
  done
  if [ ${#KIMO[@]} -eq 1 ]; then SRC="${KIMO[0]}"
  elif [ ${#KIMO[@]} -eq 0 ] && [ ${#ALL[@]} -eq 1 ]; then SRC="${ALL[0]}"
  else
    SRC="$(osascript -e 'POSIX path of (choose folder with prompt "اختار مجلد أداة Subtitle Builder (نسخة كيمو)" default location POSIX file "/Library/Application Support/Adobe/CEP/extensions")' 2>/dev/null)"
    SRC="${SRC%/}"
  fi
fi
[ -z "$SRC" ] && exit 0
if ! is_tool "$SRC"; then
  dialog "المجلد اللي اخترته مش مجلد الأداة (لازم يكون فيه CSXS/manifest.xml و js/updater.js)."
  exit 1
fi
# القفل بيشتغل بس إذا واجهة الأداة بتحمّل js/license.js
if ! grep -q 'license.js' "$(main_html "$SRC")" 2>/dev/null; then
  dialog "نسخة الأداة هاي ما بتحمّل ملف القفل (js/license.js)، فالقفل ما رح يشتغل فيها. اختار نسخة كيمو."
  exit 1
fi
NAME="$(basename "$SRC")"
echo "الأداة: $SRC"
is_kimo "$SRC" || echo "تنبيه: هاي مش نسخة كيمو."

rm -rf "$OUT"
mkdir -p "$OUT" || exit 1
STAGE="$(mktemp -d)"

fail() { dialog "ما زبط تجهيز الملفات: $1"; rm -rf "$STAGE"; exit 1; }
copy_ext() { # نسخة نظيفة: بدون ملف المطوّر .debug ولا ملفات مؤقتة — ولا برامج تيليغرام/الكيبورد (الأداة بتنزّلهم لحالها، ~65 ميغا)
  rsync -a --exclude '.debug' --exclude '.DS_Store' --exclude '*.sbupd' --exclude '.git' \
    --exclude 'bin/sbtg-*' --exclude 'bin/sbkeys-*' "$1/" "$2/" || fail "نسخ $1"
}
staff_ext() { # نسخة الموظفين: أداتك + ملف القفل الجديد من هالفرع
  copy_ext "$1" "$2"
  [ -f "$REPO/js/license.js" ] && cp "$REPO/js/license.js" "$2/js/license.js"
}

# 2) ماك
M="$STAGE/SubtitleBuilder-Mac"
mkdir -p "$M"
staff_ext "$SRC" "$M/$NAME"
cp "$INST/Install-Mac.command" "$M/" && chmod +x "$M/Install-Mac.command"
cp "$INST/README.txt" "$M/"
ditto -c -k --norsrc --keepParent "$M" "$OUT/SubtitleBuilder-Mac.zip" || fail "ضغط نسخة الماك"

# 3) ويندوز
W="$STAGE/SubtitleBuilder-Windows"
mkdir -p "$W"
staff_ext "$SRC" "$W/$NAME"
rm -rf "$W/$NAME/bin/sb_faces_mac"
cp "$INST/Install-Windows.bat" "$INST/install-windows.ps1" "$INST/README.txt" "$W/"
ditto -c -k --norsrc --keepParent "$W" "$OUT/SubtitleBuilder-Windows.zip" || fail "ضغط نسخة الويندوز"

# 4) لوحة المسؤول (لجهازك بس)
A="$OUT/SB-Admin-Installer"
mkdir -p "$A"
# لوحة المسؤول مش بالريبو العام — نسختها الخاصة على جهازك
ADM="$HOME/Desktop/SubtitleBuilder-Keys/device-lock/SBAdmin"
[ -d "$ADM" ] || ADM="$REPO/device-lock/SBAdmin"
ADMIN_NOTE="• SB-Admin-Installer لجهازك إنت بس — افتحه واضغط Install-Mac.command"
if [ -d "$ADM" ]; then
  copy_ext "$ADM" "$A/SBAdmin"
  cp "$INST/Install-Mac.command" "$INST/Install-Windows.bat" "$INST/install-windows.ps1" "$A/"
  chmod +x "$A/Install-Mac.command"
else
  # قبل: كان يطلع مجلد المسؤول فاضي ويقول «جاهزين ✓»
  rmdir "$A" 2>/dev/null
  ADMIN_NOTE="⚠️ لوحة المسؤول ما انعملت: ما لقيت مجلد SBAdmin على سطح المكتب (SubtitleBuilder-Keys/device-lock/SBAdmin)"
fi

rm -rf "$STAGE"
open "$OUT"
dialog "جاهزين ✓ على سطح المكتب بمجلد SubtitleBuilder-Installers:

• SubtitleBuilder-Mac.zip للموظفين على ماك
• SubtitleBuilder-Windows.zip للموظفين على ويندوز
$ADMIN_NOTE"
