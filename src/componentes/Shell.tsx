import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  RiClipboardLine, RiDashboardLine, RiInboxArchiveLine, RiShoppingCart2Line, RiStackLine,
} from '@remixicon/react';
import { cx } from '@/utils/cx';
import { Button } from '@/components/base/buttons/button';
import { SearchField } from '@/components/base/search-field/search-field';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Kbd } from '@/components/base/kbd/kbd';
import { Chip } from '@/components/base/badges/chip';
import { procurar, ruturas, eur } from '@/dados/motor';
import { useStock, type Ecra, type Tema } from '@/estado';
import { Foto } from './ui';

const NAV: { id: Ecra; nome: string; icone: typeof RiDashboardLine; tecla?: string }[] = [
  { id: 'painel', nome: 'Painel', icone: RiDashboardLine },
  { id: 'vender', nome: 'Vender', icone: RiShoppingCart2Line, tecla: 'V' },
  { id: 'receber', nome: 'Receber', icone: RiInboxArchiveLine, tecla: 'R' },
  { id: 'stock', nome: 'Stock', icone: RiStackLine, tecla: 'S' },
  { id: 'inventario', nome: 'Inventário', icone: RiClipboardLine, tecla: 'I' },
];

/** Logótipo oficial: quando houver o ficheiro, põe-se em public/ e indica-se aqui. */
const LOGO: Partial<Record<Tema, string>> = {};

function Marca({ tema }: { tema: Tema }) {
  const src = LOGO[tema];
  return (
    <div className="flex items-center gap-2.5 px-2 pb-5">
      {src ? (
        <img src={src} alt="IF Motor" className="h-7" />
      ) : (
        <span className={cx('grid size-8 place-items-center rounded-lg text-caption-1-bold', tema === 'if' ? 'bg-accent-500 text-white' : 'bg-text-primary text-background-primary-default')}>
          IF
        </span>
      )}
      <div className="leading-tight">
        <p className="text-body-semibold text-text-primary">IF Motor</p>
        <p className="text-caption-1-regular text-text-tertiary">Gestão de stock</p>
      </div>
    </div>
  );
}

export function Shell({ ecra, ir, tema, setTema, children, abrirArtigo }: {
  ecra: Ecra; ir: (e: Ecra, p?: Record<string, string>) => void; tema: Tema; setTema: (t: Tema) => void;
  children: ReactNode; abrirArtigo: (id: string) => void;
}) {
  const { estado } = useStock();
  const nRut = useMemo(() => ruturas(estado).length, [estado]);

  // atalhos: / procura, V R S I mudam de ecrã
  const procuraRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable], [role=dialog]') || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); procuraRef.current?.querySelector('input')?.focus(); return; }
      const n = NAV.find((x) => x.tecla?.toLowerCase() === e.key.toLowerCase());
      if (n) { e.preventDefault(); ir(n.id); }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [ir]);

  return (
    <div className="grid min-h-full grid-cols-[232px_1fr] bg-background-full">
      <aside className="sticky top-0 flex h-screen flex-col p-3">
        <nav aria-label="Principal" className="flex flex-1 flex-col gap-0.5 rounded-3xl border border-border-button-default bg-background-primary-default p-3 shadow-card">
          <Marca tema={tema} />
          {NAV.map((n) => {
            const ativo = n.id === ecra;
            return (
              <a
                key={n.id}
                href={`#${n.id}`}
                aria-current={ativo ? 'page' : undefined}
                className={cx(
                  'flex h-9 items-center gap-2.5 rounded-xl px-2.5 text-body-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-border-focus-ring',
                  ativo ? 'bg-background-secondary-default text-text-primary shadow-nav-selected' : 'text-text-secondary hover:bg-background-primary-hover hover:text-text-primary',
                )}
              >
                <n.icone aria-hidden className={cx('size-[18px]', ativo ? 'text-accent-500' : 'text-foreground-icon-secondary')} />
                {n.nome}
                {n.id === 'receber' && nRut > 0 ? (
                  <Chip className="ms-auto" color="rose" aria-label={`${nRut} variantes abaixo do mínimo`}>{nRut}</Chip>
                ) : n.tecla ? <Kbd className="ms-auto">{n.tecla}</Kbd> : null}
              </a>
            );
          })}
          <div className="mt-auto flex flex-col gap-2 px-1 pt-4">
            <p className="text-caption-1-medium text-text-tertiary">Aspeto</p>
            <SegmentedControl
              aria-label="Aspeto"
              selectedKeys={[tema]}
              onSelectionChange={(k) => { const v = [...k][0] as Tema | undefined; if (v) setTema(v); }}
              className="w-full"
            >
              <SegmentedControlItem id="claro" className="flex-1">BoardUI</SegmentedControlItem>
              <SegmentedControlItem id="if" className="flex-1">IF Motor</SegmentedControlItem>
            </SegmentedControl>
            <p className="text-caption-2-regular text-text-tertiary">Dados de demonstração</p>
          </div>
        </nav>
      </aside>
      <div className="min-w-0 px-5 pt-3 pb-10">
        <div className="sticky top-0 z-20 -mx-5 mb-4 flex items-center gap-3 bg-background-full px-5 py-3">
          <ProcuraRapida ref={procuraRef} abrirArtigo={abrirArtigo} vender={(id, v) => ir('vender', v ? { artigo: id, variante: v } : { artigo: id })} />
          <Button className="ms-auto" leadingIcon={RiShoppingCart2Line} onClick={() => ir('vender')}>
            Nova venda
          </Button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ProcuraRapida({ ref, abrirArtigo, vender }: { ref: React.Ref<HTMLDivElement>; abrirArtigo: (id: string) => void; vender: (id: string, v?: string) => void }) {
  const { estado } = useStock();
  const [q, setQ] = useState('');
  const [ativo, setAtivo] = useState(0);
  const res = useMemo(() => procurar(estado, q).slice(0, 7), [estado, q]);
  const aberto = q.trim().length > 0;

  const escolher = (i: number) => {
    const r = res[i];
    if (!r) return;
    if (r.variante) vender(r.artigo.id, r.variante.id); else abrirArtigo(r.artigo.id);
    setQ('');
  };

  return (
    <div ref={ref} className="relative w-full max-w-xl"
      onKeyDown={(e) => {
        if (!aberto) return;
        if (e.key === 'ArrowDown') { e.preventDefault(); setAtivo((a) => Math.min(a + 1, res.length - 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setAtivo((a) => Math.max(a - 1, 0)); }
        if (e.key === 'Enter') { e.preventDefault(); escolher(ativo); }
      }}
    >
      <SearchField
        aria-label="Procurar artigo"
        placeholder="Procurar artigo, marca ou ler código de barras…"
        value={q}
        onChange={(v) => { setQ(v); setAtivo(0); }}
        shape="rounded"
        clearLabel="Limpar"
      />
      {!aberto && <Kbd className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2">/</Kbd>}
      {aberto && (
        <div role="listbox" aria-label="Resultados" className="absolute inset-x-0 top-[calc(100%+6px)] z-30 overflow-hidden rounded-2xl border border-border-button-default bg-background-primary-default p-1.5 shadow-dropdown">
          {res.length === 0 ? (
            <p className="px-3 py-4 text-body-2-regular text-text-secondary">Nada encontrado para «{q}».</p>
          ) : res.map((r, i) => (
            <button
              key={r.artigo.id + (r.variante?.id ?? '')}
              role="option"
              aria-selected={i === ativo}
              onMouseEnter={() => setAtivo(i)}
              onClick={() => escolher(i)}
              className={cx('flex w-full items-center gap-3 rounded-xl p-2 text-start outline-none', i === ativo && 'bg-background-secondary-default')}
            >
              <Foto artigo={r.artigo} tamanho={36} className="rounded-lg" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-medium text-text-primary">{r.artigo.marca} {r.artigo.nome}</p>
                <p className="truncate text-body-2-regular text-text-secondary">{r.variante ? `${r.variante.rotulo} · código lido` : `${r.artigo.categoria} · ${r.artigo.variantes.reduce((s, v) => s + v.stock, 0)} em stock`}</p>
              </div>
              <span className="tabular text-body-medium text-text-primary">{eur(r.artigo.preco)}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
