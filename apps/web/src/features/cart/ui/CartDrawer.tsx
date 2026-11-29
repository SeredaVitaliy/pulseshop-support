import { Button, Drawer, Empty, List, Typography } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import type { CartItem } from '../model/useCart';
import { formatPrice } from '../../../shared/lib/format';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  total: number;
  submitting: boolean;
  onClose: () => void;
  onRemove: (productId: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  total,
  submitting,
  onClose,
  onRemove,
  onCheckout,
}: CartDrawerProps) {
  return (
    <Drawer
      title="Корзина"
      open={open}
      onClose={onClose}
      footer={
        items.length > 0 ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography.Text strong style={{ fontSize: 16 }}>
              Итого: {formatPrice(total)}
            </Typography.Text>
            <Button type="primary" loading={submitting} onClick={onCheckout}>
              Оформить заказ
            </Button>
          </div>
        ) : null
      }
    >
      {items.length === 0 ? (
        <Empty description="Корзина пуста" />
      ) : (
        <List
          dataSource={items}
          renderItem={(item) => (
            <List.Item
              actions={[
                <Button
                  key="del"
                  type="text"
                  danger
                  icon={<DeleteOutlined />}
                  onClick={() => onRemove(item.product.id)}
                />,
              ]}
            >
              <List.Item.Meta
                title={item.product.name}
                description={`${item.quantity} шт. × ${formatPrice(item.product.price)}`}
              />
            </List.Item>
          )}
        />
      )}
    </Drawer>
  );
}
