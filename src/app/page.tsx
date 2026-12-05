import Link from 'next/link';
import { ArrowRight, BadgeCheck, Headphones, Shield, Zap } from 'lucide-react';
import { getDatabase } from '@/lib/mongodb';
import ProductCard from '@/components/ProductCard';
import type { Product, Category } from '@/types';
import { demoCatalog, previewDemoEnabled } from '@/lib/preview-demo';

export const dynamic = 'force-dynamic';

export default async function Home() {
  let products: Product[] = []; let categories: Category[] = [];
  if (previewDemoEnabled) {
    ({ products, categories } = demoCatalog());
  } else try {
    const db = await getDatabase();
    const [p,c] = await Promise.all([
      db.collection('products').find({}, { projection: { downloadUrl: 0 } }).sort({ createdAt:-1 }).limit(10).toArray(),
      db.collection('categories').find({}).limit(6).toArray(),
    ]);
    products = p.map(i => ({ ...i, _id: i._id.toString() })) as Product[];
    categories = c.map(i => ({ ...i, _id: i._id.toString() })) as Category[];
  } catch {}
  const groups = [...new Set(products.map(p => p.category))];
  return <div className="storefront">
    <section className="hero"><div className="shell hero-inner">
      <div className="hero-pills"><span><Zap/> Entrega Automática</span><span className="green"><Shield/> Compra Segura</span><span><BadgeCheck/> Loja Verificada</span></div>
      <div className="hero-logo"><img src="/nexus-placeholder.svg" alt=""/></div>
      <h1>Bem-vindo à <em>Nexus Store</em></h1>
      <p>A nossa loja se destaca como a referência no mercado, oferecendo uma ampla variedade de produtos digitais com preços competitivos e qualidade incomparável.</p>
      <div className="hero-actions"><Link className="blue-button" href="/products">Ver Produtos <ArrowRight/></Link><Link className="dark-button" href="/categories">Ver Categorias</Link><Link className="round-button" href="/support" aria-label="Atendimento"><Headphones/></Link></div>
      <div className="hero-trust"><span><i><Zap/></i>Rápido</span><b/><span><i className="green"><Shield/></i>Seguro</span><b/><span><i className="pix-mark"><img src="/pix.svg" alt=""/></i>PIX</span></div>
    </div></section>
    <section className="shell category-section"><h2 className="section-pill">Categorias em destaque</h2>
      {categories.length ? <div className="category-carousel">{categories.map(c => <Link href={`/products?category=${encodeURIComponent(c.slug)}`} className="category-card" key={c._id} aria-label={c.name}><img src={c.image || '/nexus-placeholder.svg'} alt={c.name}/></Link>)}</div> : <div className="empty-inline category-empty">Categorias aparecerão aqui quando forem cadastradas.</div>}
      <div className="category-divider"><span/><Link className="more-link" href="/categories">Explorar mais categorias</Link><span/></div>
    </section>
    <section className="shell showcase-section">{groups.length ? groups.map(group => <div className="product-group" key={group}><div className="group-heading"><h2 className="section-pill">{categories.find(c => c.slug === group)?.name || group}</h2><Link href={`/products?category=${encodeURIComponent(group)}`}>Ver todos <ArrowRight size={17}/></Link></div><div className="product-grid">{products.filter(p => p.category === group).map(p => <ProductCard key={p._id} product={p}/>)}</div></div>) : <div className="empty-inline products-empty"><h2>Produtos em breve</h2><p>O catálogo aparecerá aqui assim que for configurado no painel.</p></div>}</section>
  </div>;
}
