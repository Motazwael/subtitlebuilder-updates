#!/bin/bash
# للمسؤول بس (على الماك): بيعمل مفتاح التوقيع مرة وحدة.
#   PRIVATE-signing-key.txt → بتلصقه بـ Apps Script كـ SIGNING_KEY (سرّي، لا تبعته لحدا)
#   PUBLIC-key.txt          → مش سرّي، بينحط داخل الأداة
OUT="$HOME/Desktop/SubtitleBuilder-Keys"
dialog() {
  osascript - "$1" <<'APPLESCRIPT' 2>/dev/null
on run argv
  display dialog (item 1 of argv) buttons {"تمام"} default button 1 with title "Subtitle Builder"
end run
APPLESCRIPT
}
if [ -f "$OUT/PRIVATE-signing-key.txt" ]; then
  open "$OUT"
  dialog "المفتاح معمول من قبل بمجلد SubtitleBuilder-Keys على سطح المكتب. ما عملت مفتاح جديد عشان ما يتعطل شي شغّال."
  exit 0
fi
mkdir -p "$OUT" && chmod 700 "$OUT"
TMP="$(mktemp -d)"
if ! /usr/bin/openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$TMP/k.pem" 2>/dev/null; then
  /usr/bin/openssl genrsa 2048 2>/dev/null | /usr/bin/openssl pkcs8 -topk8 -nocrypt -out "$TMP/k.pem" || { dialog "ما قدرت أعمل المفتاح."; exit 1; }
fi
/usr/bin/openssl pkey -in "$TMP/k.pem" -pubout -out "$TMP/p.pem" 2>/dev/null || /usr/bin/openssl rsa -in "$TMP/k.pem" -pubout -out "$TMP/p.pem" 2>/dev/null
grep -v -- '-----' "$TMP/k.pem" | tr -d '\n' > "$OUT/PRIVATE-signing-key.txt"
grep -v -- '-----' "$TMP/p.pem" | tr -d '\n' > "$OUT/PUBLIC-key.txt"
chmod 600 "$OUT/PRIVATE-signing-key.txt"
rm -rf "$TMP"
open "$OUT"
dialog "تم ✓ بمجلد SubtitleBuilder-Keys على سطح المكتب:

• PRIVATE-signing-key.txt: الصقه بـ Apps Script كـ SIGNING_KEY. سرّي.
• PUBLIC-key.txt: ابعته لـ Claude مع رابط السيرفر."
