# Desenho

Uma ferramenta de balcão: branca, sóbria, de leitura imediata. O foco é o **stock**, não o preço.

## Regras
- **Dois separadores** no topo: Stock e Resumo. Nada de atalhos escondidos.
- **Um ecrã só**: a montra com fotos à esquerda, do que tem menos stock para o que tem mais, com o número em
  stock em destaque e sem preço (o preço de venda está sempre à vista no artigo); o artigo abre-se à direita, onde se escolhe o tamanho (a cor numa mota nova, o quadro numa usada) e só então aparece o − / + para registar
  **uma venda ou uma reposição**, um artigo de cada vez. Depois de registar, uma faixa em baixo com
  **Anular**.
- **Linhas, não cartões.** Fundo papel, separadores de 1px (`linha`), cantos de 8px. Sombra só no que flutua
  (janela, painel lateral, aviso).
- **Uma paleta**: papel, tinta em três degraus (`tinta`, `tinta-2`, `tinta-3`) e cor só para o estado:
  `falta` (vermelho, esgotado ou abaixo do mínimo), `pouco` (âmbar, poucos ou parado), `entrou` (verde, nos
  movimentos). Os botões principais são tinta cheia.
- **Letra Manrope** (SIL OFL, em `src/assets/fonts/`), 15px no mínimo, números tabulares (`.num`); Geist Mono só em referências. Artigos em cartões (borda; 4, 5 ou 6 por linha no ecrã largo, à escolha em três ícones de grelha (grande, média, pequena), guardado no browser; 5 por omissão). O número de stock é o maior do cartão, por baixo do nome.
- **Números do Resumo à maneira do «stat»** (ideia do daisyUI, desenhada com os nossos tokens, sem a
  biblioteca): cartão com título e ícone à direita, valor a 40px, e por baixo a descrição com a tendência
  só em seta e percentagem (verde a subir, vermelho a descer; sem período anterior, nada). Os blocos do
  Resumo são cartões como os da montra; fotos das listas a 64px.
- **Marca no canto da foto** (ideia do «indicator»): «Falta XXL» sobre a foto do cartão da montra.
- **Alvos de 44px** no mínimo: pode ser ecrã tátil.
- O estado diz-se em palavras («Esgotado», «Em falta», «Parado há 142 dias»), com cor só quando há problema.
- **Ícones com palavra**: Remix a 18px na interface; as categorias de equipamento (capacete, casaco, luva,
  bota) têm ícones desenhados no mesmo traço em `src/componentes/icones.tsx`. Um ícone nunca vem sozinho
  numa ação, a não ser fechar.
- **Movimento** (biblioteca `motion`, regras da skill motion-design): Corporate na interface, curva
  `(0.2, 0, 0, 1)` de `movimento.tsx`, 150–350 ms; o que celebra (um número de stock que muda, o visto do
  aviso) pode saltar com mola. A montra entra em cascata curta (25 ms por mosaico, até 300 ms) e reordena-se
  a deslizar quando o stock muda; os indicadores dos filtros, dos separadores e de vender/repor deslizam; o
  detalhe entra da direita. Tudo respeita `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`).
