import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Clock, CheckCircle, XCircle } from 'lucide-react-native';

/**
 * Establish VTO offers screen to support voluntary time-off management.
 * Best for: Viewing and accepting/declining VTO opportunities.
 */
export function VTOOffersScreen() {
  // TODO: Implement VTO offer management
  // Features: Real-time offers, accept/decline actions, expiration timers

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Clock size={32} color="#2563eb" />
        <Text style={styles.title}>VTO Offers</Text>
        <Text style={styles.subtitle}>Voluntary Time Off Opportunities</Text>
      </View>

      <View style={styles.placeholderCard}>
        <Clock size={48} color="#9ca3af" />
        <Text style={styles.placeholderText}>
          VTO offer management will be implemented here{'\n\n'}
          Features:{'\n'}
          • Real-time VTO offer notifications{'\n'}
          • 24-hour expiration countdown{'\n'}
          • One-tap accept/decline actions{'\n'}
          • Automatic replacement driver assignment
        </Text>
      </View>
    </View>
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
    lineHeight: 22,
  },
});
