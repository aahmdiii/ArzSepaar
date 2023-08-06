import { useMutation } from 'react-query';
import API_SERVICE from '../service';
// import store from '../../redux/store';

// function getShopId() {
//   const state = store.getState();
//   return state.app.defaultShop.id;
// }

const baseUrl = process.env.REACT_APP_API_PUBLIC_URL;
export const GET_PUBLIC = `${baseUrl}`;

export const publicApi = {
  useGetShops: () => useMutation('getShops', () => API_SERVICE.get(GET_PUBLIC)),
  useGetCoins: () => useMutation('getCoins', ({ params } = {}) => API_SERVICE(`${GET_PUBLIC}coins/`, { params })),
  useGetCoinId: (id) => useMutation('getCoinWithId', () => API_SERVICE(`${GET_PUBLIC}coins/${id}`)),
  useGetCurrencies: () => useMutation('getCurrencies', () => API_SERVICE(`${GET_PUBLIC}currencies/`)),
  useGetCurrenciesWithID: (id) => useMutation('getCurrencies', () => API_SERVICE(`${GET_PUBLIC}currencies/${id}/`)),
  useGetInvoice: (id) => useMutation('getInvoices', () => API_SERVICE(`${GET_PUBLIC}invoices/${id}`)),
  useGetPayments: () => useMutation('getPayments', ({ params } = {}) => API_SERVICE(`${GET_PUBLIC}payments/`, { params })),
  useGetPaymentsWidthId: (id) => useMutation('getPayments', () => API_SERVICE(`${GET_PUBLIC}payments/${id}`)),
  useGetCurrencyShops: (id) => useMutation('getCurrencyShops', () => API_SERVICE(`${GET_PUBLIC}shops/${id}/currencies`)),
};
