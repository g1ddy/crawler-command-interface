#!/bin/bash
set -euo pipefail

ACTIONLINT_VERSION="1.7.12"
ZIZMOR_VERSION="1.33.1"
BIN_DIR="${WORKFLOW_TOOLS_BIN:-${HOME}/.local/bin}"

mkdir -p "${BIN_DIR}"
export PATH="${BIN_DIR}:${PATH}"

os_raw="$(uname -s)"
arch_raw="$(uname -m)"

case "${os_raw}" in
  Linux)
    al_os="linux"
    zm_os="unknown-linux-gnu"
    ;;
  Darwin)
    al_os="darwin"
    zm_os="apple-darwin"
    ;;
  *)
    echo "Unsupported OS for workflow tool installation: ${os_raw}" >&2
    exit 1
    ;;
esac

case "${arch_raw}" in
  x86_64|amd64)
    al_arch="amd64"
    zm_arch="x86_64"
    ;;
  aarch64|arm64)
    al_arch="arm64"
    zm_arch="aarch64"
    ;;
  *)
    echo "Unsupported architecture for workflow tool installation: ${arch_raw}" >&2
    exit 1
    ;;
esac

if ! command -v shellcheck >/dev/null 2>&1; then
  if command -v apt-get >/dev/null 2>&1; then
    sudo_cmd=()
    if [[ "$(id -u)" -ne 0 ]] && command -v sudo >/dev/null 2>&1; then
      sudo_cmd=(sudo)
    fi
    "${sudo_cmd[@]}" env DEBIAN_FRONTEND=noninteractive apt-get update -qq
    "${sudo_cmd[@]}" env DEBIAN_FRONTEND=noninteractive apt-get install --yes --no-install-recommends shellcheck
  elif command -v brew >/dev/null 2>&1; then
    brew install shellcheck
  else
    echo "shellcheck is required but neither apt-get nor Homebrew is available." >&2
    exit 1
  fi
fi

install_actionlint() {
  local current=""
  if command -v actionlint >/dev/null 2>&1; then
    current="$(actionlint -version | head -n 1 | tr -d '\r')"
  fi
  if [[ "${current}" == "${ACTIONLINT_VERSION}" ]]; then
    return 0
  fi

  local tmp_dir
  tmp_dir="$(mktemp -d)"
  trap 'rm -rf "${tmp_dir}"' RETURN

  local url="https://github.com/rhysd/actionlint/releases/download/v${ACTIONLINT_VERSION}/actionlint_${ACTIONLINT_VERSION}_${al_os}_${al_arch}.tar.gz"
  curl --fail --silent --show-error --location "${url}" -o "${tmp_dir}/actionlint.tar.gz"
  tar -xzf "${tmp_dir}/actionlint.tar.gz" -C "${tmp_dir}" actionlint
  install -m 0755 "${tmp_dir}/actionlint" "${BIN_DIR}/actionlint"
}

install_zizmor() {
  local current=""
  if command -v zizmor >/dev/null 2>&1; then
    current="$(zizmor --version | awk '{print $2}' | tr -d '\r')"
  fi
  if [[ "${current}" == "${ZIZMOR_VERSION}" ]]; then
    return 0
  fi

  local tmp_dir
  tmp_dir="$(mktemp -d)"
  trap 'rm -rf "${tmp_dir}"' RETURN

  local url="https://github.com/zizmorcore/zizmor/releases/download/v${ZIZMOR_VERSION}/zizmor-${zm_arch}-${zm_os}.tar.gz"
  curl --fail --silent --show-error --location "${url}" -o "${tmp_dir}/zizmor.tar.gz"
  tar -xzf "${tmp_dir}/zizmor.tar.gz" -C "${tmp_dir}"
  local bin_path
  bin_path="$(find "${tmp_dir}" -type f -name zizmor | head -n 1)"
  if [[ -z "${bin_path}" ]]; then
    echo "Failed to locate zizmor binary inside downloaded archive." >&2
    exit 1
  fi
  install -m 0755 "${bin_path}" "${BIN_DIR}/zizmor"
}

install_actionlint
install_zizmor

echo "actionlint $(actionlint -version | head -n 1)"
echo "zizmor $(zizmor --version)"
echo "shellcheck $(shellcheck --version | awk '/^version:/ {print $2}')"
