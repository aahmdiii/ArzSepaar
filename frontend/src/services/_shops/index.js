import { useMutation } from 'react-query';
import API_SERVICE from '../service';
import store from '../../redux/store';

function getShopId() {
  const state = store.getState();
  return state.app.defaultShop.id;
}

const baseUrl = process.env.REACT_APP_API_URL;

export const GET_SHOPS = `${baseUrl}shops/`;

function urlService(endpoint) {
  return `${GET_SHOPS}${getShopId()}/${endpoint}/`;
}

export const shopsApi = {
  useGetShops: () => useMutation('getShops', () => API_SERVICE.get(GET_SHOPS)),
  useGetShopsWithId: () => useMutation('getShops', () => API_SERVICE.get(urlService())),
  useGetBalance: () => useMutation('getBalance', () => API_SERVICE.get(urlService('balance'))),
  useGetTotalInvoiceSummary: () => useMutation('getTotalInvoiceSummary', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-summary/`)),
  useGetProfile: () => useMutation('getProfile', () => API_SERVICE.get(`${baseUrl}profile/`)),
  useGetAffiliateIncomes: () => useMutation('getAffiliateStats', ({ params } = {}) => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/affiliate-incomes/`, { params })),
  useGetAffiliateReferrals: () => useMutation('getAffiliateStats', ({ params } = {}) => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/affiliate-referrals/`, { params })),
  useGetCurrencies: () => useMutation('getCurrencies', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/currencies/?ordering=-created_at`)),
  useGetAffiliateStats: () => useMutation('getAffiliateStats', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/affiliate-stats/`)),
  useGetInvoices: () => useMutation('getInvoices', ({ params } = {}) => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/invoices/`, {
    params: {
      ...params,
      ordering: '-created_at',
    },
  }), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGetTransactions: () => useMutation('getTransaction', ({ params } = {}) => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/payments/`, {
    params: {
      ...params,
      ordering: '-created_at',
    },
  }), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGetReferralLinks: () => useMutation('getReferralsLink', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/referral-links/`)),
  useGetTotalInvoiceMonth: () => useMutation('getTotalInvoiceMonth', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-per-month/`)),
  useGetTotalInvoiceDay: () => useMutation('getTotalInvoiceDay', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-per-month/`)),
  useGetTotalInvoiceCurrency: () => useMutation('getTotalInvoiceCurrency', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-currency/`)),
  useGetDefault: () => useMutation('getDefault', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/default/`)),
  useGenerateWithdraw: () => useMutation(
    'postGenerateWithdraw',
    (payload) => API_SERVICE.post(`${GET_SHOPS}${getShopId()}/generate-withdraw/`, payload),
    {
      onSuccess: (data) => data,
      onError: (error) => error,
    },
  ),
  useGetNetworkPercentageAnalytics: () => useMutation(
    'GetNetworkPercentageAnalytics',
    ({ params } = {}) => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-currency/`, { params }),
  ),
  useGetTotalInvoicesPerDay: () => useMutation(
    'GetTotalInvoicesPerDay',
    ({ params } = {}) => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-per-day/`, { params }, {
      onSuccess: (data) => data,
    }),
  ),
  useGetTotalInvoicesPerMonth: () => useMutation(
    'GetTotalInvoicesPerMonth',
    ({ params } = {}) => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-per-month/`, { params }, {
      onSuccess: (data) => data,
    }),
  ),
  usePostGenerateInvoice: () => useMutation(
    'generateCreatInvoice',
    (payload) => API_SERVICE.post(`${GET_SHOPS}${getShopId()}/generate-invoice/`, payload),
    {
      onSuccess: (data) => data,
      onError: (error) => error,
    },
  ),
  usePostGenerateReferrals: () => useMutation('generateReferrals', (payload) => API_SERVICE.post(`${GET_SHOPS}${getShopId()}/generate-referral-link/`, payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
};
