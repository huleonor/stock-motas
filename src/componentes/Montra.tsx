import { useEffect, useMemo, useRef, useState } from 'react';
import { RiSearchLine } from '@remixicon/react';
import { eur, procurar, stockParado, stockTotal } from '@/dados/motor';
import type { Artigo } from '@/dados/tipos';
import { useStock } from '@/estado';
import { cx, nomeCompleto, partes } from './ui';

export const CATEGORIAS = ['Tudo', 'Motas', 'Capacetes', 'Casacos', 'Luvas', 'Botas'] as const;
const naCategoria = (a: Artigo, c: string) => c === 'Tudo' || (c === 'Motas' ? a.tipo !== 'equip' : a.categoria === c);

export type Filtro = 'tudo' | 'falta' | 'parado';
export type Acao = 'venda' | 'repor';
const emFalta = (a: Artigo) => a.variantes.filter((v) => v.stock < v.minimo);

/**
 * A montra do Stock: procura (lê o código de barras), categorias, filtros e as fotos,
 * do artigo com menos stock para o que tem mais. Tocar num artigo abre-o à direita.
 */
export function Montra({ aberto, onAbrir, filtroInicial }: {
  aberto: string | null;
  onAbrir: (id: string, varianteId?: string, acao?: Acao) => void;
  filtroInicial?: Filtro;
}) {
  const { estado } = useStock();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('Tudo');
  const [filtro, setFiltro] = useState<Filtro>(filtroInicial ?? 'tudo');
  const procura = useRef<HTMLInputElement>(null);

  useEffect(() => { procura.current?.focus(); }, []);
  useEffect(() => { if (filtroInicial) setFiltro(filtroInicial); }, [filtroInicial]);

  const parados = useMemo(() => new Set(stockParado(estado).map((p) => p.artigo.id)), [estado]);
  const nFalta = useMemo(() => estado.artigos.filter((a) => emFalta(a).length > 0).length, [estado]);

  const lista = useMemo(() => {
    const base = q.trim() ? procurar(estado, q).map((r) => r.artigo) : estado.artigos;
    return base
      .filter((a) => naCategoria(a, cat))
      .filter((a) => filtro === 'tudo' || (filtro === 'falta' ? emFalta(a).length > 0 : parados.has(a.id)))
      .sort((x, y) => stockTotal(x) - stockTotal(y) || emFalta(y).length - emFalta(x).length || nomeCompleto(x).localeCompare(nomeCompleto(y)));
  }, [estado, q, cat, filtro, parados]);

  // leitor de código de barras: escreve o código e carrega Enter → abre o artigo com o tamanho, pronto a vender
  const enter = () => {
    const r = procurar(estado, q);
    if (r.length === 1 && r[0].variante) { onAbrir(r[0].artigo.id, r[0].variante.id, 'venda'); setQ(''); }
    else if (lista.length === 1) onAbrir(lista[0].id);
  };

  const FILTROS: [Filtro, string, number][] = [['tudo', 'Tudo', estado.artigos.length], ['falta', 'Em falta', nFalta], ['parado', 'Parado há +90 dias', parados.size]];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="sticky top-16 z-10 -mx-8 -mt-6 flex flex-col gap-3 border-b border-linha bg-papel px-8 pt-6 pb-3">
        <label className="relative block">
          <span className="sr-only">Procurar artigo ou ler código de barras</span>
          <RiSearchLine aria-hidden className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-tinta-3" />
          <input
            ref={procura}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); enter(); } if (e.key === 'Escape') setQ(''); }}
            placeholder="Procurar artigo ou ler o código de barras"
            className="h-13 w-full rounded-lg border border-linha-forte bg-papel ps-12 pe-4 text-[17px] outline-none placeholder:text-tinta-3 focus:border-tinta focus-visible:outline-none"
          />
        </label>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex rounded-lg border border-linha-forte p-0.5" role="group" aria-label="Mostrar">
            {FILTROS.map(([id, nome, n]) => (
              <button key={id} type="button" aria-pressed={filtro === id} onClick={() => setFiltro(id)}
                className={cx('h-10 rounded-md px-3.5 font-medium transition-colors', filtro === id ? 'bg-tinta text-papel' : 'text-tinta-2 hover:text-tinta')}>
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
        <p className="text-sm text-tinta-3">Do que tem menos stock para o que tem mais.</p>
      </div>

      {lista.length === 0 ? (
        <p className="py-16 text-center text-tinta-2">Nada encontrado{q ? ` para «${q}»` : ''}. Experimenta outra palavra, a categoria «Tudo» ou o filtro «Tudo».</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(168px,1fr))] gap-x-4 gap-y-6">
          {lista.map((a) => <li key={a.id}><Mosaico artigo={a} aberto={aberto === a.id} onClick={() => onAbrir(a.id)} /></li>)}
        </ul>
      )}
    </div>
  );
}

function Mosaico({ artigo: a, aberto, onClick }: { artigo: Artigo; aberto: boolean; onClick: () => void }) {
  const total = stockTotal(a);
  const falta = emFalta(a);
  const mota = a.tipo !== 'equip';
  return (
    <button type="button" onClick={onClick} aria-pressed={aberto}
      className={cx('group flex w-full flex-col gap-2.5 rounded-xl p-1.5 text-start outline-offset-0 transition-colors',
        aberto ? 'bg-fundo ring-2 ring-tinta' : 'hover:bg-fundo')}>
      <span className="relative block aspect-square w-full overflow-hidden rounded-lg bg-fundo-2">
        <img src={a.foto} alt="" className={cx('size-full object-cover', total === 0 && 'opacity-50 grayscale')} />
      </span>
      <span className="flex flex-col gap-0.5 px-1 pb-1">
        <span className="flex items-baseline gap-1.5">
          <span className={cx('num text-2xl leading-none font-semibold tracking-[-0.02em]', total === 0 && 'text-falta')}>{total}</span>
          <span className={cx('text-sm', total === 0 ? 'font-medium text-falta' : 'text-tinta-2')}>{total === 0 ? 'esgotado' : 'em stock'}</span>
        </span>
        {falta.length > 0 && total > 0 && (
          <span className="truncate text-sm font-medium text-falta">
            {mota ? `Falta ${falta.length === 1 ? partes(falta[0]).tam : `${falta.length} cores`}` : `Falta ${falta.map((v) => partes(v).tam).join(', ')}`}
          </span>
        )}
        <span className="mt-1 line-clamp-2 leading-snug font-medium">{nomeCompleto(a)}</span>
        <span className="num text-sm text-tinta-3">{eur(a.preco)}</span>
      </span>
    </button>
  );
}
