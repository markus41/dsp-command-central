import { View, Text, FlatList, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { routesApi } from '../services/api';
import { Truck, MapPin, Package } from 'lucide-react-native';

/**
 * Establish route list screen to support driver route selection.
 * Best for: Displaying today's assigned routes with status and progress.
 */
export function RouteListScreen() {
  const today = new Date().toISOString().split('T')[0];

  const { data: routes, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['my-routes', today],
    queryFn: () => routesApi.getMyRoutes(today).then((res) => res.data),
    refetchInterval: 30000,
  });

  const getStatusColor = (statusColor: string) => {
    switch (statusColor) {
      case 'GREEN':
        return '#22c55e';
      case 'YELLOW':
        return '#eab308';
      case 'RED':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const renderRouteCard = ({ item }: any) => (
    <TouchableOpacity style={styles.card}>
      <View style={styles.cardHeader}>
        <View>
          <Text style={styles.routeCode}>{item.routeCode}</Text>
          <Text style={styles.area}>{item.area}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.statusColor) }]}>
          <Text style={styles.statusText}>{item.status}</Text>
        </View>
      </View>

      <View style={styles.cardContent}>
        <View style={styles.stat}>
          <MapPin size={16} color="#6b7280" />
          <Text style={styles.statText}>
            {item.completedStops} / {item.totalStops} stops
          </Text>
        </View>

        <View style={styles.stat}>
          <Package size={16} color="#6b7280" />
          <Text style={styles.statText}>
            {item.completedPackages} / {item.totalPackages} packages
          </Text>
        </View>
      </View>

      {item.behindSchedule > 0 && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>
            ⚠️ {item.behindSchedule} stops behind schedule
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  if (isLoading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Loading routes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Truck size={32} color="#2563eb" />
        <Text style={styles.title}>My Routes</Text>
        <Text style={styles.date}>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</Text>
      </View>

      <FlatList
        data={routes || []}
        renderItem={renderRouteCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={isRefetching} onRefresh={refetch} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No routes assigned for today</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  date: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  list: {
    padding: 16,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  routeCode: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  area: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardContent: {
    gap: 8,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statText: {
    fontSize: 14,
    color: '#4b5563',
  },
  warningBanner: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#fef3c7',
    borderRadius: 8,
  },
  warningText: {
    color: '#92400e',
    fontSize: 13,
    fontWeight: '500',
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
  },
  emptyContainer: {
    padding: 48,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#9ca3af',
  },
});
