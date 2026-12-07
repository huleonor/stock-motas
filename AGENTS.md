# Stock — notas para agentes

Protótipo só de front: ver `README.md` (o que há e como corre), `PRODUCT.md` (para quem e porquê) e
`DESIGN.md` (o aspeto). O motor do stock (`src/dados/motor.ts`) é puro e tem testes: `npm test` antes de
dar por fechado. Português de Portugal na interface. Dados de demonstração: nada de dados reais de clientes.

- Sem biblioteca de componentes: as peças estão em `src/componentes/` (`ui.tsx` tem os botões, o − n + e
  o aviso). Um ecrã novo usa estas peças e os tokens de `src/index.css`, nunca cores soltas.
- Um ecrã só para o trabalho do balcão: o Stock (`Montra` à esquerda, `Detalhe` à direita, que só aparece com um artigo aberto e fecha com a seta », Esc ou um clique fora). Vender e repor
  fazem-se no artigo aberto (o painel entra pela direita e a montra estreita sem mudar de colunas); não há ecrãs à parte para vender ou receber.
- O painel do artigo (`Painel.tsx`: `usePainel` + `PainelLateral`) serve o Stock e o Resumo: no Resumo, clicar num artigo abre-o ali, sem mudar de ecrã.
- O logótipo oficial liga-se em `LOGO_OFICIAL`, em `src/App.tsx` (o ficheiro vai para `public/`).
