import Link from 'next/link';
import { Home, ChevronRight } from 'lucide-react';
import { getDatabase } from '@/lib/mongodb';
import ProductCatalog from '@/components/ProductCatalog';
import CatalogMenu from '@/components/CatalogMenu';
import type { Product, Category } from '@/types';
import { demoCatalog, previewDemoEnabled } from '@/lib/preview-demo';
export const dynamic = 'force-dynamic';
export default async function Products({ searchParams }: { searchParams: { category?: string; q?: string } }) {
  let products: Product[] = []; let categories: Category[] = [];
  if (previewDemoEnabled) ({ products, categories } = demoCatalog());
  else try { const db = await getDatabase(); const [p,c] = await Promise.all([db.collection('products').find({}, { projection: { downloadUrl: 0 } }).sort({ createdAt:-1 }).limit(200).toArray(),db.collection('categories').find({}).sort({ name:1 }).toArray()]); products = p.map(i => ({ ...i,_id:i._id.toString() })) as Product[]; categories = c.map(i => ({ ...i,_id:i._id.toString() })) as Category[]; } catch {}
  return <div className="catalog-bg"><div className="shell catalog-inner"><div className="catalog-top"><CatalogMenu categories={categories}/><div className="breadcrumb"><Home size={17}/><Link href="/">Início</Link><ChevronRight size={17}/><strong>Todos produtos</strong></div></div><ProductCatalog products={products} categories={categories} initialCategory={searchParams.category || ''} initialQuery={searchParams.q || ''}/></div></div>;
}
