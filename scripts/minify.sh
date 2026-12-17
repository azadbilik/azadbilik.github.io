#!/bin/sh
# Minifies the scripts and styles the pages link to, in place. Run by .github/workflows/pages.yml on
# its own copy of the site; do not run it in a working copy.
set -eu
if [ -z "${CI:-}" ]; then echo 'This overwrites the sources: it is for the publishing workflow (CI=1 to run it on a copy).' >&2; exit 1; fi
files=$(git ls-files '*.js' '*.css' | grep -vE '^admin/|(^|/)scripts/|/data/|(^|/)page(-[0-9]+)?\.(js|css)$')
npx --yes esbuild@0.27.7 $files --minify --charset=utf8 --outdir=. --outbase=. --allow-overwrite
# A page's own script (page.js beside its index.html) keeps its names: shared/theme.js reads the
# `dark ? 'x' : 'y'` colour pairs in its text, so only spaces and syntax are made smaller
pages=$(git ls-files '*.js' '*.css' | grep -E '(^|/)page(-[0-9]+)?\.(js|css)$' | grep -vE '^admin/|(^|/)scripts/')
[ -z "$pages" ] || npx --yes esbuild@0.27.7 $pages --minify-whitespace --minify-syntax --charset=utf8 --outdir=. --outbase=. --allow-overwrite
