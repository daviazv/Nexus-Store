'use client';

import { useState } from 'react';
import { Plus, Minus, ShoppingCart } from 'lucide-react';
import type { Product } from '@/types';

interface AddToCartButtonProps {
  product: Product;
  variant?: 'default' | 'large';
}

export default function AddToCartButton({ product, variant = 'default' }: AddToCartButtonProps) {
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [tempQuantity, setTempQuantity] = useState('');

  const maxQuantity = product.stock;

  const handleQuantityClick = () => {
    setIsEditing(true);
    setTempQuantity(String(quantity));
  };

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    setTempQuantity(value);
  };

  const handleQuantityBlur = () => {
    const newQuantity = parseInt(tempQuantity) || 1;
    const finalQuantity = Math.max(1, Math.min(newQuantity, maxQuantity));
    setQuantity(finalQuantity);
    setIsEditing(false);
    setTempQuantity('');
  };

  const handleQuantityKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleQuantityBlur();
    }
  };

  const increaseQuantity = () => {
    if (quantity < maxQuantity) {
      setQuantity(quantity + 1);
    }
  };

  const decreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity(quantity - 1);
    }
  };

  const addToCart = () => {
    setIsAdding(true);

    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    
    const existingItemIndex = cart.findIndex(
      (item: any) => item.productId === product._id
    );

    if (existingItemIndex > -1) {
      const newQuantity = cart[existingItemIndex].quantity + quantity;
      const finalQuantity = Math.min(newQuantity, maxQuantity);
      cart[existingItemIndex].quantity = finalQuantity;
    } else {
      cart.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: Math.min(quantity, maxQuantity),
      });
    }

    localStorage.setItem('cart', JSON.stringify(cart));
    window.dispatchEvent(new Event('cartUpdated'));

    setTimeout(() => {
      setIsAdding(false);
      setQuantity(1);
    }, 1000);
  };

  const isLarge = variant === 'large';

  if (product.stock === 0) {
    return (
      <button
        disabled
        className={`w-full bg-gray-600 text-gray-400 ${isLarge ? 'py-4' : 'py-3'} rounded-xl font-bold cursor-not-allowed opacity-50`}
      >
        Fora de Estoque
      </button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-medium text-gray-400">Quantidade:</span>
        <div className="flex items-center gap-2 bg-surface border border-white/10 rounded-lg px-3 py-2">
          <button
            onClick={decreaseQuantity}
            disabled={quantity <= 1}
            className="text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Diminuir quantidade"
          >
            <Minus size={18} />
          </button>

          {isEditing ? (
            <input
              type="text"
              inputMode="numeric"
              value={tempQuantity}
              onChange={handleQuantityChange}
              onBlur={handleQuantityBlur}
              onKeyDown={handleQuantityKeyDown}
              className="w-12 text-center font-semibold text-white bg-transparent border-none outline-none"
              autoFocus
            />
          ) : (
            <button
              onClick={handleQuantityClick}
              className="w-12 text-center font-semibold text-white hover:text-primary-500 transition-colors"
            >
              {quantity}
            </button>
          )}

          <button
            onClick={increaseQuantity}
            disabled={quantity >= maxQuantity}
            className="text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            aria-label="Aumentar quantidade"
          >
            <Plus size={18} />
          </button>
        </div>
        {maxQuantity <= 10 && (
          <span className="text-orange-400 text-sm font-medium">
            Máx: {maxQuantity}
          </span>
        )}
      </div>

      <button
        onClick={addToCart}
        disabled={isAdding}
        className={`w-full bg-primary-500 text-white ${isLarge ? 'py-4 text-lg' : 'py-3 text-base'} rounded-xl font-bold hover:bg-primary-600 transition-all duration-300 shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transform hover:scale-105`}
      >
        <ShoppingCart size={isLarge ? 24 : 20} />
        <span>{isAdding ? 'Adicionado!' : 'Adicionar ao Carrinho'}</span>
      </button>
    </div>
  );
}
