import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { deleteDoc, doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { ADMIN_EMAIL, auth, db, googleProvider } from '../services/firebase';

export type AccountRole = 'customer' | 'seller' | 'driver';

export interface UserProfile {
  userId: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: AccountRole;
  storeName?: string;
  phone?: string;
  hasRiyadaCard?: boolean;
  commercialRegNumber?: string;
  governorate?: string;
  wilayat?: string;
  pickupAddress?: string; // مكان استلام المندوب من البائع
  driverApproved?: boolean; // الإدارة فقط تغيّرها (firestore.rules)
  createdAt?: string;
}

interface AuthContextType {
  user: { uid: string; email: string; displayName: string; photoURL?: string } | null;
  userProfile: UserProfile | null;
  isAdmin: boolean;
  isSeller: boolean;
  isDriver: boolean;
  isCustomer: boolean;
  hasStore: boolean;
  loading: boolean;
  /** الدور الفعلي للحساب، لأن الحساب القديم يحتفظ بدوره مهما اختار في الشاشة */
  signInWithGoogle: (role?: AccountRole, details?: Partial<UserProfile>) => Promise<AccountRole>;
  signInWithEmail: (email: string, pass: string) => Promise<AccountRole>;
  registerWithEmail: (
    email: string,
    pass: string,
    displayName: string,
    role: AccountRole,
    details?: Partial<UserProfile>
  ) => Promise<AccountRole>;
  resetPassword: (email: string) => Promise<void>;
  deleteAccount: () => Promise<void>;
  logout: () => Promise<void>;
  saveUserProfileDetails: (details: Partial<UserProfile>) => Promise<void>;
  switchUserRole: (newRole: 'seller' | 'customer') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const homeForRole = (role: AccountRole) =>
  role === 'seller' ? 'dashboard.html' : role === 'driver' ? 'driver.html' : 'marketplace.html';

export const authErrorMessage = (err: any): string => {
  switch (err?.code) {
    case 'auth/popup-closed-by-user':
    case 'auth/cancelled-popup-request':
      return 'أُغلقت نافذة Google قبل إكمال الدخول.';
    case 'auth/popup-blocked':
      return 'المتصفح منع نافذة Google. اسمح بالنوافذ المنبثقة وحاول مرة ثانية.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'البريد الإلكتروني أو كلمة المرور غير صحيحة.';
    case 'auth/email-already-in-use':
      return 'هذا البريد مسجل من قبل. اختر "تسجيل الدخول".';
    case 'auth/invalid-email':
      return 'صيغة البريد الإلكتروني غير صحيحة.';
    case 'auth/weak-password':
      return 'كلمة المرور ضعيفة. اختر 6 أحرف أو أكثر.';
    case 'auth/too-many-requests':
      return 'محاولات كثيرة. انتظر قليلاً ثم حاول.';
    case 'auth/requires-recent-login':
      return 'سجّل خروجك وادخل مرة ثانية، ثم احذف الحساب.';
    case 'auth/operation-not-allowed':
    case 'auth/configuration-not-found':
    case 'auth/unauthorized-domain':
    case 'permission-denied':
      return 'الدخول غير مفعّل على هذا الموقع بعد. تواصل مع إدارة منتجي.';
    case 'auth/network-request-failed':
    case 'unavailable':
      return 'تعذر الاتصال. تأكد من الإنترنت وحاول مرة ثانية.';
    default:
      return 'صار خطأ أثناء الدخول. حاول مرة ثانية.';
  }
};

const createProfile = async (u: User, role: AccountRole, details: Partial<UserProfile> = {}) => {
  const displayName = details.displayName || u.displayName || (u.email || '').split('@')[0];
  const profile: UserProfile = {
    userId: u.uid,
    displayName,
    email: u.email || '',
    photoURL: u.photoURL || '',
    role,
    storeName: details.storeName || (role === 'seller' ? `متجر ${displayName}` : ''),
    phone: details.phone || '',
    commercialRegNumber: details.commercialRegNumber || '',
    governorate: details.governorate || '',
    wilayat: details.wilayat || '',
    driverApproved: false,
    createdAt: new Date().toISOString(),
  };
  await setDoc(doc(db, 'users', u.uid), profile);
  return role;
};

const existingRoleOr = async (u: User, role: AccountRole, details?: Partial<UserProfile>) => {
  const snap = await getDoc(doc(db, 'users', u.uid));
  return snap.exists() ? (snap.data() as UserProfile).role : createProfile(u, role, details);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // الحسابات التجريبية القديمة كانت تحفظ كلمات المرور كنص في المتصفح
    localStorage.removeItem('montaji_local_users_v1');
    localStorage.removeItem('montaji_current_session_v1');
    return onAuthStateChanged(auth, (u) => {
      setAuthUser(u);
      setUserProfile(null);
      setLoading(Boolean(u));
    });
  }, []);

  useEffect(() => {
    if (!authUser) return;
    return onSnapshot(
      doc(db, 'users', authUser.uid),
      (snap) => {
        setUserProfile(snap.exists() ? (snap.data() as UserProfile) : null);
        setLoading(false);
      },
      () => setLoading(false)
    );
  }, [authUser]);

  const user = useMemo(
    () =>
      authUser && {
        uid: authUser.uid,
        email: authUser.email || '',
        displayName: userProfile?.displayName || authUser.displayName || '',
        photoURL: authUser.photoURL || '',
      },
    [authUser, userProfile?.displayName]
  );

  // الواجهة فقط؛ الحماية الفعلية في firestore.rules
  const isAdmin = Boolean(authUser?.emailVerified && authUser.email?.toLowerCase() === ADMIN_EMAIL);
  const isSeller = isAdmin || userProfile?.role === 'seller';
  const isDriver = !isAdmin && userProfile?.role === 'driver';
  const isCustomer = Boolean(user) && !isSeller && !isDriver;

  const saveUserProfileDetails = async (details: Partial<UserProfile>) => {
    if (!authUser) return;
    await updateDoc(doc(db, 'users', authUser.uid), { ...details });
  };

  const value: AuthContextType = {
    user,
    userProfile,
    isAdmin,
    isSeller,
    isDriver,
    isCustomer,
    hasStore: isSeller,
    loading,
    signInWithGoogle: async (role = 'customer', details) => {
      const { user: u } = await signInWithPopup(auth, googleProvider);
      return existingRoleOr(u, role, details);
    },
    signInWithEmail: async (email, pass) => {
      const { user: u } = await signInWithEmailAndPassword(auth, email.trim(), pass);
      return existingRoleOr(u, 'customer');
    },
    registerWithEmail: async (email, pass, displayName, role, details) => {
      const { user: u } = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const name = displayName.trim();
      if (name) await updateProfile(u, { displayName: name });
      return createProfile(u, role, { ...details, displayName: name });
    },
    resetPassword: (email) => sendPasswordResetEmail(auth, email.trim()),
    deleteAccount: async () => {
      if (!authUser) return;
      // Firebase يرفض الحذف بعد 5 دقائق من الدخول، فنتأكد قبل حذف الملف
      const signedInAt = Date.parse(authUser.metadata.lastSignInTime || '');
      if (!(Date.now() - signedInAt < 4 * 60_000)) throw { code: 'auth/requires-recent-login' };
      await deleteDoc(doc(db, 'users', authUser.uid));
      await deleteUser(authUser);
    },
    logout: () => signOut(auth),
    saveUserProfileDetails,
    switchUserRole: (role) =>
      saveUserProfileDetails({
        role,
        storeName: userProfile?.storeName || (role === 'seller' ? `متجر ${user?.displayName || ''}`.trim() : ''),
      }),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
