# Stock — protótipo de gestão de stock para uma loja de motas e equipamento

Uma aplicação só de front (Vite + React + TypeScript + Tailwind v4), branca e simples, centrada no stock.
O desenho está em `DESIGN.md`.

A página: https://huleonor.github.io/stock-motas/ — publicada pelo GitHub Pages a cada push
(`.github/workflows/pages.yml`: testes, build e deploy).

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # o motor do stock (vitest)
npm run build   # dist/
```

## Ecrãs

- **Stock** (o ecrã inicial): procura, filtros (Tudo, Em falta, Parado há +90
  dias), categorias, e as fotos dos artigos do que tem menos stock para o que tem mais. Tocar num artigo
  abre-o à direita: os tamanhos com o stock de cada um, e o contador − / + (− vende, + repõe,
  mostra com quanto fica); depois, durante uns segundos, «Anular». Sem artigo
  aberto, a montra ocupa o ecrã todo; o que está abaixo do mínimo vê-se no filtro «Em falta».
- **Resumo**, de cima para baixo: quatro números (o dia — ao domingo, sábado —, 7 e 30 dias, com a
  tendência face ao período anterior, e o valor em stock); o gráfico dos 10 mais vendidos nos últimos 30 dias
  (contra os 30 anteriores, com a foto e o nome por baixo); o que falta ou está em risco (`emRisco`: ainda
  acima do mínimo, mas ao ritmo dos últimos 30 dias acaba em menos de 14) e o que está parado há mais de 90
  dias; e, no fim, as vendas por mês e por dia da semana. Clicar num artigo abre o mesmo painel lateral do
  Stock ali mesmo (`src/componentes/Painel.tsx`).

O logótipo no topo é provisório: o oficial liga-se em `LOGO_OFICIAL`, em `src/App.tsx`.

## Estrutura

- `src/dados/`: o modelo (`tipos.ts`), o catálogo e o histórico de demonstração (`catalogo.ts`) e o
  motor puro (`motor.ts`, com testes em `motor.test.ts`).
- `src/ecras/`: um ficheiro por ecrã. `src/componentes/`: a montra, o detalhe do artigo, o gráfico
  e as peças base (`ui.tsx`). Os tokens de cor e letra estão em `src/index.css`.
- `public/fotos/`: as fotos de demonstração (ver `CREDITOS.md`).
- `opcoes/`: as três primeiras direções estáticas. As duas versões com BoardUI ficam no histórico do git.
- `PRODUCT.md`: o que o produto é e para quem.

Os dados são inventados e ficam no `localStorage` do browser; «Repor», no canto, volta ao início.
