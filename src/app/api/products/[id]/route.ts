import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { ObjectId } from 'mongodb';
import type { ProductDocument } from '@/types';
import { verifyAdminToken } from '@/lib/auth';
import { demoCatalog, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    if (previewDemoEnabled) {
      const product = demoCatalog().products.find(p => p._id === id);
      return product ? NextResponse.json(product) : NextResponse.json({ error: 'Produto não encontrado' }, { status: 404 });
    }
    
    // Valida se o ID é válido
    if (!ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: 'ID de produto inválido' },
        { status: 400 }
      );
    }
    
    const db = await getDatabase();
    
    // Busca o produto
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    const isAdmin = !!(token && verifyAdminToken(token));
    const product = await db
      .collection<ProductDocument>('products')
      .findOne({ _id: new ObjectId(id) }, { projection: isAdmin ? {} : { downloadUrl: 0 } });
    
    if (!product) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }
    
    // Formata o produto
    const productFormatted = {
      ...product,
      _id: product._id.toString(),
    };
    
    return NextResponse.json(productFormatted, {
      headers: {
        'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=120',
      },
    });
    
  } catch (error) {
    console.error('❌ Erro ao buscar produto:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produto' },
      { status: 500 }
    );
  }
}
