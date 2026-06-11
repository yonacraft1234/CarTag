import React, { useState, useCallback, useLayoutEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { getCarById, deleteCar } from '../../services/cars';

function formatDate(date) {
  if (!date) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color="#1a73e8" />
      </View>
      <View style={styles.infoText}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || '—'}</Text>
      </View>
    </View>
  );
}

export default function CarDetailScreen({ route, navigation }) {
  const { carId } = route.params;
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getCarById(carId);
      if (!data) {
        Alert.alert('Not found', 'This car no longer exists.');
        navigation.goBack();
        return;
      }
      setCar(data);
    } catch (err) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  }, [carId]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  useLayoutEffect(() => {
    if (!car) return;
    navigation.setOptions({
      title: car.name,
      headerRight: () => (
        <TouchableOpacity
          onPress={() => navigation.navigate('AddEditCar', { mode: 'edit', carId, carName: car.name })}
          style={{ marginRight: 4 }}
        >
          <Ionicons name="pencil-outline" size={22} color="#1a73e8" />
        </TouchableOpacity>
      ),
    });
  }, [car, navigation]);

  const handleDelete = () => {
    Alert.alert('Delete Car', `Remove "${car.name}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteCar(carId);
            navigation.goBack();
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

  if (!car) return null;

  const hasLocation = Boolean(car.last_location[0]);
  const locationText = hasLocation
    ? `${parseFloat(car.last_location[0]).toFixed(6)}, ${parseFloat(car.last_location[1]).toFixed(6)}`
    : 'Not recorded';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Log Drive CTA */}
      <TouchableOpacity
        style={styles.logBtn}
        onPress={() => navigation.navigate('LogDrive', { carId, carName: car.name })}
        activeOpacity={0.85}
      >
        <Ionicons name="navigate" size={22} color="#fff" />
        <Text style={styles.logBtnText}>I Just Drove This</Text>
      </TouchableOpacity>

      {/* Details card */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Last Drive</Text>
        <InfoRow icon="person" label="Driver" value={car.last_user_drove} />
        <InfoRow icon="time-outline" label="When" value={formatDate(car.last_drive_timestamp)} />
        <InfoRow icon="location" label="Parked at" value={locationText} />
      </View>

      {/* Delete */}
      <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.8}>
        <Ionicons name="trash-outline" size={18} color="#d93025" />
        <Text style={styles.deleteBtnText}>Delete Car</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { padding: 16, paddingBottom: 40 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logBtn: {
    backgroundColor: '#1a73e8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 16,
    marginBottom: 16,
    gap: 10,
    elevation: 4,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  logBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: '#80868b',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 14 },
  infoIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#e8f0fe',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  infoText: { flex: 1 },
  infoLabel: { fontSize: 11, color: '#80868b', fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.4 },
  infoValue: { fontSize: 15, color: '#202124', marginTop: 2 },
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
