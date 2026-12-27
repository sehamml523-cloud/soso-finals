#!/bin/sh
# يصنع النسخة العامة من نفس الملفات بدون أي شي شخصي:  sh chem/build-general.sh [مكان النسخة]
set -e
cd "$(dirname "$0")"; out="${1:-../../biochem}"
mkdir -p "$out/img"
cp core.js c1.js c2.js c3.js c4.js c5.js c6.js extra.js final.js games.js boards.js save.js app.js style.css "$out/"
cp img/*.webp "$out/img/"
cat > "$out/icon.svg" <<'S'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="15" fill="#5a4bb0"/><path d="M32 10l19 11v22L32 54 13 43V21z" fill="none" stroke="#ffd873" stroke-width="5" stroke-linejoin="round"/><circle cx="32" cy="32" r="7" fill="#fff"/></svg>
S
sed -e '/<div id="intro"/,/<header id="hud"/{/<header id="hud"/!d}' -e '/me\.js/d' -e '/apple-touch-icon/d' -e 's#<link rel="icon"[^>]*>#<link rel="icon" href="icon.svg" type="image/svg+xml">#' index.html > "$out/index.html"
if grep -rilE 'soso|سوسو' "$out"; then echo "فيه أثر شخصي في الملفات فوق" >&2; exit 1; fi
echo "جاهزة: $out"
