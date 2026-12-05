'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Grid2X2, Menu, ShoppingBag, X } from 'lucide-react';
import type { Category } from '@/types';

export default function CatalogMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  return <><button className="catalog-menu-trigger" aria-label="Abrir navegação do catálogo" onClick={() => setOpen(true)}><Menu size={22}/></button>{open && <div className="drawer-backdrop" onClick={() => setOpen(false)}><aside className="catalog-drawer" onClick={e => e.stopPropagation()}><div className="catalog-drawer-head"><strong>Navegação</strong><button aria-label="Fechar navegação" onClick={() => setOpen(false)}><X size={20}/></button></div><Link href="/categories" onClick={() => setOpen(false)}><Grid2X2 size={18}/> Todas categorias</Link><Link href="/products" onClick={() => setOpen(false)}><ShoppingBag size={18}/> Todos produtos</Link><p>Categorias</p>{categories.map(c => <Link key={c._id} href={`/products?category=${encodeURIComponent(c.slug)}`} onClick={() => setOpen(false)}>{c.name}</Link>)}</aside></div>}</>;
}
