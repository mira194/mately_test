require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const taskRoutes = require('./routes/taskRoutes');

const app = express();
const PORT = process.env.PORT;

// Connexion à MongoDB
connectDB();

// Middlewares
app.use(cors()); // Permet les requêtes cross-origin depuis React Native
app.use(express.json()); // Parse les requêtes JSON

// Logging des requêtes (développement)
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api', taskRoutes);


// Route par défaut
app.get('/', (req, res) => {
  res.json({
    message: 'API Mately Task Manager',
    version: '1.0.0',
    endpoints: {
      tasks: 'GET /api/tasks?after=<ISO_DATE>',
      simulate: 'POST /api/simulate',
      createTask: 'POST /api/tasks',
    }
  });
});

// Gestion des erreurs 404
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Route non trouvée',
    path: req.path 
  });
});

// Gestion globale des erreurs
app.use((err, req, res, next) => {
  console.error('Erreur non gérée:', err);
  res.status(500).json({ 
    error: 'Erreur serveur',
    message: err.message 
  });
});

// Démarrage du serveur
app.listen(PORT, () => {
  console.log(` Serveur démarré sur le port ${PORT}`);
  console.log(` http://localhost:${PORT}`);
  console.log(` API disponible sur http://localhost:${PORT}/api`);
});

// Gestion propre de l'arrêt
process.on('SIGINT', async () => {
  console.log('\n Arrêt du serveur...');
  process.exit(0);
});