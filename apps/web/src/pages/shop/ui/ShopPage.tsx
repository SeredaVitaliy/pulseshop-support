import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Col,
  Empty,
  Input,
  Row,
  Segmented,
  Space,
  Typography,
  message as antMessage,
} from 'antd';
import { HistoryOutlined, SearchOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import type { Order, Product } from '@pulseshop/shared';
import { ProductCard } from '../../../entities/product/ui/ProductCard';
import { useCart } from '../../../features/cart/model/useCart';
import { CartDrawer } from '../../../features/cart/ui/CartDrawer';
import { OrdersDrawer } from '../../../features/orders/ui/OrdersDrawer';
import {
  cancelOrder,
  createOrder,
  fetchOrders,
  fetchProducts,
} from '../../../shared/api/client';
import { DEMO_CUSTOMER } from '../../../shared/config/customer';
import { ChatWidget } from '../../../widgets/chat-widget/ui/ChatWidget';

const CATEGORIES = ['Все', 'Аудио', 'Периферия', 'Мониторы', 'Аксессуары'];

export function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [category, setCategory] = useState('Все');
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { items, total, count, addToCart, removeFromCart, clearCart } = useCart();

  const loadCatalog = useCallback(() => {
    fetchProducts({ category, search })
      .then(setProducts)
      .catch(() => antMessage.error('Не удалось загрузить товары'));
  }, [category, search]);

  const loadOrders = useCallback(() => {
    fetchOrders(DEMO_CUSTOMER.id)
      .then(setOrders)
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleCheckout = async () => {
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const order = await createOrder(
        items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
      );
      antMessage.success(`Заказ #${order.number} оформлен!`);
      clearCart();
      setCartOpen(false);
      loadCatalog();
      loadOrders();
    } catch (err) {
      antMessage.error((err as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      const { order } = await cancelOrder(orderId);
      antMessage.success(`Заказ #${order.number} отменён`);
      loadCatalog();
      loadOrders();
    } catch (err) {
      antMessage.error((err as Error).message);
    }
  };

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '20px 16px 80px' }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>
            Витрина PulseShop
          </Typography.Title>
          <Typography.Text type="secondary">
            Демо-клиент: {DEMO_CUSTOMER.name} · Попробуйте AI-чат в правом нижнем углу
          </Typography.Text>
        </div>

        <Space>
          <Button icon={<HistoryOutlined />} onClick={() => setOrdersOpen(true)}>
            Мои заказы ({orders.length})
          </Button>
          <Badge count={count} showZero={false}>
            <Button
              type="primary"
              icon={<ShoppingCartOutlined />}
              onClick={() => setCartOpen(true)}
            >
              Корзина
            </Button>
          </Badge>
        </Space>
      </div>

      <Space wrap style={{ width: '100%', justifyContent: 'space-between', marginBottom: 20 }}>
        <Segmented
          options={CATEGORIES}
          value={category}
          onChange={(val) => setCategory(String(val))}
        />
        <Input
          allowClear
          prefix={<SearchOutlined />}
          placeholder="Поиск товаров..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ width: 260 }}
        />
      </Space>

      {products.length === 0 ? (
        <Empty description="Ничего не найдено" />
      ) : (
        <Row gutter={[16, 16]}>
          {products.map((product) => (
            <Col xs={24} sm={12} md={8} lg={6} key={product.id}>
              <ProductCard product={product} onAddToCart={addToCart} />
            </Col>
          ))}
        </Row>
      )}

      <CartDrawer
        open={cartOpen}
        items={items}
        total={total}
        submitting={submitting}
        onClose={() => setCartOpen(false)}
        onRemove={removeFromCart}
        onCheckout={handleCheckout}
      />

      <OrdersDrawer
        open={ordersOpen}
        orders={orders}
        onClose={() => setOrdersOpen(false)}
        onCancelOrder={handleCancelOrder}
      />

      <ChatWidget onAddToCart={addToCart} onOrderChanged={loadOrders} />
    </div>
  );
}
