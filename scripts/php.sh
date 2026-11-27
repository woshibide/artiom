#!/bin/sh
set -eu
for binary in "${PHP_BINARY:-php}" /opt/homebrew/opt/php@8.5/bin/php php8.5 php8.4 php8.3 php8.2; do
  if command -v "$binary" >/dev/null && "$binary" -r 'exit(PHP_VERSION_ID >= 80200 && PHP_VERSION_ID < 80600 ? 0 : 1);'; then
    exec "$binary" "$@"
  fi
done
echo 'Kirby 5 needs PHP 8.2 through 8.5. Set PHP_BINARY to a compatible executable.' >&2
exit 1
