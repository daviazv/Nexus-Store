import { createHash, timingSafeEqual } from 'crypto';
import { NextResponse } from 'next/server';
import { ObjectId } from 'mongodb';
import { getDatabase } from '@/lib/mongodb';
import { getDemoOrder, previewDemoEnabled } from '@/lib/preview-demo';
export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: { params:{txid:string} }) {
  if (previewDemoEnabled) {
    const order = getDemoOrder(params.txid);
    const token = request.headers.get('x-order-token');
    return order?.status === 'completed' && order.accessToken === token ? NextResponse.json({ downloads: [], demo: true }) : NextResponse.json({ error: 'Pedido de demonstração não disponível' }, { status: 404 });
  }
  const token = request.headers.get('x-order-token') || '';
  if (!/^[0-9a-f]{64}$/.test(token)) return NextResponse.json({error:'Não autorizado'},{status:401});
  const db = await getDatabase();
  const order = await db.collection('orders').findOne({txid:params.txid,paymentProvider:'zpay',status:'completed'});
  if(!order?.accessHash || !timingSafeEqual(Buffer.from(order.accessHash,'hex'),createHash('sha256').update(token).digest())) return NextResponse.json({error:'Pedido não disponível'},{status:404});
  const products = await db.collection('products').find({_id:{$in:order.items.map((i:{productId:string})=>new ObjectId(i.productId))}},{projection:{name:1,downloadUrl:1}}).toArray();
  return NextResponse.json({downloads:products.filter(p=>p.downloadUrl).map(p=>({name:p.name,url:p.downloadUrl}))});
}
