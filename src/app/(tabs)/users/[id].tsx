import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { deleteUser, getUserById, removeCarFromUser, type User } from '@/services/users';
import { getCarById, type Car } from '@/services/cars';

export default function UserDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [user, setUser] = useState<User | null>(null);
  const [assignedCars, setAssignedCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const u = await getUserById(id);
      if (!u) {
        Alert.alert('Not found', 'This user no longer exists.');
        router.back();
        return;
      }
      setUser(u);
      const cars = await Promise.all(u.cars.map(carId => getCarById(carId)));
      setAssignedCars(cars.filter((c): c is Car => c !== null));
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to load user');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const handleDelete = () => {
    Alert.alert('Delete User', `Remove "${user?.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteUser(id);
            router.back();
          } catch (err: unknown) {
            Alert.alert('Error', err instanceof Error ? err.message : 'Failed to delete user');
          }
        },
      },
    ]);
  };

  const handleUnassignCar = (carId: string, carName: string) => {
    Alert.alert('Remove Car', `Unassign "${carName}" from ${user?.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeCarFromUser(id, carId);
            await load();
          } catch (err: unknown) {
            Alert.alert('Error', err instanceof Error ? err.message : 'Failed to unassign car');
          }
        },
      },
    ]);
  };

  if (loading || !user) {
    return (
      <View style={styles.center}>
        <Stack.Screen options={{ title: '' }} />
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen
        options={{
          title: user.name,
          headerRight: () => (
            <TouchableOpacity
              onPress={() => router.push({ pathname: '/users/form', params: { id, name: user.name } } as never)}
            >
              <Ionicons name="pencil-outline" size={22} color="#1a73e8" />
            </TouchableOpacity>
          ),
        }}
      />

      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.profileName}>{user.name}</Text>
      </View>

      <Text style={styles.sectionTitle}>Assigned Cars</Text>
      <View style={styles.carsCard}>
        {assignedCars.length === 0 ? (
          <Text style={styles.emptyNote}>No cars assigned to this user.</Text>
        ) : (
          assignedCars.map(car => (
            <View key={car.id} style={styles.carRow}>
              <View style={styles.carIcon}>
                <Ionicons name="car" size={18} color="#1a73e8" />
              </View>
              <TouchableOpacity style={{ flex: 1 }} onPress={() => router.push(`/cars/${car.id}` as never)}>
                <Text style={styles.carName}>{car.name}</Text>
                {car.last_user_drove ? (
                  <Text style={styles.carMeta}>Last: {car.last_user_drove}</Text>
                ) : null}
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleUnassignCar(car.id, car.name)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Ionicons name="close-circle-outline" size={22} color="#80868b" />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>

      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.8}>
        <Ionicons name="trash-outline" size={18} color="#d93025" />
        <Text style={styles.deleteBtnText}>Delete User</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  profileCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#1a73e8',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 30, fontWeight: '700' },
  profileName: { fontSize: 22, fontWeight: '700', color: '#202124' },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#80868b',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  carsCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  carRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  carIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  carName: { fontSize: 15, fontWeight: '600', color: '#202124' },
  carMeta: { fontSize: 12, color: '#5f6368', marginTop: 1 },
  emptyNote: { padding: 16, color: '#80868b', textAlign: 'center', fontStyle: 'italic' },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#d93025',
    borderRadius: 12,
    paddingVertical: 14,
    gap: 8,
  },
  deleteBtnText: { color: '#d93025', fontSize: 15, fontWeight: '600' },
});
