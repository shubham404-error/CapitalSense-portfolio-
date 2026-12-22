#!/bin/zsh
# Run from a workspace with the four sibling checkouts. Never changes system Node.
set -euo pipefail
cd "${0:A:h}/../.."
T="${CAPITALSENSE_TOOLS:-$HOME/.local/share/capitalsense-tools}"
[[ "$(uname -m)" == arm64 && "$(uname -s)" == Darwin ]] || { echo 'Requires an Apple Silicon Mac'; exit 1; }
for d in 'landing page' Stride decision-studio capitalsense-web; do
  [[ -f "$d/package.json" ]] || { echo "Missing $d"; exit 1; }
done
mkdir -p "$T"
for v in 22.23.4 24.22.2 26.13.0; do
  (
    cd "$T"
    folder="node-v$v-darwin-arm64"
    if [[ ! -x "$folder/bin/node" ]]; then
      url="https://nodejs.org/dist/v$v"
      curl --fail --silent --show-error --retry 3 "$url/$folder.tar.gz" -o "$folder.tar.gz"
      curl --fail --silent --show-error --retry 3 "$url/SHASUMS256.txt" | grep "  $folder.tar.gz$" | shasum -a 256 -c -
      tar -xzf "$folder.tar.gz"
    fi
    [[ "$("./$folder/bin/node" -v)" == v$v ]]
  )
done
export PATH="$T/node-v24.22.2-darwin-arm64/bin:$PATH"
npm install --prefix "$T/managers" --ignore-scripts --no-fund --no-audit npm@12.2.1 pnpm@12.16.1
npm install --prefix "$T/npm22" --ignore-scripts --no-fund --no-audit npm@10.9.2
export PATH="$T/managers/node_modules/.bin:$PATH"
for d in 'landing page' 'landing page/cloudflare/gateway' Stride; do
  (cd "$d" && npm ci --no-fund --no-audit)
done
(cd decision-studio && PATH="$T/node-v26.13.0-darwin-arm64/bin:$PATH" pnpm install --frozen-lockfile)
(
  cd capitalsense-web
  export PATH="$T/npm22/node_modules/.bin:$T/node-v22.23.4-darwin-arm64/bin:$T/bin:$PATH"
  npm ci --no-fund --no-audit
  if command -v uv >/dev/null; then
    UV_PROJECT_ENVIRONMENT=.venv311 uv sync --locked --extra dev
  else
    echo 'Optional Python API skipped. Install uv and run UV_PROJECT_ENVIRONMENT=.venv311 uv sync --locked --extra dev in capitalsense-web.'
  fi
)
