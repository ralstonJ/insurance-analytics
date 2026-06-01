#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

LOG=/tmp/insurance-analytics.log
: > "$LOG"

# Start the dev server, mirroring output to the log so we can fish out the URL.
npm run dev 2>&1 | tee "$LOG" &
PID=$!

# Poll the log for the printed URL (next dev --port 0 picks a free port).
for _ in $(seq 1 60); do
  URL=$(grep -Eo 'http://localhost:[0-9]+' "$LOG" | head -n1 || true)
  if [[ -n "$URL" ]]; then
    open "$URL"
    break
  fi
  sleep 0.5
done

wait $PID
