import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { headers } from 'next/headers';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const ADMIN_ALLOWED_IPS = process.env.ADMIN_ALLOWED_IPS || '*';
const JWT_SECRET = process.env.JWT_SECRET || '';

// Verifica se a senha do admin está correta
export async function verifyAdminPassword(password: string): Promise<boolean> {
  if (!ADMIN_PASSWORD) {
    console.error('⚠️ ADMIN_PASSWORD não configurado no .env.local');
    return false;
  }
  
  // Compara a senha fornecida com a senha do .env
  // Para produção, considere usar hash bcrypt
  return password === ADMIN_PASSWORD;
}

// Verifica se o IP está autorizado
export function isIPAllowed(ip: string): boolean {
  // Se for *, permite qualquer IP
  if (ADMIN_ALLOWED_IPS === '*') {
    return true;
  }
  
  // Lista de IPs permitidos
  const allowedIPs = ADMIN_ALLOWED_IPS.split(',').map(ip => ip.trim());
  
  return allowedIPs.includes(ip);
}

// Pega o IP real do usuário (considerando proxies)
export function getClientIP(): string | null {
  const headersList = headers();
  
  // Tenta pegar de vários headers (para funcionar com proxies/CDN)
  const forwardedFor = headersList.get('x-forwarded-for');
  const realIP = headersList.get('x-real-ip');
  const cfIP = headersList.get('cf-connecting-ip'); // Cloudflare
  
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }
  
  if (realIP) {
    return realIP;
  }
  
  if (cfIP) {
    return cfIP;
  }
  
  return null;
}

// Gera um token JWT para o admin
export function generateAdminToken(): string {
  if (!JWT_SECRET) throw new Error('JWT_SECRET não configurado');
  return jwt.sign(
    { 
      role: 'admin',
      timestamp: Date.now()
    },
    JWT_SECRET,
    { expiresIn: '24h' } // Token expira em 24 horas
  );
}

// Verifica se o token JWT é válido
export function verifyAdminToken(token: string): boolean {
  if (!JWT_SECRET) return false;
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { role: string };
    return decoded.role === 'admin';
  } catch (error) {
    return false;
  }
}

// Middleware de autenticação completo
export async function authenticateAdmin(password: string, ip: string): Promise<{
  success: boolean;
  message: string;
  token?: string;
}> {
  // 1. Verifica o IP
  if (!isIPAllowed(ip)) {
    return {
      success: false,
      message: '🚫 Acesso negado: IP não autorizado'
    };
  }
  
  // 2. Verifica a senha
  const isPasswordValid = await verifyAdminPassword(password);
  
  if (!isPasswordValid) {
    return {
      success: false,
      message: '❌ Senha incorreta'
    };
  }
  
  // 3. Gera o token
  const token = generateAdminToken();
  
  return {
    success: true,
    message: '✅ Autenticado com sucesso',
    token
  };
}
