import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { verifyAdminToken } from '@/lib/auth';
import type { ProductDocument } from '@/types';
import { demoCatalog, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

// GET - Lista produtos (público)
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    if (previewDemoEnabled) {
      const products = demoCatalog().products.filter(p =>
        (!searchParams.get('category') || p.category === searchParams.get('category')) &&
        (searchParams.get('featured') !== 'true' || p.featured) &&
        (!searchParams.get('search') || p.name.toLowerCase().includes(searchParams.get('search')!.toLowerCase()))
      );
      return NextResponse.json(products.slice(0,Math.min(Number(searchParams.get('limit')) || 20,100)));
    }
    
    const category = searchParams.get('category');
    const featured = searchParams.get('featured');
    const search = searchParams.get('search');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    const db = await getDatabase();
    
    let filter: any = {};
    
    if (category) {
      filter.category = category;
    }
    
    if (featured === 'true') {
      filter.featured = true;
    }
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const isAdmin = !!(request.headers.get('authorization')?.startsWith('Bearer ') && verifyAdminToken(request.headers.get('authorization')!.slice(7)));
    const products = await db
      .collection<ProductDocument>('products')
      .find(filter, { projection: isAdmin ? {} : { downloadUrl: 0 } })
      .sort({ createdAt: -1 })
      .limit(Math.min(limit, 100))
      .toArray();
    
    const productsFormatted = products.map(product => ({
      ...product,
      _id: product._id.toString(),
    }));
    
    return NextResponse.json(productsFormatted);
    
  } catch (error) {
    console.error('❌ Erro ao buscar produtos:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar produtos' },
      { status: 500 }
    );
  }
}

// POST - Criar novo produto (ADMIN ONLY)
export async function POST(request: Request) {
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
    
    if (!body.name || !body.price || !body.category) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: name, price, category' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    
    const newProduct = {
      name: body.name,
      description: body.description || '',
      price: parseFloat(body.price),
      image: body.image || '',
      category: body.category,
      stock: parseInt(body.stock) || 0,
      featured: body.featured === true,
      digital: body.digital !== false,
      downloadUrl: body.downloadUrl || '',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection('products').insertOne(newProduct);

    return NextResponse.json({
      success: true,
      productId: result.insertedId.toString(),
      message: 'Produto criado com sucesso',
    }, { status: 201 });

  } catch (error) {
    console.error('❌ Erro ao criar produto:', error);
    return NextResponse.json(
      { error: 'Erro ao criar produto' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar produto (ADMIN ONLY)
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
    const { productId, ...updates } = body;

    if (!productId) {
      return NextResponse.json(
        { error: 'productId é obrigatório' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const { ObjectId } = require('mongodb');

    const result = await db.collection('products').updateOne(
      { _id: new ObjectId(productId) },
      { 
        $set: { 
          ...updates,
          updatedAt: new Date(),
        } 
      }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Produto atualizado com sucesso',
    });

  } catch (error) {
    console.error('❌ Erro ao atualizar produto:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar produto' },
      { status: 500 }
    );
  }
}

// DELETE - Deletar produto (ADMIN ONLY)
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
    const productId = searchParams.get('id');

    if (!productId) {
      return NextResponse.json(
        { error: 'ID do produto é obrigatório' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const { ObjectId } = require('mongodb');

    const result = await db.collection('products').deleteOne({
      _id: new ObjectId(productId)
    });

    if (result.deletedCount === 0) {
      return NextResponse.json(
        { error: 'Produto não encontrado' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Produto deletado com sucesso',
    });

  } catch (error) {
    console.error('❌ Erro ao deletar produto:', error);
    return NextResponse.json(
      { error: 'Erro ao deletar produto' },
      { status: 500 }
    );
  }
}
