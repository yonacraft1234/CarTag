import firestore, { type FirebaseFirestoreTypes } from '@react-native-firebase/firestore';
import { db } from '@/config/firebase';

export interface User {
  id: string;
  name: string;
  cars: string[];
  createdAt: Date | null;
  updatedAt: Date | null;
}

function serialize(snap: FirebaseFirestoreTypes.DocumentSnapshot): User {
  const d = snap.data()!;
  return {
    id: snap.id,
    name: d['name'] ?? '',
    cars: d['cars'] ?? [],
    createdAt: d['createdAt']?.toDate() ?? null,
    updatedAt: d['updatedAt']?.toDate() ?? null,
  };
}

export async function getAllUsers(): Promise<User[]> {
  const snap = await db.collection('users').get();
  return snap.docs.map(serialize).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getUserById(id: string): Promise<User | null> {
  const snap = await db.collection('users').doc(id).get();
  return snap.exists() ? serialize(snap) : null;
}

export async function createUser({ name }: { name: string }): Promise<User> {
  if (!name.trim()) throw new Error('User name is required');
  const now = firestore.FieldValue.serverTimestamp();
  const ref = await db.collection('users').add({
    name: name.trim(),
    name_lower: name.trim().toLowerCase(),
    cars: [],
    createdAt: now,
    updatedAt: now,
  });
  return serialize(await ref.get());
}

export async function updateUser(id: string, data: { name?: string }): Promise<User> {
  const ref = db.collection('users').doc(id);
  const patch: Record<string, unknown> = {
    updatedAt: firestore.FieldValue.serverTimestamp(),
  };
  if (data.name !== undefined) {
    patch['name'] = data.name.trim();
    patch['name_lower'] = data.name.trim().toLowerCase();
  }
  await ref.update(patch);
  return serialize(await ref.get());
}

export async function addCarToUser(userId: string, carId: string): Promise<User> {
  const ref = db.collection('users').doc(userId);
  await ref.update({
    cars: firestore.FieldValue.arrayUnion(carId),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
  return serialize(await ref.get());
}

export async function removeCarFromUser(userId: string, carId: string): Promise<User> {
  const ref = db.collection('users').doc(userId);
  await ref.update({
    cars: firestore.FieldValue.arrayRemove(carId),
    updatedAt: firestore.FieldValue.serverTimestamp(),
  });
  return serialize(await ref.get());
}

export async function deleteUser(id: string): Promise<void> {
  await db.collection('users').doc(id).delete();
}
