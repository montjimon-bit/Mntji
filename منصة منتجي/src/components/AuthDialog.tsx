import { X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useAuth } from '../lib/auth';
import { useLang } from '../lib/i18n';
import { Label, Notice } from './ui';

type Mode = 'in' | 'up' | 'reset';

function authError(code: string, tr: (a: string, e: string) => string) {
  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found'))
    return tr('البريد أو كلمة المرور غير صحيحة.', 'Wrong email or password.');
  if (code.includes('email-already-in-use')) return tr('هذا البريد مسجّل من قبل. جرّب تسجيل الدخول.', 'This email is already registered.');
  if (code.includes('weak-password')) return tr('كلمة المرور قصيرة. استخدم 8 أحرف على الأقل.', 'Use at least 8 characters.');
  if (code.includes('too-many-requests')) return tr('محاولات كثيرة. انتظر قليلاً.', 'Too many attempts. Wait a bit.');
  if (code.includes('popup-closed')) return '';
  return tr('تعذّر الدخول. حاول مرة ثانية.', "Couldn't sign in. Try again.");
}

export function AuthDialog() {
  const { dialogOpen, closeAuth, google, emailSignIn, emailSignUp, reset } = useAuth();
  const { tr } = useLang();
  const ref = useRef<HTMLDialogElement>(null);
  const [mode, setMode] = useState<Mode>('in');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);

  useEffect(() => {
    const d = ref.current!;
    if (dialogOpen && !d.open) { setMsg(null); d.showModal(); }
    if (!dialogOpen && d.open) d.close();
  }, [dialogOpen]);

  async function run(fn: () => Promise<void>, okText?: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (okText) setMsg({ tone: 'ok', text: okText });
    } catch (e: any) {
      const text = authError(String(e?.code || ''), tr);
      if (text) setMsg({ tone: 'error', text });
    } finally {
      setBusy(false);
    }
  }

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const email = String(f.get('email')).trim();
    const password = String(f.get('password') || '');
    if (mode === 'reset') return run(() => reset(email), tr('أرسلنا رابط تغيير كلمة المرور إلى بريدك.', 'We sent a reset link to your email.'));
    if (mode === 'up') {
      if (password.length < 8) return setMsg({ tone: 'error', text: tr('استخدم 8 أحرف على الأقل.', 'Use at least 8 characters.') });
      return run(() => emailSignUp(String(f.get('name')).trim(), email, password));
    }
    return run(() => emailSignIn(email, password));
  }

  const title = { in: tr('تسجيل الدخول', 'Sign in'), up: tr('حساب جديد', 'Create account'), reset: tr('نسيت كلمة المرور', 'Reset password') }[mode];

  return (
    <dialog
      ref={ref}
      onClose={closeAuth}
      aria-labelledby="auth-title"
      className="m-auto w-[min(440px,calc(100vw-2rem))] rounded-[var(--radius-card)] border border-line bg-paper p-0 text-ink backdrop:bg-petrol-deep/50"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 id="auth-title" className="font-display text-2xl text-petrol">{title}</h2>
          <button className="rounded-lg p-1.5 text-muted hover:text-ink" onClick={closeAuth} aria-label={tr('إغلاق', 'Close')}>
            <X size={20} aria-hidden />
          </button>
        </div>

        {mode !== 'reset' && (
          <>
            <button className="btn btn-ghost w-full" disabled={busy} onClick={() => run(google)}>
              {tr('المتابعة بحساب Google', 'Continue with Google')}
            </button>
            <div className="my-4 flex items-center gap-3 text-sm text-muted">
              <span className="h-px flex-1 bg-line" />{tr('أو بالبريد', 'or with email')}<span className="h-px flex-1 bg-line" />
            </div>
          </>
        )}

        <form onSubmit={submit} className="flex flex-col gap-4">
          {mode === 'up' && (
            <div>
              <Label htmlFor="a-name">{tr('الاسم', 'Name')}</Label>
              <input id="a-name" name="name" className="field" required minLength={2} maxLength={80} autoComplete="name" />
            </div>
          )}
          <div>
            <Label htmlFor="a-email">{tr('البريد الإلكتروني', 'Email')}</Label>
            <input id="a-email" name="email" type="email" dir="ltr" className="field" required autoComplete="email" />
          </div>
          {mode !== 'reset' && (
            <div>
              <Label htmlFor="a-pass">{tr('كلمة المرور', 'Password')}</Label>
              <input id="a-pass" name="password" type="password" dir="ltr" className="field" required autoComplete={mode === 'up' ? 'new-password' : 'current-password'} />
            </div>
          )}
          {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
          <button className="btn btn-primary" disabled={busy}>{busy ? tr('لحظة...', 'One moment...') : title}</button>
        </form>

        <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
          {mode === 'in' ? (
            <>
              <button className="text-petrol underline-offset-4 hover:underline" onClick={() => setMode('up')}>{tr('ما عندك حساب؟ سجّل', 'No account? Sign up')}</button>
              <button className="text-muted underline-offset-4 hover:underline" onClick={() => setMode('reset')}>{tr('نسيت كلمة المرور', 'Forgot password')}</button>
            </>
          ) : (
            <button className="text-petrol underline-offset-4 hover:underline" onClick={() => setMode('in')}>{tr('رجوع لتسجيل الدخول', 'Back to sign in')}</button>
          )}
        </div>
      </div>
    </dialog>
  );
}
