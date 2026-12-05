import { createHmac, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { completeOrder } from '@/lib/complete-order';

export async function POST(request: Request) {
  const secret = process.env.ZPAY_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'Webhook não configurado' }, { status: 503 });
  const raw = await request.text();
  const timestamp = request.headers.get('x-zpay-timestamp') || '';
  const signature = request.headers.get('x-zpay-signature') || '';
  const seconds = Number(timestamp);
  if (!Number.isFinite(seconds) || Math.abs(Date.now() / 1000 - seconds) > 300 || !/^[0-9a-f]{64}$/i.test(signature)) {
    return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
  }
  const expected = createHmac('sha256', secret).update(`${timestamp}.${raw}`).digest();
  if (!timingSafeEqual(expected, Buffer.from(signature, 'hex'))) return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
  let event: { event?: string; data?: { id?: string; amount?: number; status?: string } };
  try { event = JSON.parse(raw); } catch { return NextResponse.json({ error: 'JSON inválido' }, { status: 400 }); }
  if (event.event !== request.headers.get('x-zpay-event')) return NextResponse.json({ error: 'Evento inválido' }, { status: 400 });
  if (event.event === 'payment.paid' && event.data?.id && event.data.status === 'paid' && typeof event.data.amount === 'number') {
    const found = await completeOrder(event.data.id, event.data.amount);
    if (!found) return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
  } else if (['payment.expired', 'payment.failed'].includes(event.event || '') && event.data?.id) {
    const db = await getDatabase();
    await db.collection('orders').updateOne({ txid: event.data.id, paymentProvider: 'zpay', status: 'pending' }, { $set: { status: 'cancelled', updatedAt: new Date() } });
  }
  return NextResponse.json({ ok: true });
}
