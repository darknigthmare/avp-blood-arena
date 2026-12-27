# AVP : Blood Arena, Nexus League — état du jeu

Jeu 3D dans `nexus/`, sans compilation ni serveur applicatif : modules ES et Three.js 0.188 embarqué (licence MIT, `nexus/vendor/LICENSE`).
Lancer : `npx serve .` à la racine, puis `/nexus/`. Vérifier : `npm test`.

## Univers

Fan game non officiel, gratuit. Le jeu reprend les équipes, profils et Stars de la [bible](BIBLE_JEU.md) : Colonial Marines, Ruche Xénomorphe, Clan Yautja, Sécurité d'entreprise, Chasseurs Bad Blood, Collectif synthétique, Ligue pénale, Culte du Circuit Noir et Laboratoire aberrant ; 66 profils, 12 Stars, 12 arènes. `nexus/tests/bible.test.mjs` relit les fichiers de la bible et compare noms, coûts, limites, caractéristiques et actions.

Alien, Predator, leurs créatures et leurs personnages appartiennent à leurs ayants droit, qui n'ont pas validé ce projet. Le menu et le générique le disent. Armures, créatures, armes, animations, sons et musique sont fabriqués par le code du dépôt ; les corps humains partent de MakeHuman (licence CC0). Aucun fichier ne vient d'un film ou d'un autre jeu. Les visages des Stars humaines sont génériques.

La relance 0.1 à la racine et la bible restent inchangées, à un lien près.

## Ce qui est jouable

- **Match** 7 contre 7 sur 24 × 14 : tirage au sort, remplacements à chaque mise en place, activations alternées, points d'action, passes et interceptions, plaquages, tirs, couverts, énergie, sang acide, pièges, sentinelles, Élan, équipement.
- **Hauteur** : passerelles et rampes sur quatre arènes, escalade pour les Xénomorphes, chute, tir plongeant, Nexus toujours au sol.
- **Effectifs** : 10 à 12 joueurs pour 1 000 points, 7 sur le terrain ; l'effectif adverse se consulte avant le match.
- **Aperçu avant action** : chances, coût et risques affichés avant de confirmer.
- **Formats** : Nexus d'or, Dernier camp debout, standard, express (terrain de 18 cases, 2 × 4 rounds), tournoi (deux paires de prolongations, dépôts à trois contre trois, tirage enregistré).
- **Carnage** : un danger propre à chacune des 12 arènes, annoncé un round avant ; la Reine et les Facehuggers. Réglable séparément, jamais actif en ligue. Le Laboratoire aberrant ne joue qu'en Carnage : en match rapide, il active les dalles si rien n'est choisi.
- **Facehuggers** : jetons à 1 PV qui avancent en fin de round, étreignent un hôte valable et l'entravent. Le Carrier en pose dans les scénarios.
- **Ligue** : 8 clubs, phases finales sans égalité possible, confrontation directe au classement, expérience, blessures, équipement, contrats, visiteurs, archives rejouables, budget de retenue à l'intersaison. Chaque joueur a une origine, une motivation et une aptitude ; un vétéran peut rejoindre l'encadrement. Emblème et couleur du club, aide aux clubs mal classés, candidats nommés, talents aux coûts de la bible, plafond de 6 points d'expérience par match, second club, mode de fer où l'abandon vaut forfait (3 à 0, sans recette).
- **Palmarès** : cumul local par faction, bilan des saisons, mur des anciens, générique.
- **Formations** : une mise en place enregistrée par faction, retournée selon le côté joué.
- **Trois campagnes** de 12 missions, 6 contrats, 3 décisions et 3 fins chacune, avec une base 3D (transport colonial, enclave Yautja, ruche) dont les quatre zones s'équipent à vue. Les rivaux se souviennent des rencontres passées ; secteurs sombres éclairés par un drone ; la Reine conclut trois finales. Objectifs : relais, cage, archives, évacuation, cible désignée, Reine, survie.
- **Chroniques** : 12 matchs, contre chacune des 12 Stars ; les battre les débloque en match rapide, sauf Ripley en Power Loader et le Predalien, réservés aux scénarios comme le demande la bible.
- **Duel à distance** : deux navigateurs reliés par WebRTC, codes échangés à la main, commandes validées et comparées des deux côtés.
- **Codex** consultable, et export proposé si le navigateur refuse la sauvegarde.
- **Classé en ligne** : un serveur arbitre le match, tire les dés et tient l'horloge ; compte par pseudo, file d'attente, cote et classement. Il faut un serveur lancé quelque part : voir « Serveur du classé ».
- **Français et anglais** : interface, codex, récit et commentaire. Le choix est dans les options.
- **Règlement `nexus-5`**. Les archives `nexus-3` et `nexus-4` se rejouent avec leurs propres règles.
- Contre l'ordinateur (3 niveaux) ou à deux sur le même écran, conseil à la demande, journal, revoir le match.
- **Hors ligne** : le jeu s'installe comme une application et se relance sans réseau après une première visite.
- Souris, tactile, clavier, manette. Sauvegarde locale, reprise en plein match, export et import vérifiés. Une ancienne sauvegarde v1 garde le club et les options ; le match en cours et l'ancienne campagne sont abandonnés. Une sauvegarde v2 (anciennes factions) est convertie vers l'équipe correspondante ; campagnes et match en cours repartent de zéro.

## Rendu

HDR, MSAA, occlusion ambiante, rayons solaires, bloom, ombres, nuages volumétriques calculés par bandes, soleil, lune, étoiles et aurore, heure du jour, pluie, orage avec éclairs, neige, sable, braises, brume, vide orbital, grotte, sol mouillé avec réflexion planaire, paysage chargé par blocs autour de la caméra, trois niveaux de détail pour le paysage et les personnages, deux pour la foule, résolution dynamique, quatre qualités.

- **Matières.** Douze matières sont calculées par la carte graphique au démarrage : béton, tôle larmée, coque, acier, roche, sable, sous-bois, glace, résine, écorce, glyphes et pavés. Chacune fournit une carte de normales, de hauteur et d'occlusion, projetée sur trois axes. Le sol de chaque arène en mélange deux, avec un relief de parallaxe.
- **Lumière.** Ombres directionnelles douces, plus floues loin de l'objet qui les projette. Diffusion sous la peau, la résine et la chair. Liseré de Fresnel. Courbe ACES filmique. Le bloom vise surtout les surfaces émissives.
- **Ciel physique.** Diffusion atmosphérique de Rayleigh, de Mie et de l'ozone, calculée dans une petite carte refaite quand le soleil bouge. Elle colore aussi les lointains. La nuit, l'orbite et la caverne gardent leur ciel propre.
- **Albédo.** Douze cartes de teinte et de rugosité (rouille, mousse, feuilles, strates, givre) accompagnent les cartes de relief. En qualité Basse, seuls le sol et les personnages gardent leur albédo.
- **Rayons.** Le soleil et la lune percent les nuages et les décors. Les projecteurs portent des ombres qui découpent la brume : deux en Élevée, quatre en Ultra, aucune en dessous.
- **Projections.** Couronnes de gouttelettes sous la pluie, paquets de mer et embruns à Meridian, en plus du sang, de l'acide et des étincelles.
- **Instanciation.** Public, semis du décor lointain et traces au sol sont dessinés par lots.
- **Air et eau.** Brume volumétrique traversée par le soleil, quatre projecteurs et les éclairs de tir. Caustiques sur les surfaces des arènes humides. Réflexions planaires floutées selon la rugosité.
- **Qualité basse.** Brume volumétrique coupée, matières à 256 pixels.

La météo ne modifie jamais les règles.

## Animation, effets et son

- Chaque action a son geste : clips à images clés pour bipèdes et Xénomorphes (queue, mâchoire interne, course à quatre pattes), avec anticipation, contact et retour ; variantes selon l'arme, chutes, relevés, pas, blessures, regard vers l'action.
- Chaque arme a son départ, son trajet et son impact : canon à plasma avec triple visée, rafales, filet, acide, disque, onde. Traînées de mêlée, poussière, éclats, sang par espèce, traces au sol, ralenti et arrêt bref sur les temps forts.
- Les douze arènes vivent : drones, grue, vapeur, braseros, oiseaux, feuilles, embruns, tourbillons, navette, selon le lieu.
- Son entièrement synthétisé : réverbération par arène, machines, motifs de faction, foule, tension, pas selon le poids.
- Commentaire en français ou en anglais, sous-titré. La voix utilise seulement une voix de cette langue installée sur l'appareil ; sans elle, il reste les sous-titres.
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
| Esquive du porteur (`nexus-5`) | base commune | +40, sauf Xénomorphe : −10 | trois mi-temps sur quatre finissaient avec un porteur bloqué au milieu ; un Xénomorphe porte mal le Nexus |
| Tirs des Colonial Marines (`nexus-5`) | 2 par round | 4 par round | effectif le moins cher, 41 % des points sans cela |
| Élan de départ (`nexus-5`) | aucun | 1 par tranche de 60 points d'écart de valeur, 2 au plus | compense un effectif moins cher |
| Chroniques Ripley, Predalien, Dutch | non chiffrées | matchs allongés, escorte de recrues | la cible restait hors d'atteinte |

La mesure d'origine (0 dépôt en 36 matchs) a été faite avec une IA encore défectueuse : elle ne prouve pas à elle seule que les valeurs de la bible sont mauvaises.

## Serveur du classé

`node nexus/server/node.mjs [port] [fichier]` (Node 20 ou plus, aucune dépendance) sert le jeu et le classé sur le port 8090. Le classement est écrit dans le fichier indiqué.

- **Autorité.** `server/ranked.js` garde l'état du match et valide chaque commande avec le moteur du jeu. Le client n'envoie qu'une intention. Chaque commande reçoit un aléa neuf tiré par le serveur ; la graine n'est transmise qu'à la fin, avec l'archive rejouable.
- **Appariement.** Écart de cote de 100 au départ, élargi avec l'attente. Trois matchs par jour au plus entre deux mêmes comptes. Effectifs de départ imposés ; le Laboratoire aberrant est exclu.
- **Horloge.** Dix minutes de réserve, 6 secondes rendues par commande, 90 secondes au plus par décision. À zéro, ou en cas de forfait, le match est perdu.
- **Cote.** Elo : départ 1000, 40 points en jeu pendant dix matchs, puis 24.
- **Compte.** Un pseudo et une clé secrète gardée dans la sauvegarde ; le serveur n'en garde que l'empreinte. Ni courriel ni mot de passe : une sauvegarde perdue est un compte perdu.
- **Adresse.** Le jeu essaie la dernière adresse utilisée, celle de `<meta name="ranked">` dans `index.html`, puis le serveur qui héberge la page.

Le stockage tient en trois fonctions (`get`, `set` avec comparaison de version, `del`), à réécrire pour une base hébergée.

## Modèles

Les 79 personnages (66 profils, 12 Stars, la Reine), la foule, 44 armes, le Facehugger, les œufs et les crânes sont réalisés hors du jeu par l'[atelier](../tools/atelier/README.md), puis livrés dans `nexus/models/`.

- **Humains et Yautja.** Anatomie, visages, cheveux et vêtements de base MakeHuman (CC0), ajustés à chaque profil. Armures, casques, masques et équipement sont sculptés dessus.
- **Xénomorphes.** Sculptés en entier : crâne lisse ou à arêtes, côtes, tubes dorsaux, queue articulée, mâchoire. Chaque caste a ses proportions.
- **Armes.** Profils découpés avec rainures, vis, rails et lames biseautées. Une arme sert aussi bien d'équipement d'origine que de choix au Vestiaire.
- **Foule.** Trois spectateurs humains, instanciés, qui bougent et réagissent.
- **Matières.** Couches de couleur et de relief de 1024 px (peau, visage, toile, chitine, métal gravé, bois), complétées par le shader : pores, usure, pluie, camouflage. L'ombre des creux est cuite dans le modèle.
- **Niveaux de détail.** Trois par modèle. La qualité basse n'utilise jamais le premier.
- **Chargement.** Un fichier par personnage, chargé au besoin et gardé pour le hors-ligne. S'il manque, la sculpture en direct des versions précédentes prend le relais.
- Les queues et griffes de rechange et les pièces des tenues spéciales restent sculptés en direct.

## Vestiaire

34 tenues et 40 armes de rechange, toutes gratuites, choisies par joueur en Ligue et par équipe en match rapide, avec essai en 3D. Elles ne changent que l'image : ni caractéristiques, ni jets, ni empreinte de match. Sept familles d'armes à feu ont leur propre effet de tir. L'ordinateur s'habille parfois. Le choix est gardé dans les reprises et les archives, et transmis en duel à distance après contrôle. La Reine et le Power Loader gardent leur silhouette.

## Mesures

Entre deux ordinateurs de même niveau, donc indicatives.

| Mesure | Résultat |
|---|---|
| Standard, 9 équipes, 648 matchs, `nexus-5` | 1,12 dépôt par match, 38 % de nuls, 5,2 mises hors combat |
| Même mesure juste avant l’équilibrage, 144 matchs | 0,75 dépôt par match, 51 % de nuls |
| Express, 72 matchs | 0,78 dépôt par match, 46 % de nuls |
| Tournoi, 72 matchs | 1,08 dépôt par match, jamais de nul |
| Part des points gagnés (± 4 points) | Entreprise 58 %, Ruche 58 %, Bad Blood 53 %, Yautja 49 %, Culte 49 %, Laboratoire 48 %, Synthétiques 48 %, Marines 45 %, Pénale 43 % |
| Valeurs exactes de la bible, 36 matchs | 0,22 dépôt par match, 81 % de nuls |

Les 36 missions, 18 contrats et 12 Chroniques sont gagnés au moins une fois en trois essais par l’ordinateur face à un adversaire passif (test automatique, sauf le contrat qui exige une reprise de balle). Face à l'adversaire prévu, une partie des missions reste perdue par l'ordinateur sur deux essais ; un mode récit abaisse le niveau adverse.

## Limites connues

- **Équilibrage presque atteint.** Six équipes sur neuf sont entre 45 et 55 % ; l'Entreprise et la Ruche sont un peu au-dessus, la Ligue pénale un peu en dessous. Mesuré entre ordinateurs, au niveau Vétéran, par équipe et non pour chacune des 36 paires. Express et tournoi n'ont que 16 matchs par équipe : la Ligue pénale y paraît faible en tournoi (3 victoires sur 16). Un gros tiers des matchs finit encore nul. Il faut des parties humaines.
- **Classé non hébergé.** Le serveur est écrit et testé sur une seule machine : match complet, coups refusés, horloge, dix joueurs simultanés. Il n'a jamais tourné sur Internet, ni sous charge. Rien n'empêche un joueur d'ouvrir plusieurs comptes ou de se faire aider par un programme. Le serveur Node ne chiffre pas : placez-le derrière un proxy HTTPS.
- Le duel à distance est amical : un joueur malveillant peut prévoir les tirages. Il a été testé entre deux onglets d'une même machine, pas entre deux réseaux. Certains routeurs bloqueront la liaison.
- Le nouveau rendu coûte plus cher : en rendu logiciel, l'image prend environ 1,5 fois plus de temps en qualité basse et 1,8 fois en haute, sur deux arènes mesurées sans joueurs. La résolution dynamique et le choix de qualité compensent.
- Performances mesurées seulement en rendu logiciel. Aucun essai sur carte graphique ou téléphone réel.
- Pas de capture de mouvement ni de doublage. Les visages humains restent génériques, y compris ceux des Stars. Décors et sons sont procéduraux.
- Préparer les modèles de deux équipes a pris 5 à 13 secondes sur la machine de test, avec un rendu logiciel qui occupait le même processeur. Durée inconnue sur téléphone.
- Vestiaire : pas testé en duel à distance réel, et deux des sept effets de tir seulement (flamme et roquette) ont été vus à l'écran.
- Traduction anglaise faite sans relecture par un anglophone. Les noms propres des joueurs et les noms de clubs restent tels quels.
- Le mode de fer décourage la triche mais ne l'empêche pas : la sauvegarde reste modifiable dans le navigateur.

## Organisation

`engine.js` règles déterministes (une partie = configuration + commandes) · `ai.js` · `career.js` ligue · `story.js` campagnes et Chroniques · `data.js` contenu · `scene.js` rendu · `arena.js` décors · `maps.js` matières · `library.js` lecture des modèles de l'atelier · `stock.js` leur registre · `looks.js` tenues et armes · `hub.js` bases · `models.js` corps et équipements · `sculpt.js` maillage des volumes, aussi exécuté en Worker · `units.js` personnages en jeu · `names.js` noms · `anim.js` gestes · `life.js` arènes vivantes · `fx.js` · `audio.js` · `voice.js` commentaire · `dev.js` panneau de test · `../sw.js` hors ligne · `board.js` vue de match · `net.js` duel à distance · `ladder.js` client du classé · `i18n.js` et `en.js` anglais · `../server/` classé · `main.js` interface · `worker.js` calculs hors du fil principal.
