import { z } from 'zod';

export const OrderStatusSchema = z.enum([
  'PENDING',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
]);
export type OrderStatus = z.infer<typeof OrderStatusSchema>;

export const TicketStatusSchema = z.enum([
  'BOT',
  'WAITING_OPERATOR',
  'OPERATOR',
  'RESOLVED',
]);
export type TicketStatus = z.infer<typeof TicketStatusSchema>;

export const SenderRoleSchema = z.enum(['CUSTOMER', 'BOT', 'OPERATOR', 'SYSTEM']);
export type SenderRole = z.infer<typeof SenderRoleSchema>;

export const ProductSchema = z.object({
  id: z.string(),
  name: z.string(),
  category: z.string(),
  price: z.number().int().positive(),
  stock: z.number().int().nonnegative(),
  description: z.string(),
  imageUrl: z.string(),
  specs: z.array(z.string()),
});
export type Product = z.infer<typeof ProductSchema>;

export const CreateOrderItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(20),
});

export const CreateOrderSchema = z.object({
  customerId: z.string().min(1),
  customerName: z.string().min(2).max(80),
  items: z.array(CreateOrderItemSchema).min(1),
});
export type CreateOrderDto = z.infer<typeof CreateOrderSchema>;

export const OrderItemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  price: z.number().int(),
  quantity: z.number().int(),
});

export const OrderSchema = z.object({
  id: z.string(),
  number: z.string(),
  customerId: z.string(),
  customerName: z.string(),
  status: OrderStatusSchema,
  total: z.number().int(),
  trackingCode: z.string().nullable(),
  createdAt: z.string(),
  items: z.array(OrderItemSchema),
});
export type Order = z.infer<typeof OrderSchema>;

export const ChatMessageSchema = z.object({
  id: z.string(),
  ticketId: z.string(),
  sender: SenderRoleSchema,
  text: z.string(),
  createdAt: z.string(),
  productCards: z.array(ProductSchema).optional(),
});
export type ChatMessage = z.infer<typeof ChatMessageSchema>;

export const SupportTicketSchema = z.object({
  id: z.string(),
  customerId: z.string(),
  customerName: z.string(),
  status: TicketStatusSchema,
  summary: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  messages: z.array(ChatMessageSchema),
});
export type SupportTicket = z.infer<typeof SupportTicketSchema>;

export const SendMessageSchema = z.object({
  ticketId: z.string().min(1),
  text: z.string().trim().min(1).max(2000),
});
export type SendMessageDto = z.infer<typeof SendMessageSchema>;

export const CreateTicketSchema = z.object({
  customerId: z.string().min(1),
  customerName: z.string().min(1),
});
export type CreateTicketDto = z.infer<typeof CreateTicketSchema>;
