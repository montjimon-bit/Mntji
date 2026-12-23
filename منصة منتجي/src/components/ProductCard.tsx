import React from 'react';
import { Heart, Share2, Star, Trash2 } from 'lucide-react';
import type { Product } from '../data/mockData';
import { getProductRating, type RatingsMap } from '../data/mockReviews';
import { useWishlist } from '../context/WishlistContext';
import { useLanguage } from '../context/LanguageContext';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { tilt } from '../utils/tilt';

interface ProductCardProps {
  product: Product;
  onOpen: () => void;
  onAdd: (e: React.MouseEvent) => void;
  inCart?: number;
  ratings?: RatingsMap;
  hasPurchased?: boolean;
  onOpenSeller?: (e: React.MouseEvent) => void;
  onReview?: (e: React.MouseEvent) => void;
  onShare?: (e: React.MouseEvent) => void;
  onDelete?: (e: React.MouseEvent) => void;
}

const iconButton =
  'w-9 h-9 rounded-lg bg-page/75 text-ink-2 hover:text-ink hover:bg-page flex items-center justify-center transition-colors cursor-pointer';

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onOpen,
  onAdd,
  inCart = 0,
  ratings,
  hasPurchased,
  onOpenSeller,
  onReview,
  onShare,
  onDelete,
}) => {
  const { lang, t } = useLanguage();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const rating = getProductRating(product, ratings);
  const stock = Number(product.stock) || 0;
  const soldOut = stock <= 0;
  const atMax = !soldOut && inCart >= stock;
  const quote = product.pricing === 'quote';
  const saved = isInWishlist(product.id);

  return (
    <article className="flex flex-col min-w-0">
      <div className="relative">
        <button
          type="button"
          onClick={onOpen}
          {...tilt}
          className="tilt relative block w-full aspect-square overflow-hidden rounded-xl bg-raised cursor-pointer"
          aria-label={product.title}
        >
          <img
            src={product.image}
            alt=""
            loading="lazy"
            className={`w-full h-full object-cover ${soldOut ? 'grayscale opacity-60' : ''}`}
          />
        </button>

        <div className="absolute top-2 end-2 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => toggleWishlist(product)}
            className={iconButton}
            aria-pressed={saved}
            title={t('المفضلة', 'Wishlist')}
          >
            <Heart className={`w-4 h-4 ${saved ? 'fill-gold text-gold' : ''}`} strokeWidth={1.5} />
          </button>
          {onShare && (
            <button type="button" onClick={onShare} className={iconButton} title={t('مشاركة رابط المنتج', 'Share product link')}>
              <Share2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
          {onDelete && (
            <button type="button" onClick={onDelete} className={`${iconButton} text-bad`} title={t('حذف المنتج', 'Delete product')}>
              <Trash2 className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 pt-3 space-y-1">
        <p className="text-xs text-ink-3">{product.governorate}</p>
        <h3 className="text-sm font-medium text-ink leading-relaxed">
          <button type="button" onClick={onOpen} className="text-start line-clamp-2 hover:text-gold transition-colors cursor-pointer">
            {product.title}
          </button>
        </h3>
        {onOpenSeller ? (
          <button
            type="button"
            onClick={onOpenSeller}
            className="block max-w-full truncate text-start text-xs text-ink-2 underline decoration-line underline-offset-4 hover:text-ink cursor-pointer"
          >
            {product.seller.name}
          </button>
        ) : (
          <p className="text-xs text-ink-2 truncate">{product.seller.name}</p>
        )}

        {PLATFORM_CONFIG.showRatings && <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-3 pt-0.5">
          <span className="inline-flex items-center gap-1 text-ink-2 tabular-nums">
            <Star className="w-3.5 h-3.5 fill-gold text-gold" />
            {rating.avg}
          </span>
          {onReview && (
            <button type="button" onClick={onReview} className="hover:text-ink underline decoration-line underline-offset-4 cursor-pointer">
              {hasPurchased
                ? t('قيّم طلبك', 'Rate your order')
                : rating.count > 0
                ? t(`المراجعات (${rating.count})`, `Reviews (${rating.count})`)
                : t('اكتب مراجعة', 'Write a review')}
            </button>
          )}
          {!soldOut && stock <= 5 && <span className="text-gold">{t(`باقي ${stock} فقط`, `Only ${stock} left`)}</span>}
          {product.seller.isRiyadaCertified && <span>{t('بطاقة ريادة', 'Riyada card')}</span>}
        </div>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
        <p className="text-lg font-semibold text-gold tabular-nums whitespace-nowrap">
          {quote ? (
            <span className="text-sm">{t('السعر حسب الطلب', 'Price on request')}</span>
          ) : product.kind === 'course' && product.price === 0 ? (
            t('مجاناً', 'Free')
          ) : (
            <>
              {product.price.toFixed(3)}{' '}
              <span className="text-xs font-normal text-ink-3">
                {lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn}
              </span>
            </>
          )}
        </p>
        <button
          type="button"
          disabled={!quote && (soldOut || atMax)}
          onClick={quote ? onOpen : onAdd}
          className="h-9 px-3.5 rounded-lg border border-line text-xs font-medium text-ink hover:border-gold hover:text-gold transition-colors cursor-pointer disabled:text-ink-3 disabled:hover:border-line disabled:cursor-not-allowed"
        >
          {quote ? t('اطلب سعر', 'Get a price') : soldOut ? t('نفدت', 'Sold out') : atMax ? t('الحد الأقصى', 'Max') : t('أضف', 'Add')}
        </button>
      </div>
    </article>
  );
};
