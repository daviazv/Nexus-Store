'use client';
import Link from 'next/link';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const faqs = [
  { question: 'Como faço uma compra?', answer: 'Escolha um produto cadastrado na loja, adicione ao carrinho e finalize o pedido no checkout. O pagamento é feito por PIX.' },
  { question: 'Como recebo meu pedido?', answer: 'Após a confirmação do pagamento, acompanhe a entrega na página do pedido. O prazo e as instruções dependem do produto escolhido.' },
  { question: 'Onde vejo minhas compras?', answer: 'Os pedidos feitos neste navegador aparecem em Minha Conta. Guarde também o link do pedido para consultá-lo depois.' },
  { question: 'Como falo com a loja?', answer: 'Abra um ticket na página de Atendimento e guarde o código de acesso para acompanhar a resposta.' },
];

export default function FAQPage() {
  const [open, setOpen] = useState<number | null>(0);
  return <div className="reference-page"><div className="shell reference-inner"><span className="reference-eyebrow">Ajuda</span><h1>Perguntas frequentes</h1><p className="reference-lead">Encontre respostas para as dúvidas mais comuns.</p><div className="faq-list">{faqs.map((faq,i) => <div className="faq-item" key={faq.question}><button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)}>{faq.question}<ChevronDown size={19} className={open === i ? 'rotate-180' : ''}/></button>{open === i && <p>{faq.answer}</p>}</div>)}</div><Link className="more-link" href="/support">Precisa de ajuda? Abra um ticket</Link></div></div>;
}
