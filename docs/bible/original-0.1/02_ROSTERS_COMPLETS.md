# ROSTERS COMPLETS — BLOOD ARENA 0.1
**Statut : conception, aucun profil n’est présenté comme implémenté.** 9 équipes, 66 archétypes et 12 profils de Chroniques. Les quatre fiches de soutien en fin de document ne sont pas des joueurs supplémentaires. Chaque valeur est un point de départ non équilibré par playtest. Les références de média sont des directions documentaires et artistiques, pas la preuve que ce personnage a joué à Blood Arena.
## Lecture et règles communes
M = déplacement ; PV = santé ; F = force ; A = agilité ; T = technique ; AR = armure. Tous les joueurs capables de porter disposent des actions communes, y compris passe et dépôt. Les actions propres sont définies intégralement dans le catalogue. Les limites concernent l’effectif total ; sur le terrain un seul lourd et un seul leader. Les formes Xénomorphes ont le sang acide du GDD. Les Yautja ont une réserve d’énergie et accès au camouflage indiqué dans leur fiche. Les synthétiques ne sont pas affectés par l’action Intimidation.
Les catégories de silhouette, de spécialisation et de continuité ne sont pas interchangeables. Un Berserker de classe n’est pas automatiquement le personnage du film Predators. Un « Alpha » original ne remplace pas une Reine. Le Spitter et le Lurker doivent chacun garder la version visuelle du média choisi, sans hybride arbitraire.

# Colonial Marines

Ligne, circulation, tirs limités.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Auxiliaire colonial | 50 | 12 | 6/7/2/3/2/0 | standard |
| Fusilier Colonial Marine | 85 | 6 | 5/9/3/3/3/1 | standard |
| Relayeur de reconnaissance | 90 | 2 | 7/7/2/4/4/0 | standard |
| Sergent de ligne | 120 | 1 | 5/10/3/3/4/1 | standard |
| Smartgunner | 130 | 1 | 4/10/3/2/4/1 | standard |
| Breacher | 105 | 2 | 5/10/4/2/3/1 | standard |
| Infirmier de combat | 95 | 1 | 6/8/2/3/4/0 | standard |
| Ingénieur de combat | 100 | 1 | 5/9/2/3/5/1 | standard |
| Éclaireur au détecteur | 100 | 1 | 6/8/2/4/4/0 | standard |
| Synthétique de soutien | 150 | 1 | 5/12/4/2/4/2 | standard |

## Auxiliaire colonial

**Identifiant :** `uscm_recruit`. **Fonction :** Occupe une ligne et protège le budget des réserves.

**Composition :** line ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Pansement de fortune (`self_patch` ; 1 PA).

Pansement de fortune : Rend 2 PV à soi-même si humain, une fois par match ; ne retire aucune entrave. Charges : 1 par match.

**Passif :** Aucun passif supplémentaire ; traits d’espèce et règles communes uniquement.

**Contre-jeu :** Pression de contact ; aucun gros tir ni armure.

**Référence et continuité :** Spécialisation originale de Blood Arena ; vocabulaire Colonial Marines.

## Fusilier Colonial Marine

**Identifiant :** `uscm_rifle`. **Fonction :** Écran principal ; tir utile pour ouvrir une route plutôt que tuer au hasard.

**Composition :** line ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Rafale de fusil (`rifle` ; 1 PA).

Rafale de fusil : Tir standard ; dégâts 3 ; réserve abstraite de 3 salves, pas trois balles individuelles. Charges : 3 par match. Jeton de tir d’équipe : 1.

**Passif :** Ignore l’état suppression ; ne protège ni de l’entrave ni de la chute.

**Contre-jeu :** Forcer ses salves puis l’engager.

**Référence et continuité :** Silhouette et équipement ancrés dans Aliens (1986) ; rôle sportif original.

## Relayeur de reconnaissance

**Identifiant :** `uscm_runner`. **Fonction :** Meilleur porteur/passeur humain, vulnérable sans escorte.

**Composition :** runner ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Concentration de porteur (`boost_pass` ; 1 PA).

Concentration de porteur : +10 au prochain jet de transmission ou passe de l’acteur avant fin du round. Pas d’effet si pas de jet ; ne crée pas de transfert additionnel. Charges : 2 par match.

**Passif :** +5 points au jet combiné de passe lorsque cette unité reçoit ; maximum 95 %.

**Contre-jeu :** Pincer ses sorties et menacer son point de réception.

**Référence et continuité :** Spécialisation originale de Blood Arena.

## Sergent de ligne

**Identifiant :** `uscm_sergeant`. **Fonction :** Fiabilise la récupération ou la passe décisive.

**Composition :** leader ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Coordination (`order` ; 1 PA), Rafale de fusil (`rifle` ; 1 PA).

Coordination : Choisit un allié à portée 4 avec ligne de vue : +10 à son prochain jet de passe ou ramassage avant la fin du round ; une fois par round et par cible, non cumulable.

Rafale de fusil : Tir standard ; dégâts 3 ; réserve abstraite de 3 salves, pas trois balles individuelles. Charges : 3 par match. Jeton de tir d’équipe : 1.

**Passif :** Coordination : portée 5 au lieu de 4 ; aucun ordre supplémentaire par round.

**Contre-jeu :** L’obliger à dépenser ses PA pour se relever ou défendre.

**Référence et continuité :** Grade militaire repris ; capacités sportives originales.

## Smartgunner

**Identifiant :** `uscm_smartgun`. **Fonction :** Contrôle une ligne de tir ; punition lourde mais immobilisante.

**Composition :** heavy ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Rafale de smartgun (`smartgun` ; 2 PA).

Rafale de smartgun : Tir standard ; dégâts 4, ignore 1 armure ; sur succès applique suppression non cumulable. Charges : 2 par match. Jeton de tir d’équipe : 1.

**Passif :** Ignore l’état suppression ; ne protège ni de l’entrave ni de la chute.

**Contre-jeu :** Couverts opaques, feinte de porteur et attaque hors de son couloir.

**Référence et continuité :** Arme et silhouette : Aliens (1986) ; règles adaptées.

## Breacher

**Identifiant :** `uscm_breacher`. **Fonction :** Déloge les marqueurs et ouvre une cage.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Tir de fusil court (`shotgun` ; 1 PA).

Tir de fusil court : Tir standard ; dégâts 3 ; +10 à la probabilité à portée 1, sans dépasser 95. Charges : 3 par match. Jeton de tir d’équipe : 1.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Rester à distance ou le forcer à esquiver.

**Référence et continuité :** Spécialisation d’assaut originale utilisant un équipement humain cohérent.

## Infirmier de combat

**Identifiant :** `uscm_medic`. **Fonction :** Maintient l’escorte debout sans ressusciter les éliminés.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Soin organique (`heal` ; 1 PA), Rafale de fusil (`rifle` ; 1 PA).

Soin organique : Rend 3 PV à un allié humain adjacent encore en jeu. Ne retire pas les blessures de carrière et ne ranime pas. Charges : 2 par match.

Rafale de fusil : Tir standard ; dégâts 3 ; réserve abstraite de 3 salves, pas trois balles individuelles. Charges : 3 par match. Jeton de tir d’équipe : 1.

**Passif :** Son soin organique rend 4 PV au lieu de 3 ; nombre de kits inchangé.

**Contre-jeu :** Séparer l’infirmier du porteur ; épuiser ses deux kits.

**Référence et continuité :** Rôle médical adapté, original dans ce règlement.

## Ingénieur de combat

**Identifiant :** `uscm_engineer`. **Fonction :** Investit deux PA dans une position de tir contrôlée.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Déployer une sentinelle (`sentry` ; 2 PA), Réparation (`repair` ; 1 PA).

Déployer une sentinelle : Place une tourelle sur une case libre adjacente : 4 PV, ARM0, portée 5, dégâts 2. Pas d’activation autonome. L’opérateur peut ensuite dépenser 1 PA + 1 jeton de tir pour tirer depuis elle, avec sa TEC ; 3 salves de tourelle par match. Une tourelle maximum par équipe. Charges : 1 par match.

Réparation : Rend 3 PV à un allié synthétique ou une tourelle encore en jeu, adjacent. Charges : 2 par match.

**Passif :** Son action repair rend 4 PV au lieu de 3 ; ne permet pas de ranimer.

**Contre-jeu :** Contourner la sentinelle ou l’attaquer avant utilisation.

**Référence et continuité :** Tourelles : référence Aliens (1986) ; opérateur sportif original.

## Éclaireur au détecteur

**Identifiant :** `uscm_recon`. **Fonction :** Retire le bonus de camouflage et protège les couloirs.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Balayage de capteur (`scanner` ; 1 PA), Rafale de fusil (`rifle` ; 1 PA).

Balayage de capteur : Neutralise les bonus de camouflage ennemis dans un rayon 5 et révèle les pièges de ce rayon jusqu’à la fin du round ; aucun tir ni dégât. Charges : 2 par match.

Rafale de fusil : Tir standard ; dégâts 3 ; réserve abstraite de 3 salves, pas trois balles individuelles. Charges : 3 par match. Jeton de tir d’équipe : 1.

**Passif :** Son scanner coûte toujours une charge, mais sa portée devient 6 au lieu de 5.

**Contre-jeu :** Le menacer sur deux fronts ; il ne scanne que localement.

**Référence et continuité :** Détecteur de mouvements : référence Aliens (1986).

## Synthétique de soutien

**Identifiant :** `uscm_synthetic`. **Fonction :** Ancre défensive pouvant réparer les supports.

**Composition :** heavy ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Réparation (`repair` ; 1 PA).

Réparation : Rend 3 PV à un allié synthétique ou une tourelle encore en jeu, adjacent. Charges : 2 par match.

**Passif :** La première attaque directe du round contre un allié adjacent peut rediriger 1 dégât vers cette unité, si elle est debout et dispose de sa réaction. Consomme cette réaction ; pas de chaîne de gardes.

**Contre-jeu :** Plaquage, contournement et dégâts acides ignorent son plan d’armure.

**Référence et continuité :** Androïdes Alien ; profil de combat de Blood Arena, pas une transformation de Bishop.

# Ruche Xénomorphe

Contact, flancs, risque acide et interception.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Drone | 70 | 12 | 6/9/3/3/1/1 | standard |
| Runner | 75 | 4 | 7/7/3/5/1/0 | standard |
| Warrior | 105 | 4 | 5/11/4/3/1/1 | standard |
| Prowler | 105 | 2 | 6/9/4/4/1/0 | standard |
| Spitter | 110 | 2 | 5/8/2/3/3/0 | standard |
| Lurker | 110 | 2 | 6/9/3/5/1/0 | standard |
| Praetorian | 160 | 1 | 4/14/5/2/1/2 | standard |
| Crusher | 170 | 1 | 4/15/6/1/0/2 | standard |
| Carrier | 140 | 1 | 4/12/3/2/0/1 | pve |
| Ravager | 190 | 1 | 4/16/6/2/0/2 | pve |

## Drone

**Identifiant :** `hive_drone`. **Fonction :** Polyvalent ; garde un couloir et transmet à courte distance.

**Composition :** line ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Balayage de queue (`tail_sweep` ; 1 PA).

Balayage de queue : Cible à portée 2 et ligne de contact libre ; jet de plaquage, chute seulement, aucun dégât. Ne déclenche pas le sang acide à distance 2.

**Passif :** +5 supplémentaires au soutien de mêlée quand au moins un allié soutient déjà ; bonus total de soutien plafonné à +15.

**Contre-jeu :** Allonge, tirs coordonnés et passes qui évitent le contact.

**Référence et continuité :** Silhouette Alien (1979), adaptation sportive originale.

## Runner

**Identifiant :** `hive_runner`. **Fonction :** Contourne une défense et intercepte ; portage adapté à sa silhouette quadrupède.

**Composition :** runner ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bond de repositionnement (`leap` ; 1 PA).

Bond de repositionnement : Remplace move : destination libre à portée 3 et ligne de trajectoire sans obstacle haut. Franchit obstacle bas ; ne fait aucun dégât. Pas de Nexus transporté.

**Passif :** +10 points au test d’esquive de l’unité, dans la borne de 95 %.

**Contre-jeu :** Couper la destination plutôt que poursuivre ; ne saute pas avec Nexus.

**Référence et continuité :** Forme quadrupède : Alien 3 (1992) ; règles originales.

## Warrior

**Identifiant :** `hive_warrior`. **Fonction :** Maintient le contact et sécurise les duels de ligne.

**Composition :** line ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Immobilisation de capture (`capture` ; 1 PA).

Immobilisation de capture : Jet de plaquage adjacent ; sur succès entrave au lieu de pousser ou faire tomber. Aucun parasitisme instantané en standard. Charges : 2 par match.

**Passif :** +5 supplémentaires au soutien de mêlée quand au moins un allié soutient déjà ; bonus total de soutien plafonné à +15.

**Contre-jeu :** Écarter les soutiens puis exploiter sa faible technique.

**Référence et continuité :** Aspect guerrier : Aliens (1986) ; nomenclature de gameplay adaptée.

## Prowler

**Identifiant :** `hive_prowler`. **Fonction :** Bond offensif pour toucher une cible mal protégée.

**Composition :** specialist ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bond d’attaque (`pounce` ; 2 PA).

Bond d’attaque : Remplace move et frappe : bond jusqu’à 3 cases vers une case libre adjacente à la cible, puis frappe standard. Consomme l’action offensive même si la frappe rate. Pas de Nexus.

**Passif :** Sa première frappe de l’activation gagne +10 points si aucun adversaire ne le marquait au début de cette activation ; maximum 95 %.

**Contre-jeu :** Protéger les cases d’atterrissage ; sa capacité consomme les deux PA.

**Référence et continuité :** Point d’ancrage : Aliens: Fireteam Elite ; rôle adapté.

## Spitter

**Identifiant :** `hive_spitter`. **Fonction :** Menace à portée limitée, oblige un porteur à changer d’axe.

**Composition :** specialist ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Jet acide (`acid_spit` ; 1 PA).

Jet acide : Tir standard ; dégâts 2 acides ignorant l’armure. Les Xénomorphes immunisés ne sont pas des cibles légales. La case touchée reçoit une flaque si la cible subit des dégâts. Charges : 3 par match. Jeton de tir d’équipe : 1.

**Passif :** Son retour de sang acide inflige toujours 1, jamais 2 ; la flaque qu’il laisse dure un round supplémentaire. Ne se cumule pas avec elle-même.

**Contre-jeu :** Engagement au contact ; opposition Xénomorphe immunisée à ses dégâts acides.

**Référence et continuité :** Nom présent dans des jeux Alien, référence de travail Fireteam Elite ; valeurs originales.

## Lurker

**Identifiant :** `hive_lurker`. **Fonction :** Vole les transmissions trop longues et se replace.

**Composition :** specialist ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bond de repositionnement (`leap` ; 1 PA).

Bond de repositionnement : Remplace move : destination libre à portée 3 et ligne de trajectoire sans obstacle haut. Franchit obstacle bas ; ne fait aucun dégât. Pas de Nexus transporté.

**Passif :** +10 points à son jet d’interception, dans la borne de 70 %.

**Contre-jeu :** Transmissions adjacentes ; le marquer pour interdire interception.

**Référence et continuité :** Point d’ancrage : Aliens: Colonial Marines ; silhouette à valider selon référence précise.

## Praetorian

**Identifiant :** `hive_praetorian`. **Fonction :** Tient un accès et encaisse sans courir tout le terrain.

**Composition :** heavy ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Intimidation (`roar` ; 1 PA).

Intimidation : Cible à portée 3, ligne de vue : jet FOR contre AGI, sur succès suppression. Les synthétiques sont immunisés à cette action précise. Charges : 2 par match.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Écarter le Nexus de sa zone, utiliser les couloirs latéraux.

**Référence et continuité :** Caste présente dans plusieurs jeux Alien/AVP ; version visuelle à choisir, pas un mélange.

## Crusher

**Identifiant :** `hive_crusher`. **Fonction :** Ouvre une ligne par charge ; ne peut pas porter le Nexus.

**Composition :** heavy ; xenomorph. **Nexus :** ne peut ni porter ni déposer.

**Actions propres :** Charge lourde (`rush` ; 2 PA).

Charge lourde : Remplace move : avancer en ligne droite de 2 à 4 cases légales puis plaquage adjacent ; sur succès poussée de 2 cases, chaque case vérifiée ; premier obstacle provoque chute sur la dernière case libre. Pas de dégâts gratuits.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Changer d’angle ; bloquer une charge rectiligne avec le terrain.

**Référence et continuité :** Point d’ancrage : Aliens: Colonial Marines ; adaptation tactique.

## Carrier

**Identifiant :** `hive_carrier`. **Fonction :** Transport de parasites dans les missions de confinement.

**Composition :** specialist ; xenomorph. **Nexus :** ne peut ni porter ni déposer.

**Actions propres :** Libérer un Facehugger (`spawn_parasite` ; 2 PA).

Libérer un Facehugger : PvE seulement. Un jeton de scénario apparaît adjacent ; aucun joueur supplémentaire permanent, aucun dépôt ni passe. Sa commande coûte ensuite 1 PA à son contrôleur. Charges : 1 par match.

**Passif :** Aucun passif supplémentaire ; traits d’espèce et règles communes uniquement.

**Contre-jeu :** Éliminer les jetons puis contourner le corps principal.

**Référence et continuité :** Point d’ancrage : Aliens versus Predator: Extinction ; réservé aux scénarios.

## Ravager

**Identifiant :** `hive_ravager`. **Fonction :** Menace de mêlée lourde réservée aux missions de laboratoire.

**Composition :** heavy ; xenomorph. **Nexus :** ne peut ni porter ni déposer.

**Actions propres :** Frappe de Ravager (`ravage` ; 2 PA).

Frappe de Ravager : Frappe de mêlée à portée 1, dégâts de base 6 moins armure ; pas d’exécution automatique, ni second coup.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Évasion, contrôle et objectifs séparés du combat.

**Référence et continuité :** Point d’ancrage : Aliens versus Predator: Extinction ; modèle à référencer.

# Clan Yautja

Duels, allonge, coût élevé et énergie.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Young Blood | 70 | 12 | 6/9/3/3/2/1 | standard |
| Hunter | 105 | 6 | 5/11/4/3/3/1 | standard |
| Scout | 95 | 2 | 7/8/3/4/4/0 | standard |
| Spécialiste du combi-stick | 115 | 2 | 5/11/4/3/3/1 | standard |
| Netcaster | 110 | 2 | 5/10/3/3/4/1 | standard |
| Spécialiste du smart disc | 120 | 1 | 5/10/3/3/5/1 | standard |
| Chasseur à l’arc | 105 | 2 | 6/9/3/4/4/0 | standard |
| Berserker de clan | 150 | 1 | 4/13/5/2/3/2 | standard |
| Elder | 155 | 1 | 5/12/4/3/4/1 | standard |
| Technicien de chasse | 115 | 1 | 5/10/3/3/4/1 | standard |

## Young Blood

**Identifiant :** `yautja_young`. **Fonction :** Recrue de clan ; équilibre le coût d’un roster d’élite.

**Composition :** line ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Désignation de duel (`duel` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Désignation de duel : Marque un adversaire à portée 5 : +10 au prochain jet de frappe de l’acteur contre lui avant fin du round suivant ; aucun point de score ou attaque gratuite. Charges : 2 par match.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Aucun passif supplémentaire ; traits d’espèce et règles communes uniquement.

**Contre-jeu :** Éviter son duel désigné, exploiter son équipement limité.

**Référence et continuité :** Appellation de progression reprise ; fonction de joueur original.

## Hunter

**Identifiant :** `yautja_hunter`. **Fonction :** Pivot polyvalent, choix entre pression de contact et tir coûteux.

**Composition :** line ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Plasma caster (`plasma` ; 2 PA), Camouflage (`cloak` ; 1 PA).

Plasma caster : Tir standard ; dégâts 4 et ignore 1 ARM ; ligne de vue requise. Projectile télégraphié dans la présentation, pas de dégâts supplémentaires sur le décor. Énergie : 2. Jeton de tir d’équipe : 1.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Ignore l’état suppression ; ne protège ni de l’entrave ni de la chute.

**Contre-jeu :** Le faire consommer son énergie avant le déplacement décisif.

**Référence et continuité :** Classe et armes : Predator: Hunting Grounds [S2].

## Scout

**Identifiant :** `yautja_scout`. **Fonction :** Porteur technique et récupérateur mobile.

**Composition :** runner ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bond de repositionnement (`leap` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Bond de repositionnement : Remplace move : destination libre à portée 3 et ligne de trajectoire sans obstacle haut. Franchit obstacle bas ; ne fait aucun dégât. Pas de Nexus transporté.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Le camouflage de cette unité coûte 1 Énergie au lieu de 2, toujours 1 PA.

**Contre-jeu :** Camouflage interdit avec Nexus ; le forcer à encaisser.

**Référence et continuité :** Classe : Predator: Hunting Grounds [S2] ; règles originales.

## Spécialiste du combi-stick

**Identifiant :** `yautja_spear`. **Fonction :** Contrôle à deux cases et frappe hors du retour acide.

**Composition :** specialist ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Combi-stick en allonge (`spear` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Combi-stick en allonge : Frappe standard à portée 2, ligne de contact requise ; pas de retour acide depuis une cible à distance 2.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Fermer l’allonge avec le décor ou attaquer ses flancs.

**Référence et continuité :** Arme ancrée dans Predator ; spécialisation originale [S2].

## Netcaster

**Identifiant :** `yautja_net`. **Fonction :** Consomme un PA adverse au moment critique.

**Composition :** specialist ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Filet (`net` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Filet : Jet TEC contre AGI selon formule de tir, portée 4. Entrave sans dégâts. Aucun jeton de tir ; deux filets par match, immunité anti-chaîne respectée. Charges : 2 par match.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Filet : portée 5 au lieu de 4 ; charges et immunités inchangées.

**Contre-jeu :** Utiliser un écran ; exploiter l’immunité après libération.

**Référence et continuité :** Filet Predator ; nom de spécialisation de Blood Arena.

## Spécialiste du smart disc

**Identifiant :** `yautja_disc`. **Fonction :** Punit la dépendance aux couvertures basses.

**Composition :** specialist ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Smart disc (`disc` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Smart disc : Tir standard ; dégâts 3. Une seule cible dans le standard. Ignore couverture partielle mais pas obstacle opaque. Deux lancers disponibles par match. Charges : 2 par match. Jeton de tir d’équipe : 1.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Disque : +5 points de probabilité, maximum 95 % ; aucune seconde cible.

**Contre-jeu :** Couvertures opaques ; deux lancers seulement.

**Référence et continuité :** Smart disc référencé officiellement [S2] ; spécialisation originale.

## Chasseur à l’arc

**Identifiant :** `yautja_bow`. **Fonction :** Menace légère et déplacement plus souple que le plasma.

**Composition :** specialist ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Arc de chasse (`bow` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Arc de chasse : Tir standard ; dégâts 3 ; ne cumule pas un bonus de camouflage après le tir, qui annule la posture. Charges : 3 par match. Jeton de tir d’équipe : 1.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Ignore les cinq premiers points de malus de distance au tir, pas la couverture.

**Contre-jeu :** Engager au contact et forcer les trois salves.

**Référence et continuité :** Arc : Predator: Hunting Grounds [S2].

## Berserker de clan

**Identifiant :** `yautja_berserker`. **Fonction :** Briseur de ligne qui prend la place de l’unique lourd.

**Composition :** heavy ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Charge lourde (`rush` ; 2 PA), Camouflage (`cloak` ; 1 PA).

Charge lourde : Remplace move : avancer en ligne droite de 2 à 4 cases légales puis plaquage adjacent ; sur succès poussée de 2 cases, chaque case vérifiée ; premier obstacle provoque chute sur la dernière case libre. Pas de dégâts gratuits.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Le détourner du Nexus ; faible agilité.

**Référence et continuité :** Classe de Hunting Grounds [S2] ; ne désigne pas automatiquement Mr. Black.

## Elder

**Identifiant :** `yautja_elder`. **Fonction :** Coordonne une équipe sans lui donner des activations supplémentaires.

**Composition :** leader ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Coordination (`order` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Coordination : Choisit un allié à portée 4 avec ligne de vue : +10 à son prochain jet de passe ou ramassage avant la fin du round ; une fois par round et par cible, non cumulable.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Coordination : portée 5 au lieu de 4 ; aucun ordre supplémentaire par round.

**Contre-jeu :** Étirer la formation et menacer ses relais.

**Référence et continuité :** Appellation de personnage/ancien reprise ; rôle sportif original.

## Technicien de chasse

**Identifiant :** `yautja_tech`. **Fonction :** Maintient un chasseur en état de jouer et gère sa réserve d’énergie.

**Composition :** specialist ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Kit de chasse (`medkit_yautja` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Kit de chasse : Rend 3 PV à soi-même ou un Yautja adjacent encore en jeu ; annule son propre camouflage. Charges : 2 par match.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Réserve maximale d’Énergie 4 au lieu de 3 ; régénération inchangée.

**Contre-jeu :** Pression sur les kits limités, séparation des duellistes.

**Référence et continuité :** Spécialisation originale ; pas une caste officielle de chaman.

# Sécurité d’entreprise

Confinement et récupération méthodique.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Agent de sécurité | 75 | 8 | 5/9/3/3/3/1 | advanced |
| Récupérateur d’actifs | 90 | 3 | 6/8/2/4/4/1 | advanced |
| Opérateur de confinement | 105 | 2 | 5/9/3/3/4/1 | advanced |
| Technicien de laboratoire | 85 | 2 | 5/7/2/3/5/0 | advanced |
| Synthétique d’intervention | 160 | 1 | 4/14/5/2/4/2 | advanced |
| Superviseur de contrat | 125 | 1 | 5/10/3/3/5/1 | advanced |

## Agent de sécurité

**Identifiant :** `corp_security`. **Fonction :** Garde les couloirs de récupération.

**Composition :** line ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Rafale de fusil (`rifle` ; 1 PA).

Rafale de fusil : Tir standard ; dégâts 3 ; réserve abstraite de 3 salves, pas trois balles individuelles. Charges : 3 par match. Jeton de tir d’équipe : 1.

**Passif :** Ignore l’état suppression ; ne protège ni de l’entrave ni de la chute.

**Contre-jeu :** L’amener dans une zone sans tir.

**Référence et continuité :** Sécurité d’entreprise : spécialisation originale.

## Récupérateur d’actifs

**Identifiant :** `corp_retrieval`. **Fonction :** Ramasse sous pression et sécurise les contrats.

**Composition :** runner ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Concentration de porteur (`boost_pass` ; 1 PA).

Concentration de porteur : +10 au prochain jet de transmission ou passe de l’acteur avant fin du round. Pas d’effet si pas de jet ; ne crée pas de transfert additionnel. Charges : 2 par match.

**Passif :** +10 points aux tests de ramassage sous marquage, dans la borne de 95 %.

**Contre-jeu :** Pression multiple et plaquages.

**Référence et continuité :** Spécialisation originale.

## Opérateur de confinement

**Identifiant :** `corp_handler`. **Fonction :** Isole une menace sans gagner de points de blessure.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Immobilisation de capture (`capture` ; 1 PA).

Immobilisation de capture : Jet de plaquage adjacent ; sur succès entrave au lieu de pousser ou faire tomber. Aucun parasitisme instantané en standard. Charges : 2 par match.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Libération puis immunité à l’entrave.

**Référence et continuité :** Spécialisation originale.

## Technicien de laboratoire

**Identifiant :** `corp_scientist`. **Fonction :** Neutralise les outils adverses par observation.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Balayage de capteur (`scanner` ; 1 PA).

Balayage de capteur : Neutralise les bonus de camouflage ennemis dans un rayon 5 et révèle les pièges de ce rayon jusqu’à la fin du round ; aucun tir ni dégât. Charges : 2 par match.

**Passif :** Son scanner coûte toujours une charge, mais sa portée devient 6 au lieu de 5.

**Contre-jeu :** Contact direct et petit réservoir de PV.

**Référence et continuité :** Spécialisation originale ; ne soigne pas automatiquement une espèce alien.

## Synthétique d’intervention

**Identifiant :** `corp_assault_synth`. **Fonction :** Blocage lourd au service du transport d’actifs.

**Composition :** heavy ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bâton incapacitant (`stun_baton` ; 1 PA).

Bâton incapacitant : Frappe de mêlée ; dégâts de base 2. Sur succès impose suppression, pas de perte totale d’activation.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Contournement et acide.

**Référence et continuité :** Synthétiques Weyland-Yutani comme ancrage [S3] ; modèle original.

## Superviseur de contrat

**Identifiant :** `corp_director`. **Fonction :** Fiabilise les échanges sans bonus d’argent en match.

**Composition :** leader ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Coordination (`order` ; 1 PA).

Coordination : Choisit un allié à portée 4 avec ligne de vue : +10 à son prochain jet de passe ou ramassage avant la fin du round ; une fois par round et par cible, non cumulable.

**Passif :** Coordination : portée 5 au lieu de 4 ; aucun ordre supplémentaire par round.

**Contre-jeu :** Éloigner les receveurs de sa zone.

**Référence et continuité :** Personnage de fonction original.

# Chasseurs Bad Blood

Duels agressifs et pièges.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Maraudeur | 95 | 8 | 5/11/4/3/2/1 | advanced |
| Traqueur dissident | 100 | 3 | 7/8/3/4/3/0 | advanced |
| Poseur de pièges | 110 | 2 | 5/10/3/3/4/1 | advanced |
| Exécuteur | 155 | 1 | 4/14/5/2/2/2 | advanced |
| Récupérateur de clan | 110 | 2 | 5/10/3/3/4/1 | advanced |
| Chef dissident | 155 | 1 | 5/12/5/2/3/1 | advanced |

## Maraudeur

**Identifiant :** `bad_blood_raider`. **Fonction :** Duel agressif et attaque de cibles isolées.

**Composition :** line ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Désignation de duel (`duel` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Désignation de duel : Marque un adversaire à portée 5 : +10 au prochain jet de frappe de l’acteur contre lui avant fin du round suivant ; aucun point de score ou attaque gratuite. Charges : 2 par match.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Sa première frappe de l’activation gagne +10 points si aucun adversaire ne le marquait au début de cette activation ; maximum 95 %.

**Contre-jeu :** Escorter et refuser sa cible privilégiée.

**Référence et continuité :** Bad Blood comme orientation ; rôle sportif original.

## Traqueur dissident

**Identifiant :** `bad_blood_stalker`. **Fonction :** Flanque et force des couvertures croisées.

**Composition :** runner ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bond de repositionnement (`leap` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Bond de repositionnement : Remplace move : destination libre à portée 3 et ligne de trajectoire sans obstacle haut. Franchit obstacle bas ; ne fait aucun dégât. Pas de Nexus transporté.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Le camouflage de cette unité coûte 1 Énergie au lieu de 2, toujours 1 PA.

**Contre-jeu :** Nexus révélé, réception bien marquée.

**Référence et continuité :** Spécialisation originale.

## Poseur de pièges

**Identifiant :** `bad_blood_trapper`. **Fonction :** Prépare une zone de retardement.

**Composition :** specialist ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Piège visible (`trap` ; 1 PA), Camouflage (`cloak` ; 1 PA), Filet (`net` ; 1 PA).

Piège visible : Place adjacent sur case vide : premier ennemi entrant subit entrave sans dégâts, puis piège consommé. Piège visible en standard. Durée jusqu’à la prochaine remise en jeu ; deux maximum par équipe. Charges : 2 par match.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

Filet : Jet TEC contre AGI selon formule de tir, portée 4. Entrave sans dégâts. Aucun jeton de tir ; deux filets par match, immunité anti-chaîne respectée. Charges : 2 par match.

**Passif :** Filet : portée 5 au lieu de 4 ; charges et immunités inchangées.

**Contre-jeu :** Pièges visibles ; ouvrir une autre route.

**Référence et continuité :** Spécialisation originale.

## Exécuteur

**Identifiant :** `bad_blood_executioner`. **Fonction :** Menace de contact coûteuse en PA.

**Composition :** heavy ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Frappe de Ravager (`ravage` ; 2 PA), Camouflage (`cloak` ; 1 PA).

Frappe de Ravager : Frappe de mêlée à portée 1, dégâts de base 6 moins armure ; pas d’exécution automatique, ni second coup.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Déplacement latéral ; pas de bonus de score sur élimination.

**Référence et continuité :** Spécialisation originale, pas Enforcer.

## Récupérateur de clan

**Identifiant :** `bad_blood_scavenger`. **Fonction :** Soutien technique d’un groupe peu discipliné.

**Composition :** specialist ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Kit de chasse (`medkit_yautja` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Kit de chasse : Rend 3 PV à soi-même ou un Yautja adjacent encore en jeu ; annule son propre camouflage. Charges : 2 par match.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** Réserve maximale d’Énergie 4 au lieu de 3 ; régénération inchangée.

**Contre-jeu :** L’isoler des blessés.

**Référence et continuité :** Spécialisation originale.

## Chef dissident

**Identifiant :** `bad_blood_tyrant`. **Fonction :** Un duelliste puissant mais moins bon passeur.

**Composition :** leader ; yautja. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Désignation de duel (`duel` ; 1 PA), Camouflage (`cloak` ; 1 PA).

Désignation de duel : Marque un adversaire à portée 5 : +10 au prochain jet de frappe de l’acteur contre lui avant fin du round suivant ; aucun point de score ou attaque gratuite. Charges : 2 par match.

Camouflage : Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule. Énergie : 2.

**Passif :** La désignation de duel donne +15 au lieu de +10, sans cumul.

**Contre-jeu :** Faire circuler le Nexus loin de son duel.

**Référence et continuité :** Personnage original ; aucun honneur universel attribué au clan.

# Collectif synthétique

Armure et coordination, faible esquive.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Unité de service | 65 | 10 | 5/10/3/2/3/1 | advanced |
| Unité logistique | 90 | 3 | 6/9/3/3/5/1 | advanced |
| Unité de protection | 115 | 3 | 4/12/4/2/3/2 | advanced |
| Unité d’analyse | 100 | 2 | 5/9/2/3/5/1 | advanced |
| Unité industrielle lourde | 165 | 1 | 4/15/5/1/3/2 | advanced |
| Nœud de coordination | 135 | 1 | 5/11/3/3/5/1 | advanced |

## Unité de service

**Identifiant :** `synthetics_service`. **Fonction :** Écran bon marché, précis dans ses contraintes.

**Composition :** line ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Percussion industrielle (`ram` ; 1 PA).

Percussion industrielle : Plaquage FOR contre FOR ; sur succès pousse d’une case et inflige 1 dégât ignorant ARM. Une seule cible ; une attaque offensive.

**Passif :** Ignore l’état suppression ; ne protège ni de l’entrave ni de la chute.

**Contre-jeu :** Contourner sa faible agilité.

**Référence et continuité :** Profil synthétique original.

## Unité logistique

**Identifiant :** `synthetics_logistics`. **Fonction :** Circulation du Nexus calculée.

**Composition :** runner ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Concentration de porteur (`boost_pass` ; 1 PA).

Concentration de porteur : +10 au prochain jet de transmission ou passe de l’acteur avant fin du round. Pas d’effet si pas de jet ; ne crée pas de transfert additionnel. Charges : 2 par match.

**Passif :** +5 points au jet combiné de passe lorsque cette unité reçoit ; maximum 95 %.

**Contre-jeu :** Le contraindre à plusieurs esquives.

**Référence et continuité :** Profil synthétique original.

## Unité de protection

**Identifiant :** `synthetics_guard`. **Fonction :** Protège une route et intercepte les dégâts.

**Composition :** specialist ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bâton incapacitant (`stun_baton` ; 1 PA).

Bâton incapacitant : Frappe de mêlée ; dégâts de base 2. Sur succès impose suppression, pas de perte totale d’activation.

**Passif :** La première attaque directe du round contre un allié adjacent peut rediriger 1 dégât vers cette unité, si elle est debout et dispose de sa réaction. Consomme cette réaction ; pas de chaîne de gardes.

**Contre-jeu :** Attaquer ailleurs ; épuiser sa réaction.

**Référence et continuité :** Profil synthétique original.

## Unité d’analyse

**Identifiant :** `synthetics_analyst`. **Fonction :** Brise les bonus de camouflage et signale les pièges.

**Composition :** specialist ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Balayage de capteur (`scanner` ; 1 PA).

Balayage de capteur : Neutralise les bonus de camouflage ennemis dans un rayon 5 et révèle les pièges de ce rayon jusqu’à la fin du round ; aucun tir ni dégât. Charges : 2 par match.

**Passif :** Son scanner coûte toujours une charge, mais sa portée devient 6 au lieu de 5.

**Contre-jeu :** Corps à corps, dégâts ignorant armure.

**Référence et continuité :** Profil synthétique original.

## Unité industrielle lourde

**Identifiant :** `synthetics_siege`. **Fonction :** Construit une défense temporaire sans pouvoir fermer le terrain.

**Composition :** heavy ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Barricade légère (`barrier` ; 2 PA).

Barricade légère : Obstacle bas de 3 PV placé adjacent ; bloque le mouvement et donne couverture partielle. Deux maximum par équipe ; disparaît à remise en jeu. Charges : 1 par match.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Axe alternatif et forte mobilité.

**Référence et continuité :** Profil synthétique original ; pas une copie de Working Joe renforcée sans source.

## Nœud de coordination

**Identifiant :** `synthetics_overseer`. **Fonction :** Distribue de la mobilité, jamais des activations.

**Composition :** leader ; synthetic. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Surcadence (`overclock` ; 1 PA).

Surcadence : Un allié synthétique à portée 3 reçoit +1 M sur son prochain déplacement normal avant fin du round. Pas de PA ni d’activation en plus ; non cumulable. Charges : 2 par match.

**Passif :** Surcadence : portée 4 au lieu de 3 ; toujours non cumulable et sans PA additionnel.

**Contre-jeu :** Espacer les cibles et interrompre leur trajet.

**Référence et continuité :** Profil synthétique original.

# Ligue pénale

Réserves nombreuses mais fragiles.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Récupérateur pénal | 45 | 12 | 6/7/2/3/2/0 | advanced |
| Coursier | 75 | 4 | 7/7/2/4/3/0 | advanced |
| Bagarreur | 80 | 4 | 5/10/4/2/1/1 | advanced |
| Saboteur | 90 | 2 | 6/8/2/3/4/0 | advanced |
| Secouriste de fortune | 80 | 2 | 5/8/2/3/3/0 | advanced |
| Meneur des condamnés | 110 | 1 | 5/10/3/3/3/1 | advanced |

## Récupérateur pénal

**Identifiant :** `penal_scavenger`. **Fonction :** Réserve accessible et défense sacrificielle choisie.

**Composition :** line ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Pansement de fortune (`self_patch` ; 1 PA).

Pansement de fortune : Rend 2 PV à soi-même si humain, une fois par match ; ne retire aucune entrave. Charges : 1 par match.

**Passif :** Une seule fois par match, la première attaque qui laisserait cette unité à 0 PV la laisse à 1 PV. Ne protège pas contre les dégâts environnementaux et n’active aucun soin.

**Contre-jeu :** Son sursis n’arrête pas les effets de terrain.

**Référence et continuité :** Création Blood Arena.

## Coursier

**Identifiant :** `penal_courier`. **Fonction :** Progression rapide tant qu’il n’est pas encerclé.

**Composition :** runner ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Concentration de porteur (`boost_pass` ; 1 PA).

Concentration de porteur : +10 au prochain jet de transmission ou passe de l’acteur avant fin du round. Pas d’effet si pas de jet ; ne crée pas de transfert additionnel. Charges : 2 par match.

**Passif :** Si l’unité commence son activation sans port du Nexus et sans ennemi à distance≤2, son déplacement normal gagne 1 case pour cette activation seulement.

**Contre-jeu :** Bloquer les arrivées plutôt que courir après.

**Référence et continuité :** Création Blood Arena.

## Bagarreur

**Identifiant :** `penal_brawler`. **Fonction :** Ouvre une route sans arme de luxe.

**Composition :** line ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Plaquage (`tackle` ; 1 PA).

Plaquage : Choix avant jet : pousser d’une case ou faire tomber. Test FOR contre FOR. Aucun dégât.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Esquive, jeu de passe et suppression.

**Référence et continuité :** Création Blood Arena.

## Saboteur

**Identifiant :** `penal_saboteur`. **Fonction :** Cache les lignes de tir mais pas les positions en standard.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Fumigène (`smoke` ; 1 PA), Rafale de fusil (`rifle` ; 1 PA), Récupération de matériel (`salvage` ; 1 PA).

Fumigène : Zone de rayon 1 centrée à portée 3 ; −15 aux tirs qui traversent la zone, jusqu’à fin du round suivant ; ne bloque pas le déplacement et ne masque pas la position en standard. Charges : 1 par match.

Rafale de fusil : Tir standard ; dégâts 3 ; réserve abstraite de 3 salves, pas trois balles individuelles. Charges : 3 par match. Jeton de tir d’équipe : 1.

Récupération de matériel : Récupère une salve de rifle ou shotgun pour soi-même, sans dépasser réserve initiale ; une fois par match ; ne donne pas de jeton de tir. Charges : 1 par match.

**Passif :** Salvage restitue deux salves au lieu d’une, sans dépasser réserve initiale.

**Contre-jeu :** Le contact n’est pas arrêté par la fumée.

**Référence et continuité :** Création Blood Arena.

## Secouriste de fortune

**Identifiant :** `penal_medic`. **Fonction :** Soigne juste assez pour garder un écran.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Soin organique (`heal` ; 1 PA).

Soin organique : Rend 3 PV à un allié humain adjacent encore en jeu. Ne retire pas les blessures de carrière et ne ranime pas. Charges : 2 par match.

**Passif :** Aucun passif supplémentaire ; traits d’espèce et règles communes uniquement.

**Contre-jeu :** Deux kits et défense faible.

**Référence et continuité :** Création Blood Arena.

## Meneur des condamnés

**Identifiant :** `penal_foreman`. **Fonction :** Maintient la cohésion sans excellent équipement.

**Composition :** leader ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Coordination (`order` ; 1 PA).

Coordination : Choisit un allié à portée 4 avec ligne de vue : +10 à son prochain jet de passe ou ramassage avant la fin du round ; une fois par round et par cible, non cumulable.

**Passif :** Une seule fois par match, la première attaque qui laisserait cette unité à 0 PV la laisse à 1 PV. Ne protège pas contre les dégâts environnementaux et n’active aucun soin.

**Contre-jeu :** Pression ciblée puis séparation des receveurs.

**Référence et continuité :** Création Blood Arena.

# Culte du Circuit Noir

Contrôle humain risqué et porteurs spécialisés.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Acolyte | 50 | 12 | 5/8/2/3/2/0 | advanced |
| Porte-offrande | 80 | 3 | 6/8/2/4/3/0 | advanced |
| Opérateur de résine | 95 | 2 | 5/9/2/3/4/1 | advanced |
| Zélote | 90 | 3 | 5/10/4/2/2/0 | advanced |
| Gardien de confinement | 135 | 1 | 4/13/4/2/3/2 | advanced |
| Voix du culte | 120 | 1 | 5/9/2/3/5/0 | advanced |

## Acolyte

**Identifiant :** `cult_acolyte`. **Fonction :** Écran humain déterminé ; aucune immunité alien gratuite.

**Composition :** line ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Pansement de fortune (`self_patch` ; 1 PA).

Pansement de fortune : Rend 2 PV à soi-même si humain, une fois par match ; ne retire aucune entrave. Charges : 1 par match.

**Passif :** Une seule fois par match, la première attaque qui laisserait cette unité à 0 PV la laisse à 1 PV. Ne protège pas contre les dégâts environnementaux et n’active aucun soin.

**Contre-jeu :** Armement à distance et contournement.

**Référence et continuité :** Culte du Circuit Noir : organisation originale, non canon universel.

## Porte-offrande

**Identifiant :** `cult_bearer`. **Fonction :** Ramasse et progresse malgré un marquage simple.

**Composition :** runner ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Concentration de porteur (`boost_pass` ; 1 PA).

Concentration de porteur : +10 au prochain jet de transmission ou passe de l’acteur avant fin du round. Pas d’effet si pas de jet ; ne crée pas de transfert additionnel. Charges : 2 par match.

**Passif :** +10 points aux tests de ramassage sous marquage, dans la borne de 95 %.

**Contre-jeu :** Menaces multiples et fragilité physique.

**Référence et continuité :** Spécialisation originale ; le Nexus reste une capsule.

## Opérateur de résine

**Identifiant :** `cult_resin_worker`. **Fonction :** Contrôle limité grâce à un équipement de confinement original.

**Composition :** specialist ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Entrave de résine (`resin` ; 1 PA).

Entrave de résine : Jet TEC contre AGI selon formule de tir à portée 3 ; pas de dégât. Sur succès : entrave. N’utilise pas de jeton de tir car capacité de contrôle sans dommage ; 2 usages par match. Charges : 2 par match.

**Passif :** Entrave de résine : portée 4 au lieu de 3 ; charges inchangées.

**Contre-jeu :** Libération et immunité anti-chaîne.

**Référence et continuité :** Création Blood Arena ; humain, pas pouvoir surnaturel canon.

## Zélote

**Identifiant :** `cult_zealot`. **Fonction :** Menace d’entrave au contact.

**Composition :** line ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Immobilisation de capture (`capture` ; 1 PA).

Immobilisation de capture : Jet de plaquage adjacent ; sur succès entrave au lieu de pousser ou faire tomber. Aucun parasitisme instantané en standard. Charges : 2 par match.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Distance et ordre d’activation.

**Référence et continuité :** Création Blood Arena.

## Gardien de confinement

**Identifiant :** `cult_warden`. **Fonction :** Porte le matériel qui sépare le culte de ses spécimens.

**Composition :** heavy ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Barricade légère (`barrier` ; 2 PA).

Barricade légère : Obstacle bas de 3 PV placé adjacent ; bloque le mouvement et donne couverture partielle. Deux maximum par équipe ; disparaît à remise en jeu. Charges : 1 par match.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Contournement ; pas de Xénomorphe allié docile en standard.

**Référence et continuité :** Création Blood Arena.

## Voix du culte

**Identifiant :** `cult_voice`. **Fonction :** Organise les porteurs sans commander magiquement une Reine.

**Composition :** leader ; human. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Coordination (`order` ; 1 PA).

Coordination : Choisit un allié à portée 4 avec ligne de vue : +10 à son prochain jet de passe ou ramassage avant la fin du round ; une fois par round et par cible, non cumulable.

**Passif :** Coordination : portée 5 au lieu de 4 ; aucun ordre supplémentaire par round.

**Contre-jeu :** L’atteindre au-delà de ses protecteurs.

**Référence et continuité :** Création Blood Arena.

# Laboratoire aberrant

Carnage scénarisé, pas classement standard.
| Profil | Coût | Limite | M/PV/F/A/T/AR | Disponibilité |
|---|---:|---:|---|---|
| Drone — souche rouge | 85 | 8 | 6/10/3/3/1/1 | carnage |
| Runner — souche rouge | 90 | 3 | 7/8/3/5/1/0 | carnage |
| Warrior — souche rouge | 120 | 3 | 5/12/4/3/1/1 | carnage |
| Spécimen épineux | 140 | 2 | 5/10/4/3/2/1 | carnage |
| Spécimen rempart | 185 | 1 | 4/16/6/1/0/2 | carnage |
| Alpha expérimental | 170 | 1 | 5/13/5/3/2/1 | carnage |

## Drone — souche rouge

**Identifiant :** `black_lab_red_drone`. **Fonction :** Ligne de spécimens sous protocole de scénario.

**Composition :** line ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Balayage de queue (`tail_sweep` ; 1 PA).

Balayage de queue : Cible à portée 2 et ligne de contact libre ; jet de plaquage, chute seulement, aucun dégât. Ne déclenche pas le sang acide à distance 2.

**Passif :** +5 supplémentaires au soutien de mêlée quand au moins un allié soutient déjà ; bonus total de soutien plafonné à +15.

**Contre-jeu :** Allonge et contrôle des voies de sortie.

**Référence et continuité :** Souche/variante de notre laboratoire ; ne désigne pas une espèce canon distincte.

## Runner — souche rouge

**Identifiant :** `black_lab_red_runner`. **Fonction :** Vitesse de récupération dans les règles Carnage.

**Composition :** runner ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Bond de repositionnement (`leap` ; 1 PA).

Bond de repositionnement : Remplace move : destination libre à portée 3 et ligne de trajectoire sans obstacle haut. Franchit obstacle bas ; ne fait aucun dégât. Pas de Nexus transporté.

**Passif :** +10 points au test d’esquive de l’unité, dans la borne de 95 %.

**Contre-jeu :** Le Nexus interdit le bond.

**Référence et continuité :** Variante de Blood Arena sur base Runner.

## Warrior — souche rouge

**Identifiant :** `black_lab_red_warrior`. **Fonction :** Contact durable pour une équipe de laboratoire.

**Composition :** line ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Immobilisation de capture (`capture` ; 1 PA).

Immobilisation de capture : Jet de plaquage adjacent ; sur succès entrave au lieu de pousser ou faire tomber. Aucun parasitisme instantané en standard. Charges : 2 par match.

**Passif :** +5 supplémentaires au soutien de mêlée quand au moins un allié soutient déjà ; bonus total de soutien plafonné à +15.

**Contre-jeu :** Engagement d’allonge, détour et transfert court.

**Référence et continuité :** Variante de Blood Arena sur base Warrior.

## Spécimen épineux

**Identifiant :** `black_lab_spined`. **Fonction :** Verrouille une route et prolonge une flaque à sa mort.

**Composition :** specialist ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Entrave de résine (`resin` ; 1 PA).

Entrave de résine : Jet TEC contre AGI selon formule de tir à portée 3 ; pas de dégât. Sur succès : entrave. N’utilise pas de jeton de tir car capacité de contrôle sans dommage ; 2 usages par match. Charges : 2 par match.

**Passif :** Son retour de sang acide inflige toujours 1, jamais 2 ; la flaque qu’il laisse dure un round supplémentaire. Ne se cumule pas avec elle-même.

**Contre-jeu :** Ne pas s’entasser ; libération puis passage par un autre axe.

**Référence et continuité :** Créature de laboratoire originale, pas caste officielle.

## Spécimen rempart

**Identifiant :** `black_lab_bulwark`. **Fonction :** Grosse pression de ligne sans capacité de porter.

**Composition :** heavy ; xenomorph. **Nexus :** ne peut ni porter ni déposer.

**Actions propres :** Charge lourde (`rush` ; 2 PA).

Charge lourde : Remplace move : avancer en ligne droite de 2 à 4 cases légales puis plaquage adjacent ; sur succès poussée de 2 cases, chaque case vérifiée ; premier obstacle provoque chute sur la dernière case libre. Pas de dégâts gratuits.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Objectif mobile, couloirs latéraux.

**Référence et continuité :** Créature originale, dérivée visuellement d’un dossier de carapace validé.

## Alpha expérimental

**Identifiant :** `black_lab_alpha`. **Fonction :** Oriente la meute par sa présence dans les scénarios.

**Composition :** leader ; xenomorph. **Nexus :** peut porter, transmettre et déposer.

**Actions propres :** Intimidation (`roar` ; 1 PA).

Intimidation : Cible à portée 3, ligne de vue : jet FOR contre AGI, sur succès suppression. Les synthétiques sont immunisés à cette action précise. Charges : 2 par match.

**Passif :** +5 supplémentaires au soutien de mêlée quand au moins un allié soutient déjà ; bonus total de soutien plafonné à +15.

**Contre-jeu :** Séparer les contacts et le forcer à protéger deux axes.

**Référence et continuité :** Rôle original ; ni Queen ni Predalien renommé.

# Effectifs de départ

## uscm — 840 / 1 000
3 × Auxiliaire colonial, 3 × Fusilier Colonial Marine, 1 × Relayeur de reconnaissance, 1 × Sergent de ligne, 1 × Infirmier de combat, 1 × Smartgunner.

Dix recrues ; budget restant : 160. Choisir sept titulaires en respectant un lourd et un leader. Le budget non dépensé est conservé ; il ne donne pas de bonus de PA.

## hive — 855 / 1 000
4 × Drone, 2 × Runner, 2 × Warrior, 1 × Prowler, 1 × Spitter.

Dix recrues ; budget restant : 145. Choisir sept titulaires en respectant un lourd et un leader. Le budget non dépensé est conservé ; il ne donne pas de bonus de PA.

## yautja — 965 / 1 000
4 × Young Blood, 2 × Hunter, 1 × Scout, 1 × Spécialiste du combi-stick, 1 × Netcaster, 1 × Elder.

Dix recrues ; budget restant : 35. Choisir sept titulaires en respectant un lourd et un leader. Le budget non dépensé est conservé ; il ne donne pas de bonus de PA.

# Compositions propres au prototype

Ces compositions emploient exactement quatre archétypes par espèce. Elles remplacent les compositions complètes ci-dessus seulement dans la tranche P1.

**uscm — 940 points :** 6 × Fusilier Colonial Marine, 2 × Relayeur de reconnaissance, 1 × Sergent de ligne, 1 × Smartgunner.

**hive — 825 points :** 4 × Drone, 3 × Runner, 2 × Warrior, 1 × Spitter.

**yautja — 875 points :** 5 × Young Blood, 3 × Hunter, 1 × Scout, 1 × Spécialiste du combi-stick.

# Profils de Chroniques et Stars

Un seul profil Star par équipe dans une playlist qui les autorise ; son coût et ses tags sont ajoutés à la valeur d’équipe. Les profils lourds de scénario restent hors standard. Les chiffres ci-dessous sont des adaptations ludiques, pas des statistiques officielles de franchise.

## Ellen Ripley — Power Loader

**Version :** Aliens (1986), version Power Loader. **Mode :** pve. **Coût :** 240 ; **M/PV/F/A/T/AR :** 3/18/6/2/4/2.

**Fonction :** Boss allié de scénario ; extraction et duel lourd. **Nexus :** interdit.

**Loadout complet :** Percussion industrielle (`ram`).

**Action distinctive :** Percussion industrielle (1 PA). Plaquage FOR contre FOR ; sur succès pousse d’une case et inflige 1 dégât ignorant ARM. Une seule cible ; une attaque offensive.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Objectifs dispersés et faible vitesse.

## Dwayne Hicks

**Version :** Aliens (1986). **Mode :** chronicles. **Coût :** 175 ; **M/PV/F/A/T/AR :** 5/11/3/4/4/1.

**Fonction :** Capitaine de défi, défense rapprochée. **Nexus :** autorisé.

**Loadout complet :** Tir de fusil court (`shotgun`), Coordination (`order`).

**Action distinctive :** Tir de fusil court (1 PA). Tir standard ; dégâts 3 ; +10 à la probabilité à portée 1, sans dépasser 95.

**Passif :** Coordination : portée 5 au lieu de 4 ; aucun ordre supplémentaire par round.

**Contre-jeu :** Portée courte et nécessité de protéger le Nexus.

## Jenette Vasquez

**Version :** Aliens (1986). **Mode :** chronicles. **Coût :** 185 ; **M/PV/F/A/T/AR :** 5/11/4/3/4/1.

**Fonction :** Ancrage de feu à deux PA. **Nexus :** autorisé.

**Loadout complet :** Rafale de smartgun (`smartgun`).

**Action distinctive :** Rafale de smartgun (2 PA). Tir standard ; dégâts 4, ignore 1 armure ; sur succès applique suppression non cumulable.

**Passif :** Ignore l’état suppression ; ne protège ni de l’entrave ni de la chute.

**Contre-jeu :** Couverts opaques et changements d’axe.

## Bishop

**Version :** Aliens (1986). **Mode :** chronicles. **Coût :** 150 ; **M/PV/F/A/T/AR :** 5/10/2/3/5/1.

**Fonction :** Soutien et interaction de scénario, pas super-soldat. **Nexus :** autorisé.

**Loadout complet :** Réparation (`repair`).

**Action distinctive :** Réparation (1 PA). Rend 3 PV à un allié synthétique ou une tourelle encore en jeu, adjacent.

**Passif :** Son action repair rend 4 PV au lieu de 3 ; ne permet pas de ranimer.

**Contre-jeu :** Menace de contact ; aucun bonus fictif de massacre.

## Dutch — 1987

**Version :** Predator (1987), version explicitement séparée de Dutch 2025. **Mode :** chronicles. **Coût :** 180 ; **M/PV/F/A/T/AR :** 6/11/4/4/3/1.

**Fonction :** Contre-chasse, préparation et survie. **Nexus :** autorisé.

**Loadout complet :** Piège visible (`trap`).

**Action distinctive :** Piège visible (1 PA). Place adjacent sur case vide : premier ennemi entrant subit entrave sans dégâts, puis piège consommé. Piège visible en standard. Durée jusqu’à la prochaine remise en jeu ; deux maximum par équipe.

**Passif :** Une seule fois par match, la première attaque qui laisserait cette unité à 0 PV la laisse à 1 PV. Ne protège pas contre les dégâts environnementaux et n’active aucun soin.

**Contre-jeu :** Les pièges n’arrêtent pas toutes les routes.

## Mike Harrigan

**Version :** Predator 2 (1990). **Mode :** chronicles. **Coût :** 165 ; **M/PV/F/A/T/AR :** 5/10/3/4/4/1.

**Fonction :** Défi urbain et récupération sous pression. **Nexus :** autorisé.

**Loadout complet :** Tir de fusil court (`shotgun`).

**Action distinctive :** Tir de fusil court (1 PA). Tir standard ; dégâts 3 ; +10 à la probabilité à portée 1, sans dépasser 95.

**Passif :** +10 points aux tests de ramassage sous marquage, dans la borne de 95 %.

**Contre-jeu :** Moins de portée et d’armure que les unités lourdes.

## Jungle Hunter

**Version :** Predator (1987). **Mode :** chronicles. **Coût :** 200 ; **M/PV/F/A/T/AR :** 6/12/5/4/4/1.

**Fonction :** Chasse de ligne et camouflage. **Nexus :** autorisé.

**Loadout complet :** Plasma caster (`plasma`), Camouflage (`cloak`).

**Action distinctive :** Plasma caster (2 PA). Tir standard ; dégâts 4 et ignore 1 ARM ; ligne de vue requise. Projectile télégraphié dans la présentation, pas de dégâts supplémentaires sur le décor.

**Passif :** Le camouflage de cette unité coûte 1 Énergie au lieu de 2, toujours 1 PA.

**Contre-jeu :** Port du Nexus visible ; plasma à deux PA.

## City Hunter

**Version :** Predator 2 (1990). **Mode :** chronicles. **Coût :** 200 ; **M/PV/F/A/T/AR :** 6/12/4/4/5/1.

**Fonction :** Interception et menace de disque. **Nexus :** autorisé.

**Loadout complet :** Smart disc (`disc`), Camouflage (`cloak`).

**Action distinctive :** Smart disc (1 PA). Tir standard ; dégâts 3. Une seule cible dans le standard. Ignore couverture partielle mais pas obstacle opaque. Deux lancers disponibles par match.

**Passif :** Disque : +5 points de probabilité, maximum 95 % ; aucune seconde cible.

**Contre-jeu :** Ligne opaque et ressources limitées.

## Scar

**Version :** Alien vs. Predator (2004). **Mode :** chronicles. **Coût :** 190 ; **M/PV/F/A/T/AR :** 6/12/4/4/3/1.

**Fonction :** Duel d’allonge contre les créatures acides. **Nexus :** autorisé.

**Loadout complet :** Combi-stick en allonge (`spear`), Camouflage (`cloak`).

**Action distinctive :** Combi-stick en allonge (1 PA). Frappe standard à portée 2, ligne de contact requise ; pas de retour acide depuis une cible à distance 2.

**Passif :** +10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

**Contre-jeu :** Engagement de flanc et jeu de passe.

## Wolf

**Version :** Aliens vs. Predator: Requiem (2007). **Mode :** chronicles. **Coût :** 220 ; **M/PV/F/A/T/AR :** 6/13/5/4/5/1.

**Fonction :** Contrôle précis et missions de nettoyage. **Nexus :** autorisé.

**Loadout complet :** Filet (`net`), Camouflage (`cloak`).

**Action distinctive :** Filet (1 PA). Jet TEC contre AGI selon formule de tir, portée 4. Entrave sans dégâts. Aucun jeton de tir ; deux filets par match, immunité anti-chaîne respectée.

**Passif :** Filet : portée 5 au lieu de 4 ; charges et immunités inchangées.

**Contre-jeu :** Immunité anti-entrave et coût élevé.

## Grid

**Version :** Alien vs. Predator (2004), individu marqué. **Mode :** chronicles. **Coût :** 200 ; **M/PV/F/A/T/AR :** 6/13/5/5/1/1.

**Fonction :** Duel brutal et attaque sur réception. **Nexus :** autorisé.

**Loadout complet :** Bond d’attaque (`pounce`).

**Action distinctive :** Bond d’attaque (2 PA). Remplace move et frappe : bond jusqu’à 3 cases vers une case libre adjacente à la cible, puis frappe standard. Consomme l’action offensive même si la frappe rate. Pas de Nexus.

**Passif :** Sa première frappe de l’activation gagne +10 points si aucun adversaire ne le marquait au début de cette activation ; maximum 95 %.

**Contre-jeu :** Cage avec destinations de bond couvertes.

## Predalien

**Version :** Aliens vs. Predator: Requiem (2007), version de scénario. **Mode :** pve. **Coût :** 260 ; **M/PV/F/A/T/AR :** 4/20/6/3/1/2.

**Fonction :** Boss à phases distinctes, pas reproduction instantanée de joueurs. **Nexus :** interdit.

**Loadout complet :** Frappe de Ravager (`ravage`).

**Action distinctive :** Frappe de Ravager (2 PA). Frappe de mêlée à portée 1, dégâts de base 6 moins armure ; pas d’exécution automatique, ni second coup.

**Passif :** La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

**Contre-jeu :** Contrôle de terrain et objectifs d’extraction.

# Soutiens et créatures de scénario

## Reine Xénomorphe
La Reine sert de centre de ruche ou de boss de mission, jamais de coach qui signe des contrats humains. Fiche de scénario proposée : M2, PV30, F7, A1, T1, AR2 ; deux PA dans sa fenêtre de scénario, pas d’activation ajoutée à une équipe standard ; frappe de base 6, portée 2 ; aucun port de Nexus. Une mission indique explicitement l’ordre de ses fenêtres et ses phases. Ne pas coder un changement de phase arbitraire dans le standard.

## Jeton Facehugger
M4, PV1, F0, A4, T0, AR0 ; ne porte pas, ne dépose pas, ne marque pas et n’exerce pas de zone de tacle. Une commande de son contrôleur coûte 1 PA et permet soit un déplacement de 4, soit une attaque adjacente à 60 % appliquant entrave sans dégâts ; le jeton est retiré après cette attaque. Pas de cycle de reproduction instantané. Le parasitisme persistant est une règle narrative distincte, hors classement. Un jeton n’ajoute jamais sa propre activation complète.

## Tourelle de sentinelle
PV4, AR0 ; pas de déplacement, pas de Nexus, pas d’activation autonome. Son opérateur actif utilise 1 PA et un jeton de tir pour une salve à portée 5, dégâts 2, TEC de l’opérateur. Trois salves maximum ; disparition à remise en jeu. Un seul exemplaire sur le terrain par équipe.

## Drone de reconnaissance de scénario
PV2, AR0 ; déployé sur un point de mission, ne bloque pas les cases de joueur, ne transporte pas le Nexus et ne marque jamais. Son contrôleur dépense 1 PA pour un scanner à portée 4 ; deux usages par mission. Un drone détruit ne peut pas être redéployé sans règle de scénario.

# Progression : exemples de choix exclusifs

Un même bonus ne peut pas être acheté deux fois sous deux noms. Les prix ci-dessous s’ajoutent à la valeur d’équipe. Choisir au plus trois talents et respecter les exclusions.

| Talent | Coût | Effet | Incompatibilité |
|---|---:|---|---|
| Réception préparée | 20 | +5 au jet combiné comme receveur, maximum 95 | receiver natif |
| Mains sûres | 20 | +10 ramassage marqué, maximum 95 | sure_hands natif |
| Pas latéral | 25 | +10 esquive, maximum 95 | agile natif |
| Ancrage | 25 | Réduit la première poussée du round de 1 | braced natif |
| Soin renforcé | 20 | +1 PV par kit organique | field_medic natif |
| Batterie augmentée | 25 | Énergie maximale +1, pas de régénération en plus | cooling natif ; Yautja seulement |
| Discipline de feu | 20 | Ignore suppression | steady natif |
| Bras de levier | 25 | +10 au jet de plaquage offensif | heavy_grip natif |

Ces talents ne sont pas disponibles au prototype avant leur résolution et leurs tests. Les sélections classées à profils fixes ignorent les talents de carrière.
