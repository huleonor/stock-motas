import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RiAlertLine, RiArrowDownSLine, RiCheckLine, RiFilter3Line, RiHourglassLine, RiLayoutGridLine, RiSearchLine } from '@remixicon/react';
import { procurar, stockParado, stockTotal } from '@/dados/motor';
import type { Artigo } from '@/dados/tipos';
import { useStock } from '@/estado';
import { ICONE_CATEGORIA } from './icones';
import { CURVA, NumeroStock } from './movimento';
import { cx, nomeCompleto, partes } from './ui';

export const CATEGORIAS = ['Tudo', 'Motas', 'Capacetes', 'Casacos', 'Luvas', 'Botas'] as const;
/** Quantos artigos por linha no ecrã largo; fica guardado no browser. */
export type Grelha = 4 | 5 | 6;
const GRELHAS: Grelha[] = [4, 5, 6];
const CHAVE_GRELHA = 'stock-motas:grelha';
const COLUNAS: Record<Grelha, string> = {
  4: 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5',
  5: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4',
  6: 'grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3',
};
const NOME_GRELHA: Record<Grelha, string> = { 4: 'Grelha grande', 5: 'Grelha média', 6: 'Grelha pequena' };
/** n × n quadradinhos: 2 para a grande, 3 para a média, 4 para a pequena. */
function IconeGrelha({ n }: { n: number }) {
  const t = 16, gap = n > 3 ? 1.5 : 2, l = (t - gap * (n - 1)) / n;
  return (
    <svg aria-hidden viewBox={`0 0 ${t} ${t}`} className="relative size-4" fill="currentColor">
      {Array.from({ length: n * n }, (_, i) => (
        <rect key={i} x={(i % n) * (l + gap)} y={Math.floor(i / n) * (l + gap)} width={l} height={l} rx={n > 3 ? 0.6 : 1} />
      ))}
    </svg>
  );
}
function lerGrelha(): Grelha {
  const n = Number(localStorage.getItem(CHAVE_GRELHA));
  return GRELHAS.includes(n as Grelha) ? (n as Grelha) : 5;
}

const naCategoria = (a: Artigo, c: string) => c === 'Tudo' || (c === 'Motas' ? a.tipo !== 'equip' : a.categoria === c);

export type Filtro = 'tudo' | 'falta' | 'parado';
export type Acao = 'venda' | 'repor';
const emFalta = (a: Artigo) => a.variantes.filter((v) => v.stock < v.minimo);

/**
 * A montra do Stock: procura, filtros e as fotos,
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
  const porCat = useMemo(() => Object.fromEntries(CATEGORIAS.map((c) => [c, estado.artigos.filter((a) => naCategoria(a, c)).length])), [estado]);

  const lista = useMemo(() => {
    const base = q.trim() ? procurar(estado, q).map((r) => r.artigo) : estado.artigos;
    return base
      .filter((a) => naCategoria(a, cat))
      .filter((a) => filtro === 'tudo' || (filtro === 'falta' ? emFalta(a).length > 0 : parados.has(a.id)))
      .sort((x, y) => stockTotal(x) - stockTotal(y) || emFalta(y).length - emFalta(x).length || nomeCompleto(x).localeCompare(nomeCompleto(y)));
  }, [estado, q, cat, filtro, parados]);

  // Enter com um só resultado abre-o
  const enter = () => { if (lista.length === 1) onAbrir(lista[0].id); };

  const FILTROS: [Filtro, string, number, typeof RiAlertLine][] = [
    ['tudo', 'Tudo', estado.artigos.length, RiLayoutGridLine],
    ['falta', 'Em falta', nFalta, RiAlertLine],
    ['parado', 'Parado', parados.size, RiHourglassLine],
  ];
  // a montra volta a entrar (em cascata) quando muda o que se está a ver
  const vista = `${cat}|${filtro}|${q.trim()}`;
  const [grelha, setGrelhaEstado] = useState<Grelha>(lerGrelha);
  const setGrelha = (g: Grelha) => { setGrelhaEstado(g); localStorage.setItem(CHAVE_GRELHA, String(g)); };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div className="sticky top-16 z-10 -mx-8 -mt-6 flex flex-col gap-3 border-b border-linha bg-papel px-8 pt-6 pb-3">
        <label className="group relative block">
          <span className="sr-only">Procurar artigo</span>
          <RiSearchLine aria-hidden className="pointer-events-none absolute start-4 top-1/2 size-5 -translate-y-1/2 text-tinta-3 transition-colors group-focus-within:text-tinta" />
          <input
            ref={procura}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); enter(); } if (e.key === 'Escape') setQ(''); }}
            placeholder="Procurar artigo"
            className="h-13 w-full rounded-lg border border-linha-forte bg-papel ps-12 pe-4 text-[17px] outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-tinta-3 focus:border-tinta focus:shadow-[0_0_0_4px_rgb(27_26_24/0.06)] focus-visible:outline-none"
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex rounded-lg border border-linha-forte p-0.5" role="group" aria-label="Mostrar">
            {FILTROS.map(([id, nome, n, I]) => {
              const ativo = filtro === id;
              return (
                <button key={id} type="button" aria-pressed={ativo} onClick={() => setFiltro(id)}
                  className={cx('relative inline-flex h-10 items-center gap-1.5 rounded-md px-3 font-medium transition-colors duration-150', ativo ? 'text-papel' : 'text-tinta-2 hover:text-tinta')}>
                  {ativo && <motion.span layoutId="filtro-ativo" className="absolute inset-0 rounded-md bg-tinta" transition={{ duration: 0.28, ease: CURVA }} />}
                  <I aria-hidden className={cx('relative size-[18px]', !ativo && id === 'falta' && n > 0 && 'text-falta')} />
                  <span className="relative">{nome}</span>
                  <span className={cx('num relative', ativo ? 'text-papel/70' : id === 'falta' && n > 0 ? 'text-falta' : 'text-tinta-3')}>{n}</span>
                </button>
              );
            })}
          </div>
          <FiltroCategoria valor={cat} onChange={setCat} contagens={porCat} />
          <div className="relative ms-auto flex rounded-lg border border-linha-forte p-0.5" role="group" aria-label="Tamanho da grelha">
            {GRELHAS.map((g) => (
              <button key={g} type="button" aria-pressed={grelha === g} onClick={() => setGrelha(g)}
                aria-label={NOME_GRELHA[g]} title={NOME_GRELHA[g]}
                className={cx('relative grid size-10 place-items-center rounded-md transition-colors duration-150', grelha === g ? 'text-papel' : 'text-tinta-3 hover:text-tinta')}>
                {grelha === g && <motion.span layoutId="grelha-ativa" className="absolute inset-0 rounded-md bg-tinta" transition={{ duration: 0.28, ease: CURVA }} />}
                <IconeGrelha n={g - 2} />
              </button>
            ))}
          </div>
        </div>
      </div>

      {lista.length === 0 ? (
        <motion.p initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="py-16 text-center text-tinta-2">
          Nada encontrado{q ? ` para «${q}»` : ''}. Experimenta outra palavra ou volta a «Tudo».
        </motion.p>
      ) : (
        <ul key={`${vista}|${grelha}`} className={cx('grid', COLUNAS[grelha])}>
          {lista.map((a, i) => (
            <motion.li
              key={a.id}
              layout="position"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: CURVA, delay: Math.min(i * 0.025, 0.3), layout: { duration: 0.45, ease: CURVA } }}
              className="h-full"
            >
              <Mosaico artigo={a} grelha={grelha} aberto={aberto === a.id} onClick={() => onAbrir(a.id)} />
            </motion.li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** «Categoria» como filtro: um botão com ícone que abre a lista de categorias. */
function FiltroCategoria({ valor, onChange, contagens }: { valor: string; onChange: (c: string) => void; contagens: Record<string, number> }) {
  const [aberto, setAberto] = useState(false);
  const caixa = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!aberto) return;
    const fora = (e: PointerEvent) => { if (!caixa.current?.contains(e.target as Node)) setAberto(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    addEventListener('pointerdown', fora); addEventListener('keydown', esc);
    return () => { removeEventListener('pointerdown', fora); removeEventListener('keydown', esc); };
  }, [aberto]);
  const Atual = ICONE_CATEGORIA[valor];
  const filtrado = valor !== 'Tudo';
  return (
    <div ref={caixa} className="relative">
      <button type="button" aria-haspopup="menu" aria-expanded={aberto} onClick={() => setAberto((x) => !x)}
        className={cx('inline-flex h-11 items-center gap-2 rounded-lg border px-3.5 font-medium transition-colors duration-150',
          filtrado ? 'border-tinta bg-fundo-2 text-tinta' : 'border-linha-forte text-tinta-2 hover:border-tinta-3 hover:text-tinta')}>
        {filtrado ? <Atual size={18} /> : <RiFilter3Line aria-hidden className="size-[18px]" />}
        {filtrado ? valor : 'Categoria'}
        <motion.span animate={{ rotate: aberto ? 180 : 0 }} transition={{ duration: 0.2, ease: CURVA }} className="grid">
          <RiArrowDownSLine aria-hidden className="size-[18px]" />
        </motion.span>
      </button>
      <AnimatePresence>
        {aberto && (
          <motion.ul
            role="menu"
            initial={{ opacity: 0, y: -4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98, transition: { duration: 0.12, ease: [0.3, 0, 1, 1] } }}
            transition={{ duration: 0.18, ease: CURVA }}
            style={{ transformOrigin: 'top left' }}
            className="absolute start-0 top-[calc(100%+6px)] z-20 w-60 rounded-xl border border-linha bg-papel p-1.5 shadow-[0_16px_40px_-12px_rgb(27_26_24/0.28)]"
          >
            {CATEGORIAS.map((c, i) => {
              const I = ICONE_CATEGORIA[c];
              const sel = c === valor;
              return (
                <motion.li key={c} role="none" initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.02 * i, duration: 0.16, ease: CURVA }}>
                  <button type="button" role="menuitemradio" aria-checked={sel} autoFocus={sel}
                    onClick={() => { onChange(c); setAberto(false); }}
                    className={cx('flex h-11 w-full items-center gap-3 rounded-lg px-3 text-start transition-colors', sel ? 'bg-fundo-2 font-medium text-tinta' : 'text-tinta-2 hover:bg-fundo hover:text-tinta')}>
                    <I size={20} />
                    <span className="flex-1">{c}</span>
                    {sel ? <RiCheckLine aria-hidden className="size-[18px]" /> : <span className="num text-sm text-tinta-3">{contagens[c]}</span>}
                  </button>
                </motion.li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function Mosaico({ artigo: a, grelha, aberto, onClick }: { artigo: Artigo; grelha: Grelha; aberto: boolean; onClick: () => void }) {
  const compacto = grelha === 6;
  const total = stockTotal(a);
  const falta = emFalta(a);
  const mota = a.tipo !== 'equip';
  return (
    <motion.button type="button" onClick={onClick} aria-pressed={aberto}
      whileHover={{ y: -3 }} whileTap={{ scale: 0.98 }} transition={{ duration: 0.18, ease: CURVA }}
      className={cx('group flex h-full w-full flex-col rounded-2xl border bg-papel text-start', compacto ? 'gap-2 p-2' : 'gap-3 p-2.5', ' transition-[border-color,box-shadow] duration-200',
        aberto ? 'border-tinta ring-1 ring-tinta' : 'border-linha hover:border-linha-forte hover:shadow-[0_14px_30px_-18px_rgb(27_26_24/0.4)]')}>
      <span className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-fundo-2">
        <img src={a.foto} alt="" className={cx('size-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.2,0,0,1)] group-hover:scale-[1.05]', total === 0 && 'opacity-50 grayscale')} />
        {falta.length > 0 && total > 0 && (
          <span className="absolute start-2 top-2 flex max-w-[calc(100%-1rem)] items-center gap-1 rounded-md bg-papel/95 px-2 py-1 text-[13px] font-semibold text-falta shadow-[0_2px_8px_-2px_rgb(27_26_24/0.25)]">
            <RiAlertLine aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{mota ? `Falta ${falta.length === 1 ? partes(falta[0]).tam : `${falta.length} cores`}` : `Falta ${falta.map((v) => partes(v).tam).join(', ')}`}</span>
          </span>
        )}
      </span>
      <span className={cx('flex flex-1 flex-col gap-1', compacto ? 'px-1 pb-1' : 'px-1.5 pb-1.5')}>
        <span className="line-clamp-2 leading-snug font-semibold" style={{ fontSize: compacto ? 15 : 16 }}>{nomeCompleto(a)}</span>
        {/* o número de stock é o que se procura: grande, por baixo do nome */}
        <span className="mt-auto flex items-baseline gap-2 pt-1">
          <NumeroStock valor={total} className={cx('leading-none font-extrabold tracking-[-0.03em]', grelha === 4 ? 'text-[48px]' : grelha === 5 ? 'text-[42px]' : 'text-[34px]', total === 0 && 'text-falta')} />
          <span className={cx('text-[15px]', total === 0 ? 'font-semibold text-falta' : 'text-tinta-2')}>{total === 0 ? 'esgotado' : 'em stock'}</span>
        </span>
      </span>
    </motion.button>
  );
}
