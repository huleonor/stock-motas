import { useState } from 'react';
import { motion } from 'motion/react';
import { RiBarChartBoxLine, RiRefreshLine, RiStackLine } from '@remixicon/react';
import { ECRAS, EstadoProvider, useRota, useStock } from '@/estado';
import { cx, Aviso } from '@/componentes/ui';
import { Stock } from '@/ecras/Stock';
import { Resumo } from '@/ecras/Resumo';

/** O logótipo oficial: quando houver o ficheiro, põe-se em public/ (ex.: public/logo.svg) e indica-se aqui. */
const LOGO_OFICIAL: string | null = null;

function Logotipo() {
  if (LOGO_OFICIAL) return <img src={LOGO_OFICIAL} alt="IF Motor" className="h-8 w-auto" />;
  // provisório, até haver o ficheiro oficial
  return (
    <span aria-label="IF Motor" className="flex items-center gap-1.5 select-none">
      <span aria-hidden className="grid h-8 place-items-center rounded-md bg-tinta px-2 text-[17px] font-black tracking-[-0.04em] text-papel italic">IF</span>
      <span aria-hidden className="text-[19px] font-black tracking-[-0.03em] italic">MOTOR</span>
    </span>
  );
}

function Conteudo() {
  const { ecra, params, ir } = useRota();
  const { anular, repor } = useStock();
  const [aviso, setAviso] = useState<string | null>(null);

  return (
    <div className="min-h-dvh bg-papel">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-10 border-b border-linha bg-papel px-8">
        <Logotipo />
        <nav aria-label="Principal" className="flex h-full gap-1">
          {ECRAS.map((e) => {
            const ativo = e.id === ecra;
            return (
              <a key={e.id} href={`#${e.id}`} aria-current={ativo ? 'page' : undefined}
                onClick={(ev) => { ev.preventDefault(); ir(e.id); }}
                className={cx('relative flex h-full items-center gap-2 px-4 text-[16px] font-medium transition-colors',
                  ativo ? 'text-tinta' : 'text-tinta-2 hover:text-tinta')}>
                {e.id === 'stock' ? <RiStackLine aria-hidden className="size-[18px]" /> : <RiBarChartBoxLine aria-hidden className="size-[18px]" />}
                {e.nome}
                {ativo && <motion.span layoutId="separador" className="absolute inset-x-3 bottom-0 h-0.5 rounded-full bg-tinta" transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }} />}
              </a>
            );
          })}
        </nav>
        <button type="button" onClick={() => { repor(); setAviso('Dados de demonstração repostos'); }} title="Repor os dados de demonstração" aria-label="Repor os dados de demonstração"
          className="group ms-auto grid size-10 place-items-center rounded-md text-tinta-3 transition-colors hover:bg-fundo-2 hover:text-tinta">
          <RiRefreshLine aria-hidden className="size-[18px] transition-transform duration-300 group-hover:rotate-180" />
        </button>
      </header>

      <motion.main key={ecra} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.2, 0, 0, 1] }}>
        {ecra === 'stock' && <Stock params={params} avisar={setAviso} />}
        {ecra === 'resumo' && <Resumo ir={ir} abrirArtigo={(id) => ir('stock', { artigo: id })} />}
      </motion.main>

      {aviso && <Aviso texto={aviso} anular={aviso.startsWith('Dados') ? undefined : anular} fechar={() => setAviso(null)} />}
    </div>
  );
}

export default function App() {
  return (
    <EstadoProvider>
      <Conteudo />
    </EstadoProvider>
  );
}
