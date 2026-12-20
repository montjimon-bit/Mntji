import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CATEGORIES, GOVERNORATES } from '../../shared/config';
import { ProductCard } from '../components/ProductCard';
import { Container, Empty, Notice, PageHead, Spinner } from '../components/ui';
import { listProducts, useAsync } from '../lib/data';
import { errorText, useLang } from '../lib/i18n';

export default function Market() {
  const { tr, lang } = useLang();
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const cat = params.get('cat') ?? '';
  const gov = params.get('gov') ?? '';
  const sort = params.get('sort') ?? 'new';
  const { data, loading, error } = useAsync(() => listProducts(), []);

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params);
    if (v) next.set(k, v); else next.delete(k);
    setParams(next, { replace: true });
  };

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = (data ?? []).filter(
      (p) =>
        (!cat || p.category === cat) &&
        (!gov || p.governorate === gov) &&
        (!needle || `${p.name} ${p.storeName} ${p.description}`.toLowerCase().includes(needle)),
    );
    if (sort === 'low') list.sort((a, b) => a.price - b.price);
    if (sort === 'high') list.sort((a, b) => b.price - a.price);
    return list;
  }, [data, q, cat, gov, sort]);

  return (
    <Container className="py-10">
      <PageHead title={tr('السوق', 'Market')} />
      <div className="mb-8 grid gap-3 md:grid-cols-[minmax(0,2fr)_repeat(3,minmax(0,1fr))]">
        <input
          type="search"
          className="field"
          placeholder={tr('ابحث عن منتج أو متجر', 'Search products or stores')}
          aria-label={tr('بحث', 'Search')}
          value={q}
          onChange={(e) => set('q', e.target.value)}
        />
        <select className="field" aria-label={tr('القسم', 'Category')} value={cat} onChange={(e) => set('cat', e.target.value)}>
          <option value="">{tr('كل الأقسام', 'All categories')}</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c[lang]}</option>)}
        </select>
        <select className="field" aria-label={tr('المحافظة', 'Governorate')} value={gov} onChange={(e) => set('gov', e.target.value)}>
          <option value="">{tr('كل المحافظات', 'All governorates')}</option>
          {GOVERNORATES.map((g) => <option key={g.id} value={g.id}>{g[lang]}</option>)}
        </select>
        <select className="field" aria-label={tr('الترتيب', 'Sort')} value={sort} onChange={(e) => set('sort', e.target.value)}>
          <option value="new">{tr('الأحدث', 'Newest')}</option>
          <option value="low">{tr('السعر: من الأقل', 'Price: low to high')}</option>
          <option value="high">{tr('السعر: من الأعلى', 'Price: high to low')}</option>
        </select>
      </div>
      {loading ? (
        <Spinner />
      ) : error ? (
        <Notice tone="error">{errorText(String((error as any)?.code ?? ''), tr)}</Notice>
      ) : shown.length === 0 ? (
        <Empty title={tr('ما لقينا منتجات بهذا البحث', 'No products match')} />
      ) : (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:gap-x-6 md:grid-cols-3 lg:grid-cols-4">
          {shown.map((p) => <ProductCard key={p.id} p={p} />)}
        </div>
      )}
    </Container>
  );
}
