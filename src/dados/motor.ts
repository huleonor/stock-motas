// O motor do stock: funções puras sobre o Estado. Sem React, para se testar.
import type { Artigo, Estado, Movimento, TipoMovimento, Variante } from './tipos';

const DIA = 86400000;

export interface Linha {
  artigoId: string;
  varianteId: string;
  qtd: number;
}

function novoId() {
  return `m${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

/** Aplica movimentos (venda, entrada ou ajuste) e devolve um estado novo. */
export function movimentar(estado: Estado, tipo: TipoMovimento, linhas: Linha[], agora = new Date(), nota?: string): Estado {
  const porVar = new Map<string, number>();
  for (const l of linhas) {
    if (!Number.isFinite(l.qtd) || l.qtd === 0) continue;
    porVar.set(l.varianteId, (porVar.get(l.varianteId) ?? 0) + l.qtd);
  }
  if (porVar.size === 0) return estado;
  const novos: Movimento[] = [];
  const artigos = estado.artigos.map((a) => {
    if (!a.variantes.some((v) => porVar.has(v.id))) return a;
    return {
      ...a,
      variantes: a.variantes.map((v) => {
        const q = porVar.get(v.id);
        if (q === undefined) return v;
        // venda: q é quantidade vendida (positiva); entrada: positiva; ajuste: diferença com sinal
        const delta = tipo === 'venda' ? -Math.min(q, v.stock) : q;
        if (delta === 0) return v;
        novos.push({ id: novoId(), data: agora.toISOString(), tipo, artigoId: a.id, varianteId: v.id, qtd: delta, preco: tipo === 'venda' ? a.preco : undefined, nota });
        return { ...v, stock: Math.max(0, v.stock + delta) };
      }),
    };
  });
  if (novos.length === 0) return estado;
  return { artigos, movimentos: [...estado.movimentos, ...novos] };
}

/** Inventário: recebe contagens e grava a diferença como ajuste. */
export function aplicarContagem(estado: Estado, contagens: Record<string, number>, agora = new Date()): Estado {
  const linhas: Linha[] = [];
  for (const a of estado.artigos) for (const v of a.variantes) {
    const c = contagens[v.id];
    if (c === undefined || c === v.stock) continue;
    linhas.push({ artigoId: a.id, varianteId: v.id, qtd: c - v.stock });
  }
  return movimentar(estado, 'ajuste', linhas, agora, 'Inventário');
}

export interface Rutura { artigo: Artigo; variante: Variante; falta: number }

/** Variantes abaixo do mínimo, primeiro as que estão a zero. */
export function ruturas(estado: Estado): Rutura[] {
  const out: Rutura[] = [];
  for (const a of estado.artigos) for (const v of a.variantes) {
    if (v.minimo > 0 && v.stock < v.minimo) out.push({ artigo: a, variante: v, falta: v.minimo - v.stock });
  }
  return out.sort((x, y) => x.variante.stock - y.variante.stock || y.falta - x.falta);
}

export interface Risco { artigo: Artigo; variante: Variante; diasCobertura: number }

/**
 * Em risco de rutura: ainda não estão abaixo do mínimo, mas ao ritmo de venda dos últimos `dias`
 * o stock acaba em menos de `horizonte` dias. Sem vendas não há ritmo, e não entra.
 */
export function emRisco(estado: Estado, agora = new Date(), dias = 30, horizonte = 14): Risco[] {
  const fim = agora.getTime(), ini = fim - dias * DIA;
  const vendido = new Map<string, number>();
  for (const m of estado.movimentos) {
    if (m.tipo !== 'venda') continue;
    const t = +new Date(m.data);
    if (t >= ini && t < fim) vendido.set(m.varianteId, (vendido.get(m.varianteId) ?? 0) - m.qtd);
  }
  const out: Risco[] = [];
  for (const a of estado.artigos) for (const v of a.variantes) {
    const un = vendido.get(v.id) ?? 0;
    if (un <= 0 || v.stock === 0 || v.stock < v.minimo) continue;
    const diasCobertura = v.stock / (un / dias);
    if (diasCobertura < horizonte) out.push({ artigo: a, variante: v, diasCobertura });
  }
  return out.sort((x, y) => x.diasCobertura - y.diasCobertura);
}

function vendasEntre(estado: Estado, desde: number, ate: number) {
  return estado.movimentos.filter((m) => m.tipo === 'venda' && +new Date(m.data) >= desde && +new Date(m.data) < ate);
}

const somaEur = (ms: Movimento[]) => ms.reduce((s, m) => s + -m.qtd * (m.preco ?? 0), 0);
const somaUn = (ms: Movimento[]) => ms.reduce((s, m) => s + -m.qtd, 0);

function inicioDoDia(d: Date) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

export interface Periodo { eur: number; un: number; anteriorEur: number; serie: number[] }

/** Vendas de um período que acaba agora, com o período anterior e a série diária. */
export function periodo(estado: Estado, dias: number, agora = new Date()): Periodo {
  const fim = agora.getTime();
  const ini = dias === 1 ? inicioDoDia(agora).getTime() : fim - dias * DIA;
  const atual = vendasEntre(estado, ini, fim);
  const ant = vendasEntre(estado, ini - (dias === 1 ? 7 * DIA : dias * DIA), fim - (dias === 1 ? 7 * DIA : dias * DIA));
  const passo = dias === 1 ? DIA : (dias * DIA) / 7;
  const serie = Array.from({ length: 7 }, (_, i) => {
    const a = dias === 1 ? ini - (6 - i) * DIA : ini + i * passo;
    return somaEur(vendasEntre(estado, a, a + passo));
  });
  return { eur: somaEur(atual), un: somaUn(atual), anteriorEur: somaEur(ant), serie };
}

export interface Vendido { artigo: Artigo; un: number; eur: number; unAnt: number }

/** Os mais vendidos nos últimos `dias`, por unidades ou por faturação. */
export function maisVendidos(estado: Estado, dias = 30, por: 'un' | 'eur' = 'un', agora = new Date(), tipo?: Artigo['tipo']): Vendido[] {
  const fim = agora.getTime(), ini = fim - dias * DIA;
  const acc = new Map<string, Vendido>();
  for (const a of estado.artigos) if (!tipo || a.tipo === tipo) acc.set(a.id, { artigo: a, un: 0, eur: 0, unAnt: 0 });
  for (const m of estado.movimentos) {
    if (m.tipo !== 'venda') continue;
    const t = +new Date(m.data), v = acc.get(m.artigoId);
    if (!v) continue;
    if (t >= ini && t < fim) { v.un += -m.qtd; v.eur += -m.qtd * (m.preco ?? 0); }
    else if (t >= ini - dias * DIA && t < ini) v.unAnt += -m.qtd;
  }
  return [...acc.values()].filter((v) => v.un > 0).sort((x, y) => y[por] - x[por] || y.eur - x.eur);
}

export interface Parado { artigo: Artigo; variante: Variante; dias: number; valor: number }

/** Variantes com stock e sem vendas há mais de `limite` dias (conta desde a última venda ou entrada). */
export function stockParado(estado: Estado, limite = 90, agora = new Date()): Parado[] {
  const ultimo = new Map<string, number>();
  for (const m of estado.movimentos) {
    if (m.tipo === 'ajuste') continue;
    const t = +new Date(m.data);
    if (t > (ultimo.get(m.varianteId) ?? 0)) ultimo.set(m.varianteId, t);
  }
  const out: Parado[] = [];
  for (const a of estado.artigos) for (const v of a.variantes) {
    if (v.stock <= 0) continue;
    const u = ultimo.get(v.id);
    if (u === undefined) continue; // desconhecido não é parado
    const dias = Math.floor((agora.getTime() - u) / DIA);
    if (dias > limite) out.push({ artigo: a, variante: v, dias, valor: v.stock * a.custo });
  }
  return out.sort((x, y) => y.valor - x.valor);
}

export interface Mes { rotulo: string; atual: number; anterior: number }

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Faturação dos últimos 12 meses (o atual incluído) e do mesmo mês no ano anterior. */
export function porMes(estado: Estado, agora = new Date()): Mes[] {
  const out: Mes[] = [];
  for (let i = 11; i >= 0; i--) {
    const ini = new Date(agora.getFullYear(), agora.getMonth() - i, 1);
    const fim = new Date(agora.getFullYear(), agora.getMonth() - i + 1, 1);
    const iniA = new Date(ini.getFullYear() - 1, ini.getMonth(), 1);
    const fimA = new Date(ini.getFullYear() - 1, ini.getMonth() + 1, 1);
    out.push({
      rotulo: MESES[ini.getMonth()],
      atual: somaEur(vendasEntre(estado, +ini, Math.min(+fim, agora.getTime()))),
      anterior: somaEur(vendasEntre(estado, +iniA, +fimA)),
    });
  }
  return out;
}

/** Média de faturação por dia da semana (seg..sáb; domingo fechado → null) nos últimos `dias`. */
export function porDiaSemana(estado: Estado, dias = 90, agora = new Date()): { dia: string; media: number | null }[] {
  const nomes = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  const soma = Array(7).fill(0), n = Array(7).fill(0);
  const ini = inicioDoDia(new Date(agora.getTime() - dias * DIA));
  for (let d = new Date(ini); d < inicioDoDia(agora); d.setDate(d.getDate() + 1)) n[d.getDay()]++;
  for (const m of vendasEntre(estado, +ini, +inicioDoDia(agora))) soma[new Date(m.data).getDay()] += -m.qtd * (m.preco ?? 0);
  return [1, 2, 3, 4, 5, 6, 0].map((i) => ({ dia: nomes[i], media: soma[i] > 0 ? soma[i] / n[i] : null }));
}

export function valorEmStock(estado: Estado) {
  let eur = 0, motas = 0, equip = 0;
  for (const a of estado.artigos) for (const v of a.variantes) {
    eur += v.stock * a.custo;
    if (a.tipo === 'equip') equip += v.stock; else motas += v.stock;
  }
  return { eur, motas, equip };
}

export function stockTotal(a: Artigo) { return a.variantes.reduce((s, v) => s + v.stock, 0); }

/** Procura por nome, marca, referência ou código de barras (exato). */
export function procurar(estado: Estado, q: string): { artigo: Artigo; variante?: Variante }[] {
  const t = q.trim().toLowerCase();
  if (!t) return [];
  for (const a of estado.artigos) for (const v of a.variantes) {
    if (v.codigo === t || v.ref.toLowerCase() === t) return [{ artigo: a, variante: v }];
  }
  const palavras = t.normalize('NFD').replace(/[̀-ͯ]/g, '').split(/\s+/);
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  return estado.artigos
    .filter((a) => palavras.every((p) => norm(`${a.marca} ${a.nome} ${a.categoria} ${a.detalhe}`).includes(p)))
    .map((artigo) => ({ artigo }));
}

export const eur = (v: number) => `${Math.round(v).toLocaleString('pt-PT', { useGrouping: 'always' } as Intl.NumberFormatOptions)} €`;
export const delta = (atual: number, ant: number) => (ant > 0 ? Math.round(((atual - ant) / ant) * 100) : null);
