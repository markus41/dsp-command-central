import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { User, LogOut, Settings, Award, TrendingUp } from 'lucide-react-native';
import { useAuthStore } from '../store/authStore';

/**
 * Establish profile screen to support driver account management and performance viewing.
 * Best for: Personal stats, settings, and logout functionality.
 */
export function ProfileScreen() {
  const { user, logout } = useAuthStore();

  const handleLogout = () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Log Out', style: 'destructive', onPress: logout },
      ],
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <User size={48} color="#2563eb" />
        </View>
        <Text style={styles.name}>{user?.name || 'Driver'}</Text>
        <Text style={styles.email}>{user?.email || 'driver@example.com'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Performance Overview</Text>

        <View style={styles.statRow}>
          <Award size={20} color="#22c55e" />
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Performance Tier</Text>
            <Text style={styles.statValue}>Top Performer</Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <TrendingUp size={20} color="#2563eb" />
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Avg Stops Per Hour</Text>
            <Text style={styles.statValue}>21.3 stops/hr</Text>
          </View>
        </View>

        <View style={styles.statRow}>
          <Award size={20} color="#eab308" />
          <View style={styles.statContent}>
            <Text style={styles.statLabel}>Route Completion Rate</Text>
            <Text style={styles.statValue}>96.2%</Text>
          </View>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Actions</Text>

        <TouchableOpacity style={styles.actionButton}>
          <Settings size={20} color="#6b7280" />
          <Text style={styles.actionText}>Settings</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.actionButton, styles.logoutButton]} onPress={handleLogout}>
          <LogOut size={20} color="#ef4444" />
          <Text style={[styles.actionText, styles.logoutText]}>Log Out</Text>
        </TouchableOpacity>
      </View>

      {process.env.DEMO_MODE === 'true' && (
        <View style={styles.demoCard}>
          <Text style={styles.demoText}>🎭 Demo Mode Active</Text>
        </View>
      )}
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
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatarContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: '#dbeafe',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  email: {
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
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  statContent: {
    marginLeft: 12,
    flex: 1,
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
  },
  statValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginTop: 2,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 16,
    color: '#111827',
    marginLeft: 12,
  },
  logoutButton: {
    backgroundColor: '#fef2f2',
  },
  logoutText: {
    color: '#ef4444',
  },
  demoCard: {
    margin: 16,
    padding: 12,
    backgroundColor: '#dbeafe',
    borderRadius: 8,
    alignItems: 'center',
  },
  demoText: {
    color: '#1e40af',
    fontSize: 14,
    fontWeight: '500',
  },
});
