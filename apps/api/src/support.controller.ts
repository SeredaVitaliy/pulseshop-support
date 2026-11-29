import { BadRequestException, Body, Controller, Get, Inject, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { CreateTicketSchema, SendMessageSchema, TicketStatusSchema } from '@pulseshop/shared';
import { StoreService } from './store/store.service';
import { AiSupportService } from './support/ai-support.service';
import { SupportGateway } from './support/support.gateway';

@ApiTags('Support')
@Controller('api/tickets')
export class SupportController {
  constructor(
    @Inject(StoreService) private readonly store: StoreService,
    @Inject(AiSupportService) private readonly ai: AiSupportService,
    @Inject(SupportGateway) private readonly gateway: SupportGateway,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Список тикетов поддержки' })
  listTickets(@Query('status') status?: string) {
    const parsedStatus = status ? TicketStatusSchema.safeParse(status) : null;
    if (parsedStatus && !parsedStatus.success) {
      throw new BadRequestException('Некорректный статус тикета');
    }
    return this.store.listTickets(parsedStatus?.data);
  }

  @Post()
  @ApiOperation({ summary: 'Получить активный или создать новый тикет клиента' })
  getOrCreateTicket(@Body() body: unknown) {
    const parsed = CreateTicketSchema.safeParse(body);
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    const ticket = this.store.getOrCreateCustomerTicket(
      parsed.data.customerId,
      parsed.data.customerName,
    );
    this.gateway.server?.to('operators').emit('ticket_updated', ticket);
    return ticket;
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить тикет по ID' })
  getTicket(@Param('id') id: string) {
    return this.store.getTicket(id);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Отправить сообщение от клиента через REST (fallback)' })
  async postCustomerMessage(@Param('id') id: string, @Body() body: { text?: string }) {
    const parsed = SendMessageSchema.safeParse({ ticketId: id, text: body?.text });
    if (!parsed.success) {
      throw new BadRequestException(parsed.error.flatten());
    }
    const customerMsg = this.store.addMessage(id, 'CUSTOMER', parsed.data.text);
    let ticket = this.store.getTicket(id);
    let botMsg = null;

    if (ticket.status === 'BOT') {
      const reply = await this.ai.generateReply(ticket, parsed.data.text);
      if (reply.escalateToOperator) {
        ticket = this.store.updateTicketStatus(id, 'WAITING_OPERATOR', reply.summary);
      }
      botMsg = this.store.addMessage(id, 'BOT', reply.text, reply.productCards);
      ticket = this.store.getTicket(id);
    }

    return { ticket, customerMsg, botMsg };
  }
}
