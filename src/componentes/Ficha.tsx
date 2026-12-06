import { useMemo } from 'react';
import { RiInboxArchiveLine, RiShoppingCart2Line } from '@remixicon/react';
import { Drawer, DrawerBody, DrawerFooter, DrawerHeader } from '@/components/base/drawer/drawer';
import { Button } from '@/components/base/buttons/button';
import { Table, TableBody, TableCell, TableColumn, TableHeader, TableRow } from '@/components/base/table/table';
import { eur, stockTotal } from '@/dados/motor';
import { NOME_TIPO } from '@/dados/tipos';
import { useStock, type Ecra } from '@/estado';
import { EstadoStock } from './ui';

const TIPO_MOV = { venda: 'Venda', entrada: 'Entrada', ajuste: 'Ajuste' } as const;

export function Ficha({ id, fechar, ir }: { id: string | null; fechar: () => void; ir: (e: Ecra, p?: Record<string, string>) => void }) {
  const { estado } = useStock();
  const a = estado.artigos.find((x) => x.id === id);
  const movs = useMemo(() => (a ? estado.movimentos.filter((m) => m.artigoId === a.id).slice(-8).reverse() : []), [estado, a]);
  const vendas30 = useMemo(() => {
    if (!a) return 0;
    const ini = Date.now() - 30 * 86400000;
    return estado.movimentos.filter((m) => m.artigoId === a.id && m.tipo === 'venda' && +new Date(m.data) >= ini).reduce((s, m) => s - m.qtd, 0);
  }, [estado, a]);

  return (
    <Drawer isOpen={!!a} onOpenChange={(o) => !o && fechar()} size="lg" aria-label="Ficha do artigo">
      {a && (
        <>
          <DrawerHeader title={`${a.marca} ${a.nome}`} description={`${NOME_TIPO[a.tipo]} · ${a.categoria} · ${a.detalhe}`} closeLabel="Fechar" />
          <DrawerBody>
            <div className="flex flex-col gap-5">
              <img src={a.foto.replace('.jpg', '-g.jpg')} alt="" className="aspect-[5/3] w-full rounded-2xl bg-background-tertiary-default object-cover" />
              <dl className="grid grid-cols-4 gap-3">
                {[
                  ['Preço', eur(a.preco)], ['Custo', eur(a.custo)], ['Em stock', `${stockTotal(a)} un.`], ['Vendidas (30 d)', `${vendas30} un.`],
                ].map(([k, v]) => (
                  <div key={k} className="rounded-2xl bg-background-secondary-default px-3 py-2.5">
                    <dt className="text-caption-1-regular text-text-tertiary">{k}</dt>
                    <dd className="tabular text-headline-semibold text-text-primary">{v}</dd>
                  </div>
                ))}
              </dl>
              <div>
                <h3 className="pb-2 text-headline-semibold text-text-primary">{a.tipo === 'equip' ? 'Tamanhos' : 'Unidades'}</h3>
                <Table aria-label="Variantes" size="sm">
                  <TableHeader>
                    <TableColumn isRowHeader>Variante</TableColumn>
                    <TableColumn>Código</TableColumn>
                    <TableColumn>Stock</TableColumn>
                    <TableColumn>Mín.</TableColumn>
                    <TableColumn>Estado</TableColumn>
                  </TableHeader>
                  <TableBody>
                    {a.variantes.map((v) => (
                      <TableRow key={v.id}>
                        <TableCell>{v.rotulo}</TableCell>
                        <TableCell><span className="font-mono text-caption-1-regular text-text-secondary">{v.codigo}</span></TableCell>
                        <TableCell><span className="tabular">{v.stock}</span></TableCell>
                        <TableCell><span className="tabular text-text-secondary">{v.minimo}</span></TableCell>
                        <TableCell><EstadoStock v={v} /></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div>
                <h3 className="pb-2 text-headline-semibold text-text-primary">Últimos movimentos</h3>
                <ul className="flex flex-col divide-y divide-separator-border">
                  {movs.map((m) => (
                    <li key={m.id} className="flex items-center gap-3 py-2 text-body-2-regular">
                      <span className="w-28 text-text-secondary tabular">{new Date(m.data).toLocaleDateString('pt-PT', { day: '2-digit', month: 'short', year: '2-digit' })}</span>
                      <span className="w-16 text-text-primary">{TIPO_MOV[m.tipo]}</span>
                      <span className="flex-1 truncate text-text-secondary">{a.variantes.find((v) => v.id === m.varianteId)?.rotulo}{m.nota ? ` · ${m.nota}` : ''}</span>
                      <span className={m.qtd < 0 ? 'tabular text-text-primary' : 'tabular text-state-success-text'}>{m.qtd > 0 ? `+${m.qtd}` : m.qtd}</span>
                    </li>
                  ))}
                  {movs.length === 0 && <li className="py-2 text-body-2-regular text-text-secondary">Sem movimentos registados.</li>}
                </ul>
              </div>
              <p className="text-caption-1-regular text-text-tertiary">Fornecedor: {a.fornecedor}. Foto de demonstração.</p>
            </div>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="secondary" leadingIcon={RiInboxArchiveLine} onClick={() => { fechar(); ir('receber', { variantes: a.variantes.filter((v) => v.stock < v.minimo).map((v) => v.id).join(',') }); }}>
              Encomendar
            </Button>
            <Button leadingIcon={RiShoppingCart2Line} disabled={stockTotal(a) === 0} onClick={() => { fechar(); ir('vender', { artigo: a.id }); }}>
              Vender
            </Button>
          </DrawerFooter>
        </>
      )}
    </Drawer>
  );
}
