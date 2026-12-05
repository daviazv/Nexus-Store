import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { zpay } from '@/lib/payment';
import { completeOrder } from '@/lib/complete-order';
import { getDemoOrder, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const txid = searchParams.get('txid');
  const orderId = searchParams.get('orderId');
  if (!txid || !orderId) return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 });
  if (previewDemoEnabled) {
    const order = getDemoOrder(txid);
    return order?.orderId === orderId ? NextResponse.json({ status: order.status === 'completed' ? 'approved' : 'pending', demo: true }) : NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
  }
  const db = await getDatabase();
  const order = await db.collection('orders').findOne({ txid, orderId, paymentProvider: 'zpay' });
  if (!order) return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
  if (order.status === 'completed') return NextResponse.json({ status: 'approved' });
  try {
    const payment = await zpay.get(txid);
    if (payment.status === 'paid') {
      await completeOrder(txid, payment.amount);
      return NextResponse.json({ status: 'approved' });
    }
    if (payment.status === 'failed' || payment.status === 'expired') {
      await db.collection('orders').updateOne({ _id: order._id, status: 'pending' }, { $set: { status: 'cancelled', updatedAt: new Date() } });
      return NextResponse.json({ status: 'cancelled' });
    }
    return NextResponse.json({ status: 'pending' });
  } catch {
    return NextResponse.json({ error: 'Falha ao consultar a Z.PAY' }, { status: 502 });
  }
}
