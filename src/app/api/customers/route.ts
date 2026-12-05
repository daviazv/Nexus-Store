import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { verifyAdminToken } from '@/lib/auth';
import type { CustomerDocument } from '@/types';

export const dynamic = 'force-dynamic';

// GET - Lista clientes (ADMIN ONLY)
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '50');
    
    const db = await getDatabase();
    
    let filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const customers = await db
      .collection<CustomerDocument>('customers')
      .find(filter)
      .sort({ totalSpent: -1 }) // Clientes que mais gastaram primeiro
      .limit(Math.min(limit, 100))
      .toArray();
    
    const customersFormatted = customers.map(customer => ({
      ...customer,
      _id: customer._id.toString(),
    }));
    
    return NextResponse.json(customersFormatted);
    
  } catch (error) {
    console.error('❌ Erro ao buscar clientes:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar clientes' },
      { status: 500 }
    );
  }
}

// POST - Não permitido (clientes são criados automaticamente ao fazer pedido)
export async function POST() {
  return NextResponse.json(
    { error: 'Clientes são criados automaticamente ao fazer pedidos' },
    { status: 405 }
  );
}

// DELETE - Deletar cliente (ADMIN ONLY - use com cuidado!)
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
    const customerId = searchParams.get('id');

    if (!customerId) {
      return NextResponse.json(
        { error: 'ID do cliente é obrigatório' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const { ObjectId } = require('mongodb');

    const result = await db.collection('customers').deleteOne({
      _id: new ObjectId(customerId)
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Cliente não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Cliente deletado com sucesso',
    });

  } catch (error) {
    console.error('❌ Erro ao deletar cliente:', error);
    return NextResponse.json(
      { error: 'Erro ao deletar cliente' },
      { status: 500 }
    );
  }
}
