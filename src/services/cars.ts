import firestore, {
  type FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { db } from '@/config/firebase';

type DocumentSnapshot = FirebaseFirestoreTypes.DocumentSnapshot;

export interface Car {
  id: string;
  name: string;
  last_location: [string, string];
  last_user_drove: string;
  last_drive_timestamp: Date | null;
  createdAt: Date | null;
  updatedAt: Date | null;
}

function serialize(snap: DocumentSnapshot): Car {
  const d = snap.data()!;
  return {
    id: snap.id,
    name: d['name'] ?? '',
    last_location: d['last_location'] ?? ['', ''],
    last_user_drove: d['last_user_drove'] ?? '',
    last_drive_timestamp: d['last_drive_timestamp']?.toDate() ?? null,
    createdAt: d['createdAt']?.toDate() ?? null,
    updatedAt: d['updatedAt']?.toDate() ?? null,
  };
}

export async function getAllCars(): Promise<Car[]> {
  const snap = await db.collection('cars').get();
  return snap.docs.map(serialize);
}

export async function getCarById(id: string): Promise<Car | null> {
  const snap = await db.collection('cars').doc(id).get();
  return snap.exists() ? serialize(snap) : null;
}

export async function createCar({
  name,
  last_location = ['', ''] as [string, string],
  last_user_drove = '',
}: {
  name: string;
  last_location?: [string, string];
  last_user_drove?: string;
}): Promise<Car> {
  if (!name.trim()) throw new Error('Car name is required');
  const now = firestore.FieldValue.serverTimestamp();
  const ref = await db.collection('cars').add({
    name: name.trim(),
    name_lower: name.trim().toLowerCase(),
    last_location,
    last_user_drove: last_user_drove.trim(),
    last_user_drove_lower: last_user_drove.trim().toLowerCase(),
    last_drive_timestamp: now,
    createdAt: now,
    updatedAt: now,
  });
  return serialize(await ref.get());
}

export async function updateCar(
  id: string,
  data: Partial<Pick<Car, 'name' | 'last_location' | 'last_user_drove'>>,
): Promise<Car> {
  const ref = db.collection('cars').doc(id);
  const patch: Record<string, unknown> = {
    updatedAt: firestore.FieldValue.serverTimestamp(),
  };
  if (data.name !== undefined) {
    patch['name'] = data.name.trim();
    patch['name_lower'] = data.name.trim().toLowerCase();
  }
  if (data.last_location !== undefined) patch['last_location'] = data.last_location;
  if (data.last_user_drove !== undefined) {
    patch['last_user_drove'] = data.last_user_drove.trim();
    patch['last_user_drove_lower'] = data.last_user_drove.trim().toLowerCase();
  }
  await ref.update(patch);
  return serialize(await ref.get());
}

export async function logDrive(
  id: string,
  { last_location, last_user_drove }: { last_location: [string, string]; last_user_drove: string },
): Promise<Car> {
  const ref = db.collection('cars').doc(id);
  const now = firestore.FieldValue.serverTimestamp();
  await ref.update({
    last_location,
    last_user_drove: last_user_drove.trim(),
    last_user_drove_lower: last_user_drove.trim().toLowerCase(),
    last_drive_timestamp: now,
    updatedAt: now,
  });
  return serialize(await ref.get());
}

export async function deleteCar(id: string): Promise<void> {
  await db.collection('cars').doc(id).delete();
}

export async function getCarsByUser(username: string): Promise<Car[]> {
  const snap = await db
    .collection('cars')
    .where('last_user_drove_lower', '==', username.toLowerCase())
    .get();
  return snap.docs
    .map(serialize)
    .sort((a, b) => {
      if (!a.last_drive_timestamp) return 1;
      if (!b.last_drive_timestamp) return -1;
      return b.last_drive_timestamp.getTime() - a.last_drive_timestamp.getTime();
    });
}
