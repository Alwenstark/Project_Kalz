import {
  FETCH_BILLS,
  FETCH_BILLS_SUCCESS,
  FETCH_BILLS_ERROR,
  GET_DRAFTBILLS,
  GET_DRAFTBILLS_SUCCESS,
  GET_DRAFTBILLS_ERROR,
  GET_BILLS,
  GET_BILLS_SUCCESS,
  GET_BILLS_ERROR,
  CALCULATE,
  CALCULATE_SUCCESS,
  CALCULATE_ERROR,
  UPDATE_PAYMENT,
  UPDATE_PAYMENT_SUCCESS,
  UPDATE_PAYMENT_ERROR,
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

export const getBills = () => ({
    type: GET_BILLS,
});

export const getBillsSuccess = (totalBills) => ({
    type: GET_BILLS_SUCCESS,
    payload: totalBills,
});

export const getBillsError = (error) => ({
    type: GET_BILLS_ERROR,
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