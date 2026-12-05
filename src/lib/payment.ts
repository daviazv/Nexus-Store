const BASE_URL = process.env.ZPAY_BASE_URL || 'https://zpaysolution.com/api/v1';

function headers() {
  const id = process.env.ZPAY_CLIENT_ID;
  const secret = process.env.ZPAY_CLIENT_SECRET;
  if (!id || !secret) throw new Error('Z.PAY não configurada');
  return { 'client-id': id, 'client-secret': secret, 'Content-Type': 'application/json' };
}

export type ZPayPayment = {
  paymentId: string;
  status: 'pending' | 'paid' | 'expired' | 'failed';
  amount: number;
  copyPaste?: string;
  qrCodeBase64?: string;
  pix?: { copyPaste?: string; qrCodeBase64?: string; qrcodeUrl?: string };
};

async function request(path: string, init: RequestInit = {}): Promise<ZPayPayment> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: { ...headers(), ...init.headers },
    cache: 'no-store',
    signal: AbortSignal.timeout(10000),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data?.code || data?.error?.code || `Z.PAY HTTP ${response.status}`);
  return data;
}

export const zpay = {
  create(amount: number, payerName: string, description: string, idempotencyKey: string) {
    return request('/payments', { method: 'POST', body: JSON.stringify({ amount, payerName, description, idempotencyKey }) });
  },
  get(paymentId: string) {
    return request(`/payments/${encodeURIComponent(paymentId)}`);
  },
};
