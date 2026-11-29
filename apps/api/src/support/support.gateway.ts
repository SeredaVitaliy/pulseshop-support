import { Inject } from '@nestjs/common';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Server, Socket } from 'socket.io';
import { SendMessageSchema } from '@pulseshop/shared';
import { StoreService } from '../store/store.service';
import { AiSupportService } from './ai-support.service';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class SupportGateway {
  @WebSocketServer()
  server!: Server;

  constructor(
    @Inject(StoreService) private readonly store: StoreService,
    @Inject(AiSupportService) private readonly ai: AiSupportService,
  ) {}

  @SubscribeMessage('join_ticket')
  handleJoinTicket(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { ticketId: string },
  ) {
    if (payload?.ticketId) {
      client.join(`ticket:${payload.ticketId}`);
    }
    return { ok: true };
  }

  @SubscribeMessage('join_operators')
  handleJoinOperators(@ConnectedSocket() client: Socket) {
    client.join('operators');
    return { ok: true };
  }

  @SubscribeMessage('typing')
  handleTyping(
    @MessageBody() payload: { ticketId: string; sender: 'CUSTOMER' | 'OPERATOR'; isTyping: boolean },
  ) {
    if (!payload?.ticketId) return;
    this.server.to(`ticket:${payload.ticketId}`).emit('typing', payload);
  }

  @SubscribeMessage('customer_message')
  async handleCustomerMessage(@MessageBody() rawPayload: unknown) {
    const parsed = SendMessageSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { error: 'Некорректное сообщение' };
    }

    const { ticketId, text } = parsed.data;
    const customerMsg = this.store.addMessage(ticketId, 'CUSTOMER', text);
    let ticket = this.store.getTicket(ticketId);

    this.server.to(`ticket:${ticketId}`).emit('message_created', customerMsg);
    this.server.to('operators').emit('ticket_updated', ticket);

    if (ticket.status === 'BOT') {
      this.server.to(`ticket:${ticketId}`).emit('typing', {
        ticketId,
        sender: 'BOT',
        isTyping: true,
      });

      const reply = await this.ai.generateReply(ticket, text);

      this.server.to(`ticket:${ticketId}`).emit('typing', {
        ticketId,
        sender: 'BOT',
        isTyping: false,
      });

      if (reply.escalateToOperator) {
        ticket = this.store.updateTicketStatus(ticketId, 'WAITING_OPERATOR', reply.summary);
      }

      const botMsg = this.store.addMessage(ticketId, 'BOT', reply.text, reply.productCards);
      ticket = this.store.getTicket(ticketId);

      this.server.to(`ticket:${ticketId}`).emit('message_created', botMsg);
      this.server.to(`ticket:${ticketId}`).emit('ticket_updated', ticket);
      this.server.to('operators').emit('ticket_updated', ticket);
    }

    return { ok: true };
  }

  @SubscribeMessage('operator_message')
  handleOperatorMessage(@MessageBody() rawPayload: unknown) {
    const parsed = SendMessageSchema.safeParse(rawPayload);
    if (!parsed.success) {
      return { error: 'Некорректное сообщение' };
    }

    const { ticketId, text } = parsed.data;
    let ticket = this.store.getTicket(ticketId);
    if (ticket.status !== 'OPERATOR') {
      ticket = this.store.updateTicketStatus(ticketId, 'OPERATOR');
    }

    const opMsg = this.store.addMessage(ticketId, 'OPERATOR', text);
    ticket = this.store.getTicket(ticketId);

    this.server.to(`ticket:${ticketId}`).emit('message_created', opMsg);
    this.server.to(`ticket:${ticketId}`).emit('ticket_updated', ticket);
    this.server.to('operators').emit('ticket_updated', ticket);

    return { ok: true };
  }

  @SubscribeMessage('takeover_ticket')
  handleTakeover(@MessageBody() payload: { ticketId: string }) {
    if (!payload?.ticketId) return { error: 'ticketId required' };
    this.store.updateTicketStatus(payload.ticketId, 'OPERATOR');
    const sysMsg = this.store.addMessage(
      payload.ticketId,
      'SYSTEM',
      'Оператор подключился к диалогу.',
    );
    const ticket = this.store.getTicket(payload.ticketId);
    this.server.to(`ticket:${payload.ticketId}`).emit('message_created', sysMsg);
    this.server.to(`ticket:${payload.ticketId}`).emit('ticket_updated', ticket);
    this.server.to('operators').emit('ticket_updated', ticket);
    return { ok: true, ticket };
  }

  @SubscribeMessage('resolve_ticket')
  handleResolve(@MessageBody() payload: { ticketId: string }) {
    if (!payload?.ticketId) return { error: 'ticketId required' };
    this.store.updateTicketStatus(payload.ticketId, 'RESOLVED');
    const sysMsg = this.store.addMessage(
      payload.ticketId,
      'SYSTEM',
      'Обращение отмечено как решённое.',
    );
    const ticket = this.store.getTicket(payload.ticketId);
    this.server.to(`ticket:${payload.ticketId}`).emit('message_created', sysMsg);
    this.server.to(`ticket:${payload.ticketId}`).emit('ticket_updated', ticket);
    this.server.to('operators').emit('ticket_updated', ticket);
    return { ok: true, ticket };
  }
}
