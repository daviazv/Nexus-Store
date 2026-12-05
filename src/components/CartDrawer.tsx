'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Minus, Plus, ShoppingCart, X } from 'lucide-react';

type Item = { productId: string; name: string; price: number; quantity: number; image?: string };
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [items, setItems] = useState<Item[]>([]);
  useEffect(() => {
    const update = () => { try { setItems(JSON.parse(localStorage.getItem('cart') || '[]')); } catch { setItems([]); } };
    update(); window.addEventListener('cartUpdated', update);
    return () => window.removeEventListener('cartUpdated', update);
  }, []);
  useEffect(() => { if (open) document.body.style.overflow = 'hidden'; return () => { document.body.style.overflow = ''; }; }, [open]);
  const save = (next: Item[]) => { setItems(next); localStorage.setItem('cart', JSON.stringify(next)); window.dispatchEvent(new Event('cartUpdated')); };
  const change = (id: string, delta: number) => save(items.map(i => i.productId === id ? { ...i, quantity: i.quantity + delta } : i).filter(i => i.quantity > 0));
  if (!open) return null;
  const count = items.reduce((n,i) => n + i.quantity, 0);
  const total = items.reduce((n,i) => n + i.price * i.quantity, 0);
  return <div className="drawer-backdrop" onClick={onClose}><aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Carrinho" onClick={e => e.stopPropagation()}>
    <div className="cart-drawer-heading"><span className="drawer-icon"><ShoppingCart size={20}/></span><div><strong>Carrinho</strong><small>{count} {count === 1 ? 'item' : 'itens'}</small></div><button aria-label="Fechar carrinho" onClick={onClose}><X size={20}/></button></div>
    <div className="cart-drawer-content">{items.length ? items.map(i => <div className="drawer-item" key={i.productId}>{i.image && <img src={i.image} alt=""/>}<div><strong>{i.name}</strong><span>{money(i.price)}</span></div><div className="drawer-quantity"><button aria-label="Diminuir quantidade" onClick={() => change(i.productId,-1)}><Minus size={15}/></button>{i.quantity}<button aria-label="Aumentar quantidade" onClick={() => change(i.productId,1)}><Plus size={15}/></button></div></div>) : <div className="cart-empty"><span className="drawer-icon"><ShoppingCart size={28}/></span><strong>Seu carrinho está vazio</strong><p>Assim que você escolher um produto, ele aparecerá aqui.</p></div>}</div>
    <div className="cart-drawer-bottom"><div className="drawer-total"><div><small>VALOR TOTAL</small><span>Total dos itens no carrinho</span></div><strong>{money(total)}</strong></div>{items.length ? <Link href="/checkout" onClick={onClose} className="blue-button">Ir para a compra <ArrowUpRight size={16}/></Link> : <button className="blue-button" disabled>Ir para a compra <ArrowUpRight size={16}/></button>}</div>
  </aside></div>;
}
