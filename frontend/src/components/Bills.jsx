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
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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

  useEffect(() => {
    dispatch(getBills());
  }, [dispatch]);

  useEffect(() => {
    if (Array.isArray(billsData)) {
      const doneBills = billsData.filter((b) => b.status === "DONE");
      setFilteredBills(doneBills);
    }
  }, [billsData]);

  const handleMarkPaid = (record) => {
    setSelectedBill(record);
    form.resetFields();
    setModalVisible(true);
  };

  const handleModalOk = () => {
    form.validateFields().then((values) => {
      const { paymentDate, modeOfPay } = values;

      const payload = {
        vehicleNo: selectedBill.vehicleNo,
        billDate: selectedBill.billDate,
        paymentDate: paymentDate.format("DD/MM/YYYY"), // string
        modeOfPay: modeOfPay.toUpperCase(), // enum safe
      };

      dispatch({ type: "UPDATE_PAYMENT", payload });
      message.loading("Updating payment...");

      // Wait a short delay and close modal
      setTimeout(() => {
        setModalVisible(false);
        message.success("Payment updated successfully!");
      }, 1000);
    });
  };


  const handleDownload = (record) => {
    const doc = new jsPDF("p", "pt", "a4");

    // Blue Header Bar
    doc.setFillColor(83, 131, 232);
    doc.rect(40, 30, 515, 30, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.text("SELVANATH'AN TRANSPORT", 190, 50);

    // Bill Info Section
    doc.setTextColor(0, 0, 0);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`BILL DATE:`, 60, 80);
    doc.setFont("helvetica", "normal");
    doc.text(`${record.billDate}`, 130, 80);

    doc.setFont("helvetica", "bold");
    doc.text(`VEHICLE NO:`, 330, 80);
    doc.setFont("helvetica", "normal");
    doc.text(`${record.vehicleNo}`, 410, 80);

    // Section Headers
    doc.setFont("helvetica", "bold");
    doc.text("WEEKDAY (KVK & PNR)", 140, 110);
    doc.text("SUNDAY (KVK & PNR)", 390, 110);

    // Build Rows
    const rows = [
      [
        record.total_trips?.toFixed(0) || "-",
        record.total_weekday_ton?.toFixed(2) || "-",
        (record.total_weekday_amount / (record.total_weekday_ton || 1)).toFixed(2),
        record.total_weekday_amount?.toFixed(2) || "-",
        "-",
        record.total_sunday_ton?.toFixed(2) || "-",
        (record.total_sunday_amount / (record.total_sunday_ton || 1)).toFixed(2),
        record.total_sunday_amount?.toFixed(2) || "-",
      ],
    ];

    // Main Table
    autoTable(doc, {
      startY: 120,
      head: [["TRIP", "TON", "PER TON", "TOTAL", "TRIP", "TON", "PER TON", "TOTAL"]],
      body: rows,
      theme: "grid",
      styles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.5,
        halign: "center",
        fontSize: 10,
      },
      headStyles: { fillColor: [83, 131, 232], textColor: 255 },
    });

    const finalY = doc.lastAutoTable.finalY + 15;

    // Yellow Total Bar
    doc.setFont("helvetica", "bold");
    doc.setFillColor(255, 255, 0);
    doc.rect(40, finalY, 515, 18, "F");
    doc.setTextColor(0, 0, 0);
    doc.text(`TOTAL TRIP: ${record.total_trips}`, 60, finalY + 13);
    doc.text(`TOTAL TON: ${record.total_ton?.toFixed(2)}`, 200, finalY + 13);
    doc.text(`TOTAL: ${record.total_amount?.toFixed(2)}`, 400, finalY + 13);

    // Expenses Table
    const expenses = [
      ["TOTAL AMOUNT", record.total_amount?.toFixed(2) || "-"],
      ["DIESEL", record.diesel_amount?.toFixed(2) || "-"],
      ["TAX (1%)", record.tax?.toFixed(2) || "-"],
      ["RTO", record.rto?.toFixed(2) || "-"],
      ["TOTAL EXPENSE", ((record.diesel_amount || 0) + (record.tax || 0) + (record.rto || 0)).toFixed(2)],
      ["BALANCE", record.balance_amount?.toFixed(2) || "-"],
    ];

    autoTable(doc, {
      startY: finalY + 40,
      body: expenses,
      theme: "grid",
      styles: {
        lineColor: [0, 0, 0],
        lineWidth: 0.5,
        halign: "left",
        fontSize: 10,
      },
      didParseCell: (data) => {
        const row = data.row.index;
        if (row === 0 || row === 4) data.cell.styles.fillColor = [255, 255, 0];
        if (row === 5) {
          data.cell.styles.fillColor = [255, 255, 0];
          data.cell.styles.textColor = [0, 0, 0];
          data.cell.styles.fontStyle = "bold";
        }
      },
    });
    window.open(doc.output("bloburl"), "_blank");
  };


  // Filter
  const handleFilter = (values) => {
    const { transportName, vehicleNo, dateRange } = values;
    let filtered = billsData.filter((b) => b.status === "DONE");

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

  // Columns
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
      title: "Payment",
      key: "payment",
      render: (_, record) => {
        const isUnpaid = record.status === "UNPAID" || !record.paymentDate;
        if (isUnpaid) {
          return (
            <Button
              type="primary"
              size="small"
              onClick={() => handleMarkPaid(record)}
            >
              Mark Paid
            </Button>
          );
        }
        return record.paymentDate;
      },
    },
    {
      title: "Mode of Pay",
      dataIndex: "payment_status",
      key: "payment_status",
      render: (text, record) => {
        if (record.payment_status === "UNPAID" || !record.paymentDate) {
          return "UNPAID";
        }
        return record.mode_of_pay || record.payment_status || "-";
      },
    },
    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Space>
          <Button
            type="default"
            size="small"
            onClick={() => handleDownload(record)}
          >
            Download
          </Button>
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
            <DatePicker style={{ width: "100%" }} format="DD-MM-YYYY" />
          </Form.Item>

          <Form.Item
            label="Mode of Pay"
            name="modeOfPay"
            rules={[{ required: true, message: "Please select mode of pay" }]}
          >
            <Select placeholder="Select mode of pay">
              <Option value="CASH">CASH</Option>
              <Option value="UPI">UPI</Option>
              <Option value="NETBANK">NET BANK</Option>
            </Select>
          </Form.Item>

        </Form>
      </Modal>
    </div>
  );
};

export default Bills;
