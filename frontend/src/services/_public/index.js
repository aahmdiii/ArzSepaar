import { useMutation } from 'react-query';
import API_SERVICE from '../service';
import store from '../../redux/store';

function getShopId() {
  const state = store.getState();
  return state.app.defaultShop.id;
}

const baseUrl = process.env.REACT_APP_API_PUBLIC_URL;
export const BASE_URL_PUBLIC = `${baseUrl}`;

export const publicApi = {
  useGetShops: () => useMutation('getShops', () => API_SERVICE.get(BASE_URL_PUBLIC)),
  useGetCoins: () => useMutation('getCoins', ({ params } = {}) => API_SERVICE.get(`${BASE_URL_PUBLIC}coins/`, { params })),
  useGetCoinId: (id) => useMutation('getCoinWithId', () => API_SERVICE.get(`${BASE_URL_PUBLIC}coins/${id}`)),
  useGetCurrencies: () => useMutation('getCurrencies', () => API_SERVICE.get(`${BASE_URL_PUBLIC}currencies/`)),
  useGetCurrenciesWithID: (id) => useMutation('getCurrencies', () => API_SERVICE.get(`${BASE_URL_PUBLIC}currencies/${id}/`)),
  useGetInvoice: (id) => useMutation('getInvoicesOrder', () => API_SERVICE.get(`${BASE_URL_PUBLIC}invoices/${id}/`)),
  useGetPayments: () => useMutation('getPayments', ({ params } = {}) => API_SERVICE.get(`${BASE_URL_PUBLIC}payments/`, { params })),
  useGetPaymentsWidthId: (id) => useMutation('getPaymentsId', () => API_SERVICE.get(`${BASE_URL_PUBLIC}payments/${id}/`), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGetCurrencyShops: () => useMutation('getCurrencyShops', () => API_SERVICE.get(`${BASE_URL_PUBLIC}shops/${getShopId()}/currencies/`)),
  useGenerateInvoicePayment: (id) => useMutation('generateInvoicePayment', (payload) => API_SERVICE.post(`${BASE_URL_PUBLIC}invoices/${id}/generate-invoice-payment/`, payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
};
