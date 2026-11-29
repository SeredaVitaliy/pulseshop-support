import { Button, Card, Space, Tag, Typography } from 'antd';
import { ShoppingCartOutlined } from '@ant-design/icons';
import type { Product } from '@pulseshop/shared';
import { formatPrice } from '../../../shared/lib/format';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
}

export function ProductCard({ product, onAddToCart }: ProductCardProps) {
  return (
    <Card
      hoverable
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      styles={{
        body: {
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        },
      }}
      cover={
        <img
          alt={product.name}
          src={product.imageUrl}
          style={{ height: 160, objectFit: 'cover' }}
        />
      }
    >
      <div>
        <Space style={{ marginBottom: 6 }}>
          <Tag color="blue">{product.category}</Tag>
          {product.stock > 0 ? (
            <Tag color="green">В наличии: {product.stock}</Tag>
          ) : (
            <Tag color="red">Нет в наличии</Tag>
          )}
        </Space>
        <Typography.Title level={5} style={{ margin: '4px 0' }}>
          {product.name}
        </Typography.Title>
        <Typography.Paragraph
          type="secondary"
          ellipsis={{ rows: 2 }}
          style={{ fontSize: 13, marginBottom: 8 }}
        >
          {product.description}
        </Typography.Paragraph>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: 8,
        }}
      >
        <Typography.Text strong style={{ fontSize: 16 }}>
          {formatPrice(product.price)}
        </Typography.Text>
        <Button
          type="primary"
          size="small"
          disabled={product.stock <= 0}
          icon={<ShoppingCartOutlined />}
          onClick={() => onAddToCart(product)}
        >
          В корзину
        </Button>
      </div>
    </Card>
  );
}
