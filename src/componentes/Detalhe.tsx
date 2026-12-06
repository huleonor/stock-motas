import { useEffect, useMemo, useState } from 'react';
import { RiArrowDownLine, RiArrowUpLine, RiCloseLine } from '@remixicon/react';
import { eur, ruturas, stockTotal } from '@/dados/motor';
import type { Artigo, Variante } from '@/dados/tipos';
import { useStock } from '@/estado';
import type { Acao } from './Montra';
import { Botao, cx, Foto, nomeCompleto, partes, Quantidade } from './ui';

const TIPO_MOV = { venda: 'Venda', entrada: 'Reposição', ajuste: 'Correção' } as const;

/** O painel da direita do Stock: o artigo aberto, ou, sem nenhum, o que precisa de atenção. */
export function Detalhe({ id, varianteInicial, acaoInicial, fechar, onAbrir, avisar }: {
  id: string | null; varianteInicial?: string; acaoInicial?: Acao;
  fechar: () => void; onAbrir: (id: string, varianteId?: string, acao?: Acao) => void; avisar: (t: string) => void;
}) {
  const { estado } = useStock();
  const a = estado.artigos.find((x) => x.id === id);
  return (
    <aside aria-label={a ? `Artigo: ${nomeCompleto(a)}` : 'O que precisa de atenção'}
      className="border-s border-linha bg-fundo lg:sticky lg:top-16 lg:h-[calc(100dvh-4rem)] lg:self-start lg:overflow-y-auto">
      {a
        ? <Artigo key={`${a.id}:${varianteInicial ?? ''}:${acaoInicial ?? ''}`} a={a} varianteInicial={varianteInicial} acaoInicial={acaoInicial} fechar={fechar} avisar={avisar} />
        : <Atencao onAbrir={onAbrir} />}
    </aside>
  );
}

function Atencao({ onAbrir }: { onAbrir: (id: string, varianteId?: string, acao?: Acao) => void }) {
  const { estado } = useStock();
  const faltas = useMemo(() => ruturas(estado), [estado]);
  return (
    <div className="px-6 py-6">
      <h2 className="text-xl font-semibold tracking-[-0.01em]">O que precisa de atenção</h2>
      <p className="mt-1 text-tinta-2">
        {faltas.length ? `${faltas.length} tamanhos abaixo do mínimo. Toca num para o repor.` : 'Nada abaixo do mínimo.'} Para vender, toca num artigo à esquerda ou lê o código de barras.
      </p>
      {faltas.length > 0 && (
        <ul className="mt-4 divide-y divide-linha border-y border-linha bg-papel">
          {faltas.map((f) => (
            <li key={f.variante.id}>
              <button type="button" onClick={() => onAbrir(f.artigo.id, f.variante.id, 'repor')} className="flex w-full items-center gap-3 px-3 py-2.5 text-start hover:bg-fundo">
                <Foto artigo={f.artigo} tamanho={40} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{nomeCompleto(f.artigo)}</span>
                  <span className="block truncate text-sm text-tinta-2">{partes(f.variante).tam} · mín. {f.variante.minimo}</span>
                </span>
                <span className={cx('num font-semibold', f.variante.stock === 0 ? 'text-falta' : 'text-pouco')}>{f.variante.stock}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function Artigo({ a, varianteInicial, acaoInicial, fechar, avisar }: {
  a: Artigo; varianteInicial?: string; acaoInicial?: Acao; fechar: () => void; avisar: (t: string) => void;
}) {
  const { estado, vender, receber } = useStock();
  const unica = a.variantes.length === 1 ? a.variantes[0].id : undefined;
  const [varId, setVarId] = useState<string | undefined>(varianteInicial ?? unica);
  const [acao, setAcao] = useState<Acao>(acaoInicial ?? 'venda');
  const [qtd, setQtd] = useState(1);
  const v = a.variantes.find((x) => x.id === varId);
  const mota = a.tipo !== 'equip';
  const tam = v ? partes(v).tam : '';

  // um tamanho esgotado só se pode repor; a venda não passa do que há
  useEffect(() => { if (v && v.stock === 0 && acao === 'venda') setAcao('repor'); }, [v, acao]);
  useEffect(() => { if (acao === 'venda' && v && qtd > v.stock) setQtd(Math.max(1, v.stock)); }, [acao, v, qtd]);

  const movs = useMemo(() => estado.movimentos.filter((m) => m.artigoId === a.id).slice(-6).reverse(), [estado, a.id]);

  const confirmar = () => {
    if (!v) return;
    const linha = [{ artigoId: a.id, varianteId: v.id, qtd }];
    if (acao === 'venda') { vender(linha); avisar(`Vendido: ${qtd} × ${nomeCompleto(a)}${mota ? '' : `, ${tam}`}`); }
    else { receber(linha, 'Reposição'); avisar(`Reposto: ${qtd} × ${nomeCompleto(a)}${mota ? '' : `, ${tam}`}`); }
    setQtd(1);
  };
  const podeVender = !!v && v.stock > 0;
  const rotuloFinal = !v ? (mota ? 'Escolhe a unidade' : 'Escolhe um tamanho')
    : acao === 'venda' ? `Vender ${qtd} × ${mota ? 'unidade' : tam}` : `Repor ${qtd} × ${mota ? 'unidade' : tam}`;

  return (
    <div className="flex flex-col">
      <header className="flex items-start gap-4 px-6 pt-6">
        <Foto artigo={a} tamanho={72} className="rounded-lg" />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl leading-tight font-semibold tracking-[-0.01em]">{nomeCompleto(a)}</h2>
          <p className="text-tinta-2">{a.tipo === 'equip' ? `${a.categoria} · ${a.detalhe}` : a.detalhe}</p>
          <p className="mt-1.5 flex items-baseline gap-1.5">
            <span className={cx('num text-3xl leading-none font-semibold tracking-[-0.02em]', stockTotal(a) === 0 && 'text-falta')}>{stockTotal(a)}</span>
            <span className="text-tinta-2">em stock</span>
          </p>
        </div>
        <button type="button" onClick={fechar} aria-label="Fechar artigo" className="-me-2 grid size-11 shrink-0 place-items-center rounded-md text-tinta-2 hover:bg-fundo-2 hover:text-tinta">
          <RiCloseLine aria-hidden className="size-5" />
        </button>
      </header>

      <section className="px-6 pt-6">
        <h3 className="mb-2 font-semibold">{mota ? 'Unidades' : 'Tamanhos'}</h3>
        <ul className={cx('grid gap-2', mota ? 'grid-cols-1' : 'grid-cols-3')}>
          {a.variantes.map((x) => {
            const { tam: t, resto } = partes(x);
            const sel = x.id === varId;
            return (
              <li key={x.id}>
                <button type="button" aria-pressed={sel} onClick={() => setVarId(x.id)}
                  className={cx('flex w-full flex-col items-start rounded-lg border bg-papel px-3 py-2.5 text-start transition-colors',
                    sel ? 'border-tinta ring-1 ring-tinta' : 'border-linha-forte hover:border-tinta-3')}>
                  <span className="flex w-full items-baseline justify-between gap-2">
                    <span className={cx('truncate font-semibold', !mota && 'text-lg')}>{t}</span>
                    <span className={cx('num text-lg font-semibold', x.stock === 0 ? 'text-falta' : x.stock < x.minimo ? 'text-pouco' : '')}>{x.stock}</span>
                  </span>
                  {mota && resto && <span className="text-sm text-tinta-2">{resto}</span>}
                  <span className={cx('text-sm', x.stock === 0 ? 'text-falta' : x.stock < x.minimo ? 'text-pouco' : 'text-tinta-3')}>
                    {x.stock === 0 ? 'esgotado' : `mín. ${x.minimo}`}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="mx-6 mt-6 flex flex-col gap-3 rounded-xl border border-linha-forte bg-papel p-4" aria-label="Registar">
        <div className="grid grid-cols-2 rounded-lg bg-fundo-2 p-1" role="group" aria-label="O que fazer">
          {([['venda', 'Registar venda', RiArrowDownLine], ['repor', 'Repor stock', RiArrowUpLine]] as const).map(([id, nome, I]) => (
            <button key={id} type="button" aria-pressed={acao === id} onClick={() => setAcao(id)} disabled={id === 'venda' && !!v && !podeVender}
              className={cx('inline-flex h-11 items-center justify-center gap-1.5 rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:text-tinta-3',
                acao === id ? 'bg-papel text-tinta shadow-[0_1px_2px_rgb(27_26_24/0.12)]' : 'text-tinta-2 hover:text-tinta')}>
              <I aria-hidden className="size-[18px]" /> {nome}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-tinta-2">Quantidade</span>
          <span className="ms-auto">
            <Quantidade rotulo="Quantidade" valor={qtd} max={acao === 'venda' && v ? Math.max(1, v.stock) : undefined} onChange={setQtd} />
          </span>
        </div>
        <Botao tipo="principal" grande disabled={!v || (acao === 'venda' && !podeVender)} onClick={confirmar}>{rotuloFinal}</Botao>
        {v && <p className="text-sm text-tinta-3">{acao === 'venda' ? `Fica com ${Math.max(0, v.stock - qtd)}.` : `Fica com ${v.stock + qtd}.`}</p>}
      </section>

      {v && <Corrigir key={v.id} a={a} v={v} avisar={avisar} />}

      <section className="px-6 pt-6">
        <h3 className="mb-2 font-semibold">Últimos movimentos</h3>
        {movs.length === 0 ? <p className="text-tinta-2">Ainda sem movimentos.</p> : (
          <ul className="divide-y divide-linha border-y border-linha">
            {movs.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-2 text-[14px]">
                <span className="num w-20 text-tinta-2">{new Date(m.data).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short' })}</span>
                <span className="w-20">{TIPO_MOV[m.tipo]}</span>
                <span className="min-w-0 flex-1 truncate text-tinta-2">{partes(a.variantes.find((x) => x.id === m.varianteId) ?? a.variantes[0]).tam}</span>
                <span className={cx('num font-medium', m.qtd > 0 && 'text-entrou')}>{m.qtd > 0 ? `+${m.qtd}` : m.qtd}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="px-6 pt-4 pb-8 text-sm text-tinta-3">Preço {eur(a.preco)} · custo {eur(a.custo)} · {a.fornecedor}. Foto de demonstração.</p>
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
        <button type="button" onClick={() => { setN(v.stock); setAberto(true); }} className="h-9 rounded-md px-1 font-medium text-tinta underline underline-offset-4">Corrigir a contagem de {a.tipo === 'equip' ? t : 'esta unidade'}</button>
      </p>
    );
  }
  return (
    <form className="mx-6 mt-3 flex items-center gap-2" onSubmit={(e) => {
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
    </form>
  );
}
