import React from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';

/**
  Composant TaskItem
  Affiche une tâche individuelle avec coloration selon le statut
  Bonus: Animation à l'apparition
 */
const TaskItem = ({ task, isNew = false }) => {
  const fadeAnim = React.useRef(new Animated.Value(isNew ? 0 : 1)).current;
  const scaleAnim = React.useRef(new Animated.Value(isNew ? 0.8 : 1)).current;
  
  React.useEffect(() => {
    if (isNew) {
      // Animation d'apparition pour les nouvelles tâches
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 8,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isNew]);
  
  // Détermination de la couleur selon le statut
  const getStatusColor = (status) => {
    switch (status) {
      case 'todo':
        return '#9CA3AF'; // Gris
      case 'in_progress':
        return '#3B82F6'; // Bleu
      case 'done':
        return '#10B981'; // Vert
      default:
        return '#6B7280';
    }
  };
  
  const getStatusLabel = (status) => {
    switch (status) {
      case 'todo':
        return 'À faire';
      case 'in_progress':
        return 'En cours';
      case 'done':
        return 'Terminée';
      default:
        return status;
    }
  };
  
  const statusColor = getStatusColor(task.status);
  
  return (
    <Animated.View 
      style={[
        styles.container,
        {
          opacity: fadeAnim,
          transform: [{ scale: scaleAnim }],
          borderLeftColor: statusColor,
        }
      ]}
    >
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {task.title}
        </Text>
        
        <View style={styles.footer}>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>
              {getStatusLabel(task.status)}
            </Text>
          </View>
          
          <Text style={styles.timestamp}>
            {new Date(task.createdAt).toLocaleTimeString('fr-FR', {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 8,
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    color: '#6B7280',
  },
});

export default TaskItem;