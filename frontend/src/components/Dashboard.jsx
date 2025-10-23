import React, { useEffect } from 'react';
import { Row, Col, Card, Statistic, Table } from 'antd';
import { TruckOutlined, FileTextOutlined, DollarOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { useSelector, useDispatch } from 'react-redux';
import { getTrucks, getTransports } from '../appRedux/actions/AddTruck';
import { getRates } from '../appRedux/actions/Rates'; // import rates action

const Dashboard = () => {
  const dispatch = useDispatch();

  // ✅ Trucks & Transports from Redux
  const { transports = [], trucks = [] } = useSelector((state) => state.addtruck || {});
  const transportsArray = Array.isArray(transports.data) ? transports.data : transports;
  const trucksArray = Array.isArray(trucks.data) ? trucks.data : trucks;

  // ✅ Rates from Redux
  const { rates = {} } = useSelector((state) => state.rates || {});

  console.log("rates:", rates)

  // Fetch data on mount
  useEffect(() => {
    dispatch(getTransports());
    dispatch(getTrucks());
    dispatch(getRates()); // fetch rates
  }, [dispatch]);

  // Sample bills data (unchanged)
  const bills = [
    { key: 1, transportName: 'Transport1', vehicleNo: 'TN01AB1234', balanceAmount: 5000, date: '2025-10-07', pay: 'Cash' },
    { key: 2, transportName: 'Transport2', vehicleNo: 'TN02CD5678', balanceAmount: 7500, date: '2025-10-08', pay: '' },
    { key: 3, transportName: 'Transport3', vehicleNo: 'TN03EF9012', balanceAmount: 6000, date: '2025-10-09', pay: 'G-Pay' },
  ];

  const dieselData = [
    { key: 1, vehicleNo: 'TN01AB1234', diesel: 3000 },
    { key: 2, vehicleNo: 'TN02CD5678', diesel: 2500 },
    { key: 3, vehicleNo: 'TN03EF9012', diesel: 2800 },
  ];

  // Last week bills
  const lastWeek = dayjs().subtract(7, 'day');
  const lastWeekBills = bills.filter((bill) => dayjs(bill.date).isAfter(lastWeek));

  const billsColumns = [
    { title: 'Bill Date', dataIndex: 'date', key: 'date' },
    { title: 'Transport Name', dataIndex: 'transportName', key: 'transportName' },
    { title: 'Vehicle No', dataIndex: 'vehicleNo', key: 'vehicleNo' },
    { title: 'Balance Amount', dataIndex: 'balanceAmount', key: 'balanceAmount' },
    { title: 'Mode of Pay', dataIndex: 'pay', key: 'pay', render: (text) => text || '-' },
  ];

  const dieselColumns = [
    { title: 'Vehicle No', dataIndex: 'vehicleNo', key: 'vehicleNo' },
    { title: 'Diesel Amount', dataIndex: 'diesel', key: 'diesel' },
  ];

  // Calculate stats dynamically from Redux state
  const totalVehicles = trucksArray.length;
  const totalTransports = transportsArray.length;
  const unpaidBills = bills.filter((b) => !b.pay).length;
  const paidBills = bills.filter((b) => b.pay).length;

  // Rates from Redux
  const weekdayRate = rates?.data?.weekdayRate || 0;
  const sundayRate = rates?.data?.sundayRate || 0;


  return (
    <div style={{ padding: 20 }}>
      <h2>Dashboard</h2>

      {/* Summary Cards */}
      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Vehicles"
              value={totalVehicles}
              prefix={<TruckOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Total Transports"
              value={totalTransports}
              prefix={<TruckOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Unpaid Bills"
              value={unpaidBills}
              valueStyle={{ color: 'red' }}
              prefix={<FileTextOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <Card>
            <Statistic
              title="Paid Bills"
              value={paidBills}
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
              value={weekdayRate}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>

        <Col xs={24} sm={12}>
          <Card>
            <Statistic
              title="Sunday Rate"
              value={sundayRate}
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
