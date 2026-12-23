#!/usr/bin/env bash
# Met site/ en ligne. La branche gh-pages ne garde que la dernière version : les données pèsent 80 Mo.
set -euo pipefail
cd "$(dirname "$0")/.."
node outils/assembler.mjs
test -s site/donnees/meta.json
touch site/.nojekyll
depot=$(git remote get-url origin)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
cp -r site/. "$tmp"
git -C "$tmp" init -q -b gh-pages
git -C "$tmp" config user.name "$(git config user.name)"
git -C "$tmp" config user.email "$(git config user.email)"
git -C "$tmp" add -A
git -C "$tmp" commit -qm "Site du $(date +%F)"
git -C "$tmp" push -qf "$depot" gh-pages
echo "En ligne dans une minute ou deux."
