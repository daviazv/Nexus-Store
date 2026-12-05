import { NextResponse } from 'next/server';
export async function POST(request: Request) {
  const key = process.env.KAFOX_API_KEY;
  if (!key) return NextResponse.json({ error:'Assistente indisponível no momento. Abra um ticket para falar com a equipe.' },{status:503});
  const { message } = await request.json();
  if (typeof message !== 'string' || message.trim().length < 2 || message.length > 1000) return NextResponse.json({error:'Mensagem inválida'},{status:400});
  try { const response = await fetch('https://api.kafox.dev/v1/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({model:process.env.KAFOX_MODEL || 'kafox-free',max_tokens:350,messages:[{role:'system',content:'Você é o assistente da Nexus Store. Responda em português de forma clara e breve. Ajude com navegação, catálogo, compra e atendimento. Nunca invente status de pedido, preço, disponibilidade ou política. Para casos específicos, peça para abrir um ticket. Nunca solicite senha ou dados de pagamento.'},{role:'user',content:message.trim()}]}),signal:AbortSignal.timeout(20000)}); if(!response.ok) throw new Error(`Kafox ${response.status}`); const data=await response.json(); return NextResponse.json({reply:data.choices?.[0]?.message?.content || 'Não consegui responder agora. Abra um ticket para a equipe.'}); } catch { return NextResponse.json({error:'Assistente temporariamente indisponível. Abra um ticket.'},{status:502}); }
}
