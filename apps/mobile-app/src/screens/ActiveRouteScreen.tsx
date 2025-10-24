import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { MapPin, Package, Navigation, CheckCircle } from 'lucide-react-native';

/**
 * Establish active route screen to support stop-by-stop execution with GPS tracking.
 * Best for: Real-time stop completion, photo proof, and progress monitoring.
 */
export function ActiveRouteScreen() {
  // TODO: Implement active route management with GPS tracking
  // Features: Stop list, map view, photo capture, progress updates

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Navigation size={32} color="#2563eb" />
        <Text style={styles.title}>Active Route</Text>
        <Text style={styles.subtitle}>DSC5-CX-1 - Elk Grove</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Route Progress</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: '62%' }]} />
        </View>
        <Text style={styles.progressText}>89 / 143 stops completed (62%)</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Next Stops</Text>
        {[1, 2, 3, 4, 5].map((i) => (
          <TouchableOpacity key={i} style={styles.stopCard}>
            <View style={styles.stopNumber}>
              <Text style={styles.stopNumberText}>{89 + i}</Text>
            </View>
            <View style={styles.stopDetails}>
              <Text style={styles.stopAddress}>1234 Example St</Text>
              <Text style={styles.stopPackages}>3 packages</Text>
            </View>
            <CheckCircle size={24} color="#22c55e" />
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.placeholderCard}>
        <MapPin size={48} color="#9ca3af" />
        <Text style={styles.placeholderText}>
          Active route execution with GPS tracking and photo capture will be implemented here
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 24,
    paddingTop: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  progressBar: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: '#22c55e',
  },
  progressText: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 8,
  },
  stopCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 8,
  },
  stopNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  stopNumberText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  stopDetails: {
    flex: 1,
  },
  stopAddress: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  stopPackages: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  placeholderCard: {
    margin: 16,
    padding: 48,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#e5e7eb',
  },
  placeholderText: {
    fontSize: 14,
    color: '#9ca3af',
    textAlign: 'center',
    marginTop: 16,
  },
});
