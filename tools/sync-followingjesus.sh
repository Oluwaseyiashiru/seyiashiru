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
! grep -rlq --include='*.html' '/FollowingJesus/docs/' "$dst"
grep -q 'href="/followingjesus/books/"' "$dst/index.html"
