#!/bin/sh
# Minifies the scripts and styles the pages link to, in place. Run by .github/workflows/pages.yml on
# its own copy of the site; do not run it in a working copy.
set -eu
if [ -z "${CI:-}" ]; then echo 'This overwrites the sources: it is for the publishing workflow (CI=1 to run it on a copy).' >&2; exit 1; fi
# A page's own script (page.js beside its index.html) is left as written: shared/theme.js reads its text
files=$(git ls-files '*.js' '*.css' | grep -vE '^admin/|(^|/)scripts/|/data/|(^|/)page(-[0-9]+)?\.(js|css)$')
npx --yes esbuild@0.27.7 $files --minify --charset=utf8 --outdir=. --outbase=. --allow-overwrite
