import { useMemo, useState } from 'react';
import { ruturas } from '@/dados/motor';
import { ECRAS, EstadoProvider, useRota, useStock } from '@/estado';
import { cx, Aviso } from '@/componentes/ui';
import { PainelArtigo } from '@/componentes/PainelArtigo';
import { Vender } from '@/ecras/Vender';
import { Receber } from '@/ecras/Receber';
import { Stock } from '@/ecras/Stock';
import { Resumo } from '@/ecras/Resumo';

function Conteudo() {
  const { ecra, params, ir } = useRota();
  const { estado, anular, repor } = useStock();
  const [artigo, setArtigo] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const nFalta = useMemo(() => ruturas(estado).length, [estado]);

  return (
    <div className="min-h-dvh bg-papel">
      <header className="sticky top-0 z-30 flex h-16 items-center gap-10 border-b border-linha bg-papel px-8">
        {/* o logótipo oficial entra aqui quando houver o ficheiro */}
        <span className="text-lg font-bold tracking-[-0.02em]">IF Motor</span>
        <nav aria-label="Principal" className="flex h-full gap-1">
          {ECRAS.map((e) => {
            const ativo = e.id === ecra;
            return (
              <a key={e.id} href={`#${e.id}`} aria-current={ativo ? 'page' : undefined}
                onClick={(ev) => { ev.preventDefault(); ir(e.id); }}
                className={cx('relative flex h-full items-center gap-2 px-4 text-[16px] font-medium transition-colors',
                  ativo ? 'text-tinta after:absolute after:inset-x-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-tinta' : 'text-tinta-2 hover:text-tinta')}>
                {e.nome}
                {e.id === 'receber' && nFalta > 0 && (
                  <span className="num rounded-full bg-falta-fundo px-2 py-0.5 text-sm font-semibold text-falta" title={`${nFalta} tamanhos em falta`}>{nFalta}</span>
                )}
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
        {ecra === 'vender' && <Vender params={params} />}
        {ecra === 'receber' && <Receber params={params} />}
        {ecra === 'stock' && <Stock abrirArtigo={setArtigo} />}
        {ecra === 'resumo' && <Resumo ir={ir} abrirArtigo={setArtigo} />}
      </main>

      <PainelArtigo id={artigo} fechar={() => setArtigo(null)} ir={ir} corrigido={setAviso} />
      {aviso && <Aviso texto={aviso} anular={anular} fechar={() => setAviso(null)} />}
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
