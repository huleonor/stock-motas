import { useCallback, useEffect, useState } from 'react';
import { cx } from '@/componentes/ui';
import { Montra, type Acao, type Filtro } from '@/componentes/Montra';
import { Detalhe } from '@/componentes/Detalhe';

/** O ecrã único: a montra; ao tocar num artigo abre-se o painel da direita (vender, repor, corrigir). */
export function Stock({ params, avisar }: { params: URLSearchParams; avisar: (t: string) => void }) {
  const [aberto, setAberto] = useState<{ id: string; variante?: string; acao?: Acao } | null>(null);
  const abrir = useCallback((id: string, variante?: string, acao?: Acao) => setAberto({ id, variante, acao }), []);

  // vindo do Resumo: um artigo, ou o filtro «Em falta»
  useEffect(() => {
    const id = params.get('artigo');
    if (id) abrir(id);
  }, [params, abrir]);
  // fechar o painel: a seta », Esc, ou um clique num sítio vazio da montra (fora das fotos, da procura e dos filtros)
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target instanceof HTMLInputElement)) setAberto(null); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  const cliqueFora = (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest('button, input, label, a, [role="menu"]')) setAberto(null);
  };
  const filtro = (params.get('filtro') as Filtro | null) ?? undefined;

  return (
    <div className={cx('grid transition-[grid-template-columns] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
      aberto ? 'lg:grid-cols-[minmax(0,1fr)_440px]' : 'lg:grid-cols-[minmax(0,1fr)_0px]')}>
      <h1 className="sr-only">Stock</h1>
      <div className="px-8 pt-6 pb-16" onClick={cliqueFora}>
        <Montra aberto={aberto?.id ?? null} onAbrir={abrir} filtroInicial={filtro} />
      </div>
      {aberto && <Detalhe id={aberto.id} varianteInicial={aberto.variante} acaoInicial={aberto.acao} fechar={() => setAberto(null)} avisar={avisar} />}
    </div>
  );
}
