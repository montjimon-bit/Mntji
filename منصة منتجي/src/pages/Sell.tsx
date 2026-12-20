import { Navigate } from 'react-router-dom';
import { StoreForm } from '../components/StoreForm';
import { Container, Spinner } from '../components/ui';
import { useAuth } from '../lib/auth';
import { useLang } from '../lib/i18n';

export default function Sell() {
  const { tr } = useLang();
  const { user, store, ready, openAuth } = useAuth();
  if (user && !ready) return <Spinner />;
  if (store) return <Navigate to="/dashboard" replace />;

  return (
    <Container className="grid gap-12 py-14 md:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
      <div>
        <h1 className="font-display text-4xl text-petrol md:text-5xl">{tr('افتح متجرك على منتجي', 'Open your store on Montaji')}</h1>
        <p className="mt-4 text-lg text-muted">{tr('مجاناً، وبدون خبرة تقنية. أضف منتجاتك، واستقبل الطلبات والدفع، وتابع مبيعاتك من جوالك.', 'Free, no tech skills needed. List products, take orders and payments, and track sales from your phone.')}</p>
        <ul className="mt-8 flex flex-col gap-3 text-ink">
          <li className="border-s-2 border-gold ps-3">{tr('الطلب يوصلك مباشرة على واتساب متجرك.', 'Orders reach your store WhatsApp directly.')}</li>
          <li className="border-s-2 border-gold ps-3">{tr('الدفع بالبطاقة يتم عبر ثواني بأمان.', 'Card payments run securely through Thawani.')}</li>
          <li className="border-s-2 border-gold ps-3">{tr('عوني يساعدك تكتب وصف منتجك.', 'Awni helps you write product descriptions.')}</li>
        </ul>
      </div>
      <div className="card p-6 md:p-8">
        {user ? (
          <>
            <h2 className="mb-6 text-xl font-semibold text-petrol">{tr('بيانات المتجر', 'Store details')}</h2>
            <StoreForm />
          </>
        ) : (
          <div className="flex flex-col items-start gap-4">
            <h2 className="text-xl font-semibold text-petrol">{tr('الخطوة الأولى: سجّل دخولك', 'Step one: sign in')}</h2>
            <p className="text-muted">{tr('نحتاج حساب عشان نربط المتجر فيك وتقدر تديره من أي جهاز.', 'An account ties the store to you so you can run it from any device.')}</p>
            <button className="btn btn-primary" onClick={openAuth}>{tr('دخول أو حساب جديد', 'Sign in or sign up')}</button>
          </div>
        )}
      </div>
    </Container>
  );
}
