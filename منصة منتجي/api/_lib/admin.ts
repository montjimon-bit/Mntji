import { cert, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import { FIREBASE_CONFIG, FIRESTORE_DB_ID } from '../../shared/firebase-config.js';

function app(): App {
  if (getApps().length) return getApps()[0];
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (process.env.FIRESTORE_EMULATOR_HOST) {
    // Emulator / local tests: no credentials needed.
    return initializeApp({ projectId: process.env.GCLOUD_PROJECT || FIREBASE_CONFIG.projectId });
  }
  if (!raw) throw new Error('FIREBASE_SERVICE_ACCOUNT is not set');
  const json = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
  return initializeApp({ credential: cert(JSON.parse(json)) });
}

export const db = () =>
  getFirestore(app(), process.env.FIRESTORE_DATABASE_ID || FIRESTORE_DB_ID);
export const auth = () => getAuth(app());

export const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'hudifamoosa2007@gmail.com')
  .split(',')
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
