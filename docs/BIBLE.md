# AVP Blood Arena — Bible de référence et audit du 18 décembre 2026

Statut : spécification proposée, pas une livraison de gameplay. Le sport Nexus est une création fan-game, non canonique. Les références AVP doivent être fidèles à leur média et les règles sportives clairement distinguées.

## 1. Audit statique de main
Sources consultées : README.md (a302fb8), game.js (82c50f7), package.json (39dd12e), data/blood-arena.profiles.json (3f6e485). Aucun test exécuté ni déploiement vérifié.
- Moteur Canvas 2D, grille 24×14, 4 unités par camp, 2 PA par unité, 16 manches maximum, premier à 3 buts, Nexus au centre, zones de marque, obstacles, déplacement BFS orthogonal, dégâts déterministes, armure, étourdissement, retour après deux tours de camp, passe instantanée à portée Manhattan 7, IA locale ou deux joueurs.
- Neuf factions : USCM, ruche, clan Yautja, Weyland-Yutani, Bad Blood, synthétiques, colonie pénale, culte de la ruche, laboratoire noir. Trois factions utilisent des profils de secours. Les 18 profils JSON comprennent 4 extraits historiques vérifiés et 14 reconstructions. Le roster répète les profils disponibles, sans respecter coût ni limite.
- Les capacités sont stockées mais le dispatch special utilise surtout la faction, pas les capacités individuelles. Agilité, technique, passifs et coût ne sont pas réellement exploités dans les fonctions de match examinées. La passe ne vérifie ni obstacle ni interception. IA gloutonne : avance vers Nexus/porteur/but, sans vraie stratégie collective ni passes. Visuels : formes géométriques, pas de sprites fidèles. Sauvegarde locale : matchs et victoires.
- Risques à reproduire : après but IA, resetKickoff change le camp pendant aiTurn, puis endTurn peut incrémenter la manche et réappliquer les retours ; retour d'une unité sur case occupée ; action asynchrone d'une ancienne partie ; soins complets à chaque but ; match nul possible. Ajouter tests avant correction.
- Codex : 68 entités snapshot, 158 cartes TCG, 129 dossiers d'armes à vérifier, 494 notices supplémentaires dans registre unifié selon README. 7 correspondances roster, 11 sans preuve. Ne pas additionner ces collections comme unités uniques.
- npm test déclare vérifications syntaxe, références, DOM, unification, registre et restauration ; résultats non exécutés.
- Historique : v0.30 ZIP et v0.36 HTML intégral manquants dans le dépôt selon README. Sept planches, collections, trois campagnes, neuf modes historiques non restaurés. Ne pas inventer leurs noms ni présenter la reconstruction comme originale.

## 2. Vision produit
Deux moteurs parallèles : TACTICAL (héritage Blood Bowl) et REALTIME (PES, Speedball 2, Mutant League Football, Mario Strikers, Rocket League pour lisibilité et rythme). Inspirations fonctionnelles, aucun actif ou code repris. Menu commun : match rapide, circuit, carrière, tournoi, entraînement, codex, atelier, options. Les modes historiques seront réconciliés après récupération. Aucun remplacement du moteur existant.
Sport central : transporter, passer ou propulser le Nexus dans une zone adverse. Combat sert la possession et le placement ; éliminer tous les adversaires ne remplace pas automatiquement le score. Trois règlements proposés : sport réglementé, brutal, arène sans restrictions sportives. Chaque règlement a sa propre table de sanctions et son classement.

## 3. Temps réel — règles proposées
MVP 4v4, extension 5v5, 7v7, 11v11 selon taille de terrain et performance. Deux périodes de 4 minutes configurables, chronomètre, remise en jeu après but, prolongation et duel de départage optionnels. Mode portage (franchir zone) et mode but (tir dans cage) distincts ; gardien uniquement dans le second. Nexus physique : position, vitesse, rebond, friction, possession contestée, interception, trajectoire aérienne, sortie, remise en jeu. États match : lobby, introduction, engagement, jeu, arrêt, but, mi-temps, fin, résultats. Pas de soin complet automatique en ligue ; règle arcade optionnelle.
Contrôle direct : déplacement analogique, sprint, passe courte, passe en profondeur, passe lobée, tir chargé, protection, esquive, tacle, changement de joueur, appel de soutien, capacité 1/2. Sans ballon : pressing, interception, marquage, couverture, changement de joueur. Assistance configurable manuelle/semi/auto ; clavier, manette remappable, tactile. Caméra TV latérale 2.5D, zoom dynamique, radar, caméra tactique, replay ; caméra 3D ultérieure. Aucun contrôle ne doit dépendre d'une animation cosmétique.
IA : rôle porteur, soutien, défenseur, intercepteur, gardien, bloqueur ; formations 1-2-1, 2-1-1, 1-1-2 en 4v4 ; transition attaque/défense, occupation d'espace, anticipation de trajectoire, fatigue, changement de stratégie selon score. Difficulté par qualité décisionnelle, pas bonus invisibles.
Physique : collisions capsule, masse, inertie, accélération, récupération, priorité d'interception, fenêtres de contact, résistance au renversement, stamina. Capacités avec télégraphie, portée, coût, recharge, contre-jeu, immunités et règles de possession. Pas de stun permanent ni camouflage illisible.
HUD : score, temps, possession, joueur actif, endurance, recharge, mini-carte, sanctions, changements. Accessibilité : contraste, motifs par équipe, réduction flash/caméra, sous-titres, remappage, gore désactivable, difficulté et vitesse d'entraînement.

## 4. Factions et roster
Les profils ci-dessous sont des rôles sportifs proposés, pas des statistiques canoniques.
| Faction | Rôles | Signature / contre-jeu |
|---|---|---|
| USCM | éclaireur, porteur, défenseur, medic, soutien lourd | détecteur, fumée, coordination / endurance limitée |
| Ruche | Drone, Warrior, Runner, Praetorian, Queen en format spécial | bond, queue, mobilité verticale / restrictions portage et zones |
| Yautja | Young Blood, chasseur, vétéran, élite, gardien | camouflage, filet, bond / énergie, révélation, recharge |
| Weyland-Yutani | sécurité, opérateur, technicien, lourd | drones, boucliers / ressources limitées |
| Bad Blood | sprinter, brutal, saboteur, renégat | agressivité / sanctions et récupération |
| Synthétiques | Bishop-type, Working Joe, modèles de combat selon source | précision, stabilité / surcharge et maintenance |
| Colonie pénale | coursier, bagarreur, récupérateur, medic, meneur | improvisation / protection faible |
| Culte | gardien, voix, opérateur résine | contrôle de zone / mobilité limitée |
| Laboratoire noir | variantes expérimentales explicitement sourcées ou originales | mutations / instabilité et coût |
Extensions candidates : Engineers, hybrides Predalien, factions humaines historiques ; validation de source et équilibre avant ajout. Personnages nommés candidats : Dutch, Ripley, Hicks, Vasquez, Bishop, Scar, Celtic, Chopper, Wolf, Jungle Hunter, City Hunter, Feral. Pas de confusion entre personnage, espèce, caste, skin et rôle sportif. Les personnages nommés ne deviennent pas automatiquement jouables.
Stats partagées : mobilité, force, agilité, technique, armure, PV ; temps réel ajoute accélération, vitesse, endurance, contrôle Nexus, précision passe/tir, stabilité, récupération. Tables de conversion versionnées et distinctes ; budget et limites de roster validés avant match. Équipement cosmétique séparé des avantages.

## 5. Fidélité 1:1 et assets
Chaque asset : ID Alien_base/Yautja Base si disponible, média/édition, scène ou référence, vues face/profil/dos, dimensions et proportions relatives, palette, matériaux, équipement, état, droits, statut de validation, hash, version. Canon par continuité, adaptation sportive, original séparés. Pas de doublons ni d'import automatique des cartes TCG en joueurs.
Yautja : anatomie, mandibules, dreads, biomask, armure, wristblades, combistick, filet, plasmacaster, camouflage, sang bioluminescent, sons et visions ; équipement de match adapté sans altérer la fiche canon.
Xénomorphes : crâne, tubes dorsaux selon caste, queue articulée, mains, locomotion, mâchoire interne, résine, sang acide, silhouettes distinctes ; locomotion mur/plafond seulement dans arènes autorisées. Nexus porté par mains, dispositif ou queue selon animation et règle.
Humains : armures et uniformes USCM, équipements Weyland-Yutani, combinaisons pénales, détecteur, accessoires ; synthétiques : apparence et fluides selon modèle. Engineers : proportions, combinaison et technologie à vérifier.
Pipeline 2D : sprites directionnels 8 directions, atlas, pivots, hitboxes, ombres, overlays équipement, variantes de dégâts. Pipeline 3D : modèle riggé, LOD, PBR, collisions, sockets, animations retargetées avec validation anatomique. Animations : idle, marche, sprint, pivot, freinage, réception, passe, tir, esquive, tacle, chute, récupération, capacité, célébration, défaite, entrée, sortie, blessure. VFX/SFX : impact, Nexus, acidité, camouflage, HUD, ambiance et foule. Validation multi-vues et vidéo comparative ; aucun placeholder marqué final. Utiliser uniquement des ressources autorisées.
Arènes candidates : Hadley's Hope, Fury 161, Sulaco, pyramide antarctique AVP, jungle, ville Predator 2, vaisseau Yautja, monde natal, ruche, laboratoire WY, arène Engineer. Les terrains sportifs sont adaptations originales ; architecture et matériaux référencés. Variantes : obstacles, portes, zones de résine, éclairage, météo, gravité optionnelle, dangers télégraphiés. Mode compétitif symétrique sans danger aléatoire. Vestiaires, bancs, tunnel, tribunes, arbitres, tableau de score, replay.

## 6. Modes et progression proposés
Match rapide, entraînement libre et défis de passes/tacles, championnat saisonnier, coupe à élimination, carrière entraîneur, carrière joueur, circuit interplanétaire, défis scénarisés, survie sportive, coop locale, versus local, online classé/non classé ultérieur. Formats alternatifs : capture Nexus, multi-Nexus, roi de zone, relais, duel, arène asymétrique. Ne pas les confondre avec les neuf modes historiques.
Carrière : recrutement, budget, contrats, fatigue, blessures, entraînement, réputation, transferts, calendrier, classement, statistiques, trophées, personnalisation équipe, stade, maillots/armures, sponsors fictifs. Factions ont économies et vocabulaire propres. Progression cosmétique et compétitive séparées, pas de pay-to-win. Sauvegardes versionnées, migration sans écraser historique, résultats distincts par mode. Campagnes originales candidates : circuit colonial, rite Yautja, expansion de ruche ; ne pas prétendre restaurer les trois anciennes.

## 7. Architecture cible
Conserver game.js en legacy jusqu'aux tests de régression. Modules proposés : shared/catalog, shared/rules, shared/roster, shared/save, tactical, realtime/simulation, realtime/input, realtime/ai, realtime/render, realtime/replay, ui. Boucle simulation fixe 60 Hz, rendu interpolé, unités monde indépendantes pixels, RNG seedé pour événements, journal d'événements, replay versionné. Web Canvas 2D/2.5D d'abord ; 3D optionnelle après prototype mesuré. Online ultérieur : serveur autoritaire, validation commandes, snapshots, interpolation, prédiction/réconciliation, reconnexion, anti-triche et séparation des sauvegardes. Aucun secret privé côté client.
Tests : possession unique, score unique, collision, sortie, interception, pause, fin de match, changement de joueur, cooldown, respawn sans chevauchement, arrêt IA ancienne partie, roster budget/limite, migration, déterminisme replay, accessibilité et manette. Cible 60 FPS sur machine de référence à définir, mesurer p95 frame time et input latency ; tester mobile et desktop. CI npm test + tests simulation + navigateur, preview avant publication.

## 8. Roadmap et critères de sortie
P0 : inventaire exhaustif dépôt/PR/archives, récupération v0.30/v0.36, hash, sauvegarde et test original ; audit droits ; tests des risques legacy. Bloqué si octets historiques indisponibles.
P1 : règles et roster communs, menu double mode, prototype realtime 4v4 avec deux factions, mouvement, Nexus physique, passe, tacle, score, IA, manette. Critère : match complet sans blocage et sans régression tactique.
P2 : neuf factions, capacités individuelles, formations, sanctions, trois terrains, HUD, entraînement, équilibre. Critère : toutes capacités ont tests et contre-jeu, aucune fiche provisoire présentée comme canon.
P3 : sprites/animations et SFX sourcés, arènes fidèles, carrière, ligue, sauvegardes, replay, restauration historique si possible. Critère : matrice fidélité par asset et validation visuelle.
P4 : formats élargis, 3D, online, matchmaking, performance et accessibilité. Critère : tests réseau, mesures et validation humaine.
Statuts par item : documenté / référencé / prototype / implémenté / testé / fidélité validée / publié. Aucun passage automatique. Cette bible est une base de travail et doit être réconciliée avec la bible historique si retrouvée.
