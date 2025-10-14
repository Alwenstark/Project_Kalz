import React, { useState, useEffect } from 'react';
import { Form, Input, Button, Table, Space, Select, message, Modal } from 'antd';
import axios from 'axios';

const AddTruck = () => {
  const [transports, setTransports] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [transportModalVisible, setTransportModalVisible] = useState(false);
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [formTransport] = Form.useForm();
  const [formVehicle] = Form.useForm();

  const backendUrl = 'http://localhost:8080'; // Adjust your backend URL

  // Load transports and vehicles from backend on mount
  useEffect(() => {
    fetchTransports();
    fetchVehicles();
  }, []);

  const fetchTransports = async () => {
    try {
      const response = await axios.get(`${backendUrl}/transport`);
      setTransports(response.data.map(t => ({ key: t.id, name: t.transportName })));
    } catch (error) {
      console.error(error);
      message.error('Failed to fetch transports');
    }
  };

  const fetchVehicles = async () => {
    try {
      const response = await axios.get(`${backendUrl}/trucks`);
      setVehicles(response.data.map(v => ({
        key: v.id,
        transportName: v.transportName,
        vehicleNo: v.vehicleNo
      })));
    } catch (error) {
      console.error(error);
      message.error('Failed to fetch vehicles');
    }
  };

  // Add new transport
  const handleAddTransport = async (values) => {
    try {
      const response = await axios.post(`${backendUrl}/transport`, {
        transportName: values.transportName
      });
      setTransports([...transports, { key: response.data.id, name: response.data.transportName }]);
      formTransport.resetFields();
      setTransportModalVisible(false);
      message.success('Transport added!');
    } catch (error) {
      console.error(error);
      message.error('Failed to add transport');
    }
  };

  // Add new vehicle
  const handleAddVehicle = async (values) => {
    try {
      const response = await axios.post(`${backendUrl}/trucks`, {
        transportName: values.transportName,
        vehicleNo: values.vehicleNo
      });
      setVehicles([...vehicles, { key: response.data.id, transportName: response.data.transportName, vehicleNo: response.data.vehicleNo }]);
      formVehicle.resetFields();
      setVehicleModalVisible(false);
      message.success('Vehicle added!');
    } catch (error) {
      console.error(error);
      message.error('Failed to add vehicle');
    }
  };

  // Columns for transport table
  const transportColumns = [
    { title: 'Transport Name', dataIndex: 'name', key: 'name' },
    { 
      title: 'Number of Vehicles', 
      key: 'vehicleCount',
      render: (_, record) => vehicles.filter(v => v.transportName === record.name).length
    },
  ];

  // Prepare data for vehicle table
  const vehicleData = [];
  transports.forEach((t) => {
    const vList = vehicles.filter(v => v.transportName === t.name);
    if (vList.length === 0) {
      vehicleData.push({ key: `${t.key}-0`, transportName: t.name, vehicleNo: '-' });
    } else {
      vList.forEach((v, index) => {
        vehicleData.push({
          key: `${t.key}-${index}`,
          transportName: t.name,
          vehicleNo: v.vehicleNo,
          rowSpan: index === 0 ? vList.length : 0
        });
      });
    }
  });

  // Columns for vehicle table
  const vehicleColumns = [
    { 
      title: 'Transport Name', 
      dataIndex: 'transportName', 
      key: 'transportName',
      render: (text, row) => ({ children: text, props: { rowSpan: row.rowSpan } })
    },
    { title: 'Vehicle Number', dataIndex: 'vehicleNo', key: 'vehicleNo' },
  ];

  return (
    <div style={{ width: 'auto', padding: 20 }}>
      <h2>Transport Management</h2>

      <Space style={{ marginBottom: 20 }}>
        <Button type="primary" onClick={() => setTransportModalVisible(true)}>Add Transport</Button>
        <Button type="default" onClick={() => setVehicleModalVisible(true)} disabled={transports.length === 0}>Add Vehicle</Button>
      </Space>

      <Table dataSource={transports} columns={transportColumns} pagination={false} style={{ marginBottom: 40 }} />

      <h3>Vehicles</h3>
      <Table dataSource={vehicleData} columns={vehicleColumns} pagination={false} />

      {/* Transport Modal */}
      <Modal title="Add Transport" open={transportModalVisible} footer={null} onCancel={() => setTransportModalVisible(false)}>
        <Form form={formTransport} layout="vertical" onFinish={handleAddTransport}>
          <Form.Item label="Transport Name" name="transportName" rules={[{ required: true }]}>
            <Input placeholder="Enter Transport Name" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">Add</Button>
              <Button onClick={() => setTransportModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Vehicle Modal */}
      <Modal title="Add Vehicle" open={vehicleModalVisible} footer={null} onCancel={() => setVehicleModalVisible(false)}>
        <Form form={formVehicle} layout="vertical" onFinish={handleAddVehicle}>
          <Form.Item label="Select Transport" name="transportName" rules={[{ required: true }]}>
            <Select placeholder="Select Transport">
              {transports.map(t => <Select.Option key={t.key} value={t.name}>{t.name}</Select.Option>)}
            </Select>
          </Form.Item>
          <Form.Item label="Vehicle Number" name="vehicleNo" rules={[{ required: true }]}>
            <Input placeholder="Enter Vehicle Number" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">Add Vehicle</Button>
              <Button onClick={() => setVehicleModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AddTruck;
