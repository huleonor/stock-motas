import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { RiArrowDownLine, RiArrowUpLine, RiArrowDownSLine, RiArrowRightDoubleLine, RiEditLine, RiHistoryLine, RiPriceTag3Line } from '@remixicon/react';
import { CURVA, NumeroStock } from './movimento';
import { eur, stockTotal } from '@/dados/motor';
import type { Artigo, Variante } from '@/dados/tipos';
import { useStock } from '@/estado';
import type { Acao } from './Montra';
import { Botao, cx, nomeCompleto, partes } from './ui';

const TIPO_MOV = { venda: ['Venda', RiArrowDownLine], entrada: ['Reposição', RiArrowUpLine], ajuste: ['Correção', RiEditLine] } as const;

/** O painel da direita do Stock: só existe com um artigo aberto (vender, repor, corrigir). A seta » fecha-o. */
export function Detalhe({ id, varianteInicial, acaoInicial, fechar, avisar }: {
  id: string; varianteInicial?: string; acaoInicial?: Acao; fechar: () => void; avisar: (t: string) => void;
}) {
  const { estado } = useStock();
  const a = estado.artigos.find((x) => x.id === id);
  if (!a) return null;
  return (
    <aside aria-label={`Artigo: ${nomeCompleto(a)}`}
      className="min-w-0 border-s border-linha bg-fundo lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:self-start lg:overflow-y-auto">
      <div className="px-2 pt-3">
        <button type="button" onClick={fechar} aria-label="Fechar o artigo" title="Fechar (Esc)"
          className="group grid size-10 place-items-center rounded-md text-tinta-3 transition-colors hover:bg-fundo-2 hover:text-tinta">
          <RiArrowRightDoubleLine aria-hidden className="size-5 transition-transform duration-200 ease-[cubic-bezier(0.2,0,0,1)] group-hover:translate-x-0.5" />
        </button>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${a.id}:${varianteInicial ?? ''}:${acaoInicial ?? ''}`}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0, transition: { duration: 0.26, ease: CURVA } }}
          exit={{ opacity: 0, x: -8, transition: { duration: 0.12, ease: [0.3, 0, 1, 1] } }}
        >
          <Artigo a={a} varianteInicial={varianteInicial} acaoInicial={acaoInicial} avisar={avisar} />
        </motion.div>
      </AnimatePresence>
    </aside>
  );
}

function Artigo({ a, varianteInicial, acaoInicial, avisar }: {
  a: Artigo; varianteInicial?: string; acaoInicial?: Acao; avisar: (t: string) => void;
}) {
  const { estado, vender, receber } = useStock();
  const unica = a.variantes.length === 1 ? a.variantes[0].id : undefined;
  const [varId, setVarId] = useState<string | undefined>(varianteInicial ?? unica);
  // um só controlo: − tira (venda), + junta (reposição); começa em 0, ou em +1 quando se vem repor
  const [delta, setDelta] = useState(acaoInicial === 'repor' && varianteInicial ? 1 : 0);
  const [ultima, setUltima] = useState<Acao>('venda'); // o último registo, para o tamanho piscar na cor certa
  const [verMovs, setVerMovs] = useState(false);
  const [verPreco, setVerPreco] = useState(false);
  const [feito, setFeito] = useState(0); // cada registo faz o tamanho e o número reagirem
  const v = a.variantes.find((x) => x.id === varId);
  const mota = a.tipo !== 'equip';
  const tam = v ? partes(v).tam : '';

  // um tamanho esgotado só se pode repor; a venda não passa do que há
  const escolher = (id: string) => { if (id !== varId) { setVarId(id); setDelta(0); } };
  const mudar = (d: number) => setDelta((x) => Math.max(-(v?.stock ?? 0), x + d));

  const movs = useMemo(() => estado.movimentos.filter((m) => m.artigoId === a.id).slice(-6).reverse(), [estado, a.id]);

  const confirmar = () => {
    if (!v || delta === 0) return;
    const n = Math.abs(delta);
    const linha = [{ artigoId: a.id, varianteId: v.id, qtd: n }];
    const nome = `${n} × ${nomeCompleto(a)}${mota ? '' : `, ${tam}`}`;
    if (delta < 0) { vender(linha); avisar(`Vendido: ${nome}`); setUltima('venda'); }
    else { receber(linha, 'Reposição'); avisar(`Reposto: ${nome}`); setUltima('repor'); }
    setDelta(0);
    setFeito((x) => x + 1);
  };
  const quem = mota ? 'unidade' : tam;
  const rotuloFinal = !v ? (mota ? 'Escolhe a unidade' : 'Escolhe um tamanho')
    : delta < 0 ? `Vender ${-delta} × ${quem}` : delta > 0 ? `Repor ${delta} × ${quem}` : 'Usa − ou +';

  return (
    <div className="flex flex-col">
      <header className="px-6 pt-2">
        <div className="relative">
          <img src={a.foto} alt="" className={cx('aspect-[4/3] w-full rounded-xl bg-fundo-2 object-cover', stockTotal(a) === 0 && 'opacity-60 grayscale')} />
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-xl leading-tight font-semibold tracking-[-0.01em]">{nomeCompleto(a)}</h2>
            <p className="text-tinta-2">{a.tipo === 'equip' ? `${a.categoria} · ${a.detalhe}` : a.detalhe}</p>
          </div>
          <p className="flex shrink-0 items-baseline gap-1.5">
            <NumeroStock valor={stockTotal(a)} className={cx('text-3xl leading-none font-semibold tracking-[-0.02em]', stockTotal(a) === 0 && 'text-falta')} />
            <span className="text-tinta-2">em stock</span>
          </p>
        </div>
        <button type="button" aria-expanded={verPreco} onClick={() => setVerPreco((x) => !x)}
          className="-ms-2 mt-1 inline-flex h-9 items-center gap-1.5 rounded-md px-2 text-sm text-tinta-2 transition-colors hover:bg-fundo-2 hover:text-tinta">
          <RiPriceTag3Line aria-hidden className="size-4" />
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={verPreco ? 'p' : 'v'} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16, ease: CURVA }}>
              {verPreco ? <span className="num">{eur(a.preco)} · custo {eur(a.custo)} · {a.fornecedor}</span> : 'Ver preço'}
            </motion.span>
          </AnimatePresence>
        </button>
      </header>

      <section className="px-6 pt-5">
        <h3 className="mb-2 font-semibold">{mota ? 'Unidades' : 'Tamanhos'}</h3>
        <ul className={cx('grid gap-2', mota ? 'grid-cols-1' : 'grid-cols-3')}>
          {a.variantes.map((x, i) => {
            const { tam: t, resto } = partes(x);
            const sel = x.id === varId;
            return (
              <li key={x.id} className="group/l relative">
                <motion.button type="button" aria-pressed={sel} onClick={() => escolher(x.id)}
                  aria-label={`${t}: ${x.stock} em stock, mínimo ${x.minimo}`}
                  whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}
                  animate={sel && feito ? { scale: [1, 1.05, 1] } : { scale: 1 }}
                  transition={{ duration: 0.32, ease: CURVA }}
                  key={sel ? `s${feito}` : 'n'}
                  className={cx('group/t relative flex w-full flex-col items-start rounded-lg border px-3 py-2.5 text-start transition-[border-color,box-shadow,background-color] duration-150',
                    sel ? 'border-tinta bg-papel ring-1 ring-tinta' : 'border-linha-forte bg-papel hover:border-tinta hover:bg-fundo-2/60 hover:shadow-[0_6px_16px_-10px_rgb(27_26_24/0.4)]')}>
                  {sel && feito > 0 && (
                    <motion.span aria-hidden initial={{ opacity: 0.55 }} animate={{ opacity: 0 }} transition={{ duration: 0.7, ease: CURVA }}
                      className={cx('pointer-events-none absolute inset-0 rounded-[inherit]', ultima === 'venda' ? 'bg-falta-fundo' : 'bg-[#dff1e5]')} />
                  )}
                  <span className="flex w-full items-baseline justify-between gap-2">
                    <span className={cx('truncate font-semibold', !mota && 'text-lg')}>{t}</span>
                    <NumeroStock valor={x.stock} className={cx('text-lg font-semibold', x.stock === 0 ? 'text-falta' : x.stock < x.minimo ? 'text-pouco' : '')} />
                  </span>
                  {mota && resto && <span className="text-sm text-tinta-2">{resto}</span>}
                </motion.button>
                <span role="tooltip" className={cx('pointer-events-none absolute bottom-full z-10 mb-1.5 translate-y-1 rounded-md bg-tinta px-2 py-1 text-[13px] whitespace-nowrap text-papel opacity-0 shadow-md transition-[opacity,translate] duration-150 ease-[cubic-bezier(0.2,0,0,1)]',
                  mota || i % 3 === 0 ? 'start-0' : i % 3 === 2 ? 'end-0' : 'start-1/2 -translate-x-1/2',
                  'group-hover/l:translate-y-0 group-hover/l:opacity-100 group-has-[:focus-visible]/l:translate-y-0 group-has-[:focus-visible]/l:opacity-100')}>
                  {x.stock === 0 ? 'Esgotado · ' : x.stock < x.minimo ? 'Abaixo do mínimo · ' : ''}mín. {x.minimo}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mx-6 mt-6 flex flex-col gap-3 rounded-xl border border-linha-forte bg-papel p-4" aria-label="Registar">
        <div className={cx('flex h-14 items-stretch overflow-hidden rounded-lg border border-linha-forte bg-papel', !v && 'opacity-60')}>
          <button type="button" onClick={() => mudar(-1)} disabled={!v || v.stock + delta <= 0} aria-label="Menos um (vender)"
            className="w-16 shrink-0 text-2xl text-tinta transition-colors hover:bg-fundo active:bg-fundo-2 disabled:cursor-not-allowed disabled:text-tinta-3 disabled:hover:bg-transparent">−</button>
          <div aria-live="polite" className="flex flex-1 items-center justify-center gap-1.5 border-x border-linha">
            <NumeroStock valor={v ? v.stock + delta : 0} className={cx('text-2xl font-semibold', !v && 'text-tinta-3')} />
            <AnimatePresence initial={false}>
              {delta !== 0 && (
                <motion.span key={delta < 0 ? 'menos' : 'mais'} initial={{ opacity: 0, y: delta < 0 ? -6 : 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  transition={{ duration: 0.18, ease: CURVA }} className={cx('flex items-center', delta < 0 ? 'text-falta' : 'text-entrou')}>
                  {delta < 0 ? <RiArrowDownLine aria-hidden className="size-4" /> : <RiArrowUpLine aria-hidden className="size-4" />}
                  <span className="sr-only">{delta < 0 ? `a vender ${-delta}` : `a repor ${delta}`}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
          <button type="button" onClick={() => mudar(1)} disabled={!v} aria-label="Mais um (repor)"
            className="w-16 shrink-0 text-2xl text-tinta transition-colors hover:bg-fundo active:bg-fundo-2 disabled:cursor-not-allowed disabled:text-tinta-3 disabled:hover:bg-transparent">+</button>
        </div>
        <Botao tipo="principal" grande disabled={!v || delta === 0} onClick={confirmar}>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={rotuloFinal} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.16, ease: CURVA }}>
              {rotuloFinal}
            </motion.span>
          </AnimatePresence>
        </Botao>
      </section>

      {v && <Corrigir key={v.id} a={a} v={v} avisar={avisar} />}

      <section className="px-6 pt-6">
        <button type="button" aria-expanded={verMovs} onClick={() => setVerMovs((x) => !x)}
          className="group -mx-2 flex h-11 w-[calc(100%+1rem)] items-center gap-2 rounded-md px-2 font-semibold transition-colors hover:bg-fundo-2">
          <RiHistoryLine aria-hidden className="size-[18px] text-tinta-3" />Últimos movimentos
          <span className="num text-sm font-normal text-tinta-3">{movs.length}</span>
          <RiArrowDownSLine aria-hidden className={cx('ms-auto size-5 text-tinta-3 transition-transform duration-200 group-hover:text-tinta', verMovs && 'rotate-180')} />
        </button>
        <AnimatePresence initial={false}>
          {verMovs && (
            <motion.div key="movs" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.24, ease: CURVA }} className="overflow-hidden">
              {movs.length === 0 ? <p className="pt-1 text-tinta-2">Ainda sem movimentos.</p> : (
                <ul className="mt-1 divide-y divide-linha border-y border-linha">
                  {movs.map((m) => {
                    const [nome, I] = TIPO_MOV[m.tipo];
                    return (
                    <motion.li key={m.id} layout initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.24, ease: CURVA }}
                      className="flex items-center gap-3 py-2 text-[14px]">
                      <span className="num w-16 text-tinta-2">{new Date(m.data).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })}</span>
                      <span className="flex w-28 items-center gap-1.5"><I aria-hidden className={cx('size-4', m.qtd > 0 ? 'text-entrou' : 'text-tinta-3')} />{nome}</span>
                      <span className="min-w-0 flex-1 truncate text-tinta-2">{partes(a.variantes.find((x) => x.id === m.varianteId) ?? a.variantes[0]).tam}</span>
                      <span className={cx('num font-medium', m.qtd > 0 && 'text-entrou')}>{m.qtd > 0 ? `+${m.qtd}` : m.qtd}</span>
                    </motion.li>
                    );
                  })}
                </ul>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </section>
      <div className="pb-8" />
    </div>
  );
}

function Corrigir({ a, v, avisar }: { a: Artigo; v: Variante; avisar: (t: string) => void }) {
  const { contar } = useStock();
  const [aberto, setAberto] = useState(false);
  const [n, setN] = useState(v.stock);
  const t = partes(v).tam;
  if (!aberto) {
    return (
      <p className="px-6 pt-3 text-sm text-tinta-2">
        A prateleira não bate certo?{' '}
        <button type="button" onClick={() => { setN(v.stock); setAberto(true); }} className="inline-flex h-9 items-center gap-1 rounded-md px-1 font-medium text-tinta underline underline-offset-4"><RiEditLine aria-hidden className="size-4" />Corrigir a contagem de {a.tipo === 'equip' ? t : 'esta unidade'}</button>
      </p>
    );
  }
  return (
    <motion.form initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.2, ease: CURVA }} className="mx-6 mt-3 flex items-center gap-2" onSubmit={(e) => {
      e.preventDefault();
      if (n !== v.stock) { contar({ [v.id]: n }); avisar(`${nomeCompleto(a)}, ${t}: contagem corrigida de ${v.stock} para ${n}`); }
      setAberto(false);
    }}>
      <label htmlFor={`c-${v.id}`} className="text-tinta-2">Contei</label>
      <input id={`c-${v.id}`} type="number" inputMode="numeric" min={0} autoFocus value={n} onFocus={(e) => e.target.select()}
        onChange={(e) => { const x = parseInt(e.target.value, 10); setN(Number.isFinite(x) && x >= 0 ? x : 0); }}
        className="num h-11 w-20 rounded-md border border-tinta bg-papel text-center font-medium outline-none" />
      <Botao tipo="principal" type="submit">Gravar</Botao>
      <Botao tipo="simples" onClick={() => setAberto(false)}>Cancelar</Botao>
    </motion.form>
  );
}
