import { useState } from 'react';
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
                className={cx('relative flex h-full items-center px-4 text-[16px] font-medium transition-colors',
                  ativo ? 'text-tinta after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-tinta' : 'text-tinta-2 hover:text-tinta')}>
                {e.nome}
              </a>
            );
          })}
        </nav>
        <span className="ms-auto flex items-center gap-1 text-sm text-tinta-3">
          Dados de demonstração
          <button type="button" onClick={() => { repor(); setAviso('Dados de demonstração repostos'); }} className="h-9 rounded-md px-2 underline underline-offset-4 hover:text-tinta">Repor</button>
        </span>
      </header>

      <main>
        {ecra === 'stock' && <Stock params={params} avisar={setAviso} />}
        {ecra === 'resumo' && <Resumo ir={ir} abrirArtigo={(id) => ir('stock', { artigo: id })} />}
      </main>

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
