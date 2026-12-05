import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';

export const dynamic = 'force-dynamic';
export const revalidate = 10;

export async function GET() {
  try {
    const db = await getDatabase();

    const [totalCustomers, totalOrders, completedOrders] = await Promise.all([
      db.collection('customers').countDocuments(),
      db.collection('orders').countDocuments(),
      db.collection('orders').countDocuments({ status: 'completed' }),
    ]);

    const satisfactionRate = totalOrders > 0 
      ? Math.round((completedOrders / totalOrders) * 100)
      : 0;

    return NextResponse.json({
      totalCustomers,
      totalOrders,
      satisfactionRate,
    });

  } catch (error) {
    console.error('Erro ao buscar stats públicas:', error);
    return NextResponse.json({
      totalCustomers: 0,
      totalOrders: 0,
      satisfactionRate: 0,
    });
  }
}
