import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { gerarEstado } from './dados/catalogo';
import { aplicarContagem, movimentar, type Linha } from './dados/motor';
import type { Estado } from './dados/tipos';

const CHAVE = 'stock-motas:v2';

function carregar(): Estado {
  try {
    const s = localStorage.getItem(CHAVE);
    if (s) {
      // as fotos vêm sempre do catálogo: um estado guardado antes de uma troca de fotos não fica sem imagens
      const guardado = JSON.parse(s) as Estado;
      const fotos = new Map(gerarEstado().artigos.map((a) => [a.id, a.foto]));
      return { ...guardado, artigos: guardado.artigos.map((a) => ({ ...a, foto: fotos.get(a.id) ?? a.foto })) };
    }
  } catch { /* começa do zero */ }
  return gerarEstado();
}

interface Ctx {
  estado: Estado;
  vender: (linhas: Linha[]) => void;
  receber: (linhas: Linha[], nota?: string) => void;
  contar: (contagens: Record<string, number>) => void;
  /** desfaz o último registo (venda, entrada ou correção) */
  anular: () => void;
  repor: () => void;
}

const Contexto = createContext<Ctx | null>(null);

export function EstadoProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(carregar);
  // o estado de antes do último registo: o motor nunca muda o estado que recebe, por isso basta guardá-lo
  const anterior = useRef<Estado | null>(null);
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(estado)); } catch { /* sem armazenamento: fica só nesta sessão */ } }, [estado]);

  const registar = useCallback((f: (e: Estado) => Estado) => setEstado((e) => {
    const n = f(e);
    if (n !== e) anterior.current = e;
    return n;
  }), []);
  const vender = useCallback((l: Linha[]) => registar((e) => movimentar(e, 'venda', l)), [registar]);
  const receber = useCallback((l: Linha[], nota?: string) => registar((e) => movimentar(e, 'entrada', l, new Date(), nota)), [registar]);
  const contar = useCallback((c: Record<string, number>) => registar((e) => aplicarContagem(e, c)), [registar]);
  const anular = useCallback(() => {
    const a = anterior.current;
    if (!a) return;
    anterior.current = null;
    setEstado(a);
  }, []);
  const repor = useCallback(() => { anterior.current = null; setEstado(gerarEstado()); }, []);
  const v = useMemo(() => ({ estado, vender, receber, contar, anular, repor }), [estado, vender, receber, contar, anular, repor]);
  return <Contexto.Provider value={v}>{children}</Contexto.Provider>;
}

export function useStock() {
  const c = useContext(Contexto);
  if (!c) throw new Error('useStock fora do EstadoProvider');
  return c;
}

export type Ecra = 'stock' | 'resumo';
export const ECRAS: { id: Ecra; nome: string }[] = [
  { id: 'stock', nome: 'Stock' },
  { id: 'resumo', nome: 'Resumo' },
];
export type Ir = (ecra: Ecra, params?: Record<string, string>) => void;

/** Rota por hash simples (#stock). Os parâmetros (artigo aberto, filtro) ficam em memória: o artefacto só aceita «#nome» no endereço. */
export function useRota() {
  const ler = (): Ecra => {
    const h = location.hash.replace(/^#\/?/, '').split(/[?/]/)[0];
    return ECRAS.some((e) => e.id === h) ? (h as Ecra) : 'stock';
  };
  const [r, setR] = useState<{ ecra: Ecra; params: URLSearchParams }>(() => ({ ecra: ler(), params: new URLSearchParams() }));
  useEffect(() => {
    const f = () => setR((x) => (x.ecra === ler() ? x : { ecra: ler(), params: new URLSearchParams() }));
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  const ir = useCallback<Ir>((ecra, params) => {
    setR({ ecra, params: new URLSearchParams(params) });
    if (location.hash !== `#${ecra}`) history.pushState(null, '', `#${ecra}`);
    scrollTo({ top: 0 });
  }, []);
  return { ...r, ir };
}
