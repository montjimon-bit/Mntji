import { initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import { connectFirestoreEmulator, initializeFirestore } from 'firebase/firestore';
import { FIREBASE_CONFIG, FIRESTORE_DB_ID } from '../../shared/firebase-config';

const app = initializeApp(FIREBASE_CONFIG);
export const auth = getAuth(app);
// Local only: `VITE_EMULATOR=1 npm run dev` talks to the Firestore emulator (default database).
const emulator = import.meta.env.DEV && import.meta.env.VITE_EMULATOR === '1';
export const db = initializeFirestore(app, { ignoreUndefinedProperties: true }, emulator ? '(default)' : FIRESTORE_DB_ID);
if (emulator) {
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
}
