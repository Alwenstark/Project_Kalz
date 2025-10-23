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
  ADD_TRANSPORT_ERROR
} from '../../constants/actionTypes';

const INIT_STATE = {
  trucks: [],
  transports: [],
  loading: false,
  error: null,
};

const AddTruck = (state = INIT_STATE, action) => {
  switch (action.type) {
    case GET_TRUCKS:
    case GET_TRANSPORTS:
    case ADD_TRUCKS:
    case ADD_TRANSPORT:
      return { ...state, loading: true, error: null };

    case GET_TRUCKS_SUCCESS:
      return { ...state, loading: false, trucks: action.payload, error: null };

    case GET_TRANSPORTS_SUCCESS:
      return { ...state, loading: false, transports: action.payload, error: null };

    case ADD_TRUCKS_SUCCESS:
      return { ...state, loading: false, trucks: [...state.trucks, action.payload], error: null };

    case ADD_TRANSPORT_SUCCESS:
      return { ...state, loading: false, transports: [...state.transports, action.payload], error: null };

    case GET_TRUCKS_ERROR:
    case GET_TRANSPORTS_ERROR:
    case ADD_TRUCKS_ERROR:
    case ADD_TRANSPORT_ERROR:
      return { ...state, loading: false, error: action.payload };

    default:
      return state;
  }
};

export default AddTruck;
