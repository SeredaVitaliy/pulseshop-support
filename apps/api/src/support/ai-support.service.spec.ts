import { beforeEach, describe, expect, it } from 'vitest';
import type { SupportTicket } from '@pulseshop/shared';
import { StoreService } from '../store/store.service';
import { AiSupportService } from './ai-support.service';

describe('AiSupportService', () => {
  let store: StoreService;
  let ai: AiSupportService;
  let ticket: SupportTicket;

  beforeEach(() => {
    delete process.env.OPENAI_API_KEY;
    store = new StoreService();
    ai = new AiSupportService(store);
    ticket = store.getOrCreateCustomerTicket('demo-customer', 'Алексей Смирнов');
  });

  it('returns status and tracking code for existing order #1001', async () => {
    const reply = await ai.generateReply(ticket, 'Где мой заказ #1001?');
    expect(reply.text).toContain('#1001');
    expect(reply.text).toContain('CDEK-8842190');
    expect(reply.escalateToOperator).toBeFalsy();
  });

  it('handles unknown order number gracefully', async () => {
    const reply = await ai.generateReply(ticket, 'Проверь заказ #9999');
    expect(reply.text).toContain('#9999');
    expect(reply.text).toContain('не найден');
  });

  it('lists recent customer orders when no number is provided', async () => {
    const reply = await ai.generateReply(ticket, 'Какие у меня заказы?');
    expect(reply.text).toContain('#1001');
    expect(reply.text).toContain('#1002');
  });

  it('recommends in-stock audio products within budget with productCards', async () => {
    const reply = await ai.generateReply(ticket, 'Посоветуй наушники до 15000');
    expect(reply.productCards).toBeDefined();
    expect(reply.productCards!.length).toBeGreaterThan(0);
    for (const p of reply.productCards!) {
      expect(p.category).toBe('Аудио');
      expect(p.price).toBeLessThanOrEqual(15000);
      expect(p.stock).toBeGreaterThan(0);
    }
  });

  it('returns empty suggestion message when budget is too low', async () => {
    const reply = await ai.generateReply(ticket, 'Посоветуй монитор до 500');
    expect(reply.productCards).toBeUndefined();
    expect(reply.text).toContain('не нашлось');
  });

  it('cancels PAID order #1002 and updates store state', async () => {
    const reply = await ai.generateReply(ticket, 'Отмени заказ #1002');
    expect(reply.text).toContain('отменён');
    const order = store.findOrderByNumber('1002', 'demo-customer');
    expect(order?.status).toBe('CANCELLED');
  });

  it('refuses automatic cancellation for SHIPPED order #1001', async () => {
    const reply = await ai.generateReply(ticket, 'Отмени заказ #1001');
    expect(reply.text).toContain('передан в доставку');
    expect(reply.text).toContain('оператора');
  });

  it('escalates to human operator when requested', async () => {
    const reply = await ai.generateReply(ticket, 'Позови живого оператора, пожалуйста');
    expect(reply.escalateToOperator).toBe(true);
    expect(reply.summary).toContain('Позови живого оператора');
  });

  it('returns helpful capabilities list on generic greeting', async () => {
    const reply = await ai.generateReply(ticket, 'Привет!');
    expect(reply.text).toContain('#1001');
    expect(reply.text).toContain('оператора');
  });
});
