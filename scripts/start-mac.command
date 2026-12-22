#!/bin/zsh
set -eu
cd "${0:A:h}/../.."
export T="${CAPITALSENSE_TOOLS:-$HOME/.local/share/capitalsense-tools}"
exec "$T/node-v22.23.4-darwin-arm64/bin/node" "landing page/scripts/local-site.mjs"
