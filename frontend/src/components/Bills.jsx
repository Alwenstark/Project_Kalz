import React, { useState } from 'react';
import { Table, Button, Space, message, Modal, Form, DatePicker, Select } from 'antd';

const { Option } = Select;
const { RangePicker } = DatePicker;

const Bills = () => {
  const [bills, setBills] = useState([
    { key: 1, transportName: 'Transport1', vehicleNo: 'TN01AB1234', balanceAmount: 5000, date: '2025-10-01', pay: 'Cash' },
    { key: 2, transportName: 'Transport2', vehicleNo: 'TN02CD5678', balanceAmount: 7500, date: '2025-10-03', pay: '' },
    { key: 3, transportName: 'Transport2', vehicleNo: 'TN02CD5678', balanceAmount: 7500, date: '', pay: '' },
  ]);

  const [filteredBills, setFilteredBills] = useState(bills);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();

  // Open modal to mark paid
  const handleMarkPaid = (record) => {
    setSelectedBill(record);
    form.resetFields();
    setModalVisible(true);
  };

  // Save payment info
  const handleModalOk = () => {
    form.validateFields().then((values) => {
      const { paymentDate, modeOfPay } = values;

      setBills((prev) =>
        prev.map((bill) =>
          bill.key === selectedBill.key
            ? { ...bill, date: paymentDate.format('YYYY-MM-DD'), pay: modeOfPay }
            : bill
        )
      );

      setFilteredBills((prev) =>
        prev.map((bill) =>
          bill.key === selectedBill.key
            ? { ...bill, date: paymentDate.format('YYYY-MM-DD'), pay: modeOfPay }
            : bill
        )
      );

      message.success(`Bill marked as paid!`);
      setModalVisible(false);
    });
  };

  // Filter bills
  const handleFilter = (values) => {
    const { transportName, vehicleNo, dateRange } = values;
    let filtered = bills;

    if (transportName) filtered = filtered.filter(b => b.transportName === transportName);
    if (vehicleNo) filtered = filtered.filter(b => b.vehicleNo === vehicleNo);

    if (dateRange && dateRange.length === 2) {
      const [from, to] = dateRange;
      filtered = filtered.filter(b => {
        if (!b.date) return false;
        return b.date >= from.format('YYYY-MM-DD') && b.date <= to.format('YYYY-MM-DD');
      });
    }

    setFilteredBills(filtered);
  };

  const handleResetFilter = () => {
    filterForm.resetFields();
    setFilteredBills(bills);
  };

  // Table columns
  const columns = [
    { title: 'Bill Date', dataIndex: 'date', key: 'date', render: (text) => text || '-' },
    { title: 'Week', dataIndex: 'week', key: 'week'},
    { title: 'Transport Name', dataIndex: 'transportName', key: 'transportName' },
    { title: 'Vehicle Number', dataIndex: 'vehicleNo', key: 'vehicleNo' },
    { title: 'Balance Amount', dataIndex: 'balanceAmount', key: 'balanceAmount' },
    { title: 'Mode of Pay', dataIndex: 'pay', key: 'pay', render: (text) => text || '-' },
    { title: 'Payment Date', dataIndex: 'date', key: 'date', render: (text) => text || '-' },
    {
      title: 'Action',
      key: 'action',
      render: (_, record) => (
        <Space>
          {!record.pay ? (
            <Button type="primary" size="small" onClick={() => handleMarkPaid(record)}>
              Mark Paid
            </Button>
          ) : (
            <Button type="default" size="small" onClick={() => message.info(`Downloading bill ${record.key}`)}>
              Download
            </Button>
          )}
        </Space>
      ),
    },
  ];

  // Unique transport & vehicle options for dropdowns
  const transportOptions = Array.from(new Set(bills.map(b => b.transportName)));
  const vehicleOptions = Array.from(new Set(bills.map(b => b.vehicleNo)));

  return (
    <div style={{ padding: 20, minWidth: 0 }}>
      <h2>Bills</h2>

      {/* Filters */}
      <Form form={filterForm} layout="inline" onFinish={handleFilter} style={{ marginBottom: 20 }}>
        <Form.Item name="transportName">
          <Select placeholder="Select Transport" style={{ width: 160 }} allowClear>
            {transportOptions.map(t => <Option key={t} value={t}>{t}</Option>)}
          </Select>
        </Form.Item>

        <Form.Item name="vehicleNo">
          <Select placeholder="Select Vehicle" style={{ width: 160 }} allowClear>
            {vehicleOptions.map(v => <Option key={v} value={v}>{v}</Option>)}
          </Select>
        </Form.Item>

        <Form.Item name="dateRange">
          <RangePicker placeholder={['From', 'To']} />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">Filter</Button>
          <Button style={{ marginLeft: 8 }} onClick={handleResetFilter}>Reset</Button>
        </Form.Item>
      </Form>

      {/* Bills Table */}
      <Table
        dataSource={filteredBills}
        columns={columns}
        pagination={false}
        scroll={{ x: 'max-content' }}
      />

      {/* Modal */}
      <Modal
        title={`Mark Bill Paid - ${selectedBill?.vehicleNo}`}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Payment Date"
            name="paymentDate"
            rules={[{ required: true, message: 'Please select payment date' }]}
          >
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>

          <Form.Item
            label="Mode of Pay"
            name="modeOfPay"
            rules={[{ required: true, message: 'Please select mode of pay' }]}
          >
            <Select placeholder="Select mode of pay">
              <Option value="Cash">Cash</Option>
              <Option value="G-Pay">G-Pay</Option>
              <Option value="Net-Bank">Net Bank</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Bills;
