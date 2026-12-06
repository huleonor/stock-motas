import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CURVA } from '@/componentes/movimento';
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
    <div className={painel ? 'grid lg:grid-cols-[minmax(0,1fr)_440px]' : 'grid'}>
      <h1 className="sr-only">Stock</h1>
      <div className="px-8 pt-6 pb-16" onClick={cliqueFora}>
        <Montra aberto={painel ? aberto?.id ?? null : null} onAbrir={abrir} filtroInicial={filtro} painel={painel} alternarPainel={() => setPainel((x) => !x)} />
      </div>
      <AnimatePresence initial={false}>
        {painel && (
          <motion.div key="painel" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, transition: { duration: 0 } }}
            transition={{ duration: 0.24, ease: CURVA }} className="lg:sticky lg:top-16 lg:self-start">
            <Detalhe id={aberto?.id ?? null} varianteInicial={aberto?.variante} acaoInicial={aberto?.acao}
              fechar={() => setAberto(null)} onAbrir={abrir} avisar={avisar} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
