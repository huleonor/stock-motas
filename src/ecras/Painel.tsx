import { useMemo, useState } from 'react';
import {
  RiAlertLine, RiArchiveLine, RiCalendarLine, RiInboxArchiveLine, RiMoneyEuroCircleLine, RiShoppingBag3Line, RiTimeLine, RiTrophyLine,
} from '@remixicon/react';
import { StatCards, type Stat } from '@/components/application/dashboard/stat-cards';
import { OrdersChartCard } from '@/components/application/dashboard/orders-chart-card';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Button } from '@/components/base/buttons/button';
import { Chip } from '@/components/base/badges/chip';
import { cx } from '@/utils/cx';
import { delta, eur, maisVendidos, periodo, porDiaSemana, porMes, ruturas, stockParado, valorEmStock } from '@/dados/motor';
import { NOME_TIPO, type Tipo } from '@/dados/tipos';
import { useStock } from '@/estado';
import { CabecalhoCartao, Cartao, Foto, NomeArtigo, Vazio } from '@/componentes/ui';

const hoje = () => new Date().toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' });

function statDe(icon: Stat['icon'], label: string, valor: number, ant: number | null, serie: number[], extra?: string): Stat {
  const d = ant === null ? null : delta(valor, ant);
  return {
    icon, label, value: eur(valor),
    delta: d === null ? (extra ?? '—') : `${d > 0 ? '+' : ''}${d}%`,
    deltaColor: d === null ? 'neutral' : d > 0 ? 'lime' : d < 0 ? 'rose' : 'neutral',
    series: serie, format: eur,
  };
}

export function Painel({ abrirArtigo, encomendar }: { abrirArtigo: (id: string) => void; encomendar: (varianteIds: string[]) => void }) {
  const { estado } = useStock();
  const [por, setPor] = useState<'un' | 'eur'>('un');
  const [tipo, setTipo] = useState<'todos' | Tipo>('todos');

  const d = useMemo(() => {
    // ao domingo a loja está fechada: mostra-se o último dia aberto
    const agora = new Date();
    const fechado = agora.getDay() === 0 && periodo(estado, 1, agora).un === 0;
    const ontem = new Date(agora); ontem.setDate(ontem.getDate() - 1); ontem.setHours(23, 59, 59);
    const p1 = periodo(estado, 1, fechado ? ontem : agora), p7 = periodo(estado, 7), p30 = periodo(estado, 30);
    const v = valorEmStock(estado);
    return {
      stats: [
        statDe(RiShoppingBag3Line, `${fechado ? 'Ontem (sábado)' : 'Vendas hoje'} · ${p1.un} artigos`, p1.eur, p1.anteriorEur, p1.serie),
        statDe(RiCalendarLine, `Últimos 7 dias · ${p7.un} artigos`, p7.eur, p7.anteriorEur, p7.serie),
        statDe(RiMoneyEuroCircleLine, `Últimos 30 dias · ${p30.un} artigos`, p30.eur, p30.anteriorEur, p30.serie),
        { ...statDe(RiArchiveLine, `Valor em stock (custo)`, v.eur, null, [], `${v.motas} motas · ${v.equip} un.`), series: undefined },
      ] as Stat[],
      rut: ruturas(estado),
      parado: stockParado(estado),
      meses: porMes(estado),
      semana: porDiaSemana(estado),
    };
  }, [estado]);

  const top = useMemo(() => maisVendidos(estado, 30, por, new Date(), tipo === 'todos' ? undefined : tipo).slice(0, 7), [estado, por, tipo]);
  const maxTop = Math.max(1, ...top.map((t) => t[por]));
  const valorParado = d.parado.reduce((s, p) => s + p.valor, 0);
  const maxSem = Math.max(1, ...d.semana.map((s) => s.media ?? 0));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline gap-3 px-1">
        <h1 className="text-title-1-semibold text-text-primary">Painel</h1>
        <span className="text-body-regular text-text-secondary first-letter:uppercase">{hoje()}</span>
      </div>

      <StatCards variant="sparkline" stats={d.stats} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Cartao>
          <CabecalhoCartao
            icone={RiTrophyLine}
            titulo="Mais vendidos"
            nota="últimos 30 dias"
            acoes={
              <>
                <SegmentedControl aria-label="Tipo" selectedKeys={[tipo]} onSelectionChange={(k) => setTipo(([...k][0] as typeof tipo) ?? 'todos')}>
                  <SegmentedControlItem id="todos">Tudo</SegmentedControlItem>
                  <SegmentedControlItem id="equip">Equipamento</SegmentedControlItem>
                  <SegmentedControlItem id="nova">Motas</SegmentedControlItem>
                </SegmentedControl>
                <SegmentedControl aria-label="Medir por" selectedKeys={[por]} onSelectionChange={(k) => setPor(([...k][0] as 'un' | 'eur') ?? 'un')}>
                  <SegmentedControlItem id="un">Unidades</SegmentedControlItem>
                  <SegmentedControlItem id="eur">€</SegmentedControlItem>
                </SegmentedControl>
              </>
            }
          />
          <ol className="flex flex-col px-2 pb-2">
            {top.map((t, i) => {
              const dt = t.unAnt > 0 ? t.un - t.unAnt : null;
              return (
                <li key={t.artigo.id}>
                  <button onClick={() => abrirArtigo(t.artigo.id)} className="grid w-full grid-cols-[28px_52px_minmax(0,1fr)_minmax(80px,180px)_92px_56px] items-center gap-3 rounded-2xl px-3 py-2 text-start outline-none transition-colors hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                    <span className={cx('tabular text-title-3-semibold', i === 0 ? 'text-accent-500' : 'text-text-tertiary')}>{i + 1}</span>
                    <Foto artigo={t.artigo} tamanho={52} />
                    <NomeArtigo artigo={t.artigo} sub={`${NOME_TIPO[t.artigo.tipo]} · ${t.artigo.categoria}`} />
                    <span className="flex items-center gap-2" aria-hidden>
                      <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-background-secondary-default">
                        <span className="block h-full rounded-full bg-accent-500" style={{ width: `${(t[por] / maxTop) * 100}%` }} />
                      </span>
                    </span>
                    <span className="tabular text-end text-body-semibold text-text-primary">{por === 'un' ? `${t.un} un.` : eur(t.eur)}</span>
                    <span className="flex justify-end">
                      {dt === null ? <Chip variant="caption" color="neutral">novo</Chip>
                        : <Chip color={dt > 0 ? 'lime' : dt < 0 ? 'rose' : 'neutral'}>{dt > 0 ? '+' : ''}{dt}</Chip>}
                    </span>
                  </button>
                </li>
              );
            })}
            {top.length === 0 && <Vazio icone={RiTrophyLine} titulo="Sem vendas neste filtro" texto="Nos últimos 30 dias não se vendeu nada deste tipo." />}
          </ol>
        </Cartao>

        <Cartao className="flex flex-col">
          <CabecalhoCartao
            icone={RiAlertLine}
            tom="perigo"
            titulo="Abaixo do mínimo"
            nota={`${d.rut.length} variantes`}
            acoes={d.rut.length > 0 && <Button size="small" variant="secondary" leadingIcon={RiInboxArchiveLine} onClick={() => encomendar(d.rut.map((r) => r.variante.id))}>Encomendar tudo</Button>}
          />
          {d.rut.length === 0 ? (
            <Vazio icone={RiAlertLine} titulo="Nada em falta" texto="Todas as variantes estão no mínimo ou acima." />
          ) : (
            <ul className="flex flex-col px-2 pb-2">
              {d.rut.slice(0, 7).map((r) => (
                <li key={r.variante.id} className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-background-primary-hover">
                  <button className="flex min-w-0 flex-1 items-center gap-3 text-start outline-none focus-visible:ring-2 focus-visible:ring-border-focus-ring rounded-xl" onClick={() => abrirArtigo(r.artigo.id)}>
                    <Foto artigo={r.artigo} tamanho={44} />
                    <NomeArtigo artigo={r.artigo} sub={`${r.variante.rotulo} · mínimo ${r.variante.minimo}`} />
                  </button>
                  <span className={cx('tabular w-14 text-end text-title-3-semibold', r.variante.stock === 0 ? 'text-text-error-primary' : 'text-text-primary')}>
                    {r.variante.stock}<span className="text-body-2-regular text-text-tertiary"> un.</span>
                  </span>
                  <Button size="small" variant="secondary" onClick={() => encomendar([r.variante.id])}>Encomendar</Button>
                </li>
              ))}
              {d.rut.length > 7 && <li className="px-3 py-2 text-body-2-regular text-text-secondary">e mais {d.rut.length - 7} no ecrã Receber</li>}
            </ul>
          )}
        </Cartao>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <OrdersChartCard
          title="Faturação nos últimos 12 meses"
          format={(v) => eur(v)}
          data={d.meses.map((m) => ({ label: m.rotulo, current: Math.round(m.atual), previous: Math.round(m.anterior) }))}
        />
        <div className="flex flex-col gap-4">
          <Cartao>
            <CabecalhoCartao icone={RiCalendarLine} titulo="Por dia da semana" nota="média, últimos 90 dias" />
            <div className="flex flex-col gap-2 px-5 pb-5">
              {d.semana.map((s) => {
                const pico = s.media === maxSem;
                return (
                  <div key={s.dia} className="grid grid-cols-[36px_1fr_84px] items-center gap-3">
                    <span className="text-body-2-medium text-text-secondary">{s.dia}</span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-background-secondary-default">
                      <span className={cx('block h-full rounded-full', pico ? 'bg-accent-500' : 'bg-background-quaternary-hover')} style={{ width: `${((s.media ?? 0) / maxSem) * 100}%` }} />
                    </span>
                    <span className="tabular text-end text-body-2-semibold text-text-primary">{s.media === null ? 'fechado' : eur(s.media)}</span>
                  </div>
                );
              })}
            </div>
          </Cartao>
          <Cartao>
            <CabecalhoCartao icone={RiTimeLine} titulo="Stock parado" nota="sem vendas há mais de 90 dias" />
            <div className="flex gap-6 px-5 pb-3">
              <div><p className="tabular text-title-2-semibold text-text-primary">{eur(valorParado)}</p><p className="text-caption-1-regular text-text-tertiary">imobilizado (custo)</p></div>
              <div><p className="tabular text-title-2-semibold text-text-primary">{d.parado.length}</p><p className="text-caption-1-regular text-text-tertiary">variantes</p></div>
            </div>
            <ul className="flex flex-col px-2 pb-2">
              {d.parado.slice(0, 4).map((p) => (
                <li key={p.variante.id}>
                  <button onClick={() => abrirArtigo(p.artigo.id)} className="flex w-full items-center gap-3 rounded-2xl px-3 py-2 text-start outline-none hover:bg-background-primary-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring">
                    <Foto artigo={p.artigo} tamanho={40} />
                    <NomeArtigo artigo={p.artigo} sub={`${p.variante.rotulo} · ${p.variante.stock} un.`} />
                    <Chip className="ms-auto" color="yellow">{p.dias} dias</Chip>
                    <span className="tabular w-20 text-end text-body-semibold text-text-primary">{eur(p.valor)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Cartao>
        </div>
      </div>
    </div>
  );
}
