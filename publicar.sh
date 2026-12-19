#!/bin/bash
# Publica a pasta site/ no repositório público que o GitHub Pages serve.
# Uso (da raiz do repositório): site/publicar.sh [endereço-do-repositório-público]
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
DESTINO=${1:-https://github.com/elienai461-bit/site.git}
git branch -D site-publicado >/dev/null 2>&1 || true
git subtree split --prefix site -b site-publicado
git push "$DESTINO" site-publicado:main
git branch -D site-publicado
echo "Publicado em $DESTINO (o GitHub Pages atualiza em 1 a 2 minutos)."
