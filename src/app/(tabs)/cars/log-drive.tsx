import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { logDrive } from '@/services/cars';
import { getAllUsers, type User } from '@/services/users';

export default function LogDriveScreen() {
  const { id, carName = '' } = useLocalSearchParams<{ id: string; carName: string }>();

  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [location, setLocation] = useState<[string, string] | null>(null);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loadingUsers, setLoadingUsers] = useState(true);

  useEffect(() => {
    getAllUsers()
      .then(setUsers)
      .catch(err => Alert.alert('Error', err instanceof Error ? err.message : 'Failed to load users'))
      .finally(() => setLoadingUsers(false));
  }, []);

  const getLocation = useCallback(async () => {
    setGettingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission denied', 'Location permission is required to record where you parked.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
      setLocation([String(pos.coords.latitude), String(pos.coords.longitude)]);
    } catch (err: unknown) {
      Alert.alert('Location error', err instanceof Error ? err.message : 'Failed to get location');
    } finally {
      setGettingLocation(false);
    }
  }, []);

  const handleSave = async () => {
    if (!selectedUser) {
      Alert.alert('Select a driver', 'Please choose who drove the car.');
      return;
    }
    setSaving(true);
    try {
      await logDrive(id, {
        last_location: location ?? ['', ''],
        last_user_drove: selectedUser.name,
      });
      router.back();
    } catch (err: unknown) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to save drive');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Stack.Screen options={{ title: 'Log Drive' }} />

      <Text style={styles.heading}>Logging drive for</Text>
      <Text style={styles.carName}>{carName}</Text>

      <Text style={styles.sectionLabel}>Who drove?</Text>
      {loadingUsers ? (
        <ActivityIndicator color="#1a73e8" style={{ marginVertical: 16 }} />
      ) : users.length === 0 ? (
        <Text style={styles.emptyNote}>No users found. Add users first.</Text>
      ) : (
        <View style={styles.userList}>
          {users.map(user => {
            const selected = selectedUser?.id === user.id;
            return (
              <TouchableOpacity
                key={user.id}
                style={[styles.userRow, selected && styles.userRowSelected]}
                onPress={() => setSelectedUser(user)}
                activeOpacity={0.7}
              >
                <View style={[styles.userAvatar, selected && styles.userAvatarSelected]}>
                  <Ionicons name="person" size={18} color={selected ? '#fff' : '#5f6368'} />
                </View>
                <Text style={[styles.userName, selected && styles.userNameSelected]}>{user.name}</Text>
                {selected && <Ionicons name="checkmark-circle" size={22} color="#1a73e8" />}
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <Text style={styles.sectionLabel}>Parking location</Text>
      <TouchableOpacity
        style={styles.locationBtn}
        onPress={() => void getLocation()}
        disabled={gettingLocation}
        activeOpacity={0.8}
      >
        {gettingLocation ? (
          <ActivityIndicator color="#1a73e8" size="small" />
        ) : (
          <Ionicons name="locate" size={20} color="#1a73e8" />
        )}
        <Text style={styles.locationBtnText}>
          {gettingLocation ? 'Getting location…' : 'Use Current Location'}
        </Text>
      </TouchableOpacity>

      {location ? (
        <View style={styles.locationResult}>
          <Ionicons name="location" size={16} color="#34a853" />
          <Text style={styles.locationText}>
            {parseFloat(location[0]).toFixed(5)}, {parseFloat(location[1]).toFixed(5)}
          </Text>
        </View>
      ) : (
        <Text style={styles.locationNote}>
          Location is optional — tap above to record where you parked.
        </Text>
      )}

      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={() => void handleSave()}
        disabled={saving}
        activeOpacity={0.85}
      >
        {saving ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <>
            <Ionicons name="checkmark" size={20} color="#fff" />
            <Text style={styles.saveBtnText}>Confirm Drive</Text>
          </>
        )}
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8f9fa' },
  content: { padding: 20, paddingBottom: 40 },
  heading: {
    fontSize: 14,
    color: '#5f6368',
    fontWeight: '500',
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  carName: { fontSize: 24, fontWeight: '700', color: '#202124', marginTop: 4, marginBottom: 28 },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#80868b',
    textTransform: 'uppercase',
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  userList: {
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f0f0f0',
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  userRowSelected: { backgroundColor: '#f0f7ff' },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f1f3f4',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  userAvatarSelected: { backgroundColor: '#1a73e8' },
  userName: { flex: 1, fontSize: 15, color: '#202124' },
  userNameSelected: { fontWeight: '600', color: '#1a73e8' },
  emptyNote: { color: '#80868b', fontStyle: 'italic', marginBottom: 24, textAlign: 'center' },
  locationBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e8f0fe',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 8,
  },
  locationBtnText: { fontSize: 15, color: '#1a73e8', fontWeight: '600' },
  locationResult: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
    paddingHorizontal: 4,
  },
  locationText: { fontSize: 13, color: '#34a853', fontWeight: '500' },
  locationNote: { fontSize: 13, color: '#80868b', marginBottom: 28, paddingHorizontal: 4 },
  saveBtn: {
    backgroundColor: '#1a73e8',
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 20,
    elevation: 4,
    shadowColor: '#1a73e8',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 17, fontWeight: '700' },
});
