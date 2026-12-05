import Link from 'next/link';
import { ArrowRight, Headphones, Shield, Zap } from 'lucide-react';

export const metadata = { title: 'Sobre nós' };

export default function AboutPage() {
  return <div className="reference-page"><div className="shell reference-inner">
    <span className="reference-eyebrow">Nexus Store</span>
    <h1>Sobre nós</h1>
    <p className="reference-lead">A nossa loja se destaca como a referência no mercado, oferecendo uma ampla variedade de produtos digitais com preços competitivos e qualidade incomparável.</p>
    <div className="reference-grid"><div className="reference-card"><Zap/><h2>Entrega Automática</h2><p>Os detalhes da entrega aparecem em cada produto cadastrado.</p></div><div className="reference-card"><Shield/><h2>Compra Segura</h2><p>O pagamento PIX é processado pela Z.PAY.</p></div><div className="reference-card"><Headphones/><h2>Atendimento</h2><p>Abra um ticket e acompanhe a resposta pela loja.</p></div></div>
    <Link href="/products" className="blue-button reference-cta">Ver produtos <ArrowRight size={17}/></Link>
  </div></div>;
}
