import React, { useEffect, useState } from 'react';
import { Table, Button, Space, Modal, Form, Input, Select, message } from 'antd';
import { useDispatch, useSelector } from 'react-redux';
import {
  getTrucks,
  addTrucks,
  getTransports,
  addTransports
} from '../appRedux/actions/AddTruck';

const AddTruck = () => {
  const dispatch = useDispatch();

  // ✅ Safe selector
  const { transports = [], trucks = [], loading = false } =
    useSelector((state) => state.addtruck || {});

  // ✅ Extract arrays safely from API response
  const transportsArray = Array.isArray(transports.data) ? transports.data : transports;
  const trucksArray = Array.isArray(trucks.data) ? trucks.data : trucks;


  // ✅ Local state for modals and forms
  const [transportModalVisible, setTransportModalVisible] = useState(false);
  const [vehicleModalVisible, setVehicleModalVisible] = useState(false);
  const [formTransport] = Form.useForm();
  const [formVehicle] = Form.useForm();

  // ✅ Fetch data on component mount
  useEffect(() => {
    dispatch(getTransports());
    dispatch(getTrucks());
  }, [dispatch]);

  // ✅ Add new transport
  const handleAddTransport = async (values) => {
    dispatch(addTransports(values));
    formTransport.resetFields();
    setTransportModalVisible(false);
    message.success('Transport added successfully!');
    dispatch(getTransports()); // Refresh table immediately
  };

  // ✅ Add new vehicle
  const handleAddVehicle = async (values) => {
    dispatch(addTrucks(values));
    formVehicle.resetFields();
    setVehicleModalVisible(false);
    message.success('Vehicle added successfully!');
    dispatch(getTrucks()); // Refresh table immediately
  };

  // ✅ Prepare vehicle data
  const vehicleData = transportsArray.flatMap((t) => {
    const vList = trucksArray.filter((v) => v.transportName === t.transportName);
    if (!vList.length)
      return [
        {
          key: `${t.id}-0`,
          transportName: t.transportName,
          vehicleNo: '-',
        },
      ];
    return vList.map((v, index) => ({
      key: `${t.id}-${index}`,
      transportName: t.transportName,
      vehicleNo: v.vehicleNo,
      rowSpan: index === 0 ? vList.length : 0,
    }));
  });

  return (
    <div style={{ padding: 20 }}>
      <h2>Transport Management</h2>

      <Space style={{ marginBottom: 20 }}>
        <Button type="primary" onClick={() => setTransportModalVisible(true)}>
          Add Transport
        </Button>
        <Button
          type="default"
          onClick={() => setVehicleModalVisible(true)}
          disabled={!transportsArray.length}
        >
          Add Vehicle
        </Button>
      </Space>

      {/* Transport Table */}
      <Table
        dataSource={transportsArray.map((t) => ({ ...t, key: t.id }))}
        columns={[
          { title: 'Transport Name', dataIndex: 'transportName', key: 'name' },
          {
            title: 'Number of Vehicles',
            key: 'count',
            render: (_, record) =>
              trucksArray.filter((v) => v.transportName === record.transportName).length,
          },
        ]}
        loading={loading}
        pagination={false}
      />

      <h3>Vehicles</h3>

      {/* Vehicle Table */}
      <Table
        dataSource={vehicleData}
        columns={[
          {
            title: 'Transport Name',
            dataIndex: 'transportName',
            key: 'transportName',
            render: (text, row) => ({
              children: text,
              props: { rowSpan: row.rowSpan },
            }),
          },
          { title: 'Vehicle Number', dataIndex: 'vehicleNo', key: 'vehicleNo' },
        ]}
        loading={loading}
        pagination={false}
      />

      {/* Add Transport Modal */}
      <Modal
        title="Add Transport"
        open={transportModalVisible}
        footer={null}
        onCancel={() => setTransportModalVisible(false)}
      >
        <Form form={formTransport} layout="vertical" onFinish={handleAddTransport}>
          <Form.Item
            label="Transport Name"
            name="transportName"
            rules={[{ required: true, message: 'Please enter transport name' }]}
          >
            <Input placeholder="Enter Transport Name" />
          </Form.Item>
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Add
              </Button>
              <Button onClick={() => setTransportModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Add Vehicle Modal */}
      <Modal
        title="Add Vehicle"
        open={vehicleModalVisible}
        footer={null}
        onCancel={() => setVehicleModalVisible(false)}
      >
        <Form form={formVehicle} layout="vertical" onFinish={handleAddVehicle}>
          <Form.Item
            label="Select Transport"
            name="transportName"
            rules={[{ required: true, message: 'Please select transport' }]}
          >
            <Select placeholder="Select Transport">
              {transportsArray.map((t) => (
                <Select.Option key={t.id} value={t.transportName}>
                  {t.transportName}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item
            label="Vehicle Number"
            name="vehicleNo"
            rules={[{ required: true, message: 'Please enter vehicle number' }]}
          >
            <Input placeholder="Enter Vehicle Number" />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">
                Add Vehicle
              </Button>
              <Button onClick={() => setVehicleModalVisible(false)}>
                Cancel
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default AddTruck;
