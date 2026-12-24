#!/bin/sh
# Gera um zip por pacote para enviar no claude.ai, sem os casos de prova e com a licença.
set -eu
raiz=$(cd "$(dirname "$0")/.." && pwd)
saida="$raiz/zips"
mkdir -p "$saida"
for p in vida trabalho projetos programar ia telefonia; do
  tmp=$(mktemp -d)
  mkdir "$tmp/$p"
  cp -R "$raiz/pacotes/$p/.claude-plugin" "$raiz/pacotes/$p/skills" "$raiz/pacotes/$p/icone.png" "$raiz/LICENSE" "$tmp/$p/"
  # Grava em arquivo novo e troca no fim: o zip atualizaria o antigo e deixaria peça já retirada.
  (cd "$tmp" && zip -qrX "$tmp/novo.zip" "$p" -x '*.DS_Store')
  mv -f "$tmp/novo.zip" "$saida/mao-na-roda-$p.zip"
  echo "$saida/mao-na-roda-$p.zip"
done
