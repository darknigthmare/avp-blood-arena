# CATALOGUE DES ACTIONS ET PASSIFS — 0.1

**Statut : spécifié, non implémenté.** Les actions communes ne se cumulent pas avec leurs variantes pour produire une troisième dépense ou une seconde attaque. Le GDD gouverne la chronologie et les formules. Les valeurs de portée des attaques supposent toujours une ligne de vue/contact valide.

## Déplacement — `move`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Jusqu’à M cases ; M−1 avec Nexus, minimum 2. Un seul déplacement normal par activation. Esquive selon le chemin.

Restrictions : Grille 8 directions, coins bloqués interdits, destination et chemin inoccupés.

## Sprint — `sprint`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Jusqu’à 2 cases après un déplacement normal. Même modèle d’esquive.

Restrictions : Une fois par activation ; exige move déjà utilisé.

## Désengagement prudent — `disengage`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Une case légale sans jet d’esquive ; consomme le déplacement normal.

Restrictions : Règles communes du GDD.

## Se relever — `stand`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Retire prone. Interdit si entravé ; se libérer reste possible au sol.

Restrictions : Règles communes du GDD.

## Ramasser — `pickup`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Nexus sur la case ; automatique sans marquage, sinon jet du GDD. Échec : dispersion et fin d’activation.

Restrictions : Règles communes du GDD.

## Sécuriser — `secure`

Coût : 2 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Ramassage garanti depuis sa case même marquée. Unité debout et capable de porter.

Restrictions : Règles communes du GDD.

## Transmission — `handoff`

Coût : 1 PA ; offensive : non ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Nexus à un allié adjacent capable de porter ; utilise l’unique transfert d’équipe du round.

Restrictions : Règles communes du GDD.

## Passe — `pass`

Coût : 1 PA ; offensive : non ; portée déclarée : 8 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Portée 8 ; interception puis jet combiné selon GDD. Échec : dispersion et fin d’activation.

Restrictions : Règles communes du GDD.

## Déposer — `score`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Sur une case de but adverse, debout, non entravé et porteur : +3 points et fin de séquence.

Restrictions : Règles communes du GDD.

## Frappe — `strike`

Coût : 1 PA ; offensive : oui ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Test de mêlée du GDD ; dégâts 3, +1 si FOR≥5, moins armure, minimum 1.

Restrictions : Règles communes du GDD.

## Plaquage — `tackle`

Coût : 1 PA ; offensive : oui ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Choix avant jet : pousser d’une case ou faire tomber. Test FOR contre FOR. Aucun dégât.

Restrictions : Règles communes du GDD.

## Garde — `guard`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Posture donnant −15 aux chances de mêlée subie seulement ; frappe de réaction à usage unique sur arrivée au contact. Une réaction maximum par round ; expiration début prochaine activation.

Restrictions : Debout, non entravé. Une réaction ne déclenche pas de réaction.

## Se libérer — `release`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Retire entrave ; immunité à une nouvelle entrave jusqu’à la fin de la prochaine activation. Aucun jet.

Restrictions : Règles communes du GDD.

## Rafale de fusil — `rifle`

Coût : 1 PA ; offensive : oui ; portée déclarée : 6 ; jetons de tir : 1 ; énergie : 0. Charges par match : 3.

Tir standard ; dégâts 3 ; réserve abstraite de 3 salves, pas trois balles individuelles.

Restrictions : Règles communes du GDD.

## Rafale de smartgun — `smartgun`

Coût : 2 PA ; offensive : oui ; portée déclarée : 7 ; jetons de tir : 1 ; énergie : 0. Charges par match : 2.

Tir standard ; dégâts 4, ignore 1 armure ; sur succès applique suppression non cumulable.

Restrictions : Règles communes du GDD.

## Tir de fusil court — `shotgun`

Coût : 1 PA ; offensive : oui ; portée déclarée : 3 ; jetons de tir : 1 ; énergie : 0. Charges par match : 3.

Tir standard ; dégâts 3 ; +10 à la probabilité à portée 1, sans dépasser 95.

Restrictions : Règles communes du GDD.

## Soin organique — `heal`

Coût : 1 PA ; offensive : non ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Rend 3 PV à un allié humain adjacent encore en jeu. Ne retire pas les blessures de carrière et ne ranime pas.

Restrictions : Règles communes du GDD.

## Réparation — `repair`

Coût : 1 PA ; offensive : non ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Rend 3 PV à un allié synthétique ou une tourelle encore en jeu, adjacent.

Restrictions : Règles communes du GDD.

## Balayage de capteur — `scanner`

Coût : 1 PA ; offensive : non ; portée déclarée : 5 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Neutralise les bonus de camouflage ennemis dans un rayon 5 et révèle les pièges de ce rayon jusqu’à la fin du round ; aucun tir ni dégât.

Restrictions : Règles communes du GDD.

## Coordination — `order`

Coût : 1 PA ; offensive : non ; portée déclarée : 4 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Choisit un allié à portée 4 avec ligne de vue : +10 à son prochain jet de passe ou ramassage avant la fin du round ; une fois par round et par cible, non cumulable.

Restrictions : Règles communes du GDD.

## Déployer une sentinelle — `sentry`

Coût : 2 PA ; offensive : non ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Charges par match : 1.

Place une tourelle sur une case libre adjacente : 4 PV, ARM0, portée 5, dégâts 2. Pas d’activation autonome. L’opérateur peut ensuite dépenser 1 PA + 1 jeton de tir pour tirer depuis elle, avec sa TEC ; 3 salves de tourelle par match. Une tourelle maximum par équipe.

Restrictions : Pas sur le Nexus, un but, une mise en jeu ou une sortie de formation ; pas de dernier chemin coupé. La tourelle est détruite aux remises en jeu, sans restitution de charge.

## Bond de repositionnement — `leap`

Coût : 1 PA ; offensive : non ; portée déclarée : 3 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Remplace move : destination libre à portée 3 et ligne de trajectoire sans obstacle haut. Franchit obstacle bas ; ne fait aucun dégât. Pas de Nexus transporté.

Restrictions : Règles communes du GDD.

## Bond d’attaque — `pounce`

Coût : 2 PA ; offensive : oui ; portée déclarée : 3 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Remplace move et frappe : bond jusqu’à 3 cases vers une case libre adjacente à la cible, puis frappe standard. Consomme l’action offensive même si la frappe rate. Pas de Nexus.

Restrictions : Règles communes du GDD.

## Jet acide — `acid_spit`

Coût : 1 PA ; offensive : oui ; portée déclarée : 5 ; jetons de tir : 1 ; énergie : 0. Charges par match : 3.

Tir standard ; dégâts 2 acides ignorant l’armure. Les Xénomorphes immunisés ne sont pas des cibles légales. La case touchée reçoit une flaque si la cible subit des dégâts.

Restrictions : Règles communes du GDD.

## Entrave de résine — `resin`

Coût : 1 PA ; offensive : oui ; portée déclarée : 3 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Jet TEC contre AGI selon formule de tir à portée 3 ; pas de dégât. Sur succès : entrave. N’utilise pas de jeton de tir car capacité de contrôle sans dommage ; 2 usages par match.

Restrictions : Règles communes du GDD.

## Balayage de queue — `tail_sweep`

Coût : 1 PA ; offensive : oui ; portée déclarée : 2 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Cible à portée 2 et ligne de contact libre ; jet de plaquage, chute seulement, aucun dégât. Ne déclenche pas le sang acide à distance 2.

Restrictions : Règles communes du GDD.

## Intimidation — `roar`

Coût : 1 PA ; offensive : oui ; portée déclarée : 3 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Cible à portée 3, ligne de vue : jet FOR contre AGI, sur succès suppression. Les synthétiques sont immunisés à cette action précise.

Restrictions : Règles communes du GDD.

## Charge lourde — `rush`

Coût : 2 PA ; offensive : oui ; portée déclarée : 4 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Remplace move : avancer en ligne droite de 2 à 4 cases légales puis plaquage adjacent ; sur succès poussée de 2 cases, chaque case vérifiée ; premier obstacle provoque chute sur la dernière case libre. Pas de dégâts gratuits.

Restrictions : Règles communes du GDD.

## Libérer un Facehugger — `spawn_parasite`

Coût : 2 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Charges par match : 1.

PvE seulement. Un jeton de scénario apparaît adjacent ; aucun joueur supplémentaire permanent, aucun dépôt ni passe. Sa commande coûte ensuite 1 PA à son contrôleur.

Restrictions : Scénarios uniquement ; résolution du jeton dans la fiche Soutiens. Interdit en standard.

## Frappe de Ravager — `ravage`

Coût : 2 PA ; offensive : oui ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Frappe de mêlée à portée 1, dégâts de base 6 moins armure ; pas d’exécution automatique, ni second coup.

Restrictions : Règles communes du GDD.

## Camouflage — `cloak`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 2. Pas de réserve de charges dédiée.

Jusqu’à prochaine activation ou attaque : −15 aux chances de tir adverse à distance≥3. Position publique en standard. Interdit avec Nexus ; prise du Nexus annule.

Restrictions : Règles communes du GDD.

## Plasma caster — `plasma`

Coût : 2 PA ; offensive : oui ; portée déclarée : 7 ; jetons de tir : 1 ; énergie : 2. Pas de réserve de charges dédiée.

Tir standard ; dégâts 4 et ignore 1 ARM ; ligne de vue requise. Projectile télégraphié dans la présentation, pas de dégâts supplémentaires sur le décor.

Restrictions : Règles communes du GDD.

## Combi-stick en allonge — `spear`

Coût : 1 PA ; offensive : oui ; portée déclarée : 2 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Frappe standard à portée 2, ligne de contact requise ; pas de retour acide depuis une cible à distance 2.

Restrictions : Règles communes du GDD.

## Filet — `net`

Coût : 1 PA ; offensive : oui ; portée déclarée : 4 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Jet TEC contre AGI selon formule de tir, portée 4. Entrave sans dégâts. Aucun jeton de tir ; deux filets par match, immunité anti-chaîne respectée.

Restrictions : Règles communes du GDD.

## Smart disc — `disc`

Coût : 1 PA ; offensive : oui ; portée déclarée : 5 ; jetons de tir : 1 ; énergie : 0. Charges par match : 2.

Tir standard ; dégâts 3. Une seule cible dans le standard. Ignore couverture partielle mais pas obstacle opaque. Deux lancers disponibles par match.

Restrictions : Règles communes du GDD.

## Arc de chasse — `bow`

Coût : 1 PA ; offensive : oui ; portée déclarée : 6 ; jetons de tir : 1 ; énergie : 0. Charges par match : 3.

Tir standard ; dégâts 3 ; ne cumule pas un bonus de camouflage après le tir, qui annule la posture.

Restrictions : Règles communes du GDD.

## Kit de chasse — `medkit_yautja`

Coût : 1 PA ; offensive : non ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Rend 3 PV à soi-même ou un Yautja adjacent encore en jeu ; annule son propre camouflage.

Restrictions : Règles communes du GDD.

## Piège visible — `trap`

Coût : 1 PA ; offensive : non ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Place adjacent sur case vide : premier ennemi entrant subit entrave sans dégâts, puis piège consommé. Piège visible en standard. Durée jusqu’à la prochaine remise en jeu ; deux maximum par équipe.

Restrictions : Pas sur but, Nexus, formation ou point de réception. Immunité à entrave respectée ; cible immunisée détruit le piège sans être entravée.

## Barricade légère — `barrier`

Coût : 2 PA ; offensive : non ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Charges par match : 1.

Obstacle bas de 3 PV placé adjacent ; bloque le mouvement et donne couverture partielle. Deux maximum par équipe ; disparaît à remise en jeu.

Restrictions : Même restrictions que sentry, et aucun chemin essentiel ne peut être fermé.

## Bâton incapacitant — `stun_baton`

Coût : 1 PA ; offensive : oui ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Frappe de mêlée ; dégâts de base 2. Sur succès impose suppression, pas de perte totale d’activation.

Restrictions : Règles communes du GDD.

## Percussion industrielle — `ram`

Coût : 1 PA ; offensive : oui ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Pas de réserve de charges dédiée.

Plaquage FOR contre FOR ; sur succès pousse d’une case et inflige 1 dégât ignorant ARM. Une seule cible ; une attaque offensive.

Restrictions : Règles communes du GDD.

## Surcadence — `overclock`

Coût : 1 PA ; offensive : non ; portée déclarée : 3 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Un allié synthétique à portée 3 reçoit +1 M sur son prochain déplacement normal avant fin du round. Pas de PA ni d’activation en plus ; non cumulable.

Restrictions : Règles communes du GDD.

## Récupération de matériel — `salvage`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Charges par match : 1.

Récupère une salve de rifle ou shotgun pour soi-même, sans dépasser réserve initiale ; une fois par match ; ne donne pas de jeton de tir.

Restrictions : Règles communes du GDD.

## Fumigène — `smoke`

Coût : 1 PA ; offensive : non ; portée déclarée : 3 ; jetons de tir : 0 ; énergie : 0. Charges par match : 1.

Zone de rayon 1 centrée à portée 3 ; −15 aux tirs qui traversent la zone, jusqu’à fin du round suivant ; ne bloque pas le déplacement et ne masque pas la position en standard.

Restrictions : Règles communes du GDD.

## Concentration de porteur — `boost_pass`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

+10 au prochain jet de transmission ou passe de l’acteur avant fin du round. Pas d’effet si pas de jet ; ne crée pas de transfert additionnel.

Restrictions : Règles communes du GDD.

## Pansement de fortune — `self_patch`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Charges par match : 1.

Rend 2 PV à soi-même si humain, une fois par match ; ne retire aucune entrave.

Restrictions : Règles communes du GDD.

## Régénération de carapace — `resin_patch`

Coût : 1 PA ; offensive : non ; portée déclarée : 0 ; jetons de tir : 0 ; énergie : 0. Charges par match : 1.

Rend 2 PV à soi-même si Xénomorphe, une fois par match ; pas d’effet à 0 PV.

Restrictions : Règles communes du GDD.

## Immobilisation de capture — `capture`

Coût : 1 PA ; offensive : oui ; portée déclarée : 1 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Jet de plaquage adjacent ; sur succès entrave au lieu de pousser ou faire tomber. Aucun parasitisme instantané en standard.

Restrictions : Règles communes du GDD.

## Désignation de duel — `duel`

Coût : 1 PA ; offensive : non ; portée déclarée : 5 ; jetons de tir : 0 ; énergie : 0. Charges par match : 2.

Marque un adversaire à portée 5 : +10 au prochain jet de frappe de l’acteur contre lui avant fin du round suivant ; aucun point de score ou attaque gratuite.

Restrictions : Règles communes du GDD.

# Passifs

## `none`

Aucun passif supplémentaire ; traits d’espèce et règles communes uniquement.

## `agile`

+10 points au test d’esquive de l’unité, dans la borne de 95 %.

## `sure_hands`

+10 points aux tests de ramassage sous marquage, dans la borne de 95 %.

## `receiver`

+5 points au jet combiné de passe lorsque cette unité reçoit ; maximum 95 %.

## `bodyguard`

La première attaque directe du round contre un allié adjacent peut rediriger 1 dégât vers cette unité, si elle est debout et dispose de sa réaction. Consomme cette réaction ; pas de chaîne de gardes.

## `steady`

Ignore l’état suppression ; ne protège ni de l’entrave ni de la chute.

## `braced`

La première poussée subie de chaque round est réduite d’une case, minimum zéro ; une chute choisie directement n’est pas annulée.

## `spotter`

Son scanner coûte toujours une charge, mais sa portée devient 6 au lieu de 5.

## `field_medic`

Son soin organique rend 4 PV au lieu de 3 ; nombre de kits inchangé.

## `technician`

Son action repair rend 4 PV au lieu de 3 ; ne permet pas de ranimer.

## `interceptor`

+10 points à son jet d’interception, dans la borne de 70 %.

## `pack`

+5 supplémentaires au soutien de mêlée quand au moins un allié soutient déjà ; bonus total de soutien plafonné à +15.

## `stalker`

Sa première frappe de l’activation gagne +10 points si aucun adversaire ne le marquait au début de cette activation ; maximum 95 %.

## `acid_guard`

Son retour de sang acide inflige toujours 1, jamais 2 ; la flaque qu’il laisse dure un round supplémentaire. Ne se cumule pas avec elle-même.

## `heavy_grip`

+10 points au jet de plaquage offensif, maximum 95 % ; aucun bonus au dégât de frappe.

## `efficient_cloak`

Le camouflage de cette unité coûte 1 Énergie au lieu de 2, toujours 1 PA.

## `rangefinder`

Ignore les cinq premiers points de malus de distance au tir, pas la couverture.

## `net_tech`

Filet : portée 5 au lieu de 4 ; charges et immunités inchangées.

## `disc_tech`

Disque : +5 points de probabilité, maximum 95 % ; aucune seconde cible.

## `ritual_focus`

La désignation de duel donne +15 au lieu de +10, sans cumul.

## `cooling`

Réserve maximale d’Énergie 4 au lieu de 3 ; régénération inchangée.

## `leader`

Coordination : portée 5 au lieu de 4 ; aucun ordre supplémentaire par round.

## `salvager`

Salvage restitue deux salves au lieu d’une, sans dépasser réserve initiale.

## `runner`

Si l’unité commence son activation sans port du Nexus et sans ennemi à distance≤2, son déplacement normal gagne 1 case pour cette activation seulement.

## `grit`

Une seule fois par match, la première attaque qui laisserait cette unité à 0 PV la laisse à 1 PV. Ne protège pas contre les dégâts environnementaux et n’active aucun soin.

## `resin_worker`

Entrave de résine : portée 4 au lieu de 3 ; charges inchangées.

## `command_link`

Surcadence : portée 4 au lieu de 3 ; toujours non cumulable et sans PA additionnel.

# Règles transversales d’intégration

Une attaque qui coûte une charge la consomme après validation, même en cas d’échec du jet. Une commande invalide ne coûte rien et ne fait avancer ni le PRNG ni le round. Un objet déployé ne ferme jamais le dernier chemin vers un but ou une mise en jeu. Les effets temporaires portent un identifiant d’expiration explicite, pas une vague durée « un tour ».

Toutes les fiches peuvent disposer des actions communes compatibles. En revanche un passif qui améliore une action ne lui donne pas implicitement accès : un mécanicien ayant technician ne peut réparer que s’il possède effectivement repair dans son loadout. Les équipements doivent déclarer cette action supplémentaire et son coût. Un passif natif inutilisé par le loadout initial est annoncé dans l’interface, jamais transformé en compétence imaginaire.

La version initiale n’emploie pas le regard réel du joueur comme ligne de vue : la géométrie logique décide. Aucune image, vidéo ou animation ne remplace un effet de règle.
