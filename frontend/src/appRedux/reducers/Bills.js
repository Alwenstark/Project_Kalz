import { GET_BILLS, GET_BILLS_SUCCESS, GET_BILLS_ERROR } from '../../constants/actionTypes';

const INIT_STATE = {
    bills: [],
    loading: false,
    error: null,
};

const Bills = (state = INIT_STATE, action) => {
    switch(action.type) {
        case GET_BILLS:
            return { ...state, loading: true, error: null };
        case GET_BILLS_SUCCESS:
            return { ...state, loading: false, bills: action.payload, error: null };
        case GET_BILLS_ERROR:
            return { ...state, loading: false, error: action.payload };
        default:
            return state;
    }
};

export default Bills;
