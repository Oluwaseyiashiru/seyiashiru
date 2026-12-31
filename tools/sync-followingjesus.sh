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
# "./" as an app's id means the whole website, and phones then mix this app up with the main site's
sed -i 's#"id": "./"#"id": "/followingjesus/"#' "$dst/app.webmanifest" && grep -q '"id": "/followingjesus/"' "$dst/app.webmanifest"
# The Books page belongs to this repo but wears the same header: copy it from the home page, with whole addresses and Books marked
python3 - "$dst" <<'PY'
import re, sys
from pathlib import Path
home, books = (Path(sys.argv[1]) / f for f in ("index.html", "books/index.html"))
header = re.compile(r'<header class="top">.*?</header>', re.S)
top = re.sub(r'(href|src)="(?!/)(?:index\.html)?', r'\1="/followingjesus/', header.search(home.read_text("utf-8"))[0].replace(" aria-current=page", ""))
top = top.replace('href="/followingjesus/books/"', 'href="/followingjesus/books/" aria-current="page"')
page, n = header.subn(lambda _: top, books.read_text("utf-8"))
assert n == 1 and 'aria-current="page">Books' in page
books.write_text(page, "utf-8")
PY
# Brand colours over the original ones: navy, ice blue, gold. Delete from here to "end colours" to go back to the original look.
sed -i -E \
  -e 's/#(0b1018|0f1622)/#060D20/gI' -e 's/#ece8e0/#DCEBFF/gI' -e 's/#b7bdc9/#9DB0D3/gI' -e 's/#(ffcd78|f3cf8d|ffe2b0)/#D4A24C/gI' \
  -e 's/rgba\((255,205,120|255,226,176|255,196,102|243,207,141),/rgba(212,162,76,/g' \
  -e 's/rgba\((6,11,20|8,12,20),/rgba(6,13,32,/g' -e 's/rgba\(233,230,223,/rgba(220,235,255,/g' "$dst/site.css"
find "$dst" \( -name '*.html' -o -name app.webmanifest \) -not -path '*/books/*' -print0 | xargs -0 sed -i 's/#0b1018/#060D20/g'
grep -q -- '--night:#060D20' "$dst/site.css" && grep -q -- '--lamp:#D4A24C' "$dst/site.css"
# end colours
# The brand's subheadings, the WhatsApp channel, the copyright line and a link picture for each page.
# Delete from here to "end additions" to go back to the original pages.
add="$(dirname "$0")/followingjesus"; brand="$(dirname "$0")/../assets/css/site.css"
cp "$add/fraunces-latin-normal.woff2" "$dst/fonts/"
{ cat "$add/headings.css" "$add/brand.css"
  sed -n -e '/Day \/ night: the orbit toggle/,/^@media (max-width: 640px) { .float-tools/p' "$brand"; } >> "$dst/site.css"
cat "$add/headings.js" "$add/brand.js" >> "$dst/site.js"
find "$dst" -name '*.html' -not -path '*/books/*' -print0 | xargs -0 sed -i \
  's#^</body>#<footer class="rights">© '"$(date +%Y)"' Oluwaseyi Ashiru. All rights reserved.</footer>\n</body>#'
python3 "$add/cards.py" "$dst"
# The font for reading without internet, and a mark that tells installed apps when any of this changes
echo "self.FILES.push(\"fonts/fraunces-latin-normal.woff2\"); // $(cat "$add"/* "$brand" "$0" | sha1sum | cut -c1-12)" >> "$dst/files.js"
grep -q 'float-tools .orbit-toggle svg' "$dst/site.css" && ! grep -q 'nav-orb' "$dst/site.css" && grep -q 'class="rights"' "$dst/index.html"
# end additions
! grep -rlq --include='*.html' '/FollowingJesus/docs/' "$dst"
grep -q 'href="/followingjesus/books/"' "$dst/index.html"
