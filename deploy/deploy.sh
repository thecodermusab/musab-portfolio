#!/usr/bin/env bash
#
# Builds the site here and ships it to the WSL host.
#
# Two quirks of this route, both found the hard way and both worked around:
#
#   1. stdin is NOT forwarded through `ssh windows -- wsl`, so piping a tarball
#      straight into the distro silently produces an empty file. Files go by
#      scp to the Windows home directory instead, and WSL reads them back out
#      through /mnt/c.
#   2. Quoting does not survive cmd.exe on the way to bash, so every remote
#      command travels base64-encoded and is decoded on the far side.
#
# The tarball is only staged on the Windows side; it is unpacked into the Linux
# filesystem, so ownership and permissions are real rather than /mnt/c's
# synthesised ones. No sudo anywhere — the directory belongs to the deploying
# user and Caddy only reads it.

set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"

# A LAN address and a Windows account name describe someone's home network and
# have no business in a public repository, so they live in a gitignored file.
# Copy .env.deploy.example to .env.deploy and fill it in.
# shellcheck source=/dev/null
[ -f "$HERE/.env.deploy" ] && . "$HERE/.env.deploy"

HOST="${DEPLOY_HOST:?set DEPLOY_HOST (e.g. user@192.168.1.x) in deploy/.env.deploy}"
# The Windows account is whatever comes before the @ unless told otherwise.
WINUSER="${DEPLOY_WINUSER:-${HOST%%@*}}"
STAGE="${DEPLOY_STAGE:-/mnt/c/Users/$WINUSER/portfolio.tgz}"
DIR="${DEPLOY_DIR:-\$HOME/server-stack/websites/portfolio}"

cd "$HERE/.."

# Run a command inside WSL, immune to every layer of quoting in between.
r() {
  local encoded
  encoded=$(printf '%s' "$1" | base64 | tr -d '\n')
  ssh -o BatchMode=yes "$HOST" "wsl -- bash -lc \"echo $encoded | base64 -d | bash\"" \
    2>/dev/null | tr -d '\000\r'
}

echo "==> Building"
pnpm build
# A half-finished build must never be shipped over a working site.
[ -f dist/index.html ] || { echo "dist/index.html missing — refusing to deploy"; exit 1; }
echo "    $(find dist -type f | wc -l | tr -d ' ') files, $(du -sh dist | cut -f1)"

echo "==> Shipping"
tar -czf /tmp/portfolio.tgz -C dist .
scp -q -o BatchMode=yes /tmp/portfolio.tgz "$HOST:portfolio.tgz"
rm -f /tmp/portfolio.tgz

echo "==> Swapping in"
# Unpack beside the live directory and rename over it. Extracting in place
# would leave the site half-written and serving 404s for as long as it took.
r "
set -eu
cd $DIR
rm -rf site.new && mkdir -p site.new
tar -xzf '$STAGE' -C site.new
[ -f site.new/index.html ]
rm -rf site.old
[ -d site ] && mv site site.old
mv site.new site
rm -f '$STAGE'
echo \"    \$(find site -type f | wc -l) files live\"
"

echo "==> Verifying the origin"
# Asked from inside the container, so a failure here is the server itself
# rather than the tunnel, DNS, or Cloudflare.
result=$(r "
if ! docker ps --format '{{.Names}}' | grep -qx portfolio-web; then
  echo 'SKIP: portfolio-web is not running. The files are in place; start the'
  echo 'SKIP: stack with: cd \$HOME/server-stack/websites/portfolio && docker compose up -d'
  exit 0
fi
code() { docker exec portfolio-web wget -qS -O /dev/null \"\$1\" 2>&1 | awk '/HTTP\//{print \$2; exit}'; }
root=\$(code http://127.0.0.1/)
deep=\$(code http://127.0.0.1/blogs/not-a-real-post)
echo \"    /                -> \$root\"
echo \"    /blogs/not-real  -> \$deep  (must be 200: SPA fallback)\"
[ \"\$root\" = 200 ] && [ \"\$deep\" = 200 ] || echo FAILED
")
echo "$result"
case "$result" in
  *FAILED*) echo "==> Origin is not serving correctly"; exit 1 ;;
  *SKIP:*)  echo "==> Files deployed; origin not checked" ;;
  *)        echo "==> Done" ;;
esac
