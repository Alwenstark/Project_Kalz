import { call, put, takeEvery } from 'redux-saga/effects';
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
    POST_MANUAL_BILL_SUCCESS,
    POST_MANUAL_BILL_ERROR,
    POST_MANUAL_BILL,
    GET_MANUAL_BILL, GET_MANUAL_BILL_SUCCESS, GET_MANUAL_BILL_ERROR
} from '../../constants/actionTypes';
import { BILLS_SERVICE } from '../../services/Bills';

function* fetchBillsAsync() {
    try {
        const data = yield call(BILLS_SERVICE.FETCH_BILLS);
        yield put({ type: FETCH_BILLS_SUCCESS, payload: data });
        yield put({ type: GET_DRAFTBILLS });
    } catch (error) {
        yield put({ type: FETCH_BILLS_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* fetchBills() {
    yield takeEvery(FETCH_BILLS, fetchBillsAsync);
}

function* getDraftBillsAsync() {
    try {
        const data = yield call(BILLS_SERVICE.GET_DRAFTBILLS);
        yield put({ type: GET_DRAFTBILLS_SUCCESS, payload: data });
    } catch (error) {
        yield put({ type: GET_DRAFTBILLS_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* getDraftBills() {
    yield takeEvery(GET_DRAFTBILLS, getDraftBillsAsync);
}

function* getDoneBillsAsync() {
    try {
        const data = yield call(BILLS_SERVICE.GET_DONE_BILLS);
        yield put({ type: GET_DONE_BILLS_SUCCESS, payload: data });
    } catch (error) {
        yield put({ type: GET_DONE_BILLS_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* getDoneBills() {
    yield takeEvery(GET_DONE_BILLS, getDoneBillsAsync);
}

function* getUndoneBillsAsync() {
    try {
        const data = yield call(BILLS_SERVICE.GET_UNDONE_BILLS);
        yield put({ type: GET_UNDONE_BILLS_SUCCESS, payload: data });
    } catch (error) {
        yield put({ type: GET_UNDONE_BILLS_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* getUndoneBills() {
    yield takeEvery(GET_UNDONE_BILLS, getUndoneBillsAsync);
}

function* calculateBillAsync(action) {
    try {
        const data = yield call(BILLS_SERVICE.CALCULATE, action.payload);
        yield put({ type: CALCULATE_SUCCESS, payload: data });
    } catch (error) {
        yield put({ type: CALCULATE_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* calculateBill() {
    yield takeEvery(CALCULATE, calculateBillAsync);
}

function* updatePaymentAsync(action) {
    try {
        const data = yield call(BILLS_SERVICE.UPDATE_PAYMENT, action.payload);
        yield put({ type: UPDATE_PAYMENT_SUCCESS, payload: data });
    } catch (error) {
        yield put({ type: UPDATE_PAYMENT_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* updatePayment() {
    yield takeEvery(UPDATE_PAYMENT, updatePaymentAsync);
}

function* getUnpaidBillsCountAsync() {
    try {
        const data = yield call(BILLS_SERVICE.GET_UNPAIDBILLS_COUNT);
        yield put({ type: GET_UNPAIDBILLS_COUNT_SUCCESS, payload: data });
    } catch (error) {
        yield put({ type: GET_UNPAIDBILLS_COUNT_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* getUnpaidBillsCount() {
    yield takeEvery(GET_UNPAIDBILLS_COUNT, getUnpaidBillsCountAsync);
}

function* PostManualBillAsync(action) {
    try {
        const data = yield call(BILLS_SERVICE.POST_MANUAL_BILL, action.payload);
        yield put({ type: POST_MANUAL_BILL_SUCCESS, payload: { data } });
    } catch (error) {
        yield put({
            type: POST_MANUAL_BILL_ERROR,
            payload: error.response ? error.response.data : { error: "Something went wrong" },
        });
    }
}

export function* PostManualBill() {
    yield takeEvery(POST_MANUAL_BILL, PostManualBillAsync);
}

function* getManualBillAsync(action) {
    try {
        const data = yield call(BILLS_SERVICE.GET_MANUAL_BILL, action.payload);
        yield put({ type: GET_MANUAL_BILL_SUCCESS, payload: data });
    } catch (error) {
        yield put({
            type: GET_MANUAL_BILL_ERROR,
            payload: error.response ? error.response.data : "Something went wrong"
        });
    }
}

export function* getManualBill() {
    yield takeEvery(GET_MANUAL_BILL, getManualBillAsync);
}


