import { useCallback, useEffect, useState } from 'react';
import { Montra, type Acao, type Filtro } from '@/componentes/Montra';
import { Detalhe } from '@/componentes/Detalhe';

/** O ecrã único: a montra à esquerda, o artigo aberto à direita (vender, repor, corrigir). */
export function Stock({ params, avisar }: { params: URLSearchParams; avisar: (t: string) => void }) {
  const [aberto, setAberto] = useState<{ id: string; variante?: string; acao?: Acao } | null>(null);
  const abrir = useCallback((id: string, variante?: string, acao?: Acao) => setAberto({ id, variante, acao }), []);

  // vindo do Resumo: um artigo, ou o filtro «Em falta»
  useEffect(() => {
    const id = params.get('artigo');
    if (id) abrir(id);
  }, [params, abrir]);
  const filtro = (params.get('filtro') as Filtro | null) ?? undefined;

  return (
    <div className="grid lg:grid-cols-[minmax(0,1fr)_440px]">
      <h1 className="sr-only">Stock</h1>
      <div className="px-8 pt-6 pb-16">
        <Montra aberto={aberto?.id ?? null} onAbrir={abrir} filtroInicial={filtro} />
      </div>
      <Detalhe id={aberto?.id ?? null} varianteInicial={aberto?.variante} acaoInicial={aberto?.acao}
        fechar={() => setAberto(null)} onAbrir={abrir} avisar={avisar} />
    </div>
  );
}
