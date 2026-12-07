import { useMemo, type ReactNode } from 'react';
import { motion } from 'motion/react';
import {
  RiAlertLine, RiArchiveStackLine, RiArrowRightDownLine, RiArrowRightUpLine, RiBarChartLine, RiCalendarCheckLine,
  RiCalendarLine, RiCalendar2Line, RiHourglassLine, RiStore2Line, RiTrophyLine, type RemixiconComponentType,
} from '@remixicon/react';
import { CURVA, useContagem } from '@/componentes/movimento';
import { emRisco, eur, maisVendidos, periodo, porDiaSemana, porMes, ruturas, stockParado, valorEmStock } from '@/dados/motor';
import type { Artigo, Variante } from '@/dados/tipos';
import { useStock, type Ir } from '@/estado';
import { Barras, LegendaBarras } from '@/componentes/Barras';
import { Botao, cx, Foto, nomeCompleto, partes } from '@/componentes/ui';

const DIA = 86400000;

function Euros({ v }: { v: number }) { return <>{eur(useContagem(v))}</>; }

const entrar = (i: number) => ({
  initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, ease: CURVA, delay: 0.06 + i * 0.06 },
});

/** A tendência face ao período anterior: só a seta e a percentagem. Sem base anterior não se diz nada. */
function Tendencia({ agora, antes, sufixo }: { agora: number; antes: number; sufixo?: string }) {
  if (!antes) return null;
  const p = Math.round(((agora - antes) / antes) * 100);
  if (p === 0) return <span className="text-tinta-2">= {sufixo}</span>;
  const sobe = p > 0, I = sobe ? RiArrowRightUpLine : RiArrowRightDownLine;
  return (
    <span className={cx('inline-flex items-center gap-0.5 font-semibold', sobe ? 'text-entrou' : 'text-falta')}>
      <I aria-hidden className="size-4" />{Math.abs(p)} %{sufixo && <span className="ms-1 font-normal text-tinta-2">{sufixo}</span>}
    </span>
  );
}

/** Um número do resumo, à maneira do «stat»: título com ícone, valor grande, descrição. */
function Stat({ titulo, icone: I, valor, desc, i }: { titulo: string; icone: RemixiconComponentType; valor: ReactNode; desc: ReactNode; i: number }) {
  return (
    <motion.div {...entrar(i)} className="flex flex-col gap-2 rounded-2xl border border-linha bg-papel p-6">
      <div className="flex items-center justify-between gap-3 text-[15px] text-tinta-2">
        {titulo}<I aria-hidden className="size-[22px] text-tinta-3" />
      </div>
      <div className="num text-[40px] leading-none font-bold tracking-[-0.03em]">{valor}</div>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] text-tinta-2">{desc}</div>
    </motion.div>
  );
}

function Cartao({ titulo, nota, children, acao, icone: I, i = 0, className }: {
  titulo: string; nota?: ReactNode; children: ReactNode; acao?: ReactNode; icone: RemixiconComponentType; i?: number; className?: string;
}) {
  return (
    <motion.section {...entrar(i)} className={cx('flex flex-col gap-5 rounded-2xl border border-linha bg-papel p-6', className)}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <h2 className="flex items-center gap-2.5 text-[20px] font-semibold tracking-[-0.01em]"><I aria-hidden className="size-[22px] text-tinta-3" />{titulo}</h2>
        {nota && <span className="text-[15px] text-tinta-2">{nota}</span>}
        {acao && <span className="ms-auto">{acao}</span>}
      </header>
      {children}
    </motion.section>
  );
}

/** Uma linha das listas: a foto, o nome e o que se diz dele; clicar abre o artigo. */
function Linha({ artigo, onClick, inicio, sub, fim, extra }: {
  artigo: Artigo; onClick: () => void; inicio?: ReactNode; sub?: ReactNode; fim: ReactNode; extra?: ReactNode;
}) {
  return (
    <li className="flex items-center gap-2">
      <button type="button" onClick={onClick} className="-mx-2 flex min-w-0 flex-1 items-center gap-4 rounded-xl px-2 py-3 text-start transition-colors hover:bg-fundo">
        {inicio}
        <Foto artigo={artigo} tamanho={64} className="rounded-lg" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[17px] font-semibold">{nomeCompleto(artigo)}</span>
          {sub && <span className="mt-0.5 block text-[15px] text-tinta-2">{sub}</span>}
        </span>
        <span className="num shrink-0 text-end">{fim}</span>
      </button>
      {extra}
    </li>
  );
}

type Atencao = { artigo: Artigo; variante: Variante; estado: 'esgotado' | 'pouco' | 'risco'; dias?: number };

export function Resumo({ ir, abrirArtigo }: { ir: Ir; abrirArtigo: (id: string) => void }) {
  const { estado } = useStock();
  const agora = useMemo(() => new Date(), []);
  const r = useMemo(() => {
    let dia = periodo(estado, 1, agora), rotuloDia = 'Hoje';
    // domingo a loja está fechada: mostra-se o último dia aberto, dito por extenso
    if (dia.un === 0 && agora.getDay() === 0) {
      const ontem = new Date(agora.getTime() - DIA); ontem.setHours(23, 59, 59);
      dia = periodo(estado, 1, ontem); rotuloDia = 'Ontem, sábado';
    }
    const faltas = ruturas(estado), risco = emRisco(estado, agora);
    // as faltas primeiro (as que estão a zero à cabeça), e sempre as em risco por baixo, para se verem
    const atencao: Atencao[] = [
      ...faltas.slice(0, 4).map((f) => ({ artigo: f.artigo, variante: f.variante, estado: f.variante.stock === 0 ? 'esgotado' as const : 'pouco' as const })),
      ...risco.slice(0, 3).map((x) => ({ artigo: x.artigo, variante: x.variante, estado: 'risco' as const, dias: x.diasCobertura })),
    ];
    return {
      dia, rotuloDia,
      semana: periodo(estado, 7, agora),
      mes: periodo(estado, 30, agora),
      valor: valorEmStock(estado),
      top: maisVendidos(estado, 30, 'un', agora).slice(0, 5),
      faltas, risco, atencao,
      parados: stockParado(estado, 90, agora),
      meses: porMes(estado, agora),
      semanaDias: porDiaSemana(estado, 90, agora),
    };
  }, [estado, agora]);
  const valorParado = r.parados.reduce((s, p) => s + p.valor, 0);
  const topMax = Math.max(1, ...r.top.map((v) => v.un));
  const diaMax = Math.max(1, ...r.semanaDias.map((d) => d.media ?? 0));
  const melhorDia = r.semanaDias.reduce((b, d) => ((d.media ?? 0) > (b.media ?? 0) ? d : b), r.semanaDias[0]);
  const vendidos = (un: number) => `${un} ${un === 1 ? 'artigo vendido' : 'artigos vendidos'}`;
  const repor = (a: Atencao) => ir('stock', { artigo: a.artigo.id, variante: a.variante.id, acao: 'repor' });

  return (
    <div className="mx-auto max-w-[1280px] px-8 pt-8 pb-16">
      <h1 className="text-[32px] font-bold tracking-[-0.02em]">Resumo</h1>
      <p className="mb-7 text-[17px] text-tinta-2">{agora.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}{agora.getDay() === 0 ? ' · loja fechada' : ''}</p>

      {/* 1. os números */}
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        <Stat i={0} titulo={r.rotuloDia} icone={RiCalendarCheckLine} valor={<Euros v={r.dia.eur} />}
          desc={<><span>{vendidos(r.dia.un)}</span><Tendencia agora={r.dia.eur} antes={r.dia.anteriorEur} sufixo="vs. há 7 dias" /></>} />
        <Stat i={1} titulo="Últimos 7 dias" icone={RiCalendarLine} valor={<Euros v={r.semana.eur} />}
          desc={<><span>{vendidos(r.semana.un)}</span><Tendencia agora={r.semana.eur} antes={r.semana.anteriorEur} /></>} />
        <Stat i={2} titulo="Últimos 30 dias" icone={RiCalendar2Line} valor={<Euros v={r.mes.eur} />}
          desc={<><span>{vendidos(r.mes.un)}</span><Tendencia agora={r.mes.eur} antes={r.mes.anteriorEur} /></>} />
        <Stat i={3} titulo="Valor em stock" icone={RiArchiveStackLine} valor={<Euros v={r.valor.eur} />}
          desc={<span>{r.valor.motas} {r.valor.motas === 1 ? 'mota' : 'motas'} · {r.valor.equip} equipamento</span>} />
      </div>

      {/* 2. o gráfico */}
      <Cartao i={4} className="mt-5" icone={RiBarChartLine} titulo="Vendas por mês" nota="para ver a época alta" acao={<LegendaBarras />}>
        <Barras meses={r.meses} />
      </Cartao>

      {/* 3. o que vende e o que falta */}
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Cartao i={5} icone={RiTrophyLine} titulo="Mais vendidos" nota="últimos 30 dias">
          <ol className="divide-y divide-linha">
            {r.top.map((v, i) => (
              <Linha key={v.artigo.id} artigo={v.artigo} onClick={() => abrirArtigo(v.artigo.id)}
                inicio={<span className="num w-6 shrink-0 text-center text-[17px] font-semibold text-tinta-3">{i + 1}</span>}
                sub={
                  <span className="mt-1.5 block h-1.5 w-full max-w-56 overflow-hidden rounded-full bg-fundo-2">
                    <motion.span className="block h-full rounded-full bg-tinta" initial={{ width: 0 }} animate={{ width: `${(v.un / topMax) * 100}%` }}
                      transition={{ duration: 0.6, ease: CURVA, delay: 0.4 + i * 0.05 }} />
                  </span>
                }
                fim={<>
                  <span className="block text-[22px] leading-tight font-bold">{v.un} <span className="text-[15px] font-medium text-tinta-2">un.</span></span>
                  <span className="flex items-center justify-end gap-2 text-[15px] text-tinta-2">{eur(v.eur)}<Tendencia agora={v.un} antes={v.unAnt} /></span>
                </>} />
            ))}
          </ol>
        </Cartao>

        <Cartao i={6} icone={RiAlertLine} titulo="Falta ou em risco"
          nota={r.atencao.length ? `${r.faltas.length} abaixo do mínimo · ${r.risco.length} em risco` : undefined}
>
          {r.atencao.length === 0 ? <p className="text-[17px] text-tinta-2">Nada abaixo do mínimo nem a acabar.</p> : (
            <ul className="divide-y divide-linha">
              {r.atencao.map((a) => (
                <Linha key={a.variante.id} artigo={a.artigo} onClick={() => abrirArtigo(a.artigo.id)}
                  sub={<>{partes(a.variante).tam} · {a.variante.stock} em stock</>}
                  fim={
                    <span className={cx('flex items-center gap-1.5 text-[16px] font-semibold',
                      a.estado === 'esgotado' ? 'text-falta' : a.estado === 'pouco' ? 'text-pouco' : 'text-tinta-2')}>
                      {a.estado === 'risco' ? <RiHourglassLine aria-hidden className="size-4" /> : <RiAlertLine aria-hidden className="size-4" />}
                      {a.estado === 'esgotado' ? 'Esgotado' : a.estado === 'pouco' ? `Só ${a.variante.stock}` : `Acaba em ~${Math.max(1, Math.round(a.dias ?? 0))} dias`}
                    </span>
                  }
                  extra={<Botao onClick={() => repor(a)} aria-label={`Repor ${nomeCompleto(a.artigo)} ${partes(a.variante).tam}`}>Repor</Botao>} />
              ))}
              {r.faltas.length > 0 && (
                <li className="pt-4">
                  <Botao onClick={() => ir('stock', { filtro: 'falta' })}>
                    Ver {r.faltas.length > 4 ? `os ${r.faltas.length} em falta` : 'o que falta'}
                  </Botao>
                </li>
              )}
            </ul>
          )}
        </Cartao>
      </div>

      {/* 4. o resto */}
      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Cartao i={7} icone={RiHourglassLine} titulo="Parado há mais de 90 dias">
          {r.parados.length === 0 ? <p className="text-[17px] text-tinta-2">Nada parado.</p> : (<>
            <div>
              <div className="num text-[34px] leading-none font-bold tracking-[-0.02em]">{eur(valorParado)}</div>
              <div className="mt-1.5 text-[15px] text-tinta-2">empatados em {r.parados.length} {r.parados.length === 1 ? 'artigo' : 'artigos'} sem sair</div>
            </div>
            <ul className="divide-y divide-linha">
              {r.parados.slice(0, 4).map((p) => (
                <Linha key={p.variante.id} artigo={p.artigo} onClick={() => abrirArtigo(p.artigo.id)}
                  sub={<>{p.variante.rotulo} · {p.variante.stock} un.</>}
                  fim={<>
                    <span className="block text-[17px] font-semibold">{p.dias} dias</span>
                    <span className="block text-[15px] text-tinta-2">{eur(p.valor)}</span>
                  </>} />
              ))}
            </ul>
          </>)}
        </Cartao>

        <Cartao i={8} icone={RiStore2Line} titulo="Vendas por dia da semana" nota="média dos últimos 90 dias">
          <ul className="flex flex-col gap-3.5">
            {r.semanaDias.map((d, i) => (
              <li key={d.dia} className="grid grid-cols-[3rem_1fr_6.5rem] items-center gap-4 text-[16px]">
                <span className={cx('capitalize', d === melhorDia ? 'font-semibold' : 'text-tinta-2')}>{d.dia}</span>
                <span className="h-3 overflow-hidden rounded-full bg-fundo-2">
                  {d.media != null && (
                    <motion.span className={cx('block h-full rounded-full', d === melhorDia ? 'bg-tinta' : 'bg-tinta-3')}
                      initial={{ width: 0 }} animate={{ width: `${(d.media / diaMax) * 100}%` }} transition={{ duration: 0.6, ease: CURVA, delay: 0.5 + i * 0.05 }} />
                  )}
                </span>
                <span className="num text-end text-tinta-2">{d.media == null ? '—' : eur(d.media)}</span>
              </li>
            ))}
          </ul>
          <p className="text-[15px] text-tinta-2">Domingo a loja está fechada.</p>
        </Cartao>
      </div>
    </div>
  );
}
