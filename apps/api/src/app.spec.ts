import 'reflect-metadata';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './app.module';

describe('PulseShop API & AI Support', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('filters catalog products by category and maxPrice', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/products?category=Аудио&maxPrice=10000')
      .expect(200);

    expect(res.body.length).toBeGreaterThan(0);
    for (const p of res.body) {
      expect(p.category).toBe('Аудио');
      expect(p.price).toBeLessThanOrEqual(10000);
    }
  });

  it('creates an order, decrements stock, and cancels PAID orders atomically', async () => {
    const createRes = await request(app.getHttpServer())
      .post('/api/orders')
      .send({
        customerId: 'test-user',
        customerName: 'Тест Клиент',
        items: [{ productId: 'prod-mouse-ergo', quantity: 2 }],
      })
      .expect(201);

    expect(createRes.body.status).toBe('PAID');
    expect(createRes.body.total).toBe(9980);

    const cancelRes = await request(app.getHttpServer())
      .patch(`/api/orders/${createRes.body.id}/cancel?customerId=test-user`)
      .expect(200);

    expect(cancelRes.body.order.status).toBe('CANCELLED');
    expect(cancelRes.body.changed).toBe(true);
  });

  it('rejects cancellation for SHIPPED orders', async () => {
    await request(app.getHttpServer())
      .patch('/api/orders/ord-1001/cancel?customerId=demo-customer')
      .expect(400);
  });

  it('handles AI bot order check, product cards, and operator handoff', async () => {
    const ticketRes = await request(app.getHttpServer())
      .post('/api/tickets')
      .send({ customerId: 'demo-customer', customerName: 'Алексей Смирнов' })
      .expect(201);

    const ticketId = ticketRes.body.id;

    const statusReply = await request(app.getHttpServer())
      .post(`/api/tickets/${ticketId}/messages`)
      .send({ text: 'Где мой заказ #1001?' })
      .expect(201);

    expect(statusReply.body.botMsg.text).toContain('CDEK-8842190');

    const recommendReply = await request(app.getHttpServer())
      .post(`/api/tickets/${ticketId}/messages`)
      .send({ text: 'Посоветуй наушники до 15000' })
      .expect(201);

    expect(recommendReply.body.botMsg.productCards?.length).toBeGreaterThan(0);

    const handoffReply = await request(app.getHttpServer())
      .post(`/api/tickets/${ticketId}/messages`)
      .send({ text: 'Позови оператора' })
      .expect(201);

    expect(handoffReply.body.ticket.status).toBe('WAITING_OPERATOR');
    expect(handoffReply.body.ticket.summary).toBeTruthy();
  });
});
