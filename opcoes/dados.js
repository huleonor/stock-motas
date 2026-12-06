// Dados de demonstração, inventados — partilhados pelas três direções.
window.DEMO = {
  loja: 'Loja de demonstração',
  hoje: 'sábado, 6 de dezembro',
  kpis: [
    { id: 'hoje', rotulo: 'Vendas hoje', valor: 1284, unid: '7 artigos', delta: +18, serie: [620, 940, 410, 1720, 880, 1310, 1284] },
    { id: 'semana', rotulo: 'Últimos 7 dias', valor: 9870, unid: '52 artigos', delta: +6, serie: [8100, 9300, 7600, 10200, 9150, 9310, 9870] },
    { id: 'mes', rotulo: 'Últimos 30 dias', valor: 38450, unid: '211 artigos', delta: -4, serie: [44100, 41800, 46900, 40150, 39900, 40050, 38450] },
    { id: 'valor', rotulo: 'Valor em stock', valor: 312400, unid: '18 motas · 642 un. equipamento', delta: null, serie: null },
  ],
  // cat: nova | usada | equip
  topo: [
    { n: 1, nome: 'Luvas Alpinestars SP-8 v3', det: 'Equipamento · luvas', cat: 'equip', un: 23, eur: 1357, tend: +9 },
    { n: 2, nome: 'Capacete HJC i71', det: 'Equipamento · capacetes', cat: 'equip', un: 14, eur: 3486, tend: +3 },
    { n: 3, nome: 'Casaco Dainese Air Frame 3', det: 'Equipamento · casacos', cat: 'equip', un: 9, eur: 2691, tend: -2 },
    { n: 4, nome: 'Botas TCX Street 3 WP', det: 'Equipamento · botas', cat: 'equip', un: 8, eur: 1432, tend: +1 },
    { n: 5, nome: 'Honda CB125F', det: 'Mota nova · 125 cc', cat: 'nova', un: 4, eur: 15960, tend: +2 },
    { n: 6, nome: 'Yamaha MT-07', det: 'Mota nova · 689 cc', cat: 'nova', un: 2, eur: 16980, tend: 0 },
    { n: 7, nome: 'Kawasaki Z650 · 2021', det: 'Mota usada · 18 400 km', cat: 'usada', un: 1, eur: 5900, tend: 0 },
  ],
  ruturas: [
    { nome: 'Capacete HJC i71', var: 'M · Preto mate', cat: 'equip', tem: 0, min: 3, ref: 'HJC-I71-M-PM' },
    { nome: 'Botas TCX Street 3 WP', var: '43', cat: 'equip', tem: 0, min: 2, ref: 'TCX-ST3-43' },
    { nome: 'Luvas Alpinestars SP-8 v3', var: 'L · Preto', cat: 'equip', tem: 1, min: 4, ref: 'AS-SP8-L-PR' },
    { nome: 'Honda CB125F', var: 'Vermelho', cat: 'nova', tem: 1, min: 2, ref: 'HON-CB125F-VM' },
  ],
  parado: { artigos: 14, valor: 11820, linhas: [
    { nome: "Casaco Rev'it Tornado 3", var: 'XXL · Areia', cat: 'equip', dias: 187, un: 3, eur: 1047 },
    { nome: 'Suzuki SV650 · 2017', var: '31 200 km', cat: 'usada', dias: 142, un: 1, eur: 4990 },
    { nome: 'Luvas Spidi Rainshield', var: 'XS', cat: 'equip', dias: 121, un: 6, eur: 354 },
    { nome: 'Capacete Nolan N70-2 X', var: 'XS · Branco', cat: 'equip', dias: 104, un: 2, eur: 538 },
  ]},
  // Vendas mensais (milhares de €): dez/25 → nov/26 e o ano anterior
  meses: ['dez', 'jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov'],
  sazon: [22.4, 18.1, 21.3, 33.8, 45.9, 52.2, 55.4, 49.0, 37.6, 41.2, 32.9, 24.1],
  sazonAnt: [20.9, 16.8, 19.9, 29.4, 41.7, 49.8, 50.1, 47.3, 35.2, 36.8, 30.5, 23.0],
  // Vendas médias por dia da semana (€)
  semana: [['seg', 1080], ['ter', 1190], ['qua', 1240], ['qui', 1310], ['sex', 1760], ['sáb', 2440], ['dom', 0]],
  // Grelha de tamanhos para o quadro (direção B)
  quadro: [
    { nome: 'Capacete HJC i71', cor: 'Preto mate', tam: [['XS', 2], ['S', 3], ['M', 0], ['L', 4], ['XL', 1], ['XXL', 2]] },
    { nome: 'Luvas Alpinestars SP-8 v3', cor: 'Preto', tam: [['S', 5], ['M', 6], ['L', 1], ['XL', 3], ['XXL', 0]] },
    { nome: 'Casaco Dainese Air Frame 3', cor: 'Preto/Branco', tam: [['46', 1], ['48', 2], ['50', 3], ['52', 2], ['54', 1], ['56', 0]] },
    { nome: 'Botas TCX Street 3 WP', cor: 'Preto', tam: [['40', 2], ['41', 3], ['42', 2], ['43', 0], ['44', 1], ['45', 1]] },
  ],
};

window.eur = (v) => v.toLocaleString('pt-PT', { maximumFractionDigits: 0 }).replace(/ | /g, ' ') + ' €';
// Fotos de demonstração (Unsplash License), ligadas diretamente; trocar pelas fotos reais da loja.
const U = (id) => `https://images.unsplash.com/photo-${id}?w=240&h=240&fit=crop&q=70&auto=format`;
window.FOTO = {
  'Luvas Alpinestars SP-8 v3': U('1792591965213-0df73aff658d'),
  'Capacete HJC i71': U('1627530980937-b8721b91506a'),
  'Casaco Dainese Air Frame 3': U('1628035514544-ebd32b766089'),
  'Botas TCX Street 3 WP': U('1725387023639-28e9a42a83b1'),
  'Honda CB125F': U('1613938260915-13224f5761ed'),
  'Yamaha MT-07': U('1607091083645-31f4e28dc9af'),
  'Kawasaki Z650 · 2021': U('1790679959430-f85af306db99'),
  "Casaco Rev'it Tornado 3": U('1581425157521-c2948bde6614'),
  'Suzuki SV650 · 2017': U('1780078395832-35eaff537982'),
  'Luvas Spidi Rainshield': U('1545284662-c3dda8bd045d'),
  'Capacete Nolan N70-2 X': U('1494030575520-dd03dd6aeb04'),
};
window.foto = (nome, cls = 'foto') => FOTO[nome] ? `<img class="${cls}" src="${FOTO[nome]}" alt="">` : `<span class="${cls}"></span>`;
// Logótipo da loja: põe o ficheiro em assets/logo.svg (ou .png) e muda aqui.
window.LOGO = null;
window.logo = (fallback) => LOGO ? `<img class="logo-img" src="${LOGO}" alt="Logótipo da loja">` : fallback;

window.num = (v) => v.toLocaleString('pt-PT').replace(/ | /g, ' ');

const P = (d) => d.map((x) => `<path d="${x}"/>`).join('');
const ICON = {
  painel: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  vender: P(['m2.05 2.05 1.099-.028a1 1 0 0 1 1.008.815l2.69 14.347A1 1 0 0 0 7.83 18H18', 'M4.563 5h16.435a1 1 0 0 1 .981 1.204l-1.026 6.226A2 2 0 0 1 18.962 14H6.25']) + '<circle cx="18" cy="20" r="2"/><circle cx="8" cy="20" r="2"/>',
  receber: P(['M12 22V12', 'M16 17h6', 'M19 14v6', 'M21 10.535V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.675-.955', 'M3.29 7 12 12l8.71-5', 'm7.5 4.27 8.997 5.148']),
  stock: P(['M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3z', 'm7 16.5-4.74-2.85', 'm7 16.5 5-3', 'M7 16.5v5.17', 'M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5z', 'm17 16.5-5-3', 'm17 16.5 4.74-2.85', 'M17 16.5v5.17', 'M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0z', 'M12 8 7.26 5.15', 'm12 8 4.74-2.85', 'M12 13.5V8']),
  inventario: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/>' + P(['M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2', 'm9 14 2 2 4-4']),
  procurar: P(['m21 21-4.34-4.34']) + '<circle cx="11" cy="11" r="8"/>',
  alerta: P(['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01']),
  relogio: '<circle cx="12" cy="12" r="10"/>' + P(['M12 6v6l4 2']),
  mais: P(['M5 12h14', 'M12 5v14']),
  sobe: P(['M7 7h10v10', 'M7 17 17 7']),
  desce: P(['m7 7 10 10', 'M17 7v10H7']),
  def: '<circle cx="12" cy="12" r="3"/>' + P(['M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915']),
  encomendar: P(['M16 7h6v6', 'm22 7-8.5 8.5-5-5L2 17']),
};
window.ic = (n, s = 16) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[n]}</svg>`;

window.NAV = [['painel', 'Painel', ''], ['vender', 'Vender', 'V'], ['receber', 'Receber', 'R'], ['stock', 'Stock', 'S'], ['inventario', 'Inventário', 'I']];

// Gráfico de barras mensal com a linha do ano anterior. Cores vêm das variáveis CSS.
window.graficoMeses = function (w = 560, h = 180) {
  const d = DEMO, max = 60, pad = 22, bw = (w - pad) / 12;
  const y = (v) => h - 20 - (v / max) * (h - 34);
  let s = `<svg viewBox="0 0 ${w} ${h}" class="graf" role="img" aria-label="Vendas por mês, últimos 12 meses, comparadas com o ano anterior">`;
  [20, 40, 60].forEach((g) => { s += `<line x1="${pad}" x2="${w}" y1="${y(g)}" y2="${y(g)}" class="g-grelha"/><text x="0" y="${y(g) + 4}" class="g-eixo">${g}k</text>`; });
  d.sazon.forEach((v, i) => {
    const x = pad + i * bw + bw * 0.18, top = i === 11 ? 'g-barra g-atual' : (v >= 45 ? 'g-barra g-alta' : 'g-barra');
    s += `<rect x="${x}" y="${y(v)}" width="${bw * 0.64}" height="${h - 20 - y(v)}" rx="2" class="${top}"/>`;
    s += `<text x="${x + bw * 0.32}" y="${h - 5}" text-anchor="middle" class="g-eixo">${d.meses[i]}</text>`;
  });
  const pts = d.sazonAnt.map((v, i) => `${pad + i * bw + bw / 2},${y(v)}`).join(' ');
  s += `<polyline points="${pts}" class="g-ant" fill="none"/>`;
  return s + '</svg>';
};

// Média de vendas por dia da semana: barras horizontais
window.graficoSemana = function () {
  const mx = Math.max(...DEMO.semana.map((d) => d[1]));
  return '<div class="sem">' + DEMO.semana.map(([d, v]) => `<div class="sem-l"><span>${d}</span><span class="sem-b"><i style="width:${(v / mx) * 100}%"></i></span><span class="sem-v">${v ? eur(v) : 'fechado'}</span></div>`).join('') + '</div>';
};

window.spark = function (serie, w = 84, h = 26) {
  if (!serie) return '';
  const mn = Math.min(...serie), mx = Math.max(...serie);
  const pts = serie.map((v, i) => `${(i / (serie.length - 1)) * w},${h - 3 - ((v - mn) / (mx - mn || 1)) * (h - 6)}`).join(' ');
  const last = pts.split(' ').pop().split(',');
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" class="spark" aria-hidden="true"><polyline points="${pts}" fill="none"/><circle cx="${last[0]}" cy="${last[1]}" r="2.5"/></svg>`;
};
