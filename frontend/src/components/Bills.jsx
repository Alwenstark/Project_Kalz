import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  message,
  Modal,
  Form,
  DatePicker,
  Select,
} from "antd";
import { getBills } from "../appRedux/actions/Bills";
import { useDispatch, useSelector } from "react-redux";

const { Option } = Select;
const { RangePicker } = DatePicker;

const Bills = () => {
  const dispatch = useDispatch();
  const [filteredBills, setFilteredBills] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedBill, setSelectedBill] = useState(null);
  const [form] = Form.useForm();
  const [filterForm] = Form.useForm();

  const billsData = useSelector((state) => state.bills.totalBills || []);

  // Fetch bills on mount
  useEffect(() => {
    dispatch(getBills());
  }, [dispatch]);

  // Update filteredBills whenever billsData changes
  useEffect(() => {
    if (Array.isArray(billsData)) {
      const doneBills = billsData.filter((b) => b.status === "DONE");
      setFilteredBills(doneBills);
    }
  }, [billsData]);

  // Open modal to mark bill as paid
  const handleMarkPaid = (record) => {
    setSelectedBill(record);
    form.resetFields();
    setModalVisible(true);
  };

  // Save payment info (Frontend only for now)
  const handleModalOk = () => {
    form.validateFields().then((values) => {
      const { paymentDate, modeOfPay } = values;

      const updatedBills = filteredBills.map((bill) =>
        bill.id === selectedBill.id
          ? {
            ...bill,
            paymentDate: paymentDate.format("YYYY-MM-DD"),
            mode_of_pay: modeOfPay,
          }
          : bill
      );

      setFilteredBills(updatedBills);
      message.success(`Bill marked as paid!`);
      setModalVisible(false);
    });
  };

  // Filter bills
  const handleFilter = (values) => {
    const { transportName, vehicleNo, dateRange } = values;
    let filtered = billsData.filter((b) => b.status === "DONE"); // Only DONE

    if (transportName)
      filtered = filtered.filter((b) => b.transportName === transportName);
    if (vehicleNo) filtered = filtered.filter((b) => b.vehicleNo === vehicleNo);

    if (dateRange && dateRange.length === 2) {
      const [from, to] = dateRange;
      filtered = filtered.filter((b) => {
        if (!b.billDate) return false;
        const startDate = b.billDate.split(" to ")[0];
        return (
          startDate >= from.format("DD/MM/YYYY") &&
          startDate <= to.format("DD/MM/YYYY")
        );
      });
    }

    setFilteredBills(filtered);
  };


  const handleResetFilter = () => {
    filterForm.resetFields();
    setFilteredBills(billsData);
  };

  // Table columns (matching your API fields)
  const columns = [
    {
      title: "Bill Date Range",
      dataIndex: "billDate",
      key: "billDate",
      render: (text) => text || "-",
    },
    {
      title: "Transport Name",
      dataIndex: "transportName",
      key: "transportName",
    },
    {
      title: "Vehicle Number",
      dataIndex: "vehicleNo",
      key: "vehicleNo",
      render: (text) => text || "-",
    },
    {
      title: "Total Amount",
      dataIndex: "total_amount",
      key: "total_amount",
      render: (amount) => amount?.toFixed(2),
    },
    {
      title: "Balance Amount",
      dataIndex: "balance_amount",
      key: "balance_amount",
      render: (amount) => amount?.toFixed(2),
    },
    {
      title: "Mode of Pay",
      dataIndex: "mode_of_pay",
      key: "mode_of_pay",
      render: (text) => text || "-",
    },
    {
      title: "Payment Date",
      dataIndex: "paymentDate",
      key: "paymentDate",
      render: (text) => text || "-",
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          {!record.mode_of_pay ? (
            <Button
              type="primary"
              size="small"
              onClick={() => handleMarkPaid(record)}
            >
              Mark Paid
            </Button>
          ) : (
            <Button
              type="default"
              size="small"
              onClick={() =>
                message.info(`Downloading bill for ${record.vehicleNo}`)
              }
            >
              Download
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const doneBills = billsData.filter((b) => b.status === "DONE");

  const transportOptions = Array.from(
    new Set(doneBills.map((b) => b.transportName).filter(Boolean))
  );

  const vehicleOptions = Array.from(
    new Set(doneBills.map((b) => b.vehicleNo).filter(Boolean))
  );


  return (
    <div style={{ padding: 20, minWidth: 0 }}>
      <h2>Bills</h2>

      {/* Filters */}
      <Form
        form={filterForm}
        layout="inline"
        onFinish={handleFilter}
        style={{ marginBottom: 20 }}
      >
        <Form.Item name="transportName">
          <Select
            placeholder="Select Transport"
            style={{ width: 160 }}
            allowClear
          >
            {transportOptions.map((t) => (
              <Option key={t} value={t}>
                {t}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="vehicleNo">
          <Select placeholder="Select Vehicle" style={{ width: 160 }} allowClear>
            {vehicleOptions.map((v) => (
              <Option key={v} value={v}>
                {v}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item name="dateRange">
          <RangePicker placeholder={["From", "To"]} />
        </Form.Item>

        <Form.Item>
          <Button type="primary" htmlType="submit">
            Filter
          </Button>
          <Button style={{ marginLeft: 8 }} onClick={handleResetFilter}>
            Reset
          </Button>
        </Form.Item>
      </Form>

      {/* Bills Table */}
      <Table
        dataSource={filteredBills.map((b) => ({ ...b, key: b.id }))}
        columns={columns}
        pagination={false}
        scroll={{ x: "max-content" }}
      />

      {/* Modal for Mark Paid */}
      <Modal
        title={`Mark Bill Paid - ${selectedBill?.vehicleNo || ""}`}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => setModalVisible(false)}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="Payment Date"
            name="paymentDate"
            rules={[{ required: true, message: "Please select payment date" }]}
          >
            <DatePicker style={{ width: "100%" }} />
          </Form.Item>

          <Form.Item
            label="Mode of Pay"
            name="modeOfPay"
            rules={[{ required: true, message: "Please select mode of pay" }]}
          >
            <Select placeholder="Select mode of pay">
              <Option value="Cash">CASH</Option>
              <Option value="G-Pay">UPI</Option>
              <Option value="Net-Bank">NET BANK</Option>
            </Select>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Bills;
