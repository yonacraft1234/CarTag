import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { db } from '../config/firebase';

const col = collection(db, 'cars');

/** @param {import('firebase/firestore').QueryDocumentSnapshot} snap */
function serialize(snap) {
  const d = snap.data();
  return {
    id: snap.id,
    name: d.name ?? '',
    last_location: d.last_location ?? ['', ''],
    last_user_drove: d.last_user_drove ?? '',
    last_drive_timestamp: d.last_drive_timestamp instanceof Timestamp
      ? d.last_drive_timestamp.toDate()
      : null,
    createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate() : null,
    updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toDate() : null,
  };
}

export async function getAllCars() {
  const snap = await getDocs(col);
  return snap.docs.map(serialize);
}

export async function getCarById(id) {
  const snap = await getDoc(doc(db, 'cars', id));
  return snap.exists() ? serialize(snap) : null;
}

export async function createCar({ name, last_location = ['', ''], last_user_drove = '' }) {
  if (!name?.trim()) throw new Error('Car name is required');
  const now = serverTimestamp();
  const ref = await addDoc(col, {
    name: name.trim(),
    name_lower: name.trim().toLowerCase(),
    last_location,
    last_user_drove: last_user_drove.trim(),
    last_user_drove_lower: last_user_drove.trim().toLowerCase(),
    last_drive_timestamp: now,
    createdAt: now,
    updatedAt: now,
  });
  return serialize(await getDoc(ref));
}

export async function updateCar(id, data) {
  const ref = doc(db, 'cars', id);
  const patch = { updatedAt: serverTimestamp() };
  if (data.name !== undefined) {
    patch.name = data.name.trim();
    patch.name_lower = data.name.trim().toLowerCase();
  }
  if (data.last_location !== undefined) patch.last_location = data.last_location;
  if (data.last_user_drove !== undefined) {
    patch.last_user_drove = data.last_user_drove.trim();
    patch.last_user_drove_lower = data.last_user_drove.trim().toLowerCase();
  }
  await updateDoc(ref, patch);
  return serialize(await getDoc(ref));
}

export async function logDrive(id, { last_location, last_user_drove }) {
  const ref = doc(db, 'cars', id);
  const now = serverTimestamp();
  await updateDoc(ref, {
    last_location,
    last_user_drove: last_user_drove.trim(),
    last_user_drove_lower: last_user_drove.trim().toLowerCase(),
    last_drive_timestamp: now,
    updatedAt: now,
  });
  return serialize(await getDoc(ref));
}

export async function deleteCar(id) {
  await deleteDoc(doc(db, 'cars', id));
}

export async function getCarsByUser(username) {
  const q = query(col, where('last_user_drove_lower', '==', username.toLowerCase()));
  const snap = await getDocs(q);
  return snap.docs
    .map(serialize)
    .sort((a, b) => {
      if (!a.last_drive_timestamp) return 1;
      if (!b.last_drive_timestamp) return -1;
      return b.last_drive_timestamp - a.last_drive_timestamp;
    });
}
