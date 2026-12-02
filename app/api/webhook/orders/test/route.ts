import { InvalidWebhookSignatureError, WebhookSignatureValidator } from 'mercadopago';
import { NextResponse } from 'next/server';
import { readJsonBody, RequestBodyError } from '@/lib/server/http';

// Acknowledge signed fictitious events only. This receiver deliberately has no
// database, payment client, reconciliation, stock or email dependencies.
export async function POST(request: Request) {
  const reply = (body: unknown, status = 200) => NextResponse.json(body, { status });
  try {
    const secret = process.env.MP_ORDERS_TEST_WEBHOOK_SECRET || process.env.MP_ORDERS_WEBHOOK_SECRET;
    if (!secret) return reply({ error: 'Homologação indisponível.' }, 503);
    const id = new URL(request.url).searchParams.get('data.id');
    const signature = request.headers.get('x-signature');
    const requestId = request.headers.get('x-request-id');
    if (!id || !/^ORDTST[A-Za-z0-9]{8,80}$/i.test(id) || !signature || !requestId || requestId.length > 200) {
      return reply({ error: 'Notificação de teste inválida.' }, 400);
    }
    WebhookSignatureValidator.validate({ xSignature: signature, xRequestId: requestId, dataId: id.toLowerCase(), secret });
    const timestamp = signature.split(',').map(part => part.trim()).find(part => part.startsWith('ts='))?.slice(3);
    const parsed = Number(timestamp);
    const millis = parsed < 1e12 ? parsed * 1000 : parsed;
    if (!timestamp || !/^\d+$/.test(timestamp) || !Number.isSafeInteger(parsed) || Math.abs(Date.now() - millis) > 600000) {
      return reply({ error: 'Assinatura expirada.' }, 401);
    }
    const body = await readJsonBody(request, 4096) as { type?: unknown; live_mode?: unknown; data?: { id?: unknown } } | null;
    if (!body || body.type !== 'order' || body.live_mode !== false || typeof body.data?.id !== 'string'
      || body.data.id.toLowerCase() !== id.toLowerCase()) return reply({ error: 'Evento fora da homologação.' }, 400);
    return reply({ received: true, environment: 'test', businessActions: false });
  } catch (error) {
    if (error instanceof InvalidWebhookSignatureError) return reply({ error: 'Assinatura inválida.' }, 401);
    if (error instanceof RequestBodyError) return reply({ error: error.message }, error.status);
    return reply({ error: 'Notificação de teste inválida.' }, 400);
  }
}
