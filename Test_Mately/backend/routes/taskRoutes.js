const express = require('express');
const router = express.Router();
const { getTasks, simulateTaskCreation, createTask } = require('../controllers/taskController');

// GET /api/tasks?after=
router.get('/tasks', getTasks);

// POST /api/simulate
router.post('/simulate', simulateTaskCreation);

// POST /api/tasks (bonus - création manuelle)
router.post('/tasks', createTask);

module.exports = router;