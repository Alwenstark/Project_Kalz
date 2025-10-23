import { call, put, takeEvery } from "redux-saga/effects";
import {
    GET_RATES,
    GET_RATES_SUCCESS,
    GET_RATES_ERROR,
    ADD_RATES,
    ADD_RATES_SUCCESS,
    ADD_RATES_ERROR,
} from '../../constants/actionTypes';

import { RATES_SERVICE } from "../../services/Rates";

function* getRatesAsync() {
  try {
    const data = yield call(RATES_SERVICE.GET_RATES);
    yield put({ type: GET_RATES_SUCCESS, payload: { data } });
  } catch (error) {
    yield put({
      type: GET_RATES_ERROR,
      payload: error.response ? error.response.data : { error: "Something went wrong" },
    });
  }
}

export function* getRates() {
  yield takeEvery(GET_RATES, getRatesAsync);
}

function* addRatesAsync(action) {
  try {
    const data = yield call(RATES_SERVICE.ADD_RATES, action.payload);
    yield put({ type: ADD_RATES_SUCCESS, payload: { data } });
  } catch (error) {
    yield put({
      type: ADD_RATES_ERROR,
      payload: error.response ? error.response.data : { error: "Something went wrong" },
    });
  }
}

export function* addRates() {
  yield takeEvery(ADD_RATES, addRatesAsync);
}