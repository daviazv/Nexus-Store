'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function CheckoutPage() {
  const router = useRouter();
  const [cart, setCart] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      const parsedCart = JSON.parse(savedCart);
      if (parsedCart.length === 0) {
        router.push('/cart');
      } else {
        setCart(parsedCart);
      }
    } else {
      router.push('/cart');
    }
  }, [router]);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(price);
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handleCheckout = async () => {
    if (!customerName || !customerEmail) {
      alert('Por favor, preencha todos os campos');
      return;
    }

    setLoading(true);

    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerEmail,
          items: cart,
          totalAmount,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem(`order:${data.txid}`, data.accessToken);
        const savedOrders = JSON.parse(localStorage.getItem('nexusOrders') || '[]');
        localStorage.setItem('nexusOrders', JSON.stringify([data.txid, ...savedOrders.filter((id: string) => id !== data.txid)]));
        router.push(`/checkout/${data.txid}`);
      } else {
        alert(data.error || 'Erro ao gerar pagamento');
        setLoading(false);
      }
    } catch (error) {
      alert('Erro ao processar checkout');
      setLoading(false);
    }
  };

  return (
    <div className="reference-page checkout-page">
      <div className="shell reference-inner" style={{maxWidth:680}}>
          <div className="store-panel">
            <h1 className="text-2xl md:text-3xl font-bold text-white mb-6">Finalizar Compra</h1>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-white mb-2">Seu nome completo</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Seu nome completo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-white mb-2">Email</label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-black border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="seu@email.com"
                />
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 mb-6">
              <div className="flex justify-between text-lg font-bold mb-2">
                <span className="text-white">Total</span>
                <span className="text-primary-500">{formatPrice(totalAmount)}</span>
              </div>
            </div>

            <button
              onClick={handleCheckout}
              disabled={loading}
              className="w-full bg-primary-500 text-white py-3 md:py-4 rounded-xl font-bold hover:bg-primary-600 transition-colors disabled:opacity-50 shadow-lg shadow-primary-500/30 text-sm md:text-base"
            >
              {loading ? 'Criando pedido...' : 'Continuar para pagamento'}
            </button>
          </div>
      </div>
    </div>
  );
}
