import { doc, getDoc } from 'firebase/firestore';
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import type { Order } from '../../shared/types';
import { Container, Notice, Spinner } from '../components/ui';
import { api } from '../lib/api';
import { useCart } from '../lib/cart';
import { useAsync, withId } from '../lib/data';
import { db } from '../lib/firebase';
import { errorText, useLang } from '../lib/i18n';
import { whatsappToSeller } from '../lib/orderText';

interface Verify { status: 'placed' | 'paid' | 'failed' | 'awaiting_payment'; orderIds: string[]; total: number }

export default function CheckoutResult() {
  const { tr, money } = useLang();
  const [params] = useSearchParams();
  const id = params.get('c') ?? '';
  const cart = useCart();
  const { data, loading, error, reload } = useAsync(async () => {
    const v = await api<Verify>('payments/verify', { checkoutId: id });
    const orders = await Promise.all(v.orderIds.map(async (oid) => withId<Order>(await getDoc(doc(db, "orders", oid)))));
    return { ...v, orders };
  }, [id]);

  const ok = data?.status === 'placed' || data?.status === 'paid';
  useEffect(() => { if (ok) cart.clear(); }, [ok]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Spinner label={tr('نتأكد من طلبك...', 'Checking your order...')} />;
  if (error || !data) return <Container className="py-16"><Notice tone="error">{errorText(String((error as any)?.message), tr)}</Notice></Container>;

  return (
    <Container className="max-w-2xl py-14">
      {ok ? (
        <>
          <h1 className="font-display text-3xl text-petrol md:text-4xl">{tr('وصل طلبك، شكراً لك', 'Order received, thank you')}</h1>
          <p className="mt-3 text-muted">
            {data.status === 'paid' ? tr(`تم الدفع بنجاح: ${money(data.total)}.`, `Payment of ${money(data.total)} succeeded.`) : tr(`المبلغ ${money(data.total)} يُدفع عند الاستلام.`, `${money(data.total)} payable on delivery.`)}
          </p>
          <p className="mt-6">{tr('أرسل تفاصيل طلبك للبائع على واتساب عشان يتواصل معك بسرعة:', 'Send your order to the seller on WhatsApp so they can reach you quickly:')}</p>
          <ul className="mt-4 flex flex-col gap-3">
            {data.orders.map((o) => (
              <li key={o.id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                <span><span className="block font-semibold">{o.storeName}</span><span className="text-sm text-muted">{money(o.total)}</span></span>
                <a className="btn btn-gold" href={whatsappToSeller(o)} target="_blank" rel="noopener noreferrer">{tr('أرسل للبائع', 'Send to seller')}</a>
              </li>
            ))}
          </ul>
          <Link to="/orders" className="btn btn-ghost mt-8">{tr('تابع طلباتي', 'Track my orders')}</Link>
        </>
      ) : data.status === 'awaiting_payment' ? (
        <>
          <h1 className="font-display text-3xl text-petrol">{tr('ما اكتمل الدفع بعد', 'Payment not completed yet')}</h1>
          <p className="mt-3 text-muted">{tr('إذا دفعت للتو، انتظر لحظة وأعد التحقق.', 'If you just paid, wait a moment and check again.')}</p>
          <button className="btn btn-primary mt-6" onClick={reload}>{tr('أعد التحقق', 'Check again')}</button>
        </>
      ) : (
        <>
          <h1 className="font-display text-3xl text-danger">{tr('لم يتم الدفع', 'Payment failed')}</h1>
          <p className="mt-3 text-muted">{tr('ما انخصم منك شي وأُلغي الطلب. سلتك محفوظة وتقدر تحاول مرة ثانية.', 'Nothing was charged and the order was cancelled. Your cart is kept.')}</p>
          <Link to="/checkout" className="btn btn-primary mt-6">{tr('حاول مرة ثانية', 'Try again')}</Link>
        </>
      )}
    </Container>
  );
}
