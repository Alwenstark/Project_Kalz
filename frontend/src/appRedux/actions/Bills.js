import {
    FETCH_BILLS,
    FETCH_BILLS_SUCCESS,
    FETCH_BILLS_ERROR,
    GET_DRAFTBILLS,
    GET_DRAFTBILLS_SUCCESS,
    GET_DRAFTBILLS_ERROR,
    GET_DONE_BILLS,
    GET_DONE_BILLS_SUCCESS,
    GET_DONE_BILLS_ERROR,
    GET_UNDONE_BILLS,
    GET_UNDONE_BILLS_SUCCESS,
    GET_UNDONE_BILLS_ERROR,
    CALCULATE,
    CALCULATE_SUCCESS,
    CALCULATE_ERROR,
    UPDATE_PAYMENT,
    UPDATE_PAYMENT_SUCCESS,
    UPDATE_PAYMENT_ERROR,
    GET_UNPAIDBILLS_COUNT,
    GET_UNPAIDBILLS_COUNT_SUCCESS,
    GET_UNPAIDBILLS_COUNT_ERROR,
    POST_MANUAL_BILL,
    POST_MANUAL_BILL_SUCCESS,
    POST_MANUAL_BILL_ERROR,
    GET_MANUAL_BILL,
    GET_MANUAL_BILL_SUCCESS,
    GET_MANUAL_BILL_ERROR,
} from '../../constants/actionTypes';

export const fetchBills = () => ({
    type: FETCH_BILLS,
});

export const fetchBillsSuccess = (bills) => ({
    type: FETCH_BILLS_SUCCESS,
    payload: bills,
});

export const fetchBillsError = (error) => ({
    type: FETCH_BILLS_ERROR,
    payload: error,
});

export const getDraftBills = () => ({
    type: GET_DRAFTBILLS,
});

export const getDraftBillsSuccess = (draftbills) => ({
    type: GET_DRAFTBILLS_SUCCESS,
    payload: draftbills,
});

export const getDraftBillsError = (error) => ({
    type: GET_DRAFTBILLS_ERROR,
    payload: error,
});

export const getDoneBills = () => ({
    type: GET_DONE_BILLS,
});

export const getDoneBillsSuccess = (donebills) => ({
    type: GET_DONE_BILLS_SUCCESS,
    payload: donebills,
});

export const getDoneBillsError = (error) => ({
    type: GET_DONE_BILLS_ERROR,
    payload: error,
});

export const getUndoneBills = () => ({
    type: GET_UNDONE_BILLS,
});

export const getUndoneBillsSuccess = (undonebills) => ({
    type: GET_UNDONE_BILLS_SUCCESS,
    payload: undonebills,
});

export const getUndoneBillsError = (error) => ({
    type: GET_UNDONE_BILLS_ERROR,
    payload: error,
});

export const calculateBill = (payload) => ({
    type: CALCULATE,
    payload,
});

export const calculateBillSuccess = (bill) => ({
    type: CALCULATE_SUCCESS,
    payload: bill,
});

export const calculateBillError = (error) => ({
    type: CALCULATE_ERROR,
    payload: error,
});

export const updatePayment = (payload) => ({
    type: UPDATE_PAYMENT,
    payload,
});

export const updatePaymentSuccess = (bill) => ({
    type: UPDATE_PAYMENT_SUCCESS,
    payload: bill,
});

export const updatePaymentError = (error) => ({
    type: UPDATE_PAYMENT_ERROR,
    payload: error,
});

export const getUnpaidBillsCount = () => ({
    type: GET_UNPAIDBILLS_COUNT,
});

export const getUnpaidBillsCountSuccess = (unpaidCount) => ({
    type: GET_UNPAIDBILLS_COUNT_SUCCESS,
    payload: unpaidCount,
});

export const getUnpaidBillsCountError = (error) => ({
    type: GET_UNPAIDBILLS_COUNT_ERROR,
    payload: error,
});

export const PostManualBill = (payload) => {
    return {
        type: POST_MANUAL_BILL,
        payload: payload,
    };
};

export const PostManualBillSuccess = (payload) => {
    return {
        type: POST_MANUAL_BILL_SUCCESS,
        payload: payload,
    };
};

export const PostManualBillError = (payload) => {
    return {
        type: POST_MANUAL_BILL_ERROR,
        payload: payload,
    };
};

export const getManualBill = (payload) => ({
    type: GET_MANUAL_BILL,
    payload,
});

export const getManualBillSuccess = (manualbills) => ({
  type: GET_MANUAL_BILL_SUCCESS,
  payload: manualbills,
});

export const getManualBillError = (error) => ({
  type: GET_MANUAL_BILL_ERROR,
  payload: error,
});