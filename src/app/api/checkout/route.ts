import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { randomBytes, createHash } from 'crypto';
import { getDatabase } from '@/lib/mongodb';
import { zpay } from '@/lib/payment';
import { createDemoOrder, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { customerName, customerEmail, items } = await request.json();
    if (typeof customerName !== 'string' || customerName.trim().length < 2 ||
        typeof customerEmail !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail) ||
        !Array.isArray(items) || items.length === 0 || items.length > 30) {
      return NextResponse.json({ error: 'Confira seus dados e o carrinho.' }, { status: 400 });
    }
    const quantities = new Map<string, number>();
    for (const item of items) {
      if (!ObjectId.isValid(item.productId) || !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 100) {
        return NextResponse.json({ error: 'Carrinho inválido.' }, { status: 400 });
      }
      quantities.set(item.productId, (quantities.get(item.productId) || 0) + item.quantity);
    }
    if (previewDemoEnabled) {
      const order = createDemoOrder(customerName, customerEmail, quantities);
      if (!order) return NextResponse.json({ error: 'Um item de demonstração está indisponível.' }, { status: 409 });
      return NextResponse.json({ orderId: order.orderId, txid: order.txid, accessToken: order.accessToken, demo: true }, { status: 201 });
    }
    const db = await getDatabase();
    const products = await db.collection('products').find({ _id: { $in: [...quantities.keys()].map(id => new ObjectId(id)) } }).toArray();
    if (products.length !== quantities.size || products.some(p => p.stock < quantities.get(p._id.toString())! || !Number.isFinite(p.price) || p.price <= 0)) {
      return NextResponse.json({ error: 'Um item está indisponível. Atualize o carrinho.' }, { status: 409 });
    }
    const orderItems = products.map(p => ({ productId: p._id.toString(), name: p.name, image: p.image, price: p.price, quantity: quantities.get(p._id.toString())! }));
    const totalAmount = Math.round(orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0) * 100) / 100;
    if (totalAmount < 2 || totalAmount > 2000) {
      return NextResponse.json({ error: 'A Z.PAY aceita cobranças PIX de R$ 2,00 a R$ 2.000,00. Ajuste o carrinho.' }, { status: 400 });
    }
    const orderId = `NX-${crypto.randomUUID()}`;
    const accessToken = randomBytes(32).toString('hex');
    await db.collection('orders').insertOne({
      orderId, customerName: customerName.trim(), customerEmail: customerEmail.trim().toLowerCase(),
      items: orderItems, totalAmount, accessHash: createHash('sha256').update(accessToken).digest('hex'), status: 'creating', paymentMethod: 'pix', paymentProvider: 'zpay', createdAt: new Date(), updatedAt: new Date(),
    });
    const payment = await zpay.create(totalAmount, customerName.trim(), `Pedido ${orderId} - Nexus Store`, orderId);
    if (!payment.paymentId || !(payment.copyPaste || payment.pix?.copyPaste)) throw new Error('Resposta PIX incompleta');
    await db.collection('orders').updateOne({ orderId }, { $set: { status: 'pending', txid: payment.paymentId, pixCode: payment.copyPaste || payment.pix?.copyPaste, pixQRCodeUrl: payment.qrCodeBase64 || payment.pix?.qrCodeBase64 || payment.pix?.qrcodeUrl || '', updatedAt: new Date() } });
    return NextResponse.json({ orderId, txid: payment.paymentId, accessToken }, { status: 201 });
  } catch (error) {
    console.error('Falha no checkout:', error);
    return NextResponse.json({ error: 'Não foi possível gerar o PIX. Verifique a configuração da Z.PAY.' }, { status: 502 });
  }
}
