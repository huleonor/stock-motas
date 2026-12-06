import { useCallback, useState } from 'react';
import { Toaster } from '@/components/base/toast/toast';
import { EstadoProvider, useRota, useTema } from '@/estado';
import { Shell } from '@/componentes/Shell';
import { Ficha } from '@/componentes/Ficha';
import { Painel } from '@/ecras/Painel';
import { Vender } from '@/ecras/Vender';
import { Receber } from '@/ecras/Receber';
import { Stock } from '@/ecras/Stock';
import { Inventario } from '@/ecras/Inventario';

function Conteudo() {
  const { ecra, params, ir } = useRota();
  const [tema, setTema] = useTema();
  const [ficha, setFicha] = useState<string | null>(null);
  const encomendar = useCallback((ids: string[]) => ir('receber', { variantes: ids.join(',') }), [ir]);

  return (
    <Shell ecra={ecra} ir={ir} tema={tema} setTema={setTema} abrirArtigo={setFicha}>
      {ecra === 'painel' && <Painel abrirArtigo={setFicha} encomendar={encomendar} />}
      {ecra === 'vender' && <Vender params={params} />}
      {ecra === 'receber' && <Receber params={params} />}
      {ecra === 'stock' && <Stock abrirArtigo={setFicha} />}
      {ecra === 'inventario' && <Inventario />}
      <Ficha id={ficha} fechar={() => setFicha(null)} ir={ir} />
      <Toaster position="bottom-end" closeLabel="Fechar" aria-label="Avisos" />
    </Shell>
  );
}

export default function App() {
  return (
    <EstadoProvider>
      <Conteudo />
    </EstadoProvider>
  );
}
