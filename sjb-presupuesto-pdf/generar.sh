#!/usr/bin/env bash
# sjb-presupuesto-pdf: genera el PDF de un presupuesto en Markdown en un solo paso.
# Autor: Daniel "Cancrexo" Prol <cancrexo@gmail.com>
#
# Uso: generar.sh <presupuesto.md> <salida.pdf> [opciones de build.py]
# Ejemplo:
#     generar.sh presupuesto.md presupuesto.pdf --fecha 21-12-2026 \
#         --cliente "CLIENTE, S.L." --cliente "NIF: B00000000" --salto-antes "4. Presupuesto"
set -euo pipefail

if [ $# -lt 2 ]; then
    echo "Uso: $0 <presupuesto.md> <salida.pdf> [opciones de build.py]" >&2
    exit 1
fi

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MD="$1"
PDF="$2"
shift 2

# Node 22 o superior (WebSocket nativo); si hay nvm, se usa la 24
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    # shellcheck disable=SC1091
    source "$HOME/.nvm/nvm.sh" >/dev/null
    nvm use 24 >/dev/null 2>&1 || true
fi

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

python3 -B "$DIR/build.py" "$MD" "$TMP" "$@"
TMPDIR="$TMP" node "$DIR/print.mjs" "$TMP/oferta.html" "$TMP/plantillas.json" "$PDF"
