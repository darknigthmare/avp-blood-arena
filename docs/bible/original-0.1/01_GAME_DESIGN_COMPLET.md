# ALIEN VS PREDATOR: BLOOD ARENA
## Game Design Document — version de conception 0.1

**Statut : spécification originale, non implémentée.** Tous les chiffres sont des valeurs de départ destinées au prototypage et aux tests, pas un équilibrage déjà validé. Ce document ne revendique ni des règles officielles AVP ni la reconstitution de mécaniques inédites d'un jeu annulé. Le titre exact du projet annulé évoqué reste à confirmer ; aucun contenu de ce dossier ne lui est attribué comme un fait.

**Périmètre :** jeu autonome de sport tactique violent, gestion persistante d'équipe, campagnes asymétriques et ligues. Utilisation directe des noms Alien / Predator / AVP, conformément à l'hypothèse de licence du brief. Les règles sportives, les organisateurs, les personnages originaux et les spécialisations sont des créations pour Blood Arena. Les éléments de médias différents sont identifiés plutôt que présentés comme une continuité officielle unique.

---

# 1. Vision et promesse

Diriger une équipe dont chaque membre compte, gagner un match par une manœuvre réellement préparée, puis vivre avec les conséquences. Le joueur doit pouvoir se souvenir d'un Runner qui a sauvé une finale, d'un Marine devenu capitaine après une blessure, ou d'un chasseur qui a sacrifié un trophée pour sécuriser la victoire.

Le jeu emprunte à Blood Bowl l'idée générale d'un sport tactique brutal et d'un entraîneur qui développe son équipe [S1]. Il ne reprend pas automatiquement son règlement, son économie ou ses tableaux. L'asymétrie AVP constitue notre deuxième pilier : mobilité biologique, technologie de chasse et coopération militaire. Les références officielles de Hunting Grounds et Fireteam Elite confirment les équipements et familles de menaces utilisés comme points d'ancrage, pas leurs chiffres dans Blood Arena [S2–S3].

**Piliers :** le score avant le massacre ; des espèces réellement différentes ; une décision lisible avant chaque risque ; une équipe persistante ; une mise en scène de jeu vidéo et non de tableau de bord web.

**Anti-objectifs :** pas de deathmatch maquillé en sport ; pas de tir illimité d'un bout du terrain à l'autre ; pas de Xénomorphe transformé en mascotte sympathique ; pas de camouflage sans contre ; pas de progression vendue comme un avantage compétitif ; pas de menus de modes factices.

Le mélange n'inclut pas automatiquement des équipes d'Orques ou de Space Marines : Warhammer sert ici de référence de structure sportive. Un véritable crossover de franchises serait un module séparé, et non une modification silencieuse du postulat.

# 2. Fiction : le Circuit Noir

Le Circuit Noir est notre fiction originale : une organisation clandestine transforme des opérations de récupération, des épreuves rituelles et des expériences de confinement en retransmissions à score. Les entreprises achètent des données, des clans dissidents y recherchent des adversaires exceptionnels, et des équipes humaines tentent de payer leur extraction ou de détruire les organisateurs.

Le joueur ne considère pas tous les participants comme des sportifs consentants. Une équipe humaine veut ramener un dispositif à son sas d'extraction. Un groupe Yautja cherche à déposer une prise dans un réceptacle rituel. Une ruche récupère une capsule émettant un signal associé à une menace contre son nid. Les mêmes actions produisent un score pour le spectateur, mais les motivations diégétiques diffèrent.

Le **Nexus** est une capsule d'arène originale, blindée et équipée de prises mécaniques. Ce n'est ni un œuf vivant, ni un artefact officiel des Ingénieurs, ni une technologie présentée comme canon. Son enveloppe justifie sa persistance malgré les projections acides. Sa forme reste identique en compétition pour préserver la lecture ; les habillages narratifs ne changent pas ses collisions.

Le contrôle des Xénomorphes relève de mécanismes propres à notre fiction : commandes de ruche pour leur campagne, dispositifs de confinement pour les organisateurs. Une rupture de contrôle appartient à un scénario annoncé, jamais à une perte aléatoire d'autorité du joueur dans un match classé.

Trois registres coexistent sans brouiller la promesse : horreur industrielle pendant l'exploration, violence tactique en match, satire froide des financeurs dans les interludes. L'humour ne transforme pas les créatures en clowns.

# 3. Architecture du produit

Le mode principal est **Nexus League**, avec ses règles symétriques de score et des équipes asymétriques. Il porte le tutoriel, l'escarmouche, la ligue solo, le local et le multijoueur futur.

**Black Circuit** est la campagne humaine. **Trials of the Hunt** est la campagne Yautja. **Hive Ascendant** est la campagne de ruche. Elles partagent le moteur tactique, mais leurs objectifs, leurs hubs et leurs décisions diffèrent. Une mission d'extraction ne se contente pas de renommer un touchdown.

**Carnage** regroupe les règles expérimentales : dangers mortels, équipes de laboratoire, invasions, monstres géants. **Chroniques** regroupe les personnages et confrontations d'époques différentes. Ces modes ne doivent pas polluer l'équilibrage du classement standard.

Le prototype demandé à Codex couvre trois équipes principales, une arène homologuée, une petite ligue, le local et l'IA. Le produit complet décrit ici est plus large. Les étapes de production sont explicites dans le prompt ; aucune étape non réalisée ne doit apparaître comme jouable.

# 4. Boucle principale

Préparer une composition et un plan ; observer le terrain et la formation adverse ; disputer un match ; traiter blessures, récompenses et rivalités ; investir dans l'équipe ou son hub ; choisir le prochain engagement.

Dans une activation : lire les déplacements et menaces ; prévisualiser le coût et le risque ; engager une action ; regarder sa résolution ; décider de la deuxième action ou conserver une posture de réaction. Le spectacle ne doit jamais masquer une information nécessaire.

Une défaite peut raconter quelque chose sans condamner la sauvegarde. La carrière conserve l'historique du résultat, mais accorde toujours de quoi réaligner une équipe minimale. Les modes de mort définitive sont des choix explicites, avec confirmation et sauvegarde distincte.

# 5. Règlement Nexus Standard 0.1

## 5.1 Équipes, terrain et score

Chaque équipe aligne **7 unités**, choisies dans un effectif de **10 à 12**. Le recrutement initial dispose de **1 000 points de recrutement**. Les points sont une unité d'équilibrage, pas une conversion entre crédits humains et trophées Yautja. Les effectifs de départ proposés dans les données sont légaux et coûtent au plus 1 000.

Chaque archétype possède une limite d'effectif. Sur le terrain : un seul Leader, un seul Lourd, pas de Star dans le standard initial. Un personnage cumulant plusieurs tags consomme toutes les limites correspondantes. Une équipe ne peut pas contourner les limites en utilisant deux noms pour le même profil.

Le terrain homologué mesure **24 × 14 cases**, coordonnées x=0..23 et y=0..13. L'équipe A attaque vers x=23 ; B vers x=0. Les quatre cases de but sont y=5..8 sur la ligne de fond concernée. Une case de fond hors de cette ouverture n'est pas un but. La case doit être libre et accessible au sol.

Un match comprend **deux mi-temps de six rounds**. Chaque round permet au maximum une activation à chaque unité encore disponible. Chaque dépôt du Nexus rapporte **3 points**. Les éliminations ne donnent aucun point de score. Il n'existe aucun bonus caché de victoire pour les trophées, les dégâts ou le nombre de tirs.

Le match rapide vise environ 25 à 45 minutes après apprentissage : c'est une cible de conception à mesurer, pas une durée testée. Le mode express utilise deux mi-temps de quatre rounds et un terrain spécifique plus court, dans un ruleset séparé.

## 5.2 Mise en place et ordre de jeu

Une graine enregistrée détermine le tirage initial. Le gagnant choisit de recevoir le Nexus ou le côté ; l'autre choix revient à l'adversaire. En prototype, le côté n'a aucun avantage géométrique. Les formations sont placées dans x=2..6 pour A et x=17..21 pour B, sans superposition ni occupant sur le Nexus. Le Nexus commence au sol en (4,6) pour une réception A ou (19,7) pour une réception B. Son ramassage exige une action.

L'équipe qui défend commence le premier round de chaque nouvelle séquence. Ensuite, la première équipe alterne à chaque round au sein de cette séquence. Après son activation, le joueur rend la main à l'adversaire. Si celui-ci n'a plus d'unité non activée, les activations restantes sont terminées par l'autre équipe. Aucun personnage ne gagne de deuxième activation pour compenser un effectif réduit.

Après un but, le round courant est consommé : toutes ses activations restantes sont annulées, puis commence le round suivant avec une remise en jeu pour l'équipe qui a encaissé. Cela constitue une règle d'arrêt de séquence, pas un turnover de toute l'équipe sur une simple action ratée. Un but à la fin du round 6 entraîne directement la mi-temps ; au round 12, le résultat final.

La deuxième mi-temps inverse les côtés et donne la réception à l'équipe qui n'avait pas reçu au début du match. Les coordonnées de formation et de but sont transformées, pas recopiées dans plusieurs systèmes.

## 5.3 Points d'action et déplacements

Une unité active reçoit **2 PA**. Les actions offensives sont limitées à **une par activation**, même quand il reste un PA. Toute capacité infligeant des dégâts, imposant un déplacement hostile ou appliquant une entrave compte comme offensive, sauf mention explicite d'une réaction.

Déplacement normal : 1 PA, jusqu'à M cases, une fois par activation. Huit directions, coût 1 par case. Une diagonale est interdite si l'une de ses deux cases orthogonales intermédiaires bloque le passage. Toutes les unités bloquent le passage, alliées comprises. Une case occupée n'est pas une destination légale.

Sprint : 1 PA, jusqu'à 2 cases supplémentaires, seulement après un déplacement normal. Il n'autorise pas une troisième action. Le port du Nexus réduit M de 1, avec un minimum de 2 ; le sprint reste de 2 cases. Un saut spécial utilise son propre PA et remplace le déplacement normal ; il ne s'y ajoute pas gratuitement.

Désengagement prudent : 1 PA, déplacement d'une case sans test, remplace le déplacement normal. Se relever : 1 PA. Attendre ou terminer l'activation ne restitue pas les PA à une autre unité.

La distance de portée est la distance de Chebyshev au sol. Les itinéraires emploient le graphe réellement accessible. Une portée d'arme n'autorise jamais à traverser un mur opaque.

## 5.4 Marquage, esquive et chute

Une unité ennemie debout et non entravée exerce un marquage sur ses huit cases adjacentes, sauf à travers un angle ou obstacle interdisant le contact. Une unité au sol ou neutralisée n'exerce aucun marquage.

Une action de déplacement quittant ou traversant un marquage déclenche au plus **un test d'esquive pour l'ensemble de cette action**. Le moteur analyse tout le chemin choisi, retient l'Agilité adverse la plus élevée rencontrée et au plus deux marqueurs simultanés. La probabilité est :

`clamp(70 + 5 × (AGI mobile − AGI défenseur) − 10 × (marqueurs supplémentaires), 10, 95)`.

Le test intervient avant le premier pas risqué. Sur échec, l'unité reste sur sa dernière case sûre, tombe et termine son activation. Le Nexus tombe et se disperse. Aucun dégât direct n'est infligé par cette chute standard. Les autres unités de l'équipe ne perdent pas leur future activation. Un déplacement annoncé comme sûr ne consomme pas de tirage aléatoire.

## 5.5 Nexus : prise, passe, réception et but

Ramasser : 1 PA, depuis la case du Nexus. Sans marquage, réussite automatique. Sous marquage : `clamp(65 + 5 × TEC − 10 × nombre de marqueurs, 10, 95)`. Le nombre de marqueurs est plafonné à deux pour cette formule. Sur échec, le Nexus est dispersé et l'activation se termine. Sécuriser : 2 PA, ramassage garanti même sous marquage, à condition de pouvoir manipuler le Nexus.

Transmission : 1 PA vers un allié adjacent au sol, debout et capable de porter. Réussite automatique si le receveur n'est pas marqué ; sinon `clamp(75 + 5 × TEC receveur − 10 × marqueurs, 10, 95)`. Pas d'interception d'une transmission adjacente. Un échec disperse depuis la case du receveur et termine l'activation du donneur.

Passe : 1 PA, portée maximale 8 cases, ligne de vue dégagée. Une seule passe **ou** transmission par équipe et par round. Une réception ne réactive jamais un joueur déjà utilisé. La probabilité combinée de lancer/réception est :

`clamp(80 + 5 × min(TEC lanceur, TEC receveur) − 5 × max(0, distance − 3) − 10 × min(2, marqueurs lanceur + marqueurs receveur), 10, 95)`.

L'interception est résolue avant ce jet combiné. Un seul adversaire éligible peut tenter : debout, non marqué, au sol, capable de porter, avec une réaction disponible, situé à une case au plus du segment de passe hors de ses extrémités. L'éligible présentant la meilleure probabilité est retenu ; les égalités sont départagées par distance au segment puis identifiant stable. La probabilité est `clamp(30 + 5 × AGI intercepteur − 5 × TEC lanceur, 5, 70)`. La réaction est consommée même si le jet échoue. Une interception réussie transfère le Nexus et termine l'activation du lanceur.

Sur passe ratée, le Nexus se disperse depuis la case du receveur. Un unique d8 choisit une des huit directions fixes. Si la case est invalide, une recherche en largeur avec ordre stable cherche la case de sol libre la plus proche, accessible depuis les deux buts. Pas de nouveau tirage pour contourner un obstacle. En l'absence de solution, retour au point de secours de l'arène : le jeu ne boucle pas.

**Déposer** : 1 PA, porteur debout situé sur une case de but ennemie. Aucun jet. Un déplacement forcé dans le but ne marque pas. Une unité projetée, au plafond, entravée ou hors combat ne peut pas déposer. Ni une passe dans le but, ni un Nexus au sol dans le but ne marque seul.

## 5.6 Attaques, dégâts et poussées

Frappe standard : 1 PA, portée 1, une seule cible. Probabilité : `clamp(65 + 5 × (FOR attaquant − AGI défenseur) + soutien − garde, 10, 95)`. Soutien : +5 par allié debout adjacent à la cible, non marqué par un autre adversaire, maximum +10. Garde défensive : −15 si la cible possède encore cette posture.

Dégâts de mêlée : 3, augmentés de 1 si FOR ≥ 5. L'armure retranche sa valeur ; dégâts infligés minimum 1 sur une attaque réussie. Une capacité spéciale peut remplacer ces valeurs et doit le préciser. Les coups ne font pas systématiquement tomber : il faut choisir une action de contrôle.

Plaquage : 1 PA, test `clamp(65 + 5 × (FOR attaquant − FOR défenseur) + soutien, 10, 95)`. Choisir avant le jet **pousser d'une case** ou **faire tomber**. Aucun dégât de base. Une poussée suit le vecteur de l'attaquant vers la cible. Case bloquée : cible tombe sur place, sans pousser une chaîne entière. Pas de sortie de terrain en standard : une barrière renvoie ce résultat à une chute. Une chute fait tomber le Nexus.

Tir standard : 1 PA, portée propre à l'équipement, consommation d'une charge et d'un jeton de tir d'équipe. Probabilité : `clamp(65 + 5 × (TEC attaquant − AGI défenseur) − 5 × max(0, distance − 3) − couverture, 10, 95)`. Couverture partielle = 20. Obstacle opaque = tir interdit. Les portées, dégâts et consommables figurent dans le catalogue d'actions.

Aucun critique létal aléatoire dans le standard initial. Les finishers sont une présentation d'un résultat déjà résolu, pas un second jet ou un dégât additionnel invisible.

## 5.7 Réactions, armes et ressources

Chaque unité dispose d'au plus **une réaction par round**. L'interception l'utilise. La posture Garde coûte 1 PA et peut permettre une frappe de réaction lorsqu'un adversaire termine un déplacement dans le contact. La posture est à usage unique, expire au début de la prochaine activation du gardien et n'ignore pas le budget d'une réaction. Plusieurs gardiens éligibles : un seul agit, selon la meilleure chance puis l'identifiant. Une réaction ne déclenche aucune autre réaction.

Chaque équipe reçoit **deux jetons de tir par round**, non stockables. Les fusils, le plasma, les projectiles acides, les disques et les tourelles consomment ce budget dès qu'ils tirent. Les armes disposent aussi d'une réserve individuelle de charges par match. Les attaques ratées consomment les ressources annoncées. Aucun tir clandestin gratuit sous prétexte qu'il provient d'un gadget.

Les Yautja disposent en outre d'une réserve individuelle d'Énergie de 3, initialement pleine, régénérant 1 au début de leur activation. Plasma et camouflage coûtent 2 Énergie. Une arme à énergie n'utilise pas de charge balistique, mais utilise bien un jeton de tir pour attaquer.

Le **Momentum** est une réserve d'équipe 0..3. Gain : +1 à la première interception ou récupération d'un Nexus précédemment porté par l'adversaire dans le round, et +1 après un but. Le premier ramassage d'une mise en jeu ne rapporte rien. Dépense : avant un jet annoncé, +10 points de pourcentage à ce jet, une fois par équipe et par round, dans les bornes de probabilité de l'action. Pas de relance après avoir vu un résultat. La même mécanique reçoit les noms Discipline, Instinct ou Honneur selon l'habillage de faction.

## 5.8 Acide, camouflage, entraves

Le sang acide est un trait de Xénomorphe. Quand une attaque de mêlée à distance 1 lui retire effectivement des PV, l'attaquant subit 1 dégât acide ignorant l'armure. Les attaques à allonge 2 ne le déclenchent pas sur l'attaquant. Ce dégât ne déclenche ni nouveau sang acide ni réaction. Les Xénomorphes du catalogue sont immunisés aux dégâts acides.

Un Xénomorphe hors combat laisse une flaque sur sa case jusqu'à la fin du round suivant. Entrer ou commencer son activation dans cette flaque coûte 1 PV, au maximum une application par unité et par round. Les flaques ne se propagent pas, ne détruisent pas le Nexus et ne font pas fondre un but. Les dégâts acides ne sont pas amplifiés par plusieurs flaques superposées.

Camouflage : 1 PA et 2 Énergie ; −15 points aux chances de tir adverse à distance ≥3 jusqu'au début de la prochaine activation ou jusqu'à une attaque. En standard, le chasseur reste indiqué sur la grille : c'est un camouflage tactique, pas un état secret. Porter ou ramasser le Nexus annule l'effet et interdit de l'activer. Le scanner neutralise son bonus pendant la durée indiquée.

Entrave : déplacement normal, sprint et saut interdits ; 1 PA pour se libérer, réussite automatique. L'unité reçoit alors une protection contre une nouvelle entrave jusqu'à la fin de sa prochaine activation. L'entrave existante ne peut pas être prolongée par empilement. L'entrave n'empêche pas toute action offensive ; elle retire le marquage et les réactions.

Suppression : −1 case au prochain déplacement normal avant la fin de la prochaine activation, non cumulable. Désorientation : prochain total de PA réduit de 1, jamais en dessous de 1, non cumulable. Le standard évite les chaînes de tours intégralement perdus.

## 5.9 Blessures en match et fin de partie

À 0 PV : hors combat, retrait du terrain, Nexus dispersé. Cette unité ne revient pas dans le match. Les soins ne ressuscitent pas. Un remplaçant peut prendre sa place à la prochaine remise en jeu ou à la mi-temps. Au changement de mi-temps, les survivants récupèrent 2 PV, sans dépasser leur maximum. Une remise en jeu ordinaire ne soigne personne et ne recharge ni munitions ni kits.

Si une équipe n'a plus aucune unité apte sur le terrain, elle perd immédiatement par forfait technique, même avec des réserves : l'organisation arrête une séquence devenue sans opposition. Les blessures des deux camps sont conservées en carrière. Si un même événement rend simultanément les deux équipes incapables, le score départage ; égalité en ligue, match à rejouer en tournoi avec nouvelles compositions.

Au terme des 12 rounds, plus haut score gagnant. En ligue, égalité possible : classement 3 points pour une victoire, 1 pour un nul, 0 pour une défaite. Départage du classement : confrontation directe si tous les ex æquo se sont rencontrés, différence de score plafonnée par match à ±6, buts marqués, puis tirage enregistré. Pas de classement des blessures pour départager les équipes.

Tournoi : en cas d'égalité, mini-mi-temps de deux rounds pour chaque équipe, chacune recevant une fois ; le score cumulé départage seulement après les deux possessions. Jusqu'à deux paires ; ensuite épreuve symétrique de dépôt à partir de positions identiques, détaillée dans un ruleset de tournoi distinct. Cette prolongation ne fait pas partie du prototype standard.

# 6. Verticalité sans triche

L'arène de référence reste intégralement au sol. La verticalité arrive lorsque les règles principales sont testées. Le moteur représente alors des nœuds avec couche et connexions, pas un simple sprite surélevé au-dessus d'une case impossible.

Passerelles : accessibles par rampes à tous ; fournissent des angles sans rendre le but inaccessible. Murs et plafonds : routes Xénomorphes signalées, avec entrées et sorties déterminées. Les porteurs ne peuvent jamais emprunter ces routes spécialisées. Les Predators disposent de points de bond explicitement homologués ; leurs sauts ne traversent pas un toit fermé.

Chaque route exclusive débouche sur une zone interceptable et doit posséder un contre depuis le sol. Les buts, remises en jeu et Nexus restent au sol. La caméra peut masquer les plafonds et surligner les liens ; aucun adversaire ne doit être invisible uniquement à cause du cadrage.

# 7. Arène de référence : Dock 17

Dock 17 est un quai industriel original du Circuit Noir. Il ne prétend pas être une pièce exacte d'un vaisseau d'un film. Son terrain est symétrique par rotation de 180° : point (x,y) transformé en (23−x,13−y).

Le centre est occupé par deux massifs de cargaison, chacun haut de deux cases. Ils séparent un axe médian de deux couloirs latéraux. Aucun corridor critique n'est large d'une seule case. Les quatre sorties de chaque moitié permettent de contourner une cage au lieu d'attendre qu'une seule porte s'ouvre.

Au sol : lignes de circulation, rails inutilisables comme obstacles, rayures de sécurité ; hauteur basse : caisses de couverture clairement délimitées ; hauteur haute : grues et structures hors terrain ; arrière-plan : cargo, dock externe et fenêtres d'orbite. L'éclairage d'ambiance ne change pas les cases praticables. Les effets de vapeur ne modifient pas une probabilité en standard.

Critères automatiques : symétrie du graphe, distance égale des mises en jeu au centre, accès aux quatre cases de but, au moins trois chemins de progression distincts, aucune case libre isolée et aucun obstacle sur une formation. Les résultats du validateur figurent dans le pack, mais ne constituent pas un test du jeu.

# 8. Catalogue des arènes du jeu complet

| Arène proposée | Géographie et lecture | Interaction narrative | Variante homologuée |
|---|---|---|---|
| Dock 17 | Trois axes, caisses centrales, grues lointaines | Alarmes de quarantaine | Aucun danger actif |
| Fonderie Khepri | Convoyeurs latéraux et passerelles | Coulées annoncées un round avant | Coulées uniquement hors terrain |
| Réservoir Meridian | Ponts larges, vannes, cuves en profondeur | Vapeur coupant une route secondaire | Vannes fixes et couvertures identiques |
| Colonie sous quarantaine | Rue centrale, intérieurs visibles, toit escamotable | Sas à restaurer | Portes ouvertes et symétrisées |
| Pyramide d'épreuve | Salles en terrasses et reliefs rituels | Cloisons mobiles annoncées | Cloisons immobiles |
| Canopée de chasse | Sol lisible, racines et branches accessibles | Prédateur neutre dans une mission | Branches périphériques non porteuses |
| Chapelle de résine | Nid au fond, corridors organiques | Expansion de résine par objectifs | Résine fixe, immunité acide connue |
| Anneau orbital | Modules circulaires visuellement, grille locale régulière | Brèche et évacuation | Gravité normale, pas de dépression |
| Prison Black Keel | Cour centrale, cellules latérales, tours hors terrain | Libération de réserves | Réserves uniquement aux arrêts de jeu |
| Bassin cryogénique | Machines, gel visuel, larges passages | Purge cryogénique annoncée | Sol non glissant |
| Ossuaire du clan | Colonnes, trophées en arrière-plan, deux balcons | Duel contractuel | Pas de point bonus de duel |
| Laboratoire rouge | Verrières, chambres de croissance | Spécimens libérés | Chambres closes |

Chaque nom ci-dessus est original. Des reconstitutions de lieux identifiés des films ou jeux peuvent être ajoutées ultérieurement, avec fiche média, plans sourcés et différences d'adaptation documentées. Un filtre visuel rétro ne remplace pas une véritable reconstitution.

# 9. Identité des équipes et construction des effectifs

Les trois rosters principaux sont conçus autour d'un même nombre d'activations : il n'y a pas de 4 Yautja contre 12 humains dans le standard initial. L'élitisme Yautja s'exprime par le prix, les équipements et le manque de marge pour les réserves. Des formats à effectifs différents nécessiteraient leur propre étude de tempo.

Les humains gagnent par la circulation du Nexus, les écrans et l'exploitation de leurs deux tirs d'équipe. Les Xénomorphes gagnent par les menaces de contact, le contournement et l'interception. Les Yautja gagnent par les duels ciblés, l'allonge et le positionnement technique. Aucune équipe n'est privée d'une action fondamentale comme ramasser ou déposer : seules certaines grosses unités de soutien sont exclues du port.

Le catalogue séparé définit 66 archétypes, 12 profils de Chroniques et les soutiens de scénario. Il distingue les formes reprises d'un média, les spécialisations inventées et les unités réservées au PvE. La mention « Leader » est une catégorie de composition de Blood Arena, pas une affirmation universelle sur la hiérarchie de l'espèce.

Les variantes avancées comprennent sécurité d'entreprise, chasseurs Bad Blood, collectif synthétique, condamnés, culte humain et laboratoire aberrant. Le culte ne reçoit pas automatiquement des Xénomorphes dociles : ses mécaniques de confinement demeurent instables dans la fiction et explicites dans les scénarios.

# 10. Progression, expérience et personnalités

Chaque recrue possède un identifiant stable, un nom ou code, une origine, une motivation, un trait initial, son apparence et son historique. Les humains ont un passé professionnel ou militaire ; les Yautja une trajectoire de chasse et des marques ; les Xénomorphes une origine de spécimen, un comportement tactique et des cicatrices observées. On n'invente pas un dialogue humain intérieur à chaque drone.

Expérience : 2 pour avoir terminé un match, 2 pour un dépôt, 1 pour une interception, 1 pour une récupération après possession adverse, 1 pour un sauvetage de porteur par une capacité de soutien. Les répétitions de la même paire d'unités sont plafonnées à une récompense par match. Maximum 6 XP par unité et par match. Les blessures infligées ne constituent pas la meilleure source d'XP.

Paliers cumulatifs : 0, 6, 14, 25, 40, 60 XP. À chaque palier, choix entre deux spécialisations compatibles ; au maximum trois compétences équipées. Une progression ne confère pas gratuitement +1 à toutes les caractéristiques. Toute compétence augmente la valeur d'équipe, même sur un réserviste.

Exemples de choix : un Runner peut privilégier les réceptions ou les désengagements ; un Hunter peut améliorer son jeu d'allonge ou la dépense de camouflage ; un Medic peut améliorer le soin immédiat ou les séquelles à l'infirmerie. Ces embranchements changent des décisions, pas seulement un pourcentage imperceptible.

En classé à effectifs fixes, l'XP narrative est cosmétique. En ligue persistante, elle entre dans la valeur de recrutement et le redraft. Les deux files ne partagent pas une échelle de puissance cachée.

# 11. Blessures persistantes et protection de la carrière

Le mode standard carrière réalise un jet post-match uniquement pour une unité mise hors combat : 01–50 récupération complète ; 51–75 blessure légère, indisponible un match ; 76–90 blessure grave, indisponible deux matchs ; 91–98 séquelle avec choix de traitement ; 99–100 décès seulement si mort définitive activée, sinon convalescence de trois matchs. Les pourcentages totalisent 100. Les morts scénarisées sont annoncées par les règles de la mission.

L'infirmerie ne tire pas secrètement à nouveau les dés. Elle transforme un résultat selon une dépense connue : réduire une indisponibilité d'un match ou supprimer une séquelle à un coût explicitement présenté. Un Xénomorphe n'est pas soigné avec les mêmes animations qu'un humain ; sa chambre de régénération emploie les mêmes contrats de gameplay avec son propre habillage.

Une seule séquelle pénalisante active par unité dans le standard carrière. Une nouvelle blessure grave propose convalescence ou retraite plutôt que l'accumulation de cinq malus injouables. Un vétéran retraité peut devenir un membre du staff et conserver son historique.

L'équipe reçoit des remplaçants de secours temporaires quand son effectif apte est insuffisant : profils de base sans XP, non revendables, retirés après rétablissement du minimum. Aucune boucle d'argent ne découle d'une blessure volontaire. La difficulté peut supprimer cette protection dans une sauvegarde Iron Hive séparée.

# 12. Économie et ligues

Une saison de base rassemble huit équipes en championnat aller simple : sept matchs par équipe, puis demi-finales et finale pour les quatre premières. Les règles de qualification sont affichées avant la saison. Le prototype peut employer quatre équipes et trois journées, avec finales facultatives : jamais une boucle de calendrier infinie appelée campagne.

Récompense cible : 70 points de recrutement garantis, +20 pour victoire, +10 pour nul, +10 maximum pour un objectif contractuel. Une défaite ne rapporte pas zéro. Les sponsors accordent principalement des choix économiques ou esthétiques et ne changent pas les chances de toucher du standard.

L'entretien est dû une fois par journée : 3 % de la valeur d'effectif, arrondi à l'entier supérieur, avec estimation affichée avant recrutement. La base ne prélève pas des frais lorsque le jeu est fermé. Pas de temps réel imposé pour soigner ou fabriquer.

Valeur d'équipe : coût des profils + équipements + compétences + staff de match, réserves comprises. Un écart donne des aides temporaires à l'outsider, pas un changement des dés : location d'un profil de base, kit de soin ou réserve d'équipement dans les limites du règlement. Aucun bonus ne dépasse l'écart à compenser.

Fin de saison : budget de redraft plafonné, coût accru pour retenir les vétérans, conservation du palmarès et de la galerie. Le joueur sait qui il peut garder avant de confirmer une transition. Les ligues libres peuvent désactiver le redraft, mais ne sont pas assimilées à une compétition équilibrée.

# 13. Hubs et infrastructures

Le hub humain est un transport sécurisé reconverti, avec armurerie, infirmerie, salle tactique, quartiers et liaison marché. Le hub Yautja est une enclave de clan avec forge, chambre des trophées, zone d'entraînement et baie de chasse. Le hub de ruche est une structure organique avec chambre centrale, couveuse, galeries et réserve de biomasse. Les trois sont navigables par zones illustrées et interactions, sans nécessiter un monde ouvert supplémentaire au prototype.

Chaque infrastructure possède trois niveaux. L'infirmerie réduit les indisponibilités ; l'armurerie élargit les choix, pas le quota de tirs homologué ; la salle tactique permet des formations sauvegardées ; le recrutement augmente la variété des candidats ; les archives débloquent des dossiers et replays. Les investissements se font au tour de gestion.

Des visiteurs, prisonniers ou commanditaires créent des décisions : traiter un adversaire blessé contre une future faveur, accepter un contrôle d'équipement, refuser un spécimen interdit. Les conséquences sont enregistrées et rappelées, plutôt que remplacées par une nouvelle boîte de texte sans rapport au match précédent.

# 14. Campagnes et structure narrative

Chaque campagne vise 12 missions principales, six contrats secondaires et trois issues, comme objectif de production. Leur durée totale reste à mesurer. Les trois arcs utilisent une carte de progression commune et des scènes adaptées, non trois jeux techniquement séparés.

**Humains — Black Circuit.** Un transport colonial est saisi et ses occupants doivent gagner un droit d'extraction. Acte I : apprendre les règles imposées et recruter ; acte II : travailler pour ou contre les financeurs ; acte III : sécuriser la sortie ou prendre le contrôle des preuves. Issues : évacuation des survivants, divulgation du programme ou rachat cynique du circuit.

**Yautja — Trials of the Hunt.** Une épreuve détournée attire un clan qui cherche un responsable. Acte I : démontrer sa valeur sans adopter toutes les règles des organisateurs ; acte II : choisir entre chasse légitime et domination Bad Blood ; acte III : affronter le champion ou détruire le dispositif. Le prestige ne s'obtient pas en exécutant indéfiniment des cibles incapables de se défendre.

**Xénomorphes — Hive Ascendant.** Le joueur dirige une ruche exploitée par un dispositif expérimental. Acte I : récupérer des capsules et former des voies de sortie ; acte II : absorber des sites de confinement ; acte III : faire tomber l'architecture de contrôle. Les interfaces traduisent des priorités biologiques ; pas de contrats publicitaires signés par une Reine.

Les rencontres originales récurrentes sont Nera Vale, organisatrice opportuniste ; Elias Voss, ingénieur de confinement ; le chasseur nommé par son épithète « Porte-Cendre » ; et le spécimen X-17. Ces créations ne remplacent pas les personnages AVP existants et sont étiquetées comme telles dans le codex.

# 15. Douze modèles de missions, avec variantes de faction

| Mission | Objectif jouable | Complication annoncée | Progression débloquée |
|---|---|---|---|
| Première dette | Gagner ou terminer le match d'initiation | Effectif limité mais aucun décès | Recrutement libre |
| Fret vivant | Extraire deux capsules, l'une après l'autre | Itinéraire extérieur sous surveillance | Réserves |
| Point de rupture | Détruire un relais puis marquer | Deux itinéraires, un verrou actif | Interactions avancées |
| Champion local | Battre une composition d'attrition | Lourd identifiable, porteur faible | Spécialiste |
| Faux contrat | Sauver un membre capturé | Victoire sportive facultative | Premier choix de sponsor |
| Laboratoire silencieux | Collecter preuves et récupérer le Nexus | Secteurs de visibilité limitée en PvE | Analyse / archives |
| Jugement du clan | Accomplir un duel et un dépôt | Duel séparé du score compétitif | Réputation |
| Brèche | Tenir trois rounds puis extraire | Renforts à points d'entrée visibles | Infrastructure niveau 2 |
| Adversaires d'hier | Coopérer temporairement sans fusion de roster | Objectifs individuels distincts | Alliances |
| L'arène se ferme | Marquer ou ouvrir un sas de secours | Dangers télégraphiés | Accès au tournoi final |
| Dette de sang | Affronter un rival mémorisé | Composition liée à ses survivants | Choix de fin |
| Dernière diffusion | Finale à phases et objectif final de faction | Monstre de scénario, pas star standard | Épilogue et ligue libre |

Les missions alternatives changent réellement les commandes disponibles, le rythme et les récompenses. Leur progression n'exige pas de répéter dix fois le même match pour obtenir une ressource rare.

# 16. Personnages emblématiques et Chroniques

Le roster de Chroniques rassemble des profils inspirés d'individus identifiés : Ripley, Hicks, Vasquez, Bishop, Dutch, Harrigan, Jungle Hunter, City Hunter, Scar, Wolf, Grid et le Predalien. Les versions et équipements sont attachés à leur média de référence. Une variante de Dutch ne devient pas automatiquement toutes ses versions à la fois.

Le mélange d'époques est assumé dans des défis non chronologiques. Le mode histoire principal ne prétend pas que ces personnages ont tous participé à une même ligue. Les Stars utilisent un budget, un quota et une disponibilité propres. Ripley en Power Loader et le Predalien sont d'abord des profils de scénario, pas des joueurs ordinaires ajoutés gratuitement à une équipe.

Déblocages : gagner un défi d'extraction pour Hicks, réaliser une mission de soutien pour Bishop, battre une épreuve de contrôle pour Wolf. Le déblocage autorise la sélection dans la bonne playlist ; il ne donne pas un personnage plus fort dans une compétition à budget fixe.

# 17. Équipement et personnalisation

Chaque profil a une arme principale définie, un emplacement utilitaire et un emplacement défensif au maximum. Les poids lourds peuvent occuper leurs deux emplacements avec leur équipement de rôle. Les changements qui affectent portée, énergie ou charges sont visibles à l'adversaire avant le match.

Exemples initiaux : bottes antiacides, trousse supplémentaire, scanner de proximité, charge de filet, module de refroidissement, protection de bras. Les coûts augmentent la valeur d'équipe. Une protection antiacide réduit la première application d'acide d'un round à zéro ; elle n'immunise pas à tout le jeu de la ruche.

La personnalisation esthétique couvre emblèmes, couleurs réglementaires, marques, trophées et variantes complètes de tenue. En sprite, chaque apparence est un personnage cohérent, pas un assemblage de bras, têtes et jambes dont les raccords sautent pendant l'animation. Un changement d'équipement peut exiger un atlas complet validé.

# 18. Direction artistique et caméra

Le prototype est un jeu tactique 2D en projection isométrique, avec sprites détaillés et terrain réellement dessiné. Le terme « 2.5D » qualifie la présentation, pas une promesse de moteur 3D. Phaser est proposé pour ce prototype web car sa documentation décrit un moteur 2D WebGL/Canvas, et non une solution 3D native [S4].

Base logique recommandée : tuiles isométriques de 96 × 48 pixels à l'échelle de travail ; silhouettes humaines d'environ 110 pixels de haut, Yautja plus grands, lourds plus massifs. Ce sont des cibles d'art, ajustées par tests de lecture. La caméra dispose d'un zoom tactique montrant les routes et d'un zoom d'action temporaire. Elle revient à son cadrage précédent sans perdre la sélection.

Les silhouettes doivent rester reconnaissables sur fond clair ou sombre. Chaque équipe possède couleur, contour et symbole ; aucune information essentielle ne dépend seulement du rouge ou du vert. Les décors lointains se déplacent avec la caméra à une vitesse différente, les éléments proches occultants s'effacent et les VFX ne couvrent pas les probabilités.

Interdictions : page d'accueil publicitaire au-dessus du match ; pions en forme de lettres comme résultat final ; étirement d'un petit sprite flou ; reflets qui masquent le Nexus ; animations recyclées sans correspondance aux attaques.

# 19. Pipeline des assets

Le pack ne contient pas d'illustrations finales. Les médias manquants doivent être explicitement signalés dans le manifeste. Le prototype peut utiliser des silhouettes originales temporaires lisibles ; elles restent marquées `placeholder`, ne sont pas vendues comme une reproduction finale.

Chaque acteur utilise un manifeste avec identifiant, version visuelle, dimensions, pivot, boîte de sélection, animations et crédits/source. Les animations communes sont idle, déplacement, course, ramassage, port, passe, réception, dépôt, mêlée, réaction, impact, chute, au sol, relevé et hors combat. Les spéciales ajoutent filet, plasma, camouflage, saut, projection acide, soin ou réparation selon le profil.

Huit directions lorsque la caméra et la production le nécessitent. Un miroir est interdit pour une version dont l'arme, les cicatrices ou la silhouette seraient inversées de façon incorrecte. Les pivots doivent rester fixes, les frames séparées, les volumes stables. Une animation attend un événement logique validé ; elle ne décide jamais si le coup touche.

Décors : sol, couvertures, éléments hauts, lointain, premier plan, lumières, effets et collisions dans des couches distinctes. Les collision maps sont des données ; aucun moteur ne doit déduire une case bloquée de la couleur d'une texture.

# 20. Son, commentaires et accessibilité

Le son comprend ambiances de dock, impacts par matériau, armes distinctes, respiration, signaux du Nexus et retours d'interface. Chaque événement tactique important possède aussi un retour visuel. Les voix de commentaire sont courtes et espacées ; leur absence ne bloque pas la partie.

Le système audio privilégie un fichier média réel valide même si un témoin `.missing` subsiste. Un témoin n'est jamais décodé comme un son. Les variantes MP3/WAV/OGG sont choisies par un manifeste généré, pas par une exploration impossible du disque depuis le navigateur. Sans son présent, lecture silencieuse et une seule alerte de diagnostic non bloquante. Le lecteur attend la première interaction utilisateur lorsque le navigateur impose cette activation [S7].

Options : intensité du gore, secousses, flashs, ralentis, sous-titres, volume par catégorie, taille des textes, contrastes, vitesse d'animation, confirmation des dépenses rares. Souris/clavier et manette partagent le même modèle de commandes. La vue tactile paysage utilise un bouton de confirmation pour éviter les déplacements accidentels ; le portrait privilégie les écrans de gestion et signale le besoin d'espace pour les matchs.

# 21. Interface de jeu

Le menu principal présente Continuer, Jouer, Équipe, Campagnes, Chroniques et Options seulement lorsque leur écran possède un contenu réel. Le prototype masque les modes absents ou les place dans un panneau de feuille de route sans bouton Jouer.

Pendant le match : score et round en haut, ordre et unités disponibles sur un rail compact, fiche de l'acteur en bas à gauche, actions en bas, journal extensible. Les objectifs et probabilités restent sur le terrain, au plus près de l'action. Les jauges d'équipe sont distinctes des PA individuels.

Avant confirmation : coût en PA, charges, énergie, jeton de tir, chance de réussite, dégâts attendus, risque acide, déclencheur de réaction, point d'arrivée et conséquence d'un échec. Une action impossible explique pourquoi. Pas de clic qui semble accepté puis échoue silencieusement.

Le mode Éditeur/Test est séparé et caché dans la navigation de développement. Il montre la graine, les états et les limites ; il n'encombre pas la version joueur.

# 22. Intelligence artificielle

L'IA utilise les mêmes commandes légales, le même budget et le même résolveur. Elle ne consulte jamais les résultats aléatoires futurs. En standard toutes les positions sont publiques ; les variantes à brouillard emploient un état d'observation filtré, pas l'état complet du moteur.

Priorité d'évaluation : marquer maintenant ; empêcher un dépôt adverse imminent ; conserver une récupération ; améliorer la progression du Nexus ; protéger le porteur ; créer des échanges favorables ; infliger des dégâts utiles. Le nombre brut de victimes ne remplace jamais le score.

Une première IA d'utilité évalue les actions et de courtes séquences de deux PA. Elle pénalise un arrêt dans une flaque, un tir qui n'ouvre aucune ligne et un sprint qui isole le porteur. Les profils de coach pondèrent agressivité, passe, risques et préservation de l'effectif. Un budget d'analyse fixe empêche les tours interminables.

Les difficultés changent la profondeur, la coordination et la tolérance au risque, pas les dés. Un mode d'assistance séparé peut donner des suggestions au joueur sans tricher pour l'adversaire.

# 23. Multijoueur, sauvegarde et intégrité

Le prototype fonctionne hors réseau après chargement de ses ressources locales et n'exige aucun compte. Cela ne promet pas une installation offline après simple visite : le cache et l'installation PWA sont un travail séparé. Local à tour alterné, IA et sauvegardes exportables constituent la première cible.

Le futur online exige un serveur autoritaire qui valide les commandes, génère les résultats cachés, contrôle le temps et transmet seulement les informations autorisées. Une synchronisation de deux états locaux ne constitue pas une protection anti-triche. Le mode entraînement peut utiliser une graine publique ; en classé, ne pas envoyer la graine secrète du PRNG avant la fin de la partie.

Sauvegarde : version de schéma, version du ruleset, identifiants stables, état du PRNG, état courant, commandes acceptées et événements. L'export JSON doit être importable après validation. Un changement d'équilibrage ne réécrit pas silencieusement le passé d'une ligue ; une migration ou une clôture de saison est requise.

Le replay utilise soit un état initial et des commandes sous la version compatible du moteur, soit un journal d'événements avec ses snapshots. Sauter une animation, changer de résolution ou couper le son ne modifie jamais le hash logique de la partie.

# 24. Contrat de qualité et métriques

Métriques à recueillir : taux de victoire par matchup et par côté, nombre de buts, rounds sans progression, durée des activations, part des PA consacrée au tir, usage de chaque profil, avantage de réception, coûts de blessures, taux de saisons abandonnées après une défaite. Un taux de victoire de 50 % ne suffit pas si les joueurs détestent le match.

Cibles provisoires : chaque paire de factions doit converger vers 45–55 % à niveau comparable ; avantage de première réception faible ; aucune compétence indispensable dans plus de 80 % des compositions viables ; au moins deux stratégies gagnantes par faction. Ces seuils sont des critères d'enquête, pas des résultats acquis.

Les simulations automatiques testent les invariants et détectent des stratégies grossières. Elles ne certifient pas l'équilibrage humain. Le QA visuel teste lisibilité, caméra, contrastes et confusion des capacités séparément.

# 25. Définition de « jouable » et de « terminé »

Un prototype est jouable quand on peut lancer une vraie partie, choisir ses unités, effectuer toutes les actions standard, affronter une IA, gagner ou perdre, terminer le résultat, sauvegarder, recharger et rejouer sans commande de développeur. Une animation de but simulée ne suffit pas.

Une version commerciale exige en plus contenu final validé, comportement online robuste si annoncé, graphismes cohérents, audio intégré, tutoriels, contrôle manette, accessibilité, options, performances mesurées, migrations, traduction, crédits, retours d'erreur et procédures de support. Le dossier est un plan vers cette version ; ce n'est pas une déclaration qu'elle existe déjà.

# 26. Priorités de production

**P0 — moteur prouvable :** carte, graphe, tour alterné, déplacement, Nexus, score, combat, PRNG et tests. **P1 — tranche jouable :** trois factions avec quatre profils chacune, IA, interface immersive, sauvegarde et résultat. **P2 — boucle de carrière :** effectifs, blessures, économie et petite ligue. **P3 — variété :** rosters principaux complets, nouvelles arènes, équipements, verticalité. **P4 — ampleur :** campagnes, Chroniques, extensions et multijoueur autoritaire. **P5 — finition :** art final, son, équilibrage humain et validation exhaustive.

Une phase incomplète est décrite comme telle. Les données futures peuvent exister dans le dépôt mais ne doivent pas apparaître dans une sélection jouable tant que leurs actions n'ont pas de résolveur et de tests.

---

Documents associés : `02_ROSTERS_COMPLETS.md`, `03_PROMPT_CODEX_INTEGRAL.txt`, `04_CATALOGUE_ACTIONS.md`, `05_TESTS_ACCEPTATION.md`, `06_SOURCES_ET_CONTINUITE.md`. Les fichiers JSON contiennent les valeurs de référence pour éviter les divergences de transcription.
