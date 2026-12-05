import { NextResponse } from 'next/server';
import { randomBytes, createHash } from 'crypto';
import { getDatabase } from '@/lib/mongodb';
import { verifyAdminToken } from '@/lib/auth';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
  const token = request.headers.get('authorization')?.replace('Bearer ', '');
  if (!token || !verifyAdminToken(token)) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  const db = await getDatabase();
  const tickets = await db.collection('supportTickets').find({}, { projection: { accessHash: 0 } }).sort({ updatedAt:-1 }).limit(100).toArray();
  return NextResponse.json(tickets.map(t => ({ ...t, _id:t._id.toString() })));
}
export async function POST(request: Request) {
  const body = await request.json();
  const name = String(body.name || '').trim(); const email = String(body.email || '').trim().toLowerCase(); const subject = String(body.subject || '').trim(); const message = String(body.message || '').trim();
  if (name.length < 2 || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || subject.length < 4 || subject.length > 120 || message.length < 10 || message.length > 3000) return NextResponse.json({ error: 'Confira nome, e-mail, assunto e mensagem.' }, { status:400 });
  const id = crypto.randomUUID(); const accessToken = randomBytes(32).toString('hex'); const now = new Date(); const db = await getDatabase();
  await db.collection('supportTickets').insertOne({ id, name, email, subject, category: String(body.category || 'Geral').slice(0,40), status:'open', accessHash:createHash('sha256').update(accessToken).digest('hex'), messages:[{ role:'customer', text:message, createdAt:now }], createdAt:now, updatedAt:now });
  return NextResponse.json({ id, accessToken }, { status:201 });
}
