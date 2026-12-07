import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CURVA } from '@/componentes/movimento';
import { Detalhe } from '@/componentes/Detalhe';
import type { Acao } from '@/componentes/Montra';

export type Aberto = { id: string; variante?: string; acao?: Acao } | null;

/** O artigo aberto no painel da direita; o Esc fecha-o. Serve o Stock e o Resumo. */
export function usePainel() {
  const [aberto, setAberto] = useState<Aberto>(null);
  const abrir = useCallback((id: string, variante?: string, acao?: Acao) => setAberto({ id, variante, acao }), []);
  const fechar = useCallback(() => setAberto(null), []);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape' && !(e.target instanceof HTMLInputElement)) setAberto(null); };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  /** um clique num sítio vazio (fora de botões, campos e menus) fecha o painel */
  const cliqueFora = useCallback((e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest('button, input, label, a, [role="menu"]')) setAberto(null);
  }, []);
  return { aberto, abrir, fechar, cliqueFora };
}

/** O painel entra pela direita; quem o usa dá margem ao conteúdo (lg:pe-[472px]) para nada ficar por baixo. */
export function PainelLateral({ aberto, fechar, avisar }: { aberto: Aberto; fechar: () => void; avisar: (t: string) => void }) {
  return (
    <AnimatePresence>
      {aberto && (
        <motion.div key="painel" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%', transition: { duration: 0.2, ease: [0.3, 0, 1, 1] } }}
          transition={{ duration: 0.32, ease: CURVA }}
          className="fixed end-0 top-16 bottom-0 z-30 w-full max-w-[440px] shadow-[-16px_0_40px_-24px_rgb(27_26_24/0.35)]">
          <Detalhe id={aberto.id} varianteInicial={aberto.variante} acaoInicial={aberto.acao} fechar={fechar} avisar={avisar} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
