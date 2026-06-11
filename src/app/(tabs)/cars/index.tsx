import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Stack, router, useFocusEffect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { getAllCars, type Car } from '@/services/cars';

function timeAgo(date: Date | null): string {
  if (!date) return 'Never';
  const sec = Math.floor((Date.now() - date.getTime()) / 1000);
  if (sec < 60) return 'Just now';
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  return `${Math.floor(hr / 24)}d ago`;
}

function CarCard({ car }: { car: Car }) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/cars/${car.id}` as never)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <View style={styles.carIconWrap}>
          <Ionicons name="car" size={20} color="#1a73e8" />
        </View>
        <Text style={styles.cardName}>{car.name}</Text>
        <Ionicons name="chevron-forward" size={18} color="#dadce0" />
      </View>
      <View style={styles.cardRow}>
        <Ionicons name="person-outline" size={13} color="#80868b" />
        <Text style={styles.cardMeta}>{car.last_user_drove || 'No driver logged'}</Text>
        <Text style={styles.cardTime}>{timeAgo(car.last_drive_timestamp)}</Text>
      </View>
      {car.last_location[0] ? (
        <View style={styles.cardRow}>
          <Ionicons name="location-outline" size={13} color="#80868b" />
          <Text style={styles.cardMeta} numberOfLines={1}>
            {parseFloat(car.last_location[0]).toFixed(4)},{' '}
            {parseFloat(car.last_location[1]).toFixed(4)}
          </Text>
        </View>
      ) : null}
    </TouchableOpacity>
  );
}

export default function CarsScreen() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (isRefresh = false) => {
    if (!isRefresh) setLoading(true);
    try {
      setCars(await getAllCars());
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to load cars');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  if (loading) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: 'Cars' }} />
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: 'Cars' }} />
      <FlatList
        data={cars}
        keyExtractor={item => item.id}
        renderItem={({ item }) => <CarCard car={item} />}
        contentContainerStyle={cars.length === 0 ? styles.emptyContainer : styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); void load(true); }}
            tintColor="#1a73e8"
          />
        }
        ListEmptyComponent={
          <View style={styles.center}>
            <Ionicons name="car-outline" size={72} color="#dadce0" />
            <Text style={styles.emptyText}>No cars yet</Text>
            <Text style={styles.emptySubText}>Tap + to add your first car</Text>
          </View>
        }
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/cars/form' as never)}
        activeOpacity={0.85}
      >
        <Ionicons name="add" size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 12, paddingBottom: 88 },
  emptyContainer: { flexGrow: 1 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  carIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  cardName: { flex: 1, fontSize: 16, fontWeight: '600', color: '#202124' },
  cardRow: { flexDirection: 'row', alignItems: 'center', marginTop: 4, marginLeft: 44 },
  cardMeta: { fontSize: 13, color: '#5f6368', marginLeft: 5, flex: 1 },
  cardTime: { fontSize: 12, color: '#80868b' },
  fab: {
    position: 'absolute',
    bottom: 28,
    right: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: '#1a73e8',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
  },
  emptyText: { fontSize: 18, fontWeight: '600', color: '#5f6368', marginTop: 16 },
  emptySubText: { fontSize: 14, color: '#80868b', marginTop: 4 },
});
