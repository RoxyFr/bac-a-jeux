// Range tous les jeux en colonnes et les classe d'après les réponses. Aucun affichage ici.
const DUREE_JOUR = 86400000;

function creerMoteur(meta) {
  const N = meta.total, AUJ = Math.floor(Date.now() / DUREE_JOUR);
  const TAG = new Map(meta.tags.map((t, i) => [t, i])), NT = meta.tags.length;
  const ids = new Int32Array(N), prix = new Int32Array(N), plein = new Int32Array(N), jour = new Int32Array(N), an = new Int32Array(N), avis = new Int32Array(N);
  const pos = new Uint8Array(N), drap = new Int32Array(N), duree = new Float32Array(N), ram = new Float32Array(N), gpu = new Uint16Array(N), cpu = new Uint16Array(N), lue = new Uint8Array(N), gfn = new Uint8Array(N), est = new Uint16Array(N), base = new Float32Array(N), normes = new Float32Array(N);
  const noms = [], parId = new Map(), morceaux = [];
  let n = 0, idf = null;
  const affinites = new Map(), proches = new Map(), denses = new Map();

  // Un jeu vu comme un objet, pour les conditions écrites dans questions.js.
  class Jeu {
    constructor(i) { this.i = i; }
    get id() { return ids[this.i]; } get nom() { return noms[this.i]; } get prix() { return prix[this.i]; } get plein() { return plein[this.i]; }
    get d() { return drap[this.i]; } get avis() { return avis[this.i]; } get ratio() { return pos[this.i] / 100; } get duree() { return duree[this.i]; }
    get depuis() { return AUJ - jour[this.i]; }
    get an() { const j = an[this.i] || jour[this.i]; return j ? new Date(j * DUREE_JOUR).getUTCFullYear() : 0; }
    get config() { const i = this.i; return lue[i] ? { ram: ram[i], gpu: gpu[i], cpu: cpu[i] } : null; }
    get gfn() { return gfn[this.i]; }
    // Carte lue sur Steam, sinon estimée. L'estimation se trompe souvent d'un facteur 2, alors on demande le double.
    get besoin() { const i = this.i; return { ram: ram[i], gpu: gpu[i] || est[i] * 2, cpu: cpu[i] }; }
  }

  function ajouter(m) {
    const debut = n, k = m.id.length, deb = new Uint32Array(k + 1), t = Uint16Array.from(m.t);
    for (let i = 0; i < k; i++) {
      const g = debut + i;
      ids[g] = m.id[i]; prix[g] = m.prix[i]; plein[g] = m.plein[i] || m.prix[i]; jour[g] = m.jour[i]; an[g] = m.an[i]; avis[g] = m.avis[i]; pos[g] = m.pos[i]; drap[g] = m.d[i]; est[g] = m.est ? 2 ** (6 + m.est[i] / 4) : 0;
      noms.push(m.nom[i]); parId.set(m.id[i], g); deb[i + 1] = deb[i] + m.nt[i];
      // Trois avis positifs ne valent pas trois mille : on tire vers 70 % les jeux peu notés.
      const r = (m.pos[i] / 100 * m.avis[i] + 28) / (m.avis[i] + 40);
      base[g] = (r - .8) * 7 + Math.min(1.8, .6 * Math.log10(Math.max(m.avis[i], 5) / 1000));
    }
    for (const i in m.config) { const g = debut + +i, c = m.config[i]; lue[g] = 1; ram[g] = c[0]; gpu[g] = c[1]; cpu[g] = c[2]; }
    for (const i in m.gfn) gfn[debut + +i] = m.gfn[i];
    for (const i in m.duree) duree[debut + +i] = m.duree[i];
    if (!idf) { // calculé sur les jeux les plus connus, une fois pour toutes
      const f = new Float32Array(NT);
      for (const x of t) f[Math.floor(x / 10)]++;
      idf = f.map(x => Math.log(1 + k / (x + 5)));
    }
    for (let i = 0; i < k; i++) {
      let s = 0;
      for (let j = deb[i]; j < deb[i + 1]; j++) { const v = t[j] % 10 / 9 * idf[t[j] / 10 | 0]; s += v * v; }
      normes[debut + i] = Math.sqrt(s) || 1;
    }
    morceaux.push({ debut, k, deb, t }); n += k;
    affinites.clear(); proches.clear(); memoire = null;
  }
  const morceau = i => morceaux.find(m => i < m.debut + m.k);
  function tagsDe(i) { const m = morceau(i), j = i - m.debut, r = []; for (let x = m.deb[j]; x < m.deb[j + 1]; x++) r.push([m.t[x] / 10 | 0, m.t[x] % 10]); return r; }

  // Pour une liste de tags : à quel point chaque jeu en est proche, de 0 à 9.
  function affinite(liste) {
    const cle = liste.join('|');
    let r = affinites.get(cle);
    if (r) return r;
    const vise = new Uint8Array(NT); r = new Uint8Array(n);
    liste.forEach(t => { if (TAG.has(t)) vise[TAG.get(t)] = 1; });
    for (const m of morceaux) for (let i = 0; i < m.k; i++) {
      let max = 0;
      for (let j = m.deb[i]; j < m.deb[i + 1]; j++) { const x = m.t[j], w = x % 10; if (w > max && vise[(x - w) / 10]) max = w; }
      r[m.debut + i] = max;
    }
    if (affinites.size > 160) affinites.clear();
    affinites.set(cle, r);
    return r;
  }
  const poids = (i, liste) => { const s = new Set(liste.map(t => TAG.get(t))); return Math.max(0, ...tagsDe(i).filter(t => s.has(t[0])).map(t => t[1])) / 9; };

  function dense(i) {
    let v = denses.get(i);
    if (!v) { v = new Float32Array(NT); for (const [t, w] of tagsDe(i)) v[t] = w / 9 * idf[t] / normes[i]; if (denses.size > 300) denses.clear(); denses.set(i, v); }
    return v;
  }
  const proche = (x, y) => { const v = dense(x); let s = 0; for (const [t, w] of tagsDe(y)) s += v[t] * (w / 9) * idf[t]; return s / normes[y]; };
  function tousProches(i) {
    let r = proches.get(i);
    if (r) return r;
    const v = dense(i); r = new Float32Array(n);
    for (const m of morceaux) for (let k = 0; k < m.k; k++) {
      let s = 0;
      for (let j = m.deb[k]; j < m.deb[k + 1]; j++) { const x = m.t[j], w = x % 10; s += v[(x - w) / 10] * w * idf[(x - w) / 10]; }
      r[m.debut + k] = s / 9 / normes[m.debut + k];
    }
    if (proches.size > 24) proches.clear();
    proches.set(i, r);
    return r;
  }

  // Une question masquée par une autre réponse ne compte plus.
  const actives = rep => {
    const r = {};
    for (const q of QUESTIONS) if ((!q.si || q.si(r)) && rep[q.id]) r[q.id] = rep[q.id];
    return r;
  };
  const choisies = (q, r) => (q.options || []).filter(o => (r[q.id] || []).includes(o.id));
  // Les jeux désignés par leur numéro Steam, s'ils sont déjà chargés.
  const rangs = l => l.map(i => parId.get(i)).filter(i => i !== undefined);

  let memoire = null;
  function classer(etat) {
    const cle = JSON.stringify([etat.rep, etat.duels, etat.aimes, etat.joues, etat.rejets, etat.config]);
    if (memoire?.cle === cle) return memoire;
    const r = actives(etat.rep), pc = lirePC(etat.config), notes = Float32Array.from(base.subarray(0, n)), ok = new Uint8Array(n).fill(1), g = new Jeu(0);
    for (const i of rangs([...etat.aimes, ...etat.rejets, ...etat.joues])) ok[i] = 0;
    if (!a(r, 'vr', 'oui', 'que')) for (let i = 0; i < n; i++) if (drap[i] & F.vr) ok[i] = 0;
    // Un jeu que GeForce Now fait tourner n'a besoin ni du bon PC ni du bon système.
    const abo = abonnement(etat.config), nuage = new Uint8Array(n);
    if (abo) for (let i = 0; i < n; i++) if (abo.niveaux.includes(gfn[i])) nuage[i] = 1; else if (!surPC(etat.config)) ok[i] = 0;
    if (pc.ram || pc.gpuNote || pc.cpuNote) for (let i = 0; i < n; i++) if (ok[i] && !nuage[i]) { g.i = i; if (bloque(g.besoin, pc)) ok[i] = 0; else if (!gpu[i]) notes[i] -= 1.5; } // à goût égal, on préfère une config vérifiée
    for (const q of QUESTIONS) {
      const opts = choisies(q, r);
      if (!opts.length) continue;
      const gardes = opts.filter(o => o.garde);
      if (gardes.length) for (let i = 0; i < n; i++) if (ok[i] && !(nuage[i] && q.id === 'systeme')) { g.i = i; for (const o of gardes) if (!o.garde(g)) { ok[i] = 0; break; } }
      for (const o of opts) if (o.sans) { const t = affinite(o.sans); for (let i = 0; i < n; i++) if (t[i] > 3) ok[i] = 0; }
      const p = q.poids || 0, pour = opts.filter(o => o.aime || o.note), t = pour.map(o => o.aime ? affinite(o.aime) : null);
      if (p && pour.length) for (let i = 0; i < n; i++) if (ok[i]) {
        let max = -1, som = 0;
        for (let k = 0; k < pour.length; k++) {
          let v = t[k] ? t[k][i] / 9 : -1;
          if (pour[k].note) { g.i = i; const x = pour[k].note(g); v = x < 0 ? x : Math.max(v, x); }
          som += v; if (v > max) max = v;
        }
        notes[i] += p * (max * .75 + som / pour.length * .25);
      }
      const contre = opts.filter(o => o.evite).map(o => affinite(o.evite));
      if (p && contre.length) for (let i = 0; i < n; i++) if (ok[i]) { let max = 0; for (const c of contre) if (c[i] > max) max = c[i]; notes[i] -= p * max / 9; }
    }
    const aimes = rangs(etat.aimes).map(tousProches);
    if (aimes.length) for (let i = 0; i < n; i++) if (ok[i]) { let max = 0, som = 0; for (const x of aimes) { som += x[i]; if (x[i] > max) max = x[i]; } notes[i] += 6 * (max * .6 + som / aimes.length * .4); }
    for (const d of Object.values(etat.duels)) {
      const [x, y] = rangs([d.a, d.b]);
      if (d.choix === undefined || y === undefined) continue;
      const pa = tousProches(x), pb = tousProches(y), f = d.choix === d.a ? 2.5 : -2.5;
      if (d.choix) for (let i = 0; i < n; i++) notes[i] += f * (pa[i] - pb[i]); else for (let i = 0; i < n; i++) notes[i] -= 1.2 * Math.max(pa[i], pb[i]);
    }
    for (const x of rangs(etat.rejets).slice(-12)) { const p = tousProches(x); for (let i = 0; i < n; i++) notes[i] -= 1.5 * p[i]; }
    // Les 120 meilleurs suffisent, inutile de trier cent mille jeux.
    let total = 0, seuil = -Infinity, tete = [];
    for (let i = 0; i < n; i++) if (ok[i]) {
      total++;
      if (notes[i] > seuil) { tete.push(i); if (tete.length >= 600) { tete.sort((x, y) => notes[y] - notes[x]); tete.length = 120; seuil = notes[tete[119]]; } }
    }
    tete.sort((x, y) => notes[y] - notes[x]); tete.length = Math.min(tete.length, 120);
    return memoire = { cle, total, tete: tete.map(i => ({ i, s: notes[i] })) };
  }

  const serie = t => t.toLowerCase().replace(/[^\p{L}\p{N} ]/gu, '').split(' ').slice(0, 2).join(' ');
  // Les meilleurs, sans aligner six fois le même jeu.
  function choisir(etat, combien = 6) {
    const reste = [...classer(etat).tete], pris = [];
    while (pris.length < combien && reste.length) {
      let meilleur = 0, max = -Infinity;
      reste.forEach((x, k) => {
        const p = pris.length ? Math.max(...pris.map(y => proche(y.i, x.i) * 1.6 + (serie(noms[x.i]) === serie(noms[y.i]) ? 5 : 0))) : 0;
        if (x.s - p > max) { max = x.s - p; meilleur = k; }
      });
      pris.push(reste.splice(meilleur, 1)[0]);
    }
    return pris.map(x => new Jeu(x.i));
  }

  // Deux jeux bien placés mais très différents : la réponse départage deux directions.
  function duel(etat) {
    const vus = new Set(Object.values(etat.duels).flatMap(d => [d.a, d.b]));
    // On préfère des jeux assez notés pour que le choix veuille dire quelque chose.
    const c = classer(etat).tete.filter(x => !vus.has(ids[x.i])).sort((x, y) => (avis[y.i] > 200) - (avis[x.i] > 200)).slice(0, 26);
    let best = null, max = -Infinity;
    for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) {
      const v = 3 * (1 - proche(c[i].i, c[j].i)) - (i + j) / 24;
      if (v > max) { max = v; best = { a: ids[c[i].i], b: ids[c[j].i] }; }
    }
    return best;
  }

  function expliquer(g, etat) {
    const r = actives(etat.rep), pour = [], contre = [], tg = (...t) => poids(g.i, t);
    for (const q of QUESTIONS) for (const o of choisies(q, r)) {
      const v = o.note ? o.note(g) : 0, f = Math.max(o.aime ? tg(...o.aime) : 0, v, !o.aime && !o.note && o.garde ? .5 : 0);
      if (o.dit && f >= .5 && v >= 0) pour.push({ t: o.dit, f: f * (q.poids || 1) });
      if (o.non && tg(...o.evite) >= .4) contre.push(o.non);
    }
    const proches = rangs(etat.aimes).map(i => ({ i, p: proche(i, g.i) })).sort((x, y) => y.p - x.p)[0];
    if (proches?.p > .35) pour.push({ t: `Il ressemble à ${noms[proches.i]}, que tu as adoré.`, f: 9 });
    if (a(r, 'dur', 'facile', 'moyen') && tg('Difficult', 'Souls-like') >= .4) contre.push('Il est réputé difficile.');
    if (a(r, 'horreur', 'peu') && tg('Horror') >= .4) contre.push('Il fait vraiment peur par moments.');
    if (a(r, 'duree', 'soiree') && g.duree > 12) contre.push('Il dure plus que deux soirées.');
    if (a(r, 'duree', 'fin') && g.duree && g.duree < 8) contre.push('Il se termine assez vite.');
    const pc = lirePC(etat.config), c = g.config || {}, flou = [];
    if (pc.gpuNote && !c.gpu) flou.push('la carte graphique');
    if (pc.cpuNote && !c.cpu) flou.push('le processeur');
    if (pc.ram && !c.ram) flou.push('la mémoire');
    const trop = bloque(g.besoin, pc), abo = abonnement(etat.config), nuage = abo?.niveaux.includes(g.gfn);
    if (nuage) {
      pour.push({ t: trop ? 'Trop lourd pour ton PC, mais il tourne sur GeForce Now.' : g.config && !flou.length && surPC(etat.config) ? 'Il tourne sur ton PC et sur GeForce Now.' : 'Il tourne sur GeForce Now avec ton abonnement.', f: 8 });
      if (g.gfn === 4) contre.push('Sur GeForce Now, il faut l\'installer avant de jouer.');
    } else if (abo && !surPC(etat.config)) contre.unshift(!g.gfn ? "Il n'est pas sur GeForce Now." : `Sur GeForce Now, il demande ${g.gfn === 3 ? "l'abonnement Ultimate" : 'un abonnement payant'}.`);
    else if (trop) contre.unshift(trop.includes('gpu') && !c.gpu ? 'Sa config minimale risque de dépasser ton PC. Vérifie-la sur Steam.' : `Il demande plus que ton PC : ${trop.map(x => ({ ram: 'mémoire', gpu: 'carte graphique', cpu: 'processeur' })[x]).join(', ')}.${abo && g.gfn ? ` GeForce Now peut le faire tourner, mais avec ${g.gfn === 3 ? "l'abonnement Ultimate" : 'un abonnement payant'}.` : ''}`);
    else if (!g.config && flou.length) contre.unshift("On n'a pas encore lu sa config minimale. Vu les jeux du même genre, ça devrait tourner, mais vérifie sur Steam.");
    else if (flou.length) contre.unshift(`Steam reste flou sur ${flou.join(' et ')} qu'il faut. Vérifie la fiche.`);
    else if (pc.gpuNote || pc.cpuNote || pc.ram) pour.push({ t: 'Ton PC a au moins la config minimale.', f: 8 });
    if (!(g.d & F.fr)) contre.push("Il n'est pas traduit en français.");
    if (g.d & F.acces) contre.push("Il est en accès anticipé, donc pas terminé.");
    if (g.avis < 50) contre.push(g.avis < 2 ? "Presque personne ne l'a encore noté." : `Il n'a que ${g.avis} avis, difficile de savoir ce qu'il vaut.`);
    else if (g.ratio < .75) contre.push(`${Math.round((1 - g.ratio) * 100)} % des avis Steam sont négatifs.`);
    if (g.an && g.an <= 2012) contre.push(`Il date de ${g.an}.`);
    const uniques = [...new Map(pour.sort((x, y) => y.f - x.f).map(x => [x.t, x])).values()];
    return { pour: uniques.slice(0, 5).map(x => x.t), contre: [...new Set(contre)].slice(0, 3) };
  }

  // Quand il reste trop peu de jeux : quelle réponse bloque le plus ?
  function blocages(etat) {
    const depart = classer(etat).total, r = actives(etat.rep);
    const qs = QUESTIONS.filter(q => q.type === 'config' ? etat.config : choisies(q, r).some(o => o.garde || o.sans));
    return qs.map(q => {
      const rep = { ...etat.rep }; delete rep[q.id];
      return { q, plus: classer(q.type === 'config' ? { ...etat, config: null } : { ...etat, rep }).total - depart };
    }).filter(x => x.plus > 0).sort((x, y) => y.plus - x.plus).slice(0, 3);
  }

  function suivante(rep, apres) {
    const r = actives(rep), i = apres ? QUESTIONS.findIndex(q => q.id === apres) + 1 : 0;
    return QUESTIONS.slice(i).find(q => !q.si || q.si(r)) || null;
  }
  const restantes = (rep, id) => { const r = actives(rep), i = QUESTIONS.findIndex(q => q.id === id); return QUESTIONS.slice(i + 1).filter(q => !q.si || q.si(r)).length; };

  // Le jeu connu qui illustre le mieux chaque réponse, sans répétition dans la question.
  function exemples(q) {
    const pris = new Set(rangs(q.options.map(o => o.ex))), k = Math.min(n, 2500);
    return q.options.map(o => {
      if (parId.has(o.ex)) return new Jeu(parId.get(o.ex)); // choisi à la main
      if (!o.aime) return null;
      const t = affinite(o.aime); let best = -1, max = 0;
      for (let i = 0; i < k; i++) if (!pris.has(i) && !(drap[i] & F.vr)) { const v = t[i] ** 3 * Math.log(avis[i]); if (v > max) { max = v; best = i; } }
      if (best < 0) return null;
      pris.add(best);
      return new Jeu(best);
    });
  }

  // La page « Tous les jeux ».
  const plat = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  let nomsPlats = [];
  function chercher({ texte = '', tri = 'connus', rayon = null, prixMax = -1, drapeaux = 0 }) {
    while (nomsPlats.length < n) nomsPlats.push(plat(noms[nomsPlats.length]));
    const t = plat(texte), lien = texte.match(/app\/(\d+)/) || texte.trim().match(/^(\d{2,8})$/), r = [], ray = rayon && affinite(rayon);
    if (lien && parId.has(+lien[1])) return [parId.get(+lien[1])];
    for (let i = 0; i < n; i++) {
      if (t && !nomsPlats[i].includes(t)) continue;
      if (prixMax >= 0 && prix[i] > prixMax || drapeaux && (drap[i] & drapeaux) !== drapeaux || ray && ray[i] < 5) continue;
      if (tri === 'promo' && plein[i] <= prix[i]) continue;
      r.push(i);
    }
    const promo = i => 1 - prix[i] / plein[i];
    const ordre = { notes: (x, y) => base[y] - base[x], recents: (x, y) => jour[y] - jour[x], prix: (x, y) => prix[x] - prix[y] || x - y, promo: (x, y) => promo(y) - promo(x) || x - y, nom: (x, y) => nomsPlats[x] < nomsPlats[y] ? -1 : 1 }[tri];
    if (ordre) r.sort(ordre);
    // À la recherche, un nom qui commence pareil passe devant.
    else if (t) r.sort((x, y) => (nomsPlats[y] === t) - (nomsPlats[x] === t) || nomsPlats[y].startsWith(t) - nomsPlats[x].startsWith(t) || x - y);
    return r;
  }

  return { ajouter, jeu: i => new Jeu(i), parId, get charges() { return n; }, total: N, actives, choisies, classer, choisir, duel, expliquer, blocages, suivante, restantes, exemples, chercher, plat };
}
