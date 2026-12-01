#!/bin/bash
# Roll back the production site to a backup made by deploy.sh.
#   deploy/rollback.sh               restore the newest backup
#   deploy/rollback.sh 20261201-1430 restore the named backup (folder under /opt/pwa-sites/backups)
#   deploy/rollback.sh --list        list available backups
# The data directory (/opt/pwa-sites/data: leads.db) is never touched.
# Reinstalls the backup's own service file when it has one, restarts, and runs the same health check.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
BOX="$(sed -n 's/^BOX="\(.*\)"$/\1/p' "$ROOT/deploy.sh")"
[ -n "$BOX" ] || { echo "rollback: could not read BOX from deploy.sh" >&2; exit 1; }
BASE="/opt/pwa-sites"
DEST="$BASE/current"
BACKUPS="$BASE/backups"
PORT=8811
NAME="${1:-}"

if [ "$NAME" = "--list" ]; then
  ssh "$BOX" "ls -1 $BACKUPS 2>/dev/null | sort"
  exit 0
fi
if [ -n "$NAME" ] && ! [[ "$NAME" =~ ^[0-9]{8}-[0-9]{6}$ ]]; then
  echo "rollback: backup name must look like YYYYMMDD-HHMMSS" >&2; exit 1
fi

ssh "$BOX" "set -euo pipefail
  name='$NAME'
  if [ -z \"\$name\" ]; then name=\$(ls -1 $BACKUPS 2>/dev/null | sort | tail -n 1); fi
  [ -n \"\$name\" ] && [ -d $BACKUPS/\$name ] || { echo 'rollback: backup not found' >&2; exit 1; }
  echo \"==> restoring $BACKUPS/\$name to $DEST\"
  rsync -a --delete --filter 'protect /data/' $BACKUPS/\$name/ $DEST/
  if [ -f $DEST/deploy/pwa-sites.service ]; then
    cp $DEST/deploy/pwa-sites.service /etc/systemd/system/pwa-sites.service
    systemctl daemon-reload
  fi
  systemctl restart pwa-sites
  for i in \$(seq 1 20); do
    if curl -fsS -o /dev/null http://127.0.0.1:$PORT/healthz; then break; fi
    sleep 0.5
  done
  systemctl is-active pwa-sites
  curl -fsS -o /dev/null -w 'healthz: %{http_code}\n' http://127.0.0.1:$PORT/healthz"

echo "==> rollback done"
