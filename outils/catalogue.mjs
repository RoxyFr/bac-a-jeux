// Récupère tous les jeux vendus sur Steam et écrit les données du site dans site/donnees.
//   node outils/catalogue.mjs                 jeux, prix, tags, avis (quelques minutes)
//   node outils/catalogue.mjs --minutes 60    puis lit les configs minimales pendant 60 minutes
//   ajouter --reprendre pour garder la dernière liste de jeux et ne lire que les configs
// Les configs et les durées déjà lues restent dans outils/cache. Les jeux les plus joués passent d'abord.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ICI = path.dirname(fileURLToPath(import.meta.url)), RACINE = path.join(ICI, '..');
const SORTIE = path.join(RACINE, 'site', 'donnees'), CACHE = path.join(ICI, 'cache');
fs.mkdirSync(CACHE, { recursive: true });
const { lireConfig } = new Function(fs.readFileSync(path.join(RACINE, 'source', 'materiel.js'), 'utf8') + '\nreturn { lireConfig };')();
const pause = ms => new Promise(r => setTimeout(r, ms));
const arg = process.argv.indexOf('--minutes'), MINUTES = arg > 0 ? +process.argv[arg + 1] : 0;
const cache = n => { const f = path.join(CACHE, n + '.json'); return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; };
const ranger = (n, v) => fs.writeFileSync(path.join(CACHE, n + '.json'), JSON.stringify(v));

async function lire(url, essais = 6) {
  for (let i = 0; i < essais; i++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (r.ok) return await r.json();
      console.log('refus', r.status);
    } catch (e) { console.log('raté', e.message); }
    await pause(6000 * (i + 1));
  }
  return null;
}

const listeTags = await lire('https://store.steampowered.com/tagdata/populartags/english');
if (!listeTags) throw new Error('Steam ne donne pas la liste des tags');
const TAGS = listeTags.map(t => t.name.trim()), rangTag = new Map(listeTags.map((t, i) => [t.tagid, i]));
// Les jeux de sexe restent dehors. Un peu de nudité dans un gros jeu (Cyberpunk, The Witcher) ne suffit pas à l'écarter :
// plus un jeu a d'avis, plus ces tags doivent être haut pour le sortir.
const ADULTE = new Set(['Hentai', 'NSFW']), OSE = new Set(['Sexual Content', 'Nudity']);

// Une fiche Steam réduite à ce que le site utilise. null : on ne la garde pas.
const refus = {};
const JOUR = 86400;
function reduire(f, force) {
  const non = r => { refus[r] = (refus[r] || 0) + 1; return null; };
  if (f.success !== 1 || f.type !== 0 || !f.name) return non('illisible');
  const o = f.best_purchase_option;
  if (!f.is_free && !o && !force) return non('pas en vente');
  if (!f.assets?.header) return non('sans image');
  const nb = f.reviews?.summary_filtered?.review_count || 0, tags = (f.tags || []).filter(t => rangTag.has(t.tagid)), noms = tags.slice(0, 12).map(t => TAGS[rangTag.get(t.tagid)]);
  if (!force && (noms.some(n => ADULTE.has(n)) || noms.slice(0, nb >= 100000 ? 0 : nb >= 1000 ? 6 : 12).some(n => OSE.has(n)) || (f.content_descriptorids || []).some(i => i === 3 || i === 4))) return non('adulte');
  const c = f.categories || {}, cats = new Set([...(c.supported_player_categoryids || []), ...(c.feature_categoryids || []), ...(c.controller_categoryids || [])]);
  const a = (...x) => x.some(i => cats.has(i)), p = f.platforms || {}, fr = (f.supported_languages || []).find(l => l.elanguage === 2);
  const r = f.reviews?.summary_filtered || {}, max = tags[0]?.weight || 1, chemin = f.assets.asset_url_format, prefixe = `steam/apps/${f.appid}/`;
  const drapeaux = [fr && fr.supported !== false, p.mac, p.steamos_linux || p.steam_deck_compat_category >= 2 || p.steam_os_compat_category >= 2, a(28, 18), f.is_early_access,
    a(2), a(9, 38, 39, 48), a(49, 36, 37, 47), a(24, 37, 39), a(36, 38, 47, 48, 20), a(54), a(20), fr?.full_audio, a(35), a(22)];
  const image = n => n ? (chemin.startsWith(prefixe) ? '' : '!' + chemin.split('${')[0]) + n : '';
  return {
    id: f.appid, nom: f.name.replace(/[®™©]/g, '').replace(/\s+/g, ' ').trim(),
    prix: f.is_free ? 0 : +(o?.final_price_in_cents || 0), plein: f.is_free ? 0 : +(o?.original_price_in_cents || o?.final_price_in_cents || 0),
    jour: Math.floor((f.release?.original_steam_release_date || f.release?.steam_release_date || 0) / JOUR), an: f.release?.original_release_date ? Math.floor(f.release.original_release_date / JOUR) : 0,
    avis: r.review_count || 0, pos: r.percent_positive || 0, d: drapeaux.reduce((s, x, i) => s | (x ? 1 << i : 0), 0),
    tags: tags.map(t => [rangTag.get(t.tagid), Math.round(9 * Math.sqrt(t.weight / max))]).filter(t => t[1] >= 2),
    detail: [(f.basic_info?.short_description || '').replace(/\s+/g, ' ').trim().slice(0, 320), image(f.assets.header), image(f.assets.library_capsule), +(chemin.split('t=')[1] || 0),
      (f.screenshots?.all_ages_screenshots || []).slice(0, 3).map(x => x.filename.split('?')[0].replace(prefixe, '')), (f.basic_info?.developers || [])[0]?.name || '']
  };
}

const DEMANDE = { include_assets: true, include_release: true, include_platforms: true, include_tag_count: 20, include_reviews: true, include_basic_info: true, include_supported_languages: true, include_screenshots: true };
const vus = new Map(), LISTE = path.join(CACHE, 'jeux.json');
let total = Infinity;
if (process.argv.includes('--reprendre')) { for (const g of JSON.parse(fs.readFileSync(LISTE, 'utf8'))) vus.set(g.id, g); total = 0; }
for (let start = 0; start < total; start += 1000) {
  const demande = { query: { start, count: 1000, sort: 2, filters: { released_only: true, type_filters: { include_games: true } } }, context: { language: 'french', country_code: 'FR', steam_realm: 1 },
    data_request: DEMANDE };
  const j = await lire('https://api.steampowered.com/IStoreQueryService/Query/v1/?input_json=' + encodeURIComponent(JSON.stringify(demande)));
  if (!j) throw new Error('Steam ne répond plus au jeu ' + start);
  total = j.response.metadata.total_matching_records;
  for (const f of j.response.store_items || []) { const g = reduire(f); if (g) vus.set(g.id, g); }
  if (start % 10000 === 0) console.log(start, '/', total, 'gardés', vus.size);
  await pause(500);
}
// Les jeux demandés à la main (numéros Steam dans outils/ajouts.json), même ceux que le tri écarte.
const ajouts = JSON.parse(fs.readFileSync(path.join(ICI, 'ajouts.json'), 'utf8')).filter(id => !vus.has(id));
for (let i = 0; i < ajouts.length; i += 50) {
  const j = await lire('https://api.steampowered.com/IStoreBrowseService/GetItems/v1/?input_json=' + encodeURIComponent(JSON.stringify({ ids: ajouts.slice(i, i + 50).map(appid => ({ appid })), context: { language: 'french', country_code: 'FR', steam_realm: 1 }, data_request: DEMANDE })));
  for (const f of j?.response.store_items || []) { const g = reduire(f, true); if (g) vus.set(g.id, g); else console.log('ajout impossible', f.appid); }
}
const jeux = [...vus.values()].sort((a, b) => b.avis - a.avis || b.id - a.id);
console.log('gardés', jeux.length, 'écartés', refus);
const ancien = path.join(SORTIE, 'meta.json'), avant = fs.existsSync(ancien) ? JSON.parse(fs.readFileSync(ancien, 'utf8')).total : 0;
if (jeux.length < Math.max(50000, avant * .9)) throw new Error('Catalogue trop petit, on garde l\'ancien');

fs.writeFileSync(LISTE, JSON.stringify(jeux));

// GeForce Now : la liste que NVIDIA affiche sur son site, avec l'abonnement qu'il faut. Si elle ne répond pas, on garde la dernière.
async function lireGeforceNow() {
  const r = {};
  let apres = '';
  do {
    const rep = await fetch('https://api-prod.nvidia.com/services/gfngames/v1/gameList', { method: 'POST', headers: { 'content-type': 'text/plain' }, signal: AbortSignal.timeout(45000),
      body: `{ apps(country:"FR" language:"en_US" after:"${apres}") { pageInfo { endCursor hasNextPage } items { variants { appStore storeUrl } gfn { minimumMembershipTierLabel playType } } } }` });
    const { items, pageInfo } = (await rep.json()).data.apps;
    for (const j of items) for (const v of j.variants) {
      const id = v.appStore === 'STEAM' && /\/app\/(\d+)/.exec(v.storeUrl || '')?.[1], palier = j.gfn?.minimumMembershipTierLabel;
      if (id) r[id] = /^ultim/i.test(palier || '') ? 3 : j.gfn?.playType === 'INSTALL_TO_PLAY' ? 4 : palier ? 2 : 1;
    }
    if (pageInfo.hasNextPage && pageInfo.endCursor === apres) throw new Error('la liste tourne en rond');
    apres = pageInfo.hasNextPage ? pageInfo.endCursor : '';
  } while (apres);
  return r;
}
let gfn = cache('gfn');
try {
  const neuf = await lireGeforceNow(), n = Object.keys(neuf).length;
  if (n < Math.max(1000, Object.keys(gfn).length * .8)) throw new Error('liste trop courte : ' + n);
  gfn = neuf; ranger('gfn', gfn); console.log('GeForce Now', n, 'jeux');
} catch (e) { console.log('GeForce Now raté, on garde la dernière liste :', e.message); }

const configs = cache('configs'), durees = cache('durees');
// Pour les jeux dont la config n'est pas lue : on devine la carte graphique qu'il faut
// d'après les tags, l'année, le prix et le nombre d'avis des jeux dont on la connaît (régression linéaire).
function traits(g) {
  const an = (g.an || g.jour) / 365.25 - 45;
  const x = [[0, 1], [1, an / 5], [2, Math.log10(g.plein + 100) - 3], [3, Math.log10(g.avis + 10) - 3]];
  for (const [t, w] of g.tags) x.push([4 + t, w / 9]);
  return x;
}
function apprendre(exemples) {
  const n = 4 + TAGS.length, A = Array.from({ length: n }, (_, i) => { const l = new Float64Array(n + 1); l[i] = i < 4 ? .1 : 6; return l; });
  for (const { x, y } of exemples) for (const [i, v] of x) { for (const [j, w] of x) A[i][j] += v * w; A[i][n] += v * y; }
  for (let i = 0; i < n; i++) for (let k = i + 1; k < n; k++) {
    const f = A[k][i] / A[i][i];
    if (f) for (let j = i; j <= n; j++) A[k][j] -= f * A[i][j];
  }
  const p = new Float64Array(n);
  for (let i = n - 1; i >= 0; i--) { let v = A[i][n]; for (let j = i + 1; j < n; j++) v -= A[i][j] * p[j]; p[i] = v / A[i][i]; }
  return x => x.reduce((s, [i, v]) => s + v * p[i], 0);
}
function estimateur() {
  const ex = jeux.filter(g => configs[g.id]).map(g => ({ g, gpu: lireConfig(configs[g.id]).gpu })).filter(e => e.gpu).map(e => ({ x: traits(e.g), y: Math.log2(e.gpu) }));
  // Contrôle : on apprend sur quatre cinquièmes et on vérifie sur le reste.
  let juste = 0, rates = 0, lourds = 0, enTrop = 0, legers = 0;
  for (let k = 0; k < 5; k++) {
    const f = apprendre(ex.filter((_, i) => i % 5 !== k));
    ex.forEach((e, i) => { if (i % 5 !== k) return; const v = f(e.x); if (Math.abs(v - e.y) < 1) juste++;
      for (const pc of [1100, 2700, 7800]) { const l = Math.log2(pc); if (e.y > l) { lourds++; if (v <= l) rates++; } else { legers++; if (v > l) enTrop++; } } });
  }
  console.log(`estimation sur ${ex.length} jeux : à un facteur 2 près ${Math.round(juste / ex.length * 100)} %, trop lourds ratés ${Math.round(rates / lourds * 100)} %, écartés à tort ${Math.round(enTrop / legers * 100)} %`);
  return apprendre(ex);
}
function ecrire() {
  fs.rmSync(SORTIE, { recursive: true, force: true });
  fs.mkdirSync(path.join(SORTIE, 'd'), { recursive: true });
  const morceaux = [], estimer = estimateur();
  let i = 0, lus = 0;
  while (i < jeux.length) {
    const l = jeux.slice(i, i + (i ? 25000 : 6000)), n = morceaux.length, col = k => l.map(g => g[k]), config = {}, duree = {}, nuage = {};
    l.forEach((g, k) => {
      if (configs[g.id]) { const c = lireConfig(configs[g.id]); config[k] = [c.ram || 0, c.gpu || 0, c.cpu || 0]; lus++; }
      if (gfn[g.id]) nuage[k] = gfn[g.id];
      if (durees[g.id]) duree[k] = durees[g.id];
    });
    fs.writeFileSync(path.join(SORTIE, `jeux-${n}.json`), JSON.stringify({ id: col('id'), nom: col('nom'), prix: col('prix'), plein: l.map(g => g.plein === g.prix ? 0 : g.plein), jour: col('jour'), an: col('an'), avis: col('avis'), pos: col('pos'), d: col('d'),
      nt: l.map(g => g.tags.length), est: l.map(g => Math.max(0, Math.min(40, Math.round((estimer(traits(g)) - 6) * 4)))), t: l.flatMap(g => g.tags.map(t => t[0] * 10 + t[1])), config, duree, gfn: nuage }));
    morceaux.push(l.length); i += l.length;
  }
  // Textes et images : 4000 petits fichiers, la page ne charge que ceux qu'elle affiche.
  const tas = {};
  for (const g of jeux) (tas[Math.floor(g.id / 10) % 4000] ||= {})[g.id] = g.detail;
  for (const k in tas) fs.writeFileSync(path.join(SORTIE, 'd', k + '.json'), JSON.stringify(tas[k]));
  fs.writeFileSync(path.join(SORTIE, 'meta.json'), JSON.stringify({ date: new Date().toISOString().slice(0, 10), total: jeux.length, configs: lus, morceaux, tags: TAGS }));
  console.log('ECRIT', jeux.length, 'jeux', lus, 'configs');
}
ecrire();

if (MINUTES) {
  const fin = Date.now() + MINUTES * 60000;
  await Promise.all([
    (async () => { // Steam accepte environ 200 fiches par tranche de cinq minutes.
      let n = 0;
      // Les plus joués d'abord, avec un jeu pris au hasard sur quatre pour que l'estimation connaisse aussi les petits.
      const ordre = jeux.flatMap((g, i) => i % 3 ? [g] : [g, jeux[(i * 7919 + 6007) % jeux.length]]);
      for (const g of ordre) {
        if (Date.now() > fin) break;
        if (configs[g.id] !== undefined) continue;
        const j = await lire(`https://store.steampowered.com/api/appdetails?appids=${g.id}&l=english&cc=fr&filters=basic`);
        if (j) configs[g.id] = (j[g.id]?.data?.pc_requirements?.minimum || '').slice(0, 1500);
        if (++n % 50 === 0) { ranger('configs', configs); console.log('configs', n); }
        await pause(1550);
      }
      ranger('configs', configs);
    })(),
    (async () => { // SteamSpy : temps de jeu médian, mille jeux par page, une page par minute.
      for (let p = 0; p < 60 && Date.now() < fin; p++) {
        const j = await lire(`https://steamspy.com/api.php?request=all&page=${p}`, 2);
        if (j) for (const g of Object.values(j)) if (g.median_forever) durees[g.appid] = +(g.median_forever / 60).toFixed(1);
        ranger('durees', durees);
        await pause(61000);
      }
    })()
  ]);
  ecrire();
}
console.log('FIN');
