#!/bin/sh
# Installer for Bitwig Control Deck on Linux.
# Run it from a terminal:  ./install-control-deck.sh
# (or make it executable and double-click it in your file manager)

cd "$(dirname "$0")"

echo ""
echo "  +--------------------------------------+"
echo "  |   BITWIG CONTROL DECK - INSTALLER    |"
echo "  +--------------------------------------+"

# Cover the common install locations in case Node was just installed.
PATH="$PATH:/usr/local/bin:/opt/node/bin:$HOME/.local/bin:$HOME/.nvm/versions/node/*/bin"
export PATH

if ! command -v node >/dev/null 2>&1; then
  echo ""
  echo "  Node.js is not installed yet, and Control Deck needs it to run."
  echo ""
  echo "  1. Install Node.js 20 or newer (LTS) - e.g. via your package manager:"
  echo "       Debian/Ubuntu:  sudo apt install nodejs npm   (or use NodeSource)"
  echo "       Fedora:         sudo dnf install nodejs npm"
  echo "       Arch:           sudo pacman -S nodejs npm"
  echo "     or download it from https://nodejs.org"
  echo "  2. When it finishes, run this installer again."
  echo ""
  exit 1
fi

if node scripts/setup.mjs; then
  echo "  Opening the connection guide in your browser..."
  sleep 2
  if command -v xdg-open >/dev/null 2>&1; then
    xdg-open "http://127.0.0.1:50703/connect" >/dev/null 2>&1
  else
    echo "  Open http://127.0.0.1:50703/connect in your browser."
  fi
else
  echo ""
  echo "  Something went wrong - see the ✕ lines above. It is safe to run"
  echo "  this installer again after fixing the issue."
fi

echo ""
