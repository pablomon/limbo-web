#!/usr/bin/env bash
# Regenera las imágenes de las fichas técnicas a partir de los PDF.
#
# El visor de la home (index.astro) muestra la ficha como IMAGEN, no como PDF:
# así reutiliza el mismo <dialog> que el resto de imágenes del sitio y funciona
# igual en móvil, donde el visor de PDF del navegador es incómodo. El PDF sigue
# publicándose al lado como descarga.
#
# Cuando el cliente mande fichas nuevas: deja los PDF en public/images/fichas/
# con el nombre ficha-<slug>.pdf (slug = tobala, tepeztate, espadin, cuishe,
# cenizo — los mismos del array `variedades` en src/pages/index.astro) y ejecuta:
#
#   bash scripts/fichas-a-webp.sh
#
# Si en vez de PDF manda imágenes, no hace falta este script: conviértelas a
# .webp con el mismo nombre y listo (ver README para la resolución pedida).
#
# Requiere poppler (pdftoppm) y webp (cwebp):  brew install poppler webp

set -euo pipefail

DIR="$(cd "$(dirname "$0")/.." && pwd)/public/images/fichas"
DPI=150 # 150 dpi sobre una página de 612x1008 pt → 1275x2100 px
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

for pdf in "$DIR"/ficha-*.pdf; do
  base="$(basename "$pdf" .pdf)"
  pdftoppm -r "$DPI" -png -singlefile "$pdf" "$TMP/$base"
  cwebp -quiet -q 82 "$TMP/$base.png" -o "$DIR/$base.webp"
  echo "✓ $base.webp"
done
