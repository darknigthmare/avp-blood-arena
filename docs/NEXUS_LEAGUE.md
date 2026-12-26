# AVP : Blood Arena, Nexus League — état du jeu

Jeu 3D dans `nexus/`, sans compilation ni serveur applicatif : modules ES et Three.js 0.188 embarqué (licence MIT, `nexus/vendor/LICENSE`).
Lancer : `npx serve .` à la racine, puis `/nexus/`. Vérifier : `npm test`.

## Univers

Fan game non officiel, gratuit. Le jeu reprend les équipes, profils et Stars de la [bible](BIBLE_JEU.md) : Colonial Marines, Ruche Xénomorphe, Clan Yautja, Sécurité d'entreprise, Chasseurs Bad Blood, Collectif synthétique, Ligue pénale, Culte du Circuit Noir et Laboratoire aberrant ; 66 profils, 12 Stars, 12 arènes. `nexus/tests/bible.test.mjs` relit les fichiers de la bible et compare noms, coûts, limites, caractéristiques et actions.

Alien, Predator, leurs créatures et leurs personnages appartiennent à leurs ayants droit, qui n'ont pas validé ce projet. Le menu et le générique le disent. Modèles, animations, sons et musique sont fabriqués par le code : aucun fichier ne vient d'un film ou d'un autre jeu. Les visages des Stars humaines sont génériques.

La relance 0.1 à la racine et la bible restent inchangées, à un lien près.

## Ce qui est jouable

- **Match** 7 contre 7 sur 24 × 14 : tirage au sort, remplacements à chaque mise en place, activations alternées, points d'action, passes et interceptions, plaquages, tirs, couverts, énergie, sang acide, pièges, sentinelles, Élan, équipement.
- **Hauteur** : passerelles et rampes sur quatre arènes, escalade pour les Xénomorphes, chute, tir plongeant, Nexus toujours au sol.
- **Formats** : standard, express (terrain de 18 cases, 2 × 4 rounds), tournoi (deux paires de prolongations, dépôts à trois contre trois, tirage enregistré).
- **Carnage** : dalles annoncées un round avant, la Reine, Facehuggers. Réglable séparément, jamais actif en ligue. Le Laboratoire aberrant ne joue qu'en Carnage : en match rapide, il active les dalles si rien n'est choisi.
- **Facehuggers** : jetons à 1 PV qui avancent en fin de round, étreignent un hôte valable et l'entravent. Le Carrier en pose dans les scénarios.
- **Ligue** : 8 clubs, phases finales sans égalité possible, confrontation directe au classement, expérience, blessures, équipement, contrats, visiteurs, archives rejouables, budget de retenue à l'intersaison. Chaque joueur a une origine, une motivation et une aptitude ; un vétéran peut rejoindre l'encadrement. Emblème et couleur du club, aide aux clubs mal classés, mode de fer où l'abandon vaut forfait (3 à 0, sans recette).
- **Palmarès** : cumul local par faction, bilan des saisons, mur des anciens, générique.
- **Formations** : une mise en place enregistrée par faction, retournée selon le côté joué.
- **Trois campagnes** de 12 missions, 6 contrats, 3 décisions et 3 fins chacune, avec une base 3D (transport colonial, enclave Yautja, ruche) dont les quatre zones s'équipent à vue. Objectifs : relais, cage, archives, évacuation, cible désignée, Reine, survie.
- **Chroniques** : 12 matchs, contre chacune des 12 Stars ; les battre les débloque en match rapide, sauf Ripley en Power Loader et le Predalien, réservés aux scénarios comme le demande la bible.
- **Duel à distance** : deux navigateurs reliés par WebRTC, codes échangés à la main, commandes validées et comparées des deux côtés.
- Contre l'ordinateur (3 niveaux) ou à deux sur le même écran, conseil à la demande, journal, revoir le match.
- **Hors ligne** : le jeu s'installe comme une application et se relance sans réseau après une première visite.
- Souris, tactile, clavier, manette. Sauvegarde locale, reprise en plein match, export et import vérifiés. Une ancienne sauvegarde v1 garde le club et les options ; le match en cours et l'ancienne campagne sont abandonnés. Une sauvegarde v2 (anciennes factions) est convertie vers l'équipe correspondante ; campagnes et match en cours repartent de zéro.

## Rendu

HDR, MSAA, occlusion ambiante, rayons solaires, bloom, ombres, nuages volumétriques calculés par bandes, soleil, lune, étoiles et aurore, heure du jour, pluie, orage avec éclairs, neige, sable, braises, brume, vide orbital, grotte, sol mouillé avec réflexion planaire, paysage chargé par blocs autour de la caméra, trois niveaux de détail pour le paysage et les personnages, deux pour la foule, résolution dynamique, quatre qualités.

- **Matières.** Douze matières sont calculées par la carte graphique au démarrage : béton, tôle larmée, coque, acier, roche, sable, sous-bois, glace, résine, écorce, glyphes et pavés. Chacune fournit une carte de normales, de hauteur et d'occlusion, projetée sur trois axes. Le sol de chaque arène en mélange deux, avec un relief de parallaxe.
- **Lumière.** Ombres directionnelles douces, plus floues loin de l'objet qui les projette. Diffusion sous la peau, la résine et la chair. Liseré de Fresnel. Courbe ACES filmique. Le bloom vise surtout les surfaces émissives.
- **Air et eau.** Brume volumétrique traversée par le soleil, quatre projecteurs et les éclairs de tir. Caustiques sur les surfaces des arènes humides. Réflexions planaires floutées selon la rugosité.
- **Qualité basse.** Brume volumétrique coupée, matières à 256 pixels.

La météo ne modifie jamais les règles.

## Animation, effets et son

- Chaque action a son geste : clips à images clés pour bipèdes et Xénomorphes (queue, mâchoire interne, course à quatre pattes), avec anticipation, contact et retour ; variantes selon l'arme, chutes, relevés, pas, blessures, regard vers l'action.
- Chaque arme a son départ, son trajet et son impact : canon à plasma avec triple visée, rafales, filet, acide, disque, onde. Traînées de mêlée, poussière, éclats, sang par espèce, traces au sol, ralenti et arrêt bref sur les temps forts.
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
| Chroniques Ripley, Predalien, Dutch | non chiffrées | matchs allongés, escorte de recrues | la cible restait hors d'atteinte |

La mesure d'origine (0 dépôt en 36 matchs) a été faite avec une IA encore défectueuse : elle ne prouve pas à elle seule que les valeurs de la bible sont mauvaises.

## Modèles

Les 66 profils, les 12 Stars, la Reine et les Facehuggers sont sculptés au lancement, sans fichier 3D.

- **Corps.** Muscles, carapaces et vêtements sont des volumes fondus entre eux puis maillés en une seule peau. Chaque sommet suit jusqu'à quatre os, pour des articulations souples.
- **Armures.** Elles sont moulées sur le corps, avec leurs joints. La résille des Yautja suit la peau.
- **Matières.** Pores, écailles, chitine, tissage, camouflage, rayures et éclats de peinture sont calculés par le shader. L'ombre des creux est cuite dans le modèle.
- **Niveaux de détail.** Trois par profil : environ 100 000 à 360 000 triangles en gros plan, 30 000 à 115 000 en jeu, 9 000 à 36 000 au loin. La qualité basse n'utilise jamais le premier.
- **Chargement.** La sculpture tourne dans des Workers. Le match attend au plus 6 secondes ; les modèles non prêts apparaissent ensuite, puis les gros plans.

## Vestiaire

34 tenues et 40 armes de rechange, toutes gratuites, choisies par joueur en Ligue et par équipe en match rapide, avec essai en 3D. Elles ne changent que l'image : ni caractéristiques, ni jets, ni empreinte de match. Sept familles d'armes à feu ont leur propre effet de tir. L'ordinateur s'habille parfois. Le choix est gardé dans les reprises et les archives, et transmis en duel à distance après contrôle. La Reine et le Power Loader gardent leur silhouette.

## Mesures

Entre deux ordinateurs de même niveau, donc indicatives.

| Mesure | Résultat |
|---|---|
| Standard, 9 équipes, 96 matchs | 53 dépôts, 55 nuls (57 %), environ 4,6 mises hors combat par match |
| Victoires-nuls-défaites, 20 à 22 matchs par équipe | Ruche 9-9-3, Laboratoire 9-11-1, Synthétiques 6-12-4, Marines 3-9-9, Yautja 3-13-5, Entreprise 3-14-5, Bad Blood 3-12-7, Culte 3-13-5, Pénale 2-17-2 |

Les 36 missions, 18 contrats et 12 Chroniques sont gagnés au moins une fois en trois essais par l’ordinateur face à un adversaire passif (test automatique, sauf le contrat qui exige une reprise de balle). Face à l'adversaire prévu, une partie des missions reste perdue par l'ordinateur sur deux essais ; un mode récit abaisse le niveau adverse.

## Limites connues

- **Équilibrage non atteint.** Trop de nuls. La Ruche et le Laboratoire dominent, les Marines sont en retrait, avec les valeurs exactes de la bible. Express et tournoi n'ont pas été remesurés avec ces équipes. La cible de 45 à 55 % n'est pas atteinte. Il faut des parties humaines.
- **Pas de multijoueur en ligne classé.** Il demanderait un serveur faisant autorité, des comptes et un hébergement. Le duel à distance est amical : un joueur malveillant peut prévoir les tirages. Il a été testé entre deux onglets d'une même machine, pas entre deux réseaux. Certains routeurs bloqueront la liaison.
- Le nouveau rendu coûte plus cher : en rendu logiciel, l'image prend environ 1,5 fois plus de temps en qualité basse et 1,8 fois en haute, sur deux arènes mesurées sans joueurs. La résolution dynamique et le choix de qualité compensent.
- Performances mesurées seulement en rendu logiciel. Aucun essai sur carte graphique ou téléphone réel.
- Personnages, décors et sons sont procéduraux : pas de capture de mouvement, de doublage ni de textures peintes. Les visages humains restent génériques, y compris ceux des Stars.
- Préparer les modèles de deux équipes a pris 5 à 13 secondes sur la machine de test, avec un rendu logiciel qui occupait le même processeur. Durée inconnue sur téléphone.
- Vestiaire : pas testé en duel à distance réel, et deux des sept effets de tir seulement (flamme et roquette) ont été vus à l'écran.
- Interface et commentaire en français seulement.
- Le mode de fer décourage la triche mais ne l'empêche pas : la sauvegarde reste modifiable dans le navigateur.

## Organisation

`engine.js` règles déterministes (une partie = configuration + commandes) · `ai.js` · `career.js` ligue · `story.js` campagnes et Chroniques · `data.js` contenu · `scene.js` rendu · `arena.js` décors · `maps.js` matières · `looks.js` tenues et armes · `hub.js` bases · `models.js` corps et équipements · `sculpt.js` maillage des volumes, aussi exécuté en Worker · `units.js` personnages en jeu · `names.js` noms · `anim.js` gestes · `life.js` arènes vivantes · `fx.js` · `audio.js` · `voice.js` commentaire · `dev.js` panneau de test · `../sw.js` hors ligne · `board.js` vue de match · `net.js` duel à distance · `main.js` interface · `worker.js` calculs hors du fil principal.
