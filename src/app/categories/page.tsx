import Link from 'next/link';
import { Home, ChevronRight } from 'lucide-react';
import { getDatabase } from '@/lib/mongodb';
import type { Category } from '@/types';
import { demoCatalog, previewDemoEnabled } from '@/lib/preview-demo';
import CatalogMenu from '@/components/CatalogMenu';
import { Search } from 'lucide-react';
export const dynamic = 'force-dynamic';
export default async function Categories() {
  let categories: Category[] = [];
  if (previewDemoEnabled) categories = demoCatalog().categories;
  else try { const db = await getDatabase(); categories = (await db.collection('categories').find({}).sort({ name:1 }).toArray()).map(c => ({ ...c, _id: c._id.toString() })) as Category[]; } catch {}
  return <div className="catalog-bg"><div className="shell catalog-inner"><div className="catalog-top"><CatalogMenu categories={categories}/><div className="breadcrumb"><Home size={17}/><Link href="/">Início</Link><ChevronRight size={17}/><strong>Todas categorias</strong></div></div><form className="search-input" action="/products"><Search size={19}/><input name="q" aria-label="Buscar categorias" placeholder="Buscar categorias..."/></form>{categories.length ? <div className="category-grid category-list">{categories.map(c => <Link className="category-card" key={c._id} href={`/products?category=${encodeURIComponent(c.slug)}`} aria-label={c.name}><img src={c.image || '/nexus-placeholder.svg'} alt={c.name}/></Link>)}</div> : <div className="empty-inline category-empty">Nenhuma categoria cadastrada ainda.</div>}</div></div>;
}
