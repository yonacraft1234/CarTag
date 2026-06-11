import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const col = collection(db, 'users');

/** @param {import('firebase/firestore').QueryDocumentSnapshot} snap */
function serialize(snap) {
  const d = snap.data();
  return {
    id: snap.id,
    name: d.name ?? '',
    cars: d.cars ?? [],
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null,
    updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
  };
}

export async function getAllUsers() {
  const snap = await getDocs(col);
  return snap.docs.map(serialize).sort((a, b) => a.name.localeCompare(b.name));
}

export async function getUserById(id) {
  const snap = await getDoc(doc(db, 'users', id));
  return snap.exists() ? serialize(snap) : null;
}

export async function createUser({ name }) {
  if (!name?.trim()) throw new Error('User name is required');
  const now = serverTimestamp();
  const ref = await addDoc(col, {
    name: name.trim(),
    name_lower: name.trim().toLowerCase(),
    cars: [],
    createdAt: now,
    updatedAt: now,
  });
  return serialize(await getDoc(ref));
}

export async function updateUser(id, data) {
  const ref = doc(db, 'users', id);
  const patch = { updatedAt: serverTimestamp() };
  if (data.name !== undefined) {
    patch.name = data.name.trim();
    patch.name_lower = data.name.trim().toLowerCase();
  }
  await updateDoc(ref, patch);
  return serialize(await getDoc(ref));
}

export async function addCarToUser(userId, carId) {
  const ref = doc(db, 'users', userId);
  await updateDoc(ref, {
    cars: arrayUnion(carId),
    updatedAt: serverTimestamp(),
  });
  return serialize(await getDoc(ref));
}

export async function removeCarFromUser(userId, carId) {
  const ref = doc(db, 'users', userId);
  await updateDoc(ref, {
    cars: arrayRemove(carId),
    updatedAt: serverTimestamp(),
  });
  return serialize(await getDoc(ref));
}

export async function deleteUser(id) {
  await deleteDoc(doc(db, 'users', id));
}
