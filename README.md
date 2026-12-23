<div align="center">

<a href="https://roxyfr.github.io/bac-a-jeux/"><img src="images/accueil.jpg" alt="L'accueil de Bac à jeux, avec un tas de jaquettes" width="850"></a>

# Bac à jeux

**Tu ne sais pas à quoi jouer ? Réponds aux questions, le site te sort un jeu Steam.**

### [Ouvrir le site](https://roxyfr.github.io/bac-a-jeux/)

[![Étoiles](https://img.shields.io/github/stars/RoxyFr/bac-a-jeux?style=for-the-badge&label=%C3%A9toiles&color=ffd91a&labelColor=101c46)](https://github.com/RoxyFr/bac-a-jeux/stargazers)
![Jeux](https://img.shields.io/badge/jeux-plus%20de%20130%20000-d81e2c?style=for-the-badge&labelColor=101c46)
![Gratuit](https://img.shields.io/badge/gratuit-sans%20compte-1f56c4?style=for-the-badge&labelColor=101c46)

</div>

## Comment ça marche

Tu cliques sur tes réponses, le bac se vide au fur et à mesure. Une quarantaine de questions en tout, et tu peux t'arrêter avant.

| Tu réponds | Il te sort un jeu |
| :---: | :---: |
| <img src="images/question.jpg" alt="Une question avec des réponses en images"> | <img src="images/resultat.jpg" alt="Un jeu proposé, avec les raisons du choix"> |

À la fin, tu as un jeu et cinq autres au cas où. Pour chacun, le site dit pourquoi il l'a choisi et ce qui risque de te gêner.

## Ce qu'il y a dedans

- **Presque tout Steam.** Gros jeux, indés, sorties récentes. Il manque les jeux pour adultes et ceux qui ne sont plus en vente.
- **Un filtre pour ton PC.** Tape « intel » ou « rtx », choisis ta pièce dans la liste, et les jeux trop lourds sortent du bac. Tu ne connais pas ton modèle ? Dis juste à quoi ressemble ton PC.
- **GeForce Now.** Dis si tu joues avec, seul ou en plus de ton PC, et quel abonnement tu as. La liste des jeux est relue chaque nuit chez NVIDIA.
- **Des duels.** Deux jeux, tu prends celui qui te tente. Ça aide quand on ne sait pas dire ce qu'on aime.
- **La liste complète.** Recherche, genres, prix, promos, jeux en français.
- **Tes jeux de côté.** Mets un jeu dans « À essayer », et récupère un « Pas pour moi » si tu changes d'avis.

<img src="images/liste.jpg" alt="La page Tous les jeux">

## Bon à savoir

Les réponses donnent des points aux jeux selon leurs tags Steam, leurs avis et leur prix. Tout se calcule dans ton navigateur : pas de compte, et tes réponses restent chez toi.

Les configs minimales se lisent une par une sur Steam, donc ça prend du temps. Tant que celle d'un jeu n'est pas lue, le site l'estime d'après des jeux qui lui ressemblent, et il te le dit.

<details>
<summary><b>Faire tourner le site chez toi</b></summary>

Il faut Node 20 ou plus, et Python pour le petit serveur.

```bash
git clone https://github.com/RoxyFr/bac-a-jeux.git
```

```bash
cd bac-a-jeux
```

Récupérer les jeux et les prix (environ cinq minutes) :

```bash
node outils/catalogue.mjs
```

Assembler la page, puis l'ouvrir sur http://localhost:8000 :

```bash
node outils/assembler.mjs
```

```bash
python3 -m http.server 8000 --directory site
```

Lire aussi des configs minimales pendant une heure. Relance la commande quand tu veux, elle reprend où elle s'était arrêtée :

```bash
node outils/catalogue.mjs --reprendre --minutes 60
```

Pour ajouter un jeu écarté par le tri, mets son numéro Steam dans `outils/ajouts.json`. Chaque nuit, GitHub relit les jeux et les prix, puis remet le site en ligne tout seul. Un changement dans `source/` part en ligne dès qu'il arrive sur `main`.

</details>

<details>
<summary><b>Où est quoi</b></summary>

| Fichier | Rôle |
| --- | --- |
| `source/questions.js` | Les questions et les points de chaque réponse |
| `source/moteur.js` | Le classement des jeux |
| `source/materiel.js` | La puissance des cartes graphiques et des processeurs |
| `source/app.js`, `source/style.css` | L'affichage |
| `outils/catalogue.mjs` | La collecte des jeux sur Steam |
| `.github/workflows/nuit.yml` | La mise à jour de chaque nuit |
| `discord/` | L'envoi des demandes de jeux |

</details>

## Il t'a trouvé un bon jeu ?

Mets une étoile en haut de la page, ça aide d'autres gens à tomber dessus.

<sub>Ce site n'a aucun lien avec Valve ni NVIDIA. Les noms, images et textes des jeux appartiennent à leurs éditeurs.</sub>
