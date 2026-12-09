#!/bin/sh
# Daily update for the self-hosted server (run by the systemd user timer in this folder).
# - New commits on main: rebuild and restart.
# - Once a week (Sunday), or with --force: rebuild anyway, which downloads fresh official data,
#   and recreate both containers, which also clears their logs (logs are kept at most a week).
# If a build fails (for example a data source is down), the running containers stay as they are.
set -eu
cd "$(dirname "$0")"
before=$(git rev-parse HEAD)
git pull --quiet --ff-only
after=$(git rev-parse HEAD)
weekly=no
if [ "${1:-}" = "--force" ] || [ "$(date +%u)" = 7 ]; then weekly=yes; fi
if [ "$before" = "$after" ] && [ "$weekly" = no ]; then
  echo "No new commits; nothing to do."
  exit 0
fi
echo "Updating: $before -> $after (weekly refresh: $weekly)"
if [ "$weekly" = yes ]; then
  docker compose build --pull --no-cache navigator
  docker compose up -d --force-recreate
else
  docker compose build --pull navigator
  docker compose up -d
fi
docker image prune -f >/dev/null
echo "Done."
