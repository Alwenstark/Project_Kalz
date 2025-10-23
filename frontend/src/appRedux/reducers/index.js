import { combineReducers } from "redux";
import AddTruckReducer from "./AddTruck";
import Rates from "./Rates";


const createRootReducer = () =>
  combineReducers({
    addtruck: AddTruckReducer,
    rates:Rates,
  });

export default createRootReducer;
