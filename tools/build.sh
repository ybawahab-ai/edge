#!/bin/sh
# Build index.html from the Claude artifact's HTML (tools/artifact.html), stamping a version.
set -e
cd "$(dirname "$0")/.."
V=$(date -u +%Y%m%d-%H%M)
python3 tools/build_web.py tools/artifact.html index.html
sed -i "s/__VERSION__/$V/" index.html
sed -i "s/const VERSION = \"[^\"]*\";/const VERSION = \"$V\";/; s/__VERSION__/$V/" sw.js
echo "built $V"
