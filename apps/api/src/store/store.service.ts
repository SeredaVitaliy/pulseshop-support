import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import type {
  ChatMessage,
  CreateOrderDto,
  Order,
  OrderStatus,
  Product,
  SenderRole,
  SupportTicket,
  TicketStatus,
} from '@pulseshop/shared';

const INITIAL_PRODUCTS: Product[] = [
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

@Injectable()
export class StoreService {
  private products: Product[] = INITIAL_PRODUCTS.map((p) => ({ ...p, specs: [...p.specs] }));
  private orders: Order[] = [];
  private tickets: SupportTicket[] = [];
  private orderCounter = 1003;
  private idCounter = 1;

  constructor() {
    this.seedInitialData();
  }

  private nextId(prefix: string): string {
    this.idCounter += 1;
    return `${prefix}-${Date.now()}-${this.idCounter}`;
  }

  private seedInitialData(): void {
    const now = Date.now();
    this.orders = [
      {
        id: 'ord-1001',
        number: '1001',
        customerId: 'demo-customer',
        customerName: 'Алексей Смирнов',
        status: 'SHIPPED',
        total: 12990,
        trackingCode: 'CDEK-8842190',
        createdAt: new Date(now - 1000 * 60 * 60 * 26).toISOString(),
        items: [
          {
            productId: 'prod-headphones-pro',
            productName: 'SoundPulse ANC Pro',
            price: 12990,
            quantity: 1,
          },
        ],
      },
      {
        id: 'ord-1002',
        number: '1002',
        customerId: 'demo-customer',
        customerName: 'Алексей Смирнов',
        status: 'PAID',
        total: 9490,
        trackingCode: null,
        createdAt: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
        items: [
          {
            productId: 'prod-kb-mech',
            productName: 'KeyCraft 75% Wireless',
            price: 9490,
            quantity: 1,
          },
        ],
      },
      {
        id: 'ord-1003',
        number: '1003',
        customerId: 'client-anna',
        customerName: 'Анна Волкова',
        status: 'DELIVERED',
        total: 5490,
        trackingCode: 'CDEK-7710021',
        createdAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
        items: [
          {
            productId: 'prod-earbuds-lite',
            productName: 'AirPods-style Buds Lite',
            price: 5490,
            quantity: 1,
          },
        ],
      },
    ];

    this.tickets = [
      {
        id: 'tkt-anna-1',
        customerId: 'client-anna',
        customerName: 'Анна Волкова',
        status: 'WAITING_OPERATOR',
        summary: 'Уточняет условия гарантийного обмена наушников из заказа #1003.',
        createdAt: new Date(now - 1000 * 60 * 18).toISOString(),
        updatedAt: new Date(now - 1000 * 60 * 12).toISOString(),
        messages: [
          {
            id: 'msg-seed-1',
            ticketId: 'tkt-anna-1',
            sender: 'CUSTOMER',
            text: 'Здравствуйте! По заказу #1003 нужен оператор по вопросу гарантии.',
            createdAt: new Date(now - 1000 * 60 * 18).toISOString(),
          },
          {
            id: 'msg-seed-2',
            ticketId: 'tkt-anna-1',
            sender: 'BOT',
            text: 'Заказ #1003 (AirPods-style Buds Lite) уже доставлен. Перевожу ваш запрос на живого оператора — он скоро подключится к чату.',
            createdAt: new Date(now - 1000 * 60 * 17).toISOString(),
          },
        ],
      },
    ];
  }

  listProducts(filters?: { category?: string; search?: string; maxPrice?: number; inStockOnly?: boolean }): Product[] {
    return this.products.filter((product) => {
      if (filters?.category && filters.category !== 'Все' && product.category !== filters.category) {
        return false;
      }
      if (filters?.inStockOnly && product.stock <= 0) {
        return false;
      }
      if (filters?.maxPrice && product.price > filters.maxPrice) {
        return false;
      }
      if (filters?.search) {
        const q = filters.search.toLowerCase();
        const hay = `${product.name} ${product.category} ${product.description} ${product.specs.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  listOrders(customerId?: string): Order[] {
    const list = customerId
      ? this.orders.filter((o) => o.customerId === customerId)
      : this.orders;
    return [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  findOrderByNumber(orderNumber: string, customerId?: string): Order | undefined {
    const clean = orderNumber.replace('#', '').trim();
    return this.orders.find(
      (o) => o.number === clean && (!customerId || o.customerId === customerId),
    );
  }

  createOrder(dto: CreateOrderDto): Order {
    let total = 0;
    const orderItems = dto.items.map((item) => {
      const product = this.products.find((p) => p.id === item.productId);
      if (!product) {
        throw new NotFoundException(`Товар ${item.productId} не найден`);
      }
      if (product.stock < item.quantity) {
        throw new BadRequestException(`Недостаточно товара «${product.name}» на складе (доступно: ${product.stock})`);
      }
      total += product.price * item.quantity;
      return { product, quantity: item.quantity };
    });

    for (const { product, quantity } of orderItems) {
      product.stock -= quantity;
    }

    this.orderCounter += 1;
    const order: Order = {
      id: this.nextId('ord'),
      number: String(this.orderCounter),
      customerId: dto.customerId,
      customerName: dto.customerName,
      status: 'PAID',
      total,
      trackingCode: null,
      createdAt: new Date().toISOString(),
      items: orderItems.map(({ product, quantity }) => ({
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity,
      })),
    };

    this.orders.unshift(order);
    return order;
  }

  cancelOrder(orderIdOrNumber: string, customerId?: string): { order: Order; changed: boolean } {
    const clean = orderIdOrNumber.replace('#', '').trim();
    const order = this.orders.find(
      (o) => (o.id === clean || o.number === clean) && (!customerId || o.customerId === customerId),
    );
    if (!order) {
      throw new NotFoundException(`Заказ ${orderIdOrNumber} не найден`);
    }
    if (order.status === 'DELIVERED' || order.status === 'SHIPPED') {
      throw new BadRequestException(
        `Заказ #${order.number} уже передан в доставку (${order.status}) и не может быть отменён автоматически.`,
      );
    }
    if (order.status === 'CANCELLED') {
      return { order, changed: false };
    }

    order.status = 'CANCELLED';
    for (const item of order.items) {
      const product = this.products.find((p) => p.id === item.productId);
      if (product) product.stock += item.quantity;
    }
    return { order, changed: true };
  }

  listTickets(status?: TicketStatus): SupportTicket[] {
    const filtered = status ? this.tickets.filter((t) => t.status === status) : this.tickets;
    return [...filtered].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }

  getTicket(ticketId: string): SupportTicket {
    const ticket = this.tickets.find((t) => t.id === ticketId);
    if (!ticket) {
      throw new NotFoundException(`Тикет ${ticketId} не найден`);
    }
    return ticket;
  }

  getOrCreateCustomerTicket(customerId: string, customerName: string): SupportTicket {
    const existing = this.tickets.find(
      (t) => t.customerId === customerId && t.status !== 'RESOLVED',
    );
    if (existing) return existing;

    const now = new Date().toISOString();
    const ticketId = this.nextId('tkt');
    const ticket: SupportTicket = {
      id: ticketId,
      customerId,
      customerName,
      status: 'BOT',
      summary: null,
      createdAt: now,
      updatedAt: now,
      messages: [
        {
          id: this.nextId('msg'),
          ticketId,
          sender: 'BOT',
          text: `Привет, ${customerName}! Я AI-помощник PulseShop. Могу проверить статус заказа, подобрать товар по бюджету, отменить ещё не отправленный заказ или позвать живого оператора.`,
          createdAt: now,
        },
      ],
    };
    this.tickets.unshift(ticket);
    return ticket;
  }

  addMessage(
    ticketId: string,
    sender: SenderRole,
    text: string,
    productCards?: Product[],
  ): ChatMessage {
    const ticket = this.getTicket(ticketId);
    const msg: ChatMessage = {
      id: this.nextId('msg'),
      ticketId,
      sender,
      text,
      createdAt: new Date().toISOString(),
      ...(productCards && productCards.length > 0 ? { productCards } : {}),
    };
    ticket.messages.push(msg);
    ticket.updatedAt = msg.createdAt;
    return msg;
  }

  updateTicketStatus(ticketId: string, status: TicketStatus, summary?: string): SupportTicket {
    const ticket = this.getTicket(ticketId);
    ticket.status = status;
    if (summary !== undefined) {
      ticket.summary = summary;
    }
    ticket.updatedAt = new Date().toISOString();
    return ticket;
  }
}
