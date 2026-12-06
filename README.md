# Stock — protótipo de gestão de stock para uma loja de motas e equipamento

Uma aplicação só de front (Vite + React + TypeScript + Tailwind v4), branca e simples, que abre em **Vender**
como um POS. O desenho está em `DESIGN.md`.

```bash
npm install
npm run dev     # http://localhost:5173
npm test        # o motor do stock (vitest)
npm run build   # dist/
```

## Ecrãs

- **Vender**: procura (aceita o código de barras), categorias e a montra com fotos. Toca no artigo, escolhe
  o tamanho, e ele entra na venda à direita; «Registar venda» e, durante uns segundos, «Anular».
- **Receber**: a mesma forma. «Juntar o que está em falta» enche a entrada com o que está abaixo do mínimo;
  «Dar entrada».
- **Stock**: a tabela de todos os artigos com os tamanhos em linha e o estado em palavras; filtros Tudo,
  Em falta e Parado há +90 dias. Carregar num artigo abre os tamanhos, onde se **corrige** uma contagem.
- **Resumo**: o dia (ao domingo, sábado), 7 e 30 dias; os 5 mais vendidos; o que falta encomendar; as vendas
  por mês contra o ano anterior; e o que está parado há mais de 90 dias, com o valor empatado.

## Estrutura

- `src/dados/`: o modelo (`tipos.ts`), o catálogo e o histórico de demonstração (`catalogo.ts`) e o
  motor puro (`motor.ts`, com testes em `motor.test.ts`).
- `src/ecras/`: um ficheiro por ecrã. `src/componentes/`: a montra, a lista, o painel do artigo, o gráfico
  e as peças base (`ui.tsx`). Os tokens de cor e letra estão em `src/index.css`.
- `public/fotos/`: as fotos de demonstração (ver `CREDITOS.md`).
- `opcoes/`: as três primeiras direções estáticas. As duas versões com BoardUI ficam no histórico do git.
- `PRODUCT.md`: o que o produto é e para quem.

Os dados são inventados e ficam no `localStorage` do browser; «Repor», no canto, volta ao início.
