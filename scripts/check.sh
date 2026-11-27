#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
find www/site scripts -type f -name '*.php' -exec sh scripts/php.sh -l {} \;
sh scripts/php.sh "$(command -v composer)" validate --working-dir=www --no-check-publish
node --check www/assets/js/navigation.js
node --check www/assets/js/viewer.js
node --check www/assets/js/gallery.js
