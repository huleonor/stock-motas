import { describe, expect, it } from 'vitest';
import { gerarEstado } from './catalogo';
import { aplicarContagem, emRisco, maisVendidos, movimentar, porMes, procurar, ruturas, stockParado } from './motor';

const HOJE = new Date('2026-12-06T12:00:00');
const base = () => gerarEstado(HOJE);
const variante = (e: ReturnType<typeof base>, nome: string, rotulo: string) => {
  const a = e.artigos.find((x) => x.nome === nome)!;
  return { a, v: a.variantes.find((x) => x.rotulo === rotulo)! };
};

describe('motor do stock', () => {
  it('o catálogo de demonstração é sempre o mesmo', () => {
    expect(base().movimentos.length).toBe(gerarEstado(HOJE).movimentos.length);
  });

  it('vender baixa o stock e regista a venda', () => {
    const e = base();
    const { a, v } = variante(e, 'Capacete i71', 'L · Preto mate');
    const d = movimentar(e, 'venda', [{ artigoId: a.id, varianteId: v.id, qtd: 2 }], HOJE);
    expect(variante(d, 'Capacete i71', 'L · Preto mate').v.stock).toBe(v.stock - 2);
    expect(d.movimentos.at(-1)).toMatchObject({ tipo: 'venda', qtd: -2, preco: a.preco });
  });

  it('não se vende o que não há', () => {
    const e = base();
    const { a, v } = variante(e, 'Capacete i71', 'M · Preto mate');
    expect(v.stock).toBe(0);
    const d = movimentar(e, 'venda', [{ artigoId: a.id, varianteId: v.id, qtd: 1 }], HOJE);
    expect(d).toBe(e);
  });

  it('receber encomenda tira da lista de ruturas', () => {
    const e = base();
    const { a, v } = variante(e, 'Capacete i71', 'M · Preto mate');
    expect(ruturas(e).some((r) => r.variante.id === v.id)).toBe(true);
    const d = movimentar(e, 'entrada', [{ artigoId: a.id, varianteId: v.id, qtd: 3 }], HOJE);
    expect(ruturas(d).some((r) => r.variante.id === v.id)).toBe(false);
  });

  it('as ruturas começam pelas que estão a zero', () => {
    const r = ruturas(base());
    expect(r[0].variante.stock).toBe(0);
  });

  it('o inventário grava só as diferenças', () => {
    const e = base();
    const { v } = variante(e, 'Botas Street 3 WP', '41 · Preto');
    const outro = variante(e, 'Botas Street 3 WP', '42 · Preto').v;
    const d = aplicarContagem(e, { [v.id]: v.stock - 1, [outro.id]: outro.stock }, HOJE);
    expect(d.movimentos.length).toBe(e.movimentos.length + 1);
    expect(d.movimentos.at(-1)).toMatchObject({ tipo: 'ajuste', qtd: -1 });
  });

  it('as luvas SP-8 são das mais vendidas', () => {
    const top = maisVendidos(base(), 30, 'un', HOJE).slice(0, 3).map((t) => t.artigo.nome);
    expect(top).toContain('Luvas SP-8 v3');
  });

  it('o stock parado mostra o casaco XXL e as usadas antigas, e não as vendidas', () => {
    const p = stockParado(base(), 90, HOJE).map((x) => `${x.artigo.nome}|${x.variante.rotulo}`);
    expect(p).toContain('Casaco Tornado 3|XXL · Areia');
    expect(p.some((x) => x.startsWith('SV650'))).toBe(true);
    expect(p.some((x) => x.startsWith('MT-07 · 2019'))).toBe(false);
  });

  it('a sazonalidade tem 12 meses e o verão vende mais que o inverno', () => {
    const m = porMes(base(), HOJE);
    expect(m).toHaveLength(12);
    const jun = m.find((x) => x.rotulo === 'jun')!, jan = m.find((x) => x.rotulo === 'jan')!;
    expect(jun.atual).toBeGreaterThan(jan.atual);
  });

  it('procura pelo código de barras devolve a variante exata', () => {
    const e = base();
    const { v } = variante(e, 'Luvas SP-8 v3', 'L · Preto');
    expect(procurar(e, v.codigo)[0].variante?.id).toBe(v.id);
    expect(procurar(e, 'alpinestars luvas').length).toBeGreaterThan(0);
  });
});

describe('anular', () => {
  it('o motor não muda o estado que recebe: o estado de antes serve para anular', () => {
    const antes = gerarEstado(HOJE);
    const copia = JSON.stringify(antes);
    const a = antes.artigos.find((x) => x.variantes.some((v) => v.stock > 0))!;
    const v = a.variantes.find((x) => x.stock > 0)!;
    const depois = movimentar(antes, 'venda', [{ artigoId: a.id, varianteId: v.id, qtd: 1 }], HOJE);
    expect(depois).not.toBe(antes);
    expect(JSON.stringify(antes)).toBe(copia);
  });
  it('em risco: vende depressa e ainda não está em rutura; sem vendas não entra', () => {
    const e = base();
    const { a, v } = variante(e, 'Capacete i71', 'L · Preto mate');
    const semVendas = { ...e, movimentos: e.movimentos.filter((m) => m.varianteId !== v.id) };
    expect(emRisco(semVendas, HOJE).some((r) => r.variante.id === v.id)).toBe(false);
    const dia = (n: number) => new Date(HOJE.getTime() - n * 86400000).toISOString();
    const rapido = { ...semVendas, movimentos: [...semVendas.movimentos, ...[1, 2, 3, 5, 7, 9, 11, 14, 17, 20, 23, 26].map((n, i) => ({ id: `t${i}`, data: dia(n), tipo: 'venda' as const, artigoId: a.id, varianteId: v.id, qtd: -1, preco: a.preco }))] };
    const r = emRisco(rapido, HOJE).find((x) => x.variante.id === v.id);
    expect(v.stock).toBeGreaterThanOrEqual(v.minimo);
    expect(r?.diasCobertura).toBeCloseTo(v.stock / (12 / 30));
    for (const x of emRisco(e, HOJE)) expect(ruturas(e).some((f) => f.variante.id === x.variante.id)).toBe(false);
  });
});
