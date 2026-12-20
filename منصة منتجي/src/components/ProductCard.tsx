import { Link } from 'react-router-dom';
import type { Product } from '../../shared/types';
import { useLang } from '../lib/i18n';

export function ProductCard({ p }: { p: Product }) {
  const { money, gov, tr } = useLang();
  return (
    <Link to={`/p/${p.id}`} className="group flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[22px] bg-gold-soft">
        {p.thumb && <img src={p.thumb} alt={p.name} loading="lazy" className="size-full object-cover" />}
        <span className="absolute bottom-3 start-3 rounded-full bg-paper/95 px-3 py-1 text-sm font-semibold text-ink tabular-nums">{money(p.price)}</span>
        {p.stock === 0 && <span className="absolute top-3 start-3 rounded-full bg-ink px-3 py-1 text-xs text-paper">{tr('نفدت الكمية', 'Sold out')}</span>}
      </div>
      <h3 className="mt-3 line-clamp-2 font-semibold text-ink underline-offset-4 group-hover:underline">{p.name}</h3>
      <p className="mt-0.5 text-sm text-muted">{p.storeName}، {gov(p.governorate)}</p>
    </Link>
  );
}
