#!/bin/bash
# Deploy pwa-sites to the production VPS (https://purewaterautomations.com).
# 1. Back up the live directory to /opt/pwa-sites/backups/YYYYMMDD-HHMMSS (keeps the last 5).
# 2. Rsync only the runtime files (server.js, sites/, shared/, deploy/pwa-sites.service).
# 3. Install the service file, restart, and health-check on the box against 127.0.0.1.
# The data directory (/opt/pwa-sites/data: leads.db) is never copied, backed up or deleted.
# The Caddy vhosts (deploy/caddy-vhosts.snippet) are NOT installed by this script.
# Roll back with deploy/rollback.sh.
set -euo pipefail

BOX="root@2.24.121.26"
BASE="/opt/pwa-sites"
DEST="$BASE/current"
BACKUPS="$BASE/backups"
KEEP=5
PORT=8811
cd "$(dirname "$0")"

echo "==> backup current live tree"
ssh "$BOX" "set -euo pipefail
  mkdir -p $DEST $BASE/data $BACKUPS
  if [ -n \"\$(ls -A $DEST 2>/dev/null)\" ]; then
    ts=\$(date +%Y%m%d-%H%M%S)
    rsync -a --exclude '/data/' $DEST/ $BACKUPS/\$ts/
    echo \"backup: $BACKUPS/\$ts\"
  else
    echo 'backup: nothing to back up (empty live tree)'
  fi
  ls -1d $BACKUPS/*/ 2>/dev/null | sort | head -n -$KEEP | xargs -r rm -rf
  echo \"backups kept: \$(ls -1d $BACKUPS/*/ 2>/dev/null | wc -l)\""

echo "==> rsync runtime files to $DEST"
# Include-list: everything else (review kit in vendor/ and functions/, scripts/, docs/,
# reviews/, design-src/, .claude/, *.md, deploy.sh, .deploy-env.json, package.json, data/)
# is excluded, and --delete-excluded removes any such files left by earlier deploys.
# The protect rule keeps a data/ folder inside the live tree safe if one ever exists.
rsync -az --delete --delete-excluded \
  --filter 'protect /data/' \
  --exclude '.DS_Store' \
  --include '/server.js' \
  --include '/sites/***' \
  --include '/shared/***' \
  --include '/deploy/' \
  --include '/deploy/pwa-sites.service' \
  --exclude '*' \
  ./ "$BOX:$DEST/"

echo "==> service"
ssh "$BOX" "set -euo pipefail
  cp $DEST/deploy/pwa-sites.service /etc/systemd/system/pwa-sites.service
  systemctl daemon-reload
  systemctl enable pwa-sites >/dev/null
  systemctl restart pwa-sites
  for i in \$(seq 1 20); do
    if curl -fsS -o /dev/null http://127.0.0.1:$PORT/healthz; then break; fi
    sleep 0.5
  done
  systemctl is-active pwa-sites
  curl -fsS -o /dev/null -w 'healthz: %{http_code}\n' http://127.0.0.1:$PORT/healthz
  curl -fsS -o /dev/null -w 'home (apex host): %{http_code}\n' -H 'Host: purewaterautomations.com' http://127.0.0.1:$PORT/"

echo "==> done"
