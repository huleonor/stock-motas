import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { cx } from './ui';

/** A curva da casa (Corporate): rápida a começar, suave a pousar. */
export const CURVA = [0.2, 0, 0, 1] as const;
export const SAIDA = [0.3, 0, 1, 1] as const;

/** Conta até ao valor (só na primeira vez e quando muda), respeitando quem pediu menos movimento. */
export function useContagem(valor: number, ms = 650) {
  const reduzir = useReducedMotion();
  const [v, setV] = useState(reduzir ? valor : 0);
  const de = useRef(reduzir ? valor : 0);
  useEffect(() => {
    if (reduzir) { setV(valor); de.current = valor; return; }
    const ini = performance.now(), a = de.current;
    let raf = 0;
    const passo = (t: number) => {
      const k = Math.min(1, (t - ini) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setV(a + (valor - a) * e);
      if (k < 1) raf = requestAnimationFrame(passo); else de.current = valor;
    };
    raf = requestAnimationFrame(passo);
    return () => { cancelAnimationFrame(raf); de.current = valor; };
  }, [valor, ms, reduzir]);
  return v;
}

/** Um número de stock que dá um pequeno salto quando muda (o que celebra pode ser Playful). */
export function NumeroStock({ valor, className }: { valor: number; className?: string }) {
  const primeiro = useRef(true);
  useEffect(() => { primeiro.current = false; }, []);
  return (
    <span className={cx('relative inline-grid overflow-hidden align-baseline', className)}>
      <motion.span
        key={valor}
        initial={primeiro.current ? false : { y: '-45%', opacity: 0, scale: 1.15 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 520, damping: 26 }}
        className="num"
      >
        {valor}
      </motion.span>
    </span>
  );
}
