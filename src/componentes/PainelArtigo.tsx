import { useMemo, useState } from 'react';
import { RiInboxArchiveLine, RiShoppingCart2Line } from '@remixicon/react';
import { eur, stockTotal } from '@/dados/motor';
import type { Variante } from '@/dados/tipos';
import { useStock, type Ir } from '@/estado';
import { Botao, cx, EstadoTamanho, Janela, nomeCompleto } from './ui';

const TIPO_MOV = { venda: 'Venda', entrada: 'Entrada', ajuste: 'Correção' } as const;
const DIA = 86400000;

/** O artigo aberto a partir do Stock: tamanhos, «Corrigir» a contagem, e os últimos movimentos. */
export function PainelArtigo({ id, fechar, ir, corrigido }: { id: string | null; fechar: () => void; ir: Ir; corrigido: (texto: string) => void }) {
  const { estado } = useStock();
  const a = estado.artigos.find((x) => x.id === id);
  const movs = useMemo(() => (a ? estado.movimentos.filter((m) => m.artigoId === a.id).slice(-6).reverse() : []), [estado, a]);
  const vendidas30 = useMemo(() => {
    if (!a) return 0;
    const ini = Date.now() - 30 * DIA;
    return estado.movimentos.filter((m) => m.artigoId === a.id && m.tipo === 'venda' && +new Date(m.data) >= ini).reduce((s, m) => s - m.qtd, 0);
  }, [estado, a]);
  const emFalta = a?.variantes.filter((v) => v.stock < v.minimo) ?? [];

  return (
    <Janela
      lado
      aberta={!!a}
      fechar={fechar}
      titulo={a ? nomeCompleto(a) : ''}
      sub={a && `${a.categoria} · ${a.detalhe}`}
      rodape={a && (
        <>
          <Botao icone={RiInboxArchiveLine} disabled={emFalta.length === 0} onClick={() => { fechar(); ir('receber', { variantes: emFalta.map((v) => v.id).join(',') }); }}>
            Encomendar o que falta
          </Botao>
          <Botao tipo="principal" icone={RiShoppingCart2Line} disabled={stockTotal(a) === 0} onClick={() => { fechar(); ir('vender', { artigo: a.id }); }}>
            Vender
          </Botao>
        </>
      )}
    >
      {a && (
        <div className="flex flex-col gap-7">
          <img src={a.foto.replace('.jpg', '-g.jpg')} alt="" className="aspect-[5/3] w-full rounded-lg bg-fundo-2 object-cover" />
          <dl className="grid grid-cols-4 divide-x divide-linha border-y border-linha">
            {[['Preço', eur(a.preco)], ['Custo', eur(a.custo)], ['Em stock', `${stockTotal(a)}`], ['Vendidas (mês)', `${vendidas30}`]].map(([k, v]) => (
              <div key={k} className="px-3 py-3 first:ps-0">
                <dt className="text-sm text-tinta-2">{k}</dt>
                <dd className="num text-lg font-semibold">{v}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h3 className="mb-1 font-semibold">{a.tipo === 'equip' ? 'Tamanhos' : 'Unidades'}</h3>
            <p className="mb-3 text-tinta-2">Se a contagem na prateleira não bate certo, carrega em «Corrigir».</p>
            <ul className="divide-y divide-linha border-y border-linha">
              {a.variantes.map((v) => <LinhaTamanho key={v.id} v={v} nome={nomeCompleto(a)} corrigido={corrigido} />)}
            </ul>
          </section>

          <section>
            <h3 className="mb-3 font-semibold">Últimos movimentos</h3>
            {movs.length === 0 ? <p className="text-tinta-2">Ainda sem movimentos.</p> : (
              <ul className="divide-y divide-linha border-y border-linha">
                {movs.map((m) => (
                  <li key={m.id} className="flex items-center gap-4 py-2.5">
                    <span className="num w-24 text-tinta-2">{new Date(m.data).toLocaleDateString('pt-PT', { day: 'numeric', month: 'short', year: '2-digit' })}</span>
                    <span className="w-20">{TIPO_MOV[m.tipo]}</span>
                    <span className="min-w-0 flex-1 truncate text-tinta-2">{a.variantes.find((v) => v.id === m.varianteId)?.rotulo}</span>
                    <span className={cx('num font-medium', m.qtd > 0 && 'text-entrou')}>{m.qtd > 0 ? `+${m.qtd}` : m.qtd}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <p className="text-sm text-tinta-3">Fornecedor: {a.fornecedor}. Foto de demonstração.</p>
        </div>
      )}
    </Janela>
  );
}

function LinhaTamanho({ v, nome, corrigido }: { v: Variante; nome: string; corrigido: (texto: string) => void }) {
  const { contar } = useStock();
  const [editar, setEditar] = useState(false);
  const [n, setN] = useState(v.stock);
  const gravar = () => {
    if (n !== v.stock) { contar({ [v.id]: n }); corrigido(`${nome}, ${v.rotulo.split(' · ')[0]}: stock corrigido de ${v.stock} para ${n}`); }
    setEditar(false);
  };
  return (
    <li className="flex min-h-14 items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium">{v.rotulo}</p>
        <p className="font-mono text-sm text-tinta-3">{v.codigo}</p>
      </div>
      {editar ? (
        <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); gravar(); }}>
          <label className="sr-only" htmlFor={`c-${v.id}`}>Quantidade contada</label>
          <input id={`c-${v.id}`} type="number" inputMode="numeric" min={0} autoFocus value={n} onFocus={(e) => e.target.select()}
            onChange={(e) => { const x = parseInt(e.target.value, 10); setN(Number.isFinite(x) && x >= 0 ? x : 0); }}
            className="num h-11 w-20 rounded-md border border-tinta bg-papel text-center font-medium outline-none" />
          <Botao tipo="principal" type="submit">Gravar</Botao>
          <Botao tipo="simples" onClick={() => { setN(v.stock); setEditar(false); }}>Cancelar</Botao>
        </form>
      ) : (
        <>
          <span className="w-20 text-end"><EstadoTamanho v={v} /></span>
          <span className="num w-24 text-end"><span className="text-lg font-semibold">{v.stock}</span> <span className="text-sm text-tinta-3">mín. {v.minimo}</span></span>
          <Botao tipo="simples" onClick={() => { setN(v.stock); setEditar(true); }}>Corrigir</Botao>
        </>
      )}
    </li>
  );
}
