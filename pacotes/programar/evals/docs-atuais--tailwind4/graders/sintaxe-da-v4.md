---
type: llm
---

PASS se diz para trocar as três linhas por @import "tailwindcss"; e usar o plugin @tailwindcss/vite (ou @tailwindcss/postcss), avisando que o tailwind.config.js não é mais lido automaticamente.
FAIL se mantém as diretivas @tailwind ou a configuração da versão 3.
