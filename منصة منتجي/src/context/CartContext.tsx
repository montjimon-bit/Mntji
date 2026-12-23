import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, SAMPLE_LISTINGS } from '../data/mockData';
import { priceTotals, splitBySeller } from '../utils/orders';
import {
  confirmOrder,
  listenApprovedListings,
  listenCustomerOrders,
  listenSellerListings,
  listenSellerOrders,
  patchOrder,
  removeListing,
  saveDocs,
} from '../services/marketplace-service';
import { useAuth } from './AuthContext';

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface OrderItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
  image: string;
}

export type OrderStatus =
  | 'طلب عرض سعر'
  | 'بانتظار موافقة العميل'
  | 'تم الاستلام'
  | 'قيد التجهيز'
  | 'قيد التوصيل'
  | 'تم التسليم'
  | 'ملغي';

export interface Order {
  id: string;
  sellerId: string;
  sellerName: string;
  needsDelivery: boolean; // الخدمات والدورات لا تحتاج مندوب
  fromQuote?: boolean;
  note?: string; // وصف العميل لما يحتاجه في طلب عرض السعر
  driverName?: string;
  driverPhone?: string;
  orderNumber: string;
  createdAt: string;
  userId: string;
  customerName: string;
  email: string;
  phone: string;
  governorate: string;
  wilayat: string;
  address: string;
  paymentMethod: 'apple_pay' | 'google_pay' | 'samsung_pay' | 'bank_muscat' | 'thawani' | 'card' | 'cod';
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  status: OrderStatus;
}

export interface CreateOrderInput {
  customerName: string;
  email: string;
  phone: string;
  governorate: string;
  wilayat: string;
  address: string;
  paymentMethod: 'apple_pay' | 'google_pay' | 'samsung_pay' | 'bank_muscat' | 'thawani' | 'card' | 'cod';
}

interface CartContextType {
  items: CartItem[];
  products: Product[];
  productsLoading: boolean;
  usingSamples: boolean; // قاعدة البيانات فارغة، والمعروض أمثلة
  myListings: Product[]; // متجر البائع، وللمشرف كل المنصة
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  tax: number;
  total: number;
  couponCode: string;
  couponDiscountPercent: number;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  orders: Order[]; // مشتريات الحساب
  storeOrders: Order[]; // طلبات واردة للبائع، وللمشرف كل الطلبات
  lastOrders: Order[];
  placeOrder: (customerInfo: CreateOrderInput) => Promise<Order[]>;
  requestQuote: (product: Product, note: string, phone: string) => Promise<void>;
  sendQuotePrice: (order: Order, price: number) => Promise<void>;
  updateOrderStatus: (order: Order, newStatus: OrderStatus) => Promise<void>;
  addNewProduct: (product: Omit<Product, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  publishSamples: () => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
}

const CART_STORAGE_KEY = 'montaji_cart_v1';

const newestFirst = (rows: Order[]) => [...rows].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
// الصور المرفوعة محفوظة داخل المنتج، ونسخها في الطلب يتعدى حد Firestore (1MB) في السلة الكبيرة
const storedImage = (image: string) => (image.startsWith('data:') ? '' : image);
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID()}`;
const newOrderNumber = () => `OMN-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, userProfile, isAdmin, isSeller } = useAuth();
  const uid = user?.uid;

  const [published, setPublished] = useState<Product[] | null>(null);
  const [myListings, setMyListings] = useState<Product[]>([]);
  const productsLoading = published === null;
  const usingSamples = published?.length === 0;
  const products = usingSamples ? SAMPLE_LISTINGS : published || [];

  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [orders, setOrders] = useState<Order[]>([]);
  const [storeOrders, setStoreOrders] = useState<Order[]>([]);
  const [lastOrders, setLastOrders] = useState<Order[]>([]);
  const [couponCode, setCouponCode] = useState<string>('');
  const [couponDiscountPercent, setCouponDiscountPercent] = useState<number>(0);

  useEffect(() => listenApprovedListings(setPublished, () => setPublished([])), []);

  useEffect(() => {
    if (!uid) return;
    return listenCustomerOrders(uid, (rows) => setOrders(newestFirst(rows)));
  }, [uid]);

  useEffect(() => {
    if (!uid || !isSeller) return;
    const stops = [
      listenSellerListings(isAdmin ? null : uid, setMyListings),
      listenSellerOrders(isAdmin ? null : uid, (rows) => setStoreOrders(newestFirst(rows))),
    ];
    return () => stops.forEach((stop) => stop());
  }, [uid, isSeller, isAdmin]);

  // بيانات الحساب السابق لا تبقى للحساب التالي على نفس الجهاز
  useEffect(
    () => () => {
      setOrders([]);
      setStoreOrders([]);
      setMyListings([]);
      setLastOrders([]);
    },
    [uid]
  );

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (e) {
      console.warn('تعذر حفظ السلة محلياً:', e);
    }
  }, [items]);

  // السلة تتبع آخر سعر ومخزون، وما حُذف من السوق يخرج منها
  const syncedItems = productsLoading
    ? items
    : items.flatMap((item) => {
        const product = products.find((p) => p.id === item.product.id);
        return product ? [{ ...item, product }] : [];
      });

  const addToCart = (product: Product, quantity = 1) => {
    const latestProduct = products.find((p) => p.id === product.id) || product;
    const availableStock = Number(latestProduct.stock) || 0;
    if (availableStock <= 0 || latestProduct.pricing === 'quote') return;

    setItems((prev) => {
      const existing = prev.find((item) => item.product.id === latestProduct.id);
      if (existing) {
        const nextQty = Math.min(availableStock, existing.quantity + quantity);
        return prev.map((item) =>
          item.product.id === latestProduct.id
            ? { ...item, product: latestProduct, quantity: nextQty }
            : item
        );
      }
      return [...prev, { product: latestProduct, quantity: Math.min(availableStock, quantity) }];
    });
  };

  const removeFromCart = (productId: string) => {
    setItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }

    const currentProduct = products.find((p) => p.id === productId);
    const maxStock = currentProduct ? Number(currentProduct.stock) || 0 : quantity;
    if (maxStock <= 0) {
      removeFromCart(productId);
      return;
    }

    const clampedQty = Math.min(maxStock, quantity);

    setItems((prev) =>
      prev.map((item) =>
        item.product.id === productId
          ? { ...item, product: currentProduct || item.product, quantity: clampedQty }
          : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
    setCouponCode('');
    setCouponDiscountPercent(0);
  };

  const applyCoupon = (code: string) => {
    const clean = code.trim().toUpperCase();
    if (clean === 'OMAN2040' || clean === 'RIYADA10') {
      setCouponCode(clean);
      setCouponDiscountPercent(10);
      return { success: true, message: 'تم تطبيق خصم 10% بنجاح لدعم رواد الأعمال!' };
    }
    if (clean === 'MONTAJI15') {
      setCouponCode(clean);
      setCouponDiscountPercent(15);
      return { success: true, message: 'تم تطبيق خصم 15% ترحيبي خاص بمنصة منتجي!' };
    }
    return { success: false, message: 'رمز القسيمة غير صالح أو منتهي الصلاحية.' };
  };

  const removeCoupon = () => {
    setCouponCode('');
    setCouponDiscountPercent(0);
  };

  const cartCount = syncedItems.reduce((sum, item) => sum + item.quantity, 0);

  const sellerOrders = splitBySeller(syncedItems, couponDiscountPercent);
  const sum = (key: 'subtotal' | 'discount' | 'shippingFee' | 'tax' | 'total') =>
    Number(sellerOrders.reduce((acc, order) => acc + order[key], 0).toFixed(3));

  const placeOrder = async (customerInfo: CreateOrderInput): Promise<Order[]> => {
    if (!uid) throw new Error('يلزم تسجيل الدخول قبل الطلب');
    const newOrders = sellerOrders.map((order): Order => ({
      ...order,
      ...customerInfo,
      id: newId('ord'),
      orderNumber: newOrderNumber(),
      createdAt: new Date().toISOString(),
      userId: uid,
      items: order.items.map(({ product, quantity }) => ({
        id: product.id,
        title: product.title,
        price: product.price,
        quantity,
        image: product.image,
      })),
      status: 'تم الاستلام',
    }));
    await saveDocs(
      'orders',
      newOrders.map((order) => ({ ...order, items: order.items.map((i) => ({ ...i, image: storedImage(i.image) })) }))
    );
    setLastOrders(newOrders);
    clearCart();
    return newOrders;
  };

  const requestQuote = async (product: Product, note: string, phone: string) => {
    if (!uid) throw new Error('يلزم تسجيل الدخول قبل الطلب');
    const order: Order = {
      ...priceTotals(0, 0, false),
      id: newId('ord'),
      orderNumber: newOrderNumber(),
      createdAt: new Date().toISOString(),
      userId: uid,
      sellerId: product.sellerId || '',
      sellerName: product.seller.name,
      needsDelivery: false,
      fromQuote: true,
      note,
      customerName: user?.displayName || '',
      email: user?.email || '',
      phone,
      governorate: userProfile?.governorate || '',
      wilayat: userProfile?.wilayat || '',
      address: '',
      paymentMethod: 'cod',
      items: [{ id: product.id, title: product.title, price: 0, quantity: 1, image: storedImage(product.image) }],
      status: 'طلب عرض سعر',
    };
    await saveDocs('orders', [order]);
  };

  const sendQuotePrice = (order: Order, price: number) =>
    patchOrder(order.id, {
      ...priceTotals(price, 0, false),
      items: order.items.map((item) => ({ ...item, price, image: storedImage(item.image) })),
      status: 'بانتظار موافقة العميل',
    });

  const updateOrderStatus = (order: Order, newStatus: OrderStatus) =>
    newStatus === 'قيد التجهيز' && order.status === 'تم الاستلام'
      ? confirmOrder(order, myListings)
      : patchOrder(order.id, { status: newStatus });

  const addNewProduct = (product: Omit<Product, 'id' | 'status' | 'createdAt'>) =>
    saveDocs('products', [
      {
        ...product,
        id: newId('prod'),
        status: product.kind === 'course' && !isAdmin ? 'pending' : 'approved',
        createdAt: new Date().toISOString(),
      } as Product,
    ]);

  const publishSamples = () =>
    saveDocs(
      'products',
      SAMPLE_LISTINGS.map(({ sellerEmail: _, ...product }) => ({
        ...product,
        kind: product.kind || 'product',
        seller: { name: product.seller.name, isRiyadaCertified: false, rating: 0 },
        sellerId: uid,
        status: 'approved',
        createdAt: new Date().toISOString(),
      }))
    );

  const deleteProduct = async (productId: string) => {
    await removeListing(productId);
    removeFromCart(productId);
  };

  const withImages = (rows: Order[]) =>
    rows.map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        image: item.image || [...products, ...myListings].find((p) => p.id === item.id)?.image || '/logo.svg',
      })),
    }));

  return (
    <CartContext.Provider
      value={{
        items: syncedItems,
        products,
        productsLoading,
        usingSamples,
        myListings,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotal: sum('subtotal'),
        discount: sum('discount'),
        shippingFee: sum('shippingFee'),
        tax: sum('tax'),
        total: sum('total'),
        couponCode,
        couponDiscountPercent,
        applyCoupon,
        removeCoupon,
        orders: withImages(orders),
        storeOrders: withImages(storeOrders),
        lastOrders,
        placeOrder,
        requestQuote,
        sendQuotePrice,
        updateOrderStatus,
        addNewProduct,
        publishSamples,
        deleteProduct,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};