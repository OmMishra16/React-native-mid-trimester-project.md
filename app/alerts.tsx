import React from 'react';
import {
  View,
  Text,
  FlatList,
  SafeAreaView,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const emergencyAlerts = [
  {
    id: 1,
    type: 'emergency',
    title: 'Emergency Road Closure',
    description: 'Main Street is closed due to a water main break. Use alternate routes.',
    timestamp: new Date().toISOString(),
    priority: 'high',
  },
  {
    id: 2,
    type: 'weather',
    title: 'Heavy Rain Warning',
    description: 'Expected heavy rainfall for the next 3 hours. Drive carefully.',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    priority: 'medium',
  },
  {
    id: 3,
    type: 'traffic',
    title: 'Traffic Congestion Alert',
    description: 'Heavy traffic on Highway 101 due to minor accident. Delays expected.',
    timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    priority: 'low',
  },
  {
    id: 4,
    type: 'public',
    title: 'Public Transport Delay',
    description: 'Bus services are running 15 minutes late due to road construction.',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    priority: 'medium',
  },
  {
    id: 5,
    type: 'health',
    title: 'Air Quality Advisory',
    description: 'Air quality is moderate. Sensitive individuals should limit outdoor activities.',
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    priority: 'low',
  },
];

export default function AlertsScreen() {
  const getAlertIcon = (type) => {
    switch (type) {
      case 'emergency':
        return 'warning';
      case 'weather':
        return 'partly-sunny';
      case 'traffic':
        return 'car';
      case 'public':
        return 'bus';
      case 'health':
        return 'medical';
      default:
        return 'alert-circle';
    }
  };

  const getAlertColor = (priority) => {
    switch (priority) {
      case 'high':
        return '#ff4444';
      case 'medium':
        return '#ff8800';
      case 'low':
        return '#4CAF50';
      default:
        return '#666';
    }
  };

  const getPriorityBadge = (priority) => {
    return {
      backgroundColor: getAlertColor(priority),
      label: priority.toUpperCase(),
    };
  };

  const formatTimeAgo = (timestamp) => {
    const now = new Date();
    const alertTime = new Date(timestamp);
    const diffInMinutes = Math.floor((now - alertTime) / (1000 * 60));

    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const renderAlertItem = ({ item }) => {
    const priorityBadge = getPriorityBadge(item.priority);
    
    return (
      <TouchableOpacity style={styles.alertItem}>
        <View style={styles.alertHeader}>
          <View style={styles.alertIconContainer}>
            <Ionicons
              name={getAlertIcon(item.type)}
              size={24}
              color={getAlertColor(item.priority)}
            />
          </View>
          <View style={styles.alertInfo}>
            <Text style={styles.alertTitle}>{item.title}</Text>
            <Text style={styles.alertTime}>{formatTimeAgo(item.timestamp)}</Text>
          </View>
          <View
            style={[styles.priorityBadge, { backgroundColor: priorityBadge.backgroundColor }]}
          >
            <Text style={styles.priorityText}>{priorityBadge.label}</Text>
          </View>
        </View>
        <Text style={styles.alertDescription}>{item.description}</Text>
      </TouchableOpacity>
    );
  };

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="checkmark-circle" size={64} color="#4CAF50" />
      <Text style={styles.emptyStateTitle}>All Clear!</Text>
      <Text style={styles.emptyStateDescription}>
        No emergency alerts at this time. Check back later for updates.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Emergency Alerts</Text>
        <View style={styles.alertCounter}>
          <Text style={styles.counterText}>{emergencyAlerts.length} active</Text>
        </View>
      </View>

      <FlatList
        data={emergencyAlerts}
        renderItem={renderAlertItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.alertsList}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={renderEmptyState}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  alertCounter: {
    backgroundColor: '#ff4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  counterText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  alertsList: {
    padding: 15,
    flexGrow: 1,
  },
  alertItem: {
    backgroundColor: 'white',
    borderRadius: 12,
    marginBottom: 12,
    padding: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  alertIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  alertInfo: {
    flex: 1,
  },
  alertTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 2,
  },
  alertTime: {
    fontSize: 12,
    color: '#999',
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  alertDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateDescription: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
    lineHeight: 20,
  },
});