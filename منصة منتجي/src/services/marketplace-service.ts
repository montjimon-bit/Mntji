import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  runTransaction,
  updateDoc,
  where,
  writeBatch,
  type QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';
import type { Product } from '../data/mockData';
import type { Order } from '../context/CartContext';
import type { UserProfile } from '../context/AuthContext';

export interface Delivery {
  id: string; // نفس رقم الطلب
  orderNumber: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  pickupGovernorate: string;
  pickupWilayat: string;
  pickupAddress: string;
  dropGovernorate: string;
  dropWilayat: string;
  itemsCount: number;
  fee: number;
  status: 'open' | 'accepted' | 'picked_up' | 'delivered';
  driverId: string | null;
  createdAt: string;
}

const listen = <T>(name: string, filters: QueryConstraint[], onData: (rows: T[]) => void, onError?: () => void) =>
  onSnapshot(
    query(collection(db, name), ...filters),
    (snap) => onData(snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T)),
    (err) => {
      console.error(`تعذرت قراءة ${name}:`, err);
      onError?.();
    }
  );

export const listenApprovedListings = (onData: (rows: Product[]) => void, onError: () => void) =>
  listen<Product>('products', [where('status', '==', 'approved')], onData, onError);
export const listenSellerListings = (sellerId: string | null, onData: (rows: Product[]) => void) =>
  listen<Product>('products', sellerId ? [where('sellerId', '==', sellerId)] : [], onData);

export const listenCustomerOrders = (userId: string, onData: (rows: Order[]) => void) =>
  listen<Order>('orders', [where('userId', '==', userId)], onData);
export const listenSellerOrders = (sellerId: string | null, onData: (rows: Order[]) => void) =>
  listen<Order>('orders', sellerId ? [where('sellerId', '==', sellerId)] : [], onData);
export const listenOrder = (orderId: string, onData: (order: Order | null) => void) =>
  onSnapshot(
    doc(db, 'orders', orderId),
    (snap) => onData(snap.exists() ? (snap.data() as Order) : null),
    () => onData(null)
  );

export const listenDrivers = (onData: (rows: UserProfile[]) => void) =>
  listen<UserProfile>('users', [where('role', '==', 'driver')], onData);
export const setDriverApproved = (userId: string, driverApproved: boolean) =>
  updateDoc(doc(db, 'users', userId), { driverApproved });
export const approveCourse = (productId: string) => updateDoc(doc(db, 'products', productId), { status: 'approved' });

export const listenOpenDeliveries = (governorate: string, onData: (rows: Delivery[]) => void) =>
  listen<Delivery>('deliveries', [where('status', '==', 'open'), where('pickupGovernorate', '==', governorate)], onData);
export const listenDriverDeliveries = (driverId: string, onData: (rows: Delivery[]) => void) =>
  listen<Delivery>('deliveries', [where('driverId', '==', driverId)], onData);
export const listenSellerDeliveries = (sellerId: string | null, onData: (rows: Delivery[]) => void) =>
  listen<Delivery>('deliveries', sellerId ? [where('sellerId', '==', sellerId)] : [], onData);

export const saveDocs = async (name: 'products' | 'orders' | 'deliveries', rows: { id: string }[]) => {
  const batch = writeBatch(db);
  // Firestore يرفض undefined
  rows.forEach((row) => batch.set(doc(db, name, row.id), JSON.parse(JSON.stringify(row))));
  await batch.commit();
};
export const removeListing = (id: string) => deleteDoc(doc(db, 'products', id));
export const cancelDelivery = (id: string) => deleteDoc(doc(db, 'deliveries', id));
export const patchOrder = (id: string, patch: Partial<Order>) => updateDoc(doc(db, 'orders', id), patch);

/** تأكيد البائع: يغيّر الحالة ويخصم المخزون معاً */
export const confirmOrder = async (order: Order, products: Product[]) => {
  const batch = writeBatch(db);
  batch.update(doc(db, 'orders', order.id), { status: 'قيد التجهيز' });
  order.items.forEach((item) => {
    const product = products.find((p) => p.id === item.id);
    if (!product || product.kind === 'service') return;
    batch.update(doc(db, 'products', item.id), { stock: Math.max(0, Number(product.stock) - item.quantity) });
  });
  await batch.commit();
};

/** أول من يقبل ياخذ الطلب: المعاملة تفشل لمن وصل بعده */
export const acceptDelivery = (deliveryId: string, driver: UserProfile) =>
  runTransaction(db, async (tx) => {
    const ref = doc(db, 'deliveries', deliveryId);
    const snap = await tx.get(ref);
    if (!snap.exists() || snap.data().status !== 'open') throw new Error('taken');
    tx.update(ref, { status: 'accepted', driverId: driver.userId });
    tx.update(doc(db, 'orders', deliveryId), { driverName: driver.displayName, driverPhone: driver.phone || '' });
  });

export const releaseDelivery = async (deliveryId: string) => {
  const batch = writeBatch(db);
  batch.update(doc(db, 'deliveries', deliveryId), { status: 'open', driverId: null });
  batch.update(doc(db, 'orders', deliveryId), { driverName: '', driverPhone: '' });
  await batch.commit();
};

export const advanceDelivery = async (deliveryId: string, status: 'picked_up' | 'delivered') => {
  const batch = writeBatch(db);
  batch.update(doc(db, 'deliveries', deliveryId), { status });
  batch.update(doc(db, 'orders', deliveryId), { status: status === 'picked_up' ? 'قيد التوصيل' : 'تم التسليم' });
  await batch.commit();
};
