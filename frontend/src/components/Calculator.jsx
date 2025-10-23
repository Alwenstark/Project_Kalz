import React, { useState, useEffect } from 'react';
import { Table, Button, Space, Modal, InputNumber, Form, Checkbox, message, Upload } from 'antd';
import { UploadOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { getBills } from '../appRedux/actions/Bills'; // your Redux action

const Calculator = () => {
  const dispatch = useDispatch();
  const billsData = useSelector((state) => state.bills.data); // fetched bills from Redux
  const loading = useSelector((state) => state.bills.loading);

  const [billVehicles, setBillVehicles] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [form] = Form.useForm();
  const [enableTax, setEnableTax] = useState(false);
  const [enableRTO, setEnableRTO] = useState(false);

  // Sample trip data
  const trips = [
    {
      key: 1,
      weeklyTrips: 3,
      sundayTrips: 2,
      weeklyTon: 30,
      sundayTon: 20,
      weekAmount: 15000,
      sundayAmount: 12000,
    },
  ];

  // Update billVehicles when billsData changes
  useEffect(() => {
    if (billsData && billsData.length > 0) {
      setBillVehicles(
        billsData.map((b, index) => ({
          key: index + 1,
          vehicleNo: b.vehicleNo,
          weekRate: b.weekRate,
          sundayRate: b.sundayRate,
          status: b.status || 'Pending',
        }))
      );
    }
  }, [billsData]);

  const handleCalculateClick = (record) => {
    setSelectedVehicle(record);
    setModalVisible(true);
  };

  const handleModalOk = (values) => {
    message.success('Bill details saved!');
    setModalVisible(false);
    form.resetFields();
    setEnableTax(false);
    setEnableRTO(false);

    // Update status to processed
    setBillVehicles((prev) =>
      prev.map((v) =>
        v.key === selectedVehicle.key ? { ...v, status: 'Done' } : v
      )
    );
  };

  const fetchBills = () => {
    dispatch(getBills());
  };

  const handleUpload = (file) => {
    message.success(`${file.name} uploaded!`);
    return false; // prevent automatic upload
  };

  const vehicleColumns = [
    { title: 'Vehicle No', dataIndex: 'vehicleNo', key: 'vehicleNo' },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Button
          type={record.status === 'Done' ? 'default' : 'primary'}
          onClick={() => handleCalculateClick(record)}
        >
          {record.status === 'Done' ? 'Show Bill' : 'Calculate'}
        </Button>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <span style={{ color: status === 'Pending' ? 'red' : 'green', fontWeight: 'bold' }}>
          {status}
        </span>
      ),
    },
  ];

  const totalTrips = trips.reduce((sum, t) => sum + t.weeklyTrips + t.sundayTrips, 0);
  const totalWeekAmount = trips.reduce((sum, t) => sum + t.weekAmount, 0);
  const totalSundayAmount = trips.reduce((sum, t) => sum + t.sundayAmount, 0);
  const totalAmount = totalWeekAmount + totalSundayAmount;

  return (
    <div style={{ width: 'auto', padding: 20 }}>
      <h2>Calculate Bill</h2>

      <Space style={{ marginBottom: 20 }}>
        <Button type="primary" loading={loading} onClick={fetchBills}>
          Fetch Bills
        </Button>

        <Upload beforeUpload={handleUpload} showUploadList={false}>
          <Button icon={<UploadOutlined />}>Add Bill</Button>
        </Upload>
      </Space>

      <Table
        dataSource={billVehicles}
        columns={vehicleColumns}
        pagination={false}
        bordered
        scroll={{ x: 'max-content' }}
      />

      <Modal
        title={
          selectedVehicle
            ? `Vehicle: ${selectedVehicle.vehicleNo} | Week Rate: ${selectedVehicle.weekRate} | Sunday Rate: ${selectedVehicle.sundayRate}`
            : 'Calculate Bill'
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={850}
      >
        <Form form={form} layout="vertical" onFinish={handleModalOk}>
          <Table
            dataSource={trips}
            columns={[
              { title: 'Weekly Trips', dataIndex: 'weeklyTrips', key: 'weeklyTrips' },
              { title: 'Sunday Trips', dataIndex: 'sundayTrips', key: 'sundayTrips' },
              { title: 'Weekly Ton', dataIndex: 'weeklyTon', key: 'weeklyTon' },
              { title: 'Sunday Ton', dataIndex: 'sundayTon', key: 'sundayTon' },
              { title: 'Week Amount', dataIndex: 'weekAmount', key: 'weekAmount' },
              { title: 'Sunday Amount', dataIndex: 'sundayAmount', key: 'sundayAmount' },
            ]}
            pagination={false}
            size="small"
            scroll={{ x: 'max-content' }}
          />

          <Table
            dataSource={[{ key: 1, totalTrips, totalWeekAmount, totalSundayAmount, totalAmount }]}
            columns={[
              { title: 'Total Trips', dataIndex: 'totalTrips', key: 'totalTrips' },
              { title: 'Total Week Amount', dataIndex: 'totalWeekAmount', key: 'totalWeekAmount' },
              { title: 'Total Sunday Amount', dataIndex: 'totalSundayAmount', key: 'totalSundayAmount' },
              { title: 'Total Amount', dataIndex: 'totalAmount', key: 'totalAmount' },
            ]}
            pagination={false}
            size="small"
            style={{ marginBottom: 20 }}
          />

          <Form.Item label="Diesel Amount" name="diesel">
            <InputNumber style={{ width: '100%' }} min={0} placeholder="Enter Diesel Amount" />
          </Form.Item>

          <Form.Item>
            <Checkbox checked={enableTax} onChange={(e) => setEnableTax(e.target.checked)}>TAX</Checkbox>
            <InputNumber
              style={{ width: '100%', marginTop: 5 }}
              min={0}
              max={100}
              placeholder="Enter Tax (%)"
              disabled={!enableTax}
            />
          </Form.Item>

          <Form.Item>
            <Checkbox checked={enableRTO} onChange={(e) => setEnableRTO(e.target.checked)}>RTO</Checkbox>
            <InputNumber
              style={{ width: '100%', marginTop: 5 }}
              min={0}
              placeholder="Enter RTO Amount"
              disabled={!enableRTO}
            />
          </Form.Item>

          <Form.Item label="Balance Amount" name="balance">
            <InputNumber style={{ width: '100%' }} value={0} disabled />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit">Save</Button>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Calculator;
