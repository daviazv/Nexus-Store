'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Menu, Search, ShoppingCart, UserRound, X, Headphones, BadgeCheck } from 'lucide-react';
import { siteConfig } from '@/config/site';
import CartDrawer from '@/components/CartDrawer';

export default function Header() {
  const [open, setOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [query, setQuery] = useState('');
  useEffect(() => {
    const update = () => {
      try { setCount(JSON.parse(localStorage.getItem('cart') || '[]').reduce((n: number, i: { quantity: number }) => n + i.quantity, 0)); }
      catch { setCount(0); }
    };
    update(); window.addEventListener('storage', update); window.addEventListener('cartUpdated', update);
    return () => { window.removeEventListener('storage', update); window.removeEventListener('cartUpdated', update); };
  }, []);
  useEffect(() => { const show = () => setCartOpen(true); window.addEventListener('openCart', show); return () => window.removeEventListener('openCart', show); }, []);
  return <header className="store-header">
    <div className="shell header-inner">
      <div className="header-brand-group">
        <button className="menu-trigger" aria-label={open ? 'Fechar menu' : 'Abrir menu'} onClick={() => setOpen(!open)}>{open ? <X size={22}/> : <Menu size={22}/>}</button>
        <Link href="/" className="brand"><span className="brand-icon"><img src="/nexus-placeholder.svg" alt=""/></span><span className="brand-name">{siteConfig.name} <BadgeCheck size={15} fill="#2978ff" color="#2978ff"/></span></Link>
      </div>
      <form className="header-search" action="/products"><Search size={17}/><input name="q" aria-label="Pesquisar produtos" placeholder="Procure pelo nome de qualquer produto" value={query} onChange={e => setQuery(e.target.value)}/></form>
      <div className="header-actions"><Link className="icon-button mobile-search" aria-label="Buscar produtos" href="/products"><Search/></Link><button className="icon-button cart-link" aria-label="Abrir carrinho" onClick={() => setCartOpen(true)}><ShoppingCart/>{count > 0 && <span className="cart-count">{count}</span>}</button><Link className="account-button" href="/account"><UserRound/><span>Minha Conta</span></Link></div>
    </div>
    {open && <div className="menu-backdrop" onClick={() => setOpen(false)}><nav className="store-menu" onClick={e => e.stopPropagation()}><div className="menu-brand"><span className="brand-icon"><img src="/nexus-placeholder.svg" alt=""/></span><strong>{siteConfig.name}</strong></div><p>Navegação</p>{siteConfig.navigation.map(i => <Link key={i.href} href={i.href} onClick={() => setOpen(false)}>{i.name}</Link>)}<Link href="/account" onClick={() => setOpen(false)}><UserRound size={18}/> Minha Conta</Link><Link href="/support" onClick={() => setOpen(false)}><Headphones size={18}/> Atendimento</Link></nav></div>}
    <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)}/>
  </header>;
}
