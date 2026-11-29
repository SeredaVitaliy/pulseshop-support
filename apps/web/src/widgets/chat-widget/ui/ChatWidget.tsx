import { useEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Input,
  Space,
  Tag,
  Typography,
  message as antMessage,
} from 'antd';
import {
  CloseOutlined,
  CustomerServiceOutlined,
  RobotOutlined,
  SendOutlined,
  ShoppingCartOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { ChatMessage, Product, SupportTicket } from '@pulseshop/shared';
import type { Socket } from 'socket.io-client';
import { createSocket, getOrCreateTicket } from '../../../shared/api/client';
import { formatPrice } from '../../../shared/lib/format';

interface ChatWidgetProps {
  onAddToCart: (product: Product) => void;
  onOrderChanged: () => void;
}

const QUICK_PROMPTS = [
  'Где мой заказ #1001?',
  'Посоветуй наушники до 15000',
  'Отмени заказ #1002',
  'Позови оператора',
];

const STATUS_META: Record<SupportTicket['status'], { label: string; color: string }> = {
  BOT: { label: 'AI-бот на связи', color: 'blue' },
  WAITING_OPERATOR: { label: 'Ожидает оператора', color: 'orange' },
  OPERATOR: { label: 'Оператор в чате', color: 'green' },
  RESOLVED: { label: 'Диалог завершён', color: 'default' },
};

export function ChatWidget({ onAddToCart, onOrderChanged }: ChatWidgetProps) {
  const initialOpen = new URLSearchParams(window.location.search).get('chat') === 'open';
  const [open, setOpen] = useState(initialOpen);
  const [ticket, setTicket] = useState<SupportTicket | null>(null);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const socketRef = useRef<Socket | null>(null);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open || ticket) return;
    let active = true;
    getOrCreateTicket()
      .then((t) => {
        if (!active) return;
        setTicket(t);
        const socket = createSocket();
        socketRef.current = socket;
        socket.emit('join_ticket', { ticketId: t.id });

        socket.on('message_created', (msg: ChatMessage) => {
          setTicket((prev) => {
            if (!prev || prev.id !== msg.ticketId) return prev;
            if (prev.messages.some((m) => m.id === msg.id)) return prev;
            return { ...prev, messages: [...prev.messages, msg] };
          });
          if (msg.sender === 'BOT' && msg.text.includes('отменён')) {
            onOrderChanged();
          }
        });

        socket.on('ticket_updated', (updated: SupportTicket) => {
          setTicket((prev) => (prev && prev.id === updated.id ? updated : prev));
        });

        socket.on('typing', (payload: { ticketId: string; sender: string; isTyping: boolean }) => {
          if (payload.ticketId === t.id && payload.sender !== 'CUSTOMER') {
            setIsTyping(payload.isTyping);
          }
        });
      })
      .catch(() => {
        antMessage.error('Не удалось подключиться к чату поддержки');
      });

    return () => {
      active = false;
    };
  }, [open, ticket, onOrderChanged]);

  useEffect(() => {
    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [ticket?.messages.length, isTyping, open]);

  const sendText = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || !ticket || !socketRef.current) return;
    socketRef.current.emit('customer_message', { ticketId: ticket.id, text: clean });
    setInput('');
  };

  if (!open) {
    return (
      <div style={{ position: 'fixed', right: 24, bottom: 24, zIndex: 1000 }}>
        <Badge dot color="green">
          <Button
            type="primary"
            size="large"
            shape="round"
            icon={<CustomerServiceOutlined />}
            onClick={() => setOpen(true)}
            style={{ height: 48, paddingInline: 20, boxShadow: '0 8px 24px rgba(22,119,255,0.35)' }}
          >
            AI-поддержка
          </Button>
        </Badge>
      </div>
    );
  }

  const meta = ticket ? STATUS_META[ticket.status] : STATUS_META.BOT;

  return (
    <Card
      size="small"
      style={{
        position: 'fixed',
        right: 24,
        bottom: 24,
        width: 390,
        maxWidth: 'calc(100vw - 32px)',
        height: 540,
        zIndex: 1000,
        display: 'flex',
        flexDirection: 'column',
        boxShadow: '0 16px 40px rgba(15, 23, 42, 0.2)',
        borderRadius: 14,
      }}
      styles={{
        body: {
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          padding: 12,
        },
      }}
      title={
        <Space>
          <RobotOutlined style={{ color: '#1677ff' }} />
          <span>Поддержка PulseShop</span>
          <Tag color={meta.color} style={{ margin: 0 }}>
            {meta.label}
          </Tag>
        </Space>
      }
      extra={
        <Button
          type="text"
          size="small"
          icon={<CloseOutlined />}
          onClick={() => setOpen(false)}
        />
      }
    >
      <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
        <Space direction="vertical" style={{ width: '100%' }} size={10}>
          {ticket?.messages.map((msg) => {
            if (msg.sender === 'SYSTEM') {
              return (
                <div key={msg.id} style={{ textAlign: 'center' }}>
                  <Tag>{msg.text}</Tag>
                </div>
              );
            }
            const isCustomer = msg.sender === 'CUSTOMER';
            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isCustomer ? 'flex-end' : 'flex-start',
                }}
              >
                <Typography.Text type="secondary" style={{ fontSize: 11, marginBottom: 2 }}>
                  {isCustomer ? (
                    <>
                      <UserOutlined /> Вы
                    </>
                  ) : msg.sender === 'OPERATOR' ? (
                    <>
                      <CustomerServiceOutlined /> Оператор
                    </>
                  ) : (
                    <>
                      <RobotOutlined /> AI-помощник
                    </>
                  )}
                </Typography.Text>
                <div
                  style={{
                    maxWidth: '88%',
                    padding: '8px 12px',
                    borderRadius: 10,
                    whiteSpace: 'pre-line',
                    background: isCustomer ? '#1677ff' : '#f1f5f9',
                    color: isCustomer ? '#fff' : '#0f172a',
                    fontSize: 13,
                  }}
                >
                  {msg.text}
                </div>
                {msg.productCards && msg.productCards.length > 0 && (
                  <Space direction="vertical" size={6} style={{ width: '88%', marginTop: 6 }}>
                    {msg.productCards.map((prod) => (
                      <div
                        key={prod.id}
                        style={{
                          border: '1px solid #e2e8f0',
                          borderRadius: 8,
                          padding: 8,
                          background: '#fff',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 12 }}>{prod.name}</div>
                          <div style={{ fontSize: 12, color: '#1677ff', fontWeight: 600 }}>
                            {formatPrice(prod.price)}
                          </div>
                        </div>
                        <Button
                          size="small"
                          type="primary"
                          icon={<ShoppingCartOutlined />}
                          onClick={() => onAddToCart(prod)}
                        >
                          В корзину
                        </Button>
                      </div>
                    ))}
                  </Space>
                )}
              </div>
            );
          })}
          {isTyping && (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              Печатает...
            </Typography.Text>
          )}
          <div ref={listEndRef} />
        </Space>
      </div>

      <div style={{ marginTop: 8, marginBottom: 8, display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {QUICK_PROMPTS.map((q) => (
          <Tag
            key={q}
            color="geekblue"
            style={{ cursor: 'pointer', margin: 0, fontSize: 11 }}
            onClick={() => sendText(q)}
          >
            {q}
          </Tag>
        ))}
      </div>

      <Space.Compact style={{ width: '100%' }}>
        <Input
          placeholder="Спросите про заказ или подбор товара..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onPressEnter={() => sendText(input)}
        />
        <Button type="primary" icon={<SendOutlined />} onClick={() => sendText(input)} />
      </Space.Compact>
    </Card>
  );
}
