import { doc, writeBatch } from 'firebase/firestore';
import { Link } from 'react-router-dom';
import type { Product } from '../../../shared/types';
import { db } from '../../lib/firebase';
import { useLang } from '../../lib/i18n';

export default function ProductsTab({ products }: { products: Product[] }) {
  const { tr, money } = useLang();

  async function remove(p: Product) {
    if (!window.confirm(tr(`حذف "${p.name}"؟`, `Delete "${p.name}"?`))) return;
    const b = writeBatch(db);
    b.delete(doc(db, 'products', p.id, 'media', 'full'));
    b.delete(doc(db, 'products', p.id));
    await b.commit();
  }

  return (
    <div>
      <div className="mb-5 flex justify-end">
        <Link to="/dashboard/products/new" className="btn btn-primary">{tr('أضف منتج', 'Add product')}</Link>
      </div>
      <ul className="flex flex-col gap-3">
        {products.map((p) => (
          <li key={p.id} className="card flex flex-wrap items-center gap-4 p-3">
            <img src={p.thumb} alt="" className="size-16 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 font-medium">{p.name}</p>
              <p className="text-sm text-muted">
                {money(p.price)}، {tr('المتوفر', 'stock')} {p.stock}
                {!p.active && <span className="ms-2 text-danger">{tr('مخفي', 'Hidden')}</span>}
              </p>
            </div>
            <Link to={`/dashboard/products/${p.id}`} className="btn btn-ghost">{tr('تعديل', 'Edit')}</Link>
            <button className="btn btn-ghost text-danger" onClick={() => remove(p)}>{tr('حذف', 'Delete')}</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
