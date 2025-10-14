import React, { useState } from 'react';
import { Row, Col, Card, Statistic, Table } from 'antd';
import { TruckOutlined, FileTextOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';

const Dashboard = () => {
  // Summary stats
  const [stats, setStats] = useState({
    totalVehicles: 5,
    totalTransports: 3,
    unpaidBills: 4,
    paidBills: 6,
  });

  // Weekday & Sunday rates (example)
  const [rates, setRates] = useState({
    weekdayRate: 500,
    sundayRate: 600,
  });

  // Sample bills data
  const [bills, setBills] = useState([
    { key: 1, transportName: 'Transport1', vehicleNo: 'TN01AB1234', balanceAmount: 5000, date: '2025-10-07', pay: 'Cash' },
    { key: 2, transportName: 'Transport2', vehicleNo: 'TN02CD5678', balanceAmount: 7500, date: '2025-10-08', pay: '' },
    { key: 3, transportName: 'Transport3', vehicleNo: 'TN03EF9012', balanceAmount: 6000, date: '2025-10-09', pay: 'G-Pay' },
  ]);

  // Diesel table data
  const [dieselData, setDieselData] = useState([
    { key: 1, vehicleNo: 'TN01AB1234', diesel: 3000 },
    { key: 2, vehicleNo: 'TN02CD5678', diesel: 2500 },
    { key: 3, vehicleNo: 'TN03EF9012', diesel: 2800 },
  ]);

  // Last week bills
  const lastWeek = dayjs().subtract(7, 'day');
  const lastWeekBills = bills.filter(bill => dayjs(bill.date).isAfter(lastWeek));

  const billsColumns = [
    { title: 'Bill Date', dataIndex: 'date', key: 'date' },
    { title: 'Transport Name', dataIndex: 'transportName', key: 'transportName' },
    { title: 'Vehicle No', dataIndex: 'vehicleNo', key: 'vehicleNo' },
    { title: 'Balance Amount', dataIndex: 'balanceAmount', key: 'balanceAmount' },
    { title: 'Mode of Pay', dataIndex: 'pay', key: 'pay', render: text => text || '-' },
  ];

  const dieselColumns = [
    { title: 'Vehicle No', dataIndex: 'vehicleNo', key: 'vehicleNo' },
    { title: 'Diesel Amount', dataIndex: 'diesel', key: 'diesel' },
  ];

  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>

      {/* Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Vehicles"
              value={stats.totalVehicles}
              prefix={<TruckOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Transports"
              value={stats.totalTransports}
              prefix={<TruckOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Unpaid Bills"
              value={stats.unpaidBills}
              valueStyle={{ color: 'red' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Paid Bills"
              value={stats.paidBills}
              valueStyle={{ color: 'green' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Weekday & Sunday Rate Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="Weekday Rate"
              value={rates.weekdayRate}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="Sunday Rate"
              value={rates.sundayRate}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Diesel Table */}
      <Card title="Vehicle Diesel Amounts" style={{ marginBottom: 20, overflowX: 'auto' }}>
        <Table
          dataSource={dieselData}
          columns={dieselColumns}
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </Card>

      {/* Last Week Bills Table */}
      <Card title="Last Week Bills" style={{ overflowX: 'auto' }}>
        <Table
          dataSource={lastWeekBills}
          columns={billsColumns}
          pagination={false}
          scroll={{ x: 'max-content' }}
        />
      </Card>
    </div>
  );
};

export default Dashboard;
