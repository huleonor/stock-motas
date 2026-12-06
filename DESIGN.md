# Desenho

Uma ferramenta de balcão: branca, sóbria, de leitura imediata. Abre em **Vender**, como um POS.

## Regras
- **Quatro separadores com nome** no topo: Vender, Receber, Stock, Resumo. Nada de atalhos escondidos.
- **Vender e Receber têm a mesma forma**: procura e montra com fotos à esquerda, a lista à direita, um botão
  grande no fim. Depois de registar, uma faixa em baixo com **Anular**.
- **Linhas, não cartões.** Fundo papel, separadores de 1px (`linha`), cantos de 8px. Sombra só no que flutua
  (janela, painel lateral, aviso).
- **Uma paleta**: papel, tinta em três degraus (`tinta`, `tinta-2`, `tinta-3`) e cor só para o estado:
  `falta` (vermelho, esgotado ou abaixo do mínimo), `pouco` (âmbar, poucos ou parado), `entrou` (verde, nos
  movimentos). Os botões principais são tinta cheia.
- **Letra Geist**, 15px no mínimo, números tabulares (`.num`); Geist Mono só nos códigos de barras.
- **Alvos de 44px** no mínimo: pode ser ecrã tátil.
- O estado diz-se em palavras («Esgotado», «Em falta», «Parado há 142 dias»), com cor só quando há problema.
- Movimento curto (180–240 ms, a sair depressa) só ao abrir a janela, o painel e o aviso; respeita
  `prefers-reduced-motion`.
