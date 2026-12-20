import { Link } from 'react-router-dom';
import type { Product } from '../../shared/types';
import { useLang } from '../lib/i18n';

export function ProductCard({ p }: { p: Product }) {
  const { money, gov, tr } = useLang();
  return (
    <Link to={`/p/${p.id}`} className="card flex flex-col overflow-hidden transition-[border-color] duration-150 hover:border-gold">
      <div className="aspect-[4/3] overflow-hidden bg-gold-soft">
        {p.thumb && (
          <img
            src={p.thumb}
            alt={p.name}
            loading="lazy"
            className="size-full object-cover"
          />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <h3 className="line-clamp-2 font-semibold text-ink">{p.name}</h3>
        <p className="text-sm text-muted">
          {p.storeName}، {gov(p.governorate)}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="font-semibold text-petrol">{money(p.price)}</span>
          {p.stock === 0 && <span className="text-sm text-danger">{tr('نفدت الكمية', 'Sold out')}</span>}
        </div>
      </div>
    </Link>
  );
}
