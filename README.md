# Portfolio Hugo — Documentation de conception

> Ce fichier explique comment le projet est construit, pourquoi chaque technologie a été choisie,
> et comment les différentes parties fonctionnent ensemble. Idéal pour apprendre en lisant le code.

---

## Table des matières

1. [La stack technique](#1-la-stack-technique)
2. [Vite — l'outil de build](#2-vite--loutil-de-build)
3. [React — la bibliothèque UI](#3-react--la-bibliothèque-ui)
4. [Tailwind CSS — le framework de style](#4-tailwind-css--le-framework-de-style)
5. [Canvas 2D — le moteur de jeu](#5-canvas-2d--le-moteur-de-jeu)
6. [Architecture du projet](#6-architecture-du-projet)
7. [Comment les pièces s'assemblent](#7-comment-les-pièces-sassemblent)
8. [Le moteur de jeu expliqué](#8-le-moteur-de-jeu-expliqué)
9. [Les overlays expliqués](#9-les-overlays-expliqués)
10. [Personnaliser le portfolio](#10-personnaliser-le-portfolio)
11. [Commandes utiles](#11-commandes-utiles)

---

## 1. La stack technique

| Technologie | Rôle dans le projet |
|---|---|
| **Vite** | Outil de développement et de build (comme un compilateur ultra-rapide) |
| **React** | Bibliothèque pour construire l'interface (landing page, overlays, contrôles mobile) |
| **Tailwind CSS** | Framework CSS utilitaire pour styler les composants React |
| **Canvas 2D API** | API native du navigateur utilisée pour dessiner et animer le jeu |

Ces technologies travaillent ensemble mais ont des responsabilités distinctes :
- **React** gère l'état de l'application (quel overlay est ouvert, quel projet est affiché…)
- **Canvas** gère tout ce qui est dessiné image par image (le personnage, le sol, les blocs, le fond…)
- **Tailwind** stylise les éléments HTML des overlays et de la landing page
- **Vite** compile tout ça en fichiers optimisés pour le navigateur

---

## 2. Vite — l'outil de build

### Qu'est-ce que c'est ?

Vite (prononcé "veet") est un outil de développement moderne. Il fait deux choses :

1. **En développement** : il démarre un serveur local ultra-rapide avec rechargement instantané
   (Hot Module Replacement = HMR). Quand tu sauvegardes un fichier, le navigateur se met à jour
   en moins d'une seconde sans perdre l'état de ta page.

2. **Pour la production** : il compile et optimise tous tes fichiers (JS, CSS, images) en un
   bundle minifié prêt à être mis en ligne.

### Le fichier de configuration

```js
// vite.config.js
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'     // Plugin pour comprendre la syntaxe React (JSX)
import tailwindcss from '@tailwindcss/vite'  // Plugin pour Tailwind CSS v4

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

Le concept de **plugin** : Vite de base ne comprend que le JavaScript standard. Les plugins
lui ajoutent des capacités. Ici :
- `react()` lui apprend à lire la syntaxe JSX (le `<div>` qu'on écrit dans le JS)
- `tailwindcss()` lui apprend à générer les classes CSS Tailwind utilisées dans le code

### Pourquoi pas webpack ?

Webpack était l'outil standard pendant des années mais il est lent au démarrage sur les gros
projets. Vite utilise les **modules ES natifs du navigateur** en développement, ce qui le rend
instantané. Pour la production, il utilise Rollup (un bundler très efficace).

---

## 3. React — la bibliothèque UI

### Concept fondamental : les composants

React découpe l'interface en **composants** — des morceaux réutilisables qui ont leur propre
logique et leur propre rendu. Un composant React est simplement une fonction qui retourne du JSX.

```jsx
// Un composant simple
function Bouton({ texte, onClick }) {
  return (
    <button onClick={onClick} className="px-4 py-2 bg-purple-600">
      {texte}
    </button>
  )
}

// On l'utilise comme une balise HTML
<Bouton texte="Jouer" onClick={() => console.log('clic')} />
```

### JSX — mélanger JS et HTML

JSX n'est pas du vrai HTML. C'est une syntaxe spéciale que Vite/Babel transforme en
appels JavaScript. Ces deux lignes sont identiques :

```jsx
// Avec JSX (ce qu'on écrit)
const element = <h1 className="titre">Bonjour</h1>

// Sans JSX (ce que le navigateur reçoit après compilation)
const element = React.createElement('h1', { className: 'titre' }, 'Bonjour')
```

Règles importantes du JSX :
- `class` devient `className` (car `class` est un mot réservé en JS)
- Toute expression JS s'écrit entre accolades `{expression}`
- Un composant doit retourner un seul élément racine (ou `<>...</>` fragment)

### useState — la mémoire du composant

`useState` est un **hook** React qui permet à un composant de mémoriser une valeur et de
se re-rendre quand elle change.

```jsx
// Dans ce projet, App.jsx utilise useState pour savoir si le jeu a démarré
import { useState } from 'react'

function App() {
  // gameStarted = valeur actuelle, setGameStarted = fonction pour la changer
  const [gameStarted, setGameStarted] = useState(false) // false = valeur initiale

  // Quand setGameStarted(true) est appelé, React re-rend le composant
  return gameStarted
    ? <Game />
    : <LandingPage onPlay={() => setGameStarted(true)} />
}
```

### useEffect — les effets de bord

`useEffect` permet d'exécuter du code après le rendu du composant, notamment pour :
- Démarrer/arrêter des processus (notre moteur de jeu)
- Ajouter des event listeners (clavier, souris)
- Appeler des APIs

```jsx
// Dans Game.jsx, on démarre le moteur de jeu après que le canvas est monté dans le DOM
useEffect(() => {
  const engine = new GameEngine(canvas, callbacks)
  engine.start()

  // La fonction retournée s'exécute quand le composant est "démonté" (détruit)
  // C'est le "nettoyage" — on arrête le moteur pour éviter les fuites mémoire
  return () => engine.stop()
}, []) // Le [] vide = ne s'exécute qu'une seule fois (au montage)
```

### useRef — une référence sans re-rendu

`useRef` crée une référence vers une valeur qui persiste entre les rendus, mais dont le
changement ne déclenche PAS de re-rendu. Parfait pour :
- Référencer un élément DOM (le `<canvas>`)
- Stocker l'instance du moteur de jeu

```jsx
const canvasRef = useRef(null) // Commence à null

// On attache la ref à l'élément canvas
return <canvas ref={canvasRef} />

// Maintenant canvasRef.current pointe vers l'élément DOM <canvas>
const canvas = canvasRef.current
```

### Les props — communiquer entre composants

Les props sont des paramètres passés d'un composant parent à un composant enfant.
Elles ne circulent que dans un sens (parent → enfant).

```jsx
// Le parent passe une fonction comme prop
<LandingPage onPlay={() => setGameStarted(true)} />

// L'enfant la reçoit et l'appelle quand il veut
function LandingPage({ onPlay }) {
  return <button onClick={onPlay}>PLAY</button>
}
```

---

## 4. Tailwind CSS — le framework de style

### Le principe des classes utilitaires

Tailwind est différent des CSS traditionnels. Au lieu d'écrire des classes personnalisées dans
un fichier `.css`, on applique directement des **classes utilitaires** dans le JSX.

```jsx
// CSS traditionnel
// Dans .css : .bouton { padding: 16px 40px; background: purple; color: yellow; }
<button className="bouton">PLAY</button>

// Avec Tailwind
<button className="px-10 py-4 bg-purple-600 text-yellow-200">PLAY</button>
```

### Correspondances courantes

| Classe Tailwind | CSS équivalent |
|---|---|
| `flex` | `display: flex` |
| `items-center` | `align-items: center` |
| `justify-center` | `justify-content: center` |
| `w-full` | `width: 100%` |
| `h-screen` | `height: 100vh` |
| `px-4` | `padding-left: 1rem; padding-right: 1rem` |
| `text-xl` | `font-size: 1.25rem` |
| `bg-purple-600` | `background-color: #9333ea` |
| `fixed` | `position: fixed` |
| `z-40` | `z-index: 40` |
| `md:hidden` | `display: none` (sur écrans ≥ 768px) |

### Le responsive avec Tailwind

Tailwind utilise des préfixes pour cibler des tailles d'écran :

```jsx
// Cette classe :
className="text-sm md:text-base lg:text-xl"

// Signifie :
// - text-sm : sur mobile (défaut)
// - md:text-base : sur tablette (≥ 768px)
// - lg:text-xl : sur desktop (≥ 1024px)
```

Dans ce projet, les contrôles mobiles utilisent `md:hidden` pour disparaître sur desktop :
```jsx
className="fixed bottom-0 ... md:hidden"
// Visible sur mobile et tablette, caché sur desktop
```

### Tailwind v4 et les thèmes personnalisés

Dans `src/index.css`, on définit des couleurs et polices personnalisées via `@theme` :

```css
@import "tailwindcss";

@theme {
  --color-mauve: #7c3aed;       /* devient la classe bg-mauve, text-mauve, etc. */
  --font-pixel: 'Press Start 2P', monospace; /* devient font-pixel */
}
```

---

## 5. Canvas 2D — le moteur de jeu

### Pourquoi Canvas et pas React pour le jeu ?

React re-rend des composants quand l'état change. À 60 images par seconde, ça ferait
3600 re-rendus par minute — trop coûteux. Le Canvas 2D est fait pour ça : on dessine
directement des pixels dans une boucle, sans passer par le DOM.

```
React = gère l'état global (overlay ouvert ? quel projet ?)
Canvas = dessine le jeu image par image à 60fps
```

### La boucle de jeu (Game Loop)

Tout jeu vidéo repose sur une boucle qui s'exécute en continu :

```
Boucle :
  1. Lire les entrées (clavier/touch)
  2. Mettre à jour l'état (positions, vitesses, collisions)
  3. Dessiner (effacer l'écran, redessiner tout)
  4. Attendre la prochaine frame → retour à 1
```

Dans le projet, `requestAnimationFrame` gère cette boucle. C'est une API native du navigateur
qui synchronise le rendu avec le taux de rafraîchissement de l'écran (généralement 60fps).

```js
// GameEngine.js — simplifié
_loop(timestamp) {
  const dt = (timestamp - this.lastTime) / 16.667  // delta time normalisé à 60fps
  this.lastTime = timestamp

  this._update(dt)  // Physique & logique
  this._render()    // Dessin

  // Demande au navigateur d'appeler _loop à la prochaine frame
  this.rafId = requestAnimationFrame(this._loop.bind(this))
}
```

Le **delta time** (`dt`) est crucial : il normalise la vitesse du jeu quelle que soit la
puissance de la machine. Sur un PC lent à 30fps, `dt ≈ 2`, les déplacements sont doublés
pour compenser. Le jeu reste fluide et cohérent.

### La résolution virtuelle

Le jeu utilise une résolution virtuelle de **800×450 pixels** indépendante de la taille de
l'écran réel. On calcule un facteur d'échelle pour que ça remplisse l'écran :

```js
const scale = Math.min(canvas.width / 800, canvas.height / 450)
```

Puis on applique ce scale au contexte Canvas avec `ctx.scale(scale, scale)`. Résultat :
le jeu a toujours les mêmes proportions, sur mobile comme sur 4K.

### Les sprites pixel art

Les personnages et éléments sont définis comme des tableaux 2D de couleurs :

```js
// sprites.js — chaque nombre = un index de couleur (0 = transparent)
const SPRITE_STAND = [
  [0, 0, 1, 1, 1, 1, 0, 0],  // rangée 0 : cheveux
  [0, 1, 1, 1, 1, 1, 1, 0],  // rangée 1 : cheveux
  [0, 1, 2, 8, 2, 8, 1, 0],  // rangée 2 : yeux (8 = œil)
  // ...
]
```

Pour dessiner : on parcourt le tableau et on dessine un rectangle de `PIXEL_SIZE × PIXEL_SIZE`
pixels pour chaque cellule non nulle. Avec `PIXEL_SIZE = 3`, chaque "pixel de jeu" fait
3×3 pixels réels → effet pixelisé volontaire.

---

## 6. Architecture du projet

```
portfolio_Hugo/
│
├── index.html              ← Point d'entrée HTML (charge la police Google Fonts)
├── vite.config.js          ← Configuration de Vite + plugins
├── package.json            ← Dépendances et scripts npm
│
└── src/
    ├── main.jsx            ← Point d'entrée JavaScript (monte React dans #root)
    ├── App.jsx             ← Racine de l'app : landing ↔ jeu
    ├── index.css           ← Styles globaux + import Tailwind + thème personnalisé
    │
    ├── data/
    │   └── projects.js     ← ⭐ Tes projets à personnaliser
    │
    ├── game/               ← Tout ce qui touche au moteur de jeu (pur JS, pas de React)
    │   ├── constants.js    ← Couleurs, tailles, physique — tout ce qui ne change pas
    │   ├── world.js        ← Layout du monde (sol, 3 blocs côte à côte, étoiles, nuages)
    │   ├── sprites.js      ← Données pixel art du personnage + fonction de dessin
    │   ├── renderer.js     ← Fonctions de dessin Canvas (fond, sol, blocs, HUD…)
    │   └── GameEngine.js   ← Le cœur : boucle de jeu, physique, collisions, caméra
    │
    ├── components/
    │   ├── LandingPage.jsx ← ⭐ Page d'accueil avec bouton PLAY
    │   ├── Game.jsx        ← Conteneur principal : canvas + overlays + contrôles
    │   └── MobileControls.jsx ← Boutons virtuels (D-pad + saut) pour mobile
    │
    └── overlays/           ← Les "popups" qui s'affichent quand on tape un bloc
        ├── AboutOverlay.jsx     ← ⭐ Contenu "À propos"
        ├── ProjectsOverlay.jsx  ← Affichage du projet courant avec slides
        └── ContactOverlay.jsx   ← ⭐ Liens de contact
```

> ⭐ = fichiers à personnaliser en priorité

---

## 7. Comment les pièces s'assemblent

Voici le flux de données complet, de l'action du joueur à l'affichage :

```
┌─────────────────────────────────────────────────────────────┐
│                        App.jsx                               │
│  useState: gameStarted (false/true)                          │
│  → false : affiche <LandingPage>                             │
│  → true  : affiche <Game>                                    │
└─────────────────────────────────────────────────────────────┘
                              │
                    Clic sur PLAY
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                        Game.jsx                              │
│                                                              │
│  canvas ref ──────────────► GameEngine (game loop)           │
│                                    │                         │
│  useState: overlay (null/about/…)  │ callbacks               │
│  useState: projectIdx (0/1/2)      │ onBlockHit(type)        │
│                                    │ onButtonAction(action)  │
│  <canvas> ◄── dessin à 60fps ──────┘                         │
│  <AboutOverlay>    ◄── si overlay === 'about'                │
│  <ProjectsOverlay> ◄── si overlay === 'projects'             │
│  <ContactOverlay>  ◄── si overlay === 'contact'              │
│  <MobileControls>  ◄── toujours présent (caché sur desktop)  │
└─────────────────────────────────────────────────────────────┘
```

**Règle importante** : l'état du jeu (positions, vitesses) vit dans le `GameEngine` via des
références (`useRef`), pas dans l'état React (`useState`). Seul ce qui déclenche un changement
d'affichage HTML (overlay ouvert/fermé, index du projet) utilise `useState`.

---

## 8. Le moteur de jeu expliqué

### La physique

Le personnage a une position `(x, y)` et une vitesse `(vx, vy)`.

```js
// Chaque frame :
player.vy += GRAVITY * dt    // La gravité accélère vers le bas
player.x  += player.vx * dt // La position change selon la vitesse
player.y  += player.vy * dt
```

Le saut définit la vitesse verticale à une valeur négative (vers le haut) :
```js
if (joueur_appuie_saut && player.onGround) {
  player.vy = JUMP_FORCE  // -11 → le joueur monte
}
```

### Plateformes boutons — déclencher une action en marchant dessus

Les plateformes **◀ AVANT** (gauche) et **APRÈS ▶** (droite) sont de type `button` dans le monde.
Quand le joueur marche dessus, la slide du projet change. La clé est de ne déclencher l'action
qu'une seule fois par atterrissage, pas à chaque frame :

```js
// Chaque frame : on recalcule quelles plateformes le joueur touche
this._prevStandingOnBtn = this._standingOnBtn   // frame précédente
this._standingOnBtn = new Set()                 // frame courante (reconstruit pendant collision)

// Dans _resolvePlatform, quand le joueur atterrit sur une plateforme bouton :
this._standingOnBtn.add(plat.action)
if (!this._prevStandingOnBtn.has(plat.action)) {
  this.onButtonAction(plat.action)  // déclenche seulement si pas déjà dessus
}
```

Ainsi : marcher sur AVANT → slide précédente, rester dessus → rien, quitter et revenir → slide précédente.

### Machine à états du monde (`gameMode`)

Le monde a deux modes — `'normal'` et `'projects'` — qui contrôlent quels blocs sont visibles :

| Bloc | normal | projects | project_detail |
|---|---|---|---|
| À PROPOS | ✅ | ❌ | ❌ |
| PROJETS | ✅ | ❌ | ❌ |
| CONTACT | ✅ | ❌ | ❌ |
| RETOUR ← (rouge) | ❌ | ✅ | ✅ |
| PROJETS_ACTIVE (grisé) | ❌ | ✅ | ✅ |
| VOIR ▶ (cyan) | ❌ | ✅ | ❌ |

Flux de navigation :
```
normal → (frappe PROJETS) → projects → (frappe VOIR) → project_detail
                                 ↑                              |
                                 └────────── ESC ───────────────┘
                ↑
          (frappe RETOUR)
```

Chaque bloc a une propriété `visibleIn: ['normal']` ou `visibleIn: ['projects']`.
Le moteur filtre au rendu et à la collision :
```js
if (!block.visibleIn.includes(this.gameMode)) continue
```

`setGameMode(mode)` est appelé depuis Game.jsx à chaque changement d'overlay :
```js
useEffect(() => {
  engineRef.current?.setGameMode(overlay === 'projects' ? 'projects' : 'normal')
}, [overlay])
```

Les plateformes bouton ne sont **visibles et actives que lorsque l'overlay Projets est ouvert**.
Le moteur expose `setProjectsActive(bool)` que Game.jsx appelle à chaque changement d'overlay :

```js
// Game.jsx
useEffect(() => {
  engineRef.current?.setProjectsActive(overlay === 'projects')
}, [overlay])

// GameEngine.js — dans _resolvePlatform et _render
if (plat.type === 'button' && !this.projectsActive) return
```

### Blocs interactifs — collision complète

Les blocs sont des objets solides sur tous leurs côtés. La résolution de collision distingue
trois cas selon la position **avant** le déplacement (`y - vy`) :

```js
// Atterrissage sur le dessus
if (prevBottom <= block.y + 4 && p.vy >= 0) { /* poser le joueur */ }

// Coup par dessous → ouvre l'overlay (re-déclenchable)
if (prevTop >= block.y + block.h - 2 && p.vy < 0) {
  block.bounce = 8        // animation visuelle
  this.onBlockHit(block.type) // callback React → overlay
}

// Collisions latérales → stoppe le joueur
if (prevRight <= block.x + 4) { p.x = block.x - p.w }
```

Les blocs sont re-déclenchables : fermer l'overlay et re-sauter sous le bloc rouvre le contenu.

### Affichage des overlays en fond d'écran

Quand un bloc est activé, le contenu (À propos, Projets, Contact) s'affiche **derrière** le canvas :

```
z-index 5  : overlay HTML (fond plein écran, contenu lisible)
z-index 10 : canvas du jeu (opacity: 0.3 → semi-transparent)
z-index 30 : bouton ✕ Fermer + contrôles mobiles
```

Le canvas passe à `opacity: 0.3` via une transition CSS, laissant voir l'overlay en dessous.
Cliquer sur le canvas ou sur ✕ ferme l'overlay et rend le canvas à `opacity: 1`.

### Pointer Events — souris, touch et stylet unifiés

L'API **Pointer Events** est un standard du navigateur qui unifie souris, touch et stylet en
un seul jeu d'événements (`pointerdown`, `pointermove`, `pointerup`). On n'a plus besoin
d'écrire des handlers séparés pour chaque type d'entrée.

```
Souris  ──┐
Touch   ──┼──► Pointer Events API ──► même handler _onPointerDown / _onPointerMove / _onPointerUp
Stylet  ──┘
```

**Ce que chaque event fait dans le jeu :**

| Event | Action |
|---|---|
| `pointerdown` sur un bloc | Ouvre l'overlay directement (clic ou tap) |
| `pointerdown` ailleurs | Démarre le mouvement gauche/droite selon position |
| `pointermove` | Met à jour la direction de déplacement en temps réel |
| `pointerup` rapide (< 220ms) | Déclenche un saut à la frame suivante |
| `pointerup` | Arrête le déplacement |

**Conversion coordonnées écran → monde de jeu :**

```js
_clientToGame(clientX, clientY) {
  const rect = canvas.getBoundingClientRect()
  // 1. Coordonnées CSS → pixels canvas (en tenant compte du devicePixelRatio)
  const canvasX = (clientX - rect.left) * (canvas.width / rect.width)
  const canvasY = (clientY - rect.top)  * (canvas.height / rect.height)
  // 2. Pixels canvas → coordonnées du monde virtuel (800×450)
  return {
    gameX: (canvasX - this.ox) / this.scale + this.camera.x,
    gameY: (canvasY - this.oy) / this.scale,
  }
}
```

`canvas.style.touchAction = 'none'` est indispensable sur mobile : il empêche le navigateur
d'intercepter les touches pour scroller la page avant qu'on puisse les traiter.

### Confinement dans l'écran visible

Le joueur est clampé en deux temps :

1. **Limites du monde** (horizontal + haut) — le joueur ne sort jamais du monde :
```js
p.x = Math.max(0, Math.min(world.width - p.w, p.x))
p.y = Math.max(-p.h, p.y)  // empêche de sortir par le haut
```

2. **Limites de la caméra** — après la mise à jour de la caméra, on s'assure que le joueur
reste dans la zone visible (pas de disparition sur les côtés même avec le lag de la caméra) :
```js
const camLeft  = camera.x
const camRight = camera.x + VW - p.w
if (p.x < camLeft)  { p.x = camLeft;  p.vx = 0 }
if (p.x > camRight) { p.x = camRight; p.vx = 0 }
```

Cette double contrainte garantit que le personnage est **toujours visible**, quelle que soit
la vitesse ou la latence du suivi de caméra.

### Les collisions AABB

AABB = Axis-Aligned Bounding Box = collision entre deux rectangles alignés sur les axes.

```
Deux rectangles se touchent si ET SEULEMENT SI :
  - A gauche de B  < B droite
  - A droite de A  > B gauche
  - A haut de A    < B bas
  - A bas de A     > B haut
```

En code :
```js
function aabb(a, b) {
  return a.x < b.x + b.w &&
         a.x + a.w > b.x &&
         a.y < b.y + b.h &&
         a.y + a.h > b.y
}
```

Ensuite on détermine le côté de collision (haut/bas/gauche/droite) en comparant la
position **avant** le déplacement (`y - vy`) avec la position **après**.

### La caméra

La caméra suit le joueur avec une interpolation fluide (lerp = linear interpolation) :

```js
// Cible : le joueur est à 35% depuis la gauche de l'écran
targetCamX = player.x - VW * 0.35

// Interpolation : on avance de 8% vers la cible à chaque frame
camera.x += (targetCamX - camera.x) * 0.08 * dt
```

Pour convertir une coordonnée du monde en coordonnée écran :
```js
screenX = worldX - camera.x
```

### Le parallaxe

Les éléments du fond (étoiles, nuages) bougent moins vite que le premier plan pour créer
un effet de profondeur. Chaque élément a un facteur `speed` entre 0 et 1 :

```js
// Une étoile avec speed=0.3 bouge 3x moins vite que la caméra
screenX = star.x - camera.x * star.speed
```

---

## 9. Les overlays expliqués

Les overlays sont des composants React positionnés en `fixed` (toute la fenêtre) avec un
fond semi-transparent. Ils s'affichent **par-dessus** le canvas.

```jsx
// Dans Game.jsx — affichage conditionnel
{overlay === 'about' && <AboutOverlay onClose={() => setOverlay(null)} />}
```

L'opérateur `&&` en React : si la condition avant est `true`, le composant est rendu.
Si elle est `false`, rien n'est rendu. C'est le pattern standard pour l'affichage conditionnel.

### La communication GameEngine → React

Le `GameEngine` ne peut pas modifier directement l'état React. On lui passe des **callbacks**
(fonctions) au moment de sa création :

```js
// Game.jsx crée le moteur et lui donne des fonctions à appeler
const engine = new GameEngine(canvas, {
  onBlockHit: (type) => setOverlay(type),        // Quand un bloc est tapé → ouvre l'overlay
  onButtonAction: (action) => { ... },            // Quand on saute sur un bouton → navigation
})
```

Depuis le GameEngine (pur JS), on appelle simplement :
```js
this.onBlockHit('about')   // React ouvre l'overlay "À propos"
```

---

## 10. Personnaliser le portfolio

### Tes projets — `src/data/projects.js`

```js
export const projects = [
  {
    id: 1,
    title: 'Nom du projet',
    description: 'Description courte de ce que fait le projet.',
    tech: ['React', 'Node.js', 'MongoDB'],  // Technologies utilisées
    url: 'https://ton-projet.com',           // Lien à ouvrir avec le bouton OK
    color: '#7c3aed',                        // Couleur d'accent (hex)
  },
  // Ajoute autant de projets que tu veux
]
```

### Ton texte "À propos" — `src/overlays/AboutOverlay.jsx`

Cherche les `<p>` avec ton texte de présentation et modifie-les. Tu peux aussi changer
les skills dans le tableau `['React', 'JavaScript', ...]`.

### Tes liens de contact — `src/overlays/ContactOverlay.jsx`

```js
const LINKS = [
  { label: 'GitHub',   icon: '◈', href: 'https://github.com/TON_PSEUDO', color: '#c4b5fd' },
  { label: 'LinkedIn', icon: '◆', href: 'https://linkedin.com/in/TON_PROFIL', color: '#93c5fd' },
  { label: 'Email',    icon: '✉', href: 'mailto:ton@email.com', color: '#6ee7b7' },
]
```

### Le layout du monde — `src/game/world.js`

Le monde contient uniquement le sol et les 3 blocs interactifs. Ceux-ci sont positionnés
côte à côte et centrés automatiquement dans la vue (800px) :

```js
const GAP = 20                                      // espacement entre blocs (px)
const TOTAL_W = BLOCK_SIZE * 3 + GAP * 2           // largeur totale des 3 blocs
const BLOCKS_START_X = Math.round((VW - TOTAL_W) / 2) // point de départ centré
```

Pour ajuster l'espacement entre les blocs, modifie la constante `GAP`.
Pour changer la hauteur des blocs, modifie `BLOCK_Y` dans `constants.js`.

---

## 11. Commandes utiles

```bash
# Lancer le serveur de développement (rechargement automatique)
npm run dev

# Compiler pour la production (génère le dossier dist/)
npm run build

# Prévisualiser la version de production localement
npm run preview
```

Le dossier `dist/` généré par `npm run build` contient des fichiers HTML/CSS/JS statiques
que tu peux déposer sur n'importe quel hébergeur :
- **GitHub Pages** (gratuit) — dépose le contenu de `dist/` dans la branche `gh-pages`
- **Vercel** (gratuit) — connecte ton repo GitHub, détecte Vite automatiquement
- **Netlify** (gratuit) — idem, drag & drop du dossier `dist/` ou connexion GitHub

---

*Portfolio construit avec React, Vite, Tailwind CSS et Canvas 2D.*
