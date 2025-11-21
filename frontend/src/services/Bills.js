import axios from 'axios';
import { APICONFIG } from '../config/ApiConfig';

const HOST = APICONFIG.HOST;
const BILLS_API = APICONFIG.BILLS;

const fetchBills = async () => {
    try {
        const response = await axios.get(HOST + BILLS_API.FETCH_BILLS, { withCredentials: true });
        return response.data;
    } catch (error) {
        throw error;
    }
};

const getDraftBills = async () => {
    try {
        const response = await axios.get(HOST + BILLS_API.GET_DRAFTBILLS, { withCredentials: true });
        return response.data;
    } catch (error) {
        throw error;
    }
}

const getDoneBills = async () => {
    try {
        const response = await axios.get(HOST + BILLS_API.GET_DONE_BILLS, { withCredentials: true });
        return response.data;
    } catch (error) {
        throw error;
    }
}

const getUndoneBills = async () => {
    try {
        const response = await axios.get(HOST + BILLS_API.GET_UNDONE_BILLS, { withCredentials: true });
        return response.data;
    } catch (error) {
        throw error;
    }
}

const calculateBill = async (payload) => {
    try {
        const response = await axios.put(
            HOST + BILLS_API.CALCULATE,
            null,
            {
                params: payload,
                withCredentials: true,
            }
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};

const updatePayment = async (payload) => {
    try {
        const response = await axios.put(
            HOST + BILLS_API.UPDATE_PAYMENT,
            null,
            {
                params: payload,
                withCredentials: true,
            }
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};

const getUnpaidBillsCount = async () => {
    try {
        const response = await axios.get(HOST + BILLS_API.GET_UNPAIDBILLS_COUNT, { withCredentials: true });
        return response.data;
    } catch (error) {
        throw error;
    }
}

const PostBill = async (payload) => {
    try {
        const response = await axios.post(HOST + BILLS_API.POST_MANUAL_BILL, payload, {
            withCredentials: true,
        });
        return response;
    } catch (error) {
        throw error;
    }
};

const getManualBill = async (payload) => {
    try {
        const response = await axios.post(
            HOST + BILLS_API.GET_MANUAL_BILL,
            {
                vehicleNo: payload.vehicleNo,
                billDate: payload.billDate,
                week: payload.week
            },
            {
                withCredentials: true
            }
        );
        return response.data;
    } catch (error) {
        throw error;
    }
};



export const BILLS_SERVICE = {
    FETCH_BILLS: fetchBills,
    GET_DRAFTBILLS: getDraftBills,
    GET_DONE_BILLS: getDoneBills,
    GET_UNDONE_BILLS: getUndoneBills,
    CALCULATE: calculateBill,
    UPDATE_PAYMENT: updatePayment,
    GET_UNPAIDBILLS_COUNT: getUnpaidBillsCount,
    POST_MANUAL_BILL: PostBill,
    GET_MANUAL_BILL: getManualBill,
};
