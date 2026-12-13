#!/bin/bash
# للمسؤول بس (على الماك): بيجهّز ملفات التثبيت للموظفين على سطح المكتب.
# بياخد نسخة الأداة المثبّتة عندك (أو مجلد بتختاره)، وبيطلع:
#   SubtitleBuilder-Mac.zip       ← للموظفين على ماك
#   SubtitleBuilder-Windows.zip   ← للموظفين على ويندوز
#   SB-Admin-Installer/           ← لوحة المسؤول لجهازك إنت بس (لا تبعتها لحدا)

cd "$(dirname "$0")" || exit 1
INST="$(pwd)"
REPO="$(cd .. && pwd)"
EXT_ROOT="$HOME/Library/Application Support/Adobe/CEP/extensions"
OUT="$HOME/Desktop/SubtitleBuilder-Installers"

dialog() {
  osascript - "$1" <<'APPLESCRIPT' 2>/dev/null
on run argv
  display dialog (item 1 of argv) buttons {"تمام"} default button 1 with title "Subtitle Builder"
end run
APPLESCRIPT
}
bundle_id() { sed -n 's/.*ExtensionBundleId="\([^"]*\)".*/\1/p' "$1/CSXS/manifest.xml" | head -1; }

# 1) مجلد الأداة: إما مسحوب على هالملف، أو المثبّت عندك ببريمير
SRC="$1"
if [ -z "$SRC" ]; then
  CANDS=()
  for d in "$EXT_ROOT"/*/; do
    d="${d%/}"
    [ -f "$d/CSXS/manifest.xml" ] && [ -f "$d/js/license.js" ] && [ -f "$d/js/updater.js" ] && CANDS+=("$d")
  done
  if [ ${#CANDS[@]} -eq 1 ]; then
    SRC="${CANDS[0]}"
  else
    SRC="$(osascript -e 'POSIX path of (choose folder with prompt "اختار مجلد أداة Subtitle Builder (نسخة كيمو)")' 2>/dev/null)"
    SRC="${SRC%/}"
  fi
fi
if [ ! -f "$SRC/CSXS/manifest.xml" ] || [ ! -f "$SRC/js/license.js" ]; then
  dialog "المجلد اللي اخترته مش مجلد الأداة (لازم يكون فيه CSXS/manifest.xml و js/license.js)."
  exit 1
fi
if [ "$(bundle_id "$SRC")" = "com.subtitlebuilder.admin" ]; then
  dialog "هاد مجلد لوحة المسؤول، مش الأداة نفسها."
  exit 1
fi
NAME="$(basename "$SRC")"
echo "الأداة: $SRC"

rm -rf "$OUT"
mkdir -p "$OUT" || exit 1
STAGE="$(mktemp -d)"

copy_ext() { # نسخة نظيفة: بدون ملف المطوّر .debug ولا ملفات مؤقتة
  rsync -a --exclude '.debug' --exclude '.DS_Store' --exclude '*.sbupd' --exclude '.git' "$1/" "$2/"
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
ditto -c -k --norsrc --keepParent "$M" "$OUT/SubtitleBuilder-Mac.zip"

# 3) ويندوز
W="$STAGE/SubtitleBuilder-Windows"
mkdir -p "$W"
staff_ext "$SRC" "$W/$NAME"
rm -rf "$W/$NAME/bin/sb_faces_mac"
cp "$INST/Install-Windows.bat" "$INST/install-windows.ps1" "$INST/README.txt" "$W/"
ditto -c -k --norsrc --keepParent "$W" "$OUT/SubtitleBuilder-Windows.zip"

# 4) لوحة المسؤول (لجهازك بس)
A="$OUT/SB-Admin-Installer"
mkdir -p "$A"
copy_ext "$REPO/device-lock/SBAdmin" "$A/SBAdmin"
cp "$INST/Install-Mac.command" "$INST/Install-Windows.bat" "$INST/install-windows.ps1" "$A/"
chmod +x "$A/Install-Mac.command"

rm -rf "$STAGE"
open "$OUT"
dialog "جاهزين ✓ على سطح المكتب بمجلد SubtitleBuilder-Installers:

• SubtitleBuilder-Mac.zip للموظفين على ماك
• SubtitleBuilder-Windows.zip للموظفين على ويندوز
• SB-Admin-Installer لجهازك إنت بس — افتحه واضغط Install-Mac.command"
