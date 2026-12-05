import { NextResponse } from 'next/server';
export async function POST() {
  return NextResponse.json({ error: 'A cobrança não pode ser cancelada por esta rota. Aguarde a expiração na Z.PAY.' }, { status: 405 });
}
