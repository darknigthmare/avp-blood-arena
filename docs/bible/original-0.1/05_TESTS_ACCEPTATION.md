# TESTS D'ACCEPTATION — BLOOD ARENA

**Statut : plan de tests pour le futur jeu.** Ces scénarios ne sont pas des tests du moteur déjà exécutés. Le script `tools/validate_design.py` vérifie uniquement les données du présent dossier ; son rapport est distinct.

# A. Domaine : règles et invariants

| ID | Situation / entrée | Résultat attendu |
|---|---|---|
| R01 | Première activation d'un acteur debout | 2 PA ; flags normalMoveUsed/offensiveUsed remis pour cette activation seulement |
| R02 | Déplacement puis frappe | 2 PA consommés ; fin d'activation légale |
| R03 | Frappe puis deuxième frappe | Deuxième commande refusée, même avec un PA restant |
| R04 | Déplacement puis sprint | M puis 2 cases ; pas de troisième action |
| R05 | Sprint sans déplacement préalable | Refus sans changement d'état ni PRNG |
| R06 | Déplacement diagonal le long d'un angle bloqué | Chemin refusé avant engagement |
| R07 | Passage à travers un allié | Refus ; pas de superposition en cours de chemin |
| R08 | Prévisualiser dix fois le même déplacement | État et PRNG inchangés |
| R09 | Déplacement sans marquage sur sol libre | Pas de jet aléatoire |
| R10 | Chemin traversant trois zones de marquage | Un seul jet d'esquive ; AGI adverse et marqueurs bornés selon GDD |
| R11 | Échec d'esquive | Dernière case sûre, chute, fin de l'acteur, pas fin des futurs acteurs alliés |
| R12 | Désengagement prudent | Un PA, une case, aucun jet, mouvement normal consommé |
| R13 | Marqueur au sol ou entravé | Pas de marquage ni interception |
| R14 | Ramassage non marqué | Réussite automatique ; un PA |
| R15 | Ramassage marqué raté | Dispersion unique et fin d'activation |
| R16 | Sécurisation | Deux PA ; aucune probabilité cachée |
| R17 | Unité non porteuse comme Crusher sur Nexus | Prise et dépôt impossibles ; pas de disparition de l'objectif |
| R18 | Transmission adjacente non marquée | Automatique ; transfert d'équipe consommé |
| R19 | Deuxième transfert de l'équipe dans le round | Refus ; aucun jet et aucune ressource consommée |
| R20 | Receveur déjà activé | Réception possible mais pas de réactivation |
| R21 | Passe avec trois intercepteurs éligibles | Un seul sélectionné avec départage stable |
| R22 | Interception ratée | Réaction consommée ; jet combiné de passe ensuite |
| R23 | Interception réussie | Nexus transféré ; aucun second jet de réception ; fin du lanceur |
| R24 | Passe ratée près d'un obstacle | d8 unique puis fallback déterministe ; pas de boucle ni relance gratuite |
| R25 | Nexus dans une case inatteignable importée | Sauvegarde refusée ou migration documentée, jamais partie silencieusement cassée |
| R26 | Porteur entre dans le but avec zéro PA | Aucun point sans action de dépôt |
| R27 | Porteur poussé dans le but | Aucun but automatique |
| R28 | Nexus au sol sur la ligne de fond | Aucun score et aucune équipe arbitrairement créditée |
| R29 | Dépôt valide | +3 exactement, fin de séquence, round courant consommé |
| R30 | Dépôt au round 6 | Mi-temps unique, pas double remise en jeu |
| R31 | Dépôt au round 12 | Résultat final avec score actualisé, pas round 13 |
| R32 | Remise en jeu ordinaire | Ni soin gratuit ni recharge de salves ou de kits |
| R33 | Mi-temps | Côtés inversés, réception alternée, survivants +2 PV bornés |
| R34 | Un camp n'a plus d'unité apte sur le terrain | Forfait conforme ; pas d'attente infinie |
| R35 | Deux camps éliminés par le même événement | Score départage ; nul en ligue si égalité |
| R36 | Frappe de force 5 | Base 4 avant armure ; pas addition répétée du bonus |
| R37 | Armure supérieure au dégât | Un point minimum pour une frappe réussie standard |
| R38 | Plaquage choisi en chute | Aucun dégât implicite ; Nexus tombe |
| R39 | Poussée vers une case bloquée | Chute sur place ; pas de cascade de poussées |
| R40 | Tir derrière obstacle opaque | Interdit ; pas une simple réduction de probabilité |
| R41 | Troisième tir d'équipe | Refus même si l'arme a encore des charges |
| R42 | Tir raté | PA, salve et jeton de tir consommés exactement une fois |
| R43 | Plasma avec un seul point d'énergie | Refus avant animation et dépense |
| R44 | Régénération Yautja | +1 au début de sa propre activation, maximum de profil |
| R45 | Camouflage puis prise du Nexus | Bonus retiré immédiatement |
| R46 | Camouflage avec Nexus déjà porté | Action refusée |
| R47 | Tir à deux cases contre camouflage | Aucun malus de camouflage, puisque distance <3 |
| R48 | Scanner puis tir dans le même round | Bonus de camouflage retiré, pas de score ni tir gratuit par scanner |
| R49 | Frappe adjacente blesse un Xénomorphe | Retour acide de 1 sans chaîne ni critique |
| R50 | Frappe d'allonge à distance 2 | Aucun retour acide sur l'attaquant |
| R51 | Spitter cible Xénomorphe immunisé | Commande de dégât acide invalide, pas de salve consommée |
| R52 | Plusieurs flaques superposées | Une application maximum à la cible dans le round |
| R53 | Dégât acide provoque hors combat | Résolution bornée, Nexus dispersé, aucun déclenchement récursif d'acide |
| R54 | Entrave puis libération | Un PA garanti et immunité temporelle enregistrée |
| R55 | Réapplication pendant immunité | Refus ou absence d'effet conforme à l'action, sans effacer l'immunité |
| R56 | Suppression répétée | Un seul malus de mouvement, jamais accumulation jusqu'à zéro |
| R57 | Posture Garde en fin de round | Expire au début de la prochaine activation ; respecte budget de réaction du nouveau round |
| R58 | Interception puis Garde dans le même round | Pas de deuxième réaction, même si posture existe |
| R59 | Deux gardiens couvrent l'arrivée adverse | Un seul réagit ; départage stable |
| R60 | Événement de réaction générant un contact | Ne déclenche pas une autre réaction |
| R61 | Momentum dépensé avant un jet | Bonus affiché, coût immédiat après validation, bornes respectées |
| R62 | Momentum proposé après lecture du résultat | Refus ; pas de relance opportuniste |
| R63 | Prise du Nexus sur remise en jeu | Aucun gain de momentum |
| R64 | Kits de soin à zéro PV | Pas de résurrection et aucun kit consommé sur action invalide |
| R65 | Deux Leaders ou deux Lourds au déploiement | Composition refusée avec raison lisible |
| R66 | Réserviste éliminé | Non sélectionnable à une remise en jeu |
| R67 | IA possédant sept unités contre trois | Pas d'activation bonus chez le camp réduit |
| R68 | Joueur abandonne une activation avec un PA | Pas de transfert de PA ni remboursement |

# B. Géométrie et données

Le validateur de conception doit contrôler des identifiants uniques, actions/passifs existants, statistiques dans les bornes déclarées, prix non négatifs, quotas entiers, trois effectifs de prototype de dix unités, budget ≤1 000, aucune unité PvE dans le prototype, et présence de toutes les actions utilisées.

Dock 17 doit être symétrique par rotation pour obstacles et couvertures, libre sur les buts et réceptions, entièrement connecté et dépourvu de trou isolé. Les buts de gauche et de droite doivent avoir des distances comparables depuis les points symétriques. Le validateur doit tenir compte du fait que les couvertures basses bloquent le mouvement, même lorsqu'elles ne bloquent pas complètement la ligne de tir.

Les tests du futur moteur doivent ajouter au moins trois routes distinctes entre les moitiés, la stabilité des conversions écran/grille pour les angles de caméra autorisés, et le refus d'un objet déployable qui ferme le dernier chemin. Un calcul uniquement sur une image de terrain n'est pas accepté.

# C. Déterminisme et persistance

| ID | Expérience | Résultat attendu |
|---|---|---|
| D01 | Même état initial, graine et commandes acceptées | Même suite d'événements et même hash logique |
| D02 | Ajouter des aperçus/commandes invalides entre deux commandes | Même hash final que sans ces essais |
| D03 | Rejouer à vitesse d'animation x1 puis x4 | Même hash logique et même score |
| D04 | Couper le son et désactiver les effets | Même hash logique |
| D05 | Sauver au milieu d'un round puis importer | Même coût des actions, états temporaires et résultat final |
| D06 | Import avec version inconnue | Erreur lisible, ancienne sauvegarde conservée |
| D07 | Import trop volumineux ou JSON corrompu | Refus sans exécution de contenu et sans suppression de carrière |
| D08 | Erreur de stockage local | Notification et possibilité d'export ; aucune victoire effacée silencieusement |
| D09 | Relecture d'une ligue ancienne | Versions et règles respectées ou migration explicite |
| D10 | Double clic sur une action | Une seule commande engagée |
| D11 | Le navigateur perd le focus pendant la résolution | Pas de double coût ni double tour à la reprise |
| D12 | Une animation d'attaque est manquante | Fallback visuel ; résultat logique inchangé |

# D. IA, carrière et économie

Les scènes d'IA doivent être petites et reproductibles : dépôt disponible face à une cible facile ; porteur adverse à une case d'un but ; passe possible mais interceptable ; chemin court acide contre chemin long sûr ; tirs épuisés ; lourd trop éloigné du Nexus ; équipe entièrement activée. L'IA choisit une commande légale dans le budget d'analyse et termine son tour.

Simuler au minimum 100 matchs IA pour un test de stabilité, en donnant version des règles, graines, profils et budget. Ce nombre est une exigence future, pas un résultat du pack. Des milliers de parties peuvent être nécessaires à l'analyse d'équilibrage ; elles ne remplacent pas des joueurs humains.

En carrière, tester les cinq tranches de blessure et leurs limites 50/51, 75/76, 90/91, 98/99. Mort permanente désactivée : les résultats 99–100 donnent convalescence, pas suppression définitive. Vérifier le cumul exact des revenus et de l'entretien, les coûts d'une recrue, l'impossibilité de revendre les secours et l'absence d'XP illimitée par échange répété.

Le calendrier de ligue doit comporter exactement une rencontre entre chaque paire en aller simple. Le résultat d'un match IA est enregistré une fois et ne se réinvente pas à chaque retour dans le menu. La dernière journée amène un classement final atteignable sans intervention de développeur.

# E. Parcours navigateur et lisibilité

Exécuter les parcours à 1280×720 et 1920×1080, puis dans un format mobile paysage réaliste. Le redimensionnement ne doit ni déplacer logiquement les unités ni cacher Fin d'activation. Les textes essentiels ne dépendent pas d'une infobulle minuscule accessible seulement au survol.

Parcours complet : titre → choix de faction → déploiement légal → match contre IA → ramassage → attaque ou défense → dépôt → résultat → sauvegarde → rechargement → petite ligue. Test distinct en local à deux joueurs.

Vérifier les états interdits : tir épuisé expliqué, plafond incompatible avec Nexus, unité hors combat non sélectionnable, action incompatible avec PA insuffisants. Un bouton grisé doit préciser la raison. Le journal doit permettre de comprendre au moins les cinq dernières actions.

Contrôler l'audio absent, le vrai fichier présent malgré un témoin `.missing`, le format non supporté, le blocage autoplay et le volume à zéro. Aucune absence audio ne doit bloquer un tour ou entraîner une boucle d'erreurs réseau.

# F. Rapport de validation à exiger

Pour chaque exécution : commande, environnement, date, nombre de tests, succès/échecs, trace des échecs. Pour chaque capture : état montré, résolution et scénario. Distinguer test automatisé, inspection manuelle et fonctionnalité simplement conçue. Une section intitulée « non testé » est préférable à une affirmation infondée.
