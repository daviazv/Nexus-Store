'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle, ChevronRight, Clock, Copy, Home } from 'lucide-react';

type OrderItem = { productId: string; name: string; price: number; quantity: number };
type Order = { orderId: string; items: OrderItem[]; totalAmount: number; status: string; pixCode?: string; pixQRCodeUrl?: string; demo?: boolean };
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export default function PaymentPage({ params }: { params: { txid: string } }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState('pending');
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [downloads, setDownloads] = useState<{ name: string; url: string }[]>([]);

  useEffect(() => {
    let active = true;
    fetch(`/api/orders/${encodeURIComponent(params.txid)}`).then(r => { if (!r.ok) throw new Error('Pedido não encontrado'); return r.json(); }).then((data: Order) => { if (active) { setOrder(data); setStatus(data.status === 'completed' ? 'approved' : data.status); } }).catch(e => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [params.txid]);

  useEffect(() => {
    if (!order || status !== 'pending') return;
    const check = async () => {
      try {
        const r = await fetch(`/api/payment/status?txid=${encodeURIComponent(params.txid)}&orderId=${encodeURIComponent(order.orderId)}`);
        const data = await r.json();
        if (r.ok && data.status === 'approved') { setStatus('approved'); localStorage.removeItem('cart'); window.dispatchEvent(new Event('cartUpdated')); }
        else if (r.ok && data.status === 'cancelled') setStatus('cancelled');
      } catch {}
    };
    check(); const timer = setInterval(check, 10000); return () => clearInterval(timer);
  }, [order,status,params.txid]);

  useEffect(() => {
    if (status !== 'approved') return;
    const token = localStorage.getItem(`order:${params.txid}`); if (!token) return;
    fetch(`/api/orders/${encodeURIComponent(params.txid)}/delivery`, { headers: { 'x-order-token': token } }).then(r => r.ok ? r.json() : null).then(data => { if (data?.downloads) setDownloads(data.downloads); }).catch(() => {});
  }, [status,params.txid]);

  const simulate = async () => {
    const token = localStorage.getItem(`order:${params.txid}`);
    if (!token) { setError('Código do pedido de teste não encontrado neste navegador.'); return; }
    setSimulating(true);
    try {
      const r = await fetch('/api/preview/pay', { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-order-token': token }, body: JSON.stringify({ txid: params.txid }) });
      if (!r.ok) throw new Error('Não foi possível simular o pagamento.');
      setStatus('approved'); localStorage.removeItem('cart'); window.dispatchEvent(new Event('cartUpdated'));
    } catch (e) { setError((e as Error).message); } finally { setSimulating(false); }
  };

  if (!order) return <div className="catalog-bg"><div className="shell catalog-inner">{error || 'Carregando pedido...'}</div></div>;
  return <div className="catalog-bg"><div className="shell catalog-inner order-page"><h1>Pedido #{order.orderId}</h1><div className="breadcrumb"><Home size={17}/><Link href="/">Início</Link><ChevronRight size={17}/><strong>Compra</strong></div>
    <section className="store-panel order-panel"><div className="order-panel-heading"><h2>{order.demo ? 'Pagamento de demonstração' : 'Pagamento Pix'}</h2><span className={status === 'approved' ? 'paid' : 'pending'}>{status === 'approved' ? <><CheckCircle size={18}/> Pago</> : status === 'cancelled' ? 'Pagamento encerrado' : <><Clock size={18}/> Aguardando pagamento</>}</span></div>
      {order.demo && <div className="demo-payment-notice">Pedido de teste: nenhum PIX real será gerado e nenhum valor será cobrado.</div>}
      {status === 'pending' && (order.demo ? <button className="blue-button simulate-button" disabled={simulating} onClick={simulate}>{simulating ? 'Simulando...' : 'Simular pagamento aprovado'}</button> : <><div className="order-qr">{order.pixQRCodeUrl && <img src={order.pixQRCodeUrl} alt="QR Code Pix"/>}</div><label>Código copia e cola</label><div className="order-copy"><input className="store-field" value={order.pixCode || ''} readOnly/><button aria-label="Copiar código" onClick={() => { navigator.clipboard.writeText(order.pixCode || ''); setCopied(true); }}><Copy size={18}/></button></div>{copied && <p className="text-green-400">Copiado!</p>}<div className="order-instructions"><strong>Como pagar com PIX</strong><ol><li>Abra o aplicativo do seu banco.</li><li>Escaneie o QR Code ou use o código.</li><li>Confira o valor e confirme o pagamento.</li></ol></div></>)}
      {status === 'approved' && <div className="order-success"><CheckCircle size={28}/><strong>{order.demo ? 'Pagamento simulado com sucesso' : 'Pagamento confirmado'}</strong><p>{order.demo ? 'Este pedido serviu apenas para visualizar o fluxo da loja.' : 'Seu pedido foi confirmado. Confira seus produtos abaixo.'}</p></div>}
      {error && <p className="order-error">{error}</p>}
    </section>
    <section className="store-panel order-panel"><h2>Itens do pedido</h2>{order.items.map(item => <div className="order-item" key={item.productId}><span>{item.name} × {item.quantity}</span><strong>{money(item.price * item.quantity)}</strong></div>)}<div className="order-total"><span>Total</span><strong>{money(order.totalAmount)}</strong></div>{status === 'approved' && downloads.length > 0 && <div className="order-downloads"><h3>Seus produtos</h3>{downloads.map((d,i) => <a key={i} className="blue-button" href={d.url} target="_blank" rel="noopener noreferrer">Acessar {d.name}</a>)}</div>}<Link className="order-help" href="/support">Precisa de ajuda?</Link></section>
  </div></div>;
}
