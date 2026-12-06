import { useEffect, useMemo, useRef, useState } from 'react';
import { RiSearchLine } from '@remixicon/react';
import { eur, procurar, stockTotal } from '@/dados/motor';
import type { Artigo, Variante } from '@/dados/tipos';
import { useStock } from '@/estado';
import { cx, Janela, nomeCompleto, partes } from './ui';

export type Modo = 'vender' | 'receber';

export const CATEGORIAS = ['Tudo', 'Motas', 'Capacetes', 'Casacos', 'Luvas', 'Botas'] as const;
const naCategoria = (a: Artigo, c: string) => c === 'Tudo' || (c === 'Motas' ? a.tipo !== 'equip' : a.categoria === c);

/**
 * O lado esquerdo de Vender e de Receber: procura, categorias e a montra com fotos.
 * Tocar num artigo abre «Escolhe o tamanho»; com um só tamanho possível, entra logo.
 */
export function Montra({ modo, onEscolher, abrir }: { modo: Modo; onEscolher: (a: Artigo, v: Variante) => void; abrir?: string | null }) {
  const { estado } = useStock();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('Tudo');
  const [aberto, setAberto] = useState<string | null>(null);
  const procura = useRef<HTMLInputElement>(null);
  const artigoAberto = estado.artigos.find((a) => a.id === aberto) ?? null;

  useEffect(() => { procura.current?.focus(); }, []);
  useEffect(() => { if (abrir) tocar(abrir); /* vindo do Stock: «Vender» este artigo */ }, [abrir]); // eslint-disable-line react-hooks/exhaustive-deps

  const lista = useMemo(() => {
    const base = q.trim() ? procurar(estado, q).map((r) => r.artigo) : estado.artigos;
    return base.filter((a) => naCategoria(a, cat));
  }, [estado, q, cat]);

  const possiveis = (a: Artigo) => (modo === 'vender' ? a.variantes.filter((v) => v.stock > 0) : a.variantes);

  function tocar(id: string) {
    const a = estado.artigos.find((x) => x.id === id);
    if (!a) return;
    const p = possiveis(a);
    if (p.length === 0) return;
    if (a.variantes.length === 1 && p.length === 1) { escolher(a, p[0]); return; }
    setAberto(a.id);
  }
  function escolher(a: Artigo, v: Variante) {
    onEscolher(a, v);
    setAberto(null);
    setQ('');
    procura.current?.focus();
  }

  // leitor de código de barras: escreve o código e carrega Enter
  const enter = () => {
    const r = procurar(estado, q);
    if (r.length === 1 && r[0].variante) {
      const { artigo, variante } = r[0];
      if (modo === 'receber' || variante.stock > 0) escolher(artigo, variante);
    } else if (lista.length === 1) tocar(lista[0].id);
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="sticky top-16 z-10 -mx-8 -mt-6 flex flex-col gap-3 border-b border-transparent bg-papel/95 px-8 pt-6 pb-3 backdrop-blur-sm">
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

      <div className="flex flex-wrap gap-2" role="group" aria-label="Categoria">
        {CATEGORIAS.map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
            className={cx('h-10 rounded-full border px-4 font-medium transition-colors',
              cat === c ? 'border-tinta bg-tinta text-papel' : 'border-linha-forte bg-papel text-tinta-2 hover:border-tinta-3 hover:text-tinta')}>
            {c}
          </button>
        ))}
      </div>
      </div>

      {lista.length === 0 ? (
        <p className="py-16 text-center text-tinta-2">Nada encontrado{q ? ` para «${q}»` : ''}. Experimenta outra palavra ou a categoria «Tudo».</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(176px,1fr))] gap-x-4 gap-y-6">
          {lista.map((a) => <li key={a.id}><Mosaico artigo={a} modo={modo} onClick={() => tocar(a.id)} /></li>)}
        </ul>
      )}

      <Janela
        aberta={!!artigoAberto}
        fechar={() => setAberto(null)}
        titulo={artigoAberto ? nomeCompleto(artigoAberto) : ''}
        sub={artigoAberto && `${eur(artigoAberto.preco)} · ${modo === 'vender' ? (artigoAberto.tipo === 'equip' ? 'escolhe o tamanho' : 'escolhe a unidade') : 'que tamanho chegou?'}`}
      >
        {artigoAberto && <EscolherTamanho artigo={artigoAberto} modo={modo} onEscolher={(v) => escolher(artigoAberto, v)} />}
      </Janela>
    </div>
  );
}

function Mosaico({ artigo: a, modo, onClick }: { artigo: Artigo; modo: Modo; onClick: () => void }) {
  const total = stockTotal(a);
  const esgotado = modo === 'vender' && total === 0;
  const emFalta = a.variantes.filter((v) => v.stock < v.minimo);
  return (
    <button type="button" onClick={onClick} disabled={esgotado}
      className="group flex w-full flex-col gap-2.5 rounded-lg text-start disabled:cursor-not-allowed">
      <span className="relative block aspect-square w-full overflow-hidden rounded-lg bg-fundo-2">
        <img src={a.foto} alt="" className={cx('size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]', esgotado && 'opacity-40 grayscale')} />
      </span>
      <span className="flex flex-col gap-0.5 px-0.5">
        <span className="line-clamp-2 font-medium leading-snug group-hover:underline group-hover:underline-offset-2">{nomeCompleto(a)}</span>
        <span className="num font-semibold">{eur(a.preco)}</span>
        {esgotado ? (
          <span className="font-medium text-falta">Esgotado</span>
        ) : modo === 'receber' && emFalta.length > 0 ? (
          <span className="font-medium text-falta">Em falta: {emFalta.map((v) => partes(v).tam).join(', ')}</span>
        ) : (
          <span className="num text-tinta-3">{total} em stock</span>
        )}
      </span>
    </button>
  );
}

function EscolherTamanho({ artigo, modo, onEscolher }: { artigo: Artigo; modo: Modo; onEscolher: (v: Variante) => void }) {
  const varias = new Set(artigo.variantes.map((v) => partes(v).resto)).size > 1;
  const mota = artigo.tipo !== 'equip';
  return (
    <ul className={cx('grid gap-2', mota ? 'grid-cols-1' : 'grid-cols-3')}>
      {artigo.variantes.map((v) => {
        const { tam, resto } = partes(v);
        const off = modo === 'vender' && v.stock === 0;
        const falta = v.stock < v.minimo;
        return (
          <li key={v.id}>
            <button type="button" disabled={off} onClick={() => onEscolher(v)}
              className={cx('flex w-full flex-col items-start rounded-lg border px-4 py-3 text-start transition-colors',
                off ? 'cursor-not-allowed border-linha bg-fundo text-tinta-3' : 'border-linha-forte hover:border-tinta hover:bg-fundo')}>
              <span className={cx('font-semibold', mota ? 'text-base' : 'text-xl', off && 'line-through')}>{tam}</span>
              {varias && resto && <span className="text-tinta-2">{resto}</span>}
              <span className={cx('num mt-0.5 text-sm', v.stock === 0 ? 'text-falta' : falta && modo === 'receber' ? 'text-pouco' : 'text-tinta-3')}>
                {v.stock === 0 ? 'Esgotado' : `${v.stock} em stock`}{modo === 'receber' && falta ? ` · mín. ${v.minimo}` : ''}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
