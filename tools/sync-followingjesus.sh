#!/usr/bin/env bash
# Copies the Following Jesus site (docs/ in its own public repo) to /followingjesus/ here.
# Usage: tools/sync-followingjesus.sh <path to a FollowingJesus clone>. The bookstore in books/ belongs to this repo.
set -euo pipefail
src="$1/docs"; dst="$(dirname "$0")/../followingjesus"
test -s "$src/index.html" && test -s "$src/files.js"
mkdir -p "$dst"
find "$dst" -mindepth 1 -maxdepth 1 ! -name books -exec rm -rf {} +
cp -R "$src/." "$dst/"
find "$dst" -name '*.html' -not -path '*/books/*' -print0 | xargs -0 sed -i \
  -e 's#https://oluwaseyiashiru.github.io/FollowingJesus/docs/#https://oluwaseyiashiru.com/followingjesus/#g' \
  -e 's#/FollowingJesus/docs/#/followingjesus/#g' \
  -e 's#Why country</a></nav>#Why country</a><a href="/followingjesus/books/">Books</a></nav>#'
# Brand colours over the original ones: navy, ice blue, gold. Delete from here to "end colours" to go back to the original look.
sed -i -E \
  -e 's/#(0b1018|0f1622)/#060D20/gI' -e 's/#ece8e0/#DCEBFF/gI' -e 's/#b7bdc9/#9DB0D3/gI' -e 's/#(ffcd78|f3cf8d|ffe2b0)/#D4A24C/gI' \
  -e 's/rgba\((255,205,120|255,226,176|255,196,102|243,207,141),/rgba(212,162,76,/g' \
  -e 's/rgba\((6,11,20|8,12,20),/rgba(6,13,32,/g' -e 's/rgba\(233,230,223,/rgba(220,235,255,/g' "$dst/site.css"
find "$dst" \( -name '*.html' -o -name app.webmanifest \) -not -path '*/books/*' -print0 | xargs -0 sed -i 's/#0b1018/#060D20/g'
grep -q -- '--night:#060D20' "$dst/site.css" && grep -q -- '--lamp:#D4A24C' "$dst/site.css"
# end colours
# The brand's subheadings. Delete from here to "end subheadings" to go back to the original ones.
add="$(dirname "$0")/followingjesus"
cp "$add/fraunces-latin-normal.woff2" "$dst/fonts/"
cat "$add/headings.css" >> "$dst/site.css"
cat "$add/headings.js" >> "$dst/site.js"
echo 'self.FILES.push("fonts/fraunces-latin-normal.woff2"); // so the app has it without internet' >> "$dst/files.js"
# end subheadings
! grep -rlq --include='*.html' '/FollowingJesus/docs/' "$dst"
grep -q 'href="/followingjesus/books/"' "$dst/index.html"
