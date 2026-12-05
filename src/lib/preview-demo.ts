import { readFileSync } from 'node:fs';
import { randomBytes, randomUUID } from 'node:crypto';
import type { Category, Product } from '@/types';

export const previewDemoEnabled = process.env.PREVIEW_DEMO_MODE === '1' && !!process.env.PREVIEW_FIXTURE_FILE;

type DemoItem = { productId: string; name: string; image: string; price: number; quantity: number };
export type DemoOrder = {
  txid: string; orderId: string; customerName: string; customerEmail: string;
  items: DemoItem[]; totalAmount: number; status: 'pending' | 'completed';
  accessToken: string; demo: true; pixCode: string; pixQRCodeUrl: string;
};
type DemoGlobal = typeof globalThis & { __nexusDemoOrders?: Map<string, DemoOrder> };

const orders = () => {
  const scope = globalThis as DemoGlobal;
  return scope.__nexusDemoOrders ||= new Map<string, DemoOrder>();
};

export function demoCatalog(): { categories: Category[]; products: Product[] } {
  if (!previewDemoEnabled) throw new Error('Modo de demonstração desativado');
  const data = JSON.parse(readFileSync(process.env.PREVIEW_FIXTURE_FILE!, 'utf8'));
  return { categories: data.categories, products: data.products };
}

export function createDemoOrder(customerName: string, customerEmail: string, quantities: Map<string, number>): DemoOrder | null {
  const { products } = demoCatalog();
  const selected = products.filter(p => quantities.has(p._id));
  if (selected.length !== quantities.size || selected.some(p => quantities.get(p._id)! > p.stock)) return null;
  const items = selected.map(p => ({ productId: p._id, name: p.name, image: p.image, price: p.price, quantity: quantities.get(p._id)! }));
  const totalAmount = Math.round(items.reduce((n,i) => n + i.price * i.quantity, 0) * 100) / 100;
  const order: DemoOrder = {
    txid: `demo-${randomUUID()}`, orderId: `DEMO-${Date.now().toString(36).toUpperCase()}`,
    customerName: customerName.trim(), customerEmail: customerEmail.trim().toLowerCase(),
    items, totalAmount, status: 'pending', accessToken: randomBytes(32).toString('hex'), demo: true,
    pixCode: 'PAGAMENTO SIMULADO — NÃO COPIAR OU PAGAR', pixQRCodeUrl: '',
  };
  orders().set(order.txid, order);
  return order;
}

export const getDemoOrder = (txid: string) => orders().get(txid);
export const listDemoOrders = () => Array.from(orders().values());
export const completeDemoOrder = (txid: string, token: string) => {
  const order = orders().get(txid);
  if (!order || order.accessToken !== token) return false;
  order.status = 'completed';
  return true;
};
