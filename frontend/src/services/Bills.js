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

const getBills = async () => {
    try {
        const response = await axios.get(HOST + BILLS_API.GET_BILLS, { withCredentials: true });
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

export const BILLS_SERVICE = {
    FETCH_BILLS: fetchBills,
    GET_DRAFTBILLS: getDraftBills,
    GET_BILLS: getBills,
    CALCULATE:calculateBill,
    UPDATE_PAYMENT:updatePayment,
};
