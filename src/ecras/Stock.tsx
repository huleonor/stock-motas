import { useCallback, useEffect, useState } from 'react';
import { BotaoPainel } from '@/componentes/Detalhe';
import { cx } from '@/componentes/ui';
import { Montra, type Acao, type Filtro } from '@/componentes/Montra';
import { Detalhe } from '@/componentes/Detalhe';

/** O ecrã único: a montra à esquerda, o artigo aberto à direita (vender, repor, corrigir). */
export function Stock({ params, avisar }: { params: URLSearchParams; avisar: (t: string) => void }) {
  const [aberto, setAberto] = useState<{ id: string; variante?: string; acao?: Acao } | null>(null);
  // o painel da direita esconde-se para a montra ocupar o ecrã todo; abrir um artigo volta a mostrá-lo
  const [painel, setPainel] = useState(() => localStorage.getItem('stock-motas:painel') !== 'fechado');
  useEffect(() => { try { localStorage.setItem('stock-motas:painel', painel ? 'aberto' : 'fechado'); } catch { /* sem armazenamento */ } }, [painel]);
  const abrir = useCallback((id: string, variante?: string, acao?: Acao) => { setAberto({ id, variante, acao }); setPainel(true); }, []);

  // vindo do Resumo: um artigo, ou o filtro «Em falta»
  useEffect(() => {
    const id = params.get('artigo');
    if (id) abrir(id);
  }, [params, abrir]);
  // fechar o artigo: Esc, ou um clique num sítio vazio da montra (fora das fotos, da procura e dos filtros)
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
      painel ? 'lg:grid-cols-[minmax(0,1fr)_440px]' : 'lg:grid-cols-[minmax(0,1fr)_56px]')}>
      <h1 className="sr-only">Stock</h1>
      <div className="px-8 pt-6 pb-16" onClick={cliqueFora}>
        <Montra aberto={painel ? aberto?.id ?? null : null} onAbrir={abrir} filtroInicial={filtro} />
      </div>
      {painel
        ? <Detalhe id={aberto?.id ?? null} varianteInicial={aberto?.variante} acaoInicial={aberto?.acao}
            fechar={() => setAberto(null)} onAbrir={abrir} avisar={avisar} esconder={() => setPainel(false)} />
        : (
          <aside aria-label="Painel escondido" className="hidden border-s border-linha bg-fundo px-2 pt-3 lg:sticky lg:top-16 lg:block lg:h-[calc(100dvh-4rem)] lg:self-start">
            <BotaoPainel aberto={false} onClick={() => setPainel(true)} />
          </aside>
        )}
    </div>
  );
}
