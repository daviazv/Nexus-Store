'use client';
import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, DollarSign, Grid2X2, Search, SlidersHorizontal } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { Product, Category } from '@/types';

export default function ProductCatalog({ products, categories, initialCategory, initialQuery = '' }: { products: Product[]; categories: Category[]; initialCategory: string; initialQuery?: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const visible = useMemo(() => products.filter(p => (!category || p.category === category) && p.name.toLowerCase().includes(query.toLowerCase())).sort((a,b) => sort === 'low' ? a.price-b.price : sort === 'high' ? b.price-a.price : new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()), [products,category,query,sort]);
  const pages = Math.max(1,Math.ceil(visible.length/pageSize));
  const current = Math.min(page,pages);
  return <div className="catalog-content">
    <label className="search-input"><Search size={19}/><input placeholder="Buscar produtos..." value={query} onChange={e => {setQuery(e.target.value);setPage(1);}}/></label>
    <div className="filter-row"><label><SlidersHorizontal size={17}/><select aria-label="Ordenar" value={sort} onChange={e => {setSort(e.target.value);setPage(1);}}><option value="recent">Padrão</option><option value="low">Menor preço</option><option value="high">Maior preço</option></select></label><label><DollarSign size={17}/><select aria-label="Preço" value={sort} onChange={e => {setSort(e.target.value);setPage(1);}}><option value="recent">Preço</option><option value="low">Menor preço</option><option value="high">Maior preço</option></select></label><label><Grid2X2 size={17}/><select aria-label="Categoria" value={category} onChange={e => {setCategory(e.target.value);setPage(1);}}><option value="">Categoria</option>{categories.map(c => <option key={c._id} value={c.slug}>{c.name}</option>)}</select></label></div>
    {visible.length ? <div className="product-grid">{visible.slice((current-1)*pageSize,current*pageSize).map(p => <ProductCard key={p._id} product={p}/>)}</div> : <div className="empty-inline catalog-empty">Nenhum produto encontrado.</div>}
    <div className="pagination"><label>Linhas por página: <select aria-label="Linhas por página" value={pageSize} onChange={e => {setPageSize(Number(e.target.value));setPage(1);}}><option>10</option><option>20</option><option>50</option></select></label><div><button aria-label="Primeira página" disabled={current === 1} onClick={() => setPage(1)}><ChevronsLeft size={17}/></button><button aria-label="Página anterior" disabled={current === 1} onClick={() => setPage(current-1)}><ChevronLeft size={17}/></button><span>Página {current} de {pages}</span><button aria-label="Próxima página" disabled={current === pages} onClick={() => setPage(current+1)}><ChevronRight size={17}/></button><button aria-label="Última página" disabled={current === pages} onClick={() => setPage(pages)}><ChevronsRight size={17}/></button></div></div>
  </div>;
}
