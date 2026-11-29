import { io, type Socket } from 'socket.io-client';
import type { Order, Product, SupportTicket } from '@pulseshop/shared';
import { DEMO_CUSTOMER } from '../config/customer';
import { demoStore } from './demoFallback';

const API_BASE = import.meta.env.VITE_API_URL || '';
let useDemoMode = false;

export async function fetchProducts(params?: {
  category?: string;
  search?: string;
}): Promise<Product[]> {
  if (useDemoMode) return demoStore.listProducts(params);
  try {
    const query = new URLSearchParams();
    if (params?.category && params.category !== 'Все') query.set('category', params.category);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    const res = await fetch(`${API_BASE}/api/products${qs ? `?${qs}` : ''}`);
    if (!res.ok) throw new Error('API unavailable');
    return await res.json();
  } catch {
    useDemoMode = true;
    return demoStore.listProducts(params);
  }
}

export async function fetchOrders(customerId?: string): Promise<Order[]> {
  if (useDemoMode) return demoStore.listOrders(customerId);
  try {
    const qs = customerId ? `?customerId=${encodeURIComponent(customerId)}` : '';
    const res = await fetch(`${API_BASE}/api/orders${qs}`);
    if (!res.ok) throw new Error('API unavailable');
    return await res.json();
  } catch {
    useDemoMode = true;
    return demoStore.listOrders(customerId);
  }
}

export async function createOrder(
  items: Array<{ productId: string; quantity: number }>,
): Promise<Order> {
  if (useDemoMode) return demoStore.createOrder(items);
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
  if (useDemoMode) return demoStore.cancelOrder(orderId);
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
  if (useDemoMode) return demoStore.getOrCreateTicket();
  try {
    const res = await fetch(`${API_BASE}/api/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerId: DEMO_CUSTOMER.id,
        customerName: DEMO_CUSTOMER.name,
      }),
    });
    if (!res.ok) throw new Error('API unavailable');
    return await res.json();
  } catch {
    useDemoMode = true;
    return demoStore.getOrCreateTicket();
  }
}

export async function fetchTickets(): Promise<SupportTicket[]> {
  if (useDemoMode) return demoStore.listTickets();
  try {
    const res = await fetch(`${API_BASE}/api/tickets`);
    if (!res.ok) throw new Error('API unavailable');
    return await res.json();
  } catch {
    useDemoMode = true;
    return demoStore.listTickets();
  }
}

export function createSocket(): Socket {
  if (useDemoMode) {
    return demoStore.createLocalSocket() as unknown as Socket;
  }
  return io(API_BASE || undefined, {
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionDelay: 800,
    reconnectionDelayMax: 5000,
  });
}
