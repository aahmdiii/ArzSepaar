import axios from './http';
import {
  SHOPS,
  SHOP,
  TRANSACTIONS,
  NETWORK_PERCENTAGE,
  PROFILE,
  PUBLIC_SHOPS,
  ORDERS,
  ORDER,
  SESSIONS,
  SET_THRESHOLD,
  CREATE_WITH_PASSWORD,
  UPDATE_WITH_PASSWORD,
  UPDATE_WITH_PASSWORD_SHOP,
  WITHDRAWALS,
  ORDER_INSTANCE,
  GENERATE_PAYMENT,
  GENERATE_TOKEN,
  WITHDRAWALS_PER_PAGE,
  INVOICES_PER_PAGE,
  CURRENCIES,
  GENERATE_INVOICE,
  SHOP_DETAIL,
  TOTAL_INVOICES,
  GET_SUMMARY,
  NETWORK_PERCENTAGE_ANALYTICS,
  CREATE_INVOICE,
  BALANCE,
  TRANSACTION_LIST,
  REFERRALS,
  AFFILIATE_REFERRAL,
  GET_INVOICES,
  STATS,
  GET_REFERRALS,
  UPDATE_SHOP, AFFILIATE_INCOME,
} from '../configs/urls';

export const getShops = () => axios
  .get(SHOPS(), { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err.status === 401 || err.status === 403) {
      window.location.href = 'https://zion.ae/login/';
    }
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const updateShops = (shopId) => axios
  .get(UPDATE_SHOP(shopId), { withdrawals: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const getShop = (id) => axios
  .get(SHOP(id), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getTransactions = (address) => axios
  .get(TRANSACTIONS(address), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getInvoicesList = (
  limit,
  offset,
  reference,
  orderId,
) => axios
  .get(GET_INVOICES(
    limit || '',
    offset || '',
    reference || '',
    orderId || '',
  ), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getTransactionList = (
  limit,
  offset,
  invoiceReference,
  payinAddress,
  payinHash,
  invoiceStatus,
  currency,
  fixedRate,
  paidByUser,
) => axios
  .get(TRANSACTION_LIST(
    limit,
    offset,
    invoiceReference || '',
    payinAddress || '',
    payinHash || '',
    invoiceStatus || '',
    currency || '',
    fixedRate || '',
    paidByUser || '',
  ), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getNetworkPercentage = (gt, lt) => axios
  .get(NETWORK_PERCENTAGE(gt, lt), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getNetworkPercentageAnalytics = (since, until) => axios
  .get(NETWORK_PERCENTAGE_ANALYTICS(since || '', until || ''), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getProfile = () => axios
  .get(PROFILE(), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getPublicShops = () => axios
  .get(PUBLIC_SHOPS(), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return err.response.data;
    return { status: 0, error: err };
  });

export const getCurrencies = () => axios
  .get(CURRENCIES(), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return { msg: err?.response, error: true };
    // return { status: err?.response.status, error: err };
    return null;
  });

export const getOrder = (id) => axios
  .get(ORDER(id), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return { msg: err?.response, error: true };
    return { status: 0, error: err };
  });

export const getInvoices = (
  shop,
  perPage,
  page,
  status,
  currency,
  walletAddress,
  reference,
  hash,
  fixedRate,
  feePaidByUser,
  orderId,
) => axios
  .get(INVOICES_PER_PAGE(
    shop,
    perPage,
    page,
    status || '',
    currency || '',
    walletAddress || '',
    reference || '',
    hash || '',
    fixedRate || '',
    feePaidByUser || '',
    orderId || '',
  ), {
    withCredentials: true,
  })
  .then((res) => res.data)
  .catch((err) => {
    throw (err);
  });

export const totalInvoices = (
  since,
  until,
  typeUnit,
) => axios
  .get(TOTAL_INVOICES(since || '', until || '', typeUnit || 'day'), {
    withCredentials: true,
  })
  .then((res) => res.data);

export const getSummary = () => axios
  .get(GET_SUMMARY(), { withCredentials: true })
  .then((res) => res.data);

export const getWithdrawals = (
  shop,
  perPage,
  page,
  status,
  currency,
  reference,
) => axios
  .get(WITHDRAWALS_PER_PAGE(shop, perPage, page, status || '', currency || '', reference || ''), {
    withCredentials: true,
  })
  .then((res) => res.data)
  .catch((err) => {
    throw (err);
  });

export const getStatistics = (endpoint) => axios
  .get(ORDERS(endpoint), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    throw (err);
  });

export const getSessions = () => axios
  .get(SESSIONS(), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    throw (err);
  });

// posts

export const generatePayment = (id, data) => axios
  .post(GENERATE_PAYMENT(id), data, { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.status === 403) return { error: true, msg: 'Authorization failed' };
    if (err?.response?.data) return { error: true, msg: err?.response?.data };
    return err;
  });

export const generateInvoice = (id, data) => axios
  .post(GENERATE_INVOICE(id), data, { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.status === 403) return { error: true, msg: 'Authorization failed' };
    if (err?.response?.data) return { error: true, msg: err?.response?.data };
    return err;
  });

export const generateToken = () => axios
  .post(GENERATE_TOKEN(), {}, { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.status === 403) return { error: true, msg: 'Authorization failed' };
    if (err?.response?.data) return { error: true, msg: err?.response?.data };
    return err;
  });

export const getOrderInstance = (id) => axios
  .get(ORDER_INSTANCE(id), { withCredentials: true })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.data) return { msg: err?.response, error: true };
    return err;
  });

export const createWithPass = (data) => axios
  .post(CREATE_WITH_PASSWORD(), data, { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) return { error: true, msg: 'Authorization failed' };
    if (err?.response?.data?.name) return { error: true, msg: err?.response?.data?.name[0] };
    return err;
  });
export const updateWithPassShop = (data) => axios
  .post(UPDATE_WITH_PASSWORD_SHOP(data.id), data, { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) return { error: true, msg: 'Authorization failed' };
    if (err?.response?.data) return { error: true, msg: err?.response?.data };
    return err;
  });
export const updateWithPass = (data) => axios
  .post(UPDATE_WITH_PASSWORD(), data, { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) return { error: true, msg: 'Authorization failed' };
    if (err?.response?.data?.name) return { error: true, msg: err?.response?.data?.name[0] };
    return err;
  });

export const withdrawals = (data) => axios
  .post(WITHDRAWALS(data), data, { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) return { error: true, msg: 'Authorization failed' };
    if (err?.response?.data) return { error: true, msg: Object.entries(err.response?.data)[0] };
    return err;
  });

export const createInvoice = (items) => axios
  .post(CREATE_INVOICE(), items, { withCredentials: true })
  .then((res) => res)
  .catch((err) => (err));

export const getCommissions = (shopId) => axios
  .get(SHOP_DETAIL(shopId))
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const balance = () => axios
  .get(BALANCE(), { withCredentials: true })
  .then((res) => res.data)
  .catch((e) => {
    throw e;
  });

export const setCommission = (shopId, data) => axios
  .patch(SHOP_DETAIL(shopId), data, { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const setThreshold = (shopId, data) => axios
  .patch(SET_THRESHOLD(shopId), data, { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const getREFERRALS = (id, limit, offset) => axios
  .get(
    GET_REFERRALS(id, limit, offset),
    { withCredentials: true },
  )
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const setREFERRALS = (data) => axios
  .post(REFERRALS(), data, { withCredentials: true })
  .then((res) => res)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const getAffiliateIncomes = (
  reference,
  email,
  limit,
  offset,
) => axios
  .get(AFFILIATE_INCOME(reference || '', email || '', limit || '', offset || ''), {
    withCredentials: true,
  })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const getAffiliateReferrals = (level, email) => axios
  .get(AFFILIATE_REFERRAL(level || '', email || ''), {
    withCredentials: true,
  })
  .then((res) => res.data)
  .catch((err) => {
    if (err?.response?.status === 403) {
      return {
        error: true,
        msg: 'Authorization failed',
      };
    }
    if (err?.response?.data) {
      return {
        error: true,
        msg: Object.entries(err.response?.data)[0],
      };
    }
    return err;
  });

export const stats = () => axios
  .get(STATS(), {
    withCredentials: true,
  })
  .then((res) => res.data)
  .catch((err) => {
    throw (err);
  });
