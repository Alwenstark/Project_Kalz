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
    GET_MANUAL_BILL_ERROR
} from '../../constants/actionTypes';

const INIT_STATE = {
    bills: [],
    draftbills: [],
    donebills: [],
    undonebills: [],
    manualbills:[],
    unpaidCount: 0,
    loading: false,
    fetchSuccess: false,
    error: null,
};

const Bills = (state = INIT_STATE, action) => {
    switch (action.type) {
        case FETCH_BILLS:
            return { ...state, loading: true, error: null };
        case FETCH_BILLS_SUCCESS:
            return { ...state, loading: false, fetchSuccess: true, bills: action.payload, error: null };
        case FETCH_BILLS_ERROR:
            return { ...state, loading: false, error: action.payload };

        case GET_DRAFTBILLS:
            return { ...state, loading: true, error: null };
        case GET_DRAFTBILLS_SUCCESS:
            return { ...state, loading: false, draftbills: action.payload, error: null };
        case GET_DRAFTBILLS_ERROR:
            return { ...state, loading: false, error: action.payload };

        case GET_DONE_BILLS:
            return { ...state, loading: true, error: null };
        case GET_DONE_BILLS_SUCCESS:
            return { ...state, loading: false, donebills: action.payload, error: null };
        case GET_DONE_BILLS_ERROR:
            return { ...state, loading: false, error: action.payload };

        case GET_UNDONE_BILLS:
            return { ...state, loading: true, error: null };
        case GET_UNDONE_BILLS_SUCCESS:
            return { ...state, loading: false, undonebills: action.payload, error: null };
        case GET_UNDONE_BILLS_ERROR:
            return { ...state, loading: false, error: action.payload };

        case CALCULATE:
            return { ...state, loading: true, error: null };
        case CALCULATE_SUCCESS:
            return {
                ...state, loading: false, undonebills: state.undonebills.map(bill =>
                    bill.vehicleNo === action.payload.vehicleNo && bill.billDate === action.payload.billDate
                        ? action.payload
                        : bill
                ), error: null
            };
        case CALCULATE_ERROR:
            return { ...state, loading: false, error: action.payload };

        case UPDATE_PAYMENT:
            return { ...state, loading: true, error: null };
        case UPDATE_PAYMENT_SUCCESS:
            return {
                ...state,
                loading: false,
                donebills: state.donebills.map(bill =>
                    bill.vehicleNo === action.payload.vehicleNo && bill.billDate === action.payload.billDate
                        ? { ...bill, ...action.payload }
                        : bill
                ),
                error: null,
            };
        case UPDATE_PAYMENT_ERROR:
            return { ...state, loading: false, error: action.payload };

        case GET_UNPAIDBILLS_COUNT:
            return { ...state, loading: true, error: null };
        case GET_UNPAIDBILLS_COUNT_SUCCESS:
            return { ...state, loading: false, unpaidCount: action.payload, error: null };
        case GET_UNPAIDBILLS_COUNT_ERROR:
            return { ...state, loading: false, error: action.payload };

        case POST_MANUAL_BILL:
            return { ...state, loading: true, error: null };
        case POST_MANUAL_BILL_SUCCESS:
            return { ...state, loading: false, rates: [...state.rates, action.payload], error: null };
        case POST_MANUAL_BILL_ERROR:
                    return { ...state, loading: false, error: action.payload };

        case GET_MANUAL_BILL:
            return { ...state, loading: true, error: null };
        case GET_MANUAL_BILL_SUCCESS:
            return { ...state, loading: false, manualbills: action.payload, error: null };
        case GET_MANUAL_BILL_ERROR:
            return { ...state, loading: false, error: action.payload };

        default:
            return state;
    }
};

export default Bills;
