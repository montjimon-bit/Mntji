import React, { useState } from 'react';
import { Heart, ShoppingBag, Trash2, ShieldCheck, Star, MapPin, CheckCircle2, X } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { Product } from '../data/mockData';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { getProductRating } from '../data/mockReviews';
import { PageHeader } from '../components/PageHeader';
import { ProductCard } from '../components/ProductCard';

interface WishlistViewProps {
  onNavigate: (view: string) => void;
}

export const WishlistView: React.FC<WishlistViewProps> = ({ onNavigate }) => {
  const { wishlist, clearWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [addAllSuccess, setAddAllSuccess] = useState(false);

  const totalValue = wishlist.reduce((acc, curr) => acc + (curr.price || 0), 0);

  const openProduct = (product: Product) => {
    if (product.pricing !== 'quote') return setSelectedProduct(product);
    window.history.replaceState({}, '', `${window.location.pathname}?product=${encodeURIComponent(product.id)}`);
    onNavigate('services.html');
  };

  const handleAddAllToCart = () => {
    wishlist.forEach((prod) => addToCart(prod, 1));
    setAddAllSuccess(true);
    setTimeout(() => setAddAllSuccess(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <PageHeader title="المفضلة" text="منتجات حفظتها لترجع لها لاحقاً" />

      {/* Action and Summary Bar */}
      {wishlist.length > 0 && (
        <div className="border-b border-line pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-ink">
                لديك <strong className="text-bad font-semibold">{wishlist.length}</strong> منتجات في قائمة الأمنيات
              </span>
            </div>
            <span className="text-ink-2 hidden sm:inline">|</span>
            <div className="text-xs text-ink-2">
              القيمة التقديرية: <strong className="text-ink font-semibold">{totalValue.toFixed(3)} ر.ع.</strong>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              onClick={handleAddAllToCart}
              className="px-4 py-2 font-medium text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
            >
              <ShoppingBag className="w-4 h-4 text-gold" />
              <span>إضافة الكل إلى السلة</span>
            </button>

            <button
              onClick={clearWishlist}
              className="px-3 py-2 bg-raised hover:bg-hover text-ink-2 hover:text-bad font-medium text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>إفراغ القائمة</span>
            </button>
          </div>
        </div>
      )}

      {/* Added all success alert */}
      {addAllSuccess && (
        <div className="p-4 bg-raised border border-line rounded-lg text-good text-xs sm:text-sm font-medium flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-good" />
            <span>تمت إضافة جميع منتجات قائمة أمنياتك إلى سلة التسوق بنجاح</span>
          </div>
          <button
            onClick={() => onNavigate('cart.html')}
            className="px-3 py-1 rounded-lg transition-colors cursor-pointer text-xs bg-gold text-on-gold hover:bg-gold-hover"
          >
            الانتقال للسلة
          </button>
        </div>
      )}

      {/* Empty State */}
      {wishlist.length === 0 ? (
        <div className="bg-surface rounded-xl p-12 sm:p-16 text-center border border-line space-y-4 max-w-2xl mx-auto">
          <div className="w-20 h-20 rounded-full bg-raised text-bad border border-line flex items-center justify-center mx-auto">
            <Heart className="w-10 h-10" />
          </div>

          <h2 className="text-xl sm:text-2xl font-semibold text-ink">
            قائمة أمنياتك فارغة حالياً
          </h2>

          <p className="text-xs sm:text-sm text-ink-3 max-w-md mx-auto leading-relaxed">
            تصفّح السوق واضغط على القلب لحفظ المنتجات هنا.
          </p>

          <div className="pt-2">
            <button
              onClick={() => onNavigate('marketplace.html')}
              className="px-6 py-3 font-medium text-xs sm:text-sm rounded-lg transition-colors transform cursor-pointer inline-flex items-center gap-2 bg-gold text-on-gold hover:bg-gold-hover"
            >
              <ShoppingBag className="w-4 h-4 text-gold" />
              <span>تصفح سوق المنتجات العمانية الآن</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 sm:gap-x-8 gap-y-12">
          {wishlist.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onOpen={() => openProduct(product)}
              onAdd={() => addToCart(product, 1)}
            />
          ))}
        </div>
      )}

      {/* Product Quick Detail Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 p-4 overflow-y-auto">
          <div className="bg-surface rounded-xl max-w-2xl w-full p-6 sm:p-8 shadow-pop relative border border-line animate-in fade-in my-8">
            <button
              onClick={() => setSelectedProduct(null)}
              className="absolute end-6 top-6 text-ink-3 hover:text-ink-2 p-1.5 rounded-full hover:bg-raised cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start text-start">
              <div className="aspect-square rounded-lg overflow-hidden bg-raised">
                <img
                  src={selectedProduct.image}
                  alt={selectedProduct.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-4">
                <div>
                  <span className="text-xs bg-raised text-ink font-medium px-2.5 py-1 rounded-md">
                    {selectedProduct.category}
                  </span>
                  <h2 className="text-xl font-semibold text-ink mt-2">
                    {selectedProduct.title}
                  </h2>
                </div>

                <div className="flex items-center gap-3 text-xs text-ink-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gold" />
                    {selectedProduct.governorate}
                  </span>
                  {PLATFORM_CONFIG.showRatings && (
                    <span className="flex items-center gap-1 text-gold font-medium">
                      <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                      {getProductRating(selectedProduct).avg}
                    </span>
                  )}
                </div>

                <p className="text-xs text-ink-2 leading-relaxed">
                  {selectedProduct.description}
                </p>

                <div className="bg-raised p-3 rounded-lg border border-line space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-ink-3">التاجر / الأسرة المنتجة:</span>
                    <span className="font-medium text-ink">{selectedProduct.seller.name}</span>
                  </div>
                  {PLATFORM_CONFIG.showRatings && selectedProduct.seller.isRiyadaCertified && (
                    <div className="flex items-center gap-1 text-good font-medium pt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-good" />
                      <span>حامل بطاقة ريادة</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex items-center justify-between">
                  <div>
                    <span className="text-xs text-ink-3 block font-medium">السعر شامل الضريبة</span>
                    <span className="text-2xl font-semibold text-ink">
                      {selectedProduct.price.toFixed(3)} <span className="text-sm">ر.ع.</span>
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      addToCart(selectedProduct, 1);
                      setSelectedProduct(null);
                    }}
                    className="px-5 py-2.5 font-medium text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer bg-gold text-on-gold hover:bg-gold-hover"
                  >
                    <ShoppingBag className="w-4 h-4 text-gold" />
                    <span>أضف إلى السلة</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
