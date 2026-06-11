import { initializeApp, getApps } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

// Analytics is not supported in React Native — omitted intentionally
const firebaseConfig = {
  apiKey: 'AIzaSyDaIkIFv2NDg--UBZzVA7fyuOFuqL3_Km8',
  authDomain: 'cartag-a5118.firebaseapp.com',
  projectId: 'cartag-a5118',
  storageBucket: 'cartag-a5118.firebasestorage.app',
  messagingSenderId: '935489261246',
  appId: '1:935489261246:web:6584225522cfcd2c6c98ef',
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const db = getFirestore(app);
export default app;
