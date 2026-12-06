import { useMemo, useState } from 'react';
import { RiSearchLine } from '@remixicon/react';
import { eur, procurar, stockParado, stockTotal } from '@/dados/motor';
import type { Artigo } from '@/dados/tipos';
import { useStock } from '@/estado';
import { CATEGORIAS } from '@/componentes/Montra';
import { cx, Foto, nomeCompleto, partes } from '@/componentes/ui';

type Filtro = 'tudo' | 'falta' | 'parado';

export function Stock({ abrirArtigo }: { abrirArtigo: (id: string) => void }) {
  const { estado } = useStock();
  const [filtro, setFiltro] = useState<Filtro>('tudo');
  const [cat, setCat] = useState('Tudo');
  const [q, setQ] = useState('');
  const parados = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of stockParado(estado)) m.set(p.artigo.id, Math.max(m.get(p.artigo.id) ?? 0, p.dias));
    return m;
  }, [estado]);
  const temFalta = (a: Artigo) => a.variantes.some((v) => v.stock < v.minimo);
  const nFalta = estado.artigos.filter(temFalta).length;

  const lista = useMemo(() => {
    const base = q.trim() ? procurar(estado, q).map((r) => r.artigo) : estado.artigos;
    return base
      .filter((a) => cat === 'Tudo' || (cat === 'Motas' ? a.tipo !== 'equip' : a.categoria === cat))
      .filter((a) => filtro === 'tudo' || (filtro === 'falta' ? temFalta(a) : parados.has(a.id)));
  }, [estado, q, cat, filtro, parados]);

  const FILTROS: [Filtro, string, number][] = [['tudo', 'Tudo', estado.artigos.length], ['falta', 'Em falta', nFalta], ['parado', 'Parado há +90 dias', parados.size]];

  return (
    <div className="mx-auto max-w-[1200px] px-8 pt-8 pb-16">
      <div className="mb-6 flex flex-wrap items-end gap-4">
        <div className="me-auto">
          <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Stock</h1>
          <p className="text-tinta-2">Carrega num artigo para ver os tamanhos e corrigir uma contagem.</p>
        </div>
        <label className="relative">
          <span className="sr-only">Procurar no stock</span>
          <RiSearchLine aria-hidden className="pointer-events-none absolute start-3.5 top-1/2 size-[18px] -translate-y-1/2 text-tinta-3" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Procurar artigo ou código"
            className="h-11 w-72 rounded-md border border-linha-forte bg-papel ps-10 pe-3 outline-none placeholder:text-tinta-3 focus:border-tinta focus-visible:outline-none" />
        </label>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <div className="flex rounded-lg border border-linha-forte p-0.5" role="group" aria-label="Mostrar">
          {FILTROS.map(([id, nome, n]) => (
            <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)}
              className={cx('h-10 rounded-md px-4 font-medium transition-colors', filtro === id ? 'bg-tinta text-papel' : 'text-tinta-2 hover:text-tinta')}>
              {nome} <span className={cx('num', filtro === id ? 'text-papel/70' : id === 'falta' && n > 0 ? 'text-falta' : 'text-tinta-3')}>{n}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1" role="group" aria-label="Categoria">
          {CATEGORIAS.map((c) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
              className={cx('h-10 rounded-md px-3 font-medium', cat === c ? 'bg-fundo-2 text-tinta' : 'text-tinta-2 hover:text-tinta')}>{c}</button>
          ))}
        </div>
      </div>

      <table className="w-full border-collapse text-start">
        <thead>
          <tr className="border-b border-linha-forte text-sm text-tinta-2">
            <th className="py-2.5 text-start font-medium">Artigo</th>
            <th className="py-2.5 text-start font-medium">Tamanhos e quantidades</th>
            <th className="py-2.5 text-end font-medium">Total</th>
            <th className="py-2.5 text-end font-medium">Preço</th>
            <th className="py-2.5 ps-6 text-start font-medium">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-linha">
          {lista.map((a) => {
            const falta = temFalta(a), parado = parados.get(a.id);
            return (
              <tr key={a.id} onClick={() => abrirArtigo(a.id)} className="cursor-pointer hover:bg-fundo">
                <td className="py-3 pe-4">
                  <button type="button" onClick={(e) => { e.stopPropagation(); abrirArtigo(a.id); }} className="flex items-center gap-3 text-start">
                    <Foto artigo={a} tamanho={48} />
                    <span>
                      <span className="block font-medium">{nomeCompleto(a)}</span>
                      <span className="block text-tinta-2">{a.tipo === 'equip' ? a.categoria : a.detalhe}</span>
                    </span>
                  </button>
                </td>
                <td className="py-3 pe-4">
                  <span className="flex flex-wrap gap-x-3 gap-y-1">
                    {a.variantes.map((v) => (
                      <span key={v.id} className="num whitespace-nowrap">
                        <span className="text-tinta-2">{a.tipo === 'equip' ? partes(v).tam : partes(v).tam.replace(/^Quadro .*/, 'Unidade')}</span>{' '}
                        <span className={cx('font-semibold', v.stock === 0 ? 'text-falta' : v.stock < v.minimo ? 'text-pouco' : '')}>{v.stock}</span>
                      </span>
                    ))}
                  </span>
                </td>
                <td className="num py-3 text-end font-semibold">{stockTotal(a)}</td>
                <td className="num py-3 text-end">{eur(a.preco)}</td>
                <td className="py-3 ps-6">
                  {falta ? <span className="inline-flex items-center gap-2 font-medium text-falta"><span aria-hidden className="size-2 rounded-full bg-falta" />Em falta</span>
                    : parado ? <span className="text-pouco">Parado há {parado} dias</span>
                    : <span className="text-tinta-3">Bem</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {lista.length === 0 && <p className="py-16 text-center text-tinta-2">Nada para mostrar com estes filtros.</p>}
    </div>
  );
}
