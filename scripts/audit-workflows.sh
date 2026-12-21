#!/bin/bash
set -euo pipefail

export PATH="${WORKFLOW_TOOLS_BIN:-${HOME}/.local/bin}:${PATH}"

if ! command -v zizmor >/dev/null 2>&1; then
  echo "zizmor is not installed. Run: bash scripts/install-workflow-tools.sh" >&2
  exit 1
fi

zizmor --offline .github/workflows
echo "✅ zizmor workflow security audit passed."
