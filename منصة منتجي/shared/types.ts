import type { CategoryId, GovernorateId, OrderStatus } from './config.js';

export interface Store {
  id: string; // == owner uid
  name: string;
  bio: string;
  governorate: GovernorateId;
  whatsapp: string; // 968XXXXXXXX
  logo: string; // data URL or ''
  status: 'active' | 'suspended';
  createdAt: number;
}

export interface Product {
  id: string;
  storeId: string;
  storeName: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  sold?: number;
  category: CategoryId;
  governorate: GovernorateId;
  thumb: string; // small data URL for listings; full images live in products/{id}/media/full
  active: boolean;
  createdAt: number;
}

export interface Review {
  id: string; // == reviewer uid
  rating: number;
  comment: string;
  userName: string;
  createdAt: number;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  checkoutId: string;
  buyerId: string;
  storeId: string;
  storeName: string;
  storeWhatsapp: string;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
  customer: { name: string; phone: string; governorate: GovernorateId; address: string; notes: string };
  paymentMethod: 'cod' | 'card';
  paymentStatus: 'pending' | 'paid' | 'failed';
  status: OrderStatus;
  createdAt: number;
}

export interface CartLine {
  productId: string;
  qty: number;
}
