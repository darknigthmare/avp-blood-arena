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


## 9. Identité brutale : armes, blessures et gore
Exigence utilisateur : les deux modes sont des sports de combat sanglants, avec armes pour les personnages équipés et armes naturelles pour les espèces concernées. Le règlement brutal est le mode par défaut proposé ; le mode réglementé et le mode extrême restent des variantes. Le gore est fictionnel et désactivable sans modifier les règles.
- Arsenal USCM : pulse rifle, smartgun, shotgun, pistolet, lance-flammes, grenades et équipements de soutien selon profil et source. Yautja : wristblades, combistick, smart disc, netgun, plasmacaster, maul et variantes sourcées ; Bad Blood : arsenal adapté à leur identité. Xénomorphes : griffes, queue, mâchoire interne, bond, acide selon caste. Synthétiques : armes autorisées selon modèle. Weyland-Yutani : arsenal de sécurité, dispositifs de confinement. Colonie pénale : outils improvisés et équipement récupéré. Culte et laboratoire : capacités propres à leurs profils, originales si non sourcées.
- Chaque arme : identité source, propriétaire compatible, animation, portée de jeu, cadence, charge, recharge, coût, zone d'effet, dégâts sportifs, contre-jeu, règlement, VFX/SFX, état d'implémentation. Valeurs fictives équilibrées, pas de simulation balistique réelle.
- Contacts : plaquage, percussion, charge, projection, lutte pour le Nexus, interruption de passe, chute, désarmement, neutralisation. Dégâts localisés abstraits : tête, torse, bras, jambes, queue selon anatomie. États : indemne, blessé, ralenti, sonné, neutralisé, éliminé. Blessures affectent vitesse, contrôle et disponibilité ; substitutions et soins entre phases.
- Rendu gore : sang humain rouge, sang Yautja vert luminescent, acide xénomorphe, fluides synthétiques selon modèle ; impacts, traces persistantes, projections, armures endommagées, variantes de blessures, démembrements et animations d'élimination fictionnelles selon anatomie et règlement. Acide peut créer une zone dangereuse temporaire avec signal visuel. Pas de détails anatomiques réels nécessaires. Budget particules, pooling, nettoyage et options d'intensité.
- Finishers : animations spécifiques aux espèces, déclenchées uniquement dans les états admissibles ; durée courte, caméra optionnelle, possibilité de désactiver la cinématique. En temps réel le match continue ou s'arrête selon règlement, jamais de blocage global arbitraire.
- Règlements : réglementé (armes limitées, fautes, expulsions), brutal (armes de roster, sanctions sur certaines actions), extrême (arsenal étendu, éliminations persistantes pendant la rencontre). Le score Nexus reste central. Les règles de victoire par élimination sont réservées aux variantes explicitement prévues.
- Équilibre : ressources d'armes limitées, temps de récupération, protection temporaire à la remise en jeu, contre-jeu des armes à distance, substitutions, aucun verrouillage permanent. Les unités sans armes technologiques disposent de capacités naturelles ou d'outils de soutien.
- Tactique : actions d'arme avec PA, ligne de vue, portée, zones menacées, effets de statut, réactions et interception. Temps réel : commandes d'attaque distinctes des commandes sportives, visée assistée configurable, recharge, interruption et récupération, collisions et possession physique. Les deux moteurs partagent les IDs et descriptions, pas nécessairement les valeurs numériques.
- Tests : arme compatible avec porteur, consommation de ressources, application unique des dégâts, chute du Nexus, élimination et substitution, score indépendant du gore, désactivation des effets sans changement de simulation, limite de particules, lisibilité des équipes, absence de stun infini.
- Priorité : intégrer un arsenal minimal et les états de blessure dès P1, compléter les neuf factions en P2, finaliser les animations et effets sourcés en P3. Aucun de ces systèmes n'est déclaré implémenté par cette modification documentaire.


## 10. Combat sportif approfondi — proposition
### Identité des factions
Yautja : interception, duel, camouflage, honneur optionnel. Bad Blood : pression agressive et équipement modifié. Ruche : mobilité, coordination, attaques naturelles. USCM : formations et soutien armé. Weyland-Yutani : contrôle et confinement. Synthétiques : précision et maintenance. Colonie pénale : récupération et improvisation. Culte : soutien biologique et sabotage. Laboratoire noir : mutations originales ou sourcées. Engineers : extension à valider, puissance et biomécanique.
### Nexus et combat
États exclusifs du Nexus : libre, porté, en vol, contesté, hors jeu, marqué. Chaque transition est atomique. Un porteur neutralisé lâche le Nexus une seule fois ; une interception ne peut produire deux possesseurs. Les impacts peuvent dévier un Nexus libre selon le règlement. Les armes à deux mains nécessitent de lâcher le Nexus ou de passer à un équipement compatible ; armes montées et attaques naturelles utilisent des règles propres. Aucun tir ne compte comme but sans franchissement valide de la zone ou cage. Les finishers ne donnent pas de points sportifs sauf variante explicite.
### Arsenal et inventaire
Slots proposés : arme principale, secondaire, équipement, capacité naturelle, protection. Chaque profil déclare sockets, compatibilités, ressources, animations, restrictions de portage, cooldown et contre-jeu. Changement d'arme avec délai, interruption et feedback. Armes lâchées récupérables seulement si règlement et compatibilité autorisent ; aucune utilisation universelle des technologies. Équipement perdu, endommagé ou épuisé selon mode ; réapprovisionnement aux bancs ou phases autorisées. Les effets sportifs sont fictifs et indépendants des caractéristiques réelles.
### Blessures, élimination et terrain
Machine d'états : actif, blessé, sonné, au sol, hors jeu, évacué, éliminé. Blessures abstraites par zone anatomique avec modificateurs plafonnés. Récupération médicale, réparation synthétique, remplacement ou prothèse entre matchs selon espèce. Modes arcade : retour configurable ; carrière brutale : séquelles et pertes persistantes optionnelles. Corps et équipement au sol peuvent être décoratifs ou obstacles selon règle explicite. Traces de sang, acide, impacts, dégâts d'armure et terrain évolutif avec budget de rendu. Démembrements et finishers fictionnels via variantes d'assets, sans modifier la simulation si gore désactivé.
### Arbitres et spectacle
Arbitres humains, synthétiques ou drones selon stade ; signaux lisibles, sanctions cohérentes et journal des décisions. Règlement brutal autorise les armes homologuées ; extrême autorise davantage d'actions, mais garde les protections techniques contre blocages et abus. Entrées d'équipe, présentation des stars, foule réactive, ralentis, caméra de célébration, statistiques sportives et de combat distinctes. Les replays ne bloquent pas le jeu en ligne.
### Matrice de validation
Tests prioritaires : possession unique après élimination ; passe interrompue ; arme incompatible refusée ; changement d'arme pendant portage ; score simultané à neutralisation avec ordre déterministe ; substitution sans duplication ; persistance de blessure et réparation ; acide expirant ; sanctions reproductibles ; replay identique avec gore activé/désactivé ; IA capable de privilégier le score plutôt que les éliminations. Aucun de ces éléments n'est déclaré livré.


## 11. Roster sportif, postes et formations
Tous les rôles et valeurs de cette section sont des adaptations sportives proposées, non des faits de lore.
Postes : Striker (marque), Runner (transport), Blocker (protection), Hunter (interception), Guardian (zone), Gunner (soutien armé), Support (soins), Juggernaut (force), Saboteur (contrôle), Captain (coordination), Goalkeeper (cage uniquement). Un profil possède postes préférés et compatibles, jamais une obligation de symétrie anatomique.
### Roster candidat par faction
- Yautja : Young Blood runner, Jungle Hunter hunter, City Hunter striker, Scar polyvalent, Celtic blocker, Chopper soutien, Wolf hunter vétéran, Feral juggernaut, Elder capitaine. Vérifier chaque équipement par média ; les titres génériques ne sont pas des personnages nommés.
- Bad Blood : renégat, saboteur, chasseur lourd, sprinter, capitaine ; distinguer personnages sourcés et créations originales.
- Ruche : Drone support, Warrior blocker, Runner runner, Praetorian guardian, Queen format géant, Predalien hybride selon continuité, Crusher et Spitter selon média. Gabarits et capacités non interchangeables.
- USCM : rifleman, smartgunner, éclaireur, medic, ingénieur, officier ; candidats Hicks, Hudson, Vasquez, Drake, Apone, Frost, Dietrich selon source. Ne pas attribuer automatiquement un équipement absent du média.
- Weyland-Yutani : agent, opérateur, technicien, garde lourd, responsable de confinement. Synthétiques : Bishop, Ash, David, Walter, Working Joe, modèles de combat à sourcer ; distinguer individu et modèle.
- Colonie pénale : coursier, bagarreur, récupérateur, medic, meneur ; candidats de Fury 161 à vérifier. Culte et laboratoire noir : profils historiques à restaurer, nouvelles créations explicitement originales. Engineers : extension candidate, profils biomécaniques à vérifier.
### Formations
4v4 : 1-2-1 équilibré, 2-1-1 défensif, 1-1-2 offensif. 5v5 : 1-2-1-1, 2-2-1, 1-1-3. 7v7 : 2-3-2, 3-2-2, 2-2-3. 11v11 avec gardien : 1-4-4-2, 1-4-3-3, 1-3-5-2. Les nombres sont des slots fonctionnels, pas des coordonnées fixes. En portage, remplacer gardien par défenseur de zone. IA réaffecte les rôles après blessure, expulsion ou élimination ; jamais de joueur fantôme.
### Recrutement et progression
Fiche joueur : ID stable, entité de référence, continuité, faction, caste/modèle, gabarit, postes, équipement autorisé, capacités, statistiques sportives par moteur, coût, limite, état de santé, fatigue, expérience, réputation, droits et provenance. Budget et plafond de profils lourds configurables ; héros uniques par équipe sauf mode miroir explicite. Progression par expérience sportive et combat séparées ; aucun avantage payant. Réserves, remplacements, recrutement, transferts et récupération entre rencontres. Ruche recrute par caste ; Yautja par clan et rang ; synthétiques par modèle et maintenance ; humains par contrat. Ces économies sont originales.
### Animation et tests
Chaque poste et gabarit doit avoir locomotion, réception, portage, passe, tir, contact, chute, récupération, attaque équipée, célébration et états de blessure. Rejet des combinaisons incompatibles, contrôle du budget, validation des formations, réaffectation IA après perte, remplacements sans duplication, conservation des sauvegardes. Roster historique non restauré ; candidats non certifiés jouables.


## 12. Fédération obligatoire Alien_Base / Yautja_Base
Instruction utilisateur du 18 décembre : utiliser les deux dépôts guides pour toutes les passes suivantes. Sources réellement lues : Alien_base README blob d405c5a, contrat Blood Arena v2 blob 0a56008 ; Yautja_Base README blob 94341e2, docs/INTEGRATION.md blob 9cbfda6, docs/PROJECT_LINKS.md blob 0649afc. Les chiffres sont ceux des documents, pas un recomptage.
Alien_base : référentiel privé, 652 identités dont 158 cartes, 1679 correspondances, 494 notices hors TCG ; pont Blood Arena existant 7 liens / 11 non résolus. Yautja_Base : 1275 notices, 183 œuvres, 224 sources, 130 correspondances projet, 33 liens Alien_base, 0 actif visuel certifié 1:1. Blood Arena absent des quatre consommateurs initiaux documentés de Yautja_Base.
### Autorité et déduplication
Alien_base pilote Alien, castes, synthétiques, USCM, organisations et technologies Alien ; Yautja_Base pilote chasseurs, armes, équipements, culture et variantes Predator. Pour AVP partagé, conserver les deux IDs avec relation qualifiée (same_identity, variant_of, equipment_family, unresolved) et preuve ; jamais fusionner par nom seul. Blood Arena reste propriétaire des stats, rôles, règles sportives, sauvegardes et créations locales. Ne pas importer une fiche privée brute dans le jeu public ; uniquement exports publics approuvés.
### Première file de références Yautja vérifiées dans PROJECT_LINKS
| Candidat sportif | ID documentaire existant | Statut source |
|---|---|---|
| Jungle Hunter | yautja-film-jungle-hunter | partial |
| City Hunter | yautja-film-city-hunter | verified |
| Greyback | yautja-film-elder | verified |
| Scar | yautja-film-scar | partial |
| Celtic | yautja-film-celtic | partial |
| Chopper | yautja-film-chopper | partial |
| Wolf | yautja-film-wolf | partial |
| Feral | yautja-film-feral | partial |
| Berserker | yautja-film-berserker | partial |
| Dek | yautja-film-dek | verified |
| Kwei | yautja-film-kwei | partial |
| Scarface | yautja-game-concrete-scarface | verified |
| Alpha PHG | yautja-game-phg-class-alpha | verified |
| Samurai PHG | yautja-game-phg-class-samurai | verified |
| Viking PHG | yautja-game-phg-class-viking | verified |
| Ahab | yautja-print-ahab | verified |
| Enforcer | yautja-print-enforcer | verified |
| Bad Blood BD | yautja-print-bad-blood | verified |
| Machiko | yautja-print-machiko | verified |
Ces 19 références sont des candidats, pas des liens runtime ni des personnages livrés. Machiko est à traiter comme humaine équipée selon source, non comme espèce Yautja.
Arsenal candidat avec IDs existants : yautja-film-wristblades-1987, yautja-film-plasmacaster-1987, yautja-film-combistick-p2, yautja-film-smart-disc-p2, yautja-film-netgun, yautja-film-dual-plasmacasters-wolf, yautja-film-shield-prey, yautja-film-boltgun-prey, yautja-game-phg-katana, yautja-game-phg-alpha-sickle, yautja-game-phg-battle-axe, yautja-game-phg-war-club, yautja-game-phg-yautja-bow. Ne pas attribuer automatiquement ces armes à tous les chasseurs.
### Pipeline à réaliser
1. Préserver les 18 profils historiques et leurs 7 liens existants. Examiner les 11 non résolus sans fabriquer de correspondance.
2. Proposer un consommateur avp-blood-arena dans Yautja_Base via PR distincte, puis générer un snapshot yautja-base/snapshot-v1 épinglé à un commit et vérifié par dataset_sha256. Ne pas prétendre que la commande --consumer avp-blood-arena fonctionne avant création du consommateur.
3. Conserver les exports Alien_base existants et utiliser les scripts export-blood-arena-public.mjs et export-blood-arena-registry.mjs après validation privée. Exclure les cartes TCG du registre hors TCG.
4. Adaptateur local en lecture seule : resolveLocal, recherche par ID, variantes et statut ; manifeste source/commit/hash/date, delta d'IDs, aucun écrasement des saves. Codex distingue Alien, Yautja, AVP partagé, original, recherche, jouable et fidélité visuelle.
5. Pour chaque asset : vérifier œuvre, modèle, équipement, références visuelles, droits, animation, validation 1:1 séparée. Réutiliser les assets des autres jeux seulement après contrôle de provenance, compatibilité et droits.
6. Tests : offline, ID inconnu, doublons, relation ambiguë, absence de secrets, compatibilité des saves, aucun déblocage implicite, intégrité des exports et séparation stats sportives/canon.
Cette passe documente le contrat et les références candidates ; aucun snapshot nouveau, consommateur central, asset ou runtime n'a été installé. Les deux bases centrales restent inchangées.


## 13. Gabarits anatomiques et variantes par média
Sources guides consultées : Alien_base audits Survivor v0.80 et v0.81 ; Yautja_Base PROJECT_LINKS (section 12). Les recherches privées restent privées ; les candidats publics ci-dessous sont des propositions sportives, non un export du corpus privé.
Gabarits proposés : humain standard/lourd, synthétique, Yautja classique/Super/Feral/augmenté, Xéno bipède/quadrupède/lourd/géant/hybride, Engineer. Chaque gabarit possède capsule et volumes de contact, centre de masse, hauteur de portage, sockets, locomotion, animation de réception/passe/tir, réactions aux blessures et limites de terrain. Ne pas redimensionner un modèle standard pour simuler une caste distincte.
Candidats par média : AVP Capcom 1994 Chrysalis (blocker), Razor Claws (hunter), Arachnoid (runner), Defender (guardian), Smasher (juggernaut), Royal Guard (guardian lourd). AVP Evolution Berserker-Alien adulte (lourd), distinct du Predalien AVP-R. Armageddon : formes volantes, hexapodes, quadrupèdes à épines et boss géants à vérifier individuellement avant sélection ; formats spéciaux pour vol et géants. Figurines Kenner/NECA : variantes de design séparées de leurs inspirations ; pas de fusion Arachnoid/Arachnid ni de promotion d'une palette en caste. Facehuggers et chestbursters : événements ou capacités de formats spéciaux plutôt que joueurs adultes standard.
Yautja : distinguer film, classe PHG, individu de BD et preset original ; gabarits séparés lorsque proportions incompatibles. Les armes et masques doivent respecter sockets et articulation propres au modèle.
Production : fiche morphologique avec vues face/dos/profils/3-4/dessus, silhouette, proportions relatives, composants, pivots, rig, hitboxes, variantes de dégâts, locomotion, portage et contact. 2D huit directions et atlas par gabarit ; 3D rig spécifique, LOD et animations adaptées. Les contacts multi-gabarits utilisent points d'ancrage compatibles et transitions de secours, sans téléportation. Le gore est une couche visuelle dissociée de l'état de simulation.
Règles : budget de masse et nombre de lourds, restrictions de vol et plafond, zones de marque accessibles à tous les gabarits admis, collision avec obstacles, caméra adaptative. QA : aucune traversée de terrain, aucune possession double, aucun socket flottant, aucune animation humanoïde forcée sur quadrupède, validation de la variante exacte par média et droits avant publication. Aucun modèle ou profil supplémentaire livré.


## 14. Stades, pièges et level design
Guide consulté : Yautja_Base catalog/location.md lignes 1–100. Références existantes : yautja-film-pyramid-avp (verified), yautja-film-kok-arena (partial), yautja-film-game-preserve-planet (verified), yautja-film-jungle-1987 (verified), yautja-film-great-plains-prey (verified), yautja-film-gunnison (verified), yautja-film-los-angeles-1997 (verified), yautja-film-bouvetoya (partial). Les stades sportifs sont des adaptations originales, non des lieux sportifs attestés. Alien_base reste guide obligatoire pour Hadley's Hope, Fury 161, Sulaco, Sevastopol, ruche et installations WY ; IDs exacts à résoudre avant import.
### Variantes de terrain
Pyramide : parois mobiles et portes ; arène Killer of Killers : combat rituel et tribunes adaptées ; planète de chasse : relief et couvert ; jungle : végétation et visibilité ; grandes plaines : terrain ouvert ; Gunnison : rues et bâtiments ; Los Angeles : cour urbaine et accès verticaux ; Bouvetoya : neige et visibilité. Hadley's Hope : corridors et sas ; Fury 161 : passerelles et fonderie ; Sulaco : hangar ; Sevastopol : maintenance et portes ; ruche : résine et parois ; laboratoire WY : confinement. Toutes les mécaniques sportives sont proposées et non des assertions de lore.
### Contrat de stade
ID local, IDs de référence, édition, dimensions de jeu, gabarits admis, zones de score, spawns, bancs, obstacles, navmesh, surfaces, visibilité, éclairage, dangers, caméras, audio, assets et droits. Trois variantes : compétition symétrique sans aléa, brutal avec dangers annoncés, extrême avec terrain évolutif. Le mode tactique convertit les volumes en cases et zones ; le temps réel utilise collisions et navigation continues. Aucun obstacle ne doit bloquer toutes les routes vers le but.
### Dangers et pièges fictionnels
Portes mobiles, plateformes, zones de résine, flaques acides temporaires, fumée, éclairage dégradé, pièges Yautja homologués, dispositifs de confinement et obstacles destructibles. Chaque danger a état inactif/annoncé/actif/récupération, durée, zone, contre-jeu, limite de cumul, signal sonore et visuel, règle de possession. Pas de dégâts pendant introduction, remise en jeu protégée ou pause. Événements de stade séparés des capacités des joueurs ; seed et journal pour replay. Destruction cosmétique séparée de collision. Nettoyage configurable entre périodes.
### Production et validation
Plan de référence, vues et matériaux sourcés, plan sportif original, kit modulaire 2D/3D, textures, collisions, éclairage, VFX/SFX, tribunes, tunnel, bancs, infirmerie, caméras de replay, variantes météo. Tests : chemins valides pour chaque gabarit, spawns libres, aucune porte bloquant définitivement le Nexus, score accessible, dangers annoncés, IA capable de contourner, replay déterministe, performance et accessibilité. Aucun stade ni asset livré par cette passe.


## 15. IA sportive et combattante
Proposition de conception ; les comportements diégétiques devront être rapprochés des fiches Alien_base et Yautja_Base avant homologation. Aucun nouvel attribut canonique n'est affirmé.
Architecture : perception locale avec visibilité, mémoire temporaire et informations d'équipe autorisées ; blackboard par équipe ; directeur tactique assignant rôles et zones ; utility AI individuelle ; navigation continue en temps réel, BFS/coût de cases en tactique. Décisions à fréquence configurable, simulation fixe, RNG seedé. Aucun accès omniscient aux adversaires camouflés. Détection selon capacités et règlement.
Priorités : score, protection du Nexus, interception, couverture, soutien, combat, survie. Évaluer gain sportif, risque, fatigue, disponibilité d'arme, distance et rôle ; pénaliser regroupement inutile et répétition. Porteur choisit progression, passe, tir ou protection ; non-porteurs créent des lignes de passe ; défenseurs couvrent zones et trajectoires ; soutien médical intervient selon fenêtre sûre. Après perte d'un joueur, réassigner les rôles et conserver les voies de score.
Profils sportifs originaux : Yautja duel et interception ; Bad Blood pression agressive ; ruche coordination et mobilité ; USCM couverture et formations ; WY contrôle de zone ; synthétiques précision et maintenance ; pénal improvisation ; culte soutien ; laboratoire expérimental ; Engineers puissance et contrôle. Ne pas traiter ces profils comme comportements universels du lore. Les individus et castes peuvent avoir exceptions.
Coaching : pressing bas/moyen/haut, largeur, profondeur, rythme, priorité possession/contre/attaque, agressivité, économie de ressources, substitution. Ordres rapides et plan de match. Difficulté par horizon de décision, délai de réaction, précision et coopération, sans bonus cachés de dégâts ou lecture d'inputs. En tactique, planification de PA, passes, capacités individuelles, coût d'exposition et risque d'interception ; corriger l'IA gloutonne actuelle après tests.
Personnalités originales : discipliné, opportuniste, protecteur, agressif, prudent, vedette ; effets bornés et désactivables en classé. Aucune personnalité canonique attribuée sans source.
QA : scénarios possession/perte, score en retard, infériorité, obstacle dynamique, porteur camouflé, arme épuisée, joueur blessé, temps écoulé ; mesurer taux de passes, tirs, buts, regroupement, blocages, temps de décision et performance. Tests de non-omniscience, replay, absence de triche et diversité de stratégies. Critère MVP : match complet IA contre IA et humain contre IA sans blocage, avec passes et buts observables. Aucun moteur IA livré par cette passe.
