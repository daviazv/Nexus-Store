import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/mongodb';
import { verifyAdminToken } from '@/lib/auth';
import type { CategoryDocument } from '@/types';
import { demoCatalog, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

// GET - Lista categorias (público)
export async function GET() {
  try {
    if (previewDemoEnabled) {
      const { categories, products } = demoCatalog();
      return NextResponse.json(categories.map(c => ({ ...c, productCount: products.filter(p => p.category === c.slug).length })));
    }
    const db = await getDatabase();
    
    const categories = await db
      .collection<CategoryDocument>('categories')
      .find({})
      .sort({ name: 1 })
      .toArray();
    
    // Conta produtos por categoria
    const categoriesWithCount = await Promise.all(
      categories.map(async (category) => {
        const productCount = await db
          .collection('products')
          .countDocuments({ category: category.slug });
        
        return {
          ...category,
          _id: category._id.toString(),
          productCount,
        };
      })
    );
    
    return NextResponse.json(categoriesWithCount);
    
  } catch (error) {
    console.error('❌ Erro ao buscar categorias:', error);
    return NextResponse.json(
      { error: 'Erro ao buscar categorias' },
      { status: 500 }
    );
  }
}

// POST - Criar nova categoria (ADMIN ONLY)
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
    
    if (!body.name || !body.slug) {
      return NextResponse.json(
        { error: 'Campos obrigatórios: name, slug' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    
    // Verifica se o slug já existe
    const existing = await db.collection('categories').findOne({ slug: body.slug });
    if (existing) {
      return NextResponse.json(
        { error: 'Já existe uma categoria com este slug' },
        { status: 409 }
      );
    }

    const newCategory = {
      name: body.name,
      slug: body.slug,
      image: body.image || '',
      description: body.description || '',
      createdAt: new Date(),
    };

    const result = await db.collection('categories').insertOne(newCategory);

    return NextResponse.json({
      success: true,
      categoryId: result.insertedId.toString(),
      message: 'Categoria criada com sucesso',
    }, { status: 201 });

  } catch (error) {
    console.error('❌ Erro ao criar categoria:', error);
    return NextResponse.json(
      { error: 'Erro ao criar categoria' },
      { status: 500 }
    );
  }
}

// PUT - Atualizar categoria (ADMIN ONLY)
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
    const { categoryId, ...updates } = body;

    if (!categoryId) {
      return NextResponse.json(
        { error: 'categoryId é obrigatório' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const { ObjectId } = require('mongodb');

    const result = await db.collection('categories').updateOne(
      { _id: new ObjectId(categoryId) },
      { $set: updates }
    );

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { error: 'Categoria não encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Categoria atualizada com sucesso',
    });

  } catch (error) {
    console.error('❌ Erro ao atualizar categoria:', error);
    return NextResponse.json(
      { error: 'Erro ao atualizar categoria' },
      { status: 500 }
    );
  }
}

// DELETE - Deletar categoria (ADMIN ONLY)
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
    const categoryId = searchParams.get('id');

    if (!categoryId) {
      return NextResponse.json(
        { error: 'ID da categoria é obrigatório' },
        { status: 400 }
      );
    }

    const db = await getDatabase();
    const { ObjectId } = require('mongodb');

    // Verifica se existem produtos nesta categoria
    const category = await db.collection('categories').findOne({
      _id: new ObjectId(categoryId)
    });

    if (!category) {
      return NextResponse.json(
        { error: 'Categoria não encontrada' },
        { status: 404 }
      );
    }

    const productsCount = await db.collection('products').countDocuments({
      category: category.slug
    });

    if (productsCount > 0) {
      return NextResponse.json(
        { error: `Não é possível deletar. Existem ${productsCount} produtos nesta categoria.` },
        { status: 400 }
      );
    }

    const result = await db.collection('categories').deleteOne({
      _id: new ObjectId(categoryId)
    });

    return NextResponse.json({
      success: true,
      message: 'Categoria deletada com sucesso',
    });

  } catch (error) {
    console.error('❌ Erro ao deletar categoria:', error);
    return NextResponse.json(
      { error: 'Erro ao deletar categoria' },
      { status: 500 }
    );
  }
}
