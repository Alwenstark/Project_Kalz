import { call, put, takeEvery } from 'redux-saga/effects';
import { GET_BILLS, GET_BILLS_SUCCESS, GET_BILLS_ERROR } from '../../constants/actionTypes';
import { BILLS_SERVICE } from '../../services/Bills';

function* getBillsAsync() {
    try {
        const data = yield call(BILLS_SERVICE.GET_BILLS);
        yield put({ type: GET_BILLS_SUCCESS, payload: data });
    } catch (error) {
        yield put({ type: GET_BILLS_ERROR, payload: error.response ? error.response.data : "Something went wrong" });
    }
}

export function* getBills() {
    yield takeEvery(GET_BILLS, getBillsAsync);
}
