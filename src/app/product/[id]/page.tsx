'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight, ChevronRight, Home, Shield, ShoppingCart, Zap } from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import type { Product } from '@/types';

const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function ProductPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    fetch(`/api/products/${encodeURIComponent(params.id)}`).then(r => r.ok ? r.json() : null).then(async (p: Product | null) => {
      if (!mounted) return;
      setProduct(p); setLoading(false);
      if (p) { try { const r = await fetch(`/api/products?category=${encodeURIComponent(p.category)}&limit=5`); if (r.ok && mounted) setSimilar((await r.json()).filter((x: Product) => x._id !== p._id)); } catch {} }
    }).catch(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [params.id]);
  const add = (buy = false) => {
    if (!product || product.stock < 1) return;
    let cart: { productId: string; name: string; image: string; price: number; quantity: number }[] = [];
    try { cart = JSON.parse(localStorage.getItem('cart') || '[]'); } catch {}
    const item = cart.find(i => i.productId === product._id);
    if (item) item.quantity = Math.min(item.quantity + 1, product.stock);
    else cart.push({ productId: product._id, name: product.name, image: product.image, price: product.price, quantity: 1 });
    localStorage.setItem('cart', JSON.stringify(cart)); window.dispatchEvent(new Event('cartUpdated'));
    if (buy) router.push('/checkout'); else window.dispatchEvent(new Event('openCart'));
  };
  if (loading) return <div className="product-page shell product-loading">Carregando produto...</div>;
  if (!product) return <div className="product-page shell product-loading"><h1>Produto não encontrado</h1><Link href="/products" className="blue-button">Ver catálogo <ArrowRight size={17}/></Link></div>;
  return <div className="product-page"><div className="shell product-inner"><div className="breadcrumb"><Home size={16}/><Link href="/">Início</Link><ChevronRight size={16}/><Link href={`/products?category=${encodeURIComponent(product.category)}`}>{product.category}</Link><ChevronRight size={16}/><strong>{product.name}</strong></div>
    <div className="product-detail"><div><div className="product-main-image"><img src={product.image || '/nexus-placeholder.svg'} alt={product.name}/></div><div className="product-description"><h2>Descrição</h2><p>{product.description || 'Sem descrição cadastrada.'}</p></div></div><div><div className="product-buy-panel"><h1>{product.name}</h1><span className="delivery-badge"><Zap size={15}/> Entrega Automática</span><strong className="product-price">{money(product.price)}</strong><button disabled={product.stock < 1} onClick={() => add(true)} className="blue-button"><ShoppingCart size={18}/> {product.stock < 1 ? 'Indisponível' : 'Comprar agora'}</button><button disabled={product.stock < 1} onClick={() => add()} className="dark-button"><ShoppingCart size={18}/> Adicionar ao carrinho</button></div><div className="product-assurance"><div><span><Shield/></span><div><strong>Compra Segura</strong><p>Pagamento PIX processado de forma segura</p></div></div><div><span><Zap/></span><div><strong>Entrega Automática</strong><p>A entrega começa após a confirmação do pagamento</p></div></div></div><div className="product-payment"><strong>Métodos de pagamentos</strong><div>◆ PIX <span>à vista</span></div></div></div></div>
    {similar.length > 0 && <section className="similar-products"><h2>Produtos Similares</h2><div className="product-grid">{similar.map(p => <ProductCard key={p._id} product={p}/>)}</div></section>}
  </div></div>;
}
