import { useMemo, useState } from 'react';
import { RiStackLine } from '@remixicon/react';
import { SearchField } from '@/components/base/search-field/search-field';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Select, SelectItem } from '@/components/base/select/select';
import { procurar, ruturas, stockTotal, valorEmStock, eur } from '@/dados/motor';
import { useStock } from '@/estado';
import { CartaoArtigo } from '@/componentes/CartaoArtigo';
import { Cartao, Vazio } from '@/componentes/ui';
import { CATEGORIAS, naCategoria } from './Vender';

type Filtro = 'todos' | 'falta' | 'esgotado';

export function Stock({ abrirArtigo }: { abrirArtigo: (id: string) => void }) {
  const { estado } = useStock();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('Tudo');
  const [filtro, setFiltro] = useState<Filtro>('todos');
  const [ordem, setOrdem] = useState<'nome' | 'stock' | 'preco'>('nome');

  const emFalta = useMemo(() => new Set(ruturas(estado).map((r) => r.artigo.id)), [estado]);
  const lista = useMemo(() => {
    let l = q.trim() ? procurar(estado, q).map((r) => r.artigo) : [...estado.artigos];
    l = l.filter((a) => naCategoria(a, cat));
    if (filtro === 'falta') l = l.filter((a) => emFalta.has(a.id));
    if (filtro === 'esgotado') l = l.filter((a) => a.variantes.some((v) => v.stock === 0));
    return l.sort((a, b) => ordem === 'stock' ? stockTotal(a) - stockTotal(b) : ordem === 'preco' ? b.preco - a.preco : `${a.marca} ${a.nome}`.localeCompare(`${b.marca} ${b.nome}`));
  }, [estado, q, cat, filtro, ordem, emFalta]);
  const v = valorEmStock(estado);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-baseline gap-3 px-1">
        <h1 className="text-title-1-semibold text-text-primary">Stock</h1>
        <span className="tabular text-body-regular text-text-secondary">{v.motas} motas · {v.equip} un. de equipamento · {eur(v.eur)} a custo</span>
      </div>
      <div className="flex flex-wrap items-center gap-3 px-1">
        <SegmentedControl aria-label="Categoria" selectedKeys={[cat]} onSelectionChange={(k) => setCat(([...k][0] as string) ?? 'Tudo')}>
          {CATEGORIAS.map((c) => <SegmentedControlItem key={c} id={c}>{c}</SegmentedControlItem>)}
        </SegmentedControl>
        <SegmentedControl aria-label="Estado" selectedKeys={[filtro]} onSelectionChange={(k) => setFiltro(([...k][0] as Filtro) ?? 'todos')}>
          <SegmentedControlItem id="todos">Todos</SegmentedControlItem>
          <SegmentedControlItem id="falta">Abaixo do mínimo</SegmentedControlItem>
          <SegmentedControlItem id="esgotado">Com esgotados</SegmentedControlItem>
        </SegmentedControl>
        <div className="ms-auto flex items-center gap-2">
          <Select aria-label="Ordenar" selectedKey={ordem} onSelectionChange={(k) => setOrdem(k as typeof ordem)} size="sm" className="w-44">
            <SelectItem id="nome">Ordenar por nome</SelectItem>
            <SelectItem id="stock">Menos stock primeiro</SelectItem>
            <SelectItem id="preco">Preço mais alto</SelectItem>
          </Select>
          <SearchField aria-label="Filtrar stock" placeholder="Filtrar…" value={q} onChange={setQ} size="small" className="w-56" />
        </div>
      </div>
      {lista.length === 0 ? (
        <Cartao><Vazio icone={RiStackLine} titulo="Nenhum artigo com estes filtros" texto="Experimenta «Tudo» e «Todos»." /></Cartao>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
          {lista.map((a) => <CartaoArtigo key={a.id} artigo={a} onAbrir={() => abrirArtigo(a.id)} />)}
        </div>
      )}
    </div>
  );
}
