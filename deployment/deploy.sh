#!/usr/bin/env bash
set -euo pipefail
ROOT="${1:?Deployment directory required}"
RELEASE="${2:?Release identifier required}"
[[ "$ROOT" =~ ^/[a-zA-Z0-9_/-]+$ ]] && [[ "$ROOT" != / ]] && [[ "$ROOT" != *..* ]]
[[ "$RELEASE" =~ ^[a-f0-9]{40}-[0-9]+-[0-9]+$ ]]
TARGET="$ROOT/releases/$RELEASE"
[[ ! -e "$TARGET" ]]
mkdir -p "$TARGET"
tar -xzf "$ROOT/incoming/$RELEASE.tar.gz" -C "$TARGET"
test -f "$TARGET/server.js"
test -d "$TARGET/.next/static"
test -d "$TARGET/public"
PREVIOUS="$(readlink -f "$ROOT/current" || true)"
ln -s "$TARGET" "$ROOT/current-new"
mv -Tf "$ROOT/current-new" "$ROOT/current"
rollback() {
  if [[ -n "$PREVIOUS" && -d "$PREVIOUS" && "$PREVIOUS" != "$TARGET" ]]; then
    ln -s "$PREVIOUS" "$ROOT/current-rollback"
    mv -Tf "$ROOT/current-rollback" "$ROOT/current"
    sudo -n /usr/bin/systemctl restart otapexe.service
  else
    sudo -n /usr/bin/systemctl stop otapexe.service
    rm -f "$ROOT/current"
  fi
}
if ! sudo -n /usr/bin/systemctl restart otapexe.service; then
  rollback
  exit 1
fi
HEALTHY=false
for attempt in {1..15}; do
  if curl --fail --silent --max-time 5 http://127.0.0.1:3000/ > /dev/null; then
    HEALTHY=true
    break
  fi
  sleep 2
done
if [[ "$HEALTHY" != true ]]; then
  rollback
  printf '%s\n' 'Health check failed; previous release restored where available.' >&2
  exit 1
fi
rm -f "$ROOT/incoming/$RELEASE.tar.gz"
printf '%s\n' "Deployment healthy: $RELEASE"
