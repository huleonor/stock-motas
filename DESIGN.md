# Desenho

Uma ferramenta de balcão: branca, sóbria, de leitura imediata. O foco é o **stock**, não o preço.

## Regras
- **Dois separadores** no topo: Stock e Resumo. Nada de atalhos escondidos.
- **Um ecrã só**: a montra com fotos à esquerda, do que tem menos stock para o que tem mais, com o número em
  stock em destaque e o preço pequeno; o artigo abre-se à direita, onde se escolhe o tamanho e se regista
  **uma venda ou uma reposição**, um artigo de cada vez. Depois de registar, uma faixa em baixo com
  **Anular**.
- **Linhas, não cartões.** Fundo papel, separadores de 1px (`linha`), cantos de 8px. Sombra só no que flutua
  (janela, painel lateral, aviso).
- **Uma paleta**: papel, tinta em três degraus (`tinta`, `tinta-2`, `tinta-3`) e cor só para o estado:
  `falta` (vermelho, esgotado ou abaixo do mínimo), `pouco` (âmbar, poucos ou parado), `entrou` (verde, nos
  movimentos). Os botões principais são tinta cheia.
- **Letra Geist**, 15px no mínimo, números tabulares (`.num`); Geist Mono só nos códigos de barras.
- **Alvos de 44px** no mínimo: pode ser ecrã tátil.
- O estado diz-se em palavras («Esgotado», «Em falta», «Parado há 142 dias»), com cor só quando há problema.
- Movimento curto (cerca de 200 ms, a sair depressa) só no aviso; respeita
  `prefers-reduced-motion`.
