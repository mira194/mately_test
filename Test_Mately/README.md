# Mately Task Manager

Gestionnaire de tâches collaboratif avec mise à jour en temps réel.

## Objectif

Application mobile permettant de visualiser des tâches et de voir automatiquement les nouvelles tâches créées côté backend, simulant un environnement multi-utilisateurs.

## Architecture

### Backend (Node.js + MongoDB)

- **Framework**: Express.js
- **Base de données**: MongoDB avec Mongoose

### Frontend (React Native)

- **Framework**: React Native avec Expo
- **Gestion d'état**: React Hooks (useState, useEffect, useCallback)
- **Polling**: Vérification automatique toutes les 5 secondes

## Installation

### Prérequis

- Node.js
- MongoDB
- npm
- Expo CLI (pour le mobile)

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Démarrer MongoDB localement
mongod
# Lancer le serveur
npm start
```

Le serveur démarre sur `http://localhost:3000`

### Frontend

```bash
cd frontend
cd mately
npm install
# Lancer l'application
npm start
```

Ensuite, scannez le QR code avec l'app Expo Go (iOS/Android) ou appuyez sur `w` pour ouvrir dans le navigateur.

**Important**: Modifiez l'URL de l'API dans `frontend/src/services/api.js` selon votre configuration:

- Émulateur Android: `http://10.0.2.2:3000/api`
- Appareil physique: `http://[VOTRE_IP_LOCALE]:3000/api`

## Utilisation

1. **Démarrer le backend** (serveur Node.js + MongoDB)
2. **Démarrer le frontend** (app React Native)
3. **Dans l'app mobile**:
   - Appuyez sur "🚀 Simuler des ajouts"
   - Observez les tâches apparaître automatiquement toutes les 5 secondes
   - Pull-to-refresh pour recharger manuellement

## 📡 API Endpoints

### `GET /api/tasks?after=<date>`

Récupère les tâches créées après une date donnée (max 20).

**Paramètres**:

- `after` (optionnel): Date ISO 8601

**Réponse**:

```json
{
  "count": 3,
  "tasks": [
    {
      "_id": "...",
      "title": "Implémenter l'authentification",
      "status": "todo",
      "createdAt": "2024-02-16T12:00:00.000Z"
    }
  ]
}
```

### `POST /api/simulate`

Lance une simulation créant 10 tâches espacées de 5 secondes.

**Réponse**:

```json
{
  "message": "Simulation démarrée",
  "tasksToCreate": 10,
  "interval": "5 secondes"
}
```

### `POST /api/tasks`

Crée une tâche manuellement.

**Body**:

```json
{
  "title": "Ma nouvelle tâche",
  "status": "todo"
}
```

## 💡 Logique Technique

### Polling Intelligent (Frontend)

1. **Chargement initial**: Récupération de toutes les tâches
2. **Référence temporelle**: Stockage de la date de la dernière tâche
3. **Polling automatique**:
   - Toutes les 5 secondes, requête `GET /tasks?after=<lastTaskDate>`
   - Si nouvelles tâches → ajout au début de la liste
   - Pas de fetch inutile si aucune nouvelle tâche
4. **Optimisations**:
   - `useCallback` pour éviter les re-renders inutiles
   - `useRef` pour les valeurs non-réactives
   - `.lean()` sur MongoDB pour des objets JS purs

### Index MongoDB

```javascript
taskSchema.index({ createdAt: -1 });
```

Optimise les requêtes avec filtre temporel sur `createdAt`.

### Architecture des Composants

```
App.js
└── TaskList.js (Container)
    ├── Gestion du state
    ├── Polling automatique
    ├── API calls (via services/api.js)
    └── TaskItem.js (Presentational)
        ├── Affichage d'une tâche
        └── Animation d'apparition
```

## 🎨 Fonctionnalités Bonus

✅ **Coloration visuelle par statut**:

- 🟢 Vert: `done`
- 🔵 Bleu: `in_progress`
- ⚪ Gris: `todo`

✅ **Animation d'apparition**: Fade + Scale pour les nouvelles tâches

✅ **Tri côté client**: Tâches les plus récentes en premier

✅ **Pull-to-refresh**: Actualisation manuelle

## 🔧 Améliorations Possibles

- WebSockets pour du vrai temps réel (Socket.io)
- Pagination avec scroll infini
- Filtres par statut
- Recherche de tâches
- Authentification utilisateur
- Édition/suppression de tâches
- Tests unitaires (Jest) et E2E (Detox)
- Cache local avec AsyncStorage
- Notifications push

## 📝 Structure du Projet

```
mately-task-manager/
├── backend/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   └── taskController.js
│   ├── models/
│   │   └── Task.js
│   ├── routes/
│   │   └── taskRoutes.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── TaskList.js
    │   │   └── TaskItem.js
    │   └── services/
    │       └── api.js
    ├── App.js
    ├── app.json
    ├── package.json
    └── babel.config.js
```

## 🧪 Tests

### Test Backend

```bash
# Terminal 1: MongoDB
mongod

# Terminal 2: Serveur
cd backend
npm start

# Terminal 3: Test de la simulation
curl -X POST http://localhost:3000/api/simulate

# Vérifier les tâches
curl http://localhost:3000/api/tasks
```

### Test Frontend

1. Lancer le backend
2. Lancer l'app mobile avec `npm start`
3. Cliquer sur "Simuler des ajouts"
4. Observer les tâches apparaître progressivement

## 👨‍💻 Auteur

Test technique Mately - recrutement@mately.gg

## 📄 Licence

MIT
