import Link from 'next/link';
import { BadgeCheck } from 'lucide-react';
import { siteConfig } from '@/config/site';

export default function Footer() {
  return <footer className="store-footer"><div className="shell footer-inner">
    <div className="footer-brand"><span className="footer-logo"><img src="/nexus-placeholder.svg" alt=""/></span><strong>{siteConfig.name}</strong><BadgeCheck size={18} fill="#2978ff" color="#2978ff"/></div>
    <nav className="footer-grid"><div><h3>Navegação</h3><Link href="/">Início</Link><Link href="/categories">Categorias</Link><Link href="/products">Catálogo</Link></div><div><h3>Empresa</h3><Link href="/terms">Termos e Serviços</Link><Link href="/terms">Termos de uso</Link></div><div><h3>Conta</h3><Link href="/account">Minha conta</Link><Link href="/dashboard/purchases">Minhas compras</Link><Link href="/support">Atendimento</Link></div></nav>
    <p className="copyright">Copyright © {siteConfig.name} — Todos os direitos reservados</p>
  </div></footer>;
}
