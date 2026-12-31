#!/bin/bash
# تجربة فرع من الريبو على الماك فوق الأداة المثبّتة (للتجربة بس، مش للموظفين).
#   bash try-branch-mac.sh <فرع أو commit>      مثال: claude/model-downloads   أو للرجوع: main
# بينزّل ملفات الكود المذكورة بـ version.json من هالفرع، وبيحطها بكل نسخة مثبّتة من الأداة
# (أي مجلد إضافة فيه js/updater.js و js/main.js) بمجلد المستخدم ومجلد النظام.
# ما بيلمس index.html ولا manifest.xml ولا js/license.js ولا css/kimo.css ولا update-state.json،
# وبياخد نسخة احتياطية من js و jsx و css على سطح المكتب قبل ما يبدّل.
set -u
REF="${1:-}"
[ -n "${REF}" ] || { echo "اكتب اسم الفرع، مثلاً: bash try-branch-mac.sh claude/model-downloads"; exit 1; }
RAW="https://raw.githubusercontent.com/Motazwael/subtitlebuilder-updates/${REF}"
USER_ROOT="${HOME}/Library/Application Support/Adobe/CEP/extensions"
SYS_ROOT="/Library/Application Support/Adobe/CEP/extensions"

if pgrep -f "Adobe Premiere Pro" >/dev/null 2>&1; then echo "⚠️  سكّر بريمير أول (واحفظ شغلك) وبعدين أعد تشغيل الأمر."; exit 1; fi

WORK="$(mktemp -d /tmp/sbtry.XXXXXX)" || exit 1
trap 'rm -rf "${WORK}"' EXIT

echo "⬇️  بنزّل قائمة الملفات من ${REF}…"
curl -fsSL "${RAW}/version.json" -o "${WORK}/version.json" || { echo "❌ ما قدرت أنزّل version.json من ${REF}"; exit 1; }
FILES=$(sed -n '/"files"[[:space:]]*:/,/\]/p' "${WORK}/version.json" | grep -oE '"(js|jsx|css)/[A-Za-z0-9_.-]+"' | tr -d '"')
[ -n "${FILES}" ] || { echo "❌ قائمة الملفات فاضية"; exit 1; }
for f in ${FILES}; do
  mkdir -p "${WORK}/new/$(dirname "${f}")"
  curl -fsSL "${RAW}/${f}" -o "${WORK}/new/${f}" || { echo "❌ ما نزل ${f} — ما غيّرت شي"; exit 1; }
  [ -s "${WORK}/new/${f}" ] || { echo "❌ ${f} فاضي — ما غيّرت شي"; exit 1; }
  want=$(grep -oE "\"${f}\"[[:space:]]*:[[:space:]]*\"[0-9a-f]{64}\"" "${WORK}/version.json" | grep -oE '[0-9a-f]{64}' | head -1)
  have=$(shasum -a 256 "${WORK}/new/${f}" | cut -d' ' -f1)
  [ -n "${want}" ] && [ "${want}" = "${have}" ] || { echo "❌ بصمة ${f} مش مطابقة لـ version.json — ما غيّرت شي (شغّل stamp.py على الفرع أول)"; exit 1; }
done
echo "✓ نزلوا $(echo "${FILES}" | wc -w | tr -d ' ') ملف."

DESTS=()
for root in "${USER_ROOT}" "${SYS_ROOT}"; do
  for d in "${root}"/*/; do
    d="${d%/}"
    [ -f "${d}/js/updater.js" ] && [ -f "${d}/js/main.js" ] && DESTS+=("${d}")
  done
done
[ ${#DESTS[@]} -gt 0 ] || { echo "❌ ما لقيت الأداة مثبّتة بمجلد إضافات بريمير."; exit 1; }

BK="${HOME}/Desktop/SubtitleBuilder-backup-$(date +%Y%m%d-%H%M%S)"
n=0
for d in "${DESTS[@]}"; do
  n=$((n + 1))
  mkdir -p "${BK}/${n}" && echo "${d}" > "${BK}/${n}/from.txt"
  for sub in js jsx css; do [ -d "${d}/${sub}" ] && cp -R "${d}/${sub}" "${BK}/${n}/" 2>/dev/null; done
  SUDO=""
  [ -w "${d}/js/main.js" ] || SUDO="sudo"
  [ -n "${SUDO}" ] && echo "🔐 النسخة اللي بمجلد النظام بدها كلمة سر الجهاز:"
  ok=1
  for f in ${FILES}; do
    ${SUDO} mkdir -p "${d}/$(dirname "${f}")" && ${SUDO} cp "${WORK}/new/${f}" "${d}/${f}" || { ok=0; break; }
  done
  [ ${ok} = 1 ] && echo "✓ انحدّثت: ${d}" || echo "❌ ما انحدّثت كاملة: ${d} (النسخة الاحتياطية بـ ${BK}/${n})"
done
echo
echo "خلص. افتح بريمير وافتح الأداة. النسخة الاحتياطية القديمة على سطح المكتب: $(basename "${BK}")"
echo "للرجوع لنسخة الموظفين: نفس الأمر بس بدل اسم الفرع اكتب main"
