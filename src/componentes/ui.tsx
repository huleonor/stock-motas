import type { ReactNode } from 'react';
import type { RemixiconComponentType } from '@remixicon/react';
import { cx } from '@/utils/cx';
import type { Artigo, Variante } from '@/dados/tipos';
import { Chip } from '@/components/base/badges/chip';

type Icone = RemixiconComponentType;

/** Cartão BoardUI: rounded-3xl com o filete de botão. */
export function Cartao({ className, children, ...p }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLElement>) {
  return (
    <section {...p} className={cx('min-w-0 rounded-3xl border border-border-button-default bg-background-primary-default shadow-card', className)}>
      {children}
    </section>
  );
}

export function CabecalhoCartao({ titulo, nota, icone: I, acoes, tom }: { titulo: ReactNode; nota?: ReactNode; icone?: Icone; acoes?: ReactNode; tom?: 'perigo' }) {
  return (
    <header className="flex flex-wrap items-center gap-x-2 gap-y-2 px-5 pt-4 pb-3">
      {I && <I aria-hidden className={cx('size-5', tom === 'perigo' ? 'text-foreground-icon-error' : 'text-foreground-icon-secondary')} />}
      <h2 className="text-headline-semibold text-text-primary">{titulo}</h2>
      {nota && <span className="text-body-2-regular text-text-tertiary">{nota}</span>}
      {acoes && <div className="ms-auto flex items-center gap-2">{acoes}</div>}
    </header>
  );
}

export function Foto({ artigo, tamanho = 44, className }: { artigo: Artigo; tamanho?: number; className?: string }) {
  return (
    <img
      src={artigo.foto}
      alt=""
      width={tamanho}
      height={tamanho}
      draggable={false}
      className={cx('shrink-0 rounded-xl bg-background-tertiary-default object-cover', className)}
      style={{ width: tamanho, height: tamanho }}
    />
  );
}

export function NomeArtigo({ artigo, variante, sub }: { artigo: Artigo; variante?: Variante; sub?: ReactNode }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-body-medium text-text-primary">
        {artigo.marca} {artigo.nome}
      </p>
      <p className="truncate text-body-2-regular text-text-secondary">{sub ?? variante?.rotulo ?? artigo.detalhe}</p>
    </div>
  );
}

/** Estado do stock de uma variante: palavra e cor só quando importa. */
export function EstadoStock({ v }: { v: Variante }) {
  if (v.stock === 0) return <Chip color="rose">Esgotado</Chip>;
  if (v.minimo > 0 && v.stock < v.minimo) return <Chip color="yellow">Abaixo do mínimo</Chip>;
  return <Chip variant="subtle" color="soft">{v.stock} em stock</Chip>;
}

export function Vazio({ icone: I, titulo, texto, children }: { icone: Icone; titulo: string; texto?: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
      <span className="grid size-10 place-items-center rounded-full bg-background-secondary-default">
        <I aria-hidden className="size-5 text-foreground-icon-secondary" />
      </span>
      <p className="text-body-medium text-text-primary">{titulo}</p>
      {texto && <p className="max-w-sm text-body-2-regular text-text-secondary">{texto}</p>}
      {children}
    </div>
  );
}
