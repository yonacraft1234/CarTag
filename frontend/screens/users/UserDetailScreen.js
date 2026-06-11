import React, { useState, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  FlatList,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getUserById, deleteUser, removeCarFromUser } from '../../services/users';
import { getCarById } from '../../services/cars';

export default function UserDetailScreen({ route, navigation }) {
  const { userId } = route.params;
  const [user, setUser] = useState(null);
  const [assignedCars, setAssignedCars] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const u = await getUserById(userId);
      if (!u) {
        Alert.alert('Not found', 'This user no longer exists.');
        navigation.goBack();
        return;
      }
      setUser(u);
      // Resolve car IDs in parallel
      const cars = await Promise.all(u.cars.map(id => getCarById(id)));
      setAssignedCars(cars.filter(Boolean));
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useLayoutEffect(() => {
    if (!user) return;
    navigation.setOptions({
      title: user.name,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('AddEditUser', { mode: 'edit', userId, userName: user.name })}
          style={{ marginRight: 4 }}
        >
          <Ionicons name="pencil-outline" size={22} color="#1a73e8" />
        </TouchableOpacity>
      ),
    });
  }, [user, navigation]);

  const handleDelete = () => {
    Alert.alert('Delete User', `Remove "${user.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteUser(userId);
            navigation.goBack();
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  const handleUnassignCar = (carId, carName) => {
    Alert.alert('Remove Car', `Unassign "${carName}" from ${user.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          try {
            await removeCarFromUser(userId, carId);
            await load();
          } catch (err) {
            Alert.alert('Error', err.message);
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#1a73e8" />
      </View>
    );
  }

  if (!user) return null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Avatar + name */}
      <View style={styles.profileCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user.name.charAt(0).toUpperCase()}</Text>
        </View>
        <Text style={styles.profileName}>{user.name}</Text>
      </View>

      {/* Assigned cars */}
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
              <TouchableOpacity
                style={{ flex: 1 }}
                onPress={() => navigation.navigate('Cars', { screen: 'CarDetail', params: { carId: car.id } })}
              >
                <Text style={styles.carName}>{car.name}</Text>
                {car.last_user_drove ? (
                  <Text style={styles.carMeta}>Last: {car.last_user_drove}</Text>
                ) : null}
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleUnassignCar(car.id, car.name)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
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
