// Chaque réponse peut porter :
//   aime    tags Steam qui rapportent des points
//   evite   tags Steam qui en retirent
//   sans    tags interdits : les jeux où ils comptent vraiment sortent du bac
//   garde   condition obligatoire, les autres jeux sortent du bac
//   note    points calculés autrement que par les tags, de -1 à 1
//   dit     phrase affichée dans « Pourquoi lui » quand le jeu correspond
//   non     phrase affichée dans « Ce qui peut te gêner »
const a = (rep, q, ...ids) => (rep[q] || []).some(x => ids.includes(x));
// Drapeaux de outils/catalogue.mjs, dans le même ordre.
const F = Object.fromEntries(['fr', 'mac', 'linux', 'manette', 'acces', 'solo', 'coop', 'pvp', 'canape', 'ligne', 'vr', 'mmo', 'voixfr', 'achats', 'succes'].map((n, i) => [n, 1 << i]));

const QUESTIONS = [
  { id: 'envie', titre: "Là, tout de suite, t'as envie de quoi ?", multi: true, poids: 3, nom: 'Envie', options: [
    { id: 'defouler', t: 'Me défouler', aime: ['Action', 'FPS', 'Hack and Slash', 'Shooter', 'Beat \'em up', 'Fast-Paced', 'Bullet Hell'], dit: 'Ça tape ou ça tire du début à la fin.' },
    { id: 'reflechir', t: 'Faire marcher ma tête', aime: ['Puzzle', 'Strategy', 'Logic', 'Turn-Based Strategy', 'Automation', 'Detective', 'Investigation'], dit: 'Il faut réfléchir pour avancer.' },
    { id: 'poser', t: 'Me poser tranquille', aime: ['Relaxing', 'Cozy', 'Casual', 'Farming Sim', 'Wholesome'], dit: 'Tu peux y jouer sans stress.' },
    { id: 'histoire', t: 'Suivre une histoire', aime: ['Story Rich', 'Narrative', 'Visual Novel', 'Interactive Fiction', 'Choices Matter'], dit: "L'histoire tient une grande place." },
    { id: 'construire', t: 'Construire des trucs', aime: ['Building', 'Base Building', 'City Builder', 'Crafting', 'Automation', 'Sandbox'], dit: 'Tu construis, et ça prend une bonne partie du jeu.' },
    { id: 'explorer', t: 'Me perdre dans un monde', aime: ['Exploration', 'Open World', 'Metroidvania', 'Adventure'], dit: "Il y a du terrain à explorer." },
    { id: 'peur', t: 'Avoir peur', aime: ['Horror', 'Psychological Horror', 'Survival Horror'], dit: 'Il est fait pour faire peur.' },
    { id: 'gagner', t: 'Battre des gens', aime: ['PvP', 'Competitive', 'eSports', 'Fighting'], dit: 'Tu affrontes de vrais joueurs.' },
    { id: 'rire', t: 'Rigoler', aime: ['Funny', 'Comedy', 'Party Game', 'Party', 'Memes'], dit: 'Il est là pour faire rire.' },
    { id: 'fort', t: 'Devenir de plus en plus fort', aime: ['RPG', 'Action RPG', 'Loot', 'Character Customization', 'Action Roguelike', 'Class-Based'], dit: 'Ton personnage devient plus fort au fil du jeu.' },
    { id: 'tout', t: 'Tout collectionner', aime: ['Collectathon', 'Creature Collector', 'Loot', 'Trading Card Game'], dit: 'Il y a plein de choses à collectionner.' } ] },

  { id: 'qui', titre: 'Tu joues avec qui ?', poids: 2, nom: 'Avec qui', options: [
    { id: 'seul', t: 'Tout seul', garde: g => g.d & F.solo, aime: ['Singleplayer'] },
    { id: 'coop', t: 'Avec des potes, dans la même équipe', garde: g => g.d & F.coop, aime: ['Co-op', 'Online Co-Op', 'Local Co-Op', 'Co-op Campaign'], dit: 'Il se joue en coop.' },
    { id: 'contre', t: "Contre d'autres joueurs", garde: g => g.d & F.pvp, aime: ['PvP', 'Competitive', 'Multiplayer'], dit: "Il y a du joueur contre joueur." },
    { id: 'mmo', t: 'Dans un monde rempli de joueurs', garde: g => g.d & F.mmo || g.d & F.ligne, aime: ['MMORPG', 'Massively Multiplayer'], dit: "Tu partages le monde avec plein d'autres joueurs." } ] },

  { id: 'ou', titre: 'Tes potes, ils sont où ?', si: r => a(r, 'qui', 'coop', 'contre'), poids: 1, nom: 'Potes', options: [
    { id: 'canape', t: 'Sur le même canapé', garde: g => g.d & F.canape, dit: 'Vous pouvez jouer sur le même écran.' },
    { id: 'ligne', t: 'Chacun chez soi', garde: g => g.d & F.ligne, dit: 'Il se joue en ligne.' } ] },

  { id: 'genre', images: true, titre: 'Dans quels rayons tu vas en premier ?', aide: 'Prends-en autant que tu veux.', multi: true, poids: 3.5, nom: 'Rayons', options: [
    { id: 'tir', t: 'Tir', aime: ['FPS', 'Shooter', 'Third-Person Shooter', 'Looter Shooter', 'Boomer Shooter', 'Hero Shooter', 'Top-Down Shooter'], dit: "C'est un jeu de tir." },
    { id: 'action', t: 'Action, baston', aime: ['Action-Adventure', 'Hack and Slash', 'Souls-like', 'Beat \'em up', 'Spectacle fighter', 'Fighting', 'Action RPG'], dit: 'Les combats se jouent en direct, à toi de bien réagir.' },
    { id: 'rpg', ex: 1086940, t: 'RPG', aime: ['RPG', 'JRPG', 'CRPG', 'Action RPG', 'Party-Based RPG'], dit: "C'est un RPG." },
    { id: 'survie', ex: 892970, t: 'Survie', aime: ['Survival', 'Open World Survival Craft'], dit: 'Il faut survivre et trouver de quoi tenir.' },
    { id: 'gestion', ex: 949230, t: 'Gestion, construction', aime: ['Management', 'City Builder', 'Automation', 'Resource Management', 'Colony Sim', 'Base Building'], dit: 'Tu gères tout un petit monde.' },
    { id: 'strategie', t: 'Stratégie', aime: ['Strategy', 'RTS', 'Turn-Based Strategy', '4X', 'Grand Strategy', 'Tower Defense', 'Turn-Based Tactics'], dit: "C'est de la stratégie." },
    { id: 'plateforme', t: 'Plateforme', aime: ['Platformer', '2D Platformer', '3D Platformer', 'Metroidvania', 'Precision Platformer', 'Puzzle Platformer'], dit: "C'est un jeu de plateforme." },
    { id: 'enigme', t: 'Énigmes', aime: ['Puzzle', 'Logic', 'Detective', 'Mystery', 'Point & Click', 'Escape Room', 'Hidden Object'], dit: 'Il y a des énigmes à résoudre.' },
    { id: 'rogue', t: 'Roguelite', aide: "Des parties courtes, on meurt, on recommence plus fort", aime: ['Roguelite', 'Roguelike', 'Action Roguelike', 'Roguelike Deckbuilder'], dit: "C'est un roguelite : chaque partie est différente." },
    { id: 'simu', t: 'Simulation', aide: 'Un métier, une vie, une machine', aime: ['Simulation', 'Life Sim', 'Job Simulator', 'Farming Sim', 'Immersive Sim', 'Medical Sim'], dit: "C'est une simulation." },
    { id: 'conduite', t: 'Conduite', aime: ['Racing', 'Driving', 'Automobile Sim', 'Flight', 'Trains', 'Offroad', 'Motorbike'], dit: 'Tu passes ton temps à conduire ou à piloter.' },
    { id: 'sport', t: 'Sport', aime: ['Sports', 'Football (Soccer)', 'Basketball', 'Golf', 'Skateboarding', 'Boxing', 'Wrestling', 'Hockey'], dit: "C'est un jeu de sport." },
    { id: 'souls', t: 'Souls-like', aide: 'Des combats durs et des boss qui marquent', aime: ['Souls-like'], dit: "C'est un souls-like." },
    { id: 'versus', t: 'Combat un contre un', aime: ['Fighting', '2D Fighter', '3D Fighter'], dit: "C'est un jeu de combat." },
    { id: 'creatures', t: 'Capturer des créatures', aime: ['Creature Collector'], dit: 'Tu captures et élèves des créatures.' },
    { id: 'rythme', t: 'Musique, rythme', aime: ['Rhythm', 'Music'], dit: 'Il se joue en rythme.' },
    { id: 'soiree', t: 'Jeux de soirée', aime: ['Party Game', 'Party', 'Trivia', 'Board Game'], dit: 'Il est fait pour jouer à plusieurs en soirée.' },
    { id: 'idle', t: 'Jeux qui avancent tout seuls', aime: ['Idler'], dit: 'Il avance même quand tu ne fais rien.' },
    { id: 'cartes', t: 'Cartes', aime: ['Card Game', 'Deckbuilding', 'Card Battler', 'Roguelike Deckbuilder'], dit: 'Tu montes un paquet de cartes.' },
    { id: 'recit', t: 'Récit', aide: 'Surtout des dialogues et des choix', aime: ['Visual Novel', 'Interactive Fiction', 'Choices Matter', 'Narrative', 'Walking Simulator'], dit: 'Il se joue surtout avec des dialogues et des choix.' } ] },

  { id: 'arme', titre: 'Tu préfères te battre avec quoi ?', si: r => a(r, 'genre', 'tir', 'action', 'rpg', 'rogue') || a(r, 'envie', 'defouler'), multi: true, poids: 1.5, nom: 'Armes', options: [
    { id: 'flingue', t: 'Des flingues', aime: ['FPS', 'Shooter', 'Gun Customization', 'Third-Person Shooter', 'Top-Down Shooter', 'Twin Stick Shooter'], dit: 'Tu te bats avec des flingues.' },
    { id: 'epee', t: 'Une épée', aime: ['Swordplay', 'Hack and Slash', 'Souls-like', 'Medieval', 'Ninja', 'Martial Arts'], dit: 'Tu te bats au corps à corps.' },
    { id: 'magie', t: 'De la magie', aime: ['Magic', 'Fantasy', 'Dark Fantasy'], dit: 'Il y a de la magie.' },
    { id: 'discret', t: "Rien, je passe sans qu'on me voie", aime: ['Stealth', 'Assassins'], dit: "L'infiltration marche bien." },
    { id: 'arc', t: 'Un arc', aime: ['Archery'], dit: "Tu peux jouer à l'arc." },
    { id: 'poings', t: 'Mes poings', aime: ['Martial Arts', "Beat 'em up", 'Fighting', 'Boxing'], dit: 'Ça se règle aux poings.' },
    { id: 'mecha', t: 'Un robot géant', aime: ['Mechs', 'Robots'], dit: 'Il y a des robots de combat.' },
    { id: 'explose', t: 'Ce qui fait tout exploser', aime: ['Destruction', 'Physics', 'Vehicular Combat', 'Tanks'], dit: 'Tu peux casser le décor.' } ] },

  { id: 'tour', titre: 'Les combats, tu les veux comment ?', si: r => a(r, 'genre', 'rpg', 'strategie', 'cartes'), poids: 2, nom: 'Combats', options: [
    { id: 'tour', t: 'Au tour par tour', aide: "J'ai le temps de réfléchir", aime: ['Turn-Based', 'Turn-Based Combat', 'Turn-Based Strategy', 'Turn-Based Tactics', 'Card Game'], dit: 'Les combats sont au tour par tour.' },
    { id: 'reel', t: 'En direct', aide: 'Ça bouge tout le temps', aime: ['Action RPG', 'Real Time Tactics', 'RTS', 'Real-Time', 'Action'], evite: ['Turn-Based', 'Turn-Based Combat', 'Turn-Based Strategy', 'Turn-Based Tactics'], dit: 'Tout se passe en temps réel.' } ] },

  { id: 'chantier', images: true, titre: 'Et tu construis quoi ?', si: r => a(r, 'envie', 'construire') || a(r, 'genre', 'gestion', 'survie'), multi: true, poids: 2, nom: 'Chantier', options: [
    { id: 'abri', ex: 892970, t: 'Une base pour tenir la nuit', aime: ['Open World Survival Craft', 'Survival', 'Base Building'], dit: 'Tu montes une base pour survivre.' },
    { id: 'usine', t: 'Une usine qui tourne toute seule', aime: ['Automation', 'Programming'], dit: 'Tu fabriques des chaînes de production.' },
    { id: 'ville', ex: 949230, t: 'Une ville', aime: ['City Builder', 'Colony Sim', 'Economy'], dit: 'Tu bâtis une ville ou une colonie.' },
    { id: 'ferme', t: 'Une ferme, une maison', aime: ['Farming Sim', 'Life Sim', 'Agriculture', 'Cozy'], dit: "Tu t'occupes de ton petit coin." },
    { id: 'libre', t: "Ce qui me passe par la tête", aime: ['Sandbox', 'Building', 'Moddable', 'Level Editor', 'Physics'], dit: "C'est un bac à sable, tu fais ce que tu veux." },
    { id: 'boutique', ex: 2670630, t: 'Un magasin, un resto', aime: ['Shop Keeper', 'Cooking', 'Economy', 'Job Simulator', 'Capitalism'], dit: 'Tu tiens un commerce.' },
    { id: 'empire', ex: 289070, t: 'Un empire', aime: ['4X', 'Grand Strategy', 'Diplomacy', 'Historical'], dit: 'Tu fais grandir un empire.' },
    { id: 'reseau', ex: 1066780, t: 'Des routes, des trains', aime: ['Trains', 'Transportation'], dit: 'Tu relies tout par des routes ou des rails.' } ] },

  { id: 'vehicule', images: true, titre: 'Tu veux piloter quoi ?', si: r => a(r, 'genre', 'conduite'), multi: true, poids: 2.5, nom: 'Véhicule', options: [
    { id: 'course', ex: 805550, t: 'Une voiture de course', aime: ['Racing', 'Automobile Sim'], dit: 'Il y a des courses de voitures.' },
    { id: 'boue', t: 'Un truc qui roule dans la boue', aime: ['Offroad'], dit: 'Tu roules hors des routes.' },
    { id: 'moto', t: 'Une moto', aime: ['Motorbike', 'Motocross', 'ATV'], dit: 'Il y a des motos.' },
    { id: 'avion', t: 'Un avion', aime: ['Flight'], dit: 'Tu pilotes un avion.' },
    { id: 'train', t: 'Un train', aime: ['Trains'], dit: 'Il y a des trains.' },
    { id: 'bateau', t: 'Un bateau', aime: ['Sailing', 'Naval', 'Submarine'], dit: 'Tu navigues.' },
    { id: 'vaisseau', t: 'Un vaisseau spatial', aime: ['Space Sim', 'Space'], dit: "Tu pilotes un vaisseau." } ] },

  { id: 'sport', images: true, titre: 'Quel sport ?', si: r => a(r, 'genre', 'sport'), multi: true, poids: 2.5, nom: 'Sport', options: [
    { id: 'foot', t: 'Foot', aime: ['Football (Soccer)'], dit: "C'est du foot." },
    { id: 'basket', t: 'Basket', aime: ['Basketball'], dit: "C'est du basket." },
    { id: 'glisse', t: 'Skate, ski, snow', aime: ['Skateboarding', 'Skating', 'Skiing', 'Snowboarding', 'BMX'], dit: 'Ça glisse.' },
    { id: 'ring', ex: 1451190, t: 'Boxe, catch', aime: ['Boxing', 'Wrestling'], dit: 'Ça se passe sur un ring.' },
    { id: 'golf', t: 'Golf, billard, bowling', aime: ['Golf', 'Mini Golf', 'Bowling'], dit: 'Il faut viser juste.' },
    { id: 'raquette', ex: 1785650, t: 'Tennis, volley', aime: ['Tennis', 'Volleyball'], dit: 'Il y a un filet au milieu.' },
    { id: 'manager', ex: 4530370, t: 'Diriger une équipe', aime: ['Management'], dit: "Tu diriges l'équipe." } ] },

  { id: 'config', type: 'config', titre: "Il a quoi dans le ventre, ton PC ?", aide: "On enlève les jeux qui ne tourneront pas chez toi.", nom: 'Ton PC' },

  { id: 'duel1', type: 'duel' },

  { id: 'horreur', titre: "Les jeux d'horreur ?", poids: 2, nom: 'Horreur', options: [
    { id: 'jamais', t: 'Jamais de la vie', sans: ['Horror', 'Psychological Horror', 'Survival Horror'] },
    { id: 'peu', t: "Un peu glauque, ça va", evite: ['Survival Horror', 'Psychological Horror'] },
    { id: 'oui', t: "J'adore", aime: ['Horror', 'Psychological Horror', 'Survival Horror', 'Lovecraftian'], dit: "C'est de l'horreur." } ] },

  { id: 'monstre', titre: 'Quel genre de peur ?', si: r => a(r, 'horreur', 'oui') || (a(r, 'envie', 'peur') && !a(r, 'horreur', 'jamais')), multi: true, poids: 2, nom: 'Peur', options: [
    { id: 'psy', t: 'Celle qui retourne le cerveau', aime: ['Psychological Horror', 'Psychological', 'Surreal', 'Lovecraftian'], dit: "L'angoisse vient de l'ambiance." },
    { id: 'zombie', t: 'Des zombies partout', aime: ['Zombies'], dit: 'Il y a des zombies.' },
    { id: 'poursuite', t: "Être poursuivi sans pouvoir me défendre", aime: ['Survival Horror', 'Stealth', 'Thriller'], dit: 'Tu passes du temps à fuir ou à te cacher.' },
    { id: 'rire', t: 'Crier et rigoler avec des potes', aime: ['Online Co-Op', 'Co-op', 'Funny'], dit: 'La peur se partage à plusieurs.' },
    { id: 'demon', t: 'Des démons, des vampires', aime: ['Demons', 'Vampires', 'Werewolves', 'Supernatural'], dit: 'Il y a des démons, des vampires ou du surnaturel.' } ] },

  { id: 'gore', titre: 'Le sang et la violence ?', poids: 1.5, nom: 'Violence', options: [
    { id: 'non', t: "J'en veux pas", sans: ['Gore', 'Violent'] },
    { id: 'oui', t: "Ça me dérange pas" },
    { id: 'plus', t: "Plus il y en a, mieux c'est", aime: ['Gore', 'Violent'], dit: "C'est bien sanglant." } ] },

  { id: 'monde', images: true, titre: 'Dans quel monde tu veux aller ?', multi: true, poids: 2, nom: 'Monde', options: [
    { id: 'fantasy', t: 'Châteaux, dragons, magie', aime: ['Fantasy', 'Medieval', 'Dark Fantasy', 'Magic', 'Dragons'], dit: 'Ça se passe dans un monde de fantasy.' },
    { id: 'espace', t: "L'espace", aime: ['Space', 'Sci-fi', 'Aliens', 'Space Sim'], dit: "Il y a de l'espace ou de la science-fiction." },
    { id: 'ruines', ex: 377160, t: 'Après la fin du monde', aime: ['Post-apocalyptic', 'Zombies', 'Dystopian'], dit: "Ça se passe après la fin du monde." },
    { id: 'neon', ex: 1091500, t: 'Une ville du futur', aime: ['Cyberpunk', 'Futuristic', 'Robots', 'Mechs'], dit: 'Le décor est futuriste.' },
    { id: 'passe', t: 'Une autre époque', aime: ['Historical', 'Medieval', 'Rome', 'Alternate History', 'Western'], dit: 'Ça se passe à une autre époque.' },
    { id: 'guerre', t: 'La guerre', aime: ['War', 'World War II', 'World War I', 'Military', 'Cold War', 'Tanks'], dit: 'Il y a la guerre.' },
    { id: 'mythes', t: 'Les dieux et les mythes', aime: ['Mythology'], dit: 'Il puise dans la mythologie.' },
    { id: 'japon', ex: 2215430, t: 'Ninjas et samouraïs', aime: ['Ninja', 'Samurai', 'Martial Arts', 'Swordplay'], dit: 'Il y a des ninjas ou des samouraïs.' },
    { id: 'mer', ex: 1172620, t: 'La mer, les pirates', aime: ['Pirates', 'Sailing', 'Naval', 'Naval Combat', 'Underwater', 'Submarine'], dit: 'Tu passes du temps en mer ou sous l\'eau.' },
    { id: 'dinos', t: 'Des dinosaures', aime: ['Dinosaurs'], dit: 'Il y a des dinosaures.' },
    { id: 'heros', t: 'Des super-héros', aime: ['Superhero', 'Comic Book'], dit: 'Il y a des super-héros.' },
    { id: 'vapeur', ex: 323190, t: 'Des machines à vapeur', aime: ['Steampunk'], dit: 'Le décor est steampunk.' },
    { id: 'crime', t: 'Le crime, les enquêtes', aime: ['Crime', 'Noir', 'Detective', 'Investigation', 'Mystery'], dit: 'Il y a du crime ou une enquête.' },
    { id: 'nature', ex: 383870, t: 'La nature', aime: ['Nature', 'Farming Sim', 'Underwater', 'Agriculture', 'Fishing', 'Animals', 'Cats'], dit: 'Tu es au milieu de la nature.' },
    { id: 'reel', ex: 1222670, t: 'Le monde normal', aime: ['Modern', 'Realistic', 'Crime', 'Life Sim'], dit: 'Ça se passe dans un monde proche du nôtre.' },
    { id: 'bizarre', ex: 850190, t: 'Un truc bizarre', aime: ['Surreal', 'Psychedelic', 'Abstract', 'Experimental', 'Dark Humor'], dit: "L'univers est franchement bizarre." } ] },

  { id: 'dessin', images: true, titre: 'Il ressemble à quoi, ton jeu ?', multi: true, poids: 2, nom: 'Graphismes', options: [
    { id: 'pixel', t: 'Des gros pixels', aime: ['Pixel Graphics', 'Retro'], dit: "C'est du pixel art." },
    { id: 'vrai', ex: 1174180, t: 'Presque comme en vrai', aime: ['Realistic', 'Cinematic'], dit: 'Les graphismes sont réalistes.' },
    { id: 'bd', ex: 268910, t: 'Un dessin animé, une BD', aime: ['Cartoony', 'Hand-drawn', 'Comic Book', 'Cartoon', 'Stylized'], dit: 'Il est dessiné comme une BD ou un dessin animé.' },
    { id: 'manga', ex: 1687950, t: 'Un manga', aime: ['Anime', 'JRPG'], dit: 'Il a un style manga.' },
    { id: 'simple', ex: 287980, t: 'Simple, avec peu de détails', aime: ['Minimalist', 'Abstract'], dit: 'Le dessin est simple et lisible.' },
    { id: 'cubes', ex: 304050, t: 'Des gros cubes', aime: ['Voxel'], dit: 'Tout est en cubes.' },
    { id: 'vieux', ex: 519860, t: 'La 3D des années 90', aime: ['Retro', "1990's", 'Old School', 'Boomer Shooter'], dit: 'Il a la tête des vieux jeux en 3D.' },
    { id: 'colore', ex: 433340, t: 'Plein de couleurs', aime: ['Colorful'], dit: 'Il est très coloré.' } ] },

  { id: 'camera', titre: 'La caméra, tu la mets où ?', multi: true, poids: 1.5, nom: 'Caméra', options: [
    { id: 'yeux', t: 'Dans les yeux du perso', aime: ['First-Person', 'FPS'], dit: 'Tu vois par les yeux du personnage.' },
    { id: 'dos', t: 'Dans son dos', aime: ['Third Person', 'Third-Person Shooter'], dit: 'Tu vois ton personnage de dos.' },
    { id: 'haut', t: 'Vue de haut', aime: ['Top-Down', 'Isometric', 'Top-Down Shooter'], dit: 'Tu vois tout de haut.' },
    { id: 'cote', t: 'De côté, en 2D', aime: ['Side Scroller', '2D Platformer', '2D'], dit: "C'est de la 2D." } ] },

  { id: 'perso', titre: 'Tu veux jouer qui ?', multi: true, poids: 1.5, nom: 'Personnage', options: [
    { id: 'moi', t: 'Un perso que je crée', aime: ['Character Customization'], dit: 'Tu crées ton personnage.' },
    { id: 'heroine', t: 'Une héroïne', aime: ['Female Protagonist'], dit: "Le personnage principal est une femme." },
    { id: 'equipe', t: 'Toute une équipe', aime: ['Party-Based RPG', 'Tactical RPG', 'Team-Based', 'Hero Shooter'], dit: 'Tu diriges une équipe.' },
    { id: 'mechant', t: 'Le méchant', aime: ['Villain Protagonist'], dit: 'Tu joues le méchant.' },
    { id: 'animal', t: 'Un animal', aime: ['Cats', 'Dogs', 'Birds', 'Animals', 'Horses'], dit: 'Il y a des animaux.' },
    { id: 'dieu', t: "Personne, je regarde d'en haut", aime: ['God Game', 'City Builder', 'Colony Sim', 'RTS', 'Management'], dit: "Tu diriges tout d'en haut." } ] },

  { id: 'duel2', type: 'duel' },
  { id: 'duel3', type: 'duel' },

  { id: 'dur', titre: 'Un boss te tue dix fois de suite. Tu fais quoi ?', poids: 2, nom: 'Difficulté', options: [
    { id: 'facile', t: "J'éteins", evite: ['Difficult', 'Souls-like', 'Precision Platformer'], aime: ['Casual', 'Relaxing', 'Family Friendly'], dit: 'Il ne te punit pas.' },
    { id: 'moyen', t: 'Je baisse la difficulté', evite: ['Souls-like', 'Precision Platformer'] },
    { id: 'dur', t: "J'y retourne", aime: ['Difficult', 'Souls-like', 'Precision Platformer', 'Bullet Hell'], dit: "Il est dur, et c'est voulu." } ] },

  { id: 'zero', titre: 'Mourir et tout recommencer depuis le début ?', si: r => !a(r, 'genre', 'rogue') && !a(r, 'dur', 'facile'), poids: 2, nom: 'Repartir de zéro', options: [
    { id: 'non', t: 'Non, je garde ma progression', evite: ['Perma Death', 'Roguelike', 'Roguelite', 'Action Roguelike', 'Roguelike Deckbuilder'] },
    { id: 'oui', t: 'Oui, si chaque partie change', aime: ['Roguelite', 'Roguelike', 'Action Roguelike', 'Procedural Generation', 'Replay Value'], dit: 'Chaque partie est différente.' } ] },

  { id: 'rythme', titre: 'Le rythme ?', poids: 1.5, nom: 'Rythme', options: [
    { id: 'vite', t: "Je veux pas une seconde pour souffler", aime: ['Fast-Paced', 'Bullet Hell', 'Arcade', 'Action', 'Boomer Shooter'], dit: 'Ça va vite.' },
    { id: 'mixte', t: 'Des moments calmes et des moments chauds', aime: ['Action-Adventure', 'Exploration', 'Adventure'] },
    { id: 'lent', t: "J'ai tout mon temps", aime: ['Relaxing', 'Atmospheric', 'Walking Simulator', 'Turn-Based', 'Cozy', 'Casual'], dit: 'Tu avances à ton rythme.' } ] },

  { id: 'session', titre: 'Quand tu lances un jeu, tu restes combien de temps ?', poids: 1.5, nom: 'Une partie', options: [
    { id: 'court', t: 'Une petite demi-heure', aime: ['Arcade', 'Roguelite', 'Action Roguelike', 'Casual', 'Short', 'Score Attack', 'Puzzle'], evite: ['Grand Strategy', '4X', 'MMORPG', 'Open World'], dit: 'Tu peux faire une partie courte.' },
    { id: 'moyen', t: 'Une heure ou deux' },
    { id: 'long', t: "Jusqu'à ce qu'on me dise d'aller dormir", aime: ['Open World', 'Sandbox', 'Grand Strategy', '4X', 'Colony Sim', 'Automation', 'RPG', 'Survival'], dit: 'On y passe facilement des soirées entières.' },
    { id: 'mini', t: 'Cinq minutes entre deux trucs', aime: ['Arcade', 'Casual', 'Idler', 'Score Attack', 'Time Attack', 'Match 3', 'Solitaire'], evite: ['Grand Strategy', '4X', 'MMORPG', 'Open World', 'CRPG'], dit: 'Tu peux y jouer cinq minutes.' } ] },

  { id: 'duree', titre: 'Et le jeu entier, il dure combien ?', poids: 2, nom: 'Durée du jeu', options: [
    { id: 'soiree', t: 'Une soirée ou deux', note: g => !g.duree ? 0 : g.duree <= 6 ? 1 : g.duree <= 10 ? .2 : -1 },
    { id: 'semaines', t: 'Quelques semaines', note: g => !g.duree ? 0 : g.duree >= 6 && g.duree <= 30 ? 1 : g.duree > 60 || g.duree < 3 ? -.7 : 0 },
    { id: 'fin', t: "Je veux pas qu'il finisse", aime: ['Replay Value', 'Sandbox', 'Moddable'], note: g => !g.duree ? 0 : g.duree >= 25 ? 1 : g.duree < 8 ? -.8 : .2, dit: "Tu peux y passer des dizaines d'heures." },
    { id: 'long', t: 'Deux ou trois mois', note: g => !g.duree ? 0 : g.duree >= 25 && g.duree <= 90 ? 1 : g.duree < 8 ? -.8 : 0 } ] },

  { id: 'histoire', titre: "L'histoire, ça compte ?", poids: 2, nom: 'Histoire', options: [
    { id: 'rien', t: 'Je passe tous les dialogues', evite: ['Story Rich', 'Visual Novel', 'Interactive Fiction', 'Narrative', 'Text-Based'] },
    { id: 'peu', t: "C'est bien s'il y en a une", evite: ['Visual Novel', 'Text-Based'] },
    { id: 'tout', t: 'Je joue pour ça', aime: ['Story Rich', 'Narrative', 'Choices Matter', 'Emotional', 'Multiple Endings'], dit: "L'histoire est un gros morceau du jeu." } ] },

  { id: 'choix', titre: 'Tu veux décider de la suite ?', si: r => a(r, 'histoire', 'tout') || a(r, 'envie', 'histoire'), poids: 1.5, nom: 'Choix', options: [
    { id: 'oui', t: 'Oui, avec plusieurs fins', aime: ['Choices Matter', 'Multiple Endings', 'Choose Your Own Adventure'], dit: "Tes choix changent la suite." },
    { id: 'non', t: "Non, raconte-moi et je suis", aime: ['Linear', 'Cinematic', 'Story Rich'], dit: "L'histoire est écrite d'avance." } ] },

  { id: 'liberte', titre: 'On te lâche dans le jeu. Tu préfères...', poids: 1.5, nom: 'Liberté', options: [
    { id: 'libre', t: "Aller où je veux", aime: ['Open World', 'Sandbox', 'Exploration', 'Nonlinear'], dit: 'Tu vas où tu veux.' },
    { id: 'guide', t: "Savoir où aller", aime: ['Linear', 'Level Editor', 'Story Rich', 'Platformer', 'Puzzle'], evite: ['Open World', 'Sandbox'] } ] },

  { id: 'ton', titre: "Quelle ambiance ?", multi: true, poids: 2, nom: 'Ambiance', options: [
    { id: 'drole', t: 'Drôle', aime: ['Funny', 'Comedy', 'Dark Humor', 'Memes', 'Satire'], dit: "C'est drôle." },
    { id: 'triste', t: 'Qui fait pleurer', aime: ['Emotional', 'Philosophical'], dit: 'Il peut te tirer une larme.' },
    { id: 'sombre', t: 'Sombre', aime: ['Dark', 'Dark Fantasy', 'Noir', 'Atmospheric', 'Gothic', 'Horror'], dit: "L'ambiance est sombre." },
    { id: 'mignon', t: 'Mignonne', aime: ['Cute', 'Cozy', 'Wholesome', 'Family Friendly', 'Colorful'], dit: "C'est mignon." },
    { id: 'epique', t: 'Grandiose', aime: ['Epic', 'Fantasy', 'Mythology', 'War', 'Cinematic', 'Great Soundtrack'], dit: 'Ça voit grand.' },
    { id: 'tendu', t: 'Stressante', aime: ['Thriller', 'Psychological', 'Survival Horror', 'Time Management'], dit: 'Tu vas avoir la pression.' },
    { id: 'repos', t: 'Reposante', aime: ['Relaxing', 'Cozy', 'Atmospheric', 'Nature'], dit: "L'ambiance repose." },
    { id: 'amour', t: 'Romantique', aime: ['Romance', 'Dating Sim', 'Otome'], dit: "Il y a une histoire d'amour." },
    { id: 'nostalgie', t: 'Nostalgique', aime: ['Nostalgia', 'Retro', 'Classic'], dit: 'Il rappelle les jeux d\'avant.' } ] },

  { id: 'musique', titre: 'Tu coupes la musique des jeux ?', poids: 1, nom: 'Musique', options: [
    { id: 'coupe', t: "Oui, je mets la mienne" },
    { id: 'ecoute', t: "Non, une bonne musique ça change tout", aime: ['Great Soundtrack', 'Music', 'Rhythm', 'Soundtrack'], dit: 'Les joueurs aiment beaucoup sa musique.' } ] },

  { id: 'saoule', titre: "Qu'est-ce qui te saoule ?", aide: 'Tout ce que tu coches fait perdre des points.', multi: true, poids: 2.5, nom: 'Ça te saoule', options: [
    { id: 'grind', t: 'Refaire cent fois la même chose', evite: ['MMORPG', 'Idler', 'Looter Shooter', 'Loot'], non: 'Il y a du farm : tu refais souvent les mêmes choses.' },
    { id: 'texte', t: 'Lire des pavés', evite: ['Visual Novel', 'Text-Based', 'CRPG', 'Interactive Fiction', 'Narrative'], non: 'Il y a beaucoup de texte.' },
    { id: 'inventaire', t: "Ranger mon inventaire", evite: ['Inventory Management', 'Crafting', 'Open World Survival Craft', 'Loot'], non: "Tu vas passer du temps dans l'inventaire." },
    { id: 'enigmes', t: 'Rester bloqué sur une énigme', evite: ['Puzzle', 'Logic', 'Escape Room', 'Point & Click', 'Puzzle Platformer'], non: 'Il y a des énigmes.' },
    { id: 'infiltration', t: "M'accroupir et attendre", evite: ['Stealth'], non: "Il y a des passages d'infiltration." },
    { id: 'menus', t: 'Des menus dans des menus', evite: ['Grand Strategy', '4X', 'Management', 'Economy', 'CRPG'], non: 'Il y a pas mal de menus à apprendre.' },
    { id: 'gens', t: 'Les inconnus en ligne', evite: ['PvP', 'MMORPG', 'Massively Multiplayer', 'Competitive', 'eSports', 'Battle Royale'], non: 'Tu tomberas sur des inconnus en ligne.' },
    { id: 'saut', t: 'Rater le même saut', evite: ['Platformer', 'Precision Platformer', '2D Platformer', '3D Platformer', 'Parkour'], non: 'Il y a des sauts à réussir.' },
    { id: 'tour', t: 'Attendre mon tour', evite: ['Turn-Based', 'Turn-Based Combat', 'Turn-Based Strategy', 'Turn-Based Tactics', 'Card Game'], non: "C'est du tour par tour." },
    { id: 'vide', t: 'Marcher dans un monde vide', evite: ['Walking Simulator', 'Open World'], non: 'Tu vas beaucoup marcher.' },
    { id: 'chrono', t: 'Un chrono qui tourne', evite: ['Time Management', 'Time Attack'], non: 'Il faut aller vite, le temps est compté.' },
    { id: 'hasard', t: 'Perdre à cause du hasard', evite: ['Gambling', 'Card Game', 'Deckbuilding', 'Dice', 'Roguelike', 'Roguelite'], non: 'Le hasard compte beaucoup.' },
    { id: 'manga', t: 'Le style manga', evite: ['Anime', 'Visual Novel', 'JRPG'], non: 'Il a un style manga.' },
    { id: 'pixels', t: 'Les gros pixels', evite: ['Pixel Graphics'], non: "C'est du pixel art." } ] },

  { id: 'aimes', type: 'recherche', titre: 'Cite des jeux que tu as adorés', aide: "Cinq au maximum. Si un jeu n'apparaît pas, c'est qu'il n'est pas dans le bac." , nom: 'Tes jeux' },

  { id: 'connu', titre: 'Tu veux un jeu que tout le monde connaît ?', poids: 2.5, nom: 'Notoriété', options: [
    { id: 'connu', t: 'Oui, une valeur sûre', note: g => g.avis > 80000 ? 1 : g.avis > 20000 ? .4 : g.avis > 5000 ? -.2 : -1 },
    { id: 'milieu', t: 'Connu des joueurs, sans plus', note: g => g.avis > 200000 ? -.8 : g.avis > 3000 && g.avis < 60000 ? 1 : 0 },
    { id: 'cache', t: 'Un truc que mes potes connaissent pas', note: g => g.avis >= 50 && g.avis < 3000 ? 1 : g.avis < 8000 ? .5 : g.avis > 40000 ? -1 : -.4 } ] },

  { id: 'studio', titre: 'Petit jeu indé ou grosse production ?', poids: 2, nom: 'Studio', options: [
    { id: 'inde', t: 'Un jeu indé', aime: ['Indie'], dit: "C'est un jeu indé." },
    { id: 'gros', t: 'Une grosse production', evite: ['Indie'], note: g => g.plein >= 3900 ? 1 : g.plein >= 1900 ? .4 : -.3 } ] },

  { id: 'age', titre: 'Un vieux jeu, ça te va ?', poids: 1.5, nom: 'Âge du jeu', options: [
    { id: 'neuf', t: 'Je veux un jeu qui vient de sortir', garde: g => g.depuis <= 120, dit: 'Il est sorti il y a moins de quatre mois.' },
    { id: 'recent', t: 'Moins de trois ans', note: g => g.depuis <= 1095 ? 1 : g.depuis <= 1800 ? 0 : -1 },
    { id: 'oui', t: "Oui, s'il est bien" },
    { id: 'retro', t: "J'aime les vieux jeux", aime: ['Classic', 'Retro', '1990\'s', '1980s', 'Old School'], note: g => g.an && g.an <= 2012 ? 1 : 0, dit: 'Il a un goût de vieux jeu.' } ] },

  { id: 'acces', titre: 'Un jeu pas encore terminé ?', aide: "C'est l'accès anticipé : tu achètes, et le studio continue de travailler dessus.", nom: 'Accès anticipé', options: [
    { id: 'non', t: 'Non, je veux un jeu fini', garde: g => !(g.d & F.acces) },
    { id: 'oui', t: 'Pourquoi pas' } ] },

  { id: 'budget', titre: 'Tu mets combien ?', nom: 'Budget', options: [
    { id: 'p0', t: 'Rien du tout', garde: g => g.prix === 0 },
    { id: 'p5', t: '5 € maximum', garde: g => g.prix <= 500 },
    { id: 'p10', t: '10 € maximum', garde: g => g.prix <= 1000 },
    { id: 'p20', t: '20 € maximum', garde: g => g.prix <= 2000 },
    { id: 'p40', t: '40 € maximum', garde: g => g.prix <= 4000 },
    { id: 'p60', t: '60 € maximum', garde: g => g.prix <= 6000 } ] },

  { id: 'promo', titre: "Il doit être en promo ?", si: r => !a(r, 'budget', 'p0'), nom: 'Promo', options: [
    { id: 'oui', t: 'Oui, je paie jamais plein pot', garde: g => g.plein > g.prix, dit: 'Il est en promo.' },
    { id: 'moitie', t: 'Au moins à moitié prix', garde: g => g.plein >= g.prix * 1.98 && g.plein > 0, dit: 'Il est au moins à moitié prix.' },
    { id: 'non', t: 'Pas forcément' } ] },

  { id: 'achats', titre: 'Des achats à faire dans le jeu ?', nom: 'Achats dans le jeu', options: [
    { id: 'non', t: "Surtout pas", garde: g => !(g.d & F.achats), dit: "Pas d'achats à faire dans le jeu." },
    { id: 'oui', t: "Tant que je suis pas obligé" } ] },

  { id: 'systeme', titre: "Tu joues sur quoi ?", nom: 'Machine', options: [
    { id: 'windows', t: 'Windows' },
    { id: 'linux', t: 'Linux ou Steam Deck', garde: g => g.d & F.linux },
    { id: 'mac', t: 'Mac', garde: g => g.d & F.mac } ] },

  { id: 'manette', titre: 'Manette ou clavier ?', poids: 1.5, nom: 'Manette', options: [
    { id: 'manette', t: 'Manette', garde: g => g.d & F.manette, dit: 'Il se joue à la manette.' },
    { id: 'clavier', t: 'Clavier et souris' } ] },

  { id: 'langue', titre: 'Le jeu doit être en français ?', nom: 'Français', options: [
    { id: 'fr', t: 'Oui, obligé', garde: g => g.d & F.fr, dit: 'Il est en français.' },
    { id: 'voix', t: 'Oui, et les voix aussi', garde: g => g.d & F.voixfr, dit: 'Les voix sont en français.' },
    { id: 'en', t: "L'anglais me va aussi" } ] },

  { id: 'vr', titre: 'Tu as un casque VR ?', nom: 'Casque VR', options: [
    { id: 'non', t: 'Non' },
    { id: 'oui', t: 'Oui, montre-moi aussi les jeux VR' },
    { id: 'que', t: 'Oui, et je veux que ça', garde: g => g.d & F.vr, dit: 'Il se joue avec un casque VR.' } ] },

  { id: 'succes', titre: 'Tu chasses les succès Steam ?', nom: 'Succès', options: [
    { id: 'oui', t: 'Oui, tous', garde: g => g.d & F.succes, dit: 'Il a des succès Steam.' },
    { id: 'non', t: 'Je regarde même pas' } ] },

  { id: 'duel4', type: 'duel' },
  { id: 'duel5', type: 'duel' },
  { id: 'duel6', type: 'duel' }
];
