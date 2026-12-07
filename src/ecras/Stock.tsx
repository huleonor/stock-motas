import { useEffect } from 'react';
import { cx } from '@/componentes/ui';
import { Montra, type Acao, type Filtro } from '@/componentes/Montra';
import { PainelLateral, usePainel } from '@/componentes/Painel';

/** O ecrã único: a montra; ao tocar num artigo abre-se o painel da direita (vender, repor). */
export function Stock({ params, avisar }: { params: URLSearchParams; avisar: (t: string) => void }) {
  const { aberto, abrir, fechar, cliqueFora } = usePainel();

  // vindo de outro ecrã: um artigo, ou o filtro «Em falta»
  useEffect(() => {
    const id = params.get('artigo');
    if (id) abrir(id, params.get('variante') ?? undefined, (params.get('acao') as Acao | null) ?? undefined);
  }, [params, abrir]);
  const filtro = (params.get('filtro') as Filtro | null) ?? undefined;

  return (
    <div>
      <h1 className="sr-only">Stock</h1>
      {/* a montra estreita sem mudar o número de colunas: as fotos não trocam de lugar */}
      <div className={cx('px-8 pt-6 pb-16 transition-[padding] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none', aberto && 'lg:pe-[472px]')} onClick={cliqueFora}>
        <Montra aberto={aberto?.id ?? null} onAbrir={abrir} filtroInicial={filtro} />
      </div>
      <PainelLateral aberto={aberto} fechar={fechar} avisar={avisar} />
    </div>
  );
}
