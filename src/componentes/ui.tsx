import { useEffect, useRef, type ButtonHTMLAttributes } from 'react';
import { motion } from 'motion/react';
import { RiAddLine, RiArrowGoBackLine, RiCloseLine, RiSubtractLine } from '@remixicon/react';
import type { Artigo, Variante } from '@/dados/tipos';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

type Icone = typeof RiAddLine;

/** Botões: «principal» (tinta cheia), «normal» (papel com linha), «simples» (só texto). */
export function Botao({ tipo = 'normal', grande, icone: I, className, children, ...p }:
  ButtonHTMLAttributes<HTMLButtonElement> & { tipo?: 'principal' | 'normal' | 'simples'; grande?: boolean; icone?: Icone }) {
  return (
    <button
      type="button"
      {...p}
      className={cx(
        'inline-flex shrink-0 items-center whitespace-nowrap justify-center gap-2 rounded-md font-medium transition-[background-color,color,border-color,transform] duration-150 ease-[cubic-bezier(0.2,0,0,1)] active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100',
        grande ? 'h-14 px-5 text-[17px]' : 'h-11 px-4',
        tipo === 'principal' && 'bg-tinta text-papel hover:bg-tinta-2 disabled:bg-fundo-2 disabled:text-tinta-3',
        tipo === 'normal' && 'border border-linha-forte bg-papel text-tinta hover:bg-fundo disabled:text-tinta-3',
        tipo === 'simples' && 'text-tinta-2 hover:bg-fundo hover:text-tinta disabled:text-tinta-3',
        className,
      )}
    >
      {I && <I aria-hidden className="size-[18px]" />}
      {children}
    </button>
  );
}

export function Foto({ artigo, tamanho, className }: { artigo: Artigo; tamanho: number; className?: string }) {
  return (
    <img src={artigo.foto} alt="" width={tamanho} height={tamanho}
      className={cx('shrink-0 rounded-md bg-fundo-2 object-cover', className)} style={{ width: tamanho, height: tamanho }} />
  );
}

/** «M · Preto mate» → { tam: 'M', resto: 'Preto mate' }; uma mota tem só a cor. */
export function partes(v: Variante) {
  const [tam, ...resto] = v.rotulo.split(' · ');
  return { tam, resto: resto.join(' · ') };
}

export const nomeCompleto = (a: Artigo) => `${a.marca} ${a.nome}`;

/** − n +, com 44px de toque. */
export function Quantidade({ valor, min = 1, max, onChange, rotulo }: { valor: number; min?: number; max?: number; onChange: (n: number) => void; rotulo: string }) {
  const limitar = (n: number) => Math.max(min, max === undefined ? n : Math.min(max, n));
  return (
    <div className="inline-flex h-11 items-center rounded-md border border-linha-forte bg-papel" role="group" aria-label={rotulo}>
      <button type="button" aria-label="Menos um" disabled={valor <= min} onClick={() => onChange(limitar(valor - 1))}
        className="grid h-full w-10 place-items-center rounded-s-md text-tinta-2 hover:bg-fundo disabled:text-linha-forte">
        <RiSubtractLine aria-hidden className="size-[18px]" />
      </button>
      <input
        type="number" inputMode="numeric" aria-label={rotulo} value={valor} min={min} max={max}
        onChange={(e) => { const n = parseInt(e.target.value, 10); if (Number.isFinite(n)) onChange(limitar(n)); }}
        onFocus={(e) => e.target.select()}
        className="num h-full w-10 border-x border-linha bg-transparent text-center font-medium outline-none focus-visible:bg-fundo"
      />
      <button type="button" aria-label="Mais um" disabled={max !== undefined && valor >= max} onClick={() => onChange(limitar(valor + 1))}
        className="grid h-full w-10 place-items-center rounded-e-md text-tinta-2 hover:bg-fundo disabled:text-linha-forte">
        <RiAddLine aria-hidden className="size-[18px]" />
      </button>
    </div>
  );
}

/** A faixa em baixo depois de registar, com «Anular». Entra com mola, o visto desenha-se, e some sozinha. */
export function Aviso({ texto, anular, fechar }: { texto: string; anular?: () => void; fechar: () => void }) {
  const f = useRef(fechar);
  f.current = fechar;
  useEffect(() => {
    const t = setTimeout(() => f.current(), 8000);
    return () => clearTimeout(t);
  }, [texto]);
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-6 z-50 flex justify-center">
      <motion.div
        key={texto}
        role="status"
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
        className="pointer-events-auto relative flex items-center gap-3 overflow-hidden rounded-lg bg-tinta py-2 ps-4 pe-2 text-papel shadow-[0_12px_32px_-8px_rgb(27_26_24/0.4)]"
      >
        <svg aria-hidden viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <motion.circle cx="12" cy="12" r="9" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, ease: [0.2, 0, 0, 1] }} opacity={0.45} />
          <motion.path d="m8 12.5 2.7 2.7L16.2 9.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, delay: 0.18, ease: [0.2, 0, 0, 1] }} />
        </svg>
        <span>{texto}</span>
        {anular && (
          <button type="button" onClick={() => { anular(); fechar(); }} className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 font-medium underline underline-offset-4 transition-colors hover:bg-tinta-2 focus-visible:outline-papel">
            <RiArrowGoBackLine aria-hidden className="size-4" />Anular
          </button>
        )}
        <button type="button" onClick={fechar} aria-label="Fechar aviso" className="grid size-10 place-items-center rounded-md text-papel/70 transition-colors hover:bg-tinta-2 hover:text-papel focus-visible:outline-papel">
          <RiCloseLine aria-hidden className="size-[18px]" />
        </button>
        <motion.span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-papel/30"
          initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 8, ease: 'linear' }} />
      </motion.div>
    </div>
  );
}
