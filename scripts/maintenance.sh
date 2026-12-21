#!/bin/bash
set -euo pipefail

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
repo_root="$(cd "${script_dir}/.." && pwd)"
cd "${repo_root}"

if [[ $# -gt 1 ]]; then
  echo "Usage: $0 [--clean]" >&2
  exit 2
fi

case "${1:-}" in
  "")
    npm install
    ;;
  --clean)
    npm ci
    ;;
  *)
    echo "Usage: $0 [--clean]" >&2
    exit 2
    ;;
esac

export DEBIAN_FRONTEND=noninteractive

npx playwright install --with-deps chromium

if ! command -v dot >/dev/null 2>&1; then
  if command -v apt-get >/dev/null 2>&1; then
    sudo_cmd=()
    if [[ "$(id -u)" -ne 0 ]] && command -v sudo >/dev/null 2>&1; then
      sudo_cmd=(sudo)
    fi
    "${sudo_cmd[@]}" env DEBIAN_FRONTEND=noninteractive apt-get update -qq
    "${sudo_cmd[@]}" env DEBIAN_FRONTEND=noninteractive apt-get install --yes --no-install-recommends graphviz
  elif command -v brew >/dev/null 2>&1; then
    brew install graphviz
  else
    echo "Graphviz is required but neither apt-get nor Homebrew is available." >&2
    exit 1
  fi
fi

dot -V

bash "${script_dir}/install-workflow-tools.sh"
