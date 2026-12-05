import { ObjectId } from 'mongodb';

// ========================================
// PRODUTOS
// ========================================
export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  featured?: boolean;
  digital?: boolean;
  downloadUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductDocument extends Omit<Product, '_id'> {
  _id: ObjectId;
}

// ========================================
// CATEGORIAS
// ========================================
export interface Category {
  _id: string;
  name: string;
  slug: string;
  image: string;
  description?: string;
  productCount?: number;
  createdAt: Date;
}

export interface CategoryDocument extends Omit<Category, '_id'> {
  _id: ObjectId;
}

// ========================================
// CARRINHO
// ========================================
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

// ========================================
// PEDIDOS
// ========================================
export type OrderStatus = 'pending' | 'paid' | 'processing' | 'completed' | 'cancelled';

export interface Order {
  _id: string;
  orderId: string; // ORD-001, ORD-002, etc
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  items: CartItem[];
  totalAmount: number;
  status: OrderStatus;
  paymentMethod: 'pix';
  pixCode?: string;
  pixQRCode?: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
}

export interface OrderDocument extends Omit<Order, '_id'> {
  _id: ObjectId;
}

// ========================================
// CLIENTES
// ========================================
export interface Customer {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  orders: number;
  totalSpent: number;
  createdAt: Date;
}

export interface CustomerDocument extends Omit<Customer, '_id'> {
  _id: ObjectId;
}

// ========================================
// CUPONS
// ========================================
export interface Coupon {
  _id: string;
  code: string;
  discount: number; // Percentual de desconto (ex: 10 = 10%)
  discountType: 'percentage' | 'fixed'; // Percentual ou valor fixo
  minPurchase?: number; // Valor mínimo de compra
  maxUses?: number; // Número máximo de usos
  usedCount: number; // Quantas vezes foi usado
  expiresAt?: Date;
  active: boolean;
  createdAt: Date;
}

export interface CouponDocument extends Omit<Coupon, '_id'> {
  _id: ObjectId;
}

// ========================================
// AVALIAÇÕES
// ========================================
export interface Review {
  _id: string;
  productId: string;
  customerName: string;
  customerEmail: string;
  rating: number; // 1-5 estrelas
  comment: string;
  approved: boolean;
  createdAt: Date;
}

export interface ReviewDocument extends Omit<Review, '_id'> {
  _id: ObjectId;
}

// ========================================
// CONFIGURAÇÕES DO SITE
// ========================================
export interface SiteConfig {
  _id: string;
  siteName: string;
  siteDescription: string;
  logo: string;
  favicon: string;
  primaryColor: string;
  secondaryColor: string;
  whatsappNumber?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  twitterUrl?: string;
  maintenanceMode: boolean;
  updatedAt: Date;
}

export interface SiteConfigDocument extends Omit<SiteConfig, '_id'> {
  _id: ObjectId;
}

// ========================================
// ESTATÍSTICAS DO DASHBOARD
// ========================================
export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  completedOrders: number;
  pendingOrders: number;
  lowStockProducts: number;
}
