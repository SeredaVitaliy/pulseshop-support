import { Button, Card, Drawer, List, Tag, Typography } from 'antd';
import type { Order } from '@pulseshop/shared';
import { formatPrice } from '../../../shared/lib/format';

const ORDER_STATUS_TAG: Record<Order['status'], { label: string; color: string }> = {
  PENDING: { label: 'Ожидает оплаты', color: 'gold' },
  PAID: { label: 'Оплачен', color: 'blue' },
  SHIPPED: { label: 'В пути', color: 'cyan' },
  DELIVERED: { label: 'Доставлен', color: 'green' },
  CANCELLED: { label: 'Отменён', color: 'red' },
};

interface OrdersDrawerProps {
  open: boolean;
  orders: Order[];
  onClose: () => void;
  onCancelOrder: (orderId: string) => void;
}

export function OrdersDrawer({
  open,
  orders,
  onClose,
  onCancelOrder,
}: OrdersDrawerProps) {
  return (
    <Drawer title="Мои заказы" open={open} onClose={onClose} width={440}>
      <List
        dataSource={orders}
        renderItem={(order) => {
          const st = ORDER_STATUS_TAG[order.status];
          return (
            <Card size="small" style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <Typography.Text strong>Заказ #{order.number}</Typography.Text>
                <Tag color={st.color}>{st.label}</Tag>
              </div>
              <div style={{ fontSize: 13, marginBottom: 6 }}>
                {order.items.map((i) => `${i.productName} × ${i.quantity}`).join(', ')}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Typography.Text strong>
                  {formatPrice(order.total)}
                  {order.trackingCode ? ` · ${order.trackingCode}` : ''}
                </Typography.Text>
                {(order.status === 'PAID' || order.status === 'PENDING') && (
                  <Button size="small" danger onClick={() => onCancelOrder(order.id)}>
                    Отменить
                  </Button>
                )}
              </div>
            </Card>
          );
        }}
      />
    </Drawer>
  );
}
