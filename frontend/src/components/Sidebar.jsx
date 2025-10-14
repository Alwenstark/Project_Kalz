import React, { useState } from 'react';
import { Layout, Menu } from 'antd';
import { TruckOutlined, FileTextOutlined, CalculatorOutlined, HomeOutlined } from '@ant-design/icons';

const { Sider } = Layout;

const Sidebar = ({ onMenuSelect }) => {
  const [selectedKey, setSelectedKey] = useState('0'); // default to Dashboard

  const handleClick = (e) => {
    setSelectedKey(e.key);
    if (onMenuSelect) onMenuSelect(e.key);
  };

  return (
    <Sider
      width={200} // fixed width
      style={{
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 64, // below navbar
        backgroundColor: 'black',
      }}
    >
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={handleClick}
        style={{ backgroundColor: 'black', color: 'grey' }}
      >
        <Menu.Item key="1" icon={<HomeOutlined />}>
          Dashboard
        </Menu.Item>
        <Menu.Item key="2" icon={<CalculatorOutlined />}>
          Calculator
        </Menu.Item>
        <Menu.Item key="3" icon={<FileTextOutlined />}>
          Bills
        </Menu.Item>
        <Menu.Item key="4" icon={<TruckOutlined />}>
          Vehicle List
        </Menu.Item>
      </Menu>
    </Sider>
  );
};

export default Sidebar;
