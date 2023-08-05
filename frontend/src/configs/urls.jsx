import store from '../redux/store';

function getRestBase() {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
    return 'https://dev-zion-api.devastation.ru/';
  }
  return `${document.location.origin}/`;
}

function getPublicBase() {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
    return 'https://dev-zion-api.devastation.ru/';
  }
  return `${document.location.origin}/api`;
}

function getPrivateBase() {
  if (!process.env.NODE_ENV || process.env.NODE_ENV === 'development') {
    return 'https://dev-zion-api.devastation.ru/';
  }
  return `${document.location.origin}/_api`;
}

function getShopId() {
  const state = store.getState();
  return state.app.defaultShop.id;
}

const BASE_URL = () => getRestBase();
const BASE_PUBLIC_URL = () => getPublicBase();
const BASE_PRIVATE_URL = () => getPrivateBase();
export const SHOPS = () => `${BASE_URL()}/shops/`;
export const UPDATE_SHOP = (shopId) => `${BASE_URL()}/shops/${shopId}/default/`;
export const TRANSACTIONS = (address) => `${BASE_URL()}/deposits/?payment=${address}`;
export const TRANSACTION_LIST = (limit, offset, invoiceReference, payinAddress, payinHash, invoiceStatus, fixedRate, currency, paidByUser, greaterThan, lessThan) => `${BASE_URL()}/payments/?limit=${limit}&offset=${offset}
&invoice__reference__icontains=${invoiceReference}&address__icontains=${payinAddress}&transactions__transaction_hash__icontains=${payinHash}&status=${invoiceStatus}&currency__coin__code=${currency}
&fixed_rate=${fixedRate}&fee_paid_by_user=${paidByUser}&ordering=-&created_at__gt=${greaterThan}&created_at__lt=${lessThan}`;
export const GET_INVOICES = (limit, offset, reference, orderId, greaterThan, lessThan) => `${BASE_URL()}/shops/${getShopId()}/invoices/?limit=${limit}&offset=${offset}
&reference__icontains=${reference}&order_id__icontains=${orderId}&ordering=-&created_at__gt=${greaterThan}&created_at__lt=${lessThan}`;
export const NETWORK_PERCENTAGE = (gt) => `${BASE_URL()}/shops/${getShopId()}/network-percentage/?ordering=-created_at__gt=${gt}`;
export const NETWORK_PERCENTAGE_ANALYTICS = (since, until) => `${BASE_URL()}/shops/${getShopId()}/total-invoices-currency/?since=${since}&until=${until}`;
// `${BASE_URL()}/orders/network-percentage/?shop=${getShopId()}
// &created_at__gt=${gt}&created_at__lt=${lt}`;
export const ORDERS = (endpoint) => `${BASE_URL}/shops/${getShopId()}/${endpoint}/`;
export const INVOICES_PER_PAGE = (shop, perPage, page, status, currency, walletAddress, reference, hash, fixedRate, feePaidByUser, orderId) => `${BASE_URL()}/invoices/?shop=${shop}&ordering=-created_at&limit=${perPage}&offset=${
  (page - 1) * perPage
}&payment__currency=${currency}&reference=${reference}&payment__address=${walletAddress}
&status=${status}&payment__transactions__transaction_hash=${hash}
&payment__fixed_rate=${fixedRate}&payment__fee_paid_by_user=${feePaidByUser}&order_id=${orderId}`;

export const WITHDRAWALS_PER_PAGE = (shop, perPage, page, status, currency, reference, startDateString, endDateString) => `${BASE_URL()}/withdrawals/?order__shop=${shop}&ordering=-created_at&limit=${perPage}&offset=${
  (page - 1) * perPage
}&currency__code=${currency}&payment__address=${reference}&order__status=${status}&created_at__gt=${startDateString}&created_at__lt=${endDateString}`;

export const SET_THRESHOLD = (shopId) => `${BASE_URL()}/shops/${shopId}/`;
export const TOTAL_INVOICES = (since, until, typeUnit) => `${BASE_URL()}/shops/${getShopId()}/total-invoices-per-${typeUnit}/?since=${since}&until=${until}`;
export const GET_SUMMARY = () => `${BASE_URL()}/shops/${getShopId()}/total-invoices-summary/`;
export const SESSIONS = () => `${BASE_URL()}/sessions/?shop=${getShopId()}/`;
export const CREATE_WITH_PASSWORD = () => `${BASE_URL()}/shops/create-with-password/?shop=${getShopId()}`;
export const UPDATE_WITH_PASSWORD_SHOP = (id) => `${BASE_URL()}/shops/${id}/update-with-password/`;
export const UPDATE_WITH_PASSWORD = () => `${BASE_URL()}/profile/update-with-password/`;
export const WITHDRAWALS = () => `${BASE_URL()}/withdrawals/`;
// publics
export const GENERATE_PAYMENT = (id) => `${BASE_PUBLIC_URL()}/invoices/${id}/generate-invoice-payment/`;
export const GENERATE_TOKEN = () => `${BASE_URL()}/profile/generate-token/`;
export const GENERATE_INVOICE = (id) => `${BASE_URL()}/shops/${id}/generate-invoice/`;
export const ORDER_INSTANCE = (id) => `${BASE_PUBLIC_URL()}/invoices/${id}/`;
export const ORDER = (id) => `${BASE_PUBLIC_URL()}/payments/${id}/`;
export const CURRENCIES = () => `${BASE_PUBLIC_URL()}/shops/${getShopId()}/currencies/?limit=100&disable=false`;
export const PUBLIC_SHOPS = () => `${BASE_PRIVATE_URL()}/shops/`;
export const SHOP = (id) => `${BASE_PUBLIC_URL()}/shops/${id}/`;
export const CREATE_INVOICE = () => `${BASE_URL()}/shops/${getShopId()}/generate-invoice/`;
export const SHOP_DETAIL = (shopId) => `${BASE_URL()}/shops/${shopId}/currencies/?ordering=-created_at`;
export const BALANCE = () => `${BASE_URL()}/shops/${getShopId()}/balance/`;
export const REFERRALS = () => `${BASE_URL()}/shops/${getShopId()}/generate-referral-link/`;
export const GET_REFERRALS = (ShopId) => `${BASE_URL()}/shops/${ShopId}/referral-links/`;

export const AFFILIATE_INCOME = (reference, email, limit, offset) => `${BASE_URL()}/shops/${getShopId()}/affiliate-incomes/?reference__icontains=${reference}&email__icontains=${email}&limit=${limit}&offset=${offset}`;
export const AFFILIATE_REFERRAL = (level, email) => `${BASE_URL()}/shops/${getShopId()}/affiliate-referrals/?level=${level}&email__icontains=${email}`;
export const STATS = () => `${BASE_URL()}/shops/${getShopId()}/affiliate-stats/`;
