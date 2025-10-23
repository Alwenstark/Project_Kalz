import axios from 'axios';
import { APICONFIG } from '../config/ApiConfig';

const HOST = APICONFIG.HOST;
const BILLS_API = APICONFIG.BILLS;

const getBills = async () => {
    try {
        const response = await axios.get(HOST + BILLS_API.GET_BILLS, { withCredentials: true });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const BILLS_SERVICE = {
    GET_BILLS: getBills,
};
