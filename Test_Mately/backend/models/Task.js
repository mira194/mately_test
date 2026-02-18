const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['todo', 'in_progress', 'done'],
    default: 'todo'
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true // Index pour optimiser les requêtes avec "after"
  }
});

// Index pour améliorer les performances des requêtes temporelles
taskSchema.index({ createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;