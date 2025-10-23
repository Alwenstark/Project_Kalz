import { call, put, takeEvery } from "redux-saga/effects";
import {
  GET_TRUCKS,
  GET_TRUCKS_SUCCESS,
  GET_TRUCKS_ERROR,
  ADD_TRUCKS,
  ADD_TRUCKS_SUCCESS,
  ADD_TRUCKS_ERROR,
  GET_TRANSPORTS,
  GET_TRANSPORTS_SUCCESS,
  GET_TRANSPORTS_ERROR,
  ADD_TRANSPORT,
  ADD_TRANSPORT_SUCCESS,
  ADD_TRANSPORT_ERROR
} from '../../constants/actionTypes';

import { ADDTRUCKS_SERVICE } from "../../services/AddTruck";

// ---------------- GET TRUCKS ----------------
function* getTrucksAsync() {
  try {
    const data = yield call(ADDTRUCKS_SERVICE.GET_TRUCKS); // service returns response.data
    yield put({ type: GET_TRUCKS_SUCCESS, payload: { data } });
  } catch (error) {
    yield put({
      type: GET_TRUCKS_ERROR,
      payload: error.response ? error.response.data : { error: "Something went wrong" },
    });
  }
}

export function* getTrucks() {
  yield takeEvery(GET_TRUCKS, getTrucksAsync);
}

// ---------------- GET TRANSPORTS ----------------
function* getTransportsAsync() {
  try {
    const data = yield call(ADDTRUCKS_SERVICE.GET_TRANSPORTS);
    yield put({ type: GET_TRANSPORTS_SUCCESS, payload: { data } });
  } catch (error) {
    yield put({
      type: GET_TRANSPORTS_ERROR,
      payload: error.response ? error.response.data : { error: "Something went wrong" },
    });
  }
}

export function* getTransports() {
  yield takeEvery(GET_TRANSPORTS, getTransportsAsync);
}

// ---------------- ADD TRUCK ----------------
function* addTrucksAsync(action) {
  try {
    const data = yield call(ADDTRUCKS_SERVICE.ADD_TRUCKS, action.payload);
    yield put({ type: ADD_TRUCKS_SUCCESS, payload: { data } });
  } catch (error) {
    yield put({
      type: ADD_TRUCKS_ERROR,
      payload: error.response ? error.response.data : { error: "Something went wrong" },
    });
  }
}

export function* addTrucks() {
  yield takeEvery(ADD_TRUCKS, addTrucksAsync);
}

// ---------------- ADD TRANSPORT ----------------
function* addTransportAsync(action) {
  try {
    const data = yield call(ADDTRUCKS_SERVICE.ADD_TRANSPORT, action.payload);
    yield put({ type: ADD_TRANSPORT_SUCCESS, payload: { data } });
  } catch (error) {
    yield put({
      type: ADD_TRANSPORT_ERROR,
      payload: error.response ? error.response.data : { error: "Something went wrong" },
    });
  }
}

export function* addTransport() {
  yield takeEvery(ADD_TRANSPORT, addTransportAsync);
}
