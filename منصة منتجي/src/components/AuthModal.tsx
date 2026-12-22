import React, { useState } from 'react';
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
import { useAuth } from '../context/AuthContext';
import { validateOmaniPhone, validateCommercialRegister } from '../utils/validation';

interface AuthModalProps {
  isOpen: boolean;
  initialMode: 'login' | 'register';
  onClose: () => void;
  onSuccess: (user: { name: string; role: 'admin' | 'entrepreneur' | 'seller' | 'customer' }) => void;
  onNavigateToFullPage: (view: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  initialMode,
  onClose,
  onSuccess,
  onNavigateToFullPage,
}) => {
  const {
    user,
    userProfile,
    isAdmin,
    isSeller,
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
  // نوع الحساب: عميل (زبون) أو تاجر (بائع)
  const [accountRole, setAccountRole] = useState<'customer' | 'seller'>('customer');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [storeName, setStoreName] = useState('');
  const [storePhone, setStorePhone] = useState('');
  const [storeCr, setStoreCr] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [resetSent, setResetSent] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  // Profile Edit States
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [editPhone, setEditPhone] = useState(userProfile?.phone || '');
  const [editCr, setEditCr] = useState(userProfile?.commercialRegNumber || '');
  const [editGov, setEditGov] = useState(userProfile?.governorate || 'محافظة مسقط');
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false);

  if (!isOpen) return null;

  const handleGoogleAuth = async () => {
    try {
      setErrorMessage(null);
      setLoading(true);
      await signInWithGoogle(accountRole);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        onClose();
        if (accountRole === 'seller') {
          onNavigateToFullPage('dashboard.html');
        } else {
          onNavigateToFullPage('marketplace.html');
        }
      }, 1200);
    } catch (err: any) {
      console.error(err);
      if (err?.code === 'auth/popup-closed-by-user') {
        setErrorMessage('تم إلغاء نافذة تسجيل الدخول من Google.');
      } else {
        setErrorMessage('تعذر الاتصال بـ Google. يرجى المحاولة مجدداً.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || (!password.trim() && authMode !== 'forgot')) {
      setErrorMessage('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    try {
      setErrorMessage(null);
      setLoading(true);

      if (authMode === 'login') {
        await signInWithEmail(email, password);
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          onClose();
          // Customer does NOT have a store, keep them on marketplace/shopping
          if (accountRole === 'seller' || isSeller) {
            onNavigateToFullPage('dashboard.html');
          } else {
            onNavigateToFullPage('marketplace.html');
          }
        }, 1200);
      } else if (authMode === 'register') {
        if (password.length < 6) {
          setErrorMessage('كلمة المرور يجب أن لا تقل عن 6 أحرف أو أرقام.');
          setLoading(false);
          return;
        }

        if (accountRole === 'seller') {
          if (storePhone.trim()) {
            const pVal = validateOmaniPhone(storePhone);
            if (!pVal.isValid) {
              setErrorMessage(pVal.error || 'رقم هاتف غير صالح.');
              setLoading(false);
              return;
            }
          }
          if (storeCr.trim()) {
            const cVal = validateCommercialRegister(storeCr);
            if (!cVal.isValid) {
              setErrorMessage(cVal.error || 'رقم سجل تجاري غير صالح.');
              setLoading(false);
              return;
            }
          }

          await registerWithEmail(email, password, displayName, 'seller', {
            storeName: storeName.trim() || `متجر ${displayName}`,
            phone: storePhone.trim(),
            commercialRegNumber: storeCr.trim(),
          });

          setIsSuccess(true);
          setTimeout(() => {
            setIsSuccess(false);
            onClose();
            onNavigateToFullPage('dashboard.html');
          }, 1200);
        } else {
          // حساب عميل (بدون متجر)
          await registerWithEmail(email, password, displayName, 'customer');
          setIsSuccess(true);
          setTimeout(() => {
            setIsSuccess(false);
            onClose();
            onNavigateToFullPage('marketplace.html');
          }, 1200);
        }
      } else if (authMode === 'forgot') {
        await resetPassword(email);
        setResetSent(true);
      }
    } catch (err: any) {
      console.error(err);
      const code = err?.code;
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setErrorMessage('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (code === 'auth/email-already-in-use') {
        setErrorMessage('هذا البريد مسجل مسبقاً. يرجى اختيار "تسجيل الدخول".');
      } else if (code === 'auth/invalid-email') {
        setErrorMessage('صيغة البريد الإلكتروني غير صالحة.');
      } else if (code === 'auth/weak-password') {
        setErrorMessage('كلمة المرور ضعيفة. يرجى اختيار كلمة مرور أقوى.');
      } else {
        setErrorMessage('حدث خطأ أثناء المعالجة. يرجى المحاولة مرة أخرى.');
      }
    } finally {
      setLoading(false);
    }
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
        governorate: editGov,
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
        alert('تعذر حذف الحساب مباشرة. يرجى تسجيل الدخول مجدداً ثم إعادة المحاولة لمتطلبات الأمان.');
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
                    <span>المشرف العام للنظام (Admin)</span>
                  </span>
                ) : isSeller ? (
                  <span className="bg-raised text-ink border border-line text-xs font-semibold px-3.5 py-1 rounded-md inline-flex items-center gap-1.5">
                    <Store className="w-4 h-4 text-gold" />
                    <span>تاجر (بائع) • يمتلك متجراً خاصاً</span>
                  </span>
                ) : (
                  <span className="bg-raised text-ink border border-line text-xs font-medium px-3.5 py-1 rounded-md inline-flex items-center gap-1.5">
                    <ShoppingBag className="w-4 h-4 text-ink" />
                    <span>عميل (زبون) • تصفح وشراء بدون متجر</span>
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

                <div>
                  <label className="block text-xs font-medium text-ink mb-1">
                    المحافظة:
                  </label>
                  <select
                    value={editGov}
                    onChange={(e) => setEditGov(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-medium rounded-lg border border-line bg-surface text-ink"
                  >
                    <option value="محافظة مسقط">محافظة مسقط</option>
                    <option value="محافظة ظفار">محافظة ظفار</option>
                    <option value="محافظة الداخلية">محافظة الداخلية</option>
                    <option value="محافظة شمال الباطنة">محافظة شمال الباطنة</option>
                    <option value="محافظة جنوب الباطنة">محافظة جنوب الباطنة</option>
                  </select>
                </div>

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
                    onNavigateToFullPage('orders.html');
                  }}
                  className="w-full font-medium py-2.5 rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2 bg-gold text-on-gold hover:bg-gold-hover"
                >
                  <PackageCheck className="w-4 h-4 text-gold" />
                  <span>متابعة مشترياتي وطلباتي</span>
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

            {/* تحديد نوع الحساب: عميل (زبون) أو تاجر (بائع) */}
            {authMode !== 'forgot' && (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-xs font-medium text-ink">
                  <span>نوع الحساب:</span>
                  <span className="text-xs text-ink font-normal">عميل أو تاجر</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {/* عميل (زبون) */}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountRole('customer');
                      setErrorMessage(null);
                    }}
                    className={`p-3 rounded-lg border text-start transition-colors cursor-pointer flex flex-col justify-between ${
                      accountRole === 'customer'
                        ? 'border-line bg-raised ring-2 ring-gold'
                        : 'border-line bg-raised hover:bg-hover'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-1.5 rounded-lg ${accountRole === 'customer' ? 'bg-raised text-gold' : 'bg-raised text-ink'}`}>
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      {accountRole === 'customer' && (
                        <span className="text-xs font-medium text-good"> مفعّل</span>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        عميل (زبون)
                      </div>
                      <div className="text-xs text-ink mt-0.5 leading-tight font-medium">
                        تصفح وشراء بدون متجر
                      </div>
                    </div>
                  </button>

                  {/* تاجر (بائع) */}
                  <button
                    type="button"
                    onClick={() => {
                      setAccountRole('seller');
                      setErrorMessage(null);
                    }}
                    className={`p-3 rounded-lg border text-start transition-colors cursor-pointer flex flex-col justify-between ${
                      accountRole === 'seller'
                        ? 'border-gold bg-raised ring-2 ring-gold'
                        : 'border-line bg-raised hover:bg-hover'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className={`p-1.5 rounded-lg ${accountRole === 'seller' ? 'bg-gold text-on-gold font-semibold' : 'bg-raised text-ink'}`}>
                        <Store className="w-4 h-4" />
                      </div>
                      {accountRole === 'seller' && (
                        <span className="text-xs font-medium text-gold"> مفعّل</span>
                      )}
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-ink">
                        تاجر (بائع)
                      </div>
                      <div className="text-xs text-ink mt-0.5 leading-tight font-medium">
                        متجر خاص وإدارة المنتجات
                      </div>
                    </div>
                  </button>
                </div>
              </div>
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
                <span>المتابعة بنقرة عبر Google كـ ({accountRole === 'seller' ? 'تاجر (بائع)' : 'عميل (زبون)'})</span>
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

              {/* إذا اختار تاجر/بائع في التسجيل، نسأله عن اسم المتجر ورقم الهاتف */}
              {authMode === 'register' && accountRole === 'seller' && (
                <>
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

                  <div>
                    <label className="block text-xs font-medium text-ink mb-1">
                      رقم هاتف المتجر (WhatsApp):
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
                </>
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
