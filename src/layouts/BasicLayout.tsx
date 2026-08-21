import { useState } from 'react';
import { Layout, Menu } from 'antd';
import {
  EyeOutlined,
  AuditOutlined,
  DatabaseOutlined,
  SettingOutlined,
  FileSearchOutlined,
  CheckCircleOutlined,
  WarningOutlined,
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

const { Header, Sider, Content, Footer } = Layout;

export default function BasicLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [openKeys, setOpenKeys] = useState<string[]>(['group:audit']);

  const menuItems = [
    {
      key: 'group:visual',
      icon: <EyeOutlined />,
      label: '可视化管理',
      children: [{ key: '/visual-list', label: '内容列表' }],
    },
    {
      key: 'group:audit',
      icon: <AuditOutlined />,
      label: '审核管理',
      children: [
        { key: '/audit-task', label: '任务管理' },
        { key: '/audit-my-ticket', label: '我的工单' },
        { key: '/violation', label: '违规管理' },
        { key: '/audit-qc', label: '质检中心' },
      ],
    },
    {
      key: 'group:meta',
      icon: <DatabaseOutlined />,
      label: '元数据管理',
      children: [{ key: '/meta', label: '元数据列表' }],
    },
    {
      key: 'group:rule',
      icon: <SettingOutlined />,
      label: '规则配置',
      children: [{ key: '/rule', label: '规则列表' }],
    },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header
        style={{
          background: '#1a1a2e',
          display: 'flex',
          alignItems: 'center',
          padding: '0 24px',
          height: 56,
          lineHeight: '56px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <SafetyCertificateOutlined style={{ fontSize: 24, color: '#1677ff' }} />
          <span style={{ color: '#fff', fontSize: 18, fontWeight: 600 }}>TCL 内容审核平台</span>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>
            <FileSearchOutlined style={{ marginRight: 4 }} />
            审核中心
          </span>
          <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>
            <CheckCircleOutlined style={{ marginRight: 4 }} />
            质检中心
          </span>
          <span style={{ color: 'rgba(255,255,255,0.65)', fontSize: 13 }}>
            <WarningOutlined style={{ marginRight: 4 }} />
            违规中心
          </span>
          <span style={{ color: '#fff', fontSize: 13 }}>林嘉音</span>
        </div>
      </Header>
      <Layout>
        <Sider
          width={200}
          style={{
            background: '#fff',
            borderRight: '1px solid #f0f0f0',
          }}
        >
          <Menu
            mode="inline"
            selectedKeys={[location.pathname]}
            openKeys={openKeys}
            onOpenChange={(keys) => setOpenKeys(keys as string[])}
            style={{ borderRight: 0, paddingTop: 8 }}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
          />
        </Sider>
        <Layout>
          <Content
            style={{
              padding: 0,
              background: '#f0f2f5',
              minHeight: 'calc(100vh - 56px - 48px)',
            }}
          >
            <Outlet />
          </Content>
          <Footer
            style={{
              textAlign: 'center',
              background: '#fff',
              borderTop: '1px solid #f0f0f0',
              padding: '12px 50px',
              height: 48,
              lineHeight: '24px',
              color: 'rgba(0,0,0,0.45)',
              fontSize: 12,
            }}
          >
            TCL 内容审核平台 ©2026 · Powered by CodeBuddy
          </Footer>
        </Layout>
      </Layout>
    </Layout>
  );
}
