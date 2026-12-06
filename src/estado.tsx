import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { gerarEstado } from './dados/catalogo';
import { aplicarContagem, movimentar, type Linha } from './dados/motor';
import type { Estado } from './dados/tipos';

const CHAVE = 'stock-motas:v1';

function carregar(): Estado {
  try {
    const s = localStorage.getItem(CHAVE);
    if (s) return JSON.parse(s) as Estado;
  } catch { /* começa do zero */ }
  return gerarEstado();
}

interface Ctx {
  estado: Estado;
  vender: (linhas: Linha[]) => void;
  receber: (linhas: Linha[], nota?: string) => void;
  contar: (contagens: Record<string, number>) => void;
  repor: () => void;
}

const Contexto = createContext<Ctx | null>(null);

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(carregar);
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento: fica só nesta sessão */ } }, [estado]);
  const vender = useCallback((l: Linha[]) => setEstado((e) => movimentar(e, 'venda', l)), []);
  const receber = useCallback((l: Linha[], nota?: string) => setEstado((e) => movimentar(e, 'entrada', l, new Date(), nota)), []);
  const contar = useCallback((c: Record<string, number>) => setEstado((e) => aplicarContagem(e, c)), []);
  const repor = useCallback(() => setEstado(gerarEstado()), []);
  const v = useMemo(() => ({ estado, vender, receber, contar, repor }), [estado, vender, receber, contar, repor]);
  return <Contexto.Provider value={v}>{children}</Contexto.Provider>;
}

export function useStock() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useStock fora do EstadoProvider');
  return c;
}

export type Ecra = 'painel' | 'vender' | 'receber' | 'stock' | 'inventario';
export type Tema = 'claro' | 'if';

/** Rota por hash simples (#vender). Os parâmetros (artigo a vender, variantes a
 *  encomendar) ficam em memória: o artefacto só aceita «#nome» no endereço. */
const ECRAS: Ecra[] = ['painel', 'vender', 'receber', 'stock', 'inventario'];
export function useRota() {
  const ler = (): Ecra => {
    const h = location.hash.replace(/^#\/?/, '').split(/[?/]/)[0];
    return (ECRAS as string[]).includes(h) ? (h as Ecra) : 'painel';
  };
  const [r, setR] = useState<{ ecra: Ecra; params: URLSearchParams }>(() => ({ ecra: ler(), params: new URLSearchParams() }));
  useEffect(() => {
    const f = () => setR((x) => (x.ecra === ler() ? x : { ecra: ler(), params: new URLSearchParams() }));
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const ir = useCallback((ecra: Ecra, params?: Record<string, string>) => {
    setR({ ecra, params: new URLSearchParams(params) });
    if (location.hash !== `#${ecra}`) history.pushState(null, '', `#${ecra}`);
    scrollTo({ top: 0 });
  }, []);
  return { ...r, ir };
}

export function useTema(): [Tema, (t: Tema) => void] {
  const inicial = (): Tema => {
    const q = new URLSearchParams(location.search).get('tema');
    if (q === 'if' || q === 'claro') return q;
    try { const t = localStorage.getItem(`stock-motas:tema:${import.meta.env.VITE_TEMA ?? 'claro'}`); if (t === 'if' || t === 'claro') return t; } catch { /* sem armazenamento */ }
    return import.meta.env.VITE_TEMA === 'if' ? 'if' : 'claro';
  };
  const [tema, setTema] = useState<Tema>(inicial);
  useEffect(() => {
    const h = document.documentElement;
    h.dataset.tema = tema;
    h.classList.toggle('dark', tema === 'if');
    try { localStorage.setItem(`stock-motas:tema:${import.meta.env.VITE_TEMA ?? 'claro'}`, tema); } catch { /* sem armazenamento */ }
  }, [tema]);
  return [tema, setTema];
}
