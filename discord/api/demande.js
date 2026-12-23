// Reçoit les demandes du site et les envoie en message privé par un bot Discord.
// Hébergé sur Vercel, projet bac-a-jeux-demandes. Le jeton du bot reste dans les réglages du projet, jamais ici.
// Réglages à remplir : DISCORD_BOT_TOKEN, DISCORD_USER_ID
const SITE = 'https://roxyfr.github.io';
const API = 'https://discord.com/api/v10';
const HEURE = 3600_000;
let recentes = [];

const discord = (chemin, corps) => fetch(API + chemin, {
  method: 'POST',
  headers: { authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`, 'content-type': 'application/json' },
  body: JSON.stringify(corps)
});
const propre = (v, n) => typeof v === 'string' ? v.replace(/[\u0000-\u001f]+/g, ' ').trim().slice(0, n) : '';
const rendre = status => new Response(null, { status, headers: { 'access-control-allow-origin': SITE, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'POST' } });

export function OPTIONS() { return rendre(204); }

export async function POST(req) {
  if (req.headers.get('origin') !== SITE) return rendre(403);
  const texte = await req.text();
  if (texte.length > 3000) return rendre(413);
  let d;
  try { d = JSON.parse(texte); } catch { return rendre(400); }
  if (d?.site) return rendre(204); // champ invisible : seul un robot le remplit
  const jeu = propre(d?.jeu, 150);
  if (jeu.length < 2) return rendre(400);
  if (!process.env.DISCORD_BOT_TOKEN || !process.env.DISCORD_USER_ID) return rendre(503);

  // Cinq demandes par heure et par personne, quarante en tout. Le compte repart à zéro quand la fonction s'endort.
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim(), maintenant = Date.now();
  recentes = recentes.filter(r => maintenant - r.quand < HEURE);
  if (recentes.length >= 40 || recentes.filter(r => r.ip === ip).length >= 5) return rendre(429);
  recentes.push({ ip, quand: maintenant });

  const lignes = [`Demande de jeu : ${jeu}`, `Pour : ${d.ou === 'gfn' ? 'GeForce Now' : d.ou === 'deux' ? 'Steam et GeForce Now' : 'Steam'}`], raison = propre(d.raison, 500), pseudo = propre(d.pseudo, 40);
  if (raison) lignes.push(`Pourquoi : ${raison}`);
  lignes.push(`De : ${pseudo || 'sans pseudo'}`);
  const salon = await discord('/users/@me/channels', { recipient_id: process.env.DISCORD_USER_ID.trim() });
  if (!salon.ok) { console.error('salon', salon.status); return rendre(502); }
  const { id } = await salon.json();
  const envoi = await discord(`/channels/${id}/messages`, { content: lignes.join('\n'), allowed_mentions: { parse: [] }, flags: 4 });
  if (!envoi.ok) { console.error('message', envoi.status); return rendre(502); }
  return rendre(204);
}
