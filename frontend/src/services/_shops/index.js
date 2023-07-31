import { useMutation } from 'react-query';
import API_SERVICE from '../service';
import store from '../../redux/store';

function getShopId() {
  const state = store.getState();
  return state.app.defaultShop.id;
}

export const GET_SHOPS = 'self/shops/';
export const GET_INVOICES = 'self/invoices/';
export const GET_PROFILE = 'self/profile/';

export const shopsApi = {
  useGetShops: () => useMutation('getShops', () => API_SERVICE.get(GET_SHOPS)),
  useGetBalance: () => useMutation('getBalance', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/balance/`)),
  useGetTotalInvoiceSummary: () => useMutation('getTotalInvoiceSummary', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/total-invoices-summary/`)),
  useGetProfile: () => useMutation('getProfile', () => API_SERVICE.get(GET_PROFILE)),
  useGetAffiliateIncomes: () => useMutation('getAffiliateStats', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/affiliate-incomes/`)),
  useGetCurrencies: () => useMutation('getCurrencies', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/currencies/?ordering=-created_at`)),
  useGetAffiliateStats: () => useMutation('getAffiliateStats', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/affiliate-stats/`)),
  useGetInvoices: () => useMutation('getInvoices', ({ params } = {}) => API_SERVICE.get(GET_INVOICES, { params })),
};
