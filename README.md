# Stock — protótipo de gestão de stock para uma loja de motas e equipamento

Uma aplicação só de front (Vite + React + TypeScript + Tailwind v4) com os componentes do
[BoardUI](https://www.boardui.com), em dois aspetos:

- **BoardUI**: branco, com o acento azul do BoardUI.
- **IF Motor**: o modo escuro do BoardUI com acento vermelho. As cores e o logótipo ainda são provisórios
  (o site oficial recusa pedidos automáticos); o logótipo entra em `public/` e liga-se em `LOGO`,
  em `src/componentes/Shell.tsx`.

Muda-se de aspeto no menu (Aspeto) ou com `?tema=if` / `?tema=claro`.

```bash
npm install
npm run dev               # http://localhost:5173
npm test                  # o motor do stock (vitest)
npm run build:artefactos  # dist-claro/ e dist-if/, cada um com o seu aspeto por omissão
```

## Ecrãs

- **Painel**: vendas de hoje, 7 e 30 dias; os mais vendidos (com fotos, por unidades ou €, por tipo);
  o que está abaixo do mínimo, com «Encomendar»; faturação por mês comparada com o ano anterior;
  vendas por dia da semana; e o stock parado há mais de 90 dias, com o valor imobilizado.
- **Vender**: montra com fotos, toque no artigo, escolhe o tamanho e confirma (3 cliques). A procura (`/`)
  aceita o código de barras e põe a variante direto na venda.
- **Receber**: entrada de encomenda, agrupada por fornecedor, com as sugestões do que está abaixo do mínimo.
- **Stock**: a montra completa, com filtros (categoria, abaixo do mínimo, esgotados), ordenação e a ficha
  de cada artigo (tamanhos, códigos, movimentos).
- **Inventário**: contagem por categoria; só se grava a diferença, como ajuste.

Atalhos: `/` procura, `V` vender, `R` receber, `S` stock, `I` inventário.

## Estrutura

- `src/dados/`: o modelo (`tipos.ts`), o catálogo e o histórico de demonstração (`catalogo.ts`) e o
  motor puro (`motor.ts`, com testes em `motor.test.ts`).
- `src/ecras/`: um ficheiro por ecrã. `src/componentes/`: a moldura, a ficha e os cartões.
- `src/components/`, `src/styles/`, `src/utils/`, `src/hooks/`: código do BoardUI, instalado com
  `npx boardui add …` (fica no projeto; o gráfico da faturação foi traduzido para português e euros).
- `public/fotos/`: as fotos de demonstração (ver `CREDITOS.md`).
- `opcoes/`: as três primeiras direções estáticas (A placas, B quadro, C grafite).
- `PRODUCT.md`: o que o produto é e para quem.

Os dados são inventados e ficam no `localStorage` do browser; «Repor dados de demonstração», no Inventário,
volta ao início.
