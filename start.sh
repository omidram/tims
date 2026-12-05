#!/usr/bin/env bash
# Bring TIMS up in production on port 3020 and check that CSS is served
# from this same process. Dev/Turbopack mode redirects assets to the LAN
# address, which Chrome then blocks.
set -u

PORT=3020
ROOT="$(cd "$(dirname "$0")" && pwd)"
cd "$ROOT"
LOG="$ROOT/tims.log"
PIDFILE="$ROOT/tims.pid"

say() { printf '\n%s\n' "$1"; }

stop_old() {
  say "Stopping old TIMS and next dev processes"
  if [ -f "$PIDFILE" ]; then
    old="$(cat "$PIDFILE" 2>/dev/null || true)"
    if [ -n "${old:-}" ]; then
      kill "$old" 2>/dev/null || true
      sleep 1
      kill -9 "$old" 2>/dev/null || true
    fi
    rm -f "$PIDFILE"
  fi

  if command -v fuser >/dev/null 2>&1; then
    fuser -k "${PORT}/tcp" >/dev/null 2>&1 || true
  fi

  if [ -d /proc ]; then
    for pid in $(pgrep -f "node server.js|next dev|next start|next-server" || true); do
      cwd="$(readlink -f "/proc/$pid/cwd" 2>/dev/null || true)"
      if [ "$cwd" = "$ROOT" ]; then
        kill "$pid" 2>/dev/null || true
      fi
    done
    sleep 1
    for pid in $(pgrep -f "node server.js|next dev|next start|next-server" || true); do
      cwd="$(readlink -f "/proc/$pid/cwd" 2>/dev/null || true)"
      if [ "$cwd" = "$ROOT" ]; then
        kill -9 "$pid" 2>/dev/null || true
      fi
    done
  fi
}

sync_code() {
  if [ ! -d "$ROOT/.git" ]; then
    return 0
  fi
  if [ -n "${TIMS_DEPLOY_REEXEC:-}" ]; then
    return 0
  fi
  say "Updating the project from GitHub"
  git fetch origin
  git reset --hard origin/master
  export TIMS_DEPLOY_REEXEC=1
  exec bash "$ROOT/start.sh"
}

install_deps() {
  say "Installing dependencies"
  if [ -d node_modules ]; then
    rm -rf node_modules
  fi
  npm ci
}

build_app() {
  say "Building the production app"
  rm -rf .next
  if npm run build; then
    return 0
  fi
  say "Build failed. Cleaning and trying once more."
  rm -rf node_modules .next
  npm ci
  npm run build
}

start_server() {
  say "Starting production server on port ${PORT}"
  : >"$LOG"
  env -u PORT NODE_ENV=production nohup node server.js -p "$PORT" >>"$LOG" 2>&1 &
  echo $! >"$PIDFILE"
}

wait_until_up() {
  local i
  for i in 1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30; do
    if curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/" 2>/dev/null; then
      return 0
    fi
    sleep 1
  done
  return 1
}

check_css() {
  local html css code type body
  html="$(curl -fsS "http://127.0.0.1:${PORT}/" 2>/dev/null || true)"
  if [ -z "$html" ]; then
    echo "The homepage did not respond."
    return 1
  fi
  if printf '%s' "$html" | grep -q "turbopack-"; then
    echo "The page is still the development server. CSS will be blocked."
    return 1
  fi
  if printf '%s' "$html" | grep -Eq "fonts\.googleapis|fonts\.gstatic|cdnjs|jsdelivr|unpkg"; then
    echo "The page still asks the browser for an external font or CDN."
    return 1
  fi
  css="$(printf '%s' "$html" | grep -oE '/tims\.css' | head -n 1 || true)"
  if [ -z "$css" ]; then
    echo "The homepage HTML does not load the local stylesheet."
    return 1
  fi
  code="$(curl -sS -o /tmp/tims-style.css -D /tmp/tims-style.headers -w "%{http_code}" "http://127.0.0.1:${PORT}${css}" || true)"
  type="$(grep -i '^content-type:' /tmp/tims-style.headers 2>/dev/null | head -n 1 || true)"
  body="$(wc -c < /tmp/tims-style.css 2>/dev/null || echo 0)"
  if [ "$code" != "200" ]; then
    echo "Stylesheet ${css} returned HTTP ${code}."
    echo "Response headers:"
    cat /tmp/tims-style.headers 2>/dev/null || true
    return 1
  fi
  if ! printf '%s' "$type" | grep -qi "text/css"; then
    echo "Stylesheet ${css} is not CSS (${type})."
    return 1
  fi
  if [ "${body:-0}" -lt 100 ]; then
    echo "Stylesheet ${css} is empty."
    return 1
  fi
  echo "CSS is healthy: ${css} (${body} bytes)"
  return 0
}

show_failure() {
  say "Startup failed. Last log lines:"
  tail -n 80 "$LOG" 2>/dev/null || true
  exit 1
}

command -v node >/dev/null 2>&1 || { echo "Node.js is not installed."; exit 1; }
command -v npm >/dev/null 2>&1 || { echo "npm is not installed."; exit 1; }
command -v curl >/dev/null 2>&1 || { echo "curl is not installed."; exit 1; }

node -e 'const major=Number(process.versions.node.split(".")[0]); if (major < 20) process.exit(1)' \
  || { echo "Node.js 20 or newer is required."; exit 1; }

sync_code
stop_old
install_deps
build_app || show_failure
start_server

if ! wait_until_up; then
  say "The server did not answer. Restarting once."
  stop_old
  install_deps
  build_app || show_failure
  start_server
  wait_until_up || show_failure
fi

if ! check_css; then
  say "CSS check failed. Rebuilding and starting once more."
  stop_old
  install_deps
  build_app || show_failure
  start_server
  wait_until_up || show_failure
  check_css || show_failure
fi

say "TIMS is up at http://0.0.0.0:${PORT}"
echo "Point the public proxy at this port with a reverse proxy, not a browser redirect to 10.10.34.35."
echo "Log: ${LOG}"
