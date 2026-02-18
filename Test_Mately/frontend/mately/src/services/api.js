/**
 * Service API pour la gestion des tâches
 * Centralise tous les appels au backend
 */

const API_BASE_URL = 'http://10.20.160.2:3000/api';

/**
 * Récupère les tâches depuis le backend
 * @param {string|null} after - Date ISO après laquelle récupérer les tâches
 * @returns {Promise<{count: number, tasks: Array}>}
 */
export const fetchTasks = async (after = null) => {
  try {
    let url = `${API_BASE_URL}/tasks`;
    
    if (after) {
      url += `?after=${encodeURIComponent(after)}`;
    }
    
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
    
  } catch (error) {
    console.error('Erreur lors de la récupération des tâches:', error);
    throw error;
  }
};

/**
 * Lance la simulation de création de tâches
 * @returns {Promise<Object>}
 */
export const startSimulation = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
    
  } catch (error) {
    console.error('Erreur lors du lancement de la simulation:', error);
    throw error;
  }
};

/**
 * Crée une nouvelle tâche manuellement
 * @param {string} title - Titre de la tâche
 * @param {string} status - Statut de la tâche
 * @returns {Promise<Object>}
 */
export const createTask = async (title, status = 'todo') => {
  try {
    const response = await fetch(`${API_BASE_URL}/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, status }),
    });
    
    if (!response.ok) {
      throw new Error(`Erreur HTTP: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
    
  } catch (error) {
    console.error('Erreur lors de la création de la tâche:', error);
    throw error;
  }
};

export default {
  fetchTasks,
  startSimulation,
  createTask,
};