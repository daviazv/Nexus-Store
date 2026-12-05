import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { getDemoOrder, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { txid: string } }
) {
  try {
    const { txid } = params;

    if (!txid) {
      return NextResponse.json(
        { error: 'TXID é obrigatório' },
        { status: 400 }
      );
    }
    if (previewDemoEnabled) {
      const order = getDemoOrder(txid);
      return order ? NextResponse.json({ orderId: order.orderId, items: order.items, totalAmount: order.totalAmount, status: order.status, pixCode: order.pixCode, pixQRCodeUrl: '', demo: true }) : NextResponse.json({ error: 'Pedido de demonstração não encontrado' }, { status: 404 });
    }

    const db = await getDatabase();
    
    const order = await db.collection('orders').findOne({ txid });

    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      orderId: order.orderId,
      items: order.items,
      totalAmount: order.totalAmount,
      status: order.status,
      pixCode: order.pixCode,
      pixQRCodeUrl: order.pixQRCodeUrl,
    });

  } catch (error) {
    console.error('Erro ao buscar pedido:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar pedido' },
      { status: 500 }
    );
  }
}
