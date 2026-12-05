import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { verifyAdminToken } from '@/lib/auth';
import type { OrderDocument } from '@/types';
import { censorName } from '@/lib/utils';
import { listDemoOrders, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

// GET - Lista pedidos (ADMIN ONLY)
export async function GET(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json(
        { error: '🚫 Não autorizado' },
        { status: 401 }
      );
    }

    if (previewDemoEnabled) {
      return NextResponse.json(listDemoOrders().map(o => ({
        _id: o.txid, orderId: o.orderId, customerName: o.customerName,
        customerEmail: o.customerEmail, items: o.items, totalAmount: o.totalAmount,
        status: o.status, paymentMethod: 'pix', createdAt: new Date(), updatedAt: new Date(),
      })));
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const limit = parseInt(searchParams.get('limit') || '50');
    
    const db = await getDatabase();
    
    let filter: any = {};
    if (status) {
      filter.status = status;
    }
    
    const orders = await db
      .collection<OrderDocument>('orders')
      .find(filter)
      .sort({ createdAt: -1 })
      .limit(Math.min(limit, 100))
      .toArray();
    
    const ordersFormatted = orders.map(order => ({
      ...order,
      _id: order._id.toString(),
    }));
    
    return NextResponse.json(ordersFormatted);
    
  } catch (error) {
    console.error('❌ Erro ao buscar pedidos:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar pedidos' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar status do pedido (ADMIN ONLY)
export async function PUT(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json(
        { error: '🚫 Não autorizado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { orderId, status } = body;

    if (!orderId || !status) {
      return NextResponse.json(
        { error: 'orderId e status são obrigatórios' },
        { status: 400 }
      );
    }

    // Valida status
    const validStatuses = ['pending', 'paid', 'processing', 'completed', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: 'Status inválido' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    
    const order = await db.collection('orders').findOne({ orderId });
    
    if (!order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    const updateData: any = {
      status,
      updatedAt: new Date(),
    };

    if (status === 'completed') {
      updateData.completedAt = new Date();
    }

    const result = await db.collection('orders').updateOne(
      { orderId },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    if (status === 'completed' && order.status !== 'completed') {
      const webhookUrl = process.env.DISCORD_WEBHOOK;
      if (webhookUrl) {
        try {
          const censoredName = censorName(order.customerName);
          const censoredEmail = order.customerEmail.replace(/(.{2})(.*)(@.*)/, '$1***$3');
          const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
          
          await fetch(webhookUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              embeds: [{
                author: { name: `${censoredEmail}` },
                title: '<:cart:1470519194566004747> Nova Venda Realizada!',
                color: 0x57F287,
                fields: [
                  {
                    name: 'Pedido',
                    value: `\`${orderId}\``,
                    inline: true
                  },
                  {
                    name: 'Valor',
                    value: `R$ ${order.totalAmount.toFixed(2)}`,
                    inline: true
                  },
                  {
                    name: 'Cliente',
                    value: `\`${censoredName}\``,
                    inline: true
                  },
                  {
                    name: 'Produtos',
                    value: order.items.map((item: any) => `> ${item.name} (x${item.quantity})`).join('\n'),
                    inline: false
                  }
                ],
                timestamp: new Date().toISOString(),
                footer: {
                  text: 'Nexus Store - Sistema de Vendas',
                  icon_url: 'https://cdn.discordapp.com/attachments/1469802142096425122/1469802187357032458/bb03fbf852e94c77ac58d043141001cdA06k1YYxmsQXdsEv-0.png?ex=698b9e75&is=698a4cf5&hm=7b5ff769be6344aa17d61c56548fdbec36e9ce019cabd16c79fb25759f4e7f57&'
                }
              }],
              components: [{
                type: 1,
                components: [{
                  type: 2,
                  style: 5,
                  label: 'Comprar Também',
                  url: `${siteUrl}/products`
                }]
             }]
           })
         });
        } catch (error) {
          console.error('Erro ao enviar webhook Discord:', error);
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: 'Status do pedido atualizado com sucesso',
    });

  } catch (error) {
    console.error('❌ Erro ao atualizar pedido:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar pedido' },
      { status: 500 }
    );
  }
}

// DELETE - Deletar pedido (ADMIN ONLY - use com cuidado!)
export async function DELETE(request: Request) {
  try {
    const authHeader = request.headers.get('authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token || !verifyAdminToken(token)) {
      return NextResponse.json(
        { error: '🚫 Não autorizado' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const orderId = searchParams.get('orderId');

    if (!orderId) {
      return NextResponse.json(
        { error: 'orderId é obrigatório' },
        { status: 400 }
      );
    }

    const db = await getDatabase();

    const result = await db.collection('orders').deleteOne({ orderId });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Pedido não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pedido deletado com sucesso',
    });

  } catch (error) {
    console.error('❌ Erro ao deletar pedido:', error);
    return NextResponse.json(
      { error: 'Erro ao deletar pedido' },
      { status: 500 }
    );
  }
}
