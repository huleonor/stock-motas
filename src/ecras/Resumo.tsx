import { useMemo, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { RiAlertLine, RiBarChartLine, RiCalendarLine, RiHourglassLine, RiTrophyLine, type RemixiconComponentType } from '@remixicon/react';
import { CURVA, useContagem } from '@/componentes/movimento';
import { eur, maisVendidos, periodo, porMes, ruturas, stockParado } from '@/dados/motor';
import { useStock, type Ir } from '@/estado';
import { Barras } from '@/componentes/Barras';
import { Botao, Foto, nomeCompleto, partes } from '@/componentes/ui';

const DIA = 86400000;

function Euros({ v }: { v: number }) { return <>{eur(useContagem(v))}</>; }

function Bloco({ titulo, nota, children, acao, icone: I, i = 0 }: { titulo: string; nota?: string; children: ReactNode; acao?: ReactNode; icone: RemixiconComponentType; i?: number }) {
  return (
    <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: CURVA, delay: 0.12 + i * 0.07 }}
      className="flex flex-col gap-4 border-t border-linha-forte pt-5">
      <header className="flex items-baseline gap-3">
        <h2 className="flex items-center gap-2 self-center whitespace-nowrap text-lg font-semibold"><I aria-hidden className="size-5 text-tinta-3" />{titulo}</h2>
        {nota && <span className="text-tinta-2">{nota}</span>}
        {acao && <span className="ms-auto">{acao}</span>}
      </header>
      {children}
    </motion.section>
  );
}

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
    return {
      dia, rotuloDia,
      semana: periodo(estado, 7, agora),
      mes: periodo(estado, 30, agora),
      top: maisVendidos(estado, 30, 'un', agora).slice(0, 5),
      faltas: ruturas(estado),
      parados: stockParado(estado, 90, agora),
      meses: porMes(estado, agora),
    };
  }, [estado, agora]);
  const valorParado = r.parados.reduce((s, p) => s + p.valor, 0);

  return (
    <div className="mx-auto max-w-[1200px] px-8 pt-8 pb-16">
      <h1 className="text-[28px] font-semibold tracking-[-0.02em]">Resumo</h1>
      <p className="mb-8 text-tinta-2">{agora.toLocaleDateString('pt-PT', { weekday: 'long', day: 'numeric', month: 'long' })}{agora.getDay() === 0 ? ' · loja fechada' : ''}</p>

      <dl className="mb-10 grid grid-cols-3 border-y border-linha-forte">
        {[
          [r.rotuloDia, r.dia],
          ['Últimos 7 dias', r.semana],
          ['Últimos 30 dias', r.mes],
        ].map(([k, p], i) => {
          const per = p as typeof r.dia;
          return (
            <div key={i} className="border-linha py-5 not-first:border-s not-first:ps-6">
              <dt className="flex items-center gap-1.5 text-tinta-2"><RiCalendarLine aria-hidden className="size-4" />{k as string}</dt>
              <dd className="num text-[34px] leading-tight font-semibold tracking-[-0.02em]"><Euros v={per.eur} /></dd>
              <dd className="num text-tinta-2">{per.un} {per.un === 1 ? 'artigo vendido' : 'artigos vendidos'}</dd>
            </div>
          );
        })}
      </dl>

      <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
        <Bloco icone={RiTrophyLine} i={0} titulo="Mais vendidos" nota="últimos 30 dias">
          <ol className="divide-y divide-linha">
            {r.top.map((v, i) => (
              <li key={v.artigo.id}>
                <button type="button" onClick={() => abrirArtigo(v.artigo.id)} className="flex w-full items-center gap-4 rounded-md py-2.5 text-start hover:bg-fundo">
                  <span className="num w-5 text-center text-tinta-3">{i + 1}</span>
                  <Foto artigo={v.artigo} tamanho={44} />
                  <span className="min-w-0 flex-1 truncate font-medium">{nomeCompleto(v.artigo)}</span>
                  <span className="num w-16 text-end font-semibold">{v.un} un.</span>
                  <span className="num w-20 pe-2 text-end text-tinta-2">{eur(v.eur)}</span>
                </button>
              </li>
            ))}
          </ol>
        </Bloco>

        <Bloco icone={RiAlertLine} i={1} titulo="Falta encomendar" nota={r.faltas.length ? `${r.faltas.length} tamanhos` : undefined}
          acao={r.faltas.length > 0 && <Botao onClick={() => ir('stock', { filtro: 'falta' })}>Ver o que falta</Botao>}>
          {r.faltas.length === 0 ? <p className="text-tinta-2">Nada abaixo do mínimo.</p> : (
            <ul className="divide-y divide-linha">
              {r.faltas.slice(0, 5).map((f) => (
                <li key={f.variante.id}>
                  <button type="button" onClick={() => abrirArtigo(f.artigo.id)} className="flex w-full items-center gap-4 rounded-md py-2.5 text-start hover:bg-fundo">
                    <Foto artigo={f.artigo} tamanho={44} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{nomeCompleto(f.artigo)}</span>
                      <span className="block truncate text-tinta-2">{partes(f.variante).tam}</span>
                    </span>
                    <span className={f.variante.stock === 0 ? 'pe-2 font-medium text-falta' : 'pe-2 font-medium text-pouco'}>
                      {f.variante.stock === 0 ? 'Esgotado' : `Só ${f.variante.stock}`}
                    </span>
                  </button>
                </li>
              ))}
              {r.faltas.length > 5 && <li className="py-2.5 text-tinta-2">e mais {r.faltas.length - 5}</li>}
            </ul>
          )}
        </Bloco>

        <Bloco icone={RiBarChartLine} i={2} titulo="Vendas por mês" nota="para ver a época alta">
          <Barras meses={r.meses} />
        </Bloco>

        <Bloco icone={RiHourglassLine} i={3} titulo="Parado há mais de 90 dias" nota={r.parados.length ? `${eur(valorParado)} empatados` : undefined}>
          {r.parados.length === 0 ? <p className="text-tinta-2">Nada parado.</p> : (
            <ul className="divide-y divide-linha">
              {r.parados.slice(0, 5).map((p) => (
                <li key={p.variante.id}>
                  <button type="button" onClick={() => abrirArtigo(p.artigo.id)} className="flex w-full items-center gap-4 rounded-md py-2.5 text-start hover:bg-fundo">
                    <Foto artigo={p.artigo} tamanho={44} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{nomeCompleto(p.artigo)}</span>
                      <span className="block truncate text-tinta-2">{p.variante.rotulo} · {p.variante.stock} un.</span>
                    </span>
                    <span className="num text-end">
                      <span className="block font-medium">{p.dias} dias</span>
                      <span className="block pe-2 text-tinta-2">{eur(p.valor)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Bloco>
      </div>
    </div>
  );
}
