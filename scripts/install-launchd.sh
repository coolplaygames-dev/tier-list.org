#!/bin/sh
# Install the daily Trends collector. The Worker cron sends the digest; this
# job is the only thing that talks to Google Trends.
#
#   sh scripts/install-launchd.sh
#   launchctl kickstart -k gui/$(id -u)/org.tierlist.trends   # test now
set -eu

ROOT=$(cd "$(dirname "$0")/.." && pwd)
NODE=$(command -v node)
LABEL=org.tierlist.trends
PLIST="$HOME/Library/LaunchAgents/${LABEL}.plist"
LOG_DIR="$HOME/Library/Logs"
UID_NUM=$(id -u)
INGEST_URL=${INGEST_URL:-https://tier-list.org/api/admin/ingest}
PATH_VALUE="$(dirname "$NODE"):/usr/local/bin:/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin"

if [ ! -x "$NODE" ]; then
  echo "node not found" >&2
  exit 1
fi
if [ ! -f "$HOME/.config/tier-list-org/ingest.env" ]; then
  echo "missing ~/.config/tier-list-org/ingest.env (INGEST_TOKEN)" >&2
  exit 1
fi

mkdir -p "$HOME/Library/LaunchAgents" "$LOG_DIR"

cat > "$PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key><string>${LABEL}</string>
  <key>ProgramArguments</key>
  <array>
    <string>${NODE}</string>
    <string>${ROOT}/scripts/trends-ingest.mjs</string>
  </array>
  <key>WorkingDirectory</key><string>${ROOT}</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>PATH</key><string>${PATH_VALUE}</string>
    <key>INGEST_URL</key><string>${INGEST_URL}</string>
  </dict>
  <key>StartCalendarInterval</key>
  <dict><key>Hour</key><integer>6</integer><key>Minute</key><integer>20</integer></dict>
  <key>RunAtLoad</key><false/>
  <key>StandardOutPath</key><string>${LOG_DIR}/tier-list-trends.log</string>
  <key>StandardErrorPath</key><string>${LOG_DIR}/tier-list-trends.err.log</string>
</dict>
</plist>
EOF

chmod 644 "$PLIST"
launchctl bootout "gui/${UID_NUM}" "$PLIST" 2>/dev/null || true
launchctl bootstrap "gui/${UID_NUM}" "$PLIST"
echo "installed ${PLIST}"
echo "daily at 06:20 local time -> ${INGEST_URL}"
echo "test now: launchctl kickstart -k gui/${UID_NUM}/${LABEL}"
echo "logs: ${LOG_DIR}/tier-list-trends.log"
