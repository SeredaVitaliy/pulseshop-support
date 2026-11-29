import { Inject, Injectable, Logger } from '@nestjs/common';
import type { Order, Product, SupportTicket } from '@pulseshop/shared';
import { StoreService } from '../store/store.service';

export interface BotReplyResult {
  text: string;
  productCards?: Product[];
  escalateToOperator?: boolean;
  summary?: string;
}

const ORDER_STATUS_RU: Record<Order['status'], string> = {
  PENDING: 'Ожидает оплаты',
  PAID: 'Оплачен, готовится к отправке',
  SHIPPED: 'В пути',
  DELIVERED: 'Доставлен',
  CANCELLED: 'Отменён',
};

@Injectable()
export class AiSupportService {
  private readonly logger = new Logger(AiSupportService.name);

  constructor(@Inject(StoreService) private readonly store: StoreService) {}

  async generateReply(ticket: SupportTicket, userText: string): Promise<BotReplyResult> {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (apiKey) {
      try {
        return await this.callOpenAiWithTools(ticket, userText, apiKey);
      } catch (err) {
        this.logger.warn(`LLM fallback to deterministic engine: ${(err as Error).message}`);
      }
    }

    return this.runDeterministicAssistant(ticket, userText);
  }

  private runDeterministicAssistant(ticket: SupportTicket, rawText: string): BotReplyResult {
    const text = rawText.toLowerCase();

    // 1. Escalation to human operator
    if (
      text.includes('оператор') ||
      text.includes('человек') ||
      text.includes('менеджер') ||
      text.includes('поддержк') ||
      text.includes('позови')
    ) {
      return {
        text: 'Понял вас! Передаю диалог живому оператору — он уже видит вашу историю заказов и подключится в этом чате в ближайшее время.',
        escalateToOperator: true,
        summary: `Клиент запросил оператора: «${rawText.slice(0, 100)}»`,
      };
    }

    // 2. Cancel order intent
    const orderMatch = rawText.match(/(?:^|[\s#])(\d{4})(?!\d)/);
    if (text.includes('отмен') || text.includes('возврат')) {
      const targetNumber = orderMatch?.[1];
      if (!targetNumber) {
        const orders = this.store.listOrders(ticket.customerId);
        if (orders.length === 0) {
          return { text: 'У вас пока нет оформленных заказов.' };
        }
        const list = orders
          .slice(0, 3)
          .map((o) => `#${o.number} (${ORDER_STATUS_RU[o.status]}, ${o.total.toLocaleString('ru-RU')} ₽)`)
          .join(', ');
        return {
          text: `Уточните, пожалуйста, номер заказа для отмены. Ваши последние заказы: ${list}.`,
        };
      }

      try {
        const { order, changed } = this.store.cancelOrder(targetNumber, ticket.customerId);
        if (!changed) {
          return { text: `Заказ #${order.number} уже был отменён ранее.` };
        }
        return {
          text: `Готово! Заказ #${order.number} отменён, товары возвращены на склад, а средства будут возвращены на карту.`,
        };
      } catch (err) {
        return {
          text: `${(err as Error).message} Могу позвать оператора для оформления возврата после получения — напишите «позови оператора».`,
        };
      }
    }

    // 3. Order status intent
    if (
      orderMatch ||
      text.includes('заказ') ||
      text.includes('достав') ||
      text.includes('трек') ||
      text.includes('где мо')
    ) {
      if (orderMatch) {
        const order = this.store.findOrderByNumber(orderMatch[1], ticket.customerId);
        if (!order) {
          return {
            text: `Заказ #${orderMatch[1]} не найден в вашем аккаунте. Проверьте номер или позовите оператора.`,
          };
        }
        const itemsText = order.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ');
        const tracking = order.trackingCode ? ` Трек-номер: ${order.trackingCode}.` : '';
        return {
          text: `Заказ #${order.number} (${itemsText}, ${order.total.toLocaleString('ru-RU')} ₽): статус — **${ORDER_STATUS_RU[order.status]}**.${tracking}`,
        };
      }

      const orders = this.store.listOrders(ticket.customerId);
      if (orders.length === 0) {
        return { text: 'У вас пока нет оформленных заказов. Могу помочь подобрать товар из каталога!' };
      }
      const lines = orders.slice(0, 3).map((o) => {
        const track = o.trackingCode ? ` · трек ${o.trackingCode}` : '';
        return `• Заказ #${o.number} — ${ORDER_STATUS_RU[o.status]} (${o.total.toLocaleString('ru-RU')} ₽${track})`;
      });
      return {
        text: `Вот статус ваших последних заказов:\n${lines.join('\n')}`,
      };
    }

    // 4. Product recommendation / search intent
    if (
      text.includes('посовет') ||
      text.includes('подбер') ||
      text.includes('наушник') ||
      text.includes('клавиатур') ||
      text.includes('мыш') ||
      text.includes('монитор') ||
      text.includes('микрофон') ||
      text.includes('хаб') ||
      text.includes('подставк') ||
      text.includes('товар') ||
      text.includes('купить') ||
      text.includes('наличи') ||
      text.includes('до ')
    ) {
      const priceMatch = rawText.match(/до\s*(\d[\d\s]{2,7})/i);
      const maxPrice = priceMatch ? Number(priceMatch[1].replace(/\s+/g, '')) : undefined;

      let category: string | undefined;
      if (text.includes('наушник') || text.includes('микрофон') || text.includes('аудио')) category = 'Аудио';
      else if (text.includes('клавиатур') || text.includes('мыш') || text.includes('перифер')) category = 'Периферия';
      else if (text.includes('монитор')) category = 'Мониторы';
      else if (text.includes('хаб') || text.includes('подставк') || text.includes('аксессуар')) category = 'Аксессуары';

      const found = this.store
        .listProducts({ category, maxPrice, inStockOnly: true })
        .slice(0, 3);

      if (found.length === 0) {
        return {
          text: 'Под эти параметры в наличии сейчас ничего не нашлось. Попробуйте увеличить бюджет или напишите, что именно ищете.',
        };
      }

      const budgetNote = maxPrice ? ` до ${maxPrice.toLocaleString('ru-RU')} ₽` : '';
      return {
        text: `Подобрал для вас актуальные товары в наличии${budgetNote} — можно сразу добавить в корзину прямо из чата:`,
        productCards: found,
      };
    }

    // 5. General FAQ fallback
    return {
      text: 'Я могу:\n• Проверить статус заказа (напишите номер, например `#1001`)\n• Подобрать товары в наличии (например, «посоветуй наушники до 15000»)\n• Отменить ещё не отправленный заказ\n• Переключить вас на живого оператора (напишите «позови оператора»).',
    };
  }

  private async callOpenAiWithTools(
    ticket: SupportTicket,
    userText: string,
    apiKey: string,
  ): Promise<BotReplyResult> {
    const baseUrl = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
    const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';

    const tools = [
      {
        type: 'function',
        function: {
          name: 'search_products',
          description: 'Search in-stock products in the store catalog by category or maxPrice.',
          parameters: {
            type: 'object',
            properties: {
              category: { type: 'string', enum: ['Аудио', 'Периферия', 'Мониторы', 'Аксессуары'] },
              maxPrice: { type: 'number' },
              search: { type: 'string' },
            },
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_orders',
          description: 'Get customer orders or check a specific order number.',
          parameters: {
            type: 'object',
            properties: {
              orderNumber: { type: 'string' },
            },
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'cancel_order',
          description: 'Cancel an order that has not been shipped yet.',
          parameters: {
            type: 'object',
            properties: { orderNumber: { type: 'string' } },
            required: ['orderNumber'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'escalate_to_operator',
          description: 'Transfer the ticket to a human support operator.',
          parameters: {
            type: 'object',
            properties: { summary: { type: 'string' } },
            required: ['summary'],
          },
        },
      },
    ];

    const history = ticket.messages.slice(-8).map((m) => ({
      role: m.sender === 'CUSTOMER' ? 'user' : 'assistant',
      content: m.text,
    }));

    const messages: Array<Record<string, unknown>> = [
      {
        role: 'system',
        content:
          'Ты вежливый AI-консультант магазина электроники PulseShop. Отвечай кратко на русском, всегда используй tools для проверки реальных заказов и товаров.',
      },
      ...history,
      { role: 'user', content: userText },
    ];

    let recommendedProducts: Product[] | undefined;
    let escalatedSummary: string | undefined;

    for (let step = 0; step < 3; step += 1) {
      const resp = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({ model, messages, tools, temperature: 0.3 }),
      });
      if (!resp.ok) {
        throw new Error(`OpenAI HTTP ${resp.status}`);
      }
      const data = (await resp.json()) as {
        choices: Array<{
          message: {
            content?: string | null;
            tool_calls?: Array<{
              id: string;
              function: { name: string; arguments: string };
            }>;
          };
        }>;
      };
      const choiceMsg = data.choices[0]?.message;
      if (!choiceMsg) break;

      if (!choiceMsg.tool_calls || choiceMsg.tool_calls.length === 0) {
        return {
          text: choiceMsg.content || 'Готово!',
          productCards: recommendedProducts,
          escalateToOperator: Boolean(escalatedSummary),
          summary: escalatedSummary,
        };
      }

      messages.push(choiceMsg);
      for (const tc of choiceMsg.tool_calls) {
        const args = JSON.parse(tc.function.arguments || '{}') as Record<string, unknown>;
        let toolOutput: unknown;
        if (tc.function.name === 'search_products') {
          const found = this.store
            .listProducts({
              category: args.category as string | undefined,
              maxPrice: args.maxPrice as number | undefined,
              search: args.search as string | undefined,
              inStockOnly: true,
            })
            .slice(0, 3);
          recommendedProducts = found;
          toolOutput = found;
        } else if (tc.function.name === 'get_orders') {
          const num = args.orderNumber as string | undefined;
          toolOutput = num
            ? this.store.findOrderByNumber(num, ticket.customerId) ?? { error: 'Not found' }
            : this.store.listOrders(ticket.customerId);
        } else if (tc.function.name === 'cancel_order') {
          try {
            toolOutput = this.store.cancelOrder(String(args.orderNumber), ticket.customerId);
          } catch (e) {
            toolOutput = { error: (e as Error).message };
          }
        } else if (tc.function.name === 'escalate_to_operator') {
          escalatedSummary = String(args.summary || 'Запрос клиента');
          toolOutput = { ok: true };
        }
        messages.push({
          role: 'tool',
          tool_call_id: tc.id,
          content: JSON.stringify(toolOutput),
        });
      }
    }

    return this.runDeterministicAssistant(ticket, userText);
  }
}
