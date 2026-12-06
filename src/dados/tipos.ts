export type Tipo = 'nova' | 'usada' | 'equip';

export interface Variante {
  id: string;
  /** «M · Preto mate», «43», «Vermelho» ou o nº de quadro de uma usada */
  rotulo: string;
  ref: string;
  /** código de barras (EAN-13) */
  codigo: string;
  stock: number;
  minimo: number;
}

export interface Artigo {
  id: string;
  tipo: Tipo;
  marca: string;
  nome: string;
  categoria: string;
  /** detalhe curto: «689 cc», «2019 · 22 100 km» */
  detalhe: string;
  preco: number;
  custo: number;
  foto: string;
  fornecedor: string;
  variantes: Variante[];
}

export type TipoMovimento = 'venda' | 'entrada' | 'ajuste';

export interface Movimento {
  id: string;
  /** ISO, data e hora */
  data: string;
  tipo: TipoMovimento;
  artigoId: string;
  varianteId: string;
  /** positivo entra, negativo sai */
  qtd: number;
  /** preço unitário de venda (só nas vendas) */
  preco?: number;
  nota?: string;
}

export interface Estado {
  artigos: Artigo[];
  movimentos: Movimento[];
}

export const NOME_TIPO: Record<Tipo, string> = {
  nova: 'Mota nova',
  usada: 'Mota usada',
  equip: 'Equipamento',
};
