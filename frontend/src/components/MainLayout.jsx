import React, { useState } from 'react';
import { Layout } from 'antd';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import Bills from './Bills';
import Calculator from './Calculator';
import AddTruck from './AddTruck';
import Dashboard from './Dashboard';

const { Content, Footer } = Layout;

const MainLayout = () => {
  const [selectedMenu, setSelectedMenu] = useState('1');

  const renderContent = () => {
    switch (selectedMenu) {
      case '1':
        return <Dashboard />;
      case '2':
        return <Calculator />;
      case '3':
        return <Bills />;
      case '4':
        return <AddTruck />;
      default:
        return <AddTruck />;
    }
  };

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Navbar */}
      <Navbar />

      {/* Layout with Sidebar and Content */}
      <Layout>
        {/* Sidebar */}
        <Sidebar onMenuSelect={(key) => setSelectedMenu(key)} />

        {/* Content Area */}
        <Layout
          style={{
            padding: 0,
            backgroundColor: '#f0f2f5',
            minHeight: 'calc(100vh - 64px)',
          }}
        >
          <Content
            style={{
              margin: 0,
              minHeight: '100%',
              marginLeft: 200,            // leave space for sidebar
              paddingTop: 50,             // <-- add this so content is below navbar
              width: 'calc(100% - 200px)',
            }}
          >
            {renderContent()}
          </Content>
          <Footer style={{ textAlign: 'center', marginLeft: 200 }}>
            Transport App ©2025
          </Footer>
        </Layout>

      </Layout>
    </Layout>
  );
};

export default MainLayout;
