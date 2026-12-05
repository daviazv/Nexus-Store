import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { verifyAdminToken } from '@/lib/auth';
import type { DashboardStats } from '@/types';
import { demoCatalog, listDemoOrders, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    // Verifica o token de autenticação
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json(
        { error: '🚫 Não autorizado - Token inválido ou expirado' },
        { status: 401 }
      );
    }

    if (previewDemoEnabled) {
      const { products } = demoCatalog();
      const orders = listDemoOrders();
      const stats: DashboardStats = {
        totalRevenue: orders.filter(o => o.status === 'completed').reduce((sum, o) => sum + o.totalAmount, 0),
        totalOrders: orders.length,
        totalProducts: products.length,
        totalCustomers: new Set(orders.map(o => o.customerEmail)).size,
        completedOrders: orders.filter(o => o.status === 'completed').length,
        pendingOrders: orders.filter(o => o.status === 'pending').length,
        lowStockProducts: products.filter(p => p.stock < 1).length,
      };
      return NextResponse.json(stats);
    }

    const db = await getDatabase();

    // Busca estatísticas em paralelo para melhor performance
    const [
      totalProducts,
      totalCustomers,
      orders,
      lowStockProducts,
    ] = await Promise.all([
      // Total de produtos
      db.collection('products').countDocuments(),

      // Total de clientes
      db.collection('customers').countDocuments(),
      
      db.collection('orders').find({}).toArray(),

      db.collection('products').countDocuments({ stock: { $lt: 0 } }),
    ]);

    // Calcula estatísticas dos pedidos
    const totalOrders = orders.length;
    const completedOrders = orders.filter(o => o.status === 'completed').length;
    const pendingOrders = orders.filter(o => o.status === 'pending' || o.status === 'processing').length;
    const totalRevenue = orders
      .filter(o => o.status === 'completed')
      .reduce((sum, order) => sum + order.totalAmount, 0);

    const stats: DashboardStats = {
      totalRevenue,
      totalOrders,
      totalProducts,
      totalCustomers,
      completedOrders,
      pendingOrders,
      lowStockProducts,
    };

    return NextResponse.json(stats);

  } catch (error) {
    console.error('❌ Erro ao buscar estatísticas:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar estatísticas' },
      { status: 500 }
    );
  }
}
