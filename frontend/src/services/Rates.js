import axios from "axios";
import { APICONFIG } from "../config/ApiConfig";

const HOST = APICONFIG.HOST;
const RATES_API = APICONFIG.RATES;

const getRates = async () => {
    try {
        const response = await axios.get(HOST + RATES_API.GET_RATES, {
            withCredentials: true,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

const addRates = async (payload) => {
    try {
        const response = await axios.post(HOST + RATES_API.ADD_RATES, payload, {
            withCredentials: true,
        });
        return response;
    } catch (error) {
        throw error;
    }
};

export const RATES_SERVICE = {
    GET_RATES: getRates,
    ADD_RATES: addRates,
}