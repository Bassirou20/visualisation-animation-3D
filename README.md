# Visualisation 3D du Corps Humain

Une application web interactive développée avec Angular et Three.js pour explorer les différents systèmes du corps humain en 3D.

## Fonctionnalités

- **Visualisation 3D interactive** du corps humain
- **5 systèmes corporels** : Squelette, Organes, Muscles, Système nerveux, Système sanguin
- **Contrôles interactifs** : Rotation, zoom, sélection d'objets
- **Système d'annotations** avec informations détaillées
- **Panneau de contrôles** pour gérer la visibilité et l'opacité
- **Interface responsive** adaptée desktop et mobile

## Démarrage rapide

### Prérequis
- Node.js (version 18 ou supérieure)
- npm ou yarn

### Installation
```bash
# Cloner le projet
git clone https://github.com/Bassirou20/visualisation-animation-3D
cd human-body-3d

# Installer les dépendances
npm install

# Démarrer le serveur de développement
ng serve

# Ouvrir http://localhost:4200 dans votre navigateur
```

### Build de production
```bash
ng build --configuration production
```

## 🎮 Utilisation

### Contrôles de navigation
- **Rotation** : Clic gauche + glisser
- **Zoom** : Molette de la souris
- **Sélection** : Clic sur un objet pour voir ses informations
- **Annotations** : Clic sur les points jaunes pour les détails

### Panneau de contrôles
- Cocher/décocher pour afficher/masquer les systèmes
- Ajuster l'opacité avec les curseurs
- Boutons d'actions globales

### Annotations
- 6 points d'intérêt prédéfinis
- Informations détaillées sur chaque élément
- Navigation facilitée vers les éléments

## 🏗️ Architecture technique

### Technologies utilisées
- **Angular 19** - Framework principal
- **Three.js** - Rendu 3D WebGL
- **TypeScript** - Langage de développement
- **SCSS** - Styles avancés
- **RxJS** - Gestion des événements

### Structure du projet
```
src/
├── app/
│   ├── components/
│   │   ├── body-viewer/          # Composant de visualisation 3D
│   │   ├── controls-panel/       # Panneau de contrôles
│   │   └── annotation-panel/     # Panneau d'annotations
│   ├── services/
│   │   └── three-scene.service.ts # Service de gestion 3D
│   └── app.component.ts          # Composant racine
├── styles.scss                   # Styles globaux
└── index.html                    # Page principale
```

## 🎨 Systèmes corporels implémentés

### 1. Squelette (Blanc)
- Colonne vertébrale
- Cage thoracique (12 côtes)
- Crâne
- Membres supérieurs et inférieurs

### 2. Organes (Rouge/Rose)
- Cœur
- Poumons (gauche et droit)
- Foie
- Reins (gauche et droit)
- Cerveau

### 3. Muscles (Rouge clair)
- Pectoraux
- Biceps (gauche et droit)
- Quadriceps (gauche et droit)
- Abdominaux

### 4. Système nerveux (Turquoise)
- Moelle épinière
- Tronc cérébral
- Réseau de nerfs périphériques

### 5. Système sanguin (Rouge foncé)
- Aorte principale
- Artères coronaires
- Artères carotides
- Artères rénales
- Réseau capillaire

##  Responsive Design

L'application s'adapte automatiquement aux différentes tailles d'écran :
- **Desktop** : Interface complète avec panneaux latéraux
- **Tablette** : Adaptation des contrôles
- **Mobile** : Interface optimisée tactile

## 🔧 Développement

### Commandes utiles
```bash
# Serveur de développement
ng serve

# Build de production
ng build --prod

# Tests unitaires
ng test

# Linting
ng lint

# Génération de composants
ng generate component nom-composant
```

### Structure des services
Le `ThreeSceneService` centralise :
- Initialisation de la scène 3D
- Création des modèles anatomiques
- Gestion des interactions
- Système d'annotations
- Communication inter-composants

##  Fonctionnalités avancées

### Système d'annotations
- Points d'intérêt visuels (sphères jaunes)
- Informations contextuelles détaillées
- Navigation directe vers les éléments

### Contrôles avancés
- Visibilité individuelle par système
- Contrôle d'opacité en temps réel
- Actions globales (afficher/masquer tout)
- Réinitialisation de la vue

### Optimisations
- Rendu WebGL optimisé
- Gestion mémoire efficace
- Responsive design fluide
- Chargement progressif

##  Prochaines étapes

