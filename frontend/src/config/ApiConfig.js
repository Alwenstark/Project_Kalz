export const APICONFIG = Object.freeze({
  HOST: "http://localhost:8080",

  TRUCKS: {
    GET_TRUCKS: "/get/trucks",
    ADD_TRUCKS: "/add/trucks",
    GET_TRANSPORTS: "/get/transport",
    ADD_TRANSPORT: "/add/transport"
  },
  RATES: {
    GET_RATES: "/getRates",
    ADD_RATES: "/setRates"
  },
  BILLS: {
    FETCH_BILLS: "/fetch",
    GET_DRAFTBILLS: "/get/draft_bills",
    GET_DONE_BILLS: "/get/done_bills",
    GET_UNDONE_BILLS: "/get/undone_bills",
    CALCULATE: "/calculate",
    UPDATE_PAYMENT: "/updatePayment",
    GET_UNPAIDBILLS_COUNT:"/get/unpaid_bills_count",
    POST_MANUAL_BILL:"/manual/calculate",
    GET_MANUAL_BILL:"/get/manual-bills",
  }


});