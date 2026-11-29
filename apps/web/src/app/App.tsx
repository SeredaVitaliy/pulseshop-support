import { useState } from 'react';
import { Badge, ConfigProvider, Layout, Menu, Space, Typography } from 'antd';
import { CustomerServiceOutlined, ShopOutlined } from '@ant-design/icons';
import ruRU from 'antd/locale/ru_RU';
import { ShopPage } from '../pages/shop/ui/ShopPage';
import { SupportDeskPage } from '../pages/support-desk/ui/SupportDeskPage';

export function App() {
  const initialTab =
    new URLSearchParams(window.location.search).get('tab') === 'support' ? 'support' : 'shop';
  const [tab, setTab] = useState<'shop' | 'support'>(initialTab);
  const [waitingCount, setWaitingCount] = useState(1);

  return (
    <ConfigProvider locale={ruRU}>
      <Layout style={{ minHeight: '100vh', background: '#f5f7fb' }}>
        <Layout.Header
          style={{
            background: '#fff',
            borderBottom: '1px solid #e5e7eb',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingInline: 24,
          }}
        >
          <Space>
            <Typography.Title level={4} style={{ margin: 0, color: '#1677ff' }}>
              PulseShop
            </Typography.Title>
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              AI Support + Live Handoff
            </Typography.Text>
          </Space>

          <Menu
            mode="horizontal"
            selectedKeys={[tab]}
            onClick={(e) => setTab(e.key as 'shop' | 'support')}
            style={{ borderBottom: 'none', minWidth: 320, justifyContent: 'flex-end' }}
            items={[
              {
                key: 'shop',
                icon: <ShopOutlined />,
                label: 'Витрина магазина',
              },
              {
                key: 'support',
                icon: <CustomerServiceOutlined />,
                label: (
                  <Space size={6}>
                    <span>Пульт оператора</span>
                    {waitingCount > 0 && <Badge count={waitingCount} size="small" />}
                  </Space>
                ),
              },
            ]}
          />
        </Layout.Header>

        <Layout.Content>
          {tab === 'shop' ? (
            <ShopPage />
          ) : (
            <SupportDeskPage onWaitingCountChange={setWaitingCount} />
          )}
        </Layout.Content>
      </Layout>
    </ConfigProvider>
  );
}
export default App;
