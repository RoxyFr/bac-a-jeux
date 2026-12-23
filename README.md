# Bac à jeux

Un site qui pose plein de questions et sort un jeu Steam qui te va : https://roxyfr.github.io/bac-a-jeux/

Le tri se fait dans la page, avec les tags, les avis et les prix de Steam. Si tu donnes ta config, les jeux trop lourds sont enlevés. Quand la config minimale d'un jeu n'a pas encore été lue, le site l'estime d'après les jeux qui lui ressemblent.

## Mettre à jour

Il faut Node 20 ou plus.

```bash
node outils/catalogue.mjs --minutes 60
```

Récupère les jeux et les prix (environ cinq minutes), puis lit des configs minimales pendant une heure. Steam limite la lecture à environ 2 000 configs par heure. Ce qui est lu reste dans `outils/cache`, relancer la commande continue là où elle s'est arrêtée.

```bash
bash outils/publier.sh
```

Assemble le site et le met en ligne sur la branche `gh-pages`.

## Ajouter un jeu qui manque

Mets son numéro Steam (celui de l'adresse de sa page) dans `outils/ajouts.json`, puis relance les deux commandes.

## Les fichiers

- `source/questions.js` : les questions et les points que donne chaque réponse
- `source/moteur.js` : le classement
- `source/materiel.js` : la puissance des cartes et des processeurs
- `source/app.js` et `source/style.css` : l'affichage
- `discord/demande.ts` : la fonction qui envoie les demandes de jeux en message privé

Les noms, images et textes des jeux appartiennent à leurs éditeurs. Ce site n'est pas lié à Valve.
