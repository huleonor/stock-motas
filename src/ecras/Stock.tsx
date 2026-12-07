import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CURVA } from '@/componentes/movimento';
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
    if (id) abrir(id, params.get('variante') ?? undefined, (params.get('acao') as Acao | null) ?? undefined);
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
    <div>
      <h1 className="sr-only">Stock</h1>
      <div className={cx('px-8 pt-6 pb-16 transition-[padding] duration-300 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none', aberto && 'lg:pe-[472px]')} onClick={cliqueFora}>
        <Montra aberto={aberto?.id ?? null} onAbrir={abrir} filtroInicial={filtro} />
      </div>
      {/* o painel entra pela direita e a montra estreita sem mudar o número de colunas: as fotos não trocam de lugar */}
      <AnimatePresence>
        {aberto && (
          <motion.div key="painel" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%', transition: { duration: 0.2, ease: [0.3, 0, 1, 1] } }}
            transition={{ duration: 0.32, ease: CURVA }}
            className="fixed end-0 top-16 bottom-0 z-30 w-full max-w-[440px] shadow-[-16px_0_40px_-24px_rgb(27_26_24/0.35)]">
            <Detalhe id={aberto.id} varianteInicial={aberto.variante} acaoInicial={aberto.acao} fechar={() => setAberto(null)} avisar={avisar} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
