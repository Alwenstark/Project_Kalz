import { all, fork } from 'redux-saga/effects';
import { getTrucks, addTrucks, getTransports, addTransport } from './AddTruck';
import { addRates, getRates } from './Rates';
import { fetchBills , getBills, getDraftBills,calculateBill, updatePayment} from './Bills'

export default function* rootSaga() {
    yield all([
        fork(getTrucks),
        fork(addTrucks),
        fork(getTransports),
        fork(addTransport),
        fork(getRates),
        fork(addRates),
        fork(fetchBills),
        fork(getDraftBills),
        fork(getBills),
        fork(calculateBill),
        fork(updatePayment),
    ]);
}