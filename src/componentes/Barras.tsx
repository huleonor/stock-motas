import { motion } from 'motion/react';
import { eur, type Mes } from '@/dados/motor';

/** Vendas por mês: barra escura deste ano, cinzenta clara do ano anterior. SVG próprio. */
export function Barras({ meses }: { meses: Mes[] }) {
  const W = 560, H = 230, base = H - 30, topo = 28;
  const max = Math.max(...meses.flatMap((m) => [m.atual, m.anterior]), 1);
  const passo = W / meses.length, larg = Math.min(12, passo / 3.2);
  const y = (v: number) => base - ((base - topo) * v) / max;
  const melhor = meses.reduce((b, m, i) => (m.atual > meses[b].atual ? i : b), 0);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img"
        aria-label={`Vendas por mês, últimos 12 meses. Melhor mês: ${meses[melhor].rotulo}, ${eur(meses[melhor].atual)}.`}>
        <line x1={0} x2={W} y1={base} y2={base} stroke="var(--color-linha-forte)" />
        {meses.map((m, i) => {
          const cx = passo * i + passo / 2;
          return (
            <g key={i}>
              <title>{`${m.rotulo}: ${eur(m.atual)} (ano anterior ${eur(m.anterior)})`}</title>
              <motion.rect x={cx - larg - 1} y={y(m.anterior)} width={larg} height={base - y(m.anterior)} rx={2} fill="var(--color-linha-forte)"
                style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                transition={{ duration: 0.5, ease: [0.2, 0, 0, 1], delay: 0.25 + i * 0.035 }} />
              <motion.rect x={cx + 1} y={y(m.atual)} width={larg} height={base - y(m.atual)} rx={2} fill="var(--color-tinta)"
                style={{ transformBox: 'fill-box', transformOrigin: 'bottom' }} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }}
                transition={{ duration: 0.5, ease: [0.2, 0, 0, 1], delay: 0.3 + i * 0.035 }}
                whileHover={{ opacity: 0.75 }} />
              <text x={cx} y={H - 8} textAnchor="middle" fontSize={14} fill={i === meses.length - 1 ? 'var(--color-tinta)' : 'var(--color-tinta-3)'} fontWeight={i === meses.length - 1 ? 600 : 400}>{m.rotulo}</text>
              {i === melhor && <text x={cx + 1 + larg / 2} y={y(m.atual) - 6} textAnchor="middle" fontSize={13} fill="var(--color-tinta-2)">{`${Math.round(m.atual / 1000)} mil €`}</text>}
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-2 flex gap-5 text-sm text-tinta-2">
        <span className="inline-flex items-center gap-2"><span aria-hidden className="size-2.5 rounded-sm bg-tinta" />Últimos 12 meses</span>
        <span className="inline-flex items-center gap-2"><span aria-hidden className="size-2.5 rounded-sm bg-linha-forte" />Ano anterior</span>
      </figcaption>
    </figure>
  );
}
