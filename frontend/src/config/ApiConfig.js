export const APICONFIG = Object.freeze({
  HOST: "http://localhost:8080",

  TRUCKS:{
    GET_TRUCKS:"/get/trucks",
    ADD_TRUCKS:"/add/trucks",
    GET_TRANSPORTS:"/get/transport",
    ADD_TRANSPORT:"/add/transport"
  },
  RATES:{
    GET_RATES:"/getRates",
    ADD_RATES:"/setRates"
  },
  BILLS:{
    FETCH_BILLS:"/fetch",
    GET_DRAFTBILLS:"/get/draft-bills",
    GET_BILLS:"/get/bills",
    CALCULATE:"/calculate",
    UPDATE_PAYMENT:"/updatePayment"
  }


});