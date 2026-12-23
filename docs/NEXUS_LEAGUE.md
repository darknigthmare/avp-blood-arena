# Circuit Noir : Nexus League — état du jeu

Jeu 3D dans `nexus/`, sans compilation ni serveur applicatif : modules ES et Three.js 0.188 embarqué (licence MIT, `nexus/vendor/LICENSE`).
Lancer : `npx serve .` à la racine, puis `/nexus/`. Vérifier : `npm test`.

## Choix d'univers

Les règles viennent de la [bible](BIBLE_JEU.md). Les Xenomorphes, Yautja, Colonial Marines et leur équipement appartiennent à leurs ayants droit : ils ne sont **pas** modélisés. Le jeu utilise six factions originales (Haleurs, Nacre, Ardéens, Synode, Black Keel, Kessler), 50 profils et 6 arènes, avec silhouettes, sons et musique générés par le code. La relance 0.1 à la racine et la bible restent inchangées, à un lien près.

## Ce qui est jouable

- Match 7 contre 7 sur 24 × 14, activations alternées, points d'action, Nexus, passes et interceptions, plaquages, tirs, couverts, énergie, sang caustique, pièges, tourelles, Élan, mises hors combat.
- Contre l'ordinateur (3 niveaux) ou à deux sur le même écran. Mise en place, chances détaillées avant validation, journal, conseils, revoir le match.
- Ligue : 8 clubs, 7 journées, demi-finales, finale, saisons, expérience, blessures, séquelles, recrutement, installations.
- Campagne : 12 missions, 3 actes, 3 fins.
- Souris, tactile, clavier, manette. Sauvegarde locale, reprise en plein match, export et import vérifiés.

## Rendu

HDR, MSAA, occlusion ambiante, rayons solaires, bloom, ombres, nuages volumétriques calculés par bandes, soleil, lune, étoiles et aurore, heure du jour, pluie, orage avec éclairs, neige, sable, braises, brume, sol mouillé avec réflexion planaire, paysage chargé par blocs autour de la caméra, trois niveaux de détail pour le paysage et les personnages, deux pour la foule, résolution dynamique, quatre qualités.
La météo ne modifie jamais les règles.

## Écarts avec la bible 0.1

| Règle | Bible | Jeu | Raison |
|---|---|---|---|
| Plaquages | non limités | 2 par équipe et par round | le porteur tombait presque à chaque round |
| Renverser le porteur | base commune | −35, puis −10 par allié debout adjacent (3 au plus) | donne une valeur à l'escorte |
| Sprint | 2 cases | 3 cases | un dépôt demandait trop de rounds |
| Nexus au départ | x = 4 (19) | x = 8 (15) | même raison |

La mesure d'origine (0 dépôt en 36 matchs) a été faite avec une IA encore défectueuse : elle ne prouve pas à elle seule que les valeurs de la bible sont mauvaises.

## Limites connues

- **Équilibrage non atteint.** Entre deux ordinateurs de niveau Vétéran, 48 matchs donnent 15 dépôts et 34 nuls (71 %). Le porteur n'avance pas dans environ 7 rounds sur 10. Dix réglages d'IA plus offensifs ont été essayés ; les deux meilleurs, repris sur 36 matchs, n'ont rien amélioré. La défense paraît structurellement trop forte ; il faut des parties humaines pour trancher.
- La cible de 45 à 55 % de victoires par faction n'est pas démontrée.
- Une égalité en phase finale va au mieux classé : la prolongation n'est pas écrite.
- Performances mesurées seulement en rendu logiciel. Un match compte environ 100 appels de dessin et 470 000 triangles en qualité élevée. Aucun essai sur carte graphique ou téléphone réel.
- Non réalisés : jeu en ligne, neuf factions et 66 archétypes, trois campagnes séparées, verticalité, hubs 3D, mode express, Chroniques.

## Organisation

`engine.js` règles déterministes (une partie = configuration + commandes) · `ai.js` · `career.js` ligue et campagne · `data.js` contenu · `scene.js` rendu · `arena.js` décors · `units.js` personnages · `fx.js` · `audio.js` · `board.js` vue de match · `main.js` interface · `worker.js` calculs hors du fil principal.
