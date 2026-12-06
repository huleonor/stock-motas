import { useState } from 'react';
import { eur } from '@/dados/motor';
import { useStock } from '@/estado';
import { Montra } from '@/componentes/Montra';
import { juntarLinha, Lista, type LinhaLista } from '@/componentes/Lista';
import { Aviso, Botao, partes } from '@/componentes/ui';

export function Vender({ params }: { params: URLSearchParams }) {
  const { vender, anular } = useStock();
  const [linhas, setLinhas] = useState<LinhaLista[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);

  const total = linhas.reduce((s, l) => s + l.qtd * l.artigo.preco, 0);
  const un = linhas.reduce((s, l) => s + l.qtd, 0);

  const registar = () => {
    vender(linhas.map((l) => ({ artigoId: l.artigo.id, varianteId: l.variante.id, qtd: l.qtd })));
    setAviso(`Venda registada: ${un} ${un === 1 ? 'artigo' : 'artigos'}, ${eur(total)}`);
    setLinhas([]);
  };

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_400px]">
      <h1 className="sr-only">Vender</h1>
      <div className="px-8 pt-6 pb-16">
        <Montra modo="vender" abrir={params.get('artigo')} onEscolher={(a, v) => setLinhas((ls) => juntarLinha(ls, a, v, 1, v.stock))} />
      </div>
      <Lista
        titulo="Venda"
        vazio="Toca num artigo para o juntar à venda, ou lê o código de barras."
        linhas={linhas}
        max={(l) => l.variante.stock}
        sub={(l) => `${partes(l.variante).tam}${l.qtd > 1 ? ` · ${eur(l.artigo.preco)} cada` : ''}`}
        valor={(l) => eur(l.qtd * l.artigo.preco)}
        onQtd={(id, n) => setLinhas((ls) => ls.map((l) => (l.variante.id === id ? { ...l, qtd: n } : l)))}
        onTirar={(id) => setLinhas((ls) => ls.filter((l) => l.variante.id !== id))}
        rodape={
          <>
            <div className="flex items-baseline justify-between">
              <span className="text-tinta-2">Total</span>
              <span className="num text-3xl font-semibold tracking-[-0.02em]">{eur(total)}</span>
            </div>
            <Botao tipo="principal" grande disabled={linhas.length === 0} onClick={registar}>
              {linhas.length ? `Registar venda · ${eur(total)}` : 'Registar venda'}
            </Botao>
            {linhas.length > 0 && <Botao tipo="simples" onClick={() => setLinhas([])}>Limpar a venda</Botao>}
          </>
        }
      />
      {aviso && <Aviso texto={aviso} anular={anular} fechar={() => setAviso(null)} />}
    </div>
  );
}
