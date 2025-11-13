import React, { useState, useEffect } from "react";
import {
  Table,
  Button,
  Space,
  Modal,
  InputNumber,
  Form,
  Checkbox,
  Upload,
} from "antd";
import { UploadOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBills,
  getDraftBills,
  getUndoneBills,
  calculateBill,
} from "../appRedux/actions/Bills";
import { useNotifier } from "./NotificationProvider";

const Calculator = () => {
  const dispatch = useDispatch();
  const notify = useNotifier();

  const draftBillsData = useSelector((state) => state.bills.draftbills);
  const billsData = useSelector((state) => state.bills.undonebills);
  const loading = useSelector((state) => state.bills.loading);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [isSaveEnabled, setIsSaveEnabled] = useState(false);
  const [form] = Form.useForm();
  const [enableTax, setEnableTax] = useState(false);
  const [enableRTO, setEnableRTO] = useState(false);
  const [trips, setTrips] = useState([]);
  const [balanceAmount, setBalanceAmount] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);

  useEffect(() => {
    dispatch(getDraftBills());
    dispatch(getUndoneBills());
  }, [dispatch]);

  // ✅ Notification when bills fetched
  useEffect(() => {
    if (!loading && draftBillsData && draftBillsData.length > 0) {
      notify.success("Bills Fetched");
    } else {
      notify.error("Unable to Fetch Bills");
    }
  }, [loading, draftBillsData, notify]);

  const handleCalculateClick = (record) => {
    setSelectedVehicle(record);

    // Convert main bill start and end dates into Date objects
    const [mainStart, mainEnd] = record.billDate.split(" to ").map((d) => {
      const [day, month, year] = d.trim().split("/");
      return new Date(`${year}-${month}-${day}`);
    });

    const vehicleTrips = draftBillsData
      .filter((b) => {
        if (b.vehicleNo !== record.vehicleNo) return false;

        // Convert draft bill start and end dates into Date objects
        const [draftStart, draftEnd] = b.billDate.split(" to ").map((d) => {
          const [day, month, year] = d.trim().split("/");
          return new Date(`${year}-${month}-${day}`);
        });

        // ✅ Keep weeks that fall within the main bill range
        const isWithin =
          draftStart >= mainStart && draftEnd <= mainEnd;

        console.log(
          `Main: ${record.billDate} | Draft: ${b.billDate} | Match: ${isWithin}`
        );

        return isWithin;
      })
      .map((b, index) => ({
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

    console.log("✅ Filtered weekly trips:", vehicleTrips);

    setTrips(vehicleTrips);
    const total = record.total_amount || 0;
    setBalanceAmount(total);
    setTaxAmount(0);
    form.setFieldsValue({ diesel: 0, tax: 0, rto: 0 });
    setEnableTax(false);
    setEnableRTO(false);
    setModalVisible(true);
    setTimeout(handleFormChange, 0);
  };


  const updateBalance = () => {
    if (!selectedVehicle) return;

    const totalAmount = selectedVehicle.total_amount || 0;
    const diesel = form.getFieldValue("diesel") || 0;
    const taxPercent = enableTax ? Math.floor(form.getFieldValue("tax") || 0) : 0;
    const rto = enableRTO ? form.getFieldValue("rto") || 0 : 0;

    const calculatedTax = ((totalAmount * taxPercent) / 100).toFixed(2);
    const balance = (totalAmount - diesel - parseFloat(calculatedTax) - rto).toFixed(2);

    setTaxAmount(parseFloat(calculatedTax));
    setBalanceAmount(parseFloat(balance));
  };

  const handleModalOk = async (values) => {
    if (!selectedVehicle) return;

    const totalAmount = selectedVehicle.total_amount || 0;
    const taxAmt = enableTax
      ? ((totalAmount * (values.tax || 0)) / 100).toFixed(2)
      : 0;

    const payload = {
      vehicleNo: selectedVehicle.vehicleNo,
      billDate: selectedVehicle.billDate,
      diesel: parseFloat(values.diesel || 0).toFixed(2),
      taxEnabled: enableTax,
      taxAmount: parseFloat(taxAmt).toFixed(2),
      rtoEnabled: enableRTO,
      rtoAmount: parseFloat(enableRTO ? values.rto || 0 : 0).toFixed(2),
    };

    try {
      await dispatch(calculateBill(payload));

      notify.success("Bill Updated", "Bill has been calculated and saved successfully.");

      // ✅ Refresh data after save (instead of full reload)
      await dispatch(getDraftBills());
      await dispatch(getUndoneBills());

      setModalVisible(false);
      form.resetFields();
      setEnableTax(false);
      setEnableRTO(false);
    } catch (error) {
      notify.error("Save Failed", "Could not save the bill.");
    }
  };


  const scanBills = () => {
    dispatch(fetchBills());
    notify.info("Fetching Bills", "Refreshing bill list...");
  };

  const uploadProps = {
    beforeUpload: (file) => {
      const formData = new FormData();
      formData.append("file", file);

      fetch("http://localhost:8080/uploads", {
        method: "POST",
        body: formData,
      })
        .then((res) => res.text())
        .then(() => {
          notify.success("File Uploaded", "File uploaded successfully!");
          dispatch(getDraftBills());
          dispatch(getUndoneBills());
        })
        .catch(() => notify.error("Upload Failed", "Could not upload the file."));

      return false;
    },
    showUploadList: false,
  };

  const handleFormChange = () => {
    const diesel = form.getFieldValue("diesel") || 0;
    const tax = form.getFieldValue("tax") || 0;
    const rto = form.getFieldValue("rto") || 0;

    // Conditions for enabling Save
    const isDieselFilled = diesel > 0;
    const isTaxValid = !enableTax || (enableTax && tax > 0);
    const isRtoValid = !enableRTO || (enableRTO && rto > 0);

    setIsSaveEnabled(isDieselFilled && isTaxValid && isRtoValid);
  };

  const vehicleColumns = [
    { title: "Vehicle No", dataIndex: "vehicleNo", key: "vehicleNo" },
    { title: "Bill Date", dataIndex: "billDate", key: "billDate" },
    {
      title: "Weeks",
      key: "weeks",
      render: (_, record) => {
        if (!draftBillsData || draftBillsData.length === 0) return "-";

        // Convert main bill date range into Date objects
        const [mainStart, mainEnd] = record.billDate.split(" to ").map((d) => {
          const [day, month, year] = d.trim().split("/");
          return new Date(`${year}-${month}-${day}`);
        });

        // Filter matching draft bills
        const relatedWeeks = draftBillsData
          .filter((b) => {
            if (b.vehicleNo !== record.vehicleNo) return false;

            // Convert each draft bill date range into Date objects
            const [draftStart, draftEnd] = b.billDate.split(" to ").map((d) => {
              const [day, month, year] = d.trim().split("/");
              return new Date(`${year}-${month}-${day}`);
            });

            // Include only those draft bills that fall within the main bill range
            return draftStart >= mainStart && draftEnd <= mainEnd;
          })
          // Take only unique week values (avoid duplicates)
          .map((b) => b.week)
          .filter((v, i, self) => v && self.indexOf(v) === i)
          .join(", ");

        return relatedWeeks || "-";
      },
    },

    {
      title: "Action",
      key: "action",
      render: (_, record) => (
        <Button type="primary" onClick={() => handleCalculateClick(record)}>
          Calculate
        </Button>
      ),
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
        dataSource={billsData}
        columns={vehicleColumns}
        pagination={false}
        bordered
        scroll={{ x: "max-content" }}
      />

      <Modal
        title={
          selectedVehicle
            ? `Vehicle: ${selectedVehicle.vehicleNo} | ${selectedVehicle.billDate}`
            : "Calculate Bill"
        }
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        footer={null}
        width={850}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleModalOk}
          onValuesChange={handleFormChange}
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
              selectedVehicle
                ? [
                  {
                    key: selectedVehicle.id,
                    totalTrips: selectedVehicle.total_trips,
                    totalTon: selectedVehicle.total_ton,
                    totalAmount: selectedVehicle.total_amount,
                  },
                ]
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

          <Form.Item
            label="Diesel Amount"
            name="diesel"
            rules={[
              { required: true, message: "Please enter Diesel Amount" },
              { type: "number", min: 0, message: "Diesel cannot be negative" },
            ]}
          >
            <InputNumber
              style={{ width: "100%" }}
              min={0}
              step={0.01}
              precision={2}
              placeholder="Enter Diesel Amount"
              onChange={() => {
                updateBalance();
                handleFormChange();
              }}
            />
          </Form.Item>

          <Form.Item>
            <Checkbox
              checked={enableTax}
              onChange={(e) => {
                setEnableTax(e.target.checked);
                if (!e.target.checked) form.setFieldValue("tax", 0);
                updateBalance();
                handleFormChange();
              }}
            >
              Tax
            </Checkbox>

            <Form.Item
              name="tax"
              noStyle
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!enableTax) return Promise.resolve();
                    if (value === undefined || value <= 0)
                      return Promise.reject(new Error("Please enter a valid Tax %"));
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <InputNumber
                style={{ width: "100%", marginTop: 5 }}
                min={0}
                max={100}
                step={1}
                placeholder="Tax (%)"
                disabled={!enableTax}
                onChange={() => {
                  updateBalance();
                  handleFormChange();
                }}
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


          <Form.Item>
            <Checkbox
              checked={enableRTO}
              onChange={(e) => {
                setEnableRTO(e.target.checked);
                if (!e.target.checked) form.setFieldValue("rto", 0);
                updateBalance();
                handleFormChange();
              }}
            >
              RTO
            </Checkbox>

            <Form.Item
              name="rto"
              noStyle
              rules={[
                ({ getFieldValue }) => ({
                  validator(_, value) {
                    if (!enableRTO) return Promise.resolve();
                    if (value === undefined || value <= 0)
                      return Promise.reject(new Error("Please enter valid RTO Amount"));
                    return Promise.resolve();
                  },
                }),
              ]}
            >
              <InputNumber
                style={{ width: "100%", marginTop: 5 }}
                min={0}
                step={0.01}
                precision={2}
                placeholder="Enter RTO Amount"
                disabled={!enableRTO}
                onChange={() => {
                  updateBalance();
                  handleFormChange();
                }}
              />
            </Form.Item>
          </Form.Item>


          <Form.Item label="Balance Amount">
            <InputNumber
              style={{ width: "100%" }}
              value={balanceAmount}
              precision={2}
              disabled
            />
          </Form.Item>

          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" disabled={!isSaveEnabled}>
                Save
              </Button>
              <Button onClick={() => setModalVisible(false)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default Calculator;
