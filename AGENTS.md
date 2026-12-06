# Stock — notas para agentes

Protótipo só de front: ver `README.md` (o que há e como corre), `PRODUCT.md` (para quem e porquê) e
`DESIGN.md` (o aspeto). O motor do stock (`src/dados/motor.ts`) é puro e tem testes: `npm test` antes de
dar por fechado. Português de Portugal na interface. Dados de demonstração: nada de dados reais de clientes.

- Sem biblioteca de componentes: as peças estão em `src/componentes/` (`ui.tsx` tem os botões, a janela,
  o − n + e o aviso). Um ecrã novo usa estas peças e os tokens de `src/index.css`, nunca cores soltas.
- Vender e Receber partilham a mesma forma (`Montra` à esquerda, `Lista` à direita): uma mudança num vale
  para o outro.
