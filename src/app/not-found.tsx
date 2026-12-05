import Link from 'next/link';
import { Home, ArrowLeft, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center">
        <div className="mb-8">
          <h1 className="text-9xl md:text-[200px] font-bold bg-gradient-to-r from-primary-400 to-primary-600 bg-clip-text text-transparent">
            404
          </h1>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Página Não Encontrada
          </h2>
          <p className="text-gray-400 text-base md:text-lg max-w-md mx-auto">
            A página que você está procurando não existe ou foi movida para outro lugar.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-primary-500 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-semibold text-sm md:text-base hover:bg-primary-600 transition-colors shadow-lg shadow-primary-500/30"
          >
            <Home size={20} />
            <span>Voltar para Home</span>
          </Link>

          <Link
            href="/products"
            className="inline-flex items-center justify-center gap-2 bg-white/5 border border-white/10 text-white px-6 py-3 md:px-8 md:py-4 rounded-xl font-semibold text-sm md:text-base hover:bg-white/10 transition-colors"
          >
            <Search size={20} />
            <span>Ver Produtos</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
