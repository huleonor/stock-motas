# Stock — protótipo de gestão de stock para uma loja de motas e equipamento

Uma aplicação só de front (Vite + React + TypeScript + Tailwind v4), branca e simples, centrada no stock.
O desenho está em `DESIGN.md`.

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
  tendência face ao período anterior, e o valor em stock); as vendas por mês contra o ano anterior, a toda a
  largura; os 5 mais vendidos e o que falta ou está em risco (`emRisco`: ainda acima do mínimo, mas ao ritmo
  dos últimos 30 dias acaba em menos de 14), com «Repor» que abre o artigo já com o tamanho e +1; e, por
  baixo, o que está parado há mais de 90 dias e as vendas por dia da semana.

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
