import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  LogOut,
  User,
  Mail,
  Lock,
  Crown,
  ShoppingBag,
  Store,
  Phone,
  Edit2,
  AlertCircle,
  PackageCheck,
} from 'lucide-react';
import { authErrorMessage, homeForRole, useAuth, type AccountRole } from '../context/AuthContext';
import { DemoLogins } from './DemoLogins';
import { RegionFields } from './RegionFields';
import { RolePicker, roleLabel } from './RolePicker';
import { validateOmaniPhone, validateCommercialRegister } from '../utils/validation';

interface AuthModalProps {
  initialMode: 'login' | 'register';
  onClose: () => void;
  onNavigateToFullPage: (view: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialMode,
  onClose,
  onNavigateToFullPage,
}) => {
  const {
    user,
    userProfile,
    isAdmin,
    isSeller,
    isDriver,
    isCustomer,
    hasStore,
    signInWithGoogle,
    signInWithEmail,
    registerWithEmail,
    resetPassword,
    deleteAccount,
    logout,
    saveUserProfileDetails,
    switchUserRole,
  } = useAuth();

  const [authMode, setAuthMode] = useState<'login' | 'register' | 'forgot'>(initialMode);
  // من جاء من زر "افتح متجرك" يبدأ حسابه الجديد كبائع وباسم متجره
  const [accountRole, setAccountRole] = useState<AccountRole>(() =>
    sessionStorage.getItem('montaji_store_name') === null ? 'customer' : 'seller'
  );
  const [region, setRegion] = useState({ governorate: '', wilayat: '' });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [storeName, setStoreName] = useState(() => sessionStorage.getItem('montaji_store_name') || '');
  useEffect(() => sessionStorage.removeItem('montaji_store_name'), []);
  const [storePhone, setStorePhone] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  // Profile Edit States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editPhone, setEditPhone] = useState(userProfile?.phone || '');
  const [editCr, setEditCr] = useState(userProfile?.commercialRegNumber || '');
  const [editRegion, setEditRegion] = useState({ governorate: userProfile?.governorate || '', wilayat: userProfile?.wilayat || '' });
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  // حسابات البائع والمندوب تحتاج رقم هاتف، والمندوب يحتاج منطقته
  const detailsError = () => {
    if (authMode !== 'register' || accountRole === 'customer') return null;
    const phone = validateOmaniPhone(storePhone);
    if (!phone.isValid) return phone.error || 'رقم هاتف غير صالح.';
    if (accountRole === 'driver' && !region.wilayat) return 'اختر محافظتك وولايتك.';
    return null;
  };

  const finish = (role: AccountRole) => {
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      onNavigateToFullPage(homeForRole(role));
    }, 1200);
  };

  const run = async (action: () => Promise<void>) => {
    setErrorMessage(null);
    setLoading(true);
    try {
      await action();
    } catch (err) {
      console.error(err);
      setErrorMessage(authErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const details = () => ({
    storeName: storeName.trim(),
    phone: validateOmaniPhone(storePhone).formatted,
    ...region,
  });

  const handleGoogleAuth = () => {
    const problem = detailsError();
    if (problem) return setErrorMessage(problem);
    run(async () => finish(await signInWithGoogle(accountRole, details())));
  };

  const handleEmailAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const problem =
      authMode === 'register' && password.length < 6 ? 'كلمة المرور يجب أن لا تقل عن 6 أحرف أو أرقام.' : detailsError();
    if (problem) return setErrorMessage(problem);
    run(async () => {
      if (authMode === 'forgot') {
        await resetPassword(email);
        setResetSent(true);
      } else if (authMode === 'login') {
        finish(await signInWithEmail(email, password));
      } else {
        finish(await registerWithEmail(email, password, displayName, accountRole, details()));
      }
    });
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editPhone.trim()) {
      const phoneVal = validateOmaniPhone(editPhone);
      if (!phoneVal.isValid) {
        setErrorMessage(phoneVal.error || 'رقم هاتف غير صالح.');
        return;
      }
    }
    if (editCr.trim()) {
      const crVal = validateCommercialRegister(editCr);
      if (!crVal.isValid) {
        setErrorMessage(crVal.error || 'رقم سجل تجاري غير صالح.');
        return;
      }
    }

    setErrorMessage(null);
    setLoading(true);
    try {
      await saveUserProfileDetails({
        phone: editPhone.trim(),
        commercialRegNumber: editCr.trim(),
        ...editRegion,
      });
      setProfileSaveSuccess(true);
      setTimeout(() => {
        setProfileSaveSuccess(false);
        setIsEditingProfile(false);
      }, 1500);
    } catch (e: any) {
      setErrorMessage('فشل تحديث البيانات.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccountConfirm = async () => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف حسابك نهائياً من منصة مُنتجي؟ لا يمكن التراجع عن هذا الإجراء.')) {
      try {
        await deleteAccount();
        onClose();
        alert('تم حذف حسابك بنجاح.');
      } catch (err: any) {
        alert(authErrorMessage(err));
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 p-3 sm:p-4 overflow-y-auto">
      <div className="bg-surface text-ink rounded-xl max-w-md w-full p-5 sm:p-8 shadow-pop relative border border-line animate-in fade-in my-auto max-h-[92vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute end-6 top-6 text-ink hover:opacity-75 p-1.5 rounded-full hover:bg-raised cursor-pointer transition-colors"
          aria-label="إغلاق"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="text-center py-6 space-y-3">
            <div className="w-14 h-14 rounded-full bg-raised text-good flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-semibold text-ink">
              {authMode === 'login' ? 'أهلاً بك مجدداً' : 'تم إنشاء الحساب بنجاح'}
            </h3>
            <p className="text-xs text-ink font-medium">تم تسجيل دخولك بنجاح في منصة مُنتجي</p>
          </div>
        ) : user ? (
          /* Profile & Session Management View */
          <div className="space-y-5 text-center">
            <div className="relative inline-block">
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  className="w-16 h-16 rounded-lg object-cover border-2 border-line mx-auto"
                />
              ) : (
                <div className="w-16 h-16 rounded-lg bg-raised text-gold flex items-center justify-center mx-auto text-2xl font-semibold">
                  {user.displayName?.charAt(0) || user.email?.charAt(0) || 'ع'}
                </div>
              )}
              {isAdmin && (
                <span className="absolute -top-1 -start-1 bg-gold text-on-gold p-1 rounded-full">
                  <Crown className="w-4 h-4 fill-on-gold" />
                </span>
              )}
            </div>

            <div className="space-y-1">
              <h4 className="text-xl font-semibold text-ink">{user.displayName || 'عضو المنصة'}</h4>
              <p className="text-xs tabular-nums text-ink">{user.email}</p>
              <div className="pt-2">
                {isAdmin ? (
                  <span className="bg-raised text-gold text-xs font-semibold px-3.5 py-1 rounded-md inline-flex items-center gap-1.5 border border-line">
                    <Crown className="w-4 h-4 text-gold" />
                    <span>مشرف المنصة</span>
                  </span>
                ) : isSeller ? (
                  <span className="bg-raised text-ink border border-line text-xs font-semibold px-3.5 py-1 rounded-md inline-flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-gold" />
                    <span>بائع</span>
                  </span>
                ) : (
                  <span className="bg-raised text-ink border border-line text-xs font-medium px-3.5 py-1 rounded-md inline-flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-ink" />
                    <span>{isDriver ? 'مندوب' : 'عميل'}</span>
                  </span>
                )}
              </div>
            </div>

            {/* If Customer, offer clean upgrade to seller with dedicated private store */}
            {isCustomer && !isAdmin && (
              <div className="p-3.5 rounded-lg border border-line text-start space-y-2 bg-surface">
                <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                  <Store className="w-4 h-4 text-gold" />
                  <span>هل ترغب في بيع منتجاتك العُمانية؟</span>
                </div>
                <p className="text-xs text-ink leading-relaxed font-medium">
                  يمكنك ترقية حسابك إلى <strong>تاجر (بائع)</strong> للحصول على متجرك الخاص، إضافة المنتجات، ومتابعة الأرباح والطلبات فوراً.
                </p>
                <button
                  type="button"
                  disabled={switchingRole}
                  onClick={async () => {
                    setSwitchingRole(true);
                    await switchUserRole('seller');
                    setSwitchingRole(false);
                  }}
                  className="w-full py-2 font-semibold rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5 bg-gold text-on-gold hover:bg-gold-hover"
                >
                  <Store className="w-3.5 h-3.5" />
                  <span>{switchingRole ? 'جارٍ الترقية...' : 'ترقية الحساب إلى تاجر والحصول على متجر خاص'}</span>
                </button>
              </div>
            )}

            {/* Profile Edit Drawer / Form */}
            {isEditingProfile ? (
              <form onSubmit={handleSaveProfile} className="text-start space-y-3 p-4 bg-raised rounded-lg border border-line">
                <div className="flex items-center justify-between border-b border-line pb-2">
                  <span className="text-xs font-medium text-ink">تعديل بيانات الحساب</span>
                  <button
                    type="button"
                    onClick={() => setIsEditingProfile(false)}
                    className="text-xs text-ink hover:opacity-75 cursor-pointer font-medium"
                  >
                    إلغاء
                  </button>
                </div>

                {errorMessage && (
                  <div className="p-2 bg-raised text-bad text-xs rounded-lg border border-line font-medium">
                    {errorMessage}
                  </div>
                )}
                {profileSaveSuccess && (
                  <div className="p-2 bg-raised text-good text-xs rounded-lg border border-line font-medium">
                    تم حفظ وتحديث بياناتك بنجاح
                  </div>
                )}

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    رقم الهاتف العُماني (يبدأ بـ 9 أو 7):
                  </label>
                  <input
                    type="text"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    placeholder="94842840"
                    className="w-full px-3 py-2 text-xs tabular-nums font-medium rounded-lg border border-line bg-surface text-ink"
                  />
                </div>

                {isSeller && (
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1">
                      رقم السجل التجاري (CR):
                    </label>
                    <input
                      type="text"
                      value={editCr}
                      onChange={(e) => setEditCr(e.target.value)}
                      placeholder="1428590"
                      className="w-full px-3 py-2 text-xs tabular-nums font-medium rounded-lg border border-line bg-surface text-ink"
                    />
                  </div>
                )}

                <RegionFields {...editRegion} onChange={setEditRegion} />

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2 font-medium rounded-lg text-xs transition-colors cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
                >
                  {loading ? 'جارٍ الحفظ...' : 'حفظ التعديلات'}
                </button>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="inline-flex items-center gap-1.5 text-xs text-ink hover:underline font-medium"
              >
                <Edit2 className="w-3.5 h-3.5 text-ink" />
                <span>تعديل بيانات الحساب والهاتف</span>
              </button>
            )}

            <div className="pt-2 flex flex-col gap-2">
              {/* Only Seller and Admin have store dashboard */}
              {hasStore ? (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToFullPage('dashboard.html');
                  }}
                  className="w-full font-medium py-2.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 bg-gold text-on-gold hover:bg-gold-hover"
                >
                  <Store className="w-4 h-4 text-gold" />
                  <span>دخول متجري ولوحة التحكم والإدارة</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigateToFullPage(isDriver ? 'driver.html' : 'orders.html');
                  }}
                  className="w-full font-medium py-2.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 bg-gold text-on-gold hover:bg-gold-hover"
                >
                  <PackageCheck className="w-4 h-4 text-gold" />
                  <span>{isDriver ? 'صفحة التوصيل' : 'متابعة مشترياتي وطلباتي'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigateToFullPage('marketplace.html');
                }}
                className="w-full bg-raised hover:bg-hover text-ink font-medium py-2.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4 text-ink" />
                <span>تصفّح السوق</span>
              </button>

              {/* Immediate Sign Out */}
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  onClose();
                }}
                className="w-full bg-raised hover:bg-hover text-bad border border-line font-medium py-2.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-4 h-4" />
                <span>تسجيل الخروج الفوري (Sign Out)</span>
              </button>

              {/* Delete Account */}
              <button
                type="button"
                onClick={handleDeleteAccountConfirm}
                className="text-xs text-ink hover:text-bad transition-colors pt-1 cursor-pointer font-medium"
              >
                حذف الحساب نهائياً
              </button>
            </div>
          </div>
        ) : (
          /* Authentication Screen */
          <div className="space-y-4">
            <div className="text-center space-y-1">
              
              <h3 className="text-lg font-semibold text-ink">
                {authMode === 'login'
                  ? 'تسجيل الدخول إلى حسابك'
                  : authMode === 'register'
                  ? 'إنشاء حساب جديد'
                  : 'استعادة كلمة المرور'}
              </h3>
              <p className="text-xs text-ink font-medium">
                {authMode === 'forgot'
                  ? 'أدخل بريدك الإلكتروني لاستلام رابط إعادة تعيين كلمة المرور'
                  : 'سجّل الدخول بنقرة عبر Google أو ببريدك وكلمة السر'}
              </p>
            </div>

            {/* Mode Switcher */}
            {authMode !== 'forgot' && (
              <div className="flex items-center p-1 bg-raised rounded-lg text-xs font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMessage(null);
                  }}
                  className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-surface text-ink font-semibold'
                      : 'text-ink opacity-70 hover:opacity-100'
                  }`}
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMessage(null);
                  }}
                  className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-surface text-ink font-semibold'
                      : 'text-ink opacity-70 hover:opacity-100'
                  }`}
                >
                  حساب جديد
                </button>
              </div>
            )}

            {authMode === 'login' && (
              <DemoLogins
                onPick={(demoEmail) => run(async () => finish(await signInWithEmail(demoEmail, '')))}
              />
            )}

            {authMode === 'register' && (
              <RolePicker
                value={accountRole}
                onChange={(role) => {
                  setAccountRole(role);
                  setErrorMessage(null);
                }}
              />
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 bg-raised text-bad text-xs rounded-lg border border-line flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Reset Sent Message */}
            {resetSent && (
              <div className="p-3 bg-raised text-good text-xs rounded-lg border border-line text-center space-y-1">
                <strong>تم إرسال رابط استعادة الحساب</strong>
                <p className="text-xs text-good">تفقّد صندوق الوارد لبريدك الإلكتروني واضغط على الرابط لتعيين كلمة مرور جديدة.</p>
              </div>
            )}

            {authMode === 'register' && accountRole !== 'customer' && (
              <div className="space-y-3">
                {accountRole === 'seller' && (
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1">
                      اسم المتجر الخاص / المشروع:
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={storeName}
                        onChange={(e) => setStoreName(e.target.value)}
                        placeholder="مثال: لبان ظفار الفاخر"
                        className="w-full px-3.5 py-2.5 ps-9 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3 font-medium"
                      />
                      <Store className="w-4 h-4 text-gold absolute start-3 top-3" />
                    </div>
                  </div>
                )}
                  <div>
                    <label className="block text-xs font-medium text-ink mb-1">
                      رقم الهاتف (واتساب):
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={storePhone}
                        onChange={(e) => setStorePhone(e.target.value)}
                        placeholder="94842840"
                        className="w-full px-3.5 py-2.5 ps-9 text-xs tabular-nums font-medium rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3"
                      />
                      <Phone className="w-4 h-4 text-ink absolute start-3 top-3" />
                    </div>
                  </div>
                {accountRole === 'driver' && (
                  <>
                    <RegionFields {...region} onChange={setRegion} />
                    <p className="text-xs text-ink-2">توصلك طلبات البائعين في محافظتك، والأقرب لولايتك أولاً. يبدأ حسابك بعد موافقة الإدارة.</p>
                  </>
                )}
              </div>
            )}

            {/* Google One-Click Button */}
            {authMode !== 'forgot' && (
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={loading}
                className="w-full py-2.5 px-4 bg-surface border border-line hover:bg-raised text-ink text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
                <span>المتابعة عبر Google {authMode === 'register' && ` كحساب ${roleLabel(accountRole)}`}</span>
              </button>
            )}

            {authMode !== 'forgot' && (
              <div className="relative flex py-1 items-center">
                <div className="grow border-t border-line"></div>
                <span className="shrink mx-3 text-xs text-ink font-medium">أو ببريدك الإلكتروني</span>
                <div className="grow border-t border-line"></div>
              </div>
            )}

            {/* Email Form */}
            <form onSubmit={handleEmailAuth} className="space-y-3">
              {authMode === 'register' && (
                <div>
                  <label className="block text-xs font-medium text-ink mb-1">الاسم الكامل:</label>
                  <div className="relative">
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder="مثال: حذيفة بن موسى"
                      className="w-full px-3.5 py-2.5 ps-9 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3 font-medium"
                    />
                    <User className="w-4 h-4 text-ink absolute start-3 top-3" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-ink mb-1">البريد الإلكتروني:</label>
                <div className="relative">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full px-3.5 py-2.5 ps-9 text-xs tabular-nums font-medium rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3"
                    dir="ltr"
                  />
                  <Mail className="w-4 h-4 text-ink absolute start-3 top-3" />
                </div>
              </div>

              {authMode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-medium text-ink">كلمة المرور:</label>
                    {authMode === 'login' && (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthMode('forgot');
                          setErrorMessage(null);
                        }}
                        className="text-xs text-ink hover:underline font-medium cursor-pointer"
                      >
                        نسيت كلمة المرور؟
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3.5 py-2.5 ps-9 text-xs tabular-nums font-medium rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3"
                      dir="ltr"
                    />
                    <Lock className="w-4 h-4 text-ink absolute start-3 top-3" />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 font-semibold rounded-lg text-xs transition-colors cursor-pointer disabled:opacity-50 bg-gold text-on-gold hover:bg-gold-hover"
              >
                {loading
                  ? 'جارٍ التحقق...'
                  : authMode === 'login'
                  ? 'تسجيل الدخول'
                  : authMode === 'register'
                  ? 'إنشاء الحساب والبدء'
                  : 'إرسال رابط استعادة الحساب'}
              </button>

              {authMode === 'forgot' && (
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setResetSent(false);
                    setErrorMessage(null);
                  }}
                  className="w-full text-center text-xs text-ink hover:underline pt-1 cursor-pointer font-medium"
                >
                  العودة لتسجيل الدخول
                </button>
              )}
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
