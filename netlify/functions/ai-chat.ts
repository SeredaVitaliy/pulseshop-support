import type { Config } from '@netlify/functions';
import OpenAI from 'openai';

interface ChatPayload {
  message: string;
  history?: Array<{ sender: string; text: string }>;
  products?: Array<{
    id: string;
    name: string;
    category: string;
    price: number;
    stock: number;
    description: string;
    specs: string[];
  }>;
  orders?: Array<{
    number: string;
    status: string;
    total: number;
    trackingCode: string | null;
    items: Array<{ productName: string; quantity: number }>;
  }>;
}

export default async (req: Request) => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  const body = (await req.json().catch(() => null)) as ChatPayload | null;
  if (!body?.message?.trim()) {
    return Response.json({ error: 'Message is required' }, { status: 400 });
  }

  const openai = new OpenAI();

  const systemPrompt = `Ты — умный, дружелюбный AI-консультант магазина электроники PulseShop.
Отвечай кратко, живо и по-человечески на русском языке.

Вот актуальный каталог товаров (цены в ₽):
${JSON.stringify(body.products || [], null, 2)}

Вот заказы текущего клиента:
${JSON.stringify(body.orders || [], null, 2)}

Правила:
1. Если клиент спрашивает про популярные товары, ассортимент, подбор по бюджету или характеристикам — порекомендуй 1–3 подходящих товара из каталога (только с stock > 0) и верни их id в массиве "recommendedProductIds".
2. Если клиент спрашивает про заказ — отвечай точными данными из списка заказов (статус, состав, трек-код).
3. Если клиент просит отменить заказ — если статус заказа PAID или PENDING, укажи его номер в "cancelOrderNumber" и подтверди отмену. Если SHIPPED или DELIVERED — объясни, что заказ уже передан в доставку и предложи позвать оператора.
4. Если клиент просит живого человека/оператора/менеджера — поставь "escalateToOperator": true и заполни короткое "summary" на русском.
5. Всегда отвечай СТРОГО валидным JSON формата:
{
  "reply": "текст ответа клиенту",
  "recommendedProductIds": ["id1"],
  "cancelOrderNumber": null,
  "escalateToOperator": false,
  "summary": null
}`;

  const historyMessages = (body.history || []).slice(-8).map((m) => ({
    role: (m.sender === 'CUSTOMER' ? 'user' : 'assistant') as 'user' | 'assistant',
    content: m.text,
  }));

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4.1-mini',
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        ...historyMessages,
        { role: 'user', content: body.message },
      ],
    });

    const raw = completion.choices[0]?.message?.content || '{}';
    const parsed = JSON.parse(raw) as {
      reply?: string;
      recommendedProductIds?: string[];
      cancelOrderNumber?: string | null;
      escalateToOperator?: boolean;
      summary?: string | null;
    };

    return Response.json({
      reply: parsed.reply || 'Чем ещё могу помочь?',
      recommendedProductIds: Array.isArray(parsed.recommendedProductIds)
        ? parsed.recommendedProductIds
        : [],
      cancelOrderNumber: parsed.cancelOrderNumber || null,
      escalateToOperator: Boolean(parsed.escalateToOperator),
      summary: parsed.summary || null,
    });
  } catch (err) {
    return Response.json(
      { error: (err as Error).message || 'AI Gateway error' },
      { status: 502 },
    );
  }
};

export const config: Config = {
  path: '/api/ai-chat',
  method: 'POST',
};
