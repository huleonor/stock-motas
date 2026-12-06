import type { ReactNode } from 'react';
import { RiDeleteBinLine } from '@remixicon/react';
import type { Artigo, Variante } from '@/dados/tipos';
import { Foto, nomeCompleto, Quantidade } from './ui';

export interface LinhaLista { artigo: Artigo; variante: Variante; qtd: number }

/** O lado direito de Vender e de Receber: o que vai ser registado, com − + e o botão final. */
export function Lista({ titulo, vazio, linhas, max, sub, valor, onQtd, onTirar, topo, rodape }: {
  titulo: string; vazio: string; linhas: LinhaLista[];
  max?: (l: LinhaLista) => number | undefined; sub: (l: LinhaLista) => string; valor?: (l: LinhaLista) => string;
  onQtd: (id: string, n: number) => void; onTirar: (id: string) => void; topo?: ReactNode; rodape: ReactNode;
}) {
  return (
    <aside aria-label={titulo} className="flex min-h-0 flex-col border-s border-linha bg-fundo lg:sticky lg:top-16 lg:self-start lg:h-[calc(100dvh-4rem)]">
      <header className="flex items-baseline justify-between px-6 pt-6 pb-3">
        <h2 className="text-xl font-semibold tracking-[-0.01em]">{titulo}</h2>
        {linhas.length > 0 && <span className="num text-tinta-2">{linhas.reduce((s, l) => s + l.qtd, 0)} un.</span>}
      </header>
      {topo && <div className="px-6 pb-3">{topo}</div>}
      {linhas.length === 0 ? (
        <p className="mx-6 rounded-lg border border-dashed border-linha-forte px-5 py-8 text-center text-tinta-2">{vazio}</p>
      ) : (
        <ul className="min-h-0 flex-1 divide-y divide-linha overflow-y-auto border-y border-linha bg-papel">
          {linhas.map((l) => (
            <li key={l.variante.id} className="flex gap-3 px-6 py-3">
              <Foto artigo={l.artigo} tamanho={52} />
              <div className="flex min-w-0 flex-1 flex-col gap-2">
                <div className="flex items-start gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{nomeCompleto(l.artigo)}</p>
                    <p className="truncate text-tinta-2">{sub(l)}</p>
                  </div>
                  {valor && <span className="num font-semibold">{valor(l)}</span>}
                </div>
                <div className="flex items-center justify-between">
                  <Quantidade rotulo={`Quantidade de ${nomeCompleto(l.artigo)}`} valor={l.qtd} max={max?.(l)} onChange={(n) => onQtd(l.variante.id, n)} />
                  <button type="button" onClick={() => onTirar(l.variante.id)}
                    className="inline-flex h-11 items-center gap-1.5 rounded-md px-3 text-tinta-2 hover:bg-fundo hover:text-falta">
                    <RiDeleteBinLine aria-hidden className="size-[18px]" /> Tirar
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
      <footer className="mt-auto flex flex-col gap-3 px-6 pt-4 pb-6">{rodape}</footer>
    </aside>
  );
}

/** Juntar uma linha (ou somar-lhe um) sem passar do máximo. */
export function juntarLinha(ls: LinhaLista[], artigo: Artigo, variante: Variante, qtd = 1, max?: number): LinhaLista[] {
  const i = ls.findIndex((l) => l.variante.id === variante.id);
  const lim = (n: number) => (max === undefined ? n : Math.min(n, max));
  if (i >= 0) return ls.map((l, j) => (j === i ? { ...l, qtd: lim(l.qtd + qtd) } : l));
  return [...ls, { artigo, variante, qtd: lim(qtd) }];
}
