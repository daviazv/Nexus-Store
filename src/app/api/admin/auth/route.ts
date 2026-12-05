import { NextResponse } from 'next/server';
import { authenticateAdmin, getClientIP } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { password } = body;

    if (!password) {
      return NextResponse.json(
        { error: 'Senha é obrigatória' },
        { status: 400 }
      );
    }

    // Pega o IP do cliente
    const clientIP = getClientIP() || 'unknown';

    console.log(`🔐 Tentativa de login admin do IP: ${clientIP}`);

    // Autentica o admin (verifica IP e senha)
    const result = await authenticateAdmin(password, clientIP);

    if (!result.success) {
      // Log de falha
      console.log(`❌ Falha no login: ${result.message} - IP: ${clientIP}`);
      
      return NextResponse.json(
        { error: result.message },
        { status: 401 }
      );
    }

    // Log de sucesso
    console.log(`✅ Login admin bem-sucedido - IP: ${clientIP}`);

    // Retorna o token
    return NextResponse.json({
      success: true,
      message: result.message,
      token: result.token,
    });

  } catch (error) {
    console.error('❌ Erro no endpoint de autenticação:', error);
    return NextResponse.json(
      { error: 'Erro interno do servidor' },
      { status: 500 }
    );
  }
}
