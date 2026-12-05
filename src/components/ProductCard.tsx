'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ShoppingCart, Zap, ImageIcon } from 'lucide-react';
import type { Product } from '@/types';

export default function ProductCard({ product }: { product: Product }) {
  const [added, setAdded] = useState(false);
  const add = () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const item = cart.find((i: { productId: string }) => i.productId === product._id);
    if (item) item.quantity++; else cart.push({ productId: product._id, name: product.name, image: product.image, price: product.price, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart)); window.dispatchEvent(new Event('cartUpdated')); window.dispatchEvent(new Event('openCart')); setAdded(true); setTimeout(() => setAdded(false), 1800);
  };
  return <article className="product-card"><Link href={`/product/${product._id}`} className="product-image">{product.image ? <img src={product.image} alt={product.name} /> : <ImageIcon size={56}/>}<span className="fast-badge"><Zap size={18}/></span></Link>
    <div className="product-body"><Link href={`/product/${product._id}`} className="product-title">{product.name}</Link><div className="product-bottom"><strong>{product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong><div className="product-payment-row"><span>À vista no PIX</span><span className="payment-icons"><i><img src="/pix.svg" alt="PIX"/></i><i><Zap size={15}/></i></span></div></div><button disabled={product.stock < 1} onClick={add} className="blue-button buy-button"><ShoppingCart size={18}/>{product.stock < 1 ? 'Indisponível' : added ? 'Adicionado!' : 'Comprar agora'}</button></div>
  </article>;
}
