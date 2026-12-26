# Atelier 3D

Fabrique les modèles de `nexus/models/`. Le jeu n'en dépend pas : il lit seulement les fichiers produits.

| Fichier | Rôle |
|---|---|
| `mh.py` | Corps, visages, vêtements et cheveux MakeHuman, posés et ajustés |
| `sdf.py`, `clay.py` | Sculpture par champs de distance et par formes fondues |
| `char.py` | Personnage : trois niveaux de détail, occlusion, écriture `.nex` |
| `human.py`, `kit.py` | Humain habillé et équipement |
| `marines.py`, `civils.py`, `xeno.py`, `yautja.py`, `foule.py` | Silhouettes |
| `armes.py` | Armes ; `python armes.py planche pulse smart` en fait une image |
| `decor.py`, `hugger.py` | Crânes et œufs des arènes ; Facehugger |
| `textures.py` | Couches de texture de `nexus/models/tex/` |
| `serre.py` | Compression, appelée à l'écriture |
| `preview.py` | Rendu de contrôle avec Blender (Cycles) |
| `publish.py` | Fabrication et registre `nexus/src/stock.js` |

## Installer

```sh
python3.13 -m venv atelier-env
atelier-env/bin/pip install bpy numpy scipy scikit-image numba pillow
```

Télécharger sur <https://files.makehumancommunity.org/asset_packs/> les paquets `makehuman_system_assets`, `skins01` à `skins03`, `shirts01`, `pants01`, `shoes01`, `suits02`, `gloves01`, `hair01`, `hats02`, `masks01` et `equipment01`, ainsi que l'extension MPFB2. Tout décompresser au même endroit, un dossier par paquet dans `a/`, l'extension dans `mpfb/`. Indiquer ce dossier dans `ATELIER`.

## Fabriquer

```sh
cd tools/atelier
export ATELIER=/chemin/des/paquets VUES=/chemin/des/images
python preview.py marines uscm_rifle corps tete dos   # image de contrôle
python publish.py marines uscm_rifle                  # range dans le jeu
python publish.py xeno tout                           # toute une famille
python publish.py index                               # refait le registre
node --test ../../nexus/tests/library.test.mjs
```

Compter une à trois minutes par silhouette.

## Sources

Corps, visages, cheveux et vêtements de base : MakeHuman, équipe MakeHuman et contributeurs (Donitz pour les robes, MatCreator pour la combinaison, MRT pour les bottines), tous sous licence CC0. Armures, casques, Xénomorphes, Yautja, masques, exosquelettes et accessoires : sculptés par ce code.
