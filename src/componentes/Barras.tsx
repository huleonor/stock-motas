import { useState } from 'react';
import { motion } from 'motion/react';
import { eur, type Mes } from '@/dados/motor';

const milEur = (v: number) => (v >= 1000 ? `${(v / 1000).toLocaleString('pt-PT', { maximumFractionDigits: v >= 10000 ? 0 : 1 })} mil €` : eur(v));

/** A legenda vai no cabeçalho do cartão que leva o gráfico. */
export function LegendaBarras() {
  return (
    <span className="flex gap-5 text-[15px] text-tinta-2">
      <span className="inline-flex items-center gap-2"><span aria-hidden className="size-3 rounded-sm bg-tinta" />Últimos 12 meses</span>
      <span className="inline-flex items-center gap-2"><span aria-hidden className="size-3 rounded-sm bg-linha-forte" />Ano anterior</span>
    </span>
  );
}

/** Vendas por mês: barra escura deste ano, cinzenta clara do ano anterior. SVG próprio, a toda a largura. */
export function Barras({ meses }: { meses: Mes[] }) {
  const W = 1100, H = 300, base = H - 36, topo = 34;
  const [sobre, setSobre] = useState<number | null>(null);
  const max = Math.max(...meses.flatMap((m) => [m.atual, m.anterior]), 1);
  const passo = W / meses.length, larg = Math.min(26, passo / 3.4);
  const y = (v: number) => base - ((base - topo) * v) / max;
  const melhor = meses.reduce((b, m, i) => (m.atual > meses[b].atual ? i : b), 0);
  const rotulo = sobre ?? melhor;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" onMouseLeave={() => setSobre(null)}
      aria-label={`Vendas por mês, últimos 12 meses. Melhor mês: ${meses[melhor].rotulo}, ${eur(meses[melhor].atual)}.`}>
      {[0.5, 1].map((f) => (
        <line key={f} x1={0} x2={W} y1={y(max * f)} y2={y(max * f)} stroke="var(--color-linha)" strokeDasharray="3 5" />
      ))}
      <line x1={0} x2={W} y1={base} y2={base} stroke="var(--color-linha-forte)" />
      {meses.map((m, i) => {
        const cx = passo * i + passo / 2;
        const ativo = sobre === i;
        return (
          <g key={i} onMouseEnter={() => setSobre(i)}>
            <title>{`${m.rotulo}: ${eur(m.atual)} (ano anterior ${eur(m.anterior)})`}</title>
            <rect x={cx - passo / 2} y={0} width={passo} height={H} fill={ativo ? 'var(--color-fundo)' : 'transparent'} rx={8} />
            <motion.rect x={cx - larg - 2} y={y(m.anterior)} width={larg} height={base - y(m.anterior)} rx={3} fill="var(--color-linha-forte)"
              style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
              transition={{ duration: 0.5, ease: [0.2, 0, 0, 1], delay: 0.25 + i * 0.035 }} />
            <motion.rect x={cx + 2} y={y(m.atual)} width={larg} height={base - y(m.atual)} rx={3} fill="var(--color-tinta)"
              style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
              transition={{ duration: 0.5, ease: [0.2, 0, 0, 1], delay: 0.3 + i * 0.035 }} />
            <text x={cx} y={H - 10} textAnchor="middle" fontSize={16}
              fill={ativo || i === meses.length - 1 ? 'var(--color-tinta)' : 'var(--color-tinta-3)'} fontWeight={ativo || i === meses.length - 1 ? 600 : 400}>{m.rotulo}</text>
            {i === rotulo && (
              <text x={cx + 2 + larg / 2} y={Math.min(y(m.atual), y(m.anterior)) - 10} textAnchor="middle" fontSize={16} fontWeight={600} fill="var(--color-tinta)">{milEur(m.atual)}</text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
