import {
    GET_RATES,
    GET_RATES_SUCCESS,
    GET_RATES_ERROR,
    ADD_RATES,
    ADD_RATES_SUCCESS,
    ADD_RATES_ERROR,
} from '../../constants/actionTypes';

export const getRates = (payload) => {
    return {
        type:GET_RATES,
        payload:payload,
    };
};

export const getRatesSuccess = (rates)=>{
    return{
        type:GET_RATES_SUCCESS,
        payload:rates,
    };
};

export const getRatesError = (error) => {
    return{
        type:GET_RATES_ERROR,
        payload:error,
    };
};

export const addRates = (payload) => {
    return {
        type:ADD_RATES,
        payload:payload,
    };
};

export const addRatesSuccess = (payload) => {
    return{
        type:ADD_RATES_SUCCESS,
        payload: payload,
    };
};

export const addRatesError = (payload) => {
    return {
        type:ADD_RATES_ERROR,
        payload:payload,
    };
};