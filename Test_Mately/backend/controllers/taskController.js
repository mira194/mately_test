const Task = require('../models/Task');

/*
 GET /tasks?after=
 Récupère les tâches créées après une certaine date
 Limite à 20 résultats pour éviter la surcharge
 */
const getTasks = async (req, res) => {
  try {
    const { after } = req.query;
    
    let query = {};
    
    // Si un timestamp "after" est fourni, filtrer les tâches
    if (after) {
      const afterDate = new Date(after);
      
      // Validation de la date
      if (isNaN(afterDate.getTime())) {
        return res.status(400).json({ 
          error: 'Format de date invalide',
          message: 'Le paramètre "after" doit être une date ISO valide'
        });
      }
      
      query.createdAt = { $gt: afterDate }; 
    }
    
    // Récupérer max 20 tâches, triées par date de création (plus récentes en premier)
    const tasks = await Task.find(query)
      .sort({ createdAt: -1 })
      .limit(20)
      .lean(); // .lean() pour améliorer les performances (retourne des objets JS purs)
    
    res.json({
      count: tasks.length,
      tasks: tasks
    });
    
  } catch (error) {
    console.error('Erreur lors de la récupération des tâches:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
};

/*
  POST /simulate
  Simule la création de tâches par plusieurs utilisateurs
  Crée 10 tâches espacées de 5 secondes
 */
const simulateTaskCreation = async (req, res) => {
  try {
    let count = 0;

    // Répond immédiatement
    res.status(200).json({
      message: "Simulation démarrée",
      tasksToCreate: 10,
      interval: "5 secondes"
    });

    const interval = setInterval(async () => {
      if (count >= 10) {
        clearInterval(interval);
        console.log("Simulation terminée : 10 tâches créées");
        return;
      }

      try {
        await Task.create({
          title: `Tâche simulée ${count + 1}`,
          status: ["todo", "in_progress", "done"][
            Math.floor(Math.random() * 3)
          ],
          createdAt: new Date()
        });

        count++;
        console.log(`Tâche ${count}/10 créée`);
      } catch (error) {
        console.error("Erreur création tâche :", error);
      }

    }, 5000);

  } catch (error) {
    console.error("Erreur lors du lancement de la simulation :", error);
    res.status(500).json({
      error: "Erreur serveur",
      message: error.message
    });
  }
};


/*
  POST /tasks (bonus)
  Permet de créer manuellement une tâche
 */
const createTask = async (req, res) => {
  try {
    const { title, status } = req.body;
    
    if (!title) {
      return res.status(400).json({ 
        error: 'Titre manquant',
        message: 'Le champ "title" est requis'
      });
    }
    
    const task = new Task({
      title,
      status: status || 'todo'
    });
    
    await task.save();
    
    res.status(201).json(task);
    
  } catch (error) {
    console.error('Erreur lors de la création de la tâche:', error);
    res.status(500).json({ 
      error: 'Erreur serveur',
      message: error.message 
    });
  }
};

module.exports = {
  getTasks,
  simulateTaskCreation,
  createTask
};