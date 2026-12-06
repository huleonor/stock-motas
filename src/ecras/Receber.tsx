import { useEffect, useMemo, useState } from 'react';
import { RiAddLine, RiCheckLine, RiDeleteBinLine, RiInboxArchiveLine, RiTruckLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { NumberField } from '@/components/base/number-field/number-field';
import { SearchField } from '@/components/base/search-field/search-field';
import { Chip } from '@/components/base/badges/chip';
import { toast } from '@/components/base/toast/toast';
import { eur, procurar, ruturas } from '@/dados/motor';
import type { Artigo, Variante } from '@/dados/tipos';
import { useStock } from '@/estado';
import { CabecalhoCartao, Cartao, Foto, NomeArtigo, Vazio } from '@/componentes/ui';

interface LinhaEntrada { artigo: Artigo; variante: Variante; qtd: number }

export function Receber({ params }: { params: URLSearchParams }) {
  const { estado, receber } = useStock();
  const [linhas, setLinhas] = useState<LinhaEntrada[]>([]);
  const [q, setQ] = useState('');
  const sugestoes = useMemo(() => ruturas(estado), [estado]);

  const juntar = (artigo: Artigo, variante: Variante, qtd: number) =>
    setLinhas((ls) => (ls.some((l) => l.variante.id === variante.id) ? ls : [...ls, { artigo, variante, qtd }]));

  // vindo do painel: «Encomendar» com as variantes em falta
  useEffect(() => {
    const ids = params.get('variantes')?.split(',') ?? [];
    for (const r of ruturas(estado)) if (ids.includes(r.variante.id)) juntar(r.artigo, r.variante, Math.max(r.falta, r.variante.minimo));
    if (ids.length) history.replaceState(null, '', '#receber');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const encontrados = useMemo(() => (q.trim() ? procurar(estado, q).slice(0, 4) : []), [estado, q]);
  const porFornecedor = useMemo(() => {
    const m = new Map<string, LinhaEntrada[]>();
    for (const l of linhas) m.set(l.artigo.fornecedor, [...(m.get(l.artigo.fornecedor) ?? []), l]);
    return [...m.entries()];
  }, [linhas]);
  const unidades = linhas.reduce((s, l) => s + l.qtd, 0);
  const custo = linhas.reduce((s, l) => s + l.qtd * l.artigo.custo, 0);

  const confirmar = () => {
    receber(linhas.map((l) => ({ artigoId: l.artigo.id, varianteId: l.variante.id, qtd: l.qtd })), 'Encomenda');
    toast('Entrada registada', { status: 'success', description: `${unidades} unidades entraram no stock.` });
    setLinhas([]);
  };

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_420px]">
      <div className="flex min-w-0 flex-col gap-4">
        <h1 className="px-1 text-title-1-semibold text-text-primary">Receber encomenda</h1>
        <Cartao>
          <CabecalhoCartao icone={RiTruckLine} titulo="Entrada" nota={linhas.length ? `${unidades} unidades · custo ${eur(custo)}` : undefined}
            acoes={<SearchField aria-label="Juntar artigo" placeholder="Juntar artigo ou ler código…" value={q} onChange={setQ} size="small" className="w-72" />} />
          {encontrados.length > 0 && (
            <div className="mx-5 mb-3 flex flex-col gap-2 rounded-2xl bg-background-secondary-default p-3">
              {encontrados.map((r) => (
                <div key={r.artigo.id} className="flex flex-wrap items-center gap-2">
                  <Foto artigo={r.artigo} tamanho={32} className="rounded-lg" />
                  <span className="text-body-medium text-text-primary">{r.artigo.marca} {r.artigo.nome}</span>
                  {(r.variante ? [r.variante] : r.artigo.variantes).map((v) => (
                    <Button key={v.id} size="xs" variant="secondary" leadingIcon={RiAddLine} onClick={() => { juntar(r.artigo, v, 1); setQ(''); }}>
                      {v.rotulo.split(' · ')[0]}
                    </Button>
                  ))}
                </div>
              ))}
            </div>
          )}
          {linhas.length === 0 ? (
            <Vazio icone={RiInboxArchiveLine} titulo="Nada a receber ainda" texto="Junta as sugestões ao lado (o que está abaixo do mínimo) ou procura um artigo." />
          ) : (
            <div className="flex flex-col gap-4 px-2 pb-3">
              {porFornecedor.map(([forn, ls]) => (
                <div key={forn}>
                  <p className="px-3 pb-1 text-caption-1-semibold text-text-tertiary">{forn}</p>
                  {ls.map((l) => (
                    <div key={l.variante.id} className="flex items-center gap-3 rounded-2xl px-3 py-2 hover:bg-background-primary-hover">
                      <Foto artigo={l.artigo} tamanho={44} />
                      <NomeArtigo artigo={l.artigo} variante={l.variante} />
                      <span className="ms-auto text-body-2-regular text-text-tertiary tabular">tem {l.variante.stock}</span>
                      <NumberField aria-label="Quantidade a receber" size="small" className="w-32" minValue={1} value={l.qtd}
                        onChange={(v) => setLinhas((xs) => xs.map((x) => (x.variante.id === l.variante.id ? { ...x, qtd: Number.isFinite(v) ? v : 1 } : x)))} />
                      <Button size="xs" variant="ghost" iconOnly leadingIcon={RiDeleteBinLine} aria-label="Tirar" onClick={() => setLinhas((xs) => xs.filter((x) => x.variante.id !== l.variante.id))} />
                    </div>
                  ))}
                </div>
              ))}
              <div className="flex justify-end px-3 pt-1">
                <Button leadingIcon={RiCheckLine} onClick={confirmar}>Confirmar entrada de {unidades} un.</Button>
              </div>
            </div>
          )}
        </Cartao>
      </div>

      <Cartao className="h-fit">
        <CabecalhoCartao titulo="Sugestões" nota="abaixo do mínimo"
          acoes={sugestoes.length > 0 && <Button size="small" variant="secondary" onClick={() => sugestoes.forEach((r) => juntar(r.artigo, r.variante, Math.max(r.falta, r.variante.minimo)))}>Juntar todas</Button>} />
        <ul className="flex flex-col px-2 pb-2">
          {sugestoes.map((r) => {
            const ja = linhas.some((l) => l.variante.id === r.variante.id);
            return (
              <li key={r.variante.id} className="flex items-center gap-3 rounded-2xl px-3 py-2">
                <Foto artigo={r.artigo} tamanho={40} />
                <NomeArtigo artigo={r.artigo} sub={r.variante.rotulo} />
                {r.variante.stock === 0 ? <Chip className="ms-auto" color="rose">0 / {r.variante.minimo}</Chip> : <Chip className="ms-auto" color="yellow">{r.variante.stock} / {r.variante.minimo}</Chip>}
                <Button size="xs" variant={ja ? 'ghost' : 'secondary'} iconOnly leadingIcon={ja ? RiCheckLine : RiAddLine} disabled={ja} aria-label={ja ? 'Já está na entrada' : 'Juntar à entrada'} onClick={() => juntar(r.artigo, r.variante, Math.max(r.falta, r.variante.minimo))} />
              </li>
            );
          })}
          {sugestoes.length === 0 && <Vazio icone={RiCheckLine} titulo="Nada abaixo do mínimo" />}
        </ul>
      </Cartao>
    </div>
  );
}
