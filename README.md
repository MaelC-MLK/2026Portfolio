# Portfolio de Maël Cheron

Portfolio personnel de Maël Cheron, développeur web junior et technicien informatique.

Site en ligne : https://maelcheron.vercel.app

Le site est construit comme un film : chaque section est une séquence, avec son code de plan façon claquette (« SC. 01 / PRISE 1 »).

1. **Ouverture** : carton titre sur un champ d'étoiles en CSS
2. **Synopsis** : à propos
3. **Casting** : compétences regroupées par rôle
4. **Chronologie** : formations et expériences sur une frise
5. **Filmographie** : les trois derniers projets en format affiche
6. **Générique de fin** : contact, réseaux, CV

Pages annexes : `/projets` (toute la filmographie, filtrable par techno) et `/bonus` (petits jeux et expériences).

## Stack

- Next.js 15 (App Router, JavaScript)
- CSS Modules et `globals.css`, sans framework CSS
- `lucide-react` pour les icônes
- `next/font/google` : Big Shoulders, IBM Plex Sans, IBM Plex Mono
- Formspree pour le formulaire de contact

Aucune base de données, aucune route API : tout le contenu vient de fichiers JSON et de `config.js`.

## Installation

Prérequis : Node 20 ou plus.

```bash
npm install
npm run dev     # http://localhost:3000
```

Build de production :

```bash
npm run build
npm start
```

## Structure

```
app/
  layout.jsx         polices, métadonnées SEO et Open Graph, navigation
  page.jsx           accueil, assemble les sections
  projets/page.jsx   filmographie complète
  bonus/page.jsx     petits jeux
  sitemap.js         sitemap généré depuis config.js
  robots.js
  globals.css
components/          une section par fichier, styles dans film.module.css
data/
  projets.json       projets affichés dans la filmographie
  jeux.json          jeux affichés dans les bonus
config.js            domaine, email, réseaux, Formspree, disponibilité
public/              CV, favicon, image Open Graph
scripts/og.mjs       génère public/og.png
```

## Modifier le contenu

### Configuration

Tout se règle dans `config.js` : nom de domaine (utilisé pour le SEO, le sitemap et robots.txt), email, réseaux, endpoint Formspree, chemin du CV et mention de disponibilité.

### Ajouter un projet

Ajouter une entrée dans `data/projets.json` :

```json
{
  "titre": "Nom du projet",
  "annee": "2026",
  "statut": "En développement",
  "role": "Projet personnel",
  "stack": ["Next.js", "TypeScript"],
  "resume": "Une ou deux phrases.",
  "lien": "https://exemple.com",
  "github": "https://github.com/...",
  "image": ""
}
```

`statut`, `lien`, `github` et `image` sont optionnels. Les projets sont triés par année, les trois plus récents apparaissent sur l'accueil.

### Ajouter un jeu

Ajouter une entrée dans `data/jeux.json` :

```json
{ "titre": "Nom du jeu", "annee": "2026", "resume": "...", "lien": "/bonus/nom-du-jeu", "stack": ["JavaScript"] }
```

Le jeu lui même se place dans `app/bonus/nom-du-jeu/page.jsx`.

### Image Open Graph

`public/og.png` est généré depuis un SVG. Après modification de `scripts/og.mjs` :

```bash
npm run og
```

## Déploiement

Prêt pour Vercel sans configuration : importer le dépôt, le framework Next.js est détecté automatiquement. Penser à renseigner le vrai domaine dans `config.js`.

## Accessibilité et performances

- Navigation au clavier, focus visible, lien d'évitement
- Animations désactivées avec `prefers-reduced-motion`
- Aucune image lourde : visuels en CSS et SVG
