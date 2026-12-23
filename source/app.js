// Adresse de la fonction qui prévient sur Discord (voir discord/). Vide : le formulaire reste caché.
const DEMANDES = 'https://bac-a-jeux-demandes.vercel.app/api/demande';
const GITHUB = 'https://github.com/RoxyFr/bac-a-jeux';
const EN_LIGNE = 'https://roxyfr.github.io/bac-a-jeux/';
let M, META;
const $ = id => document.getElementById(id);
const CLE = 'bac-a-jeux';
const neuf = () => ({ rep: {}, duels: {}, aimes: [], essayer: [], joues: [], rejets: [], config: null, ici: null, chemin: [] });
let etat = neuf(), retour = false, place = null; // place : la question à reprendre après une modification
let quandCharge = null; // ce que l'écran en cours refait quand d'autres jeux arrivent
try {
  const s = JSON.parse(localStorage.getItem(CLE));
  if (s && s.rep) etat = { ...neuf(), ...s };
} catch { /* sauvegarde illisible : on repart de zéro */ }
const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* navigation privée */ } };

function h(nom, props, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...enfants.flat().filter(x => x !== null && x !== undefined && x !== false));
  return e;
}
const image = (src, classe, alt = '') => h('img', { src, class: classe, alt, onerror: ev => ev.target.style.visibility = 'hidden' });
const euros = c => c === 0 ? 'Gratuit' : (c / 100).toLocaleString('fr-FR', { minimumFractionDigits: 2 }) + ' €';
const prix = g => h('div', { class: 'prix' }, g.plein > g.prix && h('s', {}, euros(g.plein)), euros(g.prix));
const json = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.json(); };

// Textes et images, chargés seulement pour les jeux affichés.
const tas = new Map();
function detail(id) {
  const k = Math.floor(id / 10) % 4000;
  if (!tas.has(k)) tas.set(k, json(`donnees/d/${k}.json`).catch(() => { tas.delete(k); return {}; }));
  return tas.get(k).then(t => {
    const [texte = '', tete = '', boite = '', date = 0, vues = [], studio = ''] = t[id] || [];
    const lien = f => f && 'https://shared.fastly.steamstatic.com/store_item_assets/' + (f[0] === '!' ? f.slice(1) : f.startsWith('steam/') ? f : `steam/apps/${id}/${f}`) + `?t=${date}`;
    return { texte, tete: lien(tete), boite: lien(boite), vues: vues.map(lien), studio };
  });
}
// Une image qui arrive quand sa fiche est lue. Sans jaquette, on montre la bannière.
function visuel(g, quoi, classe, alt = '') {
  const img = h('img', { class: classe, alt, decoding: 'async' });
  detail(g.id).then(d => {
    const essais = [quoi === 'boite' ? d.boite : null, d.tete].filter(Boolean);
    const suivant = () => { const u = essais.shift(); if (u) img.src = u; else img.style.visibility = 'hidden'; };
    img.onerror = suivant; suivant();
  });
  return img;
}
function texteDe(g, n, classe) { const e = h('p', { class: classe }); detail(g.id).then(d => e.textContent = court(d.texte, n)); return e; }
function vuesDe(g, n) { const e = h('div', { class: 'vues' }); detail(g.id).then(d => e.append(...d.vues.slice(0, n).map(v => image(v)))); return e; }
const jeuDe = id => { const i = M.parId.get(id); return i === undefined ? null : M.jeu(i); };
const steam = g => `https://store.steampowered.com/app/${g.id}/`;
const nb = (n, un, des) => `${n.toLocaleString('fr-FR')} ${n > 1 ? des : un}`;

function afficher(...contenu) {
  quandCharge = null; document.querySelector('.avis')?.remove();
  $('page').replaceChildren(...contenu);
  scrollTo(0, 0);
  const t = $('page').querySelector('h1');
  if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
}

function entete(page) {
  const q = !page && !retour && QUESTIONS.find(x => x.id === etat.ici);
  const lien = (nom, id, f) => h('button', { class: 'onglet', 'aria-current': page === id ? 'page' : null, onclick: f }, nom);
  let avance = null;
  if (q) {
    const n = etat.chemin.length + 1, reste = M.restantes(etat.rep, q.id);
    avance = h('label', { class: 'avance' }, reste ? `Question ${n}, encore ${reste} après` : `Question ${n}, la dernière`, h('progress', { value: n, max: n + reste }));
  }
  $('haut').replaceChildren(h('button', { class: 'enseigne', onclick: accueil }, 'Bac à jeux'), avance || '',
    h('nav', {}, lien('Tous les jeux', 'tous', () => tous()), lien('Mes jeux', 'mes', mesJeux), DEMANDES && lien('Demander un jeu', 'demande', () => demander()),
      h('a', { class: 'onglet', href: GITHUB, target: '_blank', rel: 'noopener', 'aria-label': 'Mettre une étoile sur GitHub' }, 'GitHub')));
}

// Le bac garde ses jaquettes d'une question à l'autre pour qu'on voie lesquelles bougent.
function bac(jeux, texte) {
  const b = $('bac');
  if (!b.firstChild) b.append(h('div', { class: 'jeux' }), h('div', { class: 'bord', role: 'status' }));
  const [zone, bord] = b.children;
  const avant = new Map([...zone.children].map(i => [+i.dataset.id, i]));
  jeux.forEach((g, i) => {
    let img = avant.get(g.id);
    if (!img) { 
      img = visuel(g, 'boite', 'entre', g.nom); img.dataset.id = g.id;
      img.tabIndex = 0; img.setAttribute('role', 'button');
      img.onclick = () => infos(g);
      img.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); infos(g); } };
      zone.append(img);
    }
    avant.delete(g.id);
    // Sur l'accueil, deux rangées qui se chevauchent.
    const tasse = jeux.length > 12, moitie = Math.ceil(jeux.length / 2), rang = tasse && i >= moitie ? 1 : 0;
    const p = tasse ? (rang ? (i - moitie + .5) / (jeux.length - moitie) : i / (moitie - 1)) : jeux.length > 1 ? i / (jeux.length - 1) : .5;
    img.classList.toggle('devant', !!rang);
    img.style.left = `calc((100% - clamp(92px, 12vw, 150px)) * ${p})`;
    img.style.transform = `rotate(${[-5, 3, -2, 6, -4, 2, 5, -6][i % 8]}deg) translateY(${[8, -12, 2, -6, 12, -2][i % 6]}px)`;
    img.style.zIndex = rang * 2 + (i % 2 ? 1 : 2);
  });
  avant.forEach(i => i.remove());
  b.classList.toggle('tas', jeux.length > 12);
  bord.textContent = texte;
}
function majBac() {
  bac(M.choisir(etat, 9), nb(M.classer(etat).total, 'jeu encore dans le bac', 'jeux encore dans le bac'));
}

// La fiche qui s'ouvre quand on clique sur une jaquette du bac.
function infos(g) {
  const repondu = Object.keys(etat.rep).length || etat.aimes.length || etat.config, e = M.expliquer(g, etat);
  const studio = h('span'), pour = repondu ? e.pour : [];
  detail(g.id).then(d => { if (d.studio) studio.textContent = ` Par ${d.studio}.`; });
  const liste = (titre, l, classe) => l.length > 0 && [h('h3', {}, titre), h('ul', { class: classe }, l.map(t => h('li', {}, t)))];
  const boite = h('dialog', { class: 'infos', 'aria-label': g.nom, onclose: () => boite.remove(), onclick: ev => { if (ev.target === boite) boite.close(); } },
    h('div', { class: 'haut' }, visuel(g, 'tete'), h('button', { class: 'fermer', onclick: () => boite.close() }, 'Fermer')), vuesDe(g, 3),
    h('div', { class: 'fiche' }, h('h2', {}, g.nom), h('p', { class: 'faits' }, faits(g), studio), texteDe(g, 400, 'resume'),
      liste('Pourquoi il est dans le bac', pour), liste('Ce qui peut te gêner', e.contre, 'contre'),
      h('div', { class: 'actions' }, h('a', { class: 'gros', href: steam(g), target: '_blank', rel: 'noopener' }, 'Voir sur Steam'), prix(g), essayer(g))));
  document.body.append(boite); boite.showModal();
}

function accueil() {
  retour = false;
  document.body.className = 'devant';
  entete('accueil');
  const commence = Object.keys(etat.rep).length || Object.keys(etat.duels).length;
  afficher(h('section', { class: 'accueil' },
    h('h1', {}, 'On te trouve un jeu Steam'),
    h('div', { class: 'cote-texte' },
      h('p', {}, `Réponds à une quarantaine de questions, même si tu ne sais pas ce que tu cherches. On fouille dans ${META.total.toLocaleString('fr-FR')} jeux et on t'explique le choix.`),
      h('div', { class: 'rang' },
        commence
          ? [h('button', { class: 'gros', onclick: () => etat.ici ? question(etat.ici) : resultat() }, etat.ici ? 'Reprendre mes questions' : 'Revoir mes jeux'), h('button', { class: 'lien', onclick: recommencer }, 'Repartir de zéro')]
          : h('button', { class: 'gros', onclick: () => question(QUESTIONS[0].id) }, 'Commencer')))));
  // Un tas de jeux connus, différent à chaque visite.
  const pris = new Set();
  while (pris.size < 26) pris.add(Math.floor(Math.random() * Math.min(500, M.charges)));
  bac([...pris].map(i => M.jeu(i)).filter(g => !(g.d & F.vr)), `${META.total.toLocaleString('fr-FR')} jeux dans le bac`);
}
// Les jeux rangés à la main restent : ils se retirent un par un dans « Mes jeux ».
function recommencer() { const { essayer, joues, rejets } = etat; etat = { ...neuf(), essayer, joues, rejets }; garder(); question(QUESTIONS[0].id); }

function avancer(id) {
  if (retour) return resultat();
  etat.chemin.push(id);
  const s = M.suivante(etat.rep, id);
  s ? question(s.id) : finir();
}
function finir() { etat.ici = null; resultat(); }
function reculer() {
  if (retour) return resultat();
  const p = etat.chemin.pop();
  p ? question(p) : accueil();
}
function pied(q, valider) {
  const passer = () => {
    if (q.type === 'duel') { if (etat.duels[q.id]) etat.duels[q.id].choix = undefined; }
    else if (q.type === 'recherche') etat.aimes = [];
    else if (q.type === 'config') etat.config = null;
    else delete etat.rep[q.id];
    avancer(q.id);
  };
  return h('div', { class: 'rang' }, valider,
    h('button', { class: 'lien', onclick: passer }, q.type === 'duel' ? 'Je sais pas' : q.type === 'recherche' ? "J'en ai pas en tête" : q.type === 'config' ? 'Je sais pas ce que j\'ai' : "Ça m'est égal"),
    h('button', { class: 'lien', onclick: reculer }, retour ? 'Annuler' : 'Revenir en arrière'),
    !retour && etat.chemin.length >= 5 && h('button', { class: 'lien', onclick: () => resultat() }, 'Voir mes jeux maintenant'));
}

function question(id) {
  const q = QUESTIONS.find(x => x.id === id);
  if (!q) return accueil();
  etat.ici = id; garder();
  document.body.className = '';
  entete(); majBac();
  if (q.type === 'duel') return duel(q);
  if (q.type === 'recherche') return recherche(q);
  if (q.type === 'config') return config(q);

  const choix = new Set(etat.rep[id] || []);
  const valider = q.multi && h('button', { class: 'gros', disabled: !choix.size, onclick: () => avancer(id) }, 'Valider');
  const poser = () => { if (choix.size) etat.rep[id] = [...choix]; else delete etat.rep[id]; garder(); };
  const illustre = q.images; // seulement là où une jaquette montre vraiment la réponse
  const ex = illustre ? M.exemples(q) : [];
  const boutons = q.options.map((o, i) => h('li', {}, h('button', {
    class: 'etiquette', 'aria-pressed': String(choix.has(o.id)),
    onclick: ev => {
      if (!q.multi) { choix.clear(); choix.add(o.id); poser(); return avancer(id); }
      choix.has(o.id) ? choix.delete(o.id) : choix.add(o.id);
      ev.currentTarget.setAttribute('aria-pressed', String(choix.has(o.id)));
      poser(); valider.disabled = !choix.size; majBac(); if (!retour) entete();
    }
  }, illustre && h('span', { class: 'photo' }, ex[i] && visuel(ex[i], 'tete')), h('span', { class: 'mot' }, o.t, o.aide && h('small', {}, o.aide)))));
  afficher(h('section', { class: 'question' },
    h('h1', {}, q.titre),
    (q.aide || q.multi) && h('p', { class: 'aide' }, q.aide || 'Plusieurs réponses possibles.'),
    h('ul', { class: 'etiquettes' + (illustre ? ' illustrees' : '') }, boutons), pied(q, valider)));
  quandCharge = majBac;
}

function duel(q) {
  const ancien = etat.duels[q.id];
  const d = ancien && jeuDe(ancien.a) && jeuDe(ancien.b) ? ancien : M.duel(etat);
  if (!d) { // moins de deux jeux en lice
    if (retour) return resultat();
    const s = M.suivante(etat.rep, q.id);
    return s ? question(s.id) : finir();
  }
  etat.duels[q.id] = d; garder();
  const carte = i => {
    const g = jeuDe(i);
    return h('button', { onclick: () => { d.choix = i; garder(); avancer(q.id); } },
      visuel(g, 'tete', 'tete'), vuesDe(g, 2), h('strong', {}, g.nom), texteDe(g, 150));
  };
  afficher(h('section', { class: 'question' },
    h('h1', {}, 'Lequel te tente le plus ?'),
    h('p', { class: 'aide' }, 'Fie-toi aux images, même si tu ne connais pas.'),
    h('div', { class: 'duel' }, carte(d.a), carte(d.b)),
    pied(q, h('button', { class: 'gros', onclick: () => { d.choix = 0; garder(); avancer(q.id); } }, 'Aucun des deux'))));
}
const court = (t, n) => t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n)).replace(/[,;:.\s]+$/, '') + '...';

function recherche(q) {
  const trouves = h('div', { class: 'trouves' }), pris = h('div', { class: 'pris' });
  const champ = h('input', { class: 'champ', type: 'search', placeholder: 'Nom du jeu', 'aria-label': 'Nom du jeu', autocomplete: 'off', oninput: chercher });
  const valider = h('button', { class: 'gros', onclick: () => avancer(q.id) }, 'Valider');
  function chercher() {
    const t = M.plat(champ.value);
    const l = t.length < 2 ? [] : M.chercher({ texte: champ.value }).slice(0, 12).map(i => M.jeu(i)).filter(g => !etat.aimes.includes(g.id)).slice(0, 5);
    trouves.replaceChildren(...l.map(g => h('button', { onclick: () => { if (etat.aimes.length < 5) etat.aimes.push(g.id); champ.value = ''; maj(); champ.focus(); } }, visuel(g, 'tete'), g.nom)));
    if (t.length >= 2 && !l.length) trouves.append(h('p', {}, M.charges < M.total ? 'Pas encore trouvé, les jeux finissent de charger.' : 'Pas dans le bac. Essaie un autre jeu, ou un jeu du même genre.'));
  }
  function maj() {
    garder(); majBac(); chercher();
    valider.disabled = !etat.aimes.length; champ.disabled = etat.aimes.length >= 5;
    pris.replaceChildren(...etat.aimes.filter(jeuDe).map(i => { const g = jeuDe(i); return h('button', { 'aria-label': `Retirer ${g.nom}`, onclick: () => { etat.aimes = etat.aimes.filter(x => x !== i); maj(); } }, visuel(g, 'tete'), g.nom, h('span', { 'aria-hidden': 'true' }, '×')); }));
  }
  afficher(h('section', { class: 'question' }, h('h1', {}, q.titre), h('p', { class: 'aide' }, q.aide), pris, champ, trouves, pied(q, valider)));
  maj(); champ.focus();
  quandCharge = maj;
}

// La carte graphique est la seule pièce que le navigateur laisse lire.
function carteDuNavigateur() {
  try {
    const gl = document.createElement('canvas').getContext('webgl'), x = gl.getExtension('WEBGL_debug_renderer_info');
    return lireCartes(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER))[0]?.nom || '';
  } catch { return ''; }
}
// Un champ qui propose des modèles dès qu'on tape. « intel » suffit pour voir les Intel.
let numero = 0;
function champPropose({ id, valeur, exemple, liste, change }) {
  const idListe = 'l' + ++numero;
  let trouves = [], vise = -1;
  const boite = h('ul', { class: 'propositions', id: idListe, role: 'listbox', hidden: true });
  const champ = h('input', { class: 'champ', type: 'text', id, placeholder: exemple, autocomplete: 'off', spellcheck: 'false', role: 'combobox', 'aria-expanded': 'false', 'aria-controls': idListe, 'aria-autocomplete': 'list',
    oninput: () => { change(champ.value.trim()); ouvrir(); }, onfocus: ouvrir, onclick: ouvrir, onblur: fermer,
    onkeydown: ev => {
      if (ev.key === 'Escape') return fermer();
      if (ev.key === 'Enter' && vise >= 0 && !boite.hidden) { ev.preventDefault(); return prendre(trouves[vise]); }
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      ev.preventDefault();
      if (boite.hidden) return ouvrir();
      if (trouves.length) viser((vise + (ev.key === 'ArrowDown' ? 1 : -1) + trouves.length) % trouves.length);
    } });
  champ.value = valeur;
  function viser(i) {
    vise = i;
    [...boite.children].forEach((e, k) => { e.setAttribute('aria-selected', String(k === i)); if (k === i) e.scrollIntoView({ block: 'nearest' }); });
    if (i >= 0) champ.setAttribute('aria-activedescendant', `${idListe}-${i}`); else champ.removeAttribute('aria-activedescendant');
  }
  function ouvrir() {
    trouves = proposer(liste, champ.value).slice(0, 60);
    if (trouves.length === 1 && trouves[0] === champ.value) trouves = [];
    boite.replaceChildren(...trouves.map((n, i) => h('li', { role: 'option', id: `${idListe}-${i}`, onmousedown: ev => ev.preventDefault(), onclick: () => prendre(n) }, n)));
    boite.hidden = !trouves.length; champ.setAttribute('aria-expanded', String(!boite.hidden)); viser(-1);
  }
  function fermer() { boite.hidden = true; champ.setAttribute('aria-expanded', 'false'); viser(-1); }
  function prendre(n) { champ.value = n; change(n); fermer(); }
  return h('div', { class: 'propose' }, champ, boite);
}

function config(q) {
  const trouvee = etat.config ? '' : carteDuNavigateur();
  const c = { ou: 'pc', abo: null, gpu: '', cpu: '', ram: 0, type: null, ...etat.config };
  if (trouvee) c.gpu = nomCarte(trouvee);
  const valider = h('button', { class: 'gros', onclick: () => { etat.config = { ...c }; garder(); avancer(q.id); } }, 'Valider');
  function ligne(cle, nom, exemple, liste, lire) {
    const lu = h('p', { class: 'lu', role: 'status' });
    const maj = () => {
      const r = c[cle] ? lire(c[cle])[0] : null;
      lu.textContent = !c[cle] ? 'Tape une marque ou un modèle, puis clique sur le tien.' : r ? (cle === 'gpu' && trouvee && c.gpu === nomCarte(trouvee) ? "Trouvée par ton navigateur. Corrige si c'est faux." : `Reconnu : ${r.nom}`) : 'Choisis le tien dans la liste.';
      apercu();
    };
    const champ = champPropose({ id: 'c-' + cle, valeur: c[cle], exemple, liste, change: v => { c[cle] = v; maj(); } });
    return { el: h('div', { class: 'piece' }, h('label', { for: 'c-' + cle }, nom), champ, lu), maj };
  }
  function apercu() {
    const pc = lirePC(c);
    pieces.hidden = aide.hidden = !surPC(c); nuage.hidden = c.ou === 'pc';
    valider.disabled = (surPC(c) && !(pc.ram || pc.gpuNote || pc.cpuNote)) || (c.ou !== 'pc' && !abonnement(c));
    const essai = { ...etat, config: c };
    bac(M.choisir(essai, 9), nb(M.classer(essai).total, 'jeu encore dans le bac', 'jeux encore dans le bac'));
  }
  // Une rangée de boutons où un seul reste enfoncé. Recliquer dessus l'enlève.
  function rangee(classe, choix, cle, vide) {
    const r = h('div', { class: classe }, choix.map(([v, t]) => h('button', { class: 'etiquette', 'aria-pressed': String(c[cle] === v), onclick: () => {
      c[cle] = c[cle] === v ? vide : v;
      [...r.children].forEach((b, i) => b.setAttribute('aria-pressed', String(c[cle] === choix[i][0]))); apercu();
    } }, t)));
    return r;
  }
  const gpu = ligne('gpu', 'Carte graphique', 'NVIDIA, AMD, Intel...', LISTE_CARTES, lireCartes), cpu = ligne('cpu', 'Processeur', 'Intel, Ryzen, i5...', LISTE_PROCESSEURS, lireProcesseurs);
  const nuage = h('div', { class: 'piece nuage' }, h('p', {}, 'Ton abonnement GeForce Now'), rangee('ram trois', ABONNEMENTS.map(a => [a.id, a.t]), 'abo', null),
    h('p', { class: 'lu' }, 'GeForce Now fait tourner le jeu à la place de ton PC. Il faut quand même avoir le jeu sur Steam.'));
  const pieces = h('div', { class: 'pieces' }, h('p', { class: 'piece large' }, 'Remplis ce que tu connais, le reste peut rester vide.'), gpu.el, cpu.el, h('div', { class: 'piece large' }, h('p', {}, 'Mémoire (RAM)'), rangee('ram', [[4, '4 Go'], [8, '8 Go'], [16, '16 Go'], [32, '32 Go ou plus']], 'ram', 0)),
      h('div', { class: 'piece large' }, h('p', {}, "Tu sais pas ? Prends celui qui ressemble au tien, on estime ce que tu n'as pas rempli."), rangee('machines', MACHINES.map(m => [m.id, m.t]), 'type', null)));
  const aide = h('details', {}, h('summary', {}, 'Où trouver le modèle exact ?'),
      h('p', {}, 'Windows : appuie sur Ctrl + Maj + Échap, puis ouvre Performances. Les trois y sont.'),
      h('p', {}, 'Linux : ouvre les paramètres du système, puis « À propos ».'),
      h('p', {}, 'Steam : menu Aide, puis Informations système.'));
  afficher(h('section', { class: 'question' }, h('h1', {}, q.titre), h('p', { class: 'aide' }, q.aide),
    h('div', { class: 'piece ou' }, h('p', {}, 'Tu joues avec'), rangee('ram trois', [['pc', 'Mon PC'], ['gfn', 'GeForce Now'], ['deux', 'Les deux']], 'ou', 'pc')),
    nuage, pieces, aide, pied(q, valider)));
  gpu.maj(); cpu.maj();
  quandCharge = apercu;
}

function faits(g) {
  return [g.avis ? `${Math.round(g.ratio * 100)} % d'avis positifs sur ${g.avis.toLocaleString('fr-FR')}` : 'Aucun avis pour le moment', g.an ? `sorti en ${g.an}` : null].filter(Boolean).join(', ') + '.';
}
// Un jeu n'est que dans une liste à la fois. Sans liste, il est retiré de partout.
function ranger(g, liste) {
  for (const l of ['essayer', 'joues', 'rejets']) etat[l] = etat[l].filter(i => i !== g.id);
  if (liste) etat[liste].push(g.id);
  garder();
}
function ecarter(g, liste) {
  const avant = etat.essayer.includes(g.id) ? 'essayer' : null;
  const refaire = () => { const y = scrollY; resultat(); scrollTo(0, y); };
  ranger(g, liste); refaire();
  document.body.append(h('div', { class: 'avis', role: 'status' }, h('span', {}, `${g.nom} ne te sera plus proposé.`),
    h('button', { class: 'lien', onclick: () => { ranger(g, avant); refaire(); } }, 'Annuler')));
}
// Le bouton « À essayer », le même partout. Il change de texte quand le jeu est dans la liste.
function essayer(g, classe = 'lien') {
  const b = h('button', { class: classe, onclick: () => { ranger(g, etat.essayer.includes(g.id) ? null : 'essayer'); dire(); } });
  const dire = () => { const oui = etat.essayer.includes(g.id); b.textContent = oui ? 'Retirer de ma liste' : 'À essayer'; b.classList.toggle('pris-en-liste', oui); b.setAttribute('aria-label', `${b.textContent} : ${g.nom}`); };
  dire();
  return b;
}
const sorties = g => [
  essayer(g),
  h('button', { class: 'lien', onclick: () => ecarter(g, 'joues') }, 'Déjà joué'),
  h('button', { class: 'lien', onclick: () => ecarter(g, 'rejets') }, 'Pas pour moi')];

function resultat() {
  // En pleine série de questions, on garde la place pour y revenir.
  if (retour) etat.ici = place;
  const enCours = etat.ici;
  retour = false; garder();
  document.body.className = 'resultat';
  entete('resultat');
  const jeux = M.choisir(etat), [un, ...autres] = jeux;
  const blocs = [h('h1', {}, un ? 'On te sort celui-là' : 'Le bac est vide')];
  if (un) {
    const e = M.expliquer(un, etat);
    blocs.push(h('article', { class: 'gagnant' },
      h('div', { class: 'photo' }, visuel(un, 'tete'), vuesDe(un, 3), prix(un), texteDe(un, 400, 'resume')),
      h('div', { class: 'fiche' }, h('h2', {}, un.nom), h('p', { class: 'faits' }, faits(un)),
        e.pour.length > 0 && [h('h3', {}, 'Pourquoi lui'), h('ul', {}, e.pour.map(t => h('li', {}, t)))],
        h('h3', {}, 'Ce qui peut te gêner'),
        e.contre.length ? h('ul', { class: 'contre' }, e.contre.map(t => h('li', {}, t))) : h('p', {}, "Rien dans tes réponses. Regarde quand même une vidéo avant d'acheter."),
        h('div', { class: 'actions' }, h('a', { class: 'gros', href: steam(un), target: '_blank', rel: 'noopener' }, 'Voir sur Steam'), sorties(un)))));
  }
  if (autres.length) blocs.push(h('section', { class: 'autres' }, h('h2', {}, 'Et si celui-là ne te dit rien'), autres.map(g => {
    const e = M.expliquer(g, etat);
    return h('article', {},
      h('a', { href: steam(g), target: '_blank', rel: 'noopener', 'aria-label': `${g.nom} sur Steam` }, visuel(g, 'tete')),
      h('div', { class: 'dit' }, h('h3', {}, g.nom), e.pour.length ? h('p', {}, e.pour.slice(0, 2).join(' ')) : texteDe(g, 130), e.contre[0] && h('p', { class: 'mais' }, e.contre[0])),
      h('div', { class: 'cote' }, prix(g), sorties(g)));
  })));
  if (jeux.length < 6) {
    const b = M.blocages(etat);
    blocs.push(h('div', { class: 'vide' }, h('p', {}, `Tes réponses ne laissent que ${nb(jeux.length, 'jeu', 'jeux')}. ${b.length ? 'Tu peux en changer une :' : 'Repars de zéro pour remplir le bac.'}`),
      b.map(x => h('button', { class: 'lien', onclick: () => changer(x.q.id) }, `${x.q.nom} (${nb(x.plus, 'jeu', 'jeux')} de plus sans cette réponse)`))));
  }
  const r = M.actives(etat.rep);
  const lignes = QUESTIONS.filter(q => r[q.id] || (q.type === 'recherche' && etat.aimes.length) || (q.type === 'config' && etat.config)).map(q => h('li', {}, h('button', { onclick: () => changer(q.id) },
    h('span', {}, q.nom), h('span', {}, q.type === 'recherche' ? etat.aimes.map(i => jeuDe(i)?.nom).filter(Boolean).join(', ') : q.type === 'config' ? decrirePC() : M.choisies(q, r).map(o => o.t).join(', ')))));
  if (lignes.length) blocs.push(h('section', { class: 'ticket' }, h('h2', {}, 'Tes réponses'), h('p', {}, 'Clique sur une ligne pour la changer.'), h('ul', {}, lignes)));
  blocs.push(h('div', { class: 'rang fin' },
    enCours && h('button', { class: 'gros', onclick: () => question(etat.ici) }, 'Continuer les questions'),
    h('button', { class: 'lien', onclick: recommencer }, 'Repartir de zéro'),
    h('a', { class: 'lien', href: GITHUB, target: '_blank', rel: 'noopener' }, "Le site t'a servi ? Mets une étoile sur GitHub"),
    h('p', {}, `Prix relevés le ${new Date(META.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}.`)));
  afficher(h('section', { class: 'resultats' }, blocs));
  // Les réponses datent d'une visite précédente et tous les jeux ne sont pas encore là : on refait le tri à la fin.
  if (M.charges < M.total) quandCharge = () => { if (M.charges === M.total) { const y = scrollY; resultat(); scrollTo(0, y); } };
}
function decrirePC() { const p = lirePC(etat.config), abo = abonnement(etat.config); return [abo && `GeForce Now ${abo.t}`, p.type, p.gpuNom, p.cpuNom, p.ram && `${p.ram} Go`].filter(Boolean).join(', '); }
function changer(id) { place = etat.ici; retour = true; question(id); }

// Les jeux rangés à la main : ceux à essayer, puis ceux qu'on a écartés et qu'on peut remettre.
function mesJeux() {
  document.body.className = 'liste'; retour = false;
  entete('mes');
  const rayon = (titre, liste, bouton, vide) => {
    const jeux = etat[liste].map(jeuDe).filter(Boolean).reverse(), perdus = M.charges < M.total ? 0 : etat[liste].length - jeux.length;
    const sortir = g => { ranger(g, null); const y = scrollY; mesJeux(); scrollTo(0, y); };
    return h('section', { class: 'rangement' }, h('h2', {}, titre),
      jeux.length ? h('ul', { class: 'grille' }, jeux.map(g => h('li', {}, h('a', { href: steam(g), target: '_blank', rel: 'noopener' }, visuel(g, 'tete'), h('strong', {}, g.nom), h('span', { class: 'bas' }, h('span', {}, g.an || ''), prix(g))),
        h('button', { class: 'coin', 'aria-label': `${bouton} : ${g.nom}`, onclick: () => sortir(g) }, bouton)))) : h('p', {}, M.charges < M.total && etat[liste].length ? 'Les jeux arrivent...' : vide),
      perdus > 0 && h('p', {}, `${nb(perdus, "jeu n'est", 'jeux ne sont')} plus en vente sur Steam.`));
  };
  afficher(h('section', { class: 'tous' }, h('h1', {}, 'Mes jeux'),
    rayon('À essayer', 'essayer', 'Retirer', 'Rien pour le moment. Clique sur « À essayer » sous un jeu qui te tente.'),
    etat.rejets.length > 0 && rayon('Pas pour moi', 'rejets', 'Remettre dans le bac', ''),
    etat.joues.length > 0 && rayon('Déjà joué', 'joues', 'Remettre dans le bac', ''),
    h('p', { class: 'note' }, 'Ta liste reste dans ce navigateur. Elle ne te suit pas sur un autre appareil.')));
  if (M.charges < M.total) quandCharge = () => { const y = scrollY; mesJeux(); scrollTo(0, y); };
}

// Tous les jeux du site.
const RAYONS = [['Action', 'Action'], ['Aventure', 'Adventure'], ['Tir', 'Shooter'], ['Jeu de rôle', 'RPG'], ['Stratégie', 'Strategy'], ['Gestion', 'Management'], ['Simulation', 'Simulation'], ['Survie', 'Survival'], ['Horreur', 'Horror'], ['Réflexion', 'Puzzle'], ['Plateforme', 'Platformer'], ['Combat', 'Fighting'], ['Course', 'Racing'], ['Sport', 'Sports'], ['Cartes', 'Card Game'], ['Roguelike', 'Roguelike'], ['Histoire', 'Story Rich'], ['Monde ouvert', 'Open World'], ['Indé', 'Indie'], ['Pixel art', 'Pixel Graphics'], ['Manga', 'Anime'], ['Détente', 'Relaxing']];
let filtre = { texte: '', tri: 'connus', rayon: '', prixMax: -1, drapeaux: 0 };
function tous(texte) {
  if (texte !== undefined) filtre = { ...filtre, texte };
  document.body.className = 'liste'; retour = false;
  entete('tous');
  let trouves = [], montres = 0, attente = 0;
  const compte = h('p', { class: 'compte', role: 'status' }), grille = h('ul', { class: 'grille' });
  const plus = h('button', { class: 'gros', onclick: suite }, 'Afficher la suite');
  const vide = h('div', { class: 'vide', hidden: true }, h('p', {}, 'Aucun jeu ne correspond. Vérifie le nom ou enlève un filtre.'), DEMANDES && h('button', { class: 'gros', onclick: () => demander(filtre.texte) }, 'Demander ce jeu'));
  function suite() {
    const l = trouves.slice(montres, montres + 48).map(i => M.jeu(i)); montres += l.length;
    grille.append(...l.map(g => h('li', {}, h('a', { href: steam(g), target: '_blank', rel: 'noopener' }, visuel(g, 'tete'), h('strong', {}, g.nom),
      h('span', { class: 'bas' }, h('span', {}, [g.an, g.avis ? `${Math.round(g.ratio * 100)} % d'avis positifs` : 'aucun avis'].filter(Boolean).join(', ')), prix(g))), essayer(g, 'coin'))));
    plus.hidden = montres >= trouves.length;
  }
  function maj() {
    trouves = M.chercher({ ...filtre, rayon: filtre.rayon ? [filtre.rayon] : null });
    montres = 0; grille.replaceChildren();
    compte.textContent = nb(trouves.length, 'jeu', 'jeux') + (M.charges < M.total ? ', la suite arrive' : '');
    vide.hidden = trouves.length > 0 || M.charges < M.total;
    suite();
  }
  const menu = (nom, cle, choix, lire = x => x) => { const s = h('select', { onchange: ev => { filtre[cle] = lire(ev.target.value); maj(); } }, choix.map(([t, v]) => h('option', { value: v }, t))); s.value = filtre[cle]; return h('label', {}, nom, s); };
  const coche = (t, d) => { const c = h('input', { type: 'checkbox', onchange: ev => { filtre.drapeaux = ev.target.checked ? filtre.drapeaux | d : filtre.drapeaux & ~d; maj(); } }); c.checked = !!(filtre.drapeaux & d); return h('label', { class: 'coche' }, c, t); };
  const champ = h('input', { class: 'champ', type: 'search', placeholder: 'Nom du jeu ou lien Steam', 'aria-label': 'Nom du jeu ou lien Steam', autocomplete: 'off', oninput: () => { filtre.texte = champ.value; clearTimeout(attente); attente = setTimeout(maj, 150); } });
  champ.value = filtre.texte;
  afficher(h('section', { class: 'tous' }, h('h1', {}, 'Tous les jeux'),
    h('div', { class: 'filtres' }, champ,
      menu('Genre', 'rayon', [['Tous', ''], ...RAYONS]),
      menu('Prix', 'prixMax', [['Tous', -1], ['Gratuit', 0], ['5 € maximum', 500], ['10 € maximum', 1000], ['20 € maximum', 2000], ['40 € maximum', 4000]], Number),
      menu('Trier par', 'tri', [['Les plus connus', 'connus'], ['Les mieux notés', 'notes'], ['Les plus récents', 'recents'], ['Les moins chers', 'prix'], ['Les plus grosses promos', 'promo'], ['Nom', 'nom']]),
      coche('En français', F.fr), coche('Manette', F.manette), coche('Coop', F.coop)),
    compte, grille, vide, plus,
    h('p', { class: 'note' }, 'Les jeux pour adultes et ceux qui ne sont plus en vente ne sont pas dans la liste.')));
  maj();
  quandCharge = () => { if (M.charges === M.total || montres === 0) { const y = scrollY; if (montres <= 48) { maj(); scrollTo(0, y); } else compte.textContent = ''; } };
}

// Une demande part à la fonction de discord/, qui l'envoie en message privé.
function demander(nom = '') {
  document.body.className = 'liste'; retour = false;
  entete('demande');
  const champ = (id, t, n, props = {}) => h('p', { class: 'champ-nomme' }, h('label', { for: id }, t), h(props.long ? 'textarea' : 'input', { id, name: id, class: 'champ', maxlength: n, autocomplete: 'off', required: props.requis, rows: props.long ? 4 : null }));
  const deja = h('div', { class: 'deja', role: 'status' }), suite = h('p', { class: 'lu', role: 'status' });
  const envoyer = h('button', { class: 'gros', type: 'submit' }, 'Envoyer la demande');
  const lieu = h('fieldset', { class: 'lieu' }, h('legend', {}, 'Il manque où ?'), h('div', { class: 'ram trois' }, [['steam', 'Steam'], ['gfn', 'GeForce Now'], ['deux', 'Les deux']].map(([v, t]) =>
    h('label', { class: 'etiquette' }, h('input', { type: 'radio', name: 'ou', value: v, checked: v === 'steam', onchange: () => verifier() }), t))));
  const f = h('form', { class: 'demande', onsubmit: async ev => {
    ev.preventDefault();
    envoyer.disabled = true; suite.textContent = 'Envoi en cours...';
    const d = Object.fromEntries(new FormData(f));
    try {
      const r = await fetch(DEMANDES, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) });
      if (r.ok) return afficher(h('section', { class: 'question' }, h('h1', {}, 'Demande envoyée'), h('p', { class: 'aide' }, `« ${d.jeu} » sera regardé, puis ajouté si ça vaut le coup.`), h('div', { class: 'rang' }, h('button', { class: 'gros', onclick: () => demander() }, 'Demander un autre jeu'), h('button', { class: 'lien', onclick: () => tous('') }, 'Voir tous les jeux'))));
      suite.textContent = r.status === 429 ? 'Trop de demandes pour le moment. Réessaie dans une heure.' : "La demande n'est pas partie. Réessaie dans quelques minutes.";
    } catch { suite.textContent = "La demande n'est pas partie. Vérifie ta connexion et réessaie."; }
    envoyer.disabled = false;
  } }, lieu, champ('jeu', 'Nom du jeu ou lien Steam', 150, { requis: true }), deja, champ('raison', 'Pourquoi lui ? (facultatif)', 500, { long: true }), champ('pseudo', 'Ton pseudo (facultatif)', 40),
    h('p', { class: 'piege', 'aria-hidden': 'true' }, h('input', { name: 'site', tabindex: '-1', autocomplete: 'off' })), h('div', { class: 'rang' }, envoyer), suite);
  afficher(h('section', { class: 'question' }, h('h1', {}, 'Demander un jeu'), h('p', { class: 'aide' }, 'Il manque un jeu ? Dis-nous lequel.'), f));
  const entree = f.querySelector('#jeu');
  const verifier = () => {
    const ou = new FormData(f).get('ou');
    const l = M.plat(entree.value).length < 3 ? [] : M.chercher({ texte: entree.value }).slice(0, 3).map(i => M.jeu(i));
    deja.replaceChildren(...(l.length ? [h('p', {}, 'Déjà sur le site :'), ...l.map(g => h('a', { href: steam(g), target: '_blank', rel: 'noopener' }, visuel(g, 'tete'), h('span', {}, g.nom, ou !== 'steam' && h('small', {}, g.gfn ? 'Déjà sur GeForce Now' : 'Pas sur GeForce Now'))))] : []));
  };
  entree.value = nom; entree.addEventListener('input', verifier); verifier(); entree.focus();
}

async function demarrer() {
  if (location.protocol === 'file:') return $('page').replaceChildren(h('section', { class: 'question' }, h('h1', {}, 'Ouvre le site en ligne'), h('p', { class: 'aide' }, "Ton navigateur ne laisse pas ce fichier lire la liste des jeux."), h('p', { class: 'rang' }, h('a', { class: 'gros', href: EN_LIGNE }, 'Aller sur le site'))));
  try {
    META = await json('donnees/meta.json');
    M = creerMoteur(META);
    M.ajouter(await json('donnees/jeux-0.json'));
  } catch (e) {
    console.error(e);
    return $('page').replaceChildren(h('section', { class: 'question' }, h('h1', {}, 'Les jeux ne chargent pas'), h('p', { class: 'aide' }, 'Vérifie ta connexion.'), h('div', { class: 'rang' }, h('button', { class: 'gros', onclick: () => location.reload() }, 'Réessayer'))));
  }
  accueil();
  // Les plus connus sont là, les autres arrivent pendant les premières questions.
  for (let i = 1; i < META.morceaux.length; i++) {
    for (let essai = 0; ; essai++) {
      try { M.ajouter(await json(`donnees/jeux-${i}.json`)); break; }
      catch (e) { if (essai === 3) return console.error(e); await new Promise(r => setTimeout(r, 3000)); }
    }
    quandCharge?.();
  }
}

demarrer();
