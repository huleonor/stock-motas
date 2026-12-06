import { useMemo, useState } from 'react';
import { RiCheckLine, RiClipboardLine, RiRefreshLine } from '@remixicon/react';
import { Button } from '@/components/base/buttons/button';
import { NumberField } from '@/components/base/number-field/number-field';
import { SegmentedControl, SegmentedControlItem } from '@/components/base/segmented-control/segmented-control';
import { Chip } from '@/components/base/badges/chip';
import { AlertDialog } from '@/components/base/modal/modal';
import { toast } from '@/components/base/toast/toast';
import { cx } from '@/utils/cx';
import { useStock } from '@/estado';
import { CabecalhoCartao, Cartao, Foto } from '@/componentes/ui';
import { rotuloCurto } from '@/componentes/CartaoArtigo';
import { CATEGORIAS, naCategoria } from './Vender';

export function Inventario() {
  const { estado, contar, repor } = useStock();
  const [cat, setCat] = useState('Capacetes');
  const [contagem, setContagem] = useState<Record<string, number>>({});
  const [confirmar, setConfirmar] = useState(false);
  const [reporAberto, setReporAberto] = useState(false);

  const artigos = useMemo(() => estado.artigos.filter((a) => naCategoria(a, cat)), [estado, cat]);
  const diferencas = useMemo(() => {
    const out: { id: string; d: number }[] = [];
    for (const a of estado.artigos) for (const v of a.variantes) {
      const c = contagem[v.id];
      if (c !== undefined && c !== v.stock) out.push({ id: v.id, d: c - v.stock });
    }
    return out;
  }, [estado, contagem]);

  const aplicar = () => {
    contar(contagem);
    toast('Inventário aplicado', { status: 'success', description: `${diferencas.length} ${diferencas.length === 1 ? 'ajuste gravado' : 'ajustes gravados'}.` });
    setContagem({});
    setConfirmar(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3 px-1">
        <h1 className="text-title-1-semibold text-text-primary">Inventário</h1>
        <SegmentedControl aria-label="Categoria" selectedKeys={[cat]} onSelectionChange={(k) => setCat(([...k][0] as string) ?? 'Tudo')}>
          {CATEGORIAS.filter((c) => c !== 'Tudo').map((c) => <SegmentedControlItem key={c} id={c}>{c}</SegmentedControlItem>)}
        </SegmentedControl>
        <div className="ms-auto flex items-center gap-2">
          <Button variant="ghost" size="small" leadingIcon={RiRefreshLine} onClick={() => setReporAberto(true)}>Repor dados de demonstração</Button>
          <Button leadingIcon={RiCheckLine} disabled={diferencas.length === 0} onClick={() => setConfirmar(true)}>
            Aplicar {diferencas.length || ''} {diferencas.length === 1 ? 'ajuste' : 'ajustes'}
          </Button>
        </div>
      </div>
      <p className="px-1 text-body-2-regular text-text-secondary">Escreve o que contaste na prateleira. Só se grava o que for diferente do sistema.</p>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        {artigos.map((a) => (
          <Cartao key={a.id}>
            <div className="flex items-center gap-3 px-5 pt-4 pb-2">
              <Foto artigo={a} tamanho={40} />
              <CabecalhoCartao titulo={`${a.marca} ${a.nome}`} />
            </div>
            <div className="grid grid-cols-[minmax(0,1fr)_64px_140px_72px] items-center gap-x-3 px-5 pb-1 text-caption-1-medium text-text-tertiary">
              <span>Variante</span><span className="text-end">Sistema</span><span>Contado</span><span className="text-end">Diferença</span>
            </div>
            <ul className="flex flex-col px-3 pb-3">
              {a.variantes.map((v) => {
                const c = contagem[v.id];
                const d = c === undefined ? null : c - v.stock;
                return (
                  <li key={v.id} className={cx('grid grid-cols-[minmax(0,1fr)_64px_140px_72px] items-center gap-x-3 rounded-xl px-2 py-1', d && 'bg-background-secondary-default')}>
                    <span className="truncate text-body-2-medium text-text-primary">{rotuloCurto(a, v)}</span>
                    <span className="tabular text-end text-body-2-regular text-text-secondary">{v.stock}</span>
                    <NumberField aria-label={`Contado ${v.rotulo}`} size="small" minValue={0} placeholder="—"
                      value={c ?? NaN}
                      onChange={(n) => setContagem((x) => { const y = { ...x }; if (Number.isFinite(n)) y[v.id] = n; else delete y[v.id]; return y; })} />
                    <span className="flex justify-end">
                      {d === null ? <span className="text-text-tertiary">—</span> : d === 0 ? <Chip variant="caption" color="lime">certo</Chip> : <Chip color={d > 0 ? 'lime' : 'rose'}>{d > 0 ? `+${d}` : d}</Chip>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Cartao>
        ))}
      </div>
      {artigos.length === 0 && <Cartao><CabecalhoCartao icone={RiClipboardLine} titulo="Nada nesta categoria" /></Cartao>}

      <AlertDialog
        isOpen={confirmar}
        onOpenChange={setConfirmar}
        title="Aplicar o inventário?"
        description={`O stock de ${diferencas.length} ${diferencas.length === 1 ? 'variante passa' : 'variantes passa'} a ser o que contaste. Fica registado como ajuste.`}
        variant="default"
        icon={RiClipboardLine}
        confirmLabel="Aplicar"
        cancelLabel="Cancelar"
        onConfirm={aplicar}
      />
      <AlertDialog
        isOpen={reporAberto}
        onOpenChange={setReporAberto}
        title="Repor os dados de demonstração?"
        description="Apaga as vendas, entradas e ajustes feitos neste browser e volta ao catálogo inicial."
        confirmLabel="Repor"
        cancelLabel="Cancelar"
        onConfirm={() => { repor(); setContagem({}); setReporAberto(false); toast('Dados repostos', { status: 'information' }); }}
      />
    </div>
  );
}
