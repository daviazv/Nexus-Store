'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Home, Menu, Package, ShoppingBag, UserRound, Wallet } from 'lucide-react';

type SavedOrder = { txid: string; orderId: string; status: string; totalAmount: number; items: { quantity: number }[] };
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function Account() {
  const [orders, setOrders] = useState<SavedOrder[]>([]);
  useEffect(() => {
    let ids: string[] = [];
    try { ids = JSON.parse(localStorage.getItem('nexusOrders') || '[]'); } catch {}
    Promise.all(ids.map(async id => { try { const r = await fetch(`/api/orders/${encodeURIComponent(id)}`); return r.ok ? { ...await r.json(), txid: id } : null; } catch { return null; } })).then(all => setOrders(all.filter(Boolean) as SavedOrder[]));
  }, []);
  const paid = orders.filter(o => o.status === 'completed');
  const total = paid.reduce((n,o) => n + o.totalAmount, 0);
  const count = paid.reduce((n,o) => n + o.items.reduce((x,i) => x + i.quantity, 0), 0);
  return <div className="account-page"><div className="shell account-inner">
    <div className="account-visitor"><span className="visitor-avatar">V</span><div><strong>Visitante</strong><span>Perfil público</span></div><button aria-label="Menu da conta" onClick={() => document.getElementById('account-orders')?.scrollIntoView({behavior:'smooth'})}><Menu size={22}/></button></div>
    <h1>Perfil</h1><div className="breadcrumb"><Home size={17}/><Link href="/">Início</Link><ChevronRight size={17}/><span>Dashboard</span><ChevronRight size={17}/><strong>Perfil</strong></div>
    <section className="account-panel"><div className="account-panel-heading"><span className="account-icon"><UserRound/></span><div><h2>Perfil</h2><p>Acompanhe seus pedidos neste navegador.</p></div></div><div className="account-current"><span className="visitor-avatar">V</span><div><small>CONTA ATUAL</small><strong>Visitante</strong></div></div><p>Guarde o link de cada pedido para acompanhar suas compras e acessar os produtos entregues.</p><Link href="#account-orders" className="blue-button">Ver minhas compras</Link></section>
    <section className="account-panel" id="account-orders"><div className="account-panel-heading"><span className="account-icon"><Wallet/></span><div><h2>Resumo da conta</h2><p>Compras registradas neste navegador.</p></div></div><div className="account-stats"><div><span className="account-icon"><ShoppingBag/></span><small>TOTAL COMPRADO</small><strong>{money(total)}</strong><p>Valor dos pedidos concluídos</p></div><div><span className="account-icon"><Package/></span><small>QUANTIDADE COMPRADA</small><strong>{count} {count === 1 ? 'ITEM' : 'ITENS'}</strong><p>Itens dos pedidos concluídos</p></div></div><h3>Minhas compras</h3>{orders.length ? <div className="account-orders">{orders.map(o => <Link href={`/checkout/${o.txid}`} key={o.txid}><strong>{o.orderId}</strong><span>{o.status === 'completed' ? 'Pago' : o.status === 'cancelled' ? 'Encerrado' : 'Aguardando pagamento'} · {money(o.totalAmount)}</span></Link>)}</div> : <p className="account-no-orders">Nenhuma compra encontrada neste navegador.</p>}</section>
  </div></div>;
}
