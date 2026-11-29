import { io, type Socket } from 'socket.io-client';
import type { Order, Product, SupportTicket } from '@pulseshop/shared';
import { DEMO_CUSTOMER } from '../config/customer';

const API_BASE = import.meta.env.VITE_API_URL || '';

export async function fetchProducts(params?: {
  category?: string;
  search?: string;
}): Promise<Product[]> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'Все') query.set('category', params.category);
  if (params?.search) query.set('search', params.search);
  const qs = query.toString();
  const res = await fetch(`${API_BASE}/api/products${qs ? `?${qs}` : ''}`);
  if (!res.ok) throw new Error('Не удалось загрузить каталог');
  return res.json();
}

export async function fetchOrders(customerId?: string): Promise<Order[]> {
  const qs = customerId ? `?customerId=${encodeURIComponent(customerId)}` : '';
  const res = await fetch(`${API_BASE}/api/orders${qs}`);
  if (!res.ok) throw new Error('Не удалось загрузить заказы');
  return res.json();
}

export async function createOrder(
  items: Array<{ productId: string; quantity: number }>,
): Promise<Order> {
  const res = await fetch(`${API_BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerId: DEMO_CUSTOMER.id,
      customerName: DEMO_CUSTOMER.name,
      items,
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Ошибка оформления заказа');
  }
  return res.json();
}

export async function cancelOrder(orderId: string): Promise<{ order: Order }> {
  const res = await fetch(
    `${API_BASE}/api/orders/${encodeURIComponent(orderId)}/cancel?customerId=${DEMO_CUSTOMER.id}`,
    { method: 'PATCH' },
  );
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.message || 'Не удалось отменить заказ');
  }
  return res.json();
}

export async function getOrCreateTicket(): Promise<SupportTicket> {
  const res = await fetch(`${API_BASE}/api/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerId: DEMO_CUSTOMER.id,
      customerName: DEMO_CUSTOMER.name,
    }),
  });
  if (!res.ok) throw new Error('Не удалось открыть чат поддержки');
  return res.json();
}

export async function fetchTickets(): Promise<SupportTicket[]> {
  const res = await fetch(`${API_BASE}/api/tickets`);
  if (!res.ok) throw new Error('Не удалось загрузить тикеты');
  return res.json();
}

export function createSocket(): Socket {
  return io(API_BASE || undefined, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 800,
    reconnectionDelayMax: 5000,
  });
}
