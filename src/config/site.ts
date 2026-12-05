export const siteConfig = {
  name: 'Nexus Store',
  description: 'Produtos digitais com entrega rápida, compra segura e atendimento dedicado.',
  url: process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
  navigation: [
    { name: 'Início', href: '/' },
    { name: 'Categorias', href: '/categories' },
    { name: 'Catálogo', href: '/products' },
    { name: 'Atendimento', href: '/support' },
  ],
};
