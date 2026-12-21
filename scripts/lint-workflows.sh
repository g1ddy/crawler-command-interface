#!/bin/bash
set -euo pipefail

export PATH="${WORKFLOW_TOOLS_BIN:-${HOME}/.local/bin}:${PATH}"

if ! command -v actionlint >/dev/null 2>&1; then
  echo "actionlint is not installed. Run: bash scripts/install-workflow-tools.sh" >&2
  exit 1
fi

if ! command -v shellcheck >/dev/null 2>&1; then
  echo "shellcheck is not installed. Run: bash scripts/install-workflow-tools.sh" >&2
  exit 1
fi

shopt -s nullglob
workflows=(.github/workflows/*.yml .github/workflows/*.yaml)
if [[ ${#workflows[@]} -eq 0 ]]; then
  echo "No workflow files found under .github/workflows/." >&2
  exit 1
fi

actionlint -color "${workflows[@]}"
echo "✅ actionlint + shellcheck passed for ${#workflows[@]} workflow files."
