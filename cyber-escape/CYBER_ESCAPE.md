# Cyber Escape Challenge – « Opération Mémoire 2046 »

**Nuit de l'Info 2026 · Défi AMAN Technologies × SupNum**
**Application principale :** Musée des réussites de l'Humanité (2006 → 2046)

---

## 1. Présentation

Le Cyber Escape Challenge est intégré dans le musée, en tant que section à part entière. Il réutilise trois de ses salles thématiques : **Avancées technologiques**, **Médecine**, **Art & divertissement**.

### Scénario
Une IA corrompue, **MNEMOSYNE-X**, a infiltré le réseau du Musée 2046 et chiffré trois salles. Les souvenirs du futur sont en train de s'effacer, ce qui reprend directement le sujet de la Nuit de l'Info. Le joueur, un « agent » Nuitudiant, doit récupérer un **fragment de code dans chaque salle**, puis les assembler pour ouvrir le **Tombeau des Archives** et neutraliser l'IA.

### Lien avec l'application principale
- Chaque énigme est construite autour d'un **objet exposé** du musée, avec son cartel (nom, année, description).
- Les informations nécessaires à la résolution se trouvent **dans le contenu du musée** : le protocole d'archivage ADN sur le cartel de la salle Médecine, l'œuvre exposée dans la salle Art.
- Réussir le jeu débloque une **salle secrète** du musée : « Les Gardiens du Futur ».

---

## 2. Fonctionnement

| Élément | Détail |
|---|---|
| Parcours | Intro → Plan du musée → 3 salles (dans n'importe quel ordre) → Tombeau → Victoire |
| Saisie | Un formulaire par salle, avec retour immédiat (validé / incorrect + compteur de tentatives) |
| Vérification | Côté client, par **hash SHA-256** (`crypto.subtle`) de la réponse normalisée (trim + majuscules). Aucune réponse n'est stockée en clair dans le code. |
| Progression | Sauvegardée dans `localStorage` (fragments, tentatives, chronomètre). Barre de progression et liste des fragments visibles en permanence. |
| Indices | Verrouillés jusqu'à **2 échecs** dans la salle concernée. |
| Tombeau | Déverrouillé uniquement quand les 3 fragments sont validés. |
| Accessibilité | Navigation clavier complète, focus visible, `aria-live` sur les terminaux et retours, textes alternatifs, respect de `prefers-reduced-motion`. |
| Graphismes | Thème « Âge des Pyramides » (or, sable, pyramides au coucher du soleil, frise de hiéroglyphes avec police embarquée). Terminal animé, effets glitch, qubit 3D en CSS, double hélice ADN animée, œuvre « corrompue » qui se restaure une fois résolue, porte de coffre animée. |

### Stack
HTML / CSS / JavaScript vanilla, sans dépendance ni backend. Le site est déployable tel quel sur GitHub Pages, Netlify ou Vercel.

### Arborescence
```
cyber-escape/
├── index.html          # section Cyber Escape (toutes les vues)
├── style.css
├── script.js           # logique, vérification SHA-256, progression
├── assets/
│   ├── oeuvre_2041.jpg # image piégée (salle 3)
│   └── fonts/hieroglyphs.woff2
└── CYBER_ESCAPE.md     # ce document
```

---

## 3. Solutions détaillées

### 🖥️ Énigme 1 – Salle Avancées technologiques · *Web Security*

**Objet exposé :** Q-Home 1, premier ordinateur quantique domestique (2038).
**Énoncé :** le terminal de la salle est réservé au conservateur. Le joueur est connecté en tant que visiteur.

**Vulnérabilité :** contrôle d'accès basé sur un **cookie modifiable côté client** (*Broken Access Control*, OWASP Top 10 – A01), associé à une **fuite d'information dans un commentaire HTML**.

**Résolution :**
1. Afficher le code source (`Ctrl+U`) ou l'inspecteur (`F12`). On y trouve le commentaire :
   ```html
   <!-- TODO dev : retirer avant prod !! L'accès conservateur est géré via le cookie "role" (valeurs : visiteur | conservateur) -->
   ```
2. Ouvrir `F12` → Application (Chrome) / Stockage (Firefox) → Cookies, puis remplacer `role=visiteur` par `role=conservateur`.
   Autre méthode, dans la console :
   ```js
   document.cookie = "role=conservateur; path=/";
   ```
3. Cliquer sur **« Demander l'accès au terminal »**. Le terminal affiche `ACCÈS AUTORISÉ` puis le fragment.

**Fragment n°1 : `QUANTUM`**

> Leçon : un contrôle d'accès ne doit jamais reposer sur une donnée contrôlée par le client. Il faut une vérification côté serveur (session signée, JWT vérifié…).

---

### 🧬 Énigme 2 – Salle Médecine · *Cryptography*

**Objet exposé :** OmniVax, le vaccin universel (2034).
**Énoncé :** le nom du vaccin a été remplacé par une séquence ADN brute :
```
CCCG CAAC CAAT CAAT CAGC CATG
```
Le cartel donne le protocole : `A = 00 · C = 01 · G = 10 · T = 11`, et 4 nucléotides font 1 octet ASCII.

**Résolution :** on convertit chaque nucléotide en 2 bits, puis chaque bloc de 4 nucléotides en un octet.

| Bloc | Binaire | Hex | ASCII |
|---|---|---|---|
| CCCG | 01 01 01 10 | 0x56 | **V** |
| CAAC | 01 00 00 01 | 0x41 | **A** |
| CAAT | 01 00 00 11 | 0x43 | **C** |
| CAAT | 01 00 00 11 | 0x43 | **C** |
| CAGC | 01 00 10 01 | 0x49 | **I** |
| CATG | 01 00 11 10 | 0x4E | **N** |

Script de vérification :
```python
m = {"A": "00", "C": "01", "G": "10", "T": "11"}
s = "CCCGCAACCAATCAATCAGCCATG"
b = "".join(m[c] for c in s)
print("".join(chr(int(b[i:i+8], 2)) for i in range(0, len(b), 8)))  # VACCIN
```

**Fragment n°2 : `VACCIN`**

> Leçon : l'encodage n'est pas du chiffrement. Sans secret (clé), une simple connaissance du protocole suffit à retrouver l'information. Le stockage de données dans l'ADN est par ailleurs un vrai domaine de recherche.

---

### 🎨 Énigme 3 – Salle Art & divertissement · *Digital Forensics*

**Objet exposé :** « Résonance », première œuvre co-signée humain–IA (2041).
**Énoncé :** « L'artiste a signé son œuvre… mais pas là où on regarde. » L'image est téléchargeable en haute définition.

**Résolution :**
1. Télécharger `oeuvre_2041.jpg`.
2. Lire les métadonnées EXIF :
   ```bash
   exiftool oeuvre_2041.jpg
   ```
   (ou un lecteur EXIF en ligne, ou Propriétés → Détails sous Windows)
   Champs intéressants :
   ```
   Image Description : UElYRUw=
   Artist            : Collectif Aurora & IA Muse
   Copyright         : Musee 2046 - Oeuvre n.2041
   ```
3. Le `=` final trahit un encodage **Base64** :
   ```bash
   echo "UElYRUw=" | base64 -d   # PIXEL
   ```
   (ou CyberChef → *From Base64*)

**Fragment n°3 : `PIXEL`**

> Leçon : les fichiers transportent des métadonnées souvent invisibles (auteur, GPS, logiciel, commentaires). En forensic, c'est l'une des premières sources de traces. En sécurité, il faut penser à les nettoyer avant de publier.

---

### 𓋹 Finale – Tombeau des Archives

On assemble les fragments dans l'ordre des salles, au format indiqué `NDI{FRAGMENT1-FRAGMENT2-FRAGMENT3}` :

**Flag final : `NDI{QUANTUM-VACCIN-PIXEL}`**

Le sceau du tombeau se brise, MNEMOSYNE-X est neutralisée, la salle secrète « Les Gardiens du Futur » est débloquée et le temps de mission s'affiche.

---

## 4. Récapitulatif

| Salle | Catégorie | Technique | Fragment |
|---|---|---|---|
| Avancées technologiques | Web Security | Commentaire HTML + manipulation de cookie | `QUANTUM` |
| Médecine | Cryptography | Décodage ADN binaire → ASCII | `VACCIN` |
| Art & divertissement | Digital Forensics | Métadonnées EXIF + Base64 | `PIXEL` |
| Tombeau | — | Assemblage | `NDI{QUANTUM-VACCIN-PIXEL}` |

### Hashs SHA-256 utilisés (entrée en majuscules)
```
QUANTUM                    afcbd832f42e36fb086363789b438948fab1762e725638c28991e4d4e4768db5
VACCIN                     c7b4e25325d39f78b80dbd0e94fbb7c9fba1c574669cec6c44a4478b0779f462
PIXEL                      19db20c9c06b3e94ac99370bf364f4a57bc1105c2be1b426118f129efa69de23
NDI{QUANTUM-VACCIN-PIXEL}  a21971bbccf01472e81a0456a049ad95ee12ad39be9d07a0d018e496808db81e
```

## 5. Lancer / déployer
- En local, il faut un serveur : les cookies ne fonctionnent pas en `file://` sous Chrome.
  ```bash
  cd cyber-escape && python3 -m http.server 8000   # → http://localhost:8000
  ```
- Pour la production, il suffit de pousser le dossier sur GitHub Pages, Netlify ou Vercel. Aucun build n'est nécessaire.
