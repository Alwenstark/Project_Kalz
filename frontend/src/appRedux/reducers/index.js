import { combineReducers } from "redux";
import AddTruckReducer from "./AddTruck";
import Rates from "./Rates";
import Bills from "./Bills";


const createRootReducer = () =>
  combineReducers({
    addtruck: AddTruckReducer,
    rates:Rates,
    bills:Bills,
  });

export default createRootReducer;
