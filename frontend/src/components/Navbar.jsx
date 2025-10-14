// src/components/Navbar.jsx
import React, { useState } from 'react';
import { Layout, Typography, Modal, Form, InputNumber, Button, Switch } from 'antd';
import { SettingOutlined } from '@ant-design/icons';

const { Header } = Layout;
const { Title } = Typography;

const Navbar = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [extraRates, setExtraRates] = useState(false);
  const [form] = Form.useForm();

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const onFinish = (values) => {
    console.log('Rates updated:', values);
    Modal.success({
      title: 'Success',
      content: 'Rates updated successfully!',
    });
    closeModal();
  };

  return (
    <>
      <Header
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          height: 64,
          backgroundColor: 'black',
          padding: '0 20px',
        }}
      >
        <Title
          level={3}
          style={{
            color: '#fff',
            margin: 0,
            fontSize: '1.5rem',
          }}
        >
          Transport Management
        </Title>

        {/* Settings Icon */}
        <SettingOutlined
          style={{ fontSize: '1.5rem', color: '#fff', cursor: 'pointer' }}
          onClick={openModal}
        />
      </Header>

      {/* Rate Modal */}
      <Modal
        title="Configure Transport Rates"
        open={isModalOpen}
        onCancel={closeModal}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={onFinish}>
          <Form.Item
            label="Week Rate"
            name="weekRate"
            rules={[{ required: true, message: 'Please enter week rate' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} placeholder="Enter Week Rate" />
          </Form.Item>

          <Form.Item
            label="Sunday Rate"
            name="sundayRate"
            rules={[{ required: true, message: 'Please enter Sunday rate' }]}
          >
            <InputNumber style={{ width: '100%' }} min={0} placeholder="Enter Sunday Rate" />
          </Form.Item>

          <Form.Item label="Enable Extra Rates">
            <Switch checked={extraRates} onChange={setExtraRates} />
          </Form.Item>

          {extraRates && (
            <>
              <Form.Item
                label="Weekday Rate 2"
                name="weekRate2"
                rules={[{ required: true, message: 'Please enter Weekday Rate 2' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="Enter Weekday Rate 2" />
              </Form.Item>

              <Form.Item
                label="Sunday Rate 2"
                name="sundayRate2"
                rules={[{ required: true, message: 'Please enter Sunday Rate 2' }]}
              >
                <InputNumber style={{ width: '100%' }} min={0} placeholder="Enter Sunday Rate 2" />
              </Form.Item>
            </>
          )}

          <Form.Item>
            <Button type="primary" htmlType="submit" block>
              Save Rates
            </Button>
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
};

export default Navbar;
