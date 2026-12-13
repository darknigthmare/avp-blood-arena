# ALIEN VS PREDATOR: BLOOD ARENA — Bible du jeu

Version documentaire du 13 décembre 2026.

## La conception originale est restaurée

L’archive historique **AVP_Blood_Arena_GDD_Rosters_Codex_v0_1.zip**, préparée le **9 septembre 2026**, contient une véritable bible complète. Ses principaux documents sont restaurés à l’identique sous **docs/bible/original-0.1/**. Les empreintes et tailles des copies figurent dans [le registre de restauration](bible/original-0.1/SOURCE_RESTAURATION.json).

| Lecture | Document restauré |
|---|---|
| Vision, univers, règles, campagnes, économie, hubs, interface et production | [01 — Game Design complet](bible/original-0.1/01_GAME_DESIGN_COMPLET.md) |
| Neuf équipes, 66 archétypes et douze profils de Chroniques | [02 — Rosters complets](bible/original-0.1/02_ROSTERS_COMPLETS.md) |
| Actions et passifs | [04 — Catalogue d’actions](bible/original-0.1/04_CATALOGUE_ACTIONS.md) |
| Critères de validation du produit conçu | [05 — Tests d’acceptation](bible/original-0.1/05_TESTS_ACCEPTATION.md) |
| Sources, créations originales et continuités | [06 — Sources et continuité](bible/original-0.1/06_SOURCES_ET_CONTINUITE.md) |
| Décisions fondatrices | [Décisions 0.1](bible/original-0.1/DECISIONS.md) |
| État à la livraison du dossier de conception | [Statut historique](bible/original-0.1/IMPLEMENTATION_STATUS.md) |

Les documents totalisent **160 891 octets**, copiés sans modification. Les scripts, données et prompt d’implémentation du pack restent des éléments d’archive ; ils ne sont pas injectés dans le moteur actuel par cette restauration.

## Concept demandé et piliers

La conversation du 9 septembre 2026 retient un mélange **AVP et sport tactique à la Blood Bowl**, avec GDD, rosters et cahier des charges de réalisation.

Le concept original met le **score avant les éliminations**, des espèces réellement asymétriques, une prévisualisation des risques, une équipe persistante et des conséquences après les matchs. Le **Circuit Noir** et le **Nexus** sont des créations du jeu, pas des éléments prétendument officiels de la franchise.

La boucle est : composer une équipe ; préparer le match ; lire le terrain ; activer alternativement les unités ; transporter et déposer le Nexus ; traiter blessures et récompenses ; améliorer équipe et hub ; choisir le prochain engagement.

## Règles fondatrices de la version 0.1

Le GDD spécifie **sept contre sept**, effectifs de dix à douze, budget initial de mille, terrain de **24 × 14 cases**, deux mi-temps de six rounds, deux points d’action par activation et une offensive au maximum. Chaque équipe dispose de deux tirs et d’un transfert de Nexus par round. Un dépôt rapporte **trois points** ; une élimination n’en rapporte aucun.

Ces valeurs sont des **hypothèses de conception pour le prototype**. Leur restauration ne constitue ni une nouvelle validation d’équilibrage ni une affirmation qu’elles sont toutes implémentées à l’identique aujourd’hui.

## Modes, récit et direction

**Nexus League** porte le règlement sportif. **Black Circuit**, **Trials of the Hunt** et **Hive Ascendant** sont les trois campagnes asymétriques proposées. **Carnage** rassemble les expérimentations ; **Chroniques** accueille les rencontres de continuités différentes sans inventer une chronologie officielle unique.

Le ton combine horreur industrielle, violence tactique et satire des organisateurs. Les motivations sont propres aux équipes : récupération ou extraction humaines, épreuve de chasse Yautja, protection de ruche. Le sport ne transforme pas les Xénomorphes en mascottes consentantes.

Le prototype est conçu en **isométrie 2D**. Roster, visuels, animation, UI, audio, progression, sauvegardes et accessibilité sont détaillés dans le GDD et ses critères d’acceptation.

## Différence avec la reconstruction actuelle

Le [README courant](../README.md) décrit une relance technique avec match, grille, factions, IA/local et codex. Il indique aussi les écarts avec les versions historiques 0.30/0.36. La présente contribution restaure la **conception 0.1**, pas l’application historique complète.

Les profils provisoires du codex ne deviennent pas vérifiés parce qu’un archétype porte un nom voisin dans la bible. Les références à Alien_base restent documentaires ; elles n’accordent pas automatiquement une équivalence de statistiques, une fidélité visuelle ou un statut canonique.

## Priorités de reprise

1. Comparer les règles actuelles au GDD et consigner les écarts voulus.
2. Relier chaque archétype à son statut réel : conçu, présent, jouable, illustré, vérifié.
3. Vérifier score, possession, transfert et limites d’activation avant d’élargir le roster.
4. Traiter campagnes, carrière et ligues comme des systèmes à restaurer ou produire, sans menus de promesse.
5. Contrôler sauvegardes, blessures, récompenses et reprise d’un match.
6. Mesurer l’équilibrage par des parties humaines après les contrôles de règles.

Les mentions historiques d’une hypothèse de licence ou de références externes sont préservées comme contexte du dossier. Elles ne constituent pas une nouvelle preuve de droits ou de fidélité. Aucun gameplay, média ou déploiement n’est modifié par cette contribution.

