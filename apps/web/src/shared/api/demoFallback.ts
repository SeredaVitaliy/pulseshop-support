import type { ChatMessage, Order, Product, SupportTicket } from '@pulseshop/shared';
import { DEMO_CUSTOMER } from '../config/customer';

const PRODUCTS: Product[] = [
  {
    id: 'prod-headphones-pro',
    name: 'SoundPulse ANC Pro',
    category: 'Аудио',
    price: 12990,
    stock: 14,
    description: 'Беспроводные наушники с гибридным шумоподавлением и 40 ч автономности.',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
    specs: ['Bluetooth 5.3', 'ANC -42 дБ', 'USB-C быстрая зарядка'],
  },
  {
    id: 'prod-earbuds-lite',
    name: 'AirPods-style Buds Lite',
    category: 'Аудио',
    price: 5490,
    stock: 23,
    description: 'Компактные TWS-наушники для звонков и спорта с защитой IPX5.',
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
    specs: ['IPX5', '28 ч с кейсом', '4 микрофона ENC'],
  },
  {
    id: 'prod-kb-mech',
    name: 'KeyCraft 75% Wireless',
    category: 'Периферия',
    price: 9490,
    stock: 8,
    description: 'Механическая клавиатура с hot-swap свитчами, PBT-кейкапами и 3 режимами подключения.',
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=600&q=80',
    specs: ['Hot-Swap', 'Gasket Mount', '2.4G / BT / USB-C'],
  },
  {
    id: 'prod-mouse-ergo',
    name: 'GlidePro Vertical',
    category: 'Периферия',
    price: 4990,
    stock: 19,
    description: 'Беспроводная эргономичная мышь с тихими кликами и датчиком 4000 DPI.',
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
    specs: ['4000 DPI', 'Тихие клики', 'Мультидевайс 3 канала'],
  },
  {
    id: 'prod-monitor-27',
    name: 'Vision 27" QHD IPS',
    category: 'Мониторы',
    price: 26990,
    stock: 5,
    description: '27-дюймовый IPS-монитор 2560x1440, 100 Гц и USB-C Power Delivery 65 Вт.',
    imageUrl: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=600&q=80',
    specs: ['2560×1440 IPS', '100 Гц', 'USB-C 65W PD'],
  },
  {
    id: 'prod-hub-usbc',
    name: 'DockStation 8-in-1',
    category: 'Аксессуары',
    price: 3890,
    stock: 0,
    description: 'Алюминиевый USB-C хаб с HDMI 4K60, Ethernet 1 Гбит/с и кардридером.',
    imageUrl: 'https://images.unsplash.com/photo-1625723044792-44de16ccb4e9?auto=format&fit=crop&w=600&q=80',
    specs: ['HDMI 4K@60Hz', 'PD 100W', 'RJ-45 1Gbps'],
  },
  {
    id: 'prod-stand-laptop',
    name: 'ErgoLift Aluminum Stand',
    category: 'Аксессуары',
    price: 2790,
    stock: 31,
    description: 'Складная алюминиевая подставка для ноутбуков 13–17 дюймов.',
    imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=600&q=80',
    specs: ['Алюминий', '6 углов наклона', 'Чехол в комплекте'],
  },
  {
    id: 'prod-mic-usb',
    name: 'VoiceCast Studio USB',
    category: 'Аудио',
    price: 7890,
    stock: 11,
    description: 'Конденсаторный USB-микрофон для созвонов и стримов с кнопкой mute.',
    imageUrl: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=600&q=80',
    specs: ['Кардиоида', '24-bit / 96 kHz', 'Выход на наушники'],
  },
];

const ORDERS: Order[] = [
  {
    id: 'ord-1001',
    number: '1001',
    customerId: DEMO_CUSTOMER.id,
    customerName: DEMO_CUSTOMER.name,
    status: 'SHIPPED',
    total: 12990,
    trackingCode: 'CDEK-8842190',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 26).toISOString(),
    items: [{ productId: 'prod-headphones-pro', productName: 'SoundPulse ANC Pro', price: 12990, quantity: 1 }],
  },
  {
    id: 'ord-1002',
    number: '1002',
    customerId: DEMO_CUSTOMER.id,
    customerName: DEMO_CUSTOMER.name,
    status: 'PAID',
    total: 9490,
    trackingCode: null,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    items: [{ productId: 'prod-kb-mech', productName: 'KeyCraft 75% Wireless', price: 9490, quantity: 1 }],
  },
  {
    id: 'ord-1003',
    number: '1003',
    customerId: 'client-anna',
    customerName: 'Анна Волкова',
    status: 'DELIVERED',
    total: 5490,
    trackingCode: 'CDEK-7710021',
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
    items: [{ productId: 'prod-earbuds-lite', productName: 'AirPods-style Buds Lite', price: 5490, quantity: 1 }],
  },
];

const TICKETS: SupportTicket[] = [
  {
    id: 'tkt-anna-1',
    customerId: 'client-anna',
    customerName: 'Анна Волкова',
    status: 'WAITING_OPERATOR',
    summary: 'Уточняет условия гарантийного обмена наушников из заказа #1003.',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    updatedAt: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    messages: [
      {
        id: 'msg-seed-1',
        ticketId: 'tkt-anna-1',
        sender: 'CUSTOMER',
        text: 'Здравствуйте! По заказу #1003 нужен оператор по вопросу гарантии.',
        createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
      },
      {
        id: 'msg-seed-2',
        ticketId: 'tkt-anna-1',
        sender: 'BOT',
        text: 'Заказ #1003 (AirPods-style Buds Lite) уже доставлен. Перевожу ваш запрос на живого оператора — он скоро подключится к чату.',
        createdAt: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
      },
    ],
  },
];

let seq = 10;
const nextId = (prefix: string) => `${prefix}-${Date.now()}-${++seq}`;

type Listener = (payload: unknown) => void;
const listeners = new Map<string, Set<Listener>>();

function emitLocal(event: string, payload: unknown) {
  listeners.get(event)?.forEach((fn) => fn(payload));
}

export const demoStore = {
  listProducts(params?: { category?: string; search?: string }): Product[] {
    return PRODUCTS.filter((p) => {
      if (params?.category && params.category !== 'Все' && p.category !== params.category) return false;
      if (params?.search) {
        const q = params.search.toLowerCase();
        if (!`${p.name} ${p.category} ${p.description}`.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  },
  listOrders(customerId?: string): Order[] {
    return customerId ? ORDERS.filter((o) => o.customerId === customerId) : [...ORDERS];
  },
  createOrder(items: Array<{ productId: string; quantity: number }>): Order {
    let total = 0;
    const orderItems = items.map((i) => {
      const p = PRODUCTS.find((prod) => prod.id === i.productId)!;
      p.stock = Math.max(0, p.stock - i.quantity);
      total += p.price * i.quantity;
      return { productId: p.id, productName: p.name, price: p.price, quantity: i.quantity };
    });
    const order: Order = {
      id: nextId('ord'),
      number: String(1003 + seq),
      customerId: DEMO_CUSTOMER.id,
      customerName: DEMO_CUSTOMER.name,
      status: 'PAID',
      total,
      trackingCode: null,
      createdAt: new Date().toISOString(),
      items: orderItems,
    };
    ORDERS.unshift(order);
    return order;
  },
  cancelOrder(idOrNum: string): { order: Order } {
    const clean = idOrNum.replace('#', '').trim();
    const order = ORDERS.find((o) => o.id === clean || o.number === clean);
    if (!order) throw new Error('Заказ не найден');
    if (order.status === 'SHIPPED' || order.status === 'DELIVERED') {
      throw new Error(`Заказ #${order.number} уже передан в доставку и не может быть отменён автоматически.`);
    }
    order.status = 'CANCELLED';
    return { order };
  },
  listTickets(): SupportTicket[] {
    return [...TICKETS].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },
  getOrCreateTicket(): SupportTicket {
    const existing = TICKETS.find((t) => t.customerId === DEMO_CUSTOMER.id && t.status !== 'RESOLVED');
    if (existing) return existing;
    const now = new Date().toISOString();
    const id = nextId('tkt');
    const t: SupportTicket = {
      id,
      customerId: DEMO_CUSTOMER.id,
      customerName: DEMO_CUSTOMER.name,
      status: 'BOT',
      summary: null,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: nextId('msg'),
          ticketId: id,
          sender: 'BOT',
          text: `Привет, ${DEMO_CUSTOMER.name}! Я AI-помощник PulseShop. Могу проверить статус заказа, подобрать товар по бюджету, отменить ещё не отправленный заказ или позвать живого оператора.`,
          createdAt: now,
        },
      ],
    };
    TICKETS.unshift(t);
    return t;
  },
  createLocalSocket() {
    return {
      on(event: string, fn: Listener) {
        if (!listeners.has(event)) listeners.set(event, new Set());
        listeners.get(event)!.add(fn);
      },
      emit(event: string, payload: Record<string, unknown>) {
        if (event === 'customer_message') {
          const ticketId = String(payload.ticketId);
          const rawText = String(payload.text || '');
          const ticket = TICKETS.find((t) => t.id === ticketId);
          if (!ticket) return;
          const userMsg: ChatMessage = {
            id: nextId('msg'),
            ticketId,
            sender: 'CUSTOMER',
            text: rawText,
            createdAt: new Date().toISOString(),
          };
          ticket.messages.push(userMsg);
          ticket.updatedAt = userMsg.createdAt;
          emitLocal('message_created', userMsg);
          emitLocal('ticket_updated', { ...ticket });

          if (ticket.status === 'BOT') {
            emitLocal('typing', { ticketId, sender: 'BOT', isTyping: true });

            const runAiReply = async () => {
              let replyText = '';
              let productCards: Product[] | undefined;

              try {
                const resp = await fetch('/api/ai-chat', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({
                    message: rawText,
                    history: ticket.messages.slice(-8),
                    products: PRODUCTS.map((p) => ({
                      id: p.id,
                      name: p.name,
                      category: p.category,
                      price: p.price,
                      stock: p.stock,
                      description: p.description,
                      specs: p.specs,
                    })),
                    orders: ORDERS.filter((o) => o.customerId === DEMO_CUSTOMER.id),
                  }),
                });
                if (!resp.ok) throw new Error('Gateway unavailable');
                const data = (await resp.json()) as {
                  reply: string;
                  recommendedProductIds?: string[];
                  cancelOrderNumber?: string | null;
                  escalateToOperator?: boolean;
                  summary?: string | null;
                };

                replyText = data.reply;
                if (data.recommendedProductIds?.length) {
                  productCards = PRODUCTS.filter(
                    (p) => data.recommendedProductIds!.includes(p.id) && p.stock > 0,
                  ).slice(0, 3);
                }
                if (data.cancelOrderNumber) {
                  try {
                    demoStore.cancelOrder(data.cancelOrderNumber);
                  } catch {
                    // keep AI explanation
                  }
                }
                if (data.escalateToOperator) {
                  ticket.status = 'WAITING_OPERATOR';
                  ticket.summary = data.summary || `Клиент запросил оператора: «${rawText}»`;
                }
              } catch {
                const lower = rawText.toLowerCase();
                const orderMatch = rawText.match(/(?:^|[\s#])(\d{4})(?!\d)/);
                replyText =
                  'Я могу проверить статус заказа (например, #1001), подобрать товары по бюджету или переключить вас на оператора.';

                if (lower.includes('оператор') || lower.includes('человек')) {
                  ticket.status = 'WAITING_OPERATOR';
                  ticket.summary = `Клиент запросил оператора: «${rawText}»`;
                  replyText =
                    'Передаю диалог живому оператору — откройте вкладку «Пульт оператора» в шапке, чтобы ответить в реальном времени!';
                } else if (lower.includes('отмен') && orderMatch) {
                  try {
                    const { order } = demoStore.cancelOrder(orderMatch[1]);
                    replyText = `Готово! Заказ #${order.number} отменён.`;
                  } catch (e) {
                    replyText = `${(e as Error).message} Могу позвать оператора.`;
                  }
                } else if (orderMatch) {
                  const ord = ORDERS.find((o) => o.number === orderMatch[1]);
                  replyText = ord
                    ? `Заказ #${ord.number} (${ord.total.toLocaleString('ru-RU')} ₽): статус — ${ord.status}${ord.trackingCode ? `, трек ${ord.trackingCode}` : ''}.`
                    : `Заказ #${orderMatch[1]} не найден.`;
                } else if (
                  lower.includes('посовет') ||
                  lower.includes('наушник') ||
                  lower.includes('популярн') ||
                  lower.includes('позиц') ||
                  lower.includes('что есть') ||
                  lower.includes('каталог') ||
                  lower.includes('до ')
                ) {
                  const priceMatch = rawText.match(/до\s*(\d[\d\s]{2,7})/i);
                  const maxPrice = priceMatch ? Number(priceMatch[1].replace(/\s+/g, '')) : 999999;
                  productCards = PRODUCTS.filter((p) => p.stock > 0 && p.price <= maxPrice).slice(0, 3);
                  replyText = productCards.length
                    ? 'Подобрал для вас популярные товары в наличии — можно добавить в корзину прямо из чата:'
                    : 'По такому бюджету ничего не нашлось.';
                }
              }

              emitLocal('typing', { ticketId, sender: 'BOT', isTyping: false });
              const botMsg: ChatMessage = {
                id: nextId('msg'),
                ticketId,
                sender: 'BOT',
                text: replyText,
                createdAt: new Date().toISOString(),
                ...(productCards?.length ? { productCards } : {}),
              };
              ticket.messages.push(botMsg);
              ticket.updatedAt = botMsg.createdAt;
              emitLocal('message_created', botMsg);
              emitLocal('ticket_updated', { ...ticket });
            };

            void runAiReply();
          }
        } else if (event === 'operator_message') {
          const ticket = TICKETS.find((t) => t.id === payload.ticketId);
          if (!ticket) return;
          ticket.status = 'OPERATOR';
          const opMsg: ChatMessage = {
            id: nextId('msg'),
            ticketId: ticket.id,
            sender: 'OPERATOR',
            text: String(payload.text || ''),
            createdAt: new Date().toISOString(),
          };
          ticket.messages.push(opMsg);
          ticket.updatedAt = opMsg.createdAt;
          emitLocal('message_created', opMsg);
          emitLocal('ticket_updated', { ...ticket });
        } else if (event === 'takeover_ticket' || event === 'resolve_ticket') {
          const ticket = TICKETS.find((t) => t.id === payload.ticketId);
          if (!ticket) return;
          ticket.status = event === 'resolve_ticket' ? 'RESOLVED' : 'OPERATOR';
          const sysMsg: ChatMessage = {
            id: nextId('msg'),
            ticketId: ticket.id,
            sender: 'SYSTEM',
            text: event === 'resolve_ticket' ? 'Обращение отмечено как решённое.' : 'Оператор подключился к диалогу.',
            createdAt: new Date().toISOString(),
          };
          ticket.messages.push(sysMsg);
          ticket.updatedAt = sysMsg.createdAt;
          emitLocal('message_created', sysMsg);
          emitLocal('ticket_updated', { ...ticket });
        }
      },
      disconnect() {},
    };
  },
};
