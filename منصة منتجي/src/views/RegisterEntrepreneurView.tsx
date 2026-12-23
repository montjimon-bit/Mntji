import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  User,
  CheckCircle2,
  ArrowRight,
  Award,
  Lock,
  ShoppingBag,
  Store,
  Mail,
  Crown,
  Phone,
  KeyRound,
  Trash2,
  Edit2,
  Building,
  AlertCircle,
  PackageCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { validateOmaniPhone, validateCommercialRegister, validateRiyadaCard } from '../utils/validation';

interface RegisterEntrepreneurViewProps {
  onNavigate: (view: string) => void;
  initialMode?: 'register' | 'login';
}

export const RegisterEntrepreneurView: React.FC<RegisterEntrepreneurViewProps> = ({
  onNavigate,
  initialMode = 'register',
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

  const [authMode, setAuthMode] = useState<'register' | 'login' | 'forgot'>(initialMode);
  // نوع الحساب: عميل (زبون) أو تاجر (بائع)
  const [accountRole, setAccountRole] = useState<'customer' | 'seller'>(() =>
    sessionStorage.getItem('montaji_store_name') === null ? 'customer' : 'seller'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [storeName, setStoreName] = useState(() => sessionStorage.getItem('montaji_store_name') || '');
  useEffect(() => sessionStorage.removeItem('montaji_store_name'), []);
  const [phone, setPhone] = useState('');
  const [crNumber, setCrNumber] = useState('');
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [crError, setCrError] = useState<string | null>(null);
  const [resetEmailSent, setResetEmailSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(false);

  // Profile Edit States
  const [isEditing, setIsEditing] = useState(false);
  const [editPhone, setEditPhone] = useState(userProfile?.phone || '');
  const [editCr, setEditCr] = useState(userProfile?.commercialRegNumber || '');
  const [editGov, setEditGov] = useState(userProfile?.governorate || 'محافظة مسقط');
  const [profileUpdateToast, setProfileUpdateToast] = useState(false);

  const handleGoogleAuth = async () => {
    try {
      setErrorMessage(null);
      setLoading(true);
      await signInWithGoogle(accountRole);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        if (accountRole === 'seller') {
          onNavigate('dashboard.html');
        } else {
          onNavigate('marketplace.html');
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
    setPhoneError(null);
    setCrError(null);
    setErrorMessage(null);

    if (authMode === 'forgot') {
      if (!email.trim()) {
        setErrorMessage('يرجى إدخال البريد الإلكتروني لاستعادة الحساب.');
        return;
      }
      try {
        setLoading(true);
        await resetPassword(email);
        setResetEmailSent(true);
      } catch (err: any) {
        setErrorMessage('تعذر إرسال رابط الاستعادة. يرجى التحقق من صحة البريد.');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!email.trim() || !password.trim()) {
      setErrorMessage('يرجى كتابة البريد الإلكتروني وكلمة المرور.');
      return;
    }

    if (authMode === 'register') {
      if (accountRole === 'seller') {
        if (phone.trim()) {
          const phoneVal = validateOmaniPhone(phone);
          if (!phoneVal.isValid) {
            setPhoneError(phoneVal.error || 'رقم الهاتف العماني غير صحيح.');
            return;
          }
        }
        if (crNumber.trim()) {
          const crVal = validateCommercialRegister(crNumber);
          if (!crVal.isValid) {
            setCrError(crVal.error || 'رقم السجل التجاري غير صحيح.');
            return;
          }
        }
      }
      if (password.length < 6) {
        setErrorMessage('كلمة المرور يجب أن لا تقل عن 6 أحرف أو أرقام.');
        return;
      }
    }

    try {
      setErrorMessage(null);
      setLoading(true);

      if (authMode === 'login') {
        await signInWithEmail(email, password);
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          // Customer does NOT get redirected to dashboard!
          if (accountRole === 'seller' || isSeller) {
            onNavigate('dashboard.html');
          } else {
            onNavigate('marketplace.html');
          }
        }, 1200);
      } else {
        if (accountRole === 'seller') {
          await registerWithEmail(email, password, displayName, 'seller', {
            storeName: storeName.trim() || `متجر ${displayName}`,
            phone: phone.trim(),
            commercialRegNumber: crNumber.trim(),
          });
          setIsSuccess(true);
          setTimeout(() => {
            setIsSuccess(false);
            onNavigate('dashboard.html');
          }, 1200);
        } else {
          // حساب عميل (بدون متجر خاص)
          await registerWithEmail(email, password, displayName, 'customer');
          setIsSuccess(true);
          setTimeout(() => {
            setIsSuccess(false);
            onNavigate('marketplace.html');
          }, 1200);
        }
      }
    } catch (err: any) {
      console.error(err);
      const code = err?.code;
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setErrorMessage('البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      } else if (code === 'auth/email-already-in-use') {
        setErrorMessage('هذا البريد مسجل بالفعل. يرجى اختيار تسجيل الدخول.');
      } else if (code === 'auth/invalid-email') {
        setErrorMessage('البريد الإلكتروني المدخل غير صالح.');
      } else if (code === 'auth/weak-password') {
        setErrorMessage('كلمة المرور ضعيفة. يرجى إدخال كلمة مرور أطول.');
      } else {
        setErrorMessage('حدث خطأ أثناء المصادقة. يرجى المحاولة مجدداً.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setPhoneError(null);
    setCrError(null);
    if (editPhone.trim()) {
      const pVal = validateOmaniPhone(editPhone);
      if (!pVal.isValid) {
        setPhoneError(pVal.error || 'رقم هاتف غير صحيح.');
        return;
      }
    }
    if (editCr.trim()) {
      const cVal = validateCommercialRegister(editCr);
      if (!cVal.isValid) {
        setCrError(cVal.error || 'رقم سجل تجاري غير صحيح.');
        return;
      }
    }

    try {
      setLoading(true);
      await saveUserProfileDetails({
        phone: editPhone.trim(),
        commercialRegNumber: editCr.trim(),
        governorate: editGov,
      });
      setProfileUpdateToast(true);
      setIsEditing(false);
      setTimeout(() => setProfileUpdateToast(false), 3000);
    } catch {
      setErrorMessage('تعذر تحديث البيانات.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMyAccount = async () => {
    if (window.confirm('هل أنت متأكد من رغبتك في حذف حسابك نهائياً من منصة مُنتجي؟ هذا الإجراء لا يمكن التراجع عنه.')) {
      try {
        setLoading(true);
        await deleteAccount();
        onNavigate('home');
      } catch (err: any) {
        setErrorMessage('تعذر حذف الحساب. يرجى إعادة تسجيل الدخول أولاً ثم المحاولة.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 text-ink" dir="rtl">
      <div className="space-y-3 mb-10">
        <h1 className="text-3xl sm:text-4xl text-ink">
          {authMode === 'register' ? 'إنشاء حساب جديد في منصة مُنتجي' : 'تسجيل الدخول إلى حسابك'}
        </h1>
        <p className="text-xs sm:text-sm text-ink-2 max-w-xl leading-relaxed">
          سجّل دخولك إما عبر حساب Google الموحد بنقرة واحدة، أو باستخدام بريدك الإلكتروني وكلمة المرور.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (Benefits & Ecosystem Overview) */}
        <div className="lg:col-span-6 space-y-4">
          <div className="text-ink p-6 sm:p-8 rounded-xl border border-line space-y-6 bg-surface">
            <div className="flex items-center justify-between border-b border-line pb-4">
              <div className="space-y-1">
                <span className="text-xs font-medium text-gold">الحساب المجاني</span>
                <h3 className="text-lg font-semibold text-ink">ماذا يعطيك الحساب</h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-raised border border-line flex items-center justify-center text-gold">
                <Award className="w-5 h-5" />
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div>
                  <h4 className="font-medium text-ink text-xs">الشراء من السوق</h4>
                  <p className="text-xs text-ink-2 mt-0.5">
                    تصفح وتسوق اللبان الظفاري، العسل الجبلي، الحلوى، والمشغولات الحرفية والتقنية.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div>
                  <h4 className="font-medium text-ink text-xs">لوحة متجرك</h4>
                  <p className="text-xs text-ink-2 mt-0.5">
                    متابعة نمو المبيعات الشهرية وتوقعات الربحية وهوامش الأرباح وإدارة المنتجات والطلبات.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div>
                  <h4 className="font-medium text-ink text-xs">المستشار الاقتصادي "عوني"</h4>
                  <p className="text-xs text-ink-2 mt-0.5">
                    دراسات جدوى أولية وحساب نقطة التعادل لمشروعك.
                  </p>
                </div>
              </div>
            </div>

            <div className="p-3 bg-raised border border-line rounded-lg flex items-center gap-3 text-xs text-ink-2">
              <ShieldCheck className="w-5 h-5 text-gold shrink-0" />
              <span>التسجيل يتم عبر Google أو بريدك الإلكتروني.</span>
            </div>
          </div>
        </div>

        {/* Right Column (Standard Auth Form: Google OR Email/Password) */}
        <div className="lg:col-span-6 bg-surface rounded-xl p-6 sm:p-8 border border-line space-y-6">
          {isSuccess ? (
            <div className="text-center py-8 space-y-4 animate-in fade-in">
              <div className="w-16 h-16 rounded-full bg-raised text-good flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h2 className="text-xl font-semibold text-ink">تم تسجيل الدخول بنجاح</h2>
              <p className="text-xs text-ink-3">جاري نقلك إلى المنصة...</p>
            </div>
          ) : user ? (
            /* Logged in state & Account Management */
            <div className="text-center space-y-5">
              <div className="relative inline-block">
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="w-16 h-16 rounded-lg object-cover border-2 border-line mx-auto"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-raised text-gold flex items-center justify-center mx-auto text-2xl font-semibold">
                    {user.displayName ? user.displayName.slice(0, 1) : 'ع'}
                  </div>
                )}
                {isAdmin && (
                  <span className="absolute -top-1 -right-1 bg-gold text-on-gold p-1 rounded-full">
                    <Crown className="w-4 h-4 fill-on-gold" />
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium border border-line">
                  {isAdmin ? (
                    <span className="text-gold bg-raised border-line">المشرف العام (Admin)</span>
                  ) : isSeller ? (
                    <span className="text-gold bg-raised border-line flex items-center gap-1">
                      <Store className="w-3.5 h-3.5 text-gold" />
                      <span>حساب بائع</span>
                    </span>
                  ) : (
                    <span className="text-ink-2 bg-raised border-line flex items-center gap-1">
                      <ShoppingBag className="w-3.5 h-3.5 text-ink" />
                      <span>حساب عميل</span>
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-ink pt-1">{user.displayName || 'مستخدم مسجل'}</h3>
                <p className="text-xs tabular-nums text-ink-3">{user.email}</p>
                {userProfile?.phone && (
                  <p className="text-xs tabular-nums text-good font-medium" dir="ltr">
                    +968 {userProfile.phone}
                  </p>
                )}
                {userProfile?.commercialRegNumber && (
                  <p className="text-xs text-ink-3 tabular-nums">
                    السجل التجاري: {userProfile.commercialRegNumber}
                  </p>
                )}
              </div>

              {/* If customer, offer upgrade to seller */}
              {isCustomer && !isAdmin && (
                <div className="p-3.5 rounded-lg border border-line text-right space-y-2 bg-surface">
                  <div className="flex items-center gap-2 text-xs font-semibold text-gold">
                    <Store className="w-4 h-4 text-gold" />
                    <span>هل تود بيع منتجاتك في المنصة؟</span>
                  </div>
                  <p className="text-xs text-ink-2 leading-relaxed">
                    يمكنك ترقية حسابك إلى <strong>بائع</strong> في أي وقت لفتح متجرك الخاص وإضافة منتجاتك.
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
                    <span>{switchingRole ? 'جارٍ الترقية...' : 'ترقية الحساب إلى بائع والحصول على متجر خاص'}</span>
                  </button>
                </div>
              )}

              {profileUpdateToast && (
                <div className="p-3 bg-raised border border-line rounded-lg text-xs text-good font-medium flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-good" />
                  <span>تم حفظ وتحديث بيانات حسابك بنجاح</span>
                </div>
              )}

              {/* Profile details editor */}
              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="space-y-3 text-right bg-raised p-4 rounded-lg border border-line">
                  <div className="font-medium text-xs text-ink border-b border-line pb-1.5">
                    تعديل بيانات الحساب
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink-2 mb-1">رقم الهاتف العماني</label>
                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="94842840"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-line tabular-nums font-medium"
                      dir="ltr"
                    />
                    {phoneError && <p className="text-xs text-bad mt-0.5">{phoneError}</p>}
                  </div>

                  {isSeller && (
                    <div>
                      <label className="block text-xs font-medium text-ink-2 mb-1">رقم السجل التجاري / ريادة</label>
                      <input
                        type="text"
                        value={editCr}
                        onChange={(e) => setEditCr(e.target.value)}
                        placeholder="1428590"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-line tabular-nums"
                        dir="ltr"
                      />
                      {crError && <p className="text-xs text-bad mt-0.5">{crError}</p>}
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-ink-2 mb-1">المحافظة</label>
                    <select
                      value={editGov}
                      onChange={(e) => setEditGov(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-line font-medium"
                    >
                      <option value="محافظة مسقط">محافظة مسقط</option>
                      <option value="محافظة ظفار">محافظة ظفار</option>
                      <option value="محافظة الداخلية">محافظة الداخلية</option>
                      <option value="محافظة شمال الباطنة">محافظة شمال الباطنة</option>
                      <option value="محافظة جنوب الباطنة">محافظة جنوب الباطنة</option>
                      <option value="محافظة شمال الشرقية">محافظة شمال الشرقية</option>
                      <option value="محافظة جنوب الشرقية">محافظة جنوب الشرقية</option>
                      <option value="محافظة الظاهرة">محافظة الظاهرة</option>
                      <option value="محافظة البريمي">محافظة البريمي</option>
                      <option value="محافظة مسندم">محافظة مسندم</option>
                      <option value="محافظة الوسطى">محافظة الوسطى</option>
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="flex-1 py-2 bg-raised text-ink-2 font-medium rounded-lg text-xs"
                    >
                      إلغاء
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-2 py-2 bg-raised text-gold font-medium rounded-lg text-xs"
                    >
                      {loading ? 'جاري الحفظ...' : 'حفظ التعديلات'}
                    </button>
                  </div>
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 bg-raised hover:bg-hover text-ink-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1.5 mx-auto cursor-pointer"
                >
                  <Edit2 className="w-3.5 h-3.5 text-ink" />
                  <span>تعديل بيانات الهاتف والسجل</span>
                </button>
              )}

              <div className="space-y-2 pt-2">
                {hasStore ? (
                  <button
                    type="button"
                    onClick={() => onNavigate('dashboard.html')}
                    className="w-full py-3.5 font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
                  >
                    <Store className="w-4 h-4 text-gold" />
                    <span>الانتقال لمتجري ولوحة التحكم والإدارة</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigate('orders.html')}
                    className="w-full py-3.5 font-semibold rounded-lg text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
                  >
                    <PackageCheck className="w-4 h-4 text-gold" />
                    <span>متابعة مشترياتي وطلباتي</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onNavigate('marketplace.html')}
                  className="w-full py-2.5 bg-raised hover:bg-hover text-ink font-medium rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4 text-ink" />
                  <span>تصفّح السوق</span>
                </button>

                <button
                  type="button"
                  onClick={() => logout()}
                  className="w-full py-2.5 bg-surface hover:bg-raised text-ink-2 hover:text-bad border border-line font-medium rounded-lg text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>تسجيل الخروج الفوري من هذا الحساب</span>
                </button>

                <button
                  type="button"
                  onClick={handleDeleteMyAccount}
                  className="w-full py-2 text-bad hover:text-bad text-xs font-medium transition-colors cursor-pointer flex items-center justify-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>حذف الحساب نهائياً</span>
                </button>
              </div>
            </div>
          ) : (
            /* Register / Login / Forgot Password Form */
            <div className="space-y-5">
              {/* Tab Selector */}
              <div className="flex items-center p-1 bg-raised rounded-lg text-xs font-medium">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setErrorMessage(null);
                    setResetEmailSent(false);
                  }}
                  className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                    authMode === 'register'
                      ? 'bg-surface text-ink font-semibold'
                      : 'text-ink-2 hover:text-on-gold'
                  }`}
                >
                  إنشاء حساب جديد
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setErrorMessage(null);
                    setResetEmailSent(false);
                  }}
                  className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                    authMode === 'login'
                      ? 'bg-surface text-ink font-semibold'
                      : 'text-ink-2 hover:text-on-gold'
                  }`}
                >
                  تسجيل الدخول
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('forgot');
                    setErrorMessage(null);
                    setResetEmailSent(false);
                  }}
                  className={`flex-1 py-2 rounded-lg transition-colors cursor-pointer ${
                    authMode === 'forgot'
                      ? 'bg-surface text-ink font-semibold'
                      : 'text-ink-2 hover:text-on-gold'
                  }`}
                >
                  استعادة كلمة المرور
                </button>
              </div>

              {/* تحديد نوع الحساب: عميل (زبون) أو تاجر (بائع) */}
              {authMode !== 'forgot' && (
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs font-medium text-ink">
                    <span>تحديد نوع الحساب في المنصة:</span>
                    <span className="text-xs text-ink-2 font-normal">اختر صفتك للمتابعة</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    {/* عميل (زبون) */}
                    <button
                      type="button"
                      onClick={() => {
                        setAccountRole('customer');
                        setErrorMessage(null);
                      }}
                      className={`p-3.5 rounded-lg border text-right transition-colors cursor-pointer flex flex-col justify-between ${
                        accountRole === 'customer'
                          ? 'border-line bg-raised ring-2 ring-gold'
                          : 'border-line bg-raised hover:bg-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-2 rounded-lg ${accountRole === 'customer' ? 'bg-raised text-gold' : 'bg-raised text-ink-2'}`}>
                          <ShoppingBag className="w-5 h-5" />
                        </div>
                        {accountRole === 'customer' && (
                          <span className="text-xs font-medium text-good"> مفعّل</span>
                        )}
                      </div>
                      <div>
                        <div className="text-base font-semibold text-ink">عميل (زبون)</div>
                        <div className="text-xs text-ink-2 mt-1 leading-snug">
                          تصفح المنتجات والشراء، السلة، والمفضلة (بدون متجر)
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
                      className={`p-3.5 rounded-lg border text-right transition-colors cursor-pointer flex flex-col justify-between ${
                        accountRole === 'seller'
                          ? 'border-gold bg-raised ring-2 ring-gold'
                          : 'border-line bg-raised hover:bg-hover'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className={`p-2 rounded-lg ${accountRole === 'seller' ? 'bg-gold text-on-gold font-semibold' : 'bg-raised text-ink-2'}`}>
                          <Store className="w-5 h-5" />
                        </div>
                        {accountRole === 'seller' && (
                          <span className="text-xs font-medium text-gold"> مفعّل</span>
                        )}
                      </div>
                      <div>
                        <div className="text-base font-semibold text-ink">تاجر (بائع)</div>
                        <div className="text-xs text-ink-2 mt-1 leading-snug">
                          متجر إلكتروني خاص بك، إضافة المنتجات، وإدارة المبيعات
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 bg-raised border border-line rounded-lg text-xs text-bad font-medium flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-bad shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Forgot Password Mode */}
              {authMode === 'forgot' ? (
                <form onSubmit={handleEmailAuth} className="space-y-4">
                  <div className="text-right space-y-1">
                    <h3 className="font-semibold text-sm text-ink">استعادة كلمة المرور وحسابك</h3>
                    <p className="text-xs text-ink-3">
                      أدخل بريدك الإلكتروني المسجل وسنرسل لك رابطاً مباشراً لتعيين كلمة مرور جديدة فوراً.
                    </p>
                  </div>

                  {resetEmailSent && (
                    <div className="p-3 bg-raised border border-line rounded-lg text-xs text-good font-medium flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-good shrink-0" />
                      <span>تم إرسال رابط استعادة كلمة المرور إلى بريدك الإلكتروني بنجاح</span>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-medium text-ink-2 mb-1">البريد الإلكتروني</label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-line font-medium focus:border-line text-left"
                        dir="ltr"
                      />
                      <Mail className="w-4 h-4 text-ink-3 absolute right-3 top-2.5 pointer-events-none" />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 font-medium rounded-lg text-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 bg-gold text-on-gold hover:bg-gold-hover"
                  >
                    <span>{loading ? 'جاري الإرسال...' : 'إرسال رابط إعادة التعيين'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setAuthMode('login')}
                      className="text-xs text-ink hover:underline font-medium"
                    >
                      العودة إلى تسجيل الدخول
                    </button>
                  </div>
                </form>
              ) : (
                <>
                  {/* Google Button */}
                  <button
                    type="button"
                    onClick={handleGoogleAuth}
                    disabled={loading}
                    className="w-full py-3 bg-surface border-2 border-line hover:border-line text-ink hover:bg-raised rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-50"
                  >
                    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.03 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                      />
                    </svg>
                    <span>المتابعة بنقرة واحدة عبر Google كـ ({accountRole === 'seller' ? 'تاجر • متجر خاص' : 'عميل • تصفح وشراء'})</span>
                  </button>

                  {/* Divider */}
                  <div className="relative text-center my-2">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-line"></div>
                    </div>
                    <span className="relative bg-surface px-3 text-xs text-ink-2 font-medium">
                      أو كتابة البريد الإلكتروني وكلمة المرور
                    </span>
                  </div>

                  {/* Email Form */}
                  <form onSubmit={handleEmailAuth} className="space-y-3">
                    {authMode === 'register' && (
                      <>
                        <div>
                          <label className="block text-xs font-medium text-ink mb-1">الاسم الكامل</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={displayName}
                              onChange={(e) => setDisplayName(e.target.value)}
                              placeholder="مثال: سعيد بن أحمد"
                              className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3 font-medium focus:border-line"
                            />
                            <User className="w-4 h-4 text-ink-3 absolute right-3 top-2.5 pointer-events-none" />
                          </div>
                        </div>

                        {/* إظهار بيانات المتجر والسجل للبائع فقط */}
                        {accountRole === 'seller' && (
                          <>
                            <div>
                              <label className="block text-xs font-medium text-ink mb-1">
                                اسم المتجر الخاص / المشروع
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={storeName}
                                  onChange={(e) => setStoreName(e.target.value)}
                                  placeholder="مثال: لبان ظفار الفاخر"
                                  className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3 font-medium focus:border-line"
                                />
                                <Store className="w-4 h-4 text-gold absolute right-3 top-2.5 pointer-events-none" />
                              </div>
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-ink mb-1">
                                رقم الهاتف العُماني (يبدأ بـ 9 أو 7)
                              </label>
                              <div className="relative">
                                <input
                                  type="tel"
                                  value={phone}
                                  onChange={(e) => {
                                    setPhone(e.target.value);
                                    setPhoneError(null);
                                  }}
                                  placeholder="94842840"
                                  className={`w-full pr-9 pl-3 py-2 text-xs rounded-lg border ${
                                    phoneError ? 'border-bad' : 'border-line'
                                  } bg-surface text-ink placeholder:text-ink-3 font-medium focus:border-line text-left tabular-nums`}
                                  dir="ltr"
                                />
                                <Phone className="w-4 h-4 text-ink-3 absolute right-3 top-2.5 pointer-events-none" />
                              </div>
                              {phoneError && (
                                <p className="text-xs text-bad font-medium mt-1">{phoneError}</p>
                              )}
                            </div>

                            <div>
                              <label className="block text-xs font-medium text-ink mb-1">
                                رقم السجل التجاري (CR) أو بطاقة ريادة (اختياري)
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={crNumber}
                                  onChange={(e) => {
                                    setCrNumber(e.target.value);
                                    setCrError(null);
                                  }}
                                  placeholder="مثال: 1428590 أو OM-RIYADA-XXXX"
                                  className={`w-full pr-9 pl-3 py-2 text-xs rounded-lg border ${
                                    crError ? 'border-bad' : 'border-line'
                                  } bg-surface text-ink placeholder:text-ink-3 font-medium focus:border-line text-left tabular-nums`}
                                  dir="ltr"
                                />
                                <Building className="w-4 h-4 text-ink-3 absolute right-3 top-2.5 pointer-events-none" />
                              </div>
                              {crError && (
                                <p className="text-xs text-bad font-medium mt-1">{crError}</p>
                              )}
                            </div>
                          </>
                        )}
                      </>
                    )}

                    <div>
                      <label className="block text-xs font-medium text-ink mb-1">البريد الإلكتروني</label>
                      <div className="relative">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="name@example.com"
                          className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3 font-medium focus:border-line text-left"
                          dir="ltr"
                        />
                        <Mail className="w-4 h-4 text-ink-3 absolute right-3 top-2.5 pointer-events-none" />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-medium text-ink">كلمة المرور</label>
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
                          className="w-full pr-9 pl-3 py-2 text-xs rounded-lg border border-line bg-surface text-ink placeholder:text-ink-3 font-medium focus:border-line text-left tabular-nums"
                          dir="ltr"
                        />
                        <Lock className="w-4 h-4 text-ink-3 absolute right-3 top-2.5 pointer-events-none" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full mt-2 py-3 font-medium rounded-lg text-xs transition-colors cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2 bg-gold text-on-gold hover:bg-gold-hover"
                    >
                      <span>
                        {loading
                          ? 'جاري التحقق...'
                          : authMode === 'register'
                          ? 'إنشاء الحساب والمتابعة'
                          : 'تسجيل الدخول'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                </>
              )}

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
