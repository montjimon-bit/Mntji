import { change, listen } from './demo-store';
import type { Product } from '../data/mockData';
import type { Order } from '../context/CartContext';
import type { StudentCompany, UserProfile } from '../context/AuthContext';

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

/** مستثمر مهتم بشركة طلابية */
export interface Interest {
  id: string;
  companyId: string;
  investorId: string;
  investorName: string;
  phone: string;
  note: string;
  createdAt: string;
}

type Rows<T> = (rows: T[]) => void;

export const listenApprovedListings = (onData: Rows<Product>) =>
  listen<Product>('products', (p) => p.status === 'approved', onData);
export const listenSellerListings = (sellerId: string | null, onData: Rows<Product>) =>
  listen<Product>('products', (p) => !sellerId || p.sellerId === sellerId, onData);

export const listenCustomerOrders = (userId: string, onData: Rows<Order>) =>
  listen<Order>('orders', (o) => o.userId === userId, onData);
export const listenSellerOrders = (sellerId: string | null, onData: Rows<Order>) =>
  listen<Order>('orders', (o) => !sellerId || o.sellerId === sellerId, onData);
export const listenOrder = (orderId: string, onData: (order: Order | null) => void) =>
  listen<Order>('orders', (o) => o.id === orderId, (rows) => onData(rows[0] || null));

export const listenDrivers = (onData: Rows<UserProfile>) =>
  listen<UserProfile & { id: string }>('users', (u) => u.role === 'driver', onData);
export const setDriverApproved = (userId: string, driverApproved: boolean) =>
  change((db) => Object.assign(db.users[userId], { driverApproved }));

export const listenStudentCompanies = (onData: Rows<UserProfile>) =>
  listen<UserProfile & { id: string }>('users', (u) => u.role === 'seller' && u.studentCompany?.status === 'approved', onData);
export const listenStudentApplications = (onData: Rows<UserProfile>) =>
  listen<UserProfile & { id: string }>('users', (u) => Boolean(u.studentCompany), onData);
export const setStudentCompanyStatus = (userId: string, status: StudentCompany['status']) =>
  change((db) => {
    db.users[userId].studentCompany.status = status;
  });
export const listenInterests = (companyId: string, onData: Rows<Interest>) =>
  listen<Interest>('interests', (i) => i.companyId === companyId, onData);
/** طلب واحد لكل مستثمر عند كل شركة، وإعادة الإرسال تحدّثه */
export const sendInterest = (companyId: string, investor: { uid: string; displayName: string }, phone: string, note: string) =>
  change((db) => {
    if (db.users[companyId]?.studentCompany?.status !== 'approved') throw new Error('unavailable');
    const id = `${companyId}_${investor.uid}`;
    db.interests[id] = { id, companyId, investorId: investor.uid, investorName: investor.displayName, phone, note, createdAt: new Date().toISOString() };
  });

export const approveCourse = (productId: string) =>
  change((db) => Object.assign(db.products[productId], { status: 'approved' }));

export const listenOpenDeliveries = (governorate: string, onData: Rows<Delivery>) =>
  listen<Delivery>('deliveries', (d) => d.status === 'open' && d.pickupGovernorate === governorate, onData);
export const listenDriverDeliveries = (driverId: string, onData: Rows<Delivery>) =>
  listen<Delivery>('deliveries', (d) => d.driverId === driverId, onData);
export const listenSellerDeliveries = (sellerId: string | null, onData: Rows<Delivery>) =>
  listen<Delivery>('deliveries', (d) => !sellerId || d.sellerId === sellerId, onData);

export const saveDocs = (table: 'products' | 'orders' | 'deliveries', rows: { id: string }[]) =>
  change((db) => rows.forEach((row) => (db[table][row.id] = row)));
export const removeListing = (id: string) =>
  change((db) => {
    delete db.products[id];
  });
export const cancelDelivery = (id: string) =>
  change((db) => {
    if (db.deliveries[id]?.status !== 'open') throw new Error('taken');
    delete db.deliveries[id];
  });
export const patchOrder = (id: string, patch: Partial<Order>) => change((db) => Object.assign(db.orders[id], patch));

/** تأكيد البائع: يغيّر الحالة ويخصم المخزون معاً */
export const confirmOrder = (order: Order) =>
  change((db) => {
    db.orders[order.id].status = 'قيد التجهيز';
    order.items.forEach((item) => {
      const product = db.products[item.id];
      if (product && product.kind !== 'service') product.stock = Math.max(0, product.stock - item.quantity);
    });
  });

/** أول من يقبل ياخذ الطلب */
export const acceptDelivery = (id: string, driver: UserProfile) =>
  change((db) => {
    if (db.deliveries[id]?.status !== 'open') throw new Error('taken');
    Object.assign(db.deliveries[id], { status: 'accepted', driverId: driver.userId });
    Object.assign(db.orders[id], { driverName: driver.displayName, driverPhone: driver.phone || '' });
  });

export const releaseDelivery = (id: string) =>
  change((db) => {
    Object.assign(db.deliveries[id], { status: 'open', driverId: null });
    Object.assign(db.orders[id], { driverName: '', driverPhone: '' });
  });

export const advanceDelivery = (id: string, status: 'picked_up' | 'delivered') =>
  change((db) => {
    db.deliveries[id].status = status;
    db.orders[id].status = status === 'picked_up' ? 'قيد التوصيل' : 'تم التسليم';
  });
