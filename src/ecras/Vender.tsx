import { useEffect, useMemo, useState } from 'react';
import { RiCheckLine, RiDeleteBinLine, RiShoppingCart2Line } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { NumberField } from '@/components/base/number-field/number-field';
import { SearchField } from '@/components/base/search-field/search-field';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { toast } from '@/components/base/toast/toast';
import { eur, procurar } from '@/dados/motor';
import type { Artigo, Variante } from '@/dados/tipos';
import { useStock } from '@/estado';
import { CartaoArtigo, EscolherVariante, rotuloCurto } from '@/componentes/CartaoArtigo';
import { CabecalhoCartao, Cartao, Foto, Vazio } from '@/componentes/ui';

interface LinhaVenda { artigo: Artigo; variante: Variante; qtd: number }

export const CATEGORIAS = ['Tudo', 'Motas', 'Capacetes', 'Casacos', 'Luvas', 'Botas'] as const;
export const naCategoria = (a: Artigo, c: string) =>
  c === 'Tudo' || (c === 'Motas' ? a.tipo !== 'equip' : a.categoria === c);

export function Vender({ params }: { params: URLSearchParams }) {
  const { estado, vender } = useStock();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('Tudo');
  const [aberto, setAberto] = useState<string | null>(null);
  const [linhas, setLinhas] = useState<LinhaVenda[]>([]);

  const juntar = (artigo: Artigo, variante: Variante) => {
    setLinhas((ls) => {
      const i = ls.findIndex((l) => l.variante.id === variante.id);
      if (i >= 0) return ls.map((l, j) => (j === i ? { ...l, qtd: Math.min(l.qtd + 1, variante.stock) } : l));
      return [...ls, { artigo, variante, qtd: 1 }];
    });
    setAberto(null);
  };

  // vindo da procura rápida (código lido ou artigo escolhido)
  useEffect(() => {
    const a = estado.artigos.find((x) => x.id === params.get('artigo'));
    if (!a) return;
    const v = a.variantes.find((x) => x.id === params.get('variante'));
    if (v && v.stock > 0) juntar(a, v);
    else if (a.variantes.filter((x) => x.stock > 0).length === 1) juntar(a, a.variantes.find((x) => x.stock > 0)!);
    else { setAberto(a.id); setCat('Tudo'); setQ(`${a.marca} ${a.nome}`); }
    history.replaceState(null, '', '#vender');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const lista = useMemo(() => {
    const base = q.trim() ? procurar(estado, q).map((r) => r.artigo) : estado.artigos;
    return base.filter((a) => naCategoria(a, cat));
  }, [estado, q, cat]);

  const total = linhas.reduce((s, l) => s + l.qtd * l.artigo.preco, 0);
  const unidades = linhas.reduce((s, l) => s + l.qtd, 0);

  const confirmar = () => {
    vender(linhas.map((l) => ({ artigoId: l.artigo.id, varianteId: l.variante.id, qtd: l.qtd })));
    toast('Venda registada', { status: 'success', description: `${unidades} ${unidades === 1 ? 'artigo' : 'artigos'} · ${eur(total)}. O stock já baixou.` });
    setLinhas([]);
  };

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-3 px-1">
          <h1 className="text-title-1-semibold text-text-primary">Vender</h1>
          <SegmentedControl aria-label="Categoria" selectedKeys={[cat]} onSelectionChange={(k) => setCat(([...k][0] as string) ?? 'Tudo')}>
            {CATEGORIAS.map((c) => <SegmentedControlItem key={c} id={c}>{c}</SegmentedControlItem>)}
          </SegmentedControl>
          <SearchField aria-label="Filtrar" placeholder="Filtrar…" value={q} onChange={setQ} className="ms-auto w-56" size="small" />
        </div>
        {lista.length === 0 ? (
          <Cartao><Vazio icone={RiShoppingCart2Line} titulo="Nenhum artigo" texto="Muda a categoria ou limpa o filtro." /></Cartao>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(230px,1fr))] gap-4">
            {lista.map((a) => {
              const comStock = a.variantes.filter((v) => v.stock > 0);
              return (
                <CartaoArtigo
                  key={a.id}
                  artigo={a}
                  selecionado={aberto === a.id}
                  onAbrir={() => (comStock.length === 1 ? juntar(a, comStock[0]) : setAberto(aberto === a.id ? null : a.id))}
                >
                  {aberto === a.id ? <EscolherVariante artigo={a} onEscolher={(v) => juntar(a, v)} /> : undefined}
                </CartaoArtigo>
              );
            })}
          </div>
        )}
      </div>

      <Cartao className="sticky top-20 flex h-fit max-h-[calc(100vh-6rem)] flex-col self-start">
        <CabecalhoCartao icone={RiShoppingCart2Line} titulo="Venda" nota={unidades ? `${unidades} ${unidades === 1 ? 'artigo' : 'artigos'}` : undefined} />
        {linhas.length === 0 ? (
          <Vazio icone={RiShoppingCart2Line} titulo="Ainda sem artigos" texto="Toca num artigo e escolhe o tamanho, ou lê o código de barras na procura." />
        ) : (
          <ul className="flex min-h-0 flex-col gap-1 overflow-y-auto px-3">
            {linhas.map((l, i) => (
              <li key={l.variante.id} className="flex items-center gap-3 rounded-2xl p-2">
                <Foto artigo={l.artigo} tamanho={48} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-medium text-text-primary">{l.artigo.marca} {l.artigo.nome}</p>
                  <p className="truncate text-body-2-regular text-text-secondary">{rotuloCurto(l.artigo, l.variante)} · {eur(l.artigo.preco)}</p>
                  {l.variante.stock > 1 && (
                    <NumberField
                      aria-label="Quantidade"
                      size="small"
                      className="mt-1.5 w-28"
                      minValue={1}
                      maxValue={l.variante.stock}
                      value={l.qtd}
                      onChange={(v) => setLinhas((ls) => ls.map((x, j) => (j === i ? { ...x, qtd: Number.isFinite(v) ? v : 1 } : x)))}
                    />
                  )}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="tabular text-body-semibold text-text-primary">{eur(l.qtd * l.artigo.preco)}</span>
                  <Button size="xs" variant="ghost" iconOnly leadingIcon={RiDeleteBinLine} aria-label="Tirar da venda" onClick={() => setLinhas((ls) => ls.filter((_, j) => j !== i))} />
                </div>
              </li>
            ))}
          </ul>
        )}
        <footer className="mt-auto flex flex-col gap-3 border-t border-separator-border px-5 pt-4 pb-5">
          <div className="flex items-baseline justify-between">
            <span className="text-body-medium text-text-secondary">Total</span>
            <span className="tabular text-title-1-semibold text-text-primary">{eur(total)}</span>
          </div>
          <Button leadingIcon={RiCheckLine} disabled={linhas.length === 0} onClick={confirmar} className="w-full">
            Confirmar venda
          </Button>
        </footer>
      </Cartao>
    </div>
  );
}
