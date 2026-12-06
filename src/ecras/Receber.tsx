import { useEffect, useMemo, useState } from 'react';
import { RiListCheck2 } from '@remixicon/react';
import { ruturas } from '@/dados/motor';
import { useStock } from '@/estado';
import { Montra } from '@/componentes/Montra';
import { juntarLinha, Lista, type LinhaLista } from '@/componentes/Lista';
import { Aviso, Botao, partes } from '@/componentes/ui';

export function Receber({ params }: { params: URLSearchParams }) {
  const { estado, receber, anular } = useStock();
  const [linhas, setLinhas] = useState<LinhaLista[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  const faltas = useMemo(() => ruturas(estado), [estado]);
  const porJuntar = faltas.filter((r) => !linhas.some((l) => l.variante.id === r.variante.id));
  const un = linhas.reduce((s, l) => s + l.qtd, 0);

  const juntarFaltas = (so?: string[]) => setLinhas((ls) => {
    let n = ls;
    for (const r of faltas) if (!so || so.includes(r.variante.id)) {
      if (!n.some((l) => l.variante.id === r.variante.id)) n = juntarLinha(n, r.artigo, r.variante, Math.max(r.falta, r.variante.minimo));
    }
    return n;
  });

  // vindo do Stock ou do Resumo: «Encomendar» (estes tamanhos, ou tudo o que falta)
  useEffect(() => {
    if (params.get('faltas')) juntarFaltas();
    const ids = params.get('variantes')?.split(',').filter(Boolean);
    if (ids?.length) juntarFaltas(ids);
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const registar = () => {
    receber(linhas.map((l) => ({ artigoId: l.artigo.id, varianteId: l.variante.id, qtd: l.qtd })), 'Encomenda');
    setAviso(`Entrada registada: ${un} ${un === 1 ? 'unidade' : 'unidades'} no stock`);
    setLinhas([]);
  };

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_400px]">
      <h1 className="sr-only">Receber encomenda</h1>
      <div className="px-8 pt-6 pb-16">
        <Montra modo="receber" onEscolher={(a, v) => setLinhas((ls) => juntarLinha(ls, a, v, 1))} />
      </div>
      <Lista
        titulo="Entrada"
        vazio="Toca num artigo e escolhe o tamanho que chegou, ou junta de uma vez o que está em falta."
        linhas={linhas}
        sub={(l) => `${partes(l.variante).tam} · tem ${l.variante.stock}${l.variante.minimo ? `, mín. ${l.variante.minimo}` : ''}`}
        onQtd={(id, n) => setLinhas((ls) => ls.map((l) => (l.variante.id === id ? { ...l, qtd: n } : l)))}
        onTirar={(id) => setLinhas((ls) => ls.filter((l) => l.variante.id !== id))}
        topo={porJuntar.length > 0 && (
          <Botao icone={RiListCheck2} className="w-full" onClick={() => juntarFaltas()}>
            Juntar o que está em falta ({porJuntar.length})
          </Botao>
        )}
        rodape={
          <>
            <Botao tipo="principal" grande disabled={linhas.length === 0} onClick={registar}>
              {linhas.length ? `Dar entrada · ${un} un.` : 'Dar entrada'}
            </Botao>
            {linhas.length > 0 && <Botao tipo="simples" onClick={() => setLinhas([])}>Limpar a entrada</Botao>}
          </>
        }
      />
      {aviso && <Aviso texto={aviso} anular={anular} fechar={() => setAviso(null)} />}
    </div>
  );
}
