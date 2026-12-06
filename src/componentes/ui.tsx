import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { RiAddLine, RiCloseLine, RiSubtractLine } from '@remixicon/react';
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
        'inline-flex shrink-0 items-center whitespace-nowrap justify-center gap-2 rounded-md font-medium transition-colors disabled:cursor-not-allowed',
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

/** Janela nativa (<dialog>): Esc e clicar fora fecham. `lado` faz dela um painel à direita. */
export function Janela({ aberta, fechar, titulo, sub, lado, children, rodape }: {
  aberta: boolean; fechar: () => void; titulo: string; sub?: ReactNode; lado?: boolean; children: ReactNode; rodape?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (aberta && !d.open) d.showModal();
    if (!aberta && d.open) d.close();
  }, [aberta]);
  return (
    <dialog
      ref={ref}
      aria-label={titulo}
      onClose={fechar}
      onClick={(e) => { if (e.target === e.currentTarget) fechar(); }}
      className={cx(
        'bg-papel p-0 text-tinta shadow-[0_24px_60px_-12px_rgb(27_26_24/0.28)]',
        lado ? 'painel-entra fixed inset-y-0 end-0 start-auto m-0 h-dvh max-h-none w-[min(560px,100vw)] max-w-none' : 'janela-entra m-auto w-[min(560px,calc(100vw-2rem))] rounded-xl',
      )}
    >
      {aberta && (
        <div className={cx('flex flex-col', lado && 'h-full')}>
          <header className="flex items-start gap-4 border-b border-linha px-6 py-5">
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-semibold tracking-[-0.01em]">{titulo}</h2>
              {sub && <p className="mt-0.5 text-tinta-2">{sub}</p>}
            </div>
            <button type="button" onClick={fechar} aria-label="Fechar" className="-me-2 grid size-11 place-items-center rounded-md text-tinta-2 hover:bg-fundo hover:text-tinta">
              <RiCloseLine aria-hidden className="size-5" />
            </button>
          </header>
          <div className={cx('px-6 py-5', lado && 'min-h-0 flex-1 overflow-y-auto')}>{children}</div>
          {rodape && <footer className="flex justify-end gap-2 border-t border-linha px-6 py-4">{rodape}</footer>}
        </div>
      )}
    </dialog>
  );
}

/** A faixa em baixo depois de registar, com «Anular». Some sozinha. */
export function Aviso({ texto, anular, fechar }: { texto: string; anular?: () => void; fechar: () => void }) {
  const f = useRef(fechar);
  f.current = fechar;
  useEffect(() => {
    const t = setTimeout(() => f.current(), 8000);
    return () => clearTimeout(t);
  }, [texto]);
  return (
    <div role="status" className="aviso-entra fixed bottom-6 start-1/2 z-50 flex -translate-x-1/2 items-center gap-4 rounded-lg bg-tinta py-2 ps-5 pe-2 text-papel shadow-[0_12px_32px_-8px_rgb(27_26_24/0.4)]">
      <span>{texto}</span>
      {anular && (
        <button type="button" onClick={() => { anular(); fechar(); }} className="h-10 rounded-md px-3 font-medium underline underline-offset-4 hover:bg-tinta-2 focus-visible:outline-papel">
          Anular
        </button>
      )}
      <button type="button" onClick={fechar} aria-label="Fechar aviso" className="grid size-10 place-items-center rounded-md text-papel/70 hover:bg-tinta-2 hover:text-papel focus-visible:outline-papel">
        <RiCloseLine aria-hidden className="size-[18px]" />
      </button>
    </div>
  );
}

/** Estado de um tamanho em palavras, com cor só quando há problema. */
export function EstadoTamanho({ v }: { v: Variante }) {
  if (v.stock === 0) return <span className="font-medium text-falta">Esgotado</span>;
  if (v.stock < v.minimo) return <span className="font-medium text-pouco">Poucos</span>;
  return <span className="text-tinta-3">Bem</span>;
}
