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
    ADD_TRANSPORT_ERROR,
} from "../../constants/actionTypes";

export const getTrucks = (payload) => {
    return {
        type:GET_TRUCKS,
        payload:payload,
    };
};

export const getTrucksSuccess = (trucks)=>{
    return{
        type:GET_TRUCKS_SUCCESS,
        payload:trucks,
    };
};

export const getTrucksError = (error) => {
    return{
        type:GET_TRUCKS_ERROR,
        payload:error,
    };
};

export const getTransports = (payload) => {
    return {
        type:GET_TRANSPORTS,
        payload:payload,
    };
};

export const getTransportsSuccess = (transport)=>{
    return{
        type:GET_TRANSPORTS_SUCCESS,
        payload:transport,
    };
};

export const getTransportsError = (error) => {
    return{
        type:GET_TRANSPORTS_ERROR,
        payload:error,
    };
};

export const addTrucks = (payload) => {
    return {
        type:ADD_TRUCKS,
        payload:payload,
    };
};

export const addTrucksSuccess = (payload) => {
    return{
        type:ADD_TRUCKS_SUCCESS,
        payload: payload,
    };
};

export const addTrucksError = (payload) => {
    return {
        type:ADD_TRUCKS_ERROR,
        payload:payload,
    };
};

export const addTransports = (payload) => {
    return {
        type:ADD_TRANSPORT,
        payload:payload,
    };
};

export const addTransportsSuccess = (payload) => {
    return{
        type:ADD_TRANSPORT_SUCCESS,
        payload: payload,
    };
};

export const addTransportsError = (payload) => {
    return {
        type:ADD_TRANSPORT_ERROR,
        payload:payload,
    };
};