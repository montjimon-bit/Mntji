import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Store } from '../../shared/types';
import { auth, db } from './firebase';

// Must match firestore.rules isAdmin() and the server's ADMIN_EMAILS. Only hides UI; rules enforce.
const ADMIN_EMAILS = ['hudifamoosa2007@gmail.com'];

interface Ctx {
  user: User | null;
  store: Store | null;
  ready: boolean;
  isAdmin: boolean;
  dialogOpen: boolean;
  openAuth: () => void;
  closeAuth: () => void;
  google: () => Promise<void>;
  emailSignIn: (email: string, password: string) => Promise<void>;
  emailSignUp: (name: string, email: string, password: string) => Promise<void>;
  reset: (email: string) => Promise<void>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<Ctx>(null!);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [store, setStore] = useState<Store | null>(null);
  const [ready, setReady] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); if (!u) setReady(true); }), []);

  useEffect(() => {
    if (!user) { setStore(null); return; }
    return onSnapshot(
      doc(db, 'stores', user.uid),
      (s) => { setStore(s.exists() ? ({ ...(s.data() as Store), id: s.id }) : null); setReady(true); },
      () => { setStore(null); setReady(true); },
    );
  }, [user]);

  const done = () => setDialogOpen(false);
  const value: Ctx = {
    user,
    store,
    ready,
    isAdmin: !!user?.email && user.emailVerified && ADMIN_EMAILS.includes(user.email.toLowerCase()),
    dialogOpen,
    openAuth: () => setDialogOpen(true),
    closeAuth: done,
    google: async () => { await signInWithPopup(auth, new GoogleAuthProvider()); done(); },
    emailSignIn: async (e, p) => { await signInWithEmailAndPassword(auth, e, p); done(); },
    emailSignUp: async (n, e, p) => {
      const c = await createUserWithEmailAndPassword(auth, e, p);
      await updateProfile(c.user, { displayName: n });
      done();
    },
    reset: (e) => sendPasswordResetEmail(auth, e),
    logout: () => signOut(auth),
  };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
