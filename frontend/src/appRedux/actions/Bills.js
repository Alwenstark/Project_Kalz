import { GET_BILLS, GET_BILLS_SUCCESS, GET_BILLS_ERROR } from '../../constants/actionTypes';

export const getBills = () => ({
    type: GET_BILLS,
});

export const getBillsSuccess = (bills) => ({
    type: GET_BILLS_SUCCESS,
    payload: bills,
});

export const getBillsError = (error) => ({
    type: GET_BILLS_ERROR,
    payload: error,
});
