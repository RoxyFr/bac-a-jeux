// Compare le matériel. Les nombres sont des ordres de grandeur de puissance, pas des mesures exactes.
const CARTES = {
  // Intel
  'HD 2000': 200, 'HD 2500': 250, 'HD 3000': 300, 'HD 4000': 420, 'HD 4200': 420, 'HD 4400': 520, 'HD 4600': 650, 'HD 5000': 620, 'HD 5300': 500, 'HD 5500': 650, 'HD 6000': 750, 'HD 520': 850, 'HD 530': 950, 'HD 610': 750, 'HD 615': 750, 'HD 620': 950, 'HD 630': 1100, 'UHD 620': 1050, 'UHD 630': 1200, 'UHD': 1300,
  'Iris Plus': 1900, 'Iris Pro': 1300, 'Iris Xe': 2700, 'Arc A310': 4500, 'Arc A380': 6100, 'Arc A580': 11500, 'Arc A750': 13000, 'Arc A770': 13800, 'Arc B570': 14500, 'Arc B580': 15800, 'Arc 140V': 5000,
  // NVIDIA
  '8600 GT': 250, '8800 GT': 700, '9600 GT': 600, '9800 GT': 750, 'GT 220': 350, 'GT 240': 550, 'GT 430': 600, 'GT 440': 750, 'GT 520': 330, 'GT 610': 330, 'GT 630': 750, 'GT 640': 1150, 'GT 650M': 1300, 'GT 710': 650, 'GT 730': 800, 'GT 740': 1500, 'GT 1030': 2600,
  'GTS 250': 750, 'GTS 450': 1500, 'GTX 260': 1100, 'GTX 275': 1250, 'GTX 280': 1350, 'GTX 285': 1450, 'GTX 460': 2300, 'GTX 470': 3000, 'GTX 480': 3500, 'GTX 550 Ti': 1600, 'GTX 560': 2900, 'GTX 560 Ti': 3200, 'GTX 570': 3900, 'GTX 580': 4300,
  'GTX 650': 1800, 'GTX 650 Ti': 2500, 'GTX 660': 4000, 'GTX 660 Ti': 4500, 'GTX 670': 5300, 'GTX 680': 5600, 'GTX 745': 2300, 'GTX 750': 3300, 'GTX 750 Ti': 3900, 'GTX 760': 4800, 'GTX 770': 6000, 'GTX 780': 8000, 'GTX 780 Ti': 9200,
  'GTX 950': 5300, 'GTX 960': 6000, 'GTX 970': 9600, 'GTX 980': 11000, 'GTX 980 Ti': 13700, 'GTX 1050': 5000, 'GTX 1050 Ti': 6300, 'GTX 1060': 10000, 'GTX 1070': 13400, 'GTX 1070 Ti': 14500, 'GTX 1080': 15300, 'GTX 1080 Ti': 18400,
  'GTX 1630': 4800, 'GTX 1650': 7800, 'GTX 1650 Super': 10000, 'GTX 1660': 11700, 'GTX 1660 Super': 12700, 'GTX 1660 Ti': 12900, 'MX 150': 2300, 'MX 230': 1900, 'MX 250': 2400, 'MX 330': 2500, 'MX 350': 3000, 'MX 450': 3700, 'MX 550': 4600,
  'RTX 2050': 8000, 'RTX 2060': 14100, 'RTX 2060 Super': 16400, 'RTX 2070': 16100, 'RTX 2070 Super': 18200, 'RTX 2080': 18700, 'RTX 2080 Super': 19500, 'RTX 2080 Ti': 21700,
  'RTX 3050': 12800, 'RTX 3060': 17000, 'RTX 3060 Ti': 20400, 'RTX 3070': 22400, 'RTX 3070 Ti': 23700, 'RTX 3080': 25200, 'RTX 3080 Ti': 27000, 'RTX 3090': 26900, 'RTX 3090 Ti': 29000,
  'RTX 4050': 14500, 'RTX 4060': 19600, 'RTX 4060 Ti': 22600, 'RTX 4070': 26900, 'RTX 4070 Super': 30000, 'RTX 4070 Ti': 31700, 'RTX 4080': 34500, 'RTX 4080 Super': 34700, 'RTX 4090': 38400, 'RTX 5050': 17000, 'RTX 5060': 20700, 'RTX 5060 Ti': 22600, 'RTX 5070': 28600, 'RTX 5070 Ti': 32500, 'RTX 5080': 36000, 'RTX 5090': 39000,
  // AMD
  'Radeon HD 3870': 500, 'Radeon HD 4670': 450, 'Radeon HD 4850': 900, 'Radeon HD 4870': 1000, 'Radeon HD 4890': 1100, 'Radeon HD 5570': 650, 'Radeon HD 5670': 900, 'Radeon HD 5750': 1400, 'Radeon HD 5770': 1700, 'Radeon HD 5850': 2700, 'Radeon HD 5870': 3000, 'Radeon HD 6450': 250, 'Radeon HD 6570': 750, 'Radeon HD 6670': 1000, 'Radeon HD 6750': 1400, 'Radeon HD 6770': 1700, 'Radeon HD 6790': 2000, 'Radeon HD 6850': 2500, 'Radeon HD 6870': 3000, 'Radeon HD 6950': 3700, 'Radeon HD 6970': 4000,
  'Radeon HD 7570': 900, 'Radeon HD 7670': 1000, 'Radeon HD 7750': 1700, 'Radeon HD 7770': 2200, 'Radeon HD 7790': 3000, 'Radeon HD 7850': 3800, 'Radeon HD 7870': 4500, 'Radeon HD 7950': 4700, 'Radeon HD 7970': 5500,
  'R7 240': 900, 'R7 250': 1200, 'R7 250X': 2200, 'R7 260': 2700, 'R7 260X': 3100, 'R7 265': 3800, 'R7 360': 3200, 'R7 370': 4200, 'R9 270': 4400, 'R9 270X': 4700, 'R9 280': 5200, 'R9 280X': 5800, 'R9 285': 5600, 'R9 290': 8000, 'R9 290X': 8800, 'R9 380': 6000, 'R9 380X': 6300, 'R9 390': 8900, 'R9 390X': 9200,
  'RX 460': 4000, 'RX 470': 7900, 'RX 480': 8700, 'RX 550': 2800, 'RX 560': 3700, 'RX 570': 7200, 'RX 580': 8900, 'RX 590': 9500, 'Vega 3': 900, 'Vega 6': 1400, 'Vega 7': 1700, 'Vega 8': 1700, 'Vega 11': 2100, 'Vega 56': 13100, 'Vega 64': 14300,
  'RX 5500 XT': 9100, 'RX 5600 XT': 13800, 'RX 5700': 14700, 'RX 5700 XT': 16900, 'RX 6400': 7600, 'RX 6500 XT': 9400, 'RX 6600': 14900, 'RX 6600 XT': 16300, 'RX 6650 XT': 16900, 'RX 6700 XT': 19900, 'RX 6750 XT': 20600, 'RX 6800': 22400, 'RX 6800 XT': 25000, 'RX 6900 XT': 26900,
  'RX 7600': 16700, 'RX 7600 XT': 17000, 'RX 7700 XT': 22000, 'RX 7800 XT': 23500, 'RX 7900 XT': 28700, 'RX 7900 XTX': 31000, 'RX 9060 XT': 20000, 'RX 9070': 26000, 'RX 9070 XT': 27000,
  'Radeon 660M': 3500, 'Radeon 680M': 5200, 'Radeon 740M': 3500, 'Radeon 760M': 5000, 'Radeon 780M': 6500, 'Radeon 890M': 7800, 'Steam Deck': 3800
};

function carteNom(prefixe, num, suffixe) {
  const s = (suffixe || '').toUpperCase();
  const fin = { TI: ' Ti', SUPER: ' Super', S: ' Super', XT: ' XT', XTX: ' XTX' }[s] || '';
  // « GTX 560 Ti » inconnue : on retombe sur « GTX 560 », puis sur la version XT chez AMD.
  return [prefixe + num + fin, prefixe + num, prefixe + num + ' XT'].find(n => CARTES[n]) || null;
}
// Toutes les cartes citées dans un texte : [{nom, note}]
function lireCartes(texte) {
  const t = ' ' + texte.replace(/\((r|tm|c)\)|[®™©]/gi, ' ').replace(/[-_/,]/g, ' ').replace(/\s+/g, ' ') + ' ', out = [];
  const portable = /laptop|mobile|max q/i.test(t) ? .8 : 1;
  const mettre = n => { if (n && !out.some(x => x.nom === n)) out.push({ nom: n, note: CARTES[n] * portable }); };
  for (const m of t.matchAll(/\b(RTX|GTX|GTS|GT|MX) ?(\d{3,4}) ?(Ti|Super)?M?\b/gi)) mettre(carteNom(m[1].toUpperCase() + ' ', m[2], m[3]));
  for (const m of t.matchAll(/\bGeForce (\d{3,4}) ?(Ti|Super)?\b/gi)) for (const p of ['GTX ', 'RTX ', 'GT ']) { const n = carteNom(p, m[1], m[2]); if (n) { mettre(n); break; } }
  for (const m of t.matchAll(/\b(8600|8800|9600|9800) ?(GT|GTS|GTX|GS)?\b/gi)) if (!/R[XH]/i.test(t.slice(m.index - 4, m.index))) mettre(m[1] + ' GT');
  for (const m of t.matchAll(/\b(RX|R7|R9) ?(\d{3,4}X?) ?(XTX|XT)?\b/gi)) mettre(carteNom(m[1].toUpperCase() + ' ', m[2].toUpperCase(), m[3]));
  for (const m of t.matchAll(/\bVega ?(\d{1,2})\b/gi)) mettre(carteNom('Vega ', m[1]));
  for (const m of t.matchAll(/\bRadeon (?:Graphics )?(\d{3}M)\b/gi)) mettre(carteNom('Radeon ', m[1].toUpperCase()));
  for (const m of t.matchAll(/\b(U?HD) ?(?:Graphics ?|Series ?)*(\d{3,4})\b/gi)) {
    const amd = /(radeon|amd|ati) $/i.test(t.slice(0, m.index + 1).trimEnd() + ' '), u = m[1].toUpperCase();
    mettre(amd ? carteNom('Radeon HD ', m[2]) : carteNom(u + ' ', m[2]) || carteNom('HD ', m[2]) || carteNom('Radeon HD ', m[2]));
  }
  for (const m of t.matchAll(/\bArc ?(?:Graphics )?([AB]\d{3}|140V)\b/gi)) mettre(carteNom('Arc ', m[1].toUpperCase()));
  if (/iris.{0,12}\bxe\b|\bxe graphics\b/i.test(t)) mettre('Iris Xe'); else if (/iris plus/i.test(t)) mettre('Iris Plus'); else if (/iris pro/i.test(t)) mettre('Iris Pro');
  if (/steam deck|vangogh/i.test(t)) mettre('Steam Deck');
  if (!out.length && /\bUHD\b/i.test(t)) mettre('UHD');
  if (!out.length && /renoir|cezanne|lucienne|radeon.{0,6}vega|radeon graphics/i.test(t)) mettre('Vega 8');
  return out;
}

const INTEL = {
  3: { 1: 1500, 2: 1900, 3: 2300, 4: 3400, 5: 3400, 6: 4200, 7: 4300, 8: 6100, 9: 6800, 10: 8800, 11: 9500, 12: 13800, 13: 14500, 14: 15000 },
  5: { 1: 2500, 2: 4100, 3: 4800, 4: 5300, 5: 5500, 6: 5600, 7: 6100, 8: 9200, 9: 9500, 10: 12200, 11: 17000, 12: 19500, 13: 25000, 14: 25500 },
  7: { 1: 3000, 2: 5400, 3: 6400, 4: 7100, 5: 8000, 6: 8000, 7: 8700, 8: 13000, 9: 14500, 10: 16500, 11: 24000, 12: 31000, 13: 38000, 14: 42000 },
  9: { 7: 17000, 9: 18000, 10: 21000, 11: 25000, 12: 40000, 13: 58000, 14: 58000 } };
const RYZEN = {
  3: { 1: 6500, 2: 7000, 3: 11600, 4: 11000, 5: 13000, 7: 14000 }, 5: { 1: 12300, 2: 13200, 3: 17700, 4: 16000, 5: 21500, 6: 21500, 7: 28000, 8: 25000, 9: 30000 },
  7: { 1: 15000, 2: 17500, 3: 23200, 4: 20500, 5: 28000, 6: 28000, 7: 35000, 8: 31000, 9: 37000 }, 9: { 3: 32000, 4: 24000, 5: 39000, 6: 29000, 7: 50000, 8: 38000, 9: 55000 } };
function lireProcesseurs(texte) {
  const t = ' ' + texte.replace(/\((r|tm|c)\)|[®™©]/gi, ' ').replace(/\s+/g, ' ') + ' ', out = [];
  const mettre = (nom, note) => { if (note && !out.some(x => x.nom === nom)) out.push({ nom, note }); };
  const reduit = s => /^(U|Y|P|G\d)/i.test(s || '') ? .55 : /^(H|M|Q)/i.test(s || '') ? .8 : 1;
  for (const m of t.matchAll(/\bi([3579])[ -]*(\d{3,5})(G\d|[A-Z]{1,2})?\b/gi)) {
    const n = m[2], gen = n.length === 3 ? 1 : n.length === 5 ? +n.slice(0, 2) : n[0] === '1' ? +n.slice(0, 2) : +n[0];
    mettre(`Core i${m[1]}-${n}${(m[3] || '').toUpperCase()}`, INTEL[m[1]][gen] * reduit(m[3]));
  }
  for (const m of t.matchAll(/\bRyzen ?([3579])[ -]*(?:PRO )?(\d)(\d{3})([A-Z]\w{0,2})?\b/gi)) mettre(`Ryzen ${m[1]} ${m[2]}${m[3]}${(m[4] || '').toUpperCase()}`, RYZEN[m[1]][m[2]] * (/^(U|HS|H)/i.test(m[4] || '') ? .75 : 1));
  // Les propositions de la liste : « Intel Core i5, 11e génération », « AMD Ryzen 5, série 5000 ».
  const portable = /portable/i.test(t) ? .6 : 1;
  for (const m of t.matchAll(/\bi([3579]), (\d{1,2})(?:e|re) génération/gi)) mettre(`Core i${m[1]}, ${m[2] === '1' ? '1re' : m[2] + 'e'} génération`, INTEL[m[1]][m[2]] * portable);
  for (const m of t.matchAll(/\bRyzen ([3579]), série (\d)000/gi)) mettre(`Ryzen ${m[1]}, série ${m[2]}000`, RYZEN[m[1]][m[2]] * portable);
  for (const m of t.matchAll(/\bUltra ([579])\b/gi)) mettre(`Core Ultra ${m[1]}`, { 5: 20000, 7: 25000, 9: 35000 }[m[1]]);
  for (const m of t.matchAll(/\bFX[ -]*(\d)\d{3}\b/gi)) mettre(m[0].trim().toUpperCase(), { 4: 3000, 6: 4200, 8: 6000, 9: 6800 }[m[1]]);
  if (/core ?(2|two) ?quad|\bQ[689]\d{3}\b/i.test(t)) mettre('Core 2 Quad', 2300);
  if (/core ?(2|two) ?duo|\bE[4678]\d{3}\b/i.test(t)) mettre('Core 2 Duo', 1100);
  if (/phenom/i.test(t)) mettre('Phenom', 2400);
  if (/athlon/i.test(t)) mettre('Athlon', 1000);
  if (/pentium 4|pentium iv|pentium d/i.test(t)) mettre('Pentium 4', 350); else if (/pentium|celeron/i.test(t)) mettre('Pentium', 1400);
  if (!out.length) for (const m of t.matchAll(/\bi([357])\b/gi)) mettre(`Core i${m[1]}`, { 3: 1900, 5: 2500, 7: 3000 }[m[1]]);
  if (!out.length && /ryzen/i.test(t)) mettre('Ryzen', 6500);
  return out;
}

// Texte « configuration minimale » de Steam vers { ram en Go, gpu, cpu }. Une valeur absente vaut null.
function lireConfig(html) {
  const t = html.replace(/<\/?(li|br|ul|p)[^>]*>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ');
  const ligne = re => { const m = t.match(re); return m ? m[1].trim() : ''; };
  // Vieilles fiches : tout tient en une phrase, sans « Memory: » ni « Graphics: ».
  const debut = t.split(/recommended/i)[0], bout = re => (debut.match(re) || [''])[0];
  const mem = ligne(/(?:^|\n)[^\n:]*\b(?:Memory|RAM)\b[^\n:]*:\s*([^\n]+)/i) || bout(/\d+(?:[.,]\d+)?\s*(?:MB|GB)\s*(?:of\s*)?(?:system\s*)?(?:RAM|memory)/i), g = ligne(/(?:^|\n)[^\n:]*(?:Graphics|Video|GPU)[^\n:]*:\s*([^\n]+)/i) || bout(/[^,\n]*(?:video|graphics|3D hardware)[^,\n]*/i), p = ligne(/(?:^|\n)[^\n:]*(?:Processor|CPU)[^\n:]*:\s*([^\n]+)/i) || bout(/[^,\n]*(?:processor|GHz|MHz)[^,\n]*/i);
  const taille = s => { const m = s.match(/(\d+(?:[.,]\d+)?)\s*(GB|MB|Go|Mo|G|M)\b/i); return m ? +m[1].replace(',', '.') / (/^m/i.test(m[2]) ? 1024 : 1) : null; };
  // « A ou B » : l'une des deux suffit, on garde la moins puissante.
  const mini = l => l.length ? Math.round(Math.min(...l.map(x => x.note))) : null;
  let gpu = mini(lireCartes(g)), cpu = mini(lireProcesseurs(p));
  if (gpu === null && g) {
    const v = taille(g);
    if (/integrated|on ?board|any |intel hd/i.test(g)) gpu = 400;
    else if (v !== null) gpu = v <= .5 ? 300 : v <= 1 ? 700 : v <= 2 ? 1500 : v <= 4 ? 4000 : null;
    else if (/shader|direct ?x|opengl|direct3d|svga|vga|nvidia ?[67]\d00|6 series|ati ?1[39]\d0/i.test(g)) gpu = 300;
  }
  // Pas un mot sur la carte, mais un jeu DirectX 9 ou plus vieux : n'importe quelle carte récente suffit.
  if (gpu === null && !g && /directx[^\n\d]*(version )?[5-9]\b/i.test(t.replace(/[®™]|&reg;/g, ''))) gpu = 300;
  if (cpu === null && p) {
    const hz = p.match(/(\d+(?:[.,]\d+)?)\s*\+?\s*GHz/i), v = hz ? +hz[1].replace(',', '.') : 0;
    if (/quad|4 ?cores?/i.test(p)) cpu = 2500; else if (/dual|2 ?cores?/i.test(p)) cpu = 1100; else if (v) cpu = v <= 2 ? 700 : v <= 3 ? 1200 : 2000;
    else if (/mhz|any/i.test(p)) cpu = 300;
  }
  return { ram: taille(mem), gpu, cpu };
}

// Pour ceux qui ne connaissent pas leur modèle : des machines types.
const MACHINES = [
  { id: 'vieux', t: 'Un PC de plus de dix ans', gpu: 500, cpu: 2500, ram: 4 },
  { id: 'bureau', t: "Un portable pour les cours ou le travail", gpu: 1100, cpu: 5000, ram: 8 },
  { id: 'fin', t: 'Un portable récent, sans carte graphique', gpu: 2700, cpu: 9000, ram: 8 },
  { id: 'entree', t: 'Un petit PC gamer', gpu: 7800, cpu: 12000, ram: 16 },
  { id: 'gamer', t: 'Un PC gamer récent', gpu: 19000, cpu: 20000, ram: 16 },
  { id: 'monstre', t: 'Un PC gamer très cher', gpu: 34000, cpu: 34000, ram: 32 },
  { id: 'deck', t: 'Un Steam Deck', gpu: 3800, cpu: 9000, ram: 16 }
];
// Ce que le visiteur a rempli, en notes comparables. Une pièce tapée passe avant la machine type.
// GeForce Now. Dans les données, chaque jeu porte 0 (absent), 1 (tous les abonnements), 2 (payant),
// 3 (Ultimate) ou 4 (payant, et il faut l'installer avant de jouer).
const ABONNEMENTS = [{ id: 'gratuit', t: 'Gratuit', niveaux: [1] }, { id: 'performance', t: 'Performance', niveaux: [1, 2, 4] }, { id: 'ultimate', t: 'Ultimate', niveaux: [1, 2, 3, 4] }];
const surPC = c => c?.ou !== 'gfn';
const abonnement = c => c?.ou === 'gfn' || c?.ou === 'deux' ? ABONNEMENTS.find(a => a.id === c.abo) : undefined;

function lirePC(c) {
  if (!surPC(c)) return { ram: 0 };
  const g = c?.gpu ? lireCartes(c.gpu)[0] : null, p = c?.cpu ? lireProcesseurs(c.cpu)[0] : null, m = MACHINES.find(x => x.id === c?.type);
  return { type: m?.t, ram: c?.ram || m?.ram || 0, gpuNom: g?.nom, gpuNote: g?.note || m?.gpu, cpuNom: p?.nom, cpuNote: p?.note || m?.cpu };
}

function nomCarte(n) {
  if (/^(U?HD|Iris|Arc)/.test(n)) return 'Intel ' + (/^U?HD/.test(n) ? n.replace(/^(U?HD)/, '$1 Graphics') : n);
  if (/^(RTX|GTX|GTS|GT|MX|\d{4} GT)/.test(n)) return 'NVIDIA GeForce ' + n;
  if (n === 'Steam Deck') return n;
  return 'AMD ' + (n.startsWith('Radeon') ? n : 'Radeon ' + n);
}
// Les plus répandues d'abord, puis tout le reste du plus récent au plus vieux.
const COURANTES = ['RTX 4060', 'RTX 3060', 'GTX 1650', 'RTX 3050', 'GTX 1060', 'RTX 4070', 'Iris Xe', 'UHD 620', 'UHD 630', 'HD 620', 'HD 520', 'RX 6600', 'RX 580', 'RX 7600', 'Vega 8', 'Radeon 780M', 'Radeon 680M', 'Arc B580', 'Arc A750', 'HD 4600'];
const LISTE_CARTES = [...COURANTES, ...Object.keys(CARTES).reverse().filter(n => !COURANTES.includes(n))].map(nomCarte);
const LISTE_PROCESSEURS = [];
for (const suite of ['', ', PC portable']) {
  for (const g of [14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1]) for (const t of [5, 7, 3, 9]) if (INTEL[t][g]) LISTE_PROCESSEURS.push(`Intel Core i${t}, ${g === 1 ? '1re' : g + 'e'} génération${suite}`);
  for (const g of [9, 8, 7, 6, 5, 4, 3, 2, 1]) for (const t of [5, 7, 3, 9]) if (RYZEN[t][g]) LISTE_PROCESSEURS.push(`AMD Ryzen ${t}, série ${g}000${suite}`);
  if (!suite) LISTE_PROCESSEURS.push('Intel Core Ultra 5', 'Intel Core Ultra 7', 'Intel Core Ultra 9');
}
LISTE_PROCESSEURS.push('Intel Pentium', 'Intel Celeron', 'Intel Core 2 Duo', 'Intel Core 2 Quad', 'AMD FX-6300', 'AMD FX-8350', 'AMD Athlon', 'AMD Phenom');
const simple = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
// Tous les mots tapés doivent s'y trouver. « rtx3060 » et « rtx 3060 » donnent pareil.
function proposer(liste, texte) {
  const mots = simple(texte).split(' ').filter(Boolean), colle = simple(texte).replace(/ /g, '');
  return liste.filter(n => { const s = simple(n); return mots.every(m => s.includes(m)) || colle && s.replace(/ /g, '').includes(colle); });
}

// null : ça passe. Sinon, la liste de ce qui bloque. Les notes étant approchées, on tolère 10 %.
function bloque(besoin, pc) {
  const r = [];
  if (pc.ram && besoin?.ram && pc.ram < besoin.ram) r.push('ram');
  if (pc.gpuNote && besoin?.gpu && pc.gpuNote < besoin.gpu * .9) r.push('gpu');
  if (pc.cpuNote && besoin?.cpu && pc.cpuNote < besoin.cpu * .9) r.push('cpu');
  return r.length ? r : null;
}
