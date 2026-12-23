#!/usr/bin/env bash
# Met site/ en ligne. GitHub le lance tout seul (.github/workflows/nuit.yml) : à la main, c'est rarement utile.
# La branche gh-pages ne garde que la dernière version : les données pèsent 80 Mo.
set -euo pipefail
cd "$(dirname "$0")/.."
node outils/assembler.mjs
test -s site/donnees/meta.json
# Les configs et les durées déjà lues voyagent avec le site, pour que la lecture de la nuit reprenne où elle en était.
mkdir -p site/lectures
for f in configs durees gfn; do if [ -f outils/cache/$f.json ]; then cp outils/cache/$f.json site/lectures/; fi; done
if [ -z "${GITHUB_ACTIONS:-}" ]; then
  jour() { node -pe 'JSON.parse(fs.readFileSync(0)).date'; }
  ici=$(jour < site/donnees/meta.json); ligne=$(curl -fsS https://roxyfr.github.io/bac-a-jeux/donnees/meta.json | jour)
  if [[ "$ici" < "$ligne" ]]; then echo "Les jeux en ligne ($ligne) sont plus récents que ceux d'ici ($ici). Fais plutôt git push."; exit 1; fi
fi
touch site/.nojekyll
depot=${DEPOT:-$(git remote get-url origin)}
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
