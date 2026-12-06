// Catálogo e histórico de DEMONSTRAÇÃO: marcas reais que uma loja destas vende,
// preços aproximados e vendas inventadas. As fotos são do Unsplash (Unsplash
// License), guardadas em public/fotos/, e não mostram necessariamente o modelo exato: trocam-se pelas da loja.
import type { Artigo, Estado, Movimento, Tipo, Variante } from './tipos';

// Ficheiros em public/fotos/ (descarregados do Unsplash; «-g» é a versão grande da ficha)
const foto = (id: string) => `fotos/${id}.jpg`;

interface Def {
  tipo: Tipo; marca: string; nome: string; categoria: string; detalhe: string;
  preco: number; foto: string; fornecedor: string;
  /** [rótulo, stock, mínimo] */
  vars: [string, number, number][];
  /** peso nas vendas (0 = nunca vende: fica parado) */
  peso: number;
}

const TAM_CAP = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const TAM_LUV = ['S', 'M', 'L', 'XL', 'XXL'];
const TAM_CAS = ['46', '48', '50', '52', '54', '56'];
const TAM_BOT = ['40', '41', '42', '43', '44', '45'];
const tam = (lista: string[], cor: string, stock: number[], min = 2): [string, number, number][] =>
  lista.map((t, i) => [`${t} · ${cor}`, stock[i] ?? 0, min]);

const DEFS: Def[] = [
  // Motas novas
  { tipo: 'nova', marca: 'Honda', nome: 'CB125F', categoria: 'Naked', detalhe: '125 cc · carta B', preco: 3290, foto: foto('1603465835274-19668cf946ac'), fornecedor: 'Honda Portugal', vars: [['Vermelho', 1, 2], ['Preto', 2, 2], ['Cinzento', 2, 1]], peso: 5 },
  { tipo: 'nova', marca: 'Yamaha', nome: 'MT-07', categoria: 'Naked', detalhe: '689 cc · A2 limitável', preco: 8490, foto: foto('1607091083645-31f4e28dc9af'), fornecedor: 'Yamaha Motor Portugal', vars: [['Icon Blue', 1, 1], ['Tech Black', 2, 1]], peso: 3 },
  { tipo: 'nova', marca: 'Yamaha', nome: 'MT-09', categoria: 'Naked', detalhe: '890 cc', preco: 10990, foto: foto('1773186704015-61ecf611a3cd'), fornecedor: 'Yamaha Motor Portugal', vars: [['Tech Black', 1, 1]], peso: 1 },
  { tipo: 'nova', marca: 'Kawasaki', nome: 'Z900', categoria: 'Naked', detalhe: '948 cc', preco: 10490, foto: foto('1790679959430-f85af306db99'), fornecedor: 'Kawasaki Portugal', vars: [['Metallic Spark Black', 1, 1], ['Candy Lime Green', 0, 1]], peso: 1 },
  // Motas usadas — uma unidade cada
  { tipo: 'usada', marca: 'Kawasaki', nome: 'Z650 · 2021', categoria: 'Usadas', detalhe: '2021 · 18 400 km', preco: 5900, foto: foto('1771497747349-0fe730c0c830'), fornecedor: 'Retoma', vars: [['Quadro JKAER650…1182', 1, 0]], peso: 0 },
  { tipo: 'usada', marca: 'Suzuki', nome: 'SV650 · 2017', categoria: 'Usadas', detalhe: '2017 · 31 200 km', preco: 4990, foto: foto('1780078395832-35eaff537982'), fornecedor: 'Retoma', vars: [['Quadro JS1VP56…0447', 1, 0]], peso: 0 },
  { tipo: 'usada', marca: 'Yamaha', nome: 'MT-07 · 2019', categoria: 'Usadas', detalhe: '2019 · 22 100 km', preco: 5650, foto: foto('1781203643735-b1cc23f01750'), fornecedor: 'Retoma', vars: [['Quadro JYARM32…7710', 1, 0]], peso: 0 },
  { tipo: 'usada', marca: 'Honda', nome: 'CB650R · 2020', categoria: 'Usadas', detalhe: '2020 · 15 800 km', preco: 6900, foto: foto('1568816642854-e5a99030f9af'), fornecedor: 'Retoma', vars: [['Quadro JH2RH02…3391', 1, 0]], peso: 0 },
  // Capacetes
  { tipo: 'equip', marca: 'HJC', nome: 'Capacete i71', categoria: 'Capacetes', detalhe: 'Integral · ECE 22.06', preco: 249, foto: foto('1627530980937-b8721b91506a'), fornecedor: 'Motocard Distribuição', vars: tam(TAM_CAP, 'Preto mate', [2, 3, 0, 4, 1, 2], 3), peso: 14 },
  { tipo: 'equip', marca: 'Shoei', nome: 'Capacete NXR2', categoria: 'Capacetes', detalhe: 'Integral · ECE 22.06', preco: 599, foto: foto('1714778256031-1d6e3ec49db9'), fornecedor: 'Motocard Distribuição', vars: tam(TAM_CAP, 'Preto', [1, 1, 2, 2, 1, 0], 1), peso: 5 },
  { tipo: 'equip', marca: 'Nolan', nome: 'Capacete N70-2 X', categoria: 'Capacetes', detalhe: 'Crossover', preco: 269, foto: foto('1494030575520-dd03dd6aeb04'), fornecedor: 'Nolan Ibérica', vars: tam(TAM_CAP, 'Branco', [2, 1, 2, 3, 1, 1], 1), peso: 3 },
  { tipo: 'equip', marca: 'LS2', nome: 'Capacete Stream II', categoria: 'Capacetes', detalhe: 'Integral · entrada de gama', preco: 129, foto: foto('1707406823823-2cfd35ac241e'), fornecedor: 'Nolan Ibérica', vars: tam(TAM_CAP, 'Preto/Vermelho', [3, 4, 5, 4, 2, 1], 2), peso: 9 },
  // Luvas
  { tipo: 'equip', marca: 'Scorpion', nome: 'Capacete EXO-520', categoria: 'Capacetes', detalhe: 'Integral · pala solar', preco: 219, foto: foto('1753080137603-49fbb727d5c3'), fornecedor: 'Motocard Distribuição', vars: tam(TAM_CAP, 'Preto mate', [1, 2, 3, 3, 2, 1], 1), peso: 7 },
  { tipo: 'equip', marca: 'Shark', nome: 'Capacete Ridill 2', categoria: 'Capacetes', detalhe: 'Integral · cidade', preco: 159, foto: foto('1753080172775-076b83f46e06'), fornecedor: 'Shark Ibérica', vars: tam(TAM_CAP, 'Preto', [2, 2, 1, 3, 2, 0], 1), peso: 6 },
  { tipo: 'equip', marca: 'Nolan', nome: 'Capacete N21 Visor', categoria: 'Capacetes', detalhe: 'Jet · vintage', preco: 189, foto: foto('1576157874339-403eaeeac64b'), fornecedor: 'Nolan Ibérica', vars: tam(TAM_CAP, 'Vermelho', [1, 1, 2, 2, 1, 1], 1), peso: 4 },

  { tipo: 'equip', marca: 'Alpinestars', nome: 'Luvas SP-8 v3', categoria: 'Luvas', detalhe: 'Pele · verão', preco: 59, foto: foto('1792591965213-0df73aff658d'), fornecedor: 'Alpinestars Ibérica', vars: tam(TAM_LUV, 'Preto', [5, 6, 1, 3, 0], 4), peso: 23 },
  { tipo: 'equip', marca: 'Spidi', nome: 'Luvas Rainshield', categoria: 'Luvas', detalhe: 'Impermeáveis · inverno', preco: 59, foto: foto('1679224636670-3c77124fcdf6'), fornecedor: 'Spidi Portugal', vars: [['XS · Preto', 6, 1], ...tam(TAM_LUV, 'Preto', [2, 3, 3, 2, 1], 2)], peso: 6 },
  { tipo: 'equip', marca: 'Dainese', nome: 'Luvas Carbon 4', categoria: 'Luvas', detalhe: 'Pele · racing', preco: 179, foto: foto('1642850470069-769d2dcc85f8'), fornecedor: 'Dainese Portugal', vars: tam(TAM_LUV, 'Preto/Amarelo', [1, 2, 2, 1, 1], 1), peso: 4 },
  // Casacos
  { tipo: 'equip', marca: 'Dainese', nome: 'Casaco Air Frame 3', categoria: 'Casacos', detalhe: 'Têxtil · ventilado', preco: 299, foto: foto('1628035514544-ebd32b766089'), fornecedor: 'Dainese Portugal', vars: tam(TAM_CAS, 'Preto/Branco', [1, 2, 3, 2, 1, 0], 1), peso: 9 },
  { tipo: 'equip', marca: "Rev'it", nome: 'Casaco Tornado 3', categoria: 'Casacos', detalhe: 'Têxtil · aventura', preco: 349, foto: foto('1581425157521-c2948bde6614'), fornecedor: "Rev'it Ibérica", vars: [...tam(['S', 'M', 'L', 'XL'], 'Areia', [1, 2, 1, 1], 1), ['XXL · Areia', 3, 1]], peso: 3 },
  { tipo: 'equip', marca: 'Alpinestars', nome: 'Casaco T-GP Plus R v3', categoria: 'Casacos', detalhe: 'Têxtil · desportivo', preco: 249, foto: foto('1591260035149-2829f11fdefe'), fornecedor: 'Alpinestars Ibérica', vars: tam(TAM_CAS, 'Preto', [1, 1, 2, 2, 1, 1], 1), peso: 5 },
  // Botas
  { tipo: 'equip', marca: 'TCX', nome: 'Botas Street 3 WP', categoria: 'Botas', detalhe: 'Urbanas · impermeáveis', preco: 179, foto: foto('1725387023639-28e9a42a83b1'), fornecedor: 'Motocard Distribuição', vars: tam(TAM_BOT, 'Preto', [2, 3, 2, 0, 1, 1], 2), peso: 8 },
  { tipo: 'equip', marca: 'Alpinestars', nome: 'Botas SMX-6 v2', categoria: 'Botas', detalhe: 'Desportivas', preco: 299, foto: foto('1608256246200-53e635b5b65f'), fornecedor: 'Alpinestars Ibérica', vars: tam(TAM_BOT, 'Preto/Branco', [1, 1, 2, 1, 1, 0], 1), peso: 3 },
  { tipo: 'equip', marca: 'Forma', nome: 'Botas Adventure', categoria: 'Botas', detalhe: 'Trail · couro', preco: 239, foto: foto('1605812860427-4024433a70fd'), fornecedor: 'Motocard Distribuição', vars: tam(TAM_BOT, 'Castanho', [1, 2, 2, 2, 1, 1], 1), peso: 2 },
  { tipo: 'equip', marca: 'Stylmartin', nome: 'Botas Urban Zip', categoria: 'Botas', detalhe: 'Cano curto · couro', preco: 149, foto: foto('1605732440685-d0654d81aa30'), fornecedor: 'Motocard Distribuição', vars: tam(TAM_BOT, 'Preto', [1, 2, 2, 3, 1, 1], 1), peso: 6 },
  { tipo: 'equip', marca: 'Falco', nome: 'Botas Aviator 3', categoria: 'Botas', detalhe: 'Vintage · couro', preco: 229, foto: foto('1638609348722-aa2a3a67db26'), fornecedor: 'Motocard Distribuição', vars: tam(TAM_BOT, 'Castanho', [0, 1, 2, 2, 1, 0], 1), peso: 3 },
];

/** variantes que nunca vendem no histórico, para haver stock parado */
const PARADAS = new Set(["Casaco Tornado 3|XXL · Areia", 'Luvas Rainshield|XS · Preto', 'Capacete N70-2 X|XS · Branco']);

// PRNG determinístico, para os números serem sempre os mesmos
function rng(semente: number) {
  let a = semente;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const slug = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function ean(r: () => number) {
  const d = Array.from({ length: 12 }, (_, i) => (i < 3 ? [5, 6, 0][i] : Math.floor(r() * 10)));
  const s = d.reduce((acc, n, i) => acc + n * (i % 2 ? 3 : 1), 0);
  return d.join('') + ((10 - (s % 10)) % 10);
}

/** sazonalidade por mês (jan..dez) e por dia da semana (dom..sáb; domingo fechado) */
export const FATOR_MES = [0.55, 0.62, 0.95, 1.3, 1.5, 1.6, 1.45, 1.1, 1.2, 0.95, 0.7, 0.65];
const FATOR_DIA = [0, 0.8, 0.85, 0.9, 0.95, 1.25, 1.75];

export function gerarEstado(hoje = new Date()): Estado {
  const r = rng(20261206);
  const artigos: Artigo[] = DEFS.map((d) => {
    const id = slug(`${d.marca} ${d.nome}`);
    const variantes: Variante[] = d.vars.map(([rotulo, stock, minimo]) => ({
      id: `${id}--${slug(rotulo)}`,
      rotulo,
      ref: `${d.marca.slice(0, 3).toUpperCase()}-${slug(d.nome).slice(0, 10).toUpperCase()}-${slug(rotulo).slice(0, 8).toUpperCase()}`,
      codigo: ean(r),
      stock,
      minimo,
    }));
    return {
      id, tipo: d.tipo, marca: d.marca, nome: d.nome, categoria: d.categoria, detalhe: d.detalhe,
      preco: d.preco, custo: Math.round(d.preco * (d.tipo === 'equip' ? 0.58 : 0.84)),
      foto: d.foto, fornecedor: d.fornecedor, variantes,
    };
  });

  // Histórico: 25 meses de vendas, com sazonalidade (para comparar com o ano anterior)
  const movimentos: Movimento[] = [];
  const candidatos = artigos.flatMap((a, i) =>
    a.variantes
      .filter((v) => !PARADAS.has(`${a.nome}|${v.rotulo}`))
      .map((v) => ({ a, v, peso: DEFS[i].peso / a.variantes.length })),
  ).filter((c) => c.peso > 0);
  const total = candidatos.reduce((s, c) => s + c.peso, 0);
  let n = 0;
  for (let d = 760; d >= 0; d--) {
    const dia = new Date(hoje);
    dia.setDate(dia.getDate() - d);
    const crescimento = 0.85 + 0.15 * ((760 - d) / 760);
    const media = 6.4 * FATOR_MES[dia.getMonth()] * FATOR_DIA[dia.getDay()] * crescimento;
    // aproximação de Poisson
    let k = 0, p = Math.exp(-media), acc = p;
    const u = r();
    while (u > acc && k < 40) { k++; p *= media / k; acc += p; }
    if (d === 0) k = Math.min(k, 5);
    for (let j = 0; j < k; j++) {
      let alvo = r() * total;
      const c = candidatos.find((x) => (alvo -= x.peso) <= 0) ?? candidatos[0];
      const h = new Date(dia);
      h.setHours(10 + Math.floor(r() * 9), Math.floor(r() * 60), 0, 0);
      if (d === 0 && h > hoje) h.setTime(hoje.getTime() - (j + 1) * 600000);
      movimentos.push({ id: `h${n++}`, data: h.toISOString(), tipo: 'venda', artigoId: c.a.id, varianteId: c.v.id, qtd: -1, preco: c.a.preco });
    }
  }
  // Entradas das usadas (retomas) e das variantes paradas, há muito tempo
  const entrada = (a: Artigo, v: Variante, dias: number) => {
    const h = new Date(hoje); h.setDate(h.getDate() - dias); h.setHours(9, 30, 0, 0);
    movimentos.push({ id: `e${n++}`, data: h.toISOString(), tipo: 'entrada', artigoId: a.id, varianteId: v.id, qtd: v.stock, nota: a.tipo === 'usada' ? 'Retoma' : 'Encomenda' });
  };
  const diasUsadas = [64, 142, 38, 97];
  artigos.filter((a) => a.tipo === 'usada').forEach((a, i) => entrada(a, a.variantes[0], diasUsadas[i]));
  const diasParadas: Record<string, number> = { 'Casaco Tornado 3|XXL · Areia': 187, 'Luvas Rainshield|XS · Preto': 121, 'Capacete N70-2 X|XS · Branco': 104 };
  for (const a of artigos) for (const v of a.variantes) {
    const k = `${a.nome}|${v.rotulo}`;
    if (diasParadas[k]) entrada(a, v, diasParadas[k]);
  }
  movimentos.sort((x, y) => x.data.localeCompare(y.data));
  return { artigos, movimentos };
}
