#!/bin/sh
# Refaz icone.png (512 px) da marca e de cada pacote.
set -eu
raiz=$(cd "$(dirname "$0")/.." && pwd)
for n in marca vida trabalho projetos programar ia telefonia; do
  tmp=$(mktemp -d)
  ICONE=$n node "$raiz/scripts/icones.mjs" --desenho "$raiz/scripts/icone-desenho.mjs" --saida "$tmp" --para pwa >/dev/null
  case $n in marca) destino=$raiz ;; *) destino=$raiz/pacotes/$n ;; esac
  mv -f "$tmp/icon-512.png" "$destino/icone.png"
  echo "$destino/icone.png"
done
