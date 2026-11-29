import { useEffect, useRef, useState } from 'react';
import {
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Input,
  List,
  Row,
  Segmented,
  Space,
  Tag,
  Typography,
  message as antMessage,
} from 'antd';
import {
  CheckCircleOutlined,
  CustomerServiceOutlined,
  RobotOutlined,
  SendOutlined,
  SwapOutlined,
  UserOutlined,
} from '@ant-design/icons';
import type { Order, SupportTicket } from '@pulseshop/shared';
import type { Socket } from 'socket.io-client';
import { createSocket, fetchOrders, fetchTickets } from '../../../shared/api/client';
import { formatPrice } from '../../../shared/lib/format';

const TICKET_STATUS_UI: Record<SupportTicket['status'], { label: string; color: string }> = {
  BOT: { label: 'У бота', color: 'blue' },
  WAITING_OPERATOR: { label: 'Ждёт оператора', color: 'orange' },
  OPERATOR: { label: 'В работе', color: 'green' },
  RESOLVED: { label: 'Решён', color: 'default' },
};

const QUICK_REPLIES = [
  'Здравствуйте! Подключаюсь к вашему вопросу, уже проверяю детали.',
  'Оформил запрос в службу доставки, вернусь с трек-номером в течение 10 минут.',
  'Если вопрос решён, буду рад помочь с новыми заказами!',
];

export function SupportDeskPage({
  onWaitingCountChange,
}: {
  onWaitingCountChange: (count: number) => void;
}) {
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [filter, setFilter] = useState<string>('ALL');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [replyText, setReplyText] = useState('');
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    fetchTickets()
      .then((list) => {
        setTickets(list);
        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
        }
      })
      .catch(() => antMessage.error('Не удалось загрузить очередь тикетов'));

    const socket = createSocket();
    socketRef.current = socket;
    socket.emit('join_operators');

    socket.on('ticket_updated', (updated: SupportTicket) => {
      setTickets((prev) => {
        const exists = prev.some((t) => t.id === updated.id);
        const next = exists
          ? prev.map((t) => (t.id === updated.id ? updated : t))
          : [updated, ...prev];
        return [...next].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  useEffect(() => {
    onWaitingCountChange(tickets.filter((t) => t.status === 'WAITING_OPERATOR').length);
  }, [tickets, onWaitingCountChange]);

  const selectedTicket = tickets.find((t) => t.id === selectedId) || null;

  useEffect(() => {
    if (!selectedTicket) {
      setCustomerOrders([]);
      return;
    }
    fetchOrders(selectedTicket.customerId)
      .then(setCustomerOrders)
      .catch(() => {});
  }, [selectedTicket?.customerId, selectedTicket?.updatedAt]);

  const filteredTickets = tickets.filter((t) => (filter === 'ALL' ? true : t.status === filter));

  const sendReply = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || !selectedTicket || !socketRef.current) return;
    socketRef.current.emit('operator_message', { ticketId: selectedTicket.id, text: clean });
    setReplyText('');
  };

  const handleTakeover = () => {
    if (!selectedTicket || !socketRef.current) return;
    socketRef.current.emit('takeover_ticket', { ticketId: selectedTicket.id });
    antMessage.success('Диалог переведён на вас');
  };

  const handleResolve = () => {
    if (!selectedTicket || !socketRef.current) return;
    socketRef.current.emit('resolve_ticket', { ticketId: selectedTicket.id });
    antMessage.success('Тикет закрыт');
  };

  return (
    <div style={{ maxWidth: 1320, margin: '0 auto', padding: 16 }}>
      <Row gutter={16}>
        <Col xs={24} md={7}>
          <Card
            size="small"
            title="Очередь обращений"
            extra={<Badge count={tickets.filter((t) => t.status === 'WAITING_OPERATOR').length} />}
          >
            <Segmented
              block
              size="small"
              style={{ marginBottom: 12 }}
              value={filter}
              onChange={(val) => setFilter(String(val))}
              options={[
                { label: 'Все', value: 'ALL' },
                { label: 'Ждут', value: 'WAITING_OPERATOR' },
                { label: 'Бот', value: 'BOT' },
                { label: 'Решено', value: 'RESOLVED' },
              ]}
            />
            <List
              dataSource={filteredTickets}
              locale={{ emptyText: 'Нет обращений' }}
              renderItem={(item) => {
                const st = TICKET_STATUS_UI[item.status];
                const lastMsg = item.messages[item.messages.length - 1];
                return (
                  <List.Item
                    onClick={() => setSelectedId(item.id)}
                    style={{
                      cursor: 'pointer',
                      padding: 10,
                      borderRadius: 8,
                      marginBottom: 6,
                      background: item.id === selectedId ? '#e6f4ff' : '#fafafa',
                      border:
                        item.id === selectedId ? '1px solid #91caff' : '1px solid #f0f0f0',
                    }}
                  >
                    <div style={{ width: '100%' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                        <Typography.Text strong>{item.customerName}</Typography.Text>
                        <Tag color={st.color} style={{ margin: 0 }}>
                          {st.label}
                        </Tag>
                      </div>
                      <Typography.Text type="secondary" ellipsis style={{ fontSize: 12, display: 'block' }}>
                        {lastMsg?.text || 'Нет сообщений'}
                      </Typography.Text>
                    </div>
                  </List.Item>
                );
              }}
            />
          </Card>
        </Col>

        <Col xs={24} md={11}>
          <Card
            size="small"
            style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}
            styles={{ body: { flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' } }}
            title={
              selectedTicket ? (
                <Space>
                  <CustomerServiceOutlined />
                  <span>{selectedTicket.customerName}</span>
                  <Tag color={TICKET_STATUS_UI[selectedTicket.status].color}>
                    {TICKET_STATUS_UI[selectedTicket.status].label}
                  </Tag>
                </Space>
              ) : (
                'Выберите тикет'
              )
            }
            extra={
              selectedTicket && (
                <Space>
                  {selectedTicket.status !== 'OPERATOR' && selectedTicket.status !== 'RESOLVED' && (
                    <Button size="small" icon={<SwapOutlined />} onClick={handleTakeover}>
                      Перехватить
                    </Button>
                  )}
                  {selectedTicket.status !== 'RESOLVED' && (
                    <Button
                      size="small"
                      type="primary"
                      ghost
                      icon={<CheckCircleOutlined />}
                      onClick={handleResolve}
                    >
                      Решено
                    </Button>
                  )}
                </Space>
              )
            }
          >
            {!selectedTicket ? (
              <Empty description="Выберите обращение слева" />
            ) : (
              <>
                {selectedTicket.summary && (
                  <Tag color="orange" style={{ marginBottom: 10, whiteSpace: 'normal', padding: '4px 8px' }}>
                    Контекст эскалации: {selectedTicket.summary}
                  </Tag>
                )}

                <div style={{ flex: 1, overflowY: 'auto', paddingRight: 6 }}>
                  <Space direction="vertical" style={{ width: '100%' }} size={10}>
                    {selectedTicket.messages.map((msg) => {
                      if (msg.sender === 'SYSTEM') {
                        return (
                          <div key={msg.id} style={{ textAlign: 'center' }}>
                            <Tag>{msg.text}</Tag>
                          </div>
                        );
                      }
                      const isOp = msg.sender === 'OPERATOR';
                      return (
                        <div
                          key={msg.id}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: isOp ? 'flex-end' : 'flex-start',
                          }}
                        >
                          <Typography.Text type="secondary" style={{ fontSize: 11, marginBottom: 2 }}>
                            {msg.sender === 'CUSTOMER' ? (
                              <>
                                <UserOutlined /> {selectedTicket.customerName}
                              </>
                            ) : msg.sender === 'BOT' ? (
                              <>
                                <RobotOutlined /> AI-бот
                              </>
                            ) : (
                              <>
                                <CustomerServiceOutlined /> Вы (Оператор)
                              </>
                            )}
                          </Typography.Text>
                          <div
                            style={{
                              maxWidth: '82%',
                              padding: '8px 12px',
                              borderRadius: 10,
                              whiteSpace: 'pre-line',
                              background: isOp ? '#1677ff' : '#f1f5f9',
                              color: isOp ? '#fff' : '#0f172a',
                            }}
                          >
                            {msg.text}
                          </div>
                        </div>
                      );
                    })}
                  </Space>
                </div>

                <div style={{ margin: '8px 0', display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {QUICK_REPLIES.map((tpl) => (
                    <Tag
                      key={tpl}
                      style={{ cursor: 'pointer', margin: 0, fontSize: 11 }}
                      onClick={() => setReplyText(tpl)}
                    >
                      {tpl.slice(0, 42)}…
                    </Tag>
                  ))}
                </div>

                <Space.Compact style={{ width: '100%' }}>
                  <Input
                    placeholder="Ответ клиенту в реальном времени..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    onPressEnter={() => sendReply(replyText)}
                  />
                  <Button type="primary" icon={<SendOutlined />} onClick={() => sendReply(replyText)}>
                    Отправить
                  </Button>
                </Space.Compact>
              </>
            )}
          </Card>
        </Col>

        <Col xs={24} md={6}>
          <Card size="small" title="Контекст клиента и заказы">
            {!selectedTicket ? (
              <Empty description="Нет выбранного клиента" />
            ) : customerOrders.length === 0 ? (
              <Empty description="У клиента нет заказов" />
            ) : (
              <List
                dataSource={customerOrders}
                renderItem={(ord) => (
                  <Card size="small" style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <Typography.Text strong>#{ord.number}</Typography.Text>
                      <Tag>{ord.status}</Tag>
                    </div>
                    <div style={{ fontSize: 12, margin: '4px 0' }}>
                      {ord.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ')}
                    </div>
                    <Typography.Text strong style={{ fontSize: 12 }}>
                      {formatPrice(ord.total)}
                      {ord.trackingCode ? ` · ${ord.trackingCode}` : ''}
                    </Typography.Text>
                  </Card>
                )}
              />
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
