#!/bin/sh
# Check or bump Carry release metadata. Git commit/push and external course
# checks remain explicit release-cycle steps; this script does not deploy.
set -eu
cd "$(dirname "$0")/.."

usage() {
  printf '%s\n' 'Usage: sh scripts/release.sh --metadata | --check | <new-version>' \
    '  --metadata   Check version and cache-busting consistency only.' \
    '  --check      Run metadata checks and the complete Carry test suite.' \
    '  <version>    Run the suite, update versions, then verify metadata.'
}

if [ "$#" -ne 1 ]; then usage >&2; exit 2; fi
NEW="$1"
case "$NEW" in
  --help|-h) usage; exit 0 ;;
  --metadata) node scripts/release-metadata.js; exit 0 ;;
  --check) node scripts/release-metadata.js; npm run check; exit 0 ;;
esac

printf '%s\n' "$NEW" | grep -Eq '^0\.[0-9]+\.[0-9]+-(alpha|beta)\.[0-9]+$' || {
  echo "error: invalid pre-1.0 Carry version: $NEW" >&2
  exit 2
}

OLD=$(sed -n 's/^const APP_VERSION = "\(.*\)";$/\1/p' app.js)
node scripts/release-metadata.js
if [ "$OLD" = "$NEW" ]; then
  echo "already at $NEW" >&2
  exit 2
fi

npm run check
ESC=$(printf '%s' "$OLD" | sed 's/[.[\*^$]/\\&/g')
for FILE in app.js index.html README.md package.json package-lock.json; do
  if sed --version >/dev/null 2>&1; then
    sed -i "s/$ESC/$NEW/g" "$FILE"
  else
    sed -i '' "s/$ESC/$NEW/g" "$FILE"
  fi
done

# Catch omissions or stale asset references after the change as well.
node scripts/release-metadata.js
echo "Bumped $OLD -> $NEW"
