#!/bin/sh

if command -v bun >/dev/null 2>&1; then
  exec bun "$@"
fi

if [ -x "$HOME/.bun/bin/bun" ]; then
  exec "$HOME/.bun/bin/bun" "$@"
fi

echo "bun not found. Add Bun to PATH or install it to \$HOME/.bun/bin/bun." >&2
exit 1
