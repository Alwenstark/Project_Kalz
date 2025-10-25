import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  InputNumber,
  Form,
  Checkbox,
  message,
  Upload,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { fetchBills, getDraftBills, getBills, calculateBill } from "../appRedux/actions/Bills";

const Calculator = () => {
  const dispatch = useDispatch();
  const draftBillsData = useSelector((state) => state.bills.draftbills);
  const billsData = useSelector((state) => state.bills.totalBills);
  const loading = useSelector((state) => state.bills.loading);

  const [billVehicles, setBillVehicles] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [form] = Form.useForm();
  const [enableTax, setEnableTax] = useState(false);
  const [enableRTO, setEnableRTO] = useState(false);
  const [trips, setTrips] = useState([]);
  const [balanceAmount, setBalanceAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);

  useEffect(() => {
    dispatch(getDraftBills());
    dispatch(getBills());
  }, [dispatch]);

  const parseDate = (dateStr) => {
    const [day, month, year] = dateStr.split("/");
    return new Date(`${year}-${month}-${day}`);
  };

  useEffect(() => {
    if ((draftBillsData && draftBillsData.length > 0) || (billsData && billsData.length > 0)) {
      const vehicleMap = new Map();

      const pendingDrafts = draftBillsData.filter((b) => b.status !== "DONE");

      pendingDrafts.forEach((b) => {
        const vehicle = b.vehicleNo;
        const [start, end] = b.billDate.split(" to ").map((d) => d.trim());

        if (!vehicleMap.has(vehicle)) {
          vehicleMap.set(vehicle, {
            key: b.id,
            vehicleNo: vehicle,
            startDates: [start],
            endDates: [end],
            draftTrips: [b],
            totalBill: null,
          });
        } else {
          const v = vehicleMap.get(vehicle);
          v.startDates.push(start);
          v.endDates.push(end);
          v.draftTrips.push(b);
        }
      });

      billsData.forEach((b) => {
        const vehicle = b.vehicleNo;
        if (vehicleMap.has(vehicle)) {
          const v = vehicleMap.get(vehicle);
          v.startDates.push(b.billDate.split(" to ")[0].trim());
          v.endDates.push(b.billDate.split(" to ")[1].trim());
          v.totalBill = b;
        }
      });

      const mergedVehicles = [];
      vehicleMap.forEach((v) => {
        const minStart = v.startDates.reduce((a, b) => (parseDate(a) < parseDate(b) ? a : b));
        const maxEnd = v.endDates.reduce((a, b) => (parseDate(a) > parseDate(b) ? a : b));

        mergedVehicles.push({
          key: v.key,
          vehicleNo: v.vehicleNo,
          dateRange: `${minStart} to ${maxEnd}`,
          draftTrips: v.draftTrips,
          totalBill: v.totalBill,
        });
      });

      setBillVehicles(mergedVehicles);
    }
  }, [draftBillsData, billsData]);

  const handleCalculateClick = (record) => {
    setSelectedVehicle(record);

    const vehicleTrips = record.draftTrips.map((b, index) => ({
      key: index + 1,
      week: b.week,
      tripType: b.tripType,
      weeklyTrips: b.weekday_trip,
      sundayTrips: b.sunday_trip,
      weeklyTon: b.weekday_ton,
      sundayTon: b.sunday_ton,
      weekAmount: b.weekday_amount,
      sundayAmount: b.sunday_amount,
      totalTrips: b.total_trips,
      totalTon: b.total_ton,
      totalAmount: b.total_amount,
      billDate: b.billDate,
    }));

    setTrips(vehicleTrips);
    const total = record.totalBill ? record.totalBill.total_amount : 0;
    setBalanceAmount(total);
    setTaxAmount(0);
    form.setFieldsValue({ diesel: 0, tax: 0, rto: 0 });
    setEnableTax(false);
    setEnableRTO(false);
    setModalVisible(true);
  };

  const updateBalance = () => {
    if (!selectedVehicle || !selectedVehicle.totalBill) return;

    const totalAmount = selectedVehicle.totalBill.total_amount || 0;
    const diesel = form.getFieldValue("diesel") || 0;
    const taxPercent = enableTax ? Math.floor(form.getFieldValue("tax") || 0) : 0;
    const rto = enableRTO ? form.getFieldValue("rto") || 0 : 0;

    const calculatedTax = ((totalAmount * taxPercent) / 100).toFixed(2);
    const balance = (totalAmount - diesel - parseFloat(calculatedTax) - rto).toFixed(2);

    setTaxAmount(parseFloat(calculatedTax));
    setBalanceAmount(parseFloat(balance));
  };

  const handleModalOk = (values) => {
    if (!selectedVehicle) return;

    const totalAmount = selectedVehicle.totalBill ? selectedVehicle.totalBill.total_amount : 0;
    const taxAmt = enableTax ? ((totalAmount * (values.tax || 0)) / 100).toFixed(2) : 0;

    const payload = {
      vehicleNo: selectedVehicle.vehicleNo,
      billDate: selectedVehicle.dateRange,
      diesel: parseFloat(values.diesel || 0).toFixed(2),
      taxEnabled: enableTax,
      taxAmount: parseFloat(taxAmt).toFixed(2),
      rtoEnabled: enableRTO,
      rtoAmount: parseFloat(enableRTO ? values.rto || 0 : 0).toFixed(2),
    };

    dispatch(calculateBill(payload));

    message.success("Bill updated!");
    setModalVisible(false);
    form.resetFields();
    setEnableTax(false);
    setEnableRTO(false);
  };

  const scanBills = () => dispatch(fetchBills());

  const uploadProps = {
    beforeUpload: (file) => {
      const formData = new FormData();
      formData.append("file", file);

      fetch("http://localhost:8080/uploads", {
        method: "POST",
        body: formData,
      })
        .then((res) => res.text())
        .then((data) => {
          message.success("File uploaded successfully!");
          // ✅ Auto-refresh bills table
          dispatch(getDraftBills());
          dispatch(getBills());
        })
        .catch((err) => message.error("Upload failed!"));

      return false; // prevent auto-upload
    },
    showUploadList: false,
  };


  const vehicleColumns = [
    { title: "Vehicle No", dataIndex: "vehicleNo", key: "vehicleNo" },
    { title: "Bill Date", dataIndex: "dateRange", key: "dateRange" },
    {
      title: "Action",
      key: "action",
      render: (_, record) =>
        record.draftTrips && record.draftTrips.length > 0 ? (
          <Button type="primary" onClick={() => handleCalculateClick(record)}>
            Calculate
          </Button>
        ) : null,
    },
  ];

  return (
    <div style={{ width: "auto", padding: 20 }}>
      <h2>Calculate Bill</h2>

      <Space style={{ marginBottom: 20 }}>
        <Button type="primary" loading={loading} onClick={scanBills}>
          Fetch Bills
        </Button>

        <Upload {...uploadProps}>
          <Button icon={<UploadOutlined />}>Add Bill</Button>
        </Upload>
      </Space>

      <Table
        dataSource={billVehicles}
        columns={vehicleColumns}
        pagination={false}
        bordered
        scroll={{ x: "max-content" }}
      />
      <Modal
        title={selectedVehicle ? `Vehicle: ${selectedVehicle.vehicleNo} | ${selectedVehicle.dateRange}` : "Calculate Bill"}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={850}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleModalOk}
          initialValues={{ diesel: 0, tax: 0, rto: 0 }}
        >
          <Table
            dataSource={trips}
            columns={[
              { title: "Week", dataIndex: "week", key: "week" },
              { title: "Trip Type", dataIndex: "tripType", key: "tripType" },
              { title: "Weekly Trips", dataIndex: "weeklyTrips", key: "weeklyTrips" },
              { title: "Sunday Trips", dataIndex: "sundayTrips", key: "sundayTrips" },
              { title: "Weekly Ton", dataIndex: "weeklyTon", key: "weeklyTon" },
              { title: "Sunday Ton", dataIndex: "sundayTon", key: "sundayTon" },
              { title: "Week Amount", dataIndex: "weekAmount", key: "weekAmount" },
              { title: "Sunday Amount", dataIndex: "sundayAmount", key: "sundayAmount" },
            ]}
            pagination={false}
            size="small"
            scroll={{ x: "max-content" }}
          />

          <Table
            dataSource={
              selectedVehicle && selectedVehicle.totalBill
                ? [{ key: selectedVehicle.totalBill.id, totalTrips: selectedVehicle.totalBill.total_trips, totalTon: selectedVehicle.totalBill.total_ton, totalAmount: selectedVehicle.totalBill.total_amount }]
                : []
            }
            columns={[
              { title: "Total Trips", dataIndex: "totalTrips", key: "totalTrips" },
              { title: "Total Ton", dataIndex: "totalTon", key: "totalTon" },
              { title: "Total Amount", dataIndex: "totalAmount", key: "totalAmount" },
            ]}
            pagination={false}
            size="small"
            style={{ marginBottom: 20 }}
          />

          <Form.Item label="Diesel Amount" name="diesel">
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              step={0.01}
              precision={2}
              placeholder="Enter Diesel Amount"
              onChange={updateBalance}
            />
          </Form.Item>

          <Form.Item label="Tax">
            <Checkbox
              checked={enableTax}
              onChange={(e) => {
                setEnableTax(e.target.checked);
                if (!e.target.checked) form.setFieldValue("tax", 0);
                updateBalance();
              }}
            >
              Enable Tax
            </Checkbox>
            <Form.Item
              name="tax"
              noStyle
              rules={[{ type: "number", min: 0, max: 100 }]}
            >
              <InputNumber
                style={{ width: "100%", marginTop: 5 }}
                min={0}
                max={100}
                step={1} // integer only
                placeholder="Tax (%)"
                disabled={!enableTax}
                onChange={updateBalance}
              />
            </Form.Item>
            <InputNumber
              style={{ width: "100%", marginTop: 5 }}
              value={enableTax ? taxAmount : 0}
              precision={2}
              placeholder="Calculated Tax Amount"
              disabled
            />
          </Form.Item>

          <Form.Item label="RTO Amount">
            <Checkbox
              checked={enableRTO}
              onChange={(e) => {
                setEnableRTO(e.target.checked);
                if (!e.target.checked) form.setFieldValue("rto", 0);
                updateBalance();
              }}
            >
              Enable RTO
            </Checkbox>
            <Form.Item name="rto" noStyle>
              <InputNumber
                style={{ width: "100%", marginTop: 5 }}
                min={0}
                step={0.01}
                precision={2}
                placeholder="Enter RTO Amount"
                disabled={!enableRTO}
                onChange={updateBalance}
              />
            </Form.Item>
          </Form.Item>

          <Form.Item label="Balance Amount">
            <InputNumber style={{ width: "100%" }} value={balanceAmount} precision={2} disabled />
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
