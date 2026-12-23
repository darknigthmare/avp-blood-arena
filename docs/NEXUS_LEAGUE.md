# Circuit Noir : Nexus League — état du jeu

Jeu 3D dans `nexus/`, sans compilation ni serveur applicatif : modules ES et Three.js 0.188 embarqué (licence MIT, `nexus/vendor/LICENSE`).
Lancer : `npx serve .` à la racine, puis `/nexus/`. Vérifier : `npm test`.

## Choix d'univers

Les règles viennent de la [bible](BIBLE_JEU.md). Les Xenomorphes, Yautja, Colonial Marines et leur équipement appartiennent à leurs ayants droit : ils ne sont **pas** modélisés. Le jeu utilise neuf factions originales (Haleurs, Nacre, Ardéens, Synode, Black Keel, Kessler, Consortium Vale, Vol Brisé, Souche Zéro), 66 profils, 12 Légendes et 12 arènes, avec silhouettes, sons et musique générés par le code. La relance 0.1 à la racine et la bible restent inchangées, à un lien près.

## Ce qui est jouable

- **Match** 7 contre 7 sur 24 × 14 : tirage au sort, remplacements à chaque mise en place, activations alternées, points d'action, passes et interceptions, plaquages, tirs, couverts, énergie, sang caustique, pièges, tourelles, Élan, équipement.
- **Hauteur** : passerelles et rampes sur quatre arènes, escalade pour la Nacre et la Souche, chute, tir plongeant, Nexus toujours au sol.
- **Formats** : standard, express (terrain de 18 cases, 2 × 4 rounds), tournoi (deux paires de prolongations, dépôts à trois contre trois, tirage enregistré).
- **Carnage** : dalles annoncées un round avant, colosse, nuée de larves. Réglable séparément, jamais actif en ligue.
- **Ligue** : 8 clubs, phases finales sans égalité possible, confrontation directe au classement, expérience, blessures, équipement, contrats, visiteurs, archives rejouables, budget de retenue à l'intersaison. Chaque joueur a une origine, une motivation et une aptitude ; un vétéran peut rejoindre l'encadrement. Emblème et couleur du club, aide aux clubs mal classés, mode de fer où l'abandon vaut forfait (3 à 0, sans recette).
- **Palmarès** : cumul local par faction, bilan des saisons, mur des anciens, générique.
- **Formations** : une mise en place enregistrée par faction, retournée selon le côté joué.
- **Trois campagnes** de 12 missions, 6 contrats, 3 décisions et 3 fins chacune, avec une base 3D (transport, aire, récif) dont les quatre zones s'équipent à vue. Objectifs : relais, cage, archives, évacuation, cible désignée, colosse, survie.
- **Chroniques** : 12 matchs, chacun débloque une Légende pour le match rapide.
- **Duel à distance** : deux navigateurs reliés par WebRTC, codes échangés à la main, commandes validées et comparées des deux côtés.
- Contre l'ordinateur (3 niveaux) ou à deux sur le même écran, conseil à la demande, journal, revoir le match.
- **Hors ligne** : le jeu s'installe comme une application et se relance sans réseau après une première visite.
- Souris, tactile, clavier, manette. Sauvegarde locale, reprise en plein match, export et import vérifiés. Une ancienne sauvegarde v1 garde le club et les options ; le match en cours et l'ancienne campagne sont abandonnés, car le règlement a changé.

## Rendu

HDR, MSAA, occlusion ambiante, rayons solaires, bloom, ombres, nuages volumétriques calculés par bandes, soleil, lune, étoiles et aurore, heure du jour, pluie, orage avec éclairs, neige, sable, braises, brume, vide orbital, grotte, sol mouillé avec réflexion planaire, paysage chargé par blocs autour de la caméra, trois niveaux de détail pour le paysage et les personnages, deux pour la foule, résolution dynamique, quatre qualités.
La météo ne modifie jamais les règles.

## Animation, effets et son

- Chaque action a son geste : clips à images clés pour bipèdes et crustacés, avec anticipation, contact et retour ; variantes selon l'arme, chutes, relevés, pas, blessures, regard vers l'action.
- Chaque arme a son départ, son trajet et son impact : rayon, arc, rivet, filet, spores, onde. Traînées de mêlée, poussière, éclats, sang par espèce, traces au sol, ralenti et arrêt bref sur les temps forts.
- Les douze arènes vivent : drones, grue, vapeur, braseros, oiseaux, feuilles, embruns, tourbillons, navette, selon le lieu.
- Son entièrement synthétisé : réverbération par arène, machines, motifs de faction, foule, tension, pas selon le poids.
- Commentaire en français, sous-titré. La voix utilise seulement une voix française installée sur l'appareil ; sans elle, il reste les sous-titres.
- Le codex montre chaque action sur un mannequin (bouton ▶).

Accessibilité : intensité des impacts (jusqu'à nulle), secousses, flashs, ralentis, contraste, taille du texte, confirmation des dernières charges, volumes séparés, forme d'anneau et d'étiquette propre à chaque équipe.

`?dev` ouvre un panneau de test : coût du rendu, scénarios, empreinte, vérification du rejeu.

## Écarts avec la bible 0.1

| Règle | Bible | Jeu | Raison |
|---|---|---|---|
| Plaquages | non limités | 2 par équipe et par round | le porteur tombait presque à chaque round |
| Renverser le porteur | base commune | −65, puis −10 par allié debout adjacent (3 au plus) | donne une valeur à l'escorte |
| Sprint | 2 cases | 3 cases | un dépôt demandait trop de rounds |
| Nexus au départ | x = 4 (19) | x = 8 (15) | même raison |

La mesure d'origine (0 dépôt en 36 matchs) a été faite avec une IA encore défectueuse : elle ne prouve pas à elle seule que les valeurs de la bible sont mauvaises.

## Mesures

Toutes entre deux ordinateurs de niveau Vétéran, donc indicatives.

| Mesure | Résultat |
|---|---|
| Porteur à −35 puis −65, mêmes 48 matchs, six premières factions | 13 puis 30 dépôts ; 35 puis 25 nuls |
| Standard, 9 factions, 12 arènes, 108 matchs | 57 dépôts, 65 nuls (60 %) |
| Victoires-nuls-défaites par faction, 24 matchs chacune | Nacre 9-12-3, Keel 7-13-4, Ardéens 6-16-2, Vol Brisé 6-15-3, Consortium 5-14-5, Haleurs 3-15-6, Synode 3-15-6, Kessler 2-14-8, Souche 2-16-6 |
| Express, 27 matchs | 20 nuls (74 %) |
| Tournoi, 27 matchs | 0 nul |

Les 36 missions, 18 contrats et 12 Chroniques sont gagnés au moins une fois en trois essais par l’ordinateur face à un adversaire passif (test automatique, sauf le contrat qui exige une reprise de balle). Face à l'adversaire prévu, une partie des missions reste perdue par l'ordinateur sur deux essais ; un mode récit abaisse le niveau adverse.

## Limites connues

- **Équilibrage non atteint.** Trop de nuls en standard et surtout en express. La cible de 45 à 55 % de victoires par faction n'est pas démontrée : Nacre reste forte, Kessler et Souche faibles. Il faut des parties humaines.
- **Pas de multijoueur en ligne classé.** Il demanderait un serveur faisant autorité, des comptes et un hébergement. Le duel à distance est amical : un joueur malveillant peut prévoir les tirages. Il a été testé entre deux onglets d'une même machine, pas entre deux réseaux. Certains routeurs bloqueront la liaison.
- Performances mesurées seulement en rendu logiciel. Aucun essai sur carte graphique ou téléphone réel.
- Personnages, décors et sons sont procéduraux : pas de capture de mouvement, de doublage ni de textures peintes.

- Interface et commentaire en français seulement.
- Le mode de fer décourage la triche mais ne l'empêche pas : la sauvegarde reste modifiable dans le navigateur.

## Organisation

`engine.js` règles déterministes (une partie = configuration + commandes) · `ai.js` · `career.js` ligue · `story.js` campagnes et Chroniques · `data.js` contenu · `scene.js` rendu · `arena.js` décors · `hub.js` bases · `units.js` personnages · `anim.js` gestes · `life.js` arènes vivantes · `fx.js` · `audio.js` · `voice.js` commentaire · `dev.js` panneau de test · `../sw.js` hors ligne · `board.js` vue de match · `net.js` duel à distance · `main.js` interface · `worker.js` calculs hors du fil principal.
