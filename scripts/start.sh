#!/bin/sh
set -eu
cd "$(dirname "$0")/.."
if [ ! -f www/vendor/autoload.php ] || [ ! -f www/kirby/bootstrap.php ]; then
  sh scripts/php.sh "$(command -v composer)" install --working-dir=www --no-interaction
fi
if [ ! -f node_modules/vue/dist/vue.runtime.esm-browser.prod.js ]; then npm ci; fi
npm run build --silent
if [ -f .local/account-email ]; then sh scripts/php.sh scripts/account.php; fi
exec sh scripts/php.sh -S "127.0.0.1:${PORT:-8093}" -t www scripts/router.php
