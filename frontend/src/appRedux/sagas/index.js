import { all, fork } from 'redux-saga/effects';
import { getTrucks, addTrucks, getTransports, addTransport } from './AddTruck';
import { addRates, getRates } from './Rates';
import { fetchBills , getDoneBills, getDraftBills,calculateBill, updatePayment, getUndoneBills, getUnpaidBillsCount, PostManualBill, getManualBill} from './Bills'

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
        fork(getDoneBills),
        fork(getUndoneBills),
        fork(calculateBill),
        fork(updatePayment),
        fork(getUnpaidBillsCount),
        fork(PostManualBill),
        fork(getManualBill),
    ]);
}