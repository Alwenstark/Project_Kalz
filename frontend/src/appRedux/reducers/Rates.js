import {
    GET_RATES,
    GET_RATES_SUCCESS,
    GET_RATES_ERROR,
    ADD_RATES,
    ADD_RATES_SUCCESS,
    ADD_RATES_ERROR,
} from '../../constants/actionTypes';

const INIT_STATE = {
    rates: [],
    loading: false,
    error: null,
};

const Rates = (state = INIT_STATE, action) => {
    switch (action.type) {
        case GET_RATES:
        case ADD_RATES:
            return { ...state, loading: true, error: null };

        case GET_RATES_SUCCESS:
            return { ...state, loading: false, rates: action.payload, error: null };
        case ADD_RATES_SUCCESS:
            return { ...state, loading: false, rates: [...state.rates, action.payload], error: null };

        case GET_RATES_ERROR:
        case ADD_RATES_ERROR:
            return { ...state, loading: false, error: action.payload };

        default:
            return state;
    }
};

export default Rates;
