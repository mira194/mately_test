import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native';
import TaskItem from './taskItem';
import { fetchTasks, startSimulation } from '../services/api';

/**
  Composant TaskList
  Gère l'affichage et la mise à jour automatique de la liste de tâches
 */
const TaskList = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [simulationActive, setSimulationActive] = useState(false);
  const [newTaskIds, setNewTaskIds] = useState(new Set());
  
  // Référence pour stocker la date de la dernière tâche
  const lastTaskDateRef = useRef(null);
  
  // Référence pour l'intervalle de polling
  const pollingIntervalRef = useRef(null);
  

//    Charge les tâches initiales et met à jour la référence de date
  const loadInitialTasks = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchTasks();
      
      // Tri côté client: plus récentes en premier
      const sortedTasks = data.tasks.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );
      
      setTasks(sortedTasks);
      
      // Mettre à jour la référence de la dernière date
      if (sortedTasks.length > 0) {
        lastTaskDateRef.current = sortedTasks[0].createdAt;
      }
      
    } catch (error) {
      console.error('Erreur lors du chargement initial:', error);
    } finally {
      setLoading(false);
    }
  }, []);
  
  /*
    Récupère les nouvelles tâches depuis la dernière vérification
    Optimisation: ne fetch que si on a une référence de date
   */
  const checkForNewTasks = useCallback(async () => {
    try {
      // Ne pas vérifier si on n'a pas encore de référence
      if (!lastTaskDateRef.current) {
        return;
      }
      
      const data = await fetchTasks(lastTaskDateRef.current);
      
      // Si de nouvelles tâches existent
      if (data.count > 0) {
        const newTasks = data.tasks;
        
        // Marquer les nouvelles tâches pour l'animation
        const newIds = new Set(newTasks.map(t => t._id));
        setNewTaskIds(newIds);
        
        // Ajouter les nouvelles tâches au début
        setTasks(prevTasks => {
          const combined = [...newTasks, ...prevTasks];
          
          // Tri pour garantir l'ordre
          return combined.sort((a, b) => 
            new Date(b.createdAt) - new Date(a.createdAt)
          );
        });
        
        // Mettre à jour la référence de date
        lastTaskDateRef.current = newTasks[0].createdAt;
        
        // Retirer le marquage "nouveau" après 2 secondes
        setTimeout(() => {
          setNewTaskIds(new Set());
        }, 2000);
        
        console.log(` ${data.count} nouvelle(s) tâche(s) ajoutée(s)`);
      }
      
    } catch (error) {
      console.error('Erreur lors de la vérification des nouvelles tâches:', error);
    }
  }, []);
  
  /*
    Démarre le polling automatique toutes les 5 secondes
   */
  const startPolling = useCallback(() => {
    // Nettoyer l'intervalle existant si présent
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
    }
    
    // Démarrer le polling toutes les 5 secondes
    pollingIntervalRef.current = setInterval(() => {
      checkForNewTasks();
    }, 5000);
    
    console.log('Polling automatique démarré (5s)');
  }, [checkForNewTasks]);
  
  /*
    Arrête le polling
   */
  const stopPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current);
      pollingIntervalRef.current = null;
      console.log('Polling automatique arrêté');
    }
  }, []);
  
  /*
    Lance la simulation de création de tâches
   */
  const handleSimulation = useCallback(async () => {
    try {
      setSimulationActive(true);
      const response = await startSimulation();
      console.log('Simulation lancée:', response.message);
      
      // La simulation dure ~50 secondes (10 tâches × 5s)
      // Réactiver le bouton après
      setTimeout(() => {
        setSimulationActive(false);
      }, 55000);
      
    } catch (error) {
      console.error('Erreur lors de la simulation:', error);
      setSimulationActive(false);
    }
  }, []);
  
  /*
    Effet: Chargement initial et démarrage du polling
   */
  useEffect(() => {
    loadInitialTasks();
    startPolling();
    
    // Nettoyage lors du démontage du composant
    return () => {
      stopPolling();
    };
  }, [loadInitialTasks, startPolling, stopPolling]);
  
  /*
    Rendu d'un item de la liste
   */
  const renderItem = useCallback(({ item }) => {
    const isNew = newTaskIds.has(item._id);
    return <TaskItem task={item} isNew={isNew} />;
  }, [newTaskIds]);
  
  /*
    Key extractor pour FlatList
   */
  const keyExtractor = useCallback((item) => item._id, []);
  
  /*
   Rendu du header de la liste
   */
  const renderHeader = () => (
    <View style={styles.header}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>Mes Tâches</Text>
          <Text style={styles.subtitle}>
            {tasks.length} tâche{tasks.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <Image
          source={require('../../assets/Logo.png')}
          style={styles.logo}
        />
      </View>
      <TouchableOpacity
        style={[
          styles.simulateButton,
          simulationActive && styles.simulateButtonDisabled
        ]}
        onPress={handleSimulation}
        disabled={simulationActive}
      >
        <Text style={styles.simulateButtonText}>
          {simulationActive ? ' Simulation en cours...' : 'Simuler des ajouts'}
        </Text>
      </TouchableOpacity>
    </View>
  );
  
  /*
    Rendu du footer (état vide)
   */
  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>Aucune tâche</Text>
      <Text style={styles.emptySubtitle}>
        Lancez une simulation pour voir les tâches apparaître !
      </Text>
    </View>
  );
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3B82F6" />
        <Text style={styles.loadingText}>Chargement des tâches...</Text>
      </View>
    );
  }
  
  return (
    <View style={styles.container}>
      <FlatList
        data={tasks}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={renderEmpty}
        contentContainerStyle={styles.listContent}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'black',
  },
  listContent: {
    paddingBottom: 20,
  },
  header: {
    padding: 16,
    backgroundColor: 'black',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
    marginBottom: 8,
  },
  logo: {
    marginTop: 0,
    width: 120,
    height: 120,
    marginRight: 12,
    resizeMode: 'contain',
  },
  titleContainer: {
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
  },
  simulateButton: {
    backgroundColor: '#fff61a',
    paddingVertical: 5,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#fff61a',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  simulateButtonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0.1,
  },
  simulateButtonText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: 'black',
    marginBottom: 4,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
    lineHeight: 20,
  },
});

export default TaskList;