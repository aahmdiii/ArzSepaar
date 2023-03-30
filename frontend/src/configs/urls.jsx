import store from "../redux/store";

const BASE_URL = () => getRestBase();
const BASE_PUBLIC_URL = () => getPublicBase();
const BASE_PRIVATE_URL = () => getPrivateBase();
// export const SERVER_LOGIN = `${BASE_URL()}/users/login/`;
// export const LOGOUT = () => `${BASE_URL()}/users/logout/`;
// export const USER = () => `${BASE_URL()}/users/user/`;
// export const CURRENCIES = () => `${BASE_URL()}/_currencies/`;

export const SHOPS = () => `${BASE_URL()}/shops/`;
export const TRANSACTIONS = (address) => `${BASE_URL()}/deposits/?payment=${address}`;
export const PROFILE = () => `${BASE_URL()}/profile/`;
export const NETWORK_PERCENTAGE = (gt, lt) => `${BASE_URL()}/shops/${getShopId()}/network-percentage/?ordering=-created_at__gt=${gt}`;
// `${BASE_URL()}/orders/network-percentage/?shop=${getShopId()}&created_at__gt=${gt}&created_at__lt=${lt}`;
export const ORDERS = (endpoint) => `${BASE_URL()}/shops/${getShopId()}/${endpoint}/`;
export const INVOICES_PER_PAGE = (shop, perPage, page, status, currency, reference, startDateString, endDateString) =>
  `${BASE_URL()}/invoices/?shop=${shop}&ordering=-created_at&limit=${perPage}&offset=${
    (page - 1) * perPage
  }&payment__currency=${currency}&reference=${reference}&status=${status}&created_at__gt=${startDateString}&created_at__lt=${endDateString}`;
export const WITHDRAWALS_PER_PAGE = (shop, perPage, page, status, currency, reference, startDateString, endDateString) =>
  `${BASE_URL()}/withdrawals/?order__shop=${shop}&ordering=-created_at&limit=${perPage}&offset=${
    (page - 1) * perPage
  }&currency__code=${currency}&order__reference=${reference}&order__status=${status}&created_at__gt=${startDateString}&created_at__lt=${endDateString}`;

export const SESSIONS = () => `${BASE_URL()}/sessions/?shop=${getShopId()}`;
export const CREATE_WITH_PASSWORD = () => `${BASE_URL()}/shops/create-with-password/?shop=${getShopId()}`;
export const UPDATE_WITH_PASSWORD_SHOP = (id) => `${BASE_URL()}/shops/${id}/update-with-password/`;
export const UPDATE_WITH_PASSWORD = () => `${BASE_URL()}/profile/update-with-password/`;
export const WITHDRAWALS = (data) => `${BASE_URL()}/withdrawals/`;
//publics
export const GENERATE_PAYMENT = (id) => `${BASE_PUBLIC_URL()}/invoices/${id}/generate-payment/`;
export const GENERATE_TOKEN = () => `${BASE_URL()}/profile/generate-token/`;
export const GENERATE_INVOICE = (id) => `${BASE_URL()}/shops/${id}/generate-invoice/`;
export const ORDER_INSTANCE = (id) => `${BASE_PUBLIC_URL()}/invoices/${id}/`;
export const ORDER = (id) => `${BASE_PUBLIC_URL()}/payments/${id}/`;
export const CURRENCIES = () => `${BASE_PUBLIC_URL()}/currencies/?limit=100&coin__disable=false`;
export const PUBLIC_SHOPS = () => `${BASE_PRIVATE_URL()}/shops/`;
export const SHOP = (id) => `${BASE_PUBLIC_URL()}/shops/${id}/`;

function getRestBase() {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === "development") {
    return "https://dev-zion.devastation.ru/self";
  } else {
    return document.location.origin + "/self";
  }
}

function getPublicBase() {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === "development") {
    return "https://dev-zion.devastation.ru/api";
  } else {
    return document.location.origin + "/api";
  }
}

function getPrivateBase() {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === "development") {
    return "https://dev-zion.devastation.ru/_api";
  } else {
    return document.location.origin + "/_api";
  }
}

function getSocketBase() {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === "development") {
    return `wss://${document.location.hostname + (["", "80", "443"].indexOf(document.location.port) < 0 ? ":" + document.location.port : "")}/ws/v1`;
  } else {
    return `wss://${document.location.hostname + (["", "80", "443"].indexOf(document.location.port) < 0 ? ":" + document.location.port : "")}/ws/v1`;
  }
}

function getShopId() {
  const state = store.getState();
  return state.app.defaultShop.id;
}
