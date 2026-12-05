import { NextResponse } from 'next/server';
import { completeDemoOrder, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  if (!previewDemoEnabled) return NextResponse.json({ error: 'Indisponível' }, { status: 404 });
  const { txid } = await request.json().catch(() => ({}));
  const token = request.headers.get('x-order-token') || '';
  if (typeof txid !== 'string' || !/^demo-[0-9a-f-]{36}$/.test(txid) || !/^[0-9a-f]{64}$/.test(token)) {
    return NextResponse.json({ error: 'Pedido inválido' }, { status: 400 });
  }
  if (!completeDemoOrder(txid, token)) return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
  return NextResponse.json({ status: 'approved', demo: true });
}
