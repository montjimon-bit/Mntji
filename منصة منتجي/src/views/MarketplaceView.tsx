import React, { useState, useMemo, useEffect } from 'react';
import {
  Search,
  ShoppingBag,
  ShieldCheck,
  Star,
  CheckCircle2,
  X,
  MapPin,
  Store,
  Award,
  Share2,
  ArrowRight,
  ArrowLeft,
} from 'lucide-react';
import { CATEGORIES, OMAN_GOVERNORATES, type ListingKind, type Product } from '../data/mockData';
import { kindOf } from '../utils/orders';
import { QuoteForm } from '../components/QuoteForm';
import { PLATFORM_CONFIG } from '../config/platformConfig';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { ProductReviewsSection } from '../components/ProductReviewsSection';
import { getProductRating, readSavedRatings, RATINGS_STORAGE_KEY, type RatingsMap } from '../data/mockReviews';
import { PageHeader } from '../components/PageHeader';
import { OmanMap } from '../components/OmanMap';
import { ProductCard } from '../components/ProductCard';

interface MarketplaceViewProps {
  kind: ListingKind;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onNavigate: (view: string) => void;
}

const LEGACY_KEYS_TO_CLEAN = ['montaji_ratings', 'ratingsMap', 'montaji_orders', 'montaji_cart'];

const CATEGORY_TRANSLATIONS: Record<string, string> = {
  'الكل': 'All',
  'منتجات عطرية وتراثية': 'Aromatic & Heritage',
  'أغذية ومنتجات طبيعية': 'Natural Foods & Honey',
  'حرف وفنون يدوية': 'Handicrafts & Arts',
  'تقنية وابتكار': 'Tech & Innovation',
  'عطور وبخور': 'Perfumes & Incense',
  'مشغولات يدوية وفخار': 'Pottery & Handcrafts',
  'تصميم وهوية': 'Design & Branding',
  'برمجة ومواقع': 'Programming & Websites',
  'تصوير ومونتاج': 'Photo & Video',
  'كتابة وترجمة': 'Writing & Translation',
  'تسويق': 'Marketing',
  'استشارات': 'Consulting',
  'صيانة ومنزل': 'Home & Repairs',
  'خدمات أخرى': 'Other services',
  'إدارة الأعمال والاستثمار': 'Business & Investment',
  'التسويق الرقمي والمبيعات': 'Digital Marketing & Sales',
  'الإدارة والمالية': 'Management & Finance',
  'تقنية وبرمجة': 'Tech & Programming',
  'حرف ومهارات': 'Crafts & Skills',
  'دورات أخرى': 'Other courses',
};

// أسماء قديمة محفوظة مع بعض المنتجات
const CATEGORY_ALIASES: Record<string, string> = {
  'حرف وفنون يدوية': 'مشغولات يدوية وفخار',
  'عطور وبخور': 'منتجات عطرية وتراثية',
};
const normalizeCategory = (category: string) => CATEGORY_ALIASES[category] || category;

const SUBCATEGORY_TRANSLATIONS: Record<string, string> = {
  'اللبان الظفاري والبخور الملكي': 'Dhofari Frankincense & Royal Incense',
  'عسل عماني مفحوص': 'Lab-Tested Omani Honey',
  'الحلوى العمانية التقليدية': 'Traditional Omani Halwa',
  'الفضيات وأدوات الضيافة': 'Silverware & Hospitality',
  'فخاريات بهلاء': 'Bahla Pottery',
  'الخناجر والفضيات العمانية': 'Omani Khanjars & Silverware',
};

// قراءة معرف المنتج من الرابط سواء كان ?product=id أو داخل #marketplace.html?product=id
const extractProductIdFromUrl = (): string | null => {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('product')) return searchParams.get('product');

    if (window.location.hash.includes('?')) {
      const hashQuery = window.location.hash.split('?')[1];
      const hashParams = new URLSearchParams(hashQuery);
      return hashParams.get('product');
    }
  } catch {
    // تجاهل أي خطأ في تحليل الرابط
  }
  return null;
};

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({ kind, onNavigate, onOpenAuth }) => {
  const { products, productsLoading, items, addToCart, cartCount, orders, deleteProduct } = useCart();
  const { isAdmin, user } = useAuth();
  const { lang, t } = useLanguage();

  const currencyLabel = lang === 'ar' ? PLATFORM_CONFIG.currencyAr : PLATFORM_CONFIG.currencyEn;
  const BackArrowIcon = lang === 'ar' ? ArrowRight : ArrowLeft;

  // تنظيف المفاتيح القديمة المتعارضة في المتصفح مرة واحدة لتوفير المساحة
  useEffect(() => {
    try {
      LEGACY_KEYS_TO_CLEAN.forEach((oldKey) => {
        if (localStorage.getItem(oldKey) !== null) {
          localStorage.removeItem(oldKey);
        }
      });
    } catch {
      // تجاهل
    }
  }, []);

  const [searchQuery, setSearchQuery] = useState(() => {
    return sessionStorage.getItem('montaji_search_query') || '';
  });
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('الكل');
  const [selectedGovernorate, setSelectedGovernorate] = useState<string>('الكل');
  const [onlyRiyada, setOnlyRiyada] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [detailQuantity, setDetailQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState<string | null>(null);

  // تحميل التقييمات المحفوظة من localStorage
  const [ratingsMap, setRatingsMap] = useState<RatingsMap>(readSavedRatings);

  const [reviewInitialRating, setReviewInitialRating] = useState<number>(5);
  const [autoOpenReviewForm, setAutoOpenReviewForm] = useState<boolean>(false);
  const [activeSellerStore, setActiveSellerStore] = useState<string | null>(null);

  // حفظ التقييمات تلقائياً في المتصفح عند أي تحديث
  useEffect(() => {
    try {
      localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(ratingsMap));
    } catch (e) {
      console.warn('تعذر حفظ التقييمات في المتصفح:', e);
    }
  }, [ratingsMap]);

  const getCartQuantity = (productId: string): number => {
    const found = items.find((i) => i.product.id === productId);
    return found ? found.quantity : 0;
  };

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    // إزالة ?product= من الرابط عند إغلاق النافذة
    if (window.location.search.includes('product=')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  };

  const openProductReview = (product: Product, initialRating = 5, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setReviewInitialRating(initialRating);
    setAutoOpenReviewForm(true);
    setSelectedProduct(product);
    setDetailQuantity(1);
  };

  const handleOpenSellerStore = (sellerName: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveSellerStore(sellerName);
    handleCloseProductModal();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // مشاركة رابط مباشر يفتح نفس المنتج عند المستلم
  const handleDirectShareProduct = async (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();

    const shareUrl = `${window.location.origin}/marketplace?product=${encodeURIComponent(product.id)}`;
    const shareText = `${product.title} — ${product.price.toFixed(3)} ${currencyLabel}\n${shareUrl}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: product.title,
          text: product.description,
          url: shareUrl,
        });
        return;
      } catch {
        // المتابعة للنسخ في الحافظة
      }
    }

    try {
      await navigator.clipboard.writeText(shareText);
      setAddedToast(
        t(`تم نسخ رابط "${product.title}" للمشاركة`, `Copied direct link for "${product.title}"`)
      );
      setTimeout(() => setAddedToast(null), 2500);
    } catch {
      window.open(`https://wa.me/?text=${encodeURIComponent(shareText)}`, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDeleteProduct = async (product: Product, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const confirmed = window.confirm(
      t(`هل أنت متأكد من حذف المنتج: "${product.title}"؟`, `Delete product "${product.title}"?`)
    );
    if (confirmed) {
      try {
        await deleteProduct(product.id);
        if (selectedProduct?.id === product.id) {
          handleCloseProductModal();
        }
        setAddedToast(t(`تم حذف "${product.title}" بنجاح`, `Deleted "${product.title}"`));
        setTimeout(() => setAddedToast(null), 2500);
      } catch (err) {
        console.error('Error deleting product:', err);
      }
    }
  };

  const matchesSearch = (product: Product) =>
    [product.title, product.description, product.seller.name].some((text) =>
      text.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const sections = [
    { kind: 'product', route: 'marketplace.html', label: t('المنتجات', 'Products') },
    { kind: 'service', route: 'services.html', label: t('الخدمات', 'Services') },
    { kind: 'course', route: 'training-courses.html', label: t('الدورات', 'Courses') },
  ] as const;

  const intro = {
    product: t('منتجات من أصحاب مشاريع عُمانيين، والتوصيل لكل المحافظات', 'Products from Omani small businesses, delivered to every governorate'),
    service: t('تصميم وبرمجة وتصوير وصيانة وغيرها، من عُمانيين يعملون لحسابهم', 'Design, code, photography, repairs and more from Omani freelancers'),
    course: t('دورات يقدمها أصحاب خبرة عُمانيون، بعد مراجعة إدارة منتجي', 'Courses from Omani practitioners, reviewed by Montaji'),
  }[kind];

  // التصنيفات الفرعية من المنتجات نفسها، فلا يظهر خيار بلا نتائج
  const subCategories = useMemo(
    () => [
      ...new Set(
        products
          .filter((p) => kindOf(p) === kind)
          .filter((p) => selectedCategory === 'الكل' || normalizeCategory(p.category) === selectedCategory)
          .map((p) => p.subCategory)
          .filter((sub): sub is string => Boolean(sub))
      ),
    ],
    [products, kind, selectedCategory]
  );

  const handleRatingUpdated = (productId: string, avg: number, count: number) => {
    setRatingsMap((prev) => ({
      ...prev,
      [productId]: { avg: Number(avg.toFixed(1)), count },
    }));
  };

  // فتح المنتج تلقائياً إذا تم الدخول عبر رابط مشاركة (?product=...)
  useEffect(() => {
    const initialQuery = sessionStorage.getItem('montaji_search_query');
    if (initialQuery) {
      setSearchQuery(initialQuery);
      sessionStorage.removeItem('montaji_search_query');
    }

    const sharedProductId = extractProductIdFromUrl();
    if (sharedProductId && products.length > 0) {
      const found = products.find((p) => p.id === sharedProductId);
      if (found) {
        setSelectedProduct(found);
        setDetailQuantity(1);
        setAutoOpenReviewForm(false);
      }
    }

    const handleCustomSearch = (e: any) => {
      if (e.detail?.query !== undefined) {
        setSearchQuery(e.detail.query);
      }
      if (e.detail?.productId) {
        const found = products.find((p) => p.id === e.detail.productId);
        if (found) {
          setSelectedProduct(found);
          setDetailQuantity(1);
        }
      }
    };

    window.addEventListener('montaji-search', handleCustomSearch);
    return () => window.removeEventListener('montaji-search', handleCustomSearch);
  }, [products]);

  const categories = ['الكل', ...CATEGORIES[kind]];

  const translateCategory = (cat: string) =>
    lang === 'ar' ? cat : CATEGORY_TRANSLATIONS[cat] || cat;

  const translateSubCategory = (sub: string) =>
    lang === 'ar' ? sub : SUBCATEGORY_TRANSLATIONS[sub] || sub;

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        // متجر البائع يعرض كل ما يقدمه، والسوق يعرض القسم المفتوح
        const matchSellerStore = activeSellerStore
          ? product.seller.name === activeSellerStore
          : kindOf(product) === kind;

        const matchSearch = matchesSearch(product);

        const matchCategory =
          selectedCategory === 'الكل' || normalizeCategory(product.category) === selectedCategory;

        const matchSubCategory =
          selectedSubCategory === 'الكل' || product.subCategory === selectedSubCategory;

        const matchGovernorate =
          selectedGovernorate === 'الكل' || product.governorate === selectedGovernorate;

        const matchRiyada = !onlyRiyada || product.seller.isRiyadaCertified;

        return (
          matchSellerStore &&
          matchSearch &&
          matchCategory &&
          matchSubCategory &&
          matchGovernorate &&
          matchRiyada
        );
      })
      .sort((a, b) => {
        const ratingA = getProductRating(a, ratingsMap).avg;
        const ratingB = getProductRating(b, ratingsMap).avg;
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        if (sortBy === 'rating') return ratingB - ratingA;
        return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
      });
  }, [
    kind,
    activeSellerStore,
    searchQuery,
    selectedCategory,
    selectedSubCategory,
    selectedGovernorate,
    onlyRiyada,
    sortBy,
    products,
    ratingsMap,
  ]);

  const activeSellerStats = useMemo(() => {
    if (!activeSellerStore) return null;
    const sellerItems = products.filter((p) => p.seller.name === activeSellerStore);
    if (sellerItems.length === 0) return null;
    const avgRating =
      sellerItems.reduce((sum, p) => sum + getProductRating(p, ratingsMap).avg, 0) /
      sellerItems.length;
    return {
      name: activeSellerStore,
      governorate: sellerItems[0].governorate,
      isRiyada: sellerItems[0].seller.isRiyadaCertified,
      rating: avgRating.toFixed(1),
      count: sellerItems.length,
    };
  }, [activeSellerStore, products, ratingsMap]);

  const handleAddToCart = (product: Product, quantity = 1, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    const stock = Number(product.stock) || 0;
    const inCart = getCartQuantity(product.id);
    if (stock <= 0 || inCart >= stock) return;

    addToCart(product, quantity);
    setAddedToast(t(`تمت إضافة "${product.title}" إلى السلة`, `Added "${product.title}" to cart`));
    setTimeout(() => setAddedToast(null), 2500);
  };

  const currentSelectedProduct = useMemo(() => {
    if (!selectedProduct) return null;
    return products.find((p) => p.id === selectedProduct.id) || selectedProduct;
  }, [selectedProduct, products]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {addedToast && (
        <div className="fixed bottom-24 end-6 z-50 px-5 py-3 rounded-lg flex items-center gap-2 text-sm font-medium animate-in fade-in bg-gold text-on-gold hover:bg-gold-hover">
          <CheckCircle2 className="w-5 h-5 text-gold shrink-0" />
          <span>{addedToast}</span>
        </div>
      )}

      {/* واجهة متجر التاجر المستقل */}
      {activeSellerStats ? (
        <div className="rounded-xl p-7 sm:p-9 text-ink border border-line space-y-4 bg-surface">
          <button
            type="button"
            onClick={() => setActiveSellerStore(null)}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-raised hover:bg-hover text-gold text-xs font-medium transition-colors cursor-pointer"
          >
            <BackArrowIcon className="w-4 h-4" />
            <span>{t('العودة إلى جميع المتاجر والمنتجات', 'Back to All Stores & Products')}</span>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg bg-raised border border-line flex items-center justify-center text-gold">
                <Store className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-semibold">{activeSellerStats.name}</h1>
                  {PLATFORM_CONFIG.showRatings && activeSellerStats.isRiyada && (
                    <span className="inline-flex items-center gap-1 bg-raised border border-line px-2.5 py-0.5 rounded-md text-xs font-medium text-gold">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {t('بطاقة ريادة', 'Riyada card')}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-ink-2 mt-1 flex items-center gap-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-gold" />
                    {activeSellerStats.governorate}
                  </span>
                  {PLATFORM_CONFIG.showRatings && (<span className="flex items-center gap-1 text-gold font-medium">
                    <Star className="w-3.5 h-3.5 fill-gold" />
                    {activeSellerStats.rating}
                  </span>)}
                  <span>
                    {t(`(المعروض: ${activeSellerStats.count})`, `(${activeSellerStats.count} listed)`)}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          <PageHeader title={t('السوق', 'Market')} text={intro} />
          <nav aria-label={t('أقسام السوق', 'Market sections')} className="flex gap-6 sm:gap-10 border-b border-line">
            {sections.map((section) => (
              <button
                key={section.kind}
                type="button"
                aria-current={section.kind === kind ? 'page' : undefined}
                onClick={() => {
                  // البحث المكتوب ينتقل مع العميل للقسم الثاني
                  if (searchQuery) sessionStorage.setItem('montaji_search_query', searchQuery);
                  onNavigate(section.route);
                }}
                className={`-mb-px pb-3 border-b-2 text-lg transition-colors cursor-pointer ${
                  section.kind === kind ? 'border-gold text-ink' : 'border-transparent text-ink-2 hover:text-ink'
                }`}
              >
                {section.label}
                <span className="ms-2 text-xs text-ink-3 tabular-nums">
                  {products.filter((p) => kindOf(p) === section.kind && matchesSearch(p)).length}
                </span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Search and Filters Bar */}
      <div className="space-y-4 border-b border-line pb-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('ابحث بالاسم أو البائع', 'Search by name or seller')}
              className="w-full bg-raised border border-line rounded-lg px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-gold ps-10"
            />
            <Search className="w-4 h-4 text-ink-3 absolute start-3.5 top-3.5" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute end-3 top-3.5 text-ink-3 hover:text-ink-2 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedGovernorate}
              onChange={(e) => setSelectedGovernorate(e.target.value)}
              className="w-full bg-raised border border-line rounded-lg px-4 py-3 text-sm text-ink-2 focus:outline-hidden focus:ring-2 focus:ring-gold cursor-pointer"
            >
              <option value="الكل">{t('كل المحافظات (عُمان)', 'All Governorates (Oman)')}</option>
              {OMAN_GOVERNORATES.map((gov) => (
                <option key={gov} value={gov}>
                  {gov}
                </option>
              ))}
            </select>
          </div>

          {subCategories.length > 0 && <div className="md:col-span-3">
            <select
              value={selectedSubCategory}
              onChange={(e) => setSelectedSubCategory(e.target.value)}
              className="w-full bg-raised border border-line rounded-lg px-4 py-3 text-sm text-ink-2 focus:outline-hidden focus:ring-2 focus:ring-gold cursor-pointer"
            >
              <option value="الكل">{t('كل التصنيفات الفرعية', 'All Subcategories')}</option>
              {subCategories.map((sub) => (
                <option key={sub} value={sub}>
                  {translateSubCategory(sub)}
                </option>
              ))}
            </select>
          </div>}

          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-raised border border-line rounded-lg px-4 py-3 text-sm text-ink-2 focus:outline-hidden focus:ring-2 focus:ring-gold cursor-pointer"
            >
              <option value="featured">{t('الترتيب: المميز', 'Sort: Featured')}</option>
              <option value="price-asc">{t('السعر: تصاعدي', 'Price: Low to High')}</option>
              <option value="price-desc">{t('السعر: تنازلي', 'Price: High to Low')}</option>
              {PLATFORM_CONFIG.showRatings && (<option value="rating">{t('الأعلى تقييماً', 'Highest Rated')}</option>)}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 ">
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedSubCategory('الكل');
                }}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-raised text-gold border border-line'
                    : 'bg-raised text-ink-2 hover:bg-hover'
                }`}
              >
                {translateCategory(cat)}
              </button>
            ))}
          </div>

          {PLATFORM_CONFIG.showRatings && (<label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-ink-2 select-none">
            <input
              type="checkbox"
              checked={onlyRiyada}
              onChange={(e) => setOnlyRiyada(e.target.checked)}
              className="w-4 h-4 rounded text-ink focus:ring-gold border-line"
            />
            <span className="flex items-center gap-1 text-ink">
              <ShieldCheck className="w-4 h-4 text-gold" />
              {t('حاملو بطاقة ريادة فقط', 'Riyada Card Holders Only')}
            </span>
          </label>)}
        </div>
      </div>

      {/* الخريطة تصفّي المنتجات بجانبها مباشرة */}
      <div className={activeSellerStore ? '' : 'grid md:grid-cols-[18rem_minmax(0,1fr)] xl:grid-cols-[24rem_minmax(0,1fr)] gap-8 items-start'}>
      {!activeSellerStore && (
        <aside className="md:sticky md:top-20">
          <OmanMap products={products.filter((p) => kindOf(p) === kind)} selected={selectedGovernorate} onSelect={setSelectedGovernorate} />
        </aside>
      )}
      <div className="space-y-8 min-w-0">
      {/* Results Count & Cart quick trigger */}
      <div className="flex items-center justify-between text-xs text-ink-3">
        <div>
          {t('تم العثور على', 'Found')}{' '}
          <span className="font-medium text-ink">{filteredProducts.length}</span>{' '}
          {t('نتيجة', 'results')}
        </div>
        {cartCount > 0 && (
          <button
            onClick={() => onNavigate('cart.html')}
            className="flex items-center gap-1.5 text-ink font-medium hover:underline cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-gold" />
            <span>{t(`عرض السلة (${cartCount} عناصر)`, `View Cart (${cartCount} items)`)}</span>
          </button>
        )}
      </div>

      {/* Products Grid */}
      {productsLoading ? (
        <p role="status" className="py-12 text-center text-sm text-ink-2">{t('جارٍ تحميل السوق...', 'Loading the market...')}</p>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-surface rounded-xl p-12 text-center border border-line space-y-3">
          <div className="w-12 h-12 bg-raised text-ink-3 rounded-full flex items-center justify-center mx-auto">
            <Search className="w-6 h-6" />
          </div>
          <h3 className="font-medium text-ink text-lg">
            {products.some((p) => kindOf(p) === kind)
              ? t('ما في نتائج مطابقة', 'No matching results')
              : kind === 'service'
              ? t('ما في خدمات معروضة بعد', 'No services listed yet')
              : t('هذا القسم فاضي الآن', 'Nothing here yet')}
          </h3>
          <button
            onClick={() => {
              setSearchQuery('');
              setSelectedCategory('الكل');
              setSelectedSubCategory('الكل');
              setSelectedGovernorate('الكل');
              setOnlyRiyada(false);
              setActiveSellerStore(null);
            }}
            className="px-4 py-2 bg-raised text-ink font-medium rounded-lg text-xs hover:bg-hover transition-colors cursor-pointer"
          >
            {t('إعادة تعيين الفلاتر', 'Reset Filters')}
          </button>
          {selectedGovernorate !== 'الكل' && !products.some((p) => p.governorate === selectedGovernorate) && kind === 'product' && (
            <button
              type="button"
              onClick={() => {
                sessionStorage.setItem('montaji_store_name', '');
                onNavigate('register.html');
              }}
              className="block mx-auto h-11 px-5 rounded-lg bg-gold text-on-gold hover:bg-gold-hover text-sm font-medium transition-colors cursor-pointer"
            >
              {t('كن أول متجر من هنا', 'Be the first store from here')}
            </button>
          )}
        </div>
      ) : (
        <div className={`grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-12 ${activeSellerStore ? 'md:grid-cols-3' : 'xl:grid-cols-3'}`}>
          {filteredProducts.map((product) => {
            const hasPurchased = orders.some((o) => o.items && o.items.some((it) => it.id === product.id));
            const canDelete = isAdmin || (user && user.uid === product.sellerId);

            return (
              <ProductCard
                key={product.id}
                product={product}
                ratings={ratingsMap}
                inCart={getCartQuantity(product.id)}
                hasPurchased={hasPurchased}
                onOpen={() => {
                  setSelectedProduct(product);
                  setDetailQuantity(1);
                  setAutoOpenReviewForm(false);
                }}
                onAdd={(e) => handleAddToCart(product, 1, e)}
                onOpenSeller={(e) => handleOpenSellerStore(product.seller.name, e)}
                onReview={(e) => openProductReview(product, 5, e)}
                onShare={(e) => handleDirectShareProduct(product, e)}
                onDelete={canDelete ? (e) => handleDeleteProduct(product, e) : undefined}
              />
            );
          })}
        </div>
      )}

      </div>
      </div>

      {/* Product Details Modal */}
      {currentSelectedProduct && (() => {
        const modalStock = Number(currentSelectedProduct.stock) || 0;
        const modalInCart = getCartQuantity(currentSelectedProduct.id);
        const remainingAddable = Math.max(0, modalStock - modalInCart);
        const isModalOutOfStock = modalStock <= 0;

        return (
          <div
            onClick={handleCloseProductModal}
            className="fixed inset-0 z-50 flex items-center justify-center bg-page/70 p-3 sm:p-4 overflow-y-auto"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-surface rounded-xl max-w-4xl w-full p-6 sm:p-8 shadow-pop relative border border-line animate-in fade-in my-8 max-h-[92vh] overflow-y-auto"
            >
              <button
                onClick={handleCloseProductModal}
                className="sticky top-0 float-end text-ink-3 hover:text-ink-2 p-2 rounded-full hover:bg-raised cursor-pointer z-20 bg-surface"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                <div className="sm:col-span-5 aspect-square rounded-lg overflow-hidden bg-raised relative">
                  <img
                    src={currentSelectedProduct.image}
                    alt={currentSelectedProduct.title}
                    className={`w-full h-full object-cover ${isModalOutOfStock ? 'grayscale opacity-75' : ''}`}
                  />
                  {isModalOutOfStock && (
                    <div className="absolute inset-0 bg-page/70 flex items-center justify-center">
                      <span className="bg-bad text-ink text-sm font-semibold px-4 py-1.5 rounded-md">
                        {t('نفدت الكمية', 'Out of Stock')}
                      </span>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-7 space-y-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs bg-raised text-ink font-medium px-2.5 py-1 rounded-md">
                      {translateCategory(currentSelectedProduct.category)}
                    </span>
                    <span className="text-xs text-ink-3 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-ink-3" />
                      {currentSelectedProduct.governorate}
                    </span>
                    {currentSelectedProduct.duration && (
                      <span className="text-xs text-ink-3">{currentSelectedProduct.duration}</span>
                    )}
                    {currentSelectedProduct.instructor && (
                      <span className="text-xs text-ink-3">
                        {t('المدرب:', 'Instructor:')} {currentSelectedProduct.instructor}
                      </span>
                    )}
                    {currentSelectedProduct.kind !== 'service' && <span
                      className={`text-xs font-medium px-2.5 py-0.5 rounded-md ${
                        isModalOutOfStock
                          ? 'bg-raised text-bad border border-line'
                          : 'bg-raised text-good border border-line'
                      }`}
                    >
                      {isModalOutOfStock
                        ? t('نفدت الكمية', 'Out of stock')
                        : currentSelectedProduct.kind === 'course'
                        ? t(`المقاعد المتبقية: ${modalStock}`, `Seats left: ${modalStock}`)
                        : t(`المتوفر: ${modalStock} قطعة`, `Available: ${modalStock}`)}
                    </span>}
                  </div>

                  <h2 className="text-xl sm:text-2xl font-semibold text-ink leading-snug">
                    {currentSelectedProduct.title}
                  </h2>

                  <p className="text-sm text-ink-2 leading-relaxed">
                    {currentSelectedProduct.description}
                  </p>

                  {/* رابط فتح متجر التاجر */}
                  <button
                    type="button"
                    onClick={() => handleOpenSellerStore(currentSelectedProduct.seller.name)}
                    className="w-full p-3.5 bg-raised hover:bg-hover rounded-lg border border-line flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <Award className="w-4 h-4 text-gold" />
                      <span className="text-xs font-medium text-ink underline">
                        {t(
                          `متجر: ${currentSelectedProduct.seller.name}`,
                          `Store: ${currentSelectedProduct.seller.name}`
                        )}
                      </span>
                    </div>
                    {PLATFORM_CONFIG.showRatings && (<span className="text-xs font-medium text-gold flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-gold text-gold" />
                      {getProductRating(currentSelectedProduct, ratingsMap).avg}
                    </span>)}
                  </button>

                  {currentSelectedProduct.pricing === 'quote' ? (
                    <QuoteForm
                      product={currentSelectedProduct}
                      onOpenAuth={onOpenAuth}
                      onOpenOrders={() => onNavigate('orders.html')}
                    />
                  ) : (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div>
                      <div className="text-xs text-ink-3">{t('السعر الإجمالي', 'Total Price')}</div>
                      <div className="text-2xl font-semibold text-ink tabular-nums">
                        {(currentSelectedProduct.price * detailQuantity).toFixed(3)}{' '}
                        <span className="text-xs font-sans font-medium text-ink-3">{currencyLabel}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={(e) => handleDirectShareProduct(currentSelectedProduct, e)}
                        className="p-3 rounded-lg border border-line bg-raised hover:bg-hover text-ink-2 cursor-pointer"
                        title={t('مشاركة رابط المنتج', 'Share product link')}
                      >
                        <Share2 className="w-4 h-4 text-gold" />
                      </button>

                      {!isModalOutOfStock && remainingAddable > 0 && (
                        <div className="flex items-center border border-line rounded-lg bg-raised px-2 py-1">
                          <button
                            type="button"
                            onClick={() => setDetailQuantity(Math.max(1, detailQuantity - 1))}
                            className="px-2 text-ink-2 font-medium hover:text-ink cursor-pointer"
                          >
                            -
                          </button>
                          <span className="px-3 font-medium text-sm text-ink">{detailQuantity}</span>
                          <button
                            type="button"
                            disabled={detailQuantity >= remainingAddable}
                            onClick={() =>
                              setDetailQuantity(Math.min(remainingAddable, detailQuantity + 1))
                            }
                            className="px-2 text-ink-2 font-medium hover:text-ink disabled:opacity-40 cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={isModalOutOfStock || remainingAddable <= 0}
                        onClick={() => {
                          handleAddToCart(currentSelectedProduct, detailQuantity);
                          handleCloseProductModal();
                        }}
                        className="px-5 py-3 disabled:bg-raised disabled:text-ink-3 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed bg-gold text-on-gold hover:bg-gold-hover"
                      >
                        <ShoppingBag className="w-4 h-4 text-gold" />
                        <span>
                          {isModalOutOfStock
                            ? t('نفدت الكمية', 'Out of stock')
                            : remainingAddable <= 0
                            ? t('أضفت كامل المخزون', 'Max stock in cart')
                            : t('إضافة للسلة', 'Add to Cart')}
                        </span>
                      </button>
                    </div>
                  </div>
                  )}
                </div>
              </div>

              {PLATFORM_CONFIG.showRatings && (<ProductReviewsSection
                product={currentSelectedProduct}
                initialRating={reviewInitialRating}
                autoOpenForm={autoOpenReviewForm}
                onRatingUpdated={(avg, count) =>
                  handleRatingUpdated(currentSelectedProduct.id, avg, count)
                }
              />)}
            </div>
          </div>
        );
      })()}
    </div>
  );
};