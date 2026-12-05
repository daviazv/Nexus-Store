'use client';
import { useRouter } from 'next/navigation';
import CartDrawer from '@/components/CartDrawer';

export default function CartPage() {
  const router = useRouter();
  return <div className="cart-route"><CartDrawer open onClose={() => router.push('/products')}/></div>;
}
