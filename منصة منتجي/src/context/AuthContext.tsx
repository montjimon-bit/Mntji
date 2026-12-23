import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { change, find, listen } from '../services/demo-store';

export type AccountRole = 'customer' | 'seller' | 'driver';

export interface StudentCompany {
  college: string;
  about: string;
  seeksInvestor: boolean;
  status: 'pending' | 'approved' | 'rejected'; // الموافقة من الإدارة فقط
}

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
  driverApproved?: boolean; // الإدارة فقط تغيّرها
  studentCompany?: StudentCompany;
  isAdmin?: boolean;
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
    case 'not-found':
      return 'ما لقينا حساب بهذا البريد. اختر "حساب جديد".';
    case 'email-in-use':
      return 'هذا البريد مسجل من قبل. اختر "تسجيل الدخول".';
    case 'demo-no-reset':
      return 'النسخة التجريبية ما ترسل روابط. ادخل ببريدك وأي كلمة مرور.';
    default:
      return 'صار خطأ أثناء الدخول. حاول مرة ثانية.';
  }
};

// لكل تبويب حسابه، حتى تجرّب العميل والبائع والمندوب جنب بعض
const SESSION_KEY = 'montaji_demo_session_v1';

const idFor = (email: string) => `user-${email.trim().toLowerCase()}`;

const createProfile = async (email: string, role: AccountRole, details: Partial<UserProfile> = {}) => {
  const displayName = details.displayName || email.split('@')[0];
  const profile: UserProfile = {
    userId: idFor(email),
    displayName,
    email: email.trim().toLowerCase(),
    role,
    storeName: details.storeName || (role === 'seller' ? `متجر ${displayName}` : ''),
    phone: details.phone || '',
    commercialRegNumber: details.commercialRegNumber || '',
    governorate: details.governorate || '',
    wilayat: details.wilayat || '',
    driverApproved: false,
    createdAt: new Date().toISOString(),
  };
  await change((db) => (db.users[profile.userId] = { ...profile, id: profile.userId }));
  return profile;
};

const findByEmail = (email: string) => {
  const clean = email.trim().toLowerCase();
  return find<UserProfile>('users', idFor(clean)) || find<UserProfile>('users', `demo-${clean.replace('@montaji.om', '')}`);
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [sessionId, setSessionId] = useState(() => sessionStorage.getItem(SESSION_KEY));
  const [userProfile, setUserProfile] = useState<UserProfile | null>(() => (sessionId ? find('users', sessionId) : null));

  useEffect(() => {
    // الحسابات التجريبية القديمة كانت تحفظ كلمات المرور كنص في المتصفح
    localStorage.removeItem('montaji_local_users_v1');
    localStorage.removeItem('montaji_current_session_v1');
  }, []);

  useEffect(() => {
    if (!sessionId) return setUserProfile(null);
    return listen<UserProfile & { id: string }>('users', (u) => u.id === sessionId, (rows) => setUserProfile(rows[0] || null));
  }, [sessionId]);

  const startSession = (profile: UserProfile | null) => {
    if (profile) sessionStorage.setItem(SESSION_KEY, profile.userId);
    else sessionStorage.removeItem(SESSION_KEY);
    setSessionId(profile?.userId || null);
  };
  const enter = (profile: UserProfile) => {
    startSession(profile);
    return profile.role;
  };

  const { userId, email, displayName, photoURL } = userProfile || {};
  const user = useMemo(
    () => (userId ? { uid: userId, email: email || '', displayName: displayName || '', photoURL: photoURL || '' } : null),
    [userId, email, displayName, photoURL]
  );

  const isAdmin = Boolean(userProfile?.isAdmin);
  const isSeller = isAdmin || userProfile?.role === 'seller';
  const isDriver = !isAdmin && userProfile?.role === 'driver';
  const isCustomer = Boolean(user) && !isSeller && !isDriver;

  const saveUserProfileDetails = async (details: Partial<UserProfile>) => {
    if (userId) await change((db) => Object.assign(db.users[userId], details));
  };

  const value: AuthContextType = {
    user,
    userProfile,
    isAdmin,
    isSeller,
    isDriver,
    isCustomer,
    hasStore: isSeller,
    loading: false,
    signInWithGoogle: async (role = 'customer', details) => {
      const address = `google-${role}@demo.montaji.om`;
      return enter(
        findByEmail(address) ||
          (await createProfile(address, role, { ...details, displayName: 'حساب Google تجريبي' }))
      );
    },
    // shortcut: كلمة المرور لا تُحفظ ولا تُفحص في النسخة التجريبية، وتُفحص في السيرفر عند ربط قاعدة البيانات
    signInWithEmail: async (address) => {
      const profile = findByEmail(address);
      if (!profile) throw { code: 'not-found' };
      return enter(profile);
    },
    registerWithEmail: async (address, _pass, name, role, details) => {
      if (findByEmail(address)) throw { code: 'email-in-use' };
      return enter(await createProfile(address, role, { ...details, displayName: name.trim() }));
    },
    resetPassword: async () => {
      throw { code: 'demo-no-reset' };
    },
    deleteAccount: async () => {
      if (!userId) return;
      await change((db) => {
        delete db.users[userId];
        Object.values(db.interests).forEach((row) => {
          if (row.companyId === userId || row.investorId === userId) delete db.interests[row.id];
        });
      });
      startSession(null);
    },
    logout: async () => startSession(null),
    saveUserProfileDetails,
    switchUserRole: (role) =>
      saveUserProfileDetails({
        role,
        storeName: userProfile?.storeName || (role === 'seller' ? `متجر ${displayName || ''}`.trim() : ''),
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
