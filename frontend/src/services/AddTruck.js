import axios from "axios";
import { APICONFIG } from "../config/ApiConfig";

const HOST = APICONFIG.HOST;
const TRUCKS_API = APICONFIG.TRUCKS;

const getTrucks = async () => {
    try {
        const response = await axios.get(HOST + TRUCKS_API.GET_TRUCKS, {
            withCredentials: true,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

const getTransports = async () => {
    try {
        const response = await axios.get(HOST + TRUCKS_API.GET_TRANSPORTS, {
            withCredentials: true,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

const addTrucks = async (payload) => {
    try {
        const response = await axios.post(HOST + TRUCKS_API.ADD_TRUCKS, payload, {
            withCredentials: true,
        });
        return response;
    } catch (error) {
        throw error;
    }
};

const addTransport = async (payload) => {
    try {
        const response = await axios.post(HOST + TRUCKS_API.ADD_TRANSPORT, payload, {
            withCredentials: true,
        });
        return response;
    } catch (error) {
        throw error;
    }
};

export const ADDTRUCKS_SERVICE = {
    GET_TRUCKS: getTrucks,
    ADD_TRUCKS: addTrucks,
    GET_TRANSPORTS: getTransports,
    ADD_TRANSPORT: addTransport,
}