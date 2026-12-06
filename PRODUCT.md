# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React + TypeScript, sem servidor; dados de demonstração gerados e guardados no `localStorage`.
Gráficos em SVG próprio. (Proposto no plano e aprovado pelo utilizador.)

## Users

O dono e os vendedores de uma loja de motas e equipamento, ao balcão, num computador. Entre
clientes, registam vendas, dão entrada de encomendas e veem o que falta. Ao fim do dia ou da
semana, o dono vê o que vende e o que está parado.

## Product Purpose

Um protótipo de gestão de stock com poucos cliques: vender, receber, ver ruturas e fazer
inventário, mais um painel com os mais vendidos, o stock parado e a sazonalidade. O sucesso é a
equipa fazer uma venda em três cliques e o dono perceber num olhar o que encomendar e o que
escoar.

## Operating Context

- Uma loja só, um armazém.
- Três tipos de artigo: motas novas (unidade com nº de quadro), motas usadas (unidade única com
  ano e km) e equipamento (capacetes, casacos, luvas, botas, com variantes de tamanho e cor e
  muitas unidades).
- Uma mota vende-se como qualquer artigo: sem ficha de cliente e sem retoma.
- Ao balcão, a pesquisa por nome e o toque na foto são o gesto principal (sem leitor de código de barras).

## Capabilities and Constraints

- Fluxos: registar venda, receber encomenda, alertas de rutura (abaixo do mínimo), ajuste ou
  inventário.
- Estatísticas: os mais vendidos (unidades e €), o stock parado (dias sem venda e valor
  imobilizado) e a sazonalidade (por mês e por dia da semana, comparada com o período anterior).
- Fora do âmbito: faturação, clientes, retomas, várias lojas e margem.
- Língua: português de Portugal, valores em euros.

## Brand Commitments

Não tem marca própria nem usa as cores do site atual da loja. O utilizador pediu um aspeto
«intuitivo e profissional».

## Evidence on Hand

Não há dados reais. O catálogo, os preços e o histórico de vendas são inventados e verosímeis, e
estão assinalados como demonstração. Não se inventam afirmações comerciais.

## Product Principles

1. Cada tarefa do balcão faz-se em três cliques ou menos, e o teclado chega para tudo.
2. O painel responde a «o que encomendo?» e a «o que está parado?» antes de mostrar enfeites.
3. Uma mota e um par de luvas passam pelo mesmo fluxo; o que muda são os campos.
4. Os números são exatos e alinhados; um campo em branco é «desconhecido», não zero.
