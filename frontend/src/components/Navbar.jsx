// src/components/Navbar.jsx
import React, { useState, useEffect } from 'react';
import { Layout, Typography, Modal, Form, InputNumber, Button, Switch, message } from 'antd';
import { SettingOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { getRates, addRates } from '../appRedux/actions/Rates';

const { Header } = Layout;
const { Title } = Typography;

const Navbar = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [extraRates, setExtraRates] = useState(false);
  const [form] = Form.useForm();
  const dispatch = useDispatch();

  // Get rates from Redux
  const { rates = {} } = useSelector((state) => state.rates || {});
  const ratesData = rates?.data || {};

  // Fetch rates on mount
  useEffect(() => {
    dispatch(getRates());
  }, [dispatch]);

  // Determine if Extra Rates should be auto-enabled
  const hasExtraRates =
    (ratesData.weekdayRate1 && ratesData.weekdayRate1 > 0) ||
    (ratesData.sundayRate1 && ratesData.sundayRate1 > 0);

  // Open modal and set form values
  const openModal = () => {
    form.setFieldsValue({
      weekRate: ratesData.weekdayRate || 0,
      sundayRate: ratesData.sundayRate || 0,
      weekRate2: ratesData.weekdayRate1 || 0,
      sundayRate2: ratesData.sundayRate1 || 0,
    });

    setExtraRates(hasExtraRates); // auto-enable if rate2 has values
    setIsModalOpen(true);
  };

  const closeModal = () => setIsModalOpen(false);

  const onFinish = async (values) => {
    try {
      const payload = {
        weekdayRate: values.weekRate,
        sundayRate: values.sundayRate,
        weekdayRate1: values.weekRate2 || 0,
        sundayRate1: values.sundayRate2 || 0,
      };

      await dispatch(addRates(payload));
      message.success('Rates updated successfully!');
      closeModal();
    } catch (error) {
      message.error('Failed to update rates!');
    }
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
          {/* Selvanath'an Transport */}
        </Title>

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
            <Switch
              checked={extraRates} // automatically reflects rate2 values
              onChange={setExtraRates}
            />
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
