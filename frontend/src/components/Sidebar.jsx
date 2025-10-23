import React, { useState } from 'react';
import { Layout, Menu } from 'antd';
import { TruckOutlined, FileTextOutlined, CalculatorOutlined, HomeOutlined } from '@ant-design/icons';

const { Sider } = Layout;

const Sidebar = ({ onMenuSelect }) => {
  const [selectedKey, setSelectedKey] = useState('1'); // default to Dashboard

  const handleClick = (e) => {
    setSelectedKey(e.key);
    if (onMenuSelect) onMenuSelect(e.key);
  };

  // Define menu items using the new `items` prop
  const menuItems = [
    { key: '1', icon: <HomeOutlined />, label: 'Dashboard' },
    { key: '2', icon: <CalculatorOutlined />, label: 'Calculator' },
    { key: '3', icon: <FileTextOutlined />, label: 'Bills' },
    { key: '4', icon: <TruckOutlined />, label: 'Vehicle List' },
  ];

  return (
    <Sider
      width={200}
      style={{
        height: '100vh',
        position: 'fixed',
        left: 0,
        top: 64,
        backgroundColor: 'black',
      }}
    >
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[selectedKey]}
        onClick={handleClick}
        items={menuItems} // Use `items` prop here
        style={{ backgroundColor: 'black', color: 'grey' }}
      />
    </Sider>
  );
};

export default Sidebar;
