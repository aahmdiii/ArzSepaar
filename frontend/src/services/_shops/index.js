import { useMutation } from 'react-query';
import API_SERVICE from '../service';
import store from '../../redux/store';

function getShopId() {
  const state = store.getState();
  return state.app.defaultShop.id;
}

const baseUrl = process.env.REACT_APP_API_URL;

export const GET_SHOPS = `${baseUrl}shops/`;

function urlServiceShops(endpoint) {
  return `${GET_SHOPS}${getShopId()}/${endpoint}/`;
}

export const shopsApi = {
  useGetShops: () => useMutation('getShops', ({ params } = {}) => API_SERVICE.get(GET_SHOPS, { params }), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGetShopsDefault: () => useMutation('getShopDefault', () => API_SERVICE.get(`${GET_SHOPS}${getShopId()}/`), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGetBalance: () => useMutation('getBalance', () => API_SERVICE.get(urlServiceShops('balance'))),
  useGetAffiliateBalance: () => useMutation('getAffiliateBalance', () => API_SERVICE.get(urlServiceShops('affiliate-balance'))),
  useGetEstimatedBalance: () => useMutation('getEstimatedBalance', () => API_SERVICE.get(urlServiceShops('estimated-balance'))),
  useGetTotalInvoiceSummary: () => useMutation('getTotalInvoiceSummary', () => API_SERVICE.get(urlServiceShops('total-invoices-summary'))),
  useGetProfile: () => useMutation('getProfile', () => API_SERVICE.get(`${baseUrl}profile/`)),
  useGetAffiliateIncomes: () => useMutation('getAffiliateStats', ({ params } = {}) => API_SERVICE.get(urlServiceShops('affiliate-incomes'), { params })),
  useGetAffiliateReferrals: () => useMutation('getAffiliateStats', ({ params } = {}) => API_SERVICE.get(urlServiceShops('affiliate-referrals'), { params })),
  useGetAffiliateWithdrawal: () => useMutation('getAffiliateWithdrawal', ({ params } = {}) => API_SERVICE.get(urlServiceShops('affiliate-withdrawals'), {
    params: {
      ...params,
      ordering: '-created_at',
    },
  })),
  useGetCurrencies: () => useMutation('getCurrencies', () => API_SERVICE.get(urlServiceShops('currencies/?ordering=-created_at'))),
  useGetAffiliateStats: () => useMutation('getAffiliateStats', () => API_SERVICE.get(urlServiceShops('affiliate-stats'))),
  useGetInvoices: () => useMutation('getInvoices', ({ params } = {}) => API_SERVICE.get(urlServiceShops('invoices'), {
    params: {
      ...params,
      ordering: '-created_at',
    },
  }), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGetTransactions: () => useMutation('getTransaction', ({ params } = {}) => API_SERVICE.get(urlServiceShops('payments'), {
    params: {
      ...params,
      ordering: '-created_at',
    },
  }), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGetReferralLinks: () => useMutation('getReferralsLink', ({ params } = {}) => API_SERVICE.get(urlServiceShops('referral-links'), { params })),
  useDeleteReferralLinks: () => useMutation('getDeleteReferralsLink', (linkId) => API_SERVICE.delete(urlServiceShops(`referral-links/${linkId}`), {}), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useDefaultShop: () => useMutation(
    'defaultShopUpdate',
    () => API_SERVICE.post(urlServiceShops('default')),
    {
      onSuccess: (data) => data,
      onError: (error) => error,
    },
  ),
  useGetSessions: () => useMutation('getSessions', ({ params } = {}) => API_SERVICE.get((`${baseUrl}sessions/?shop=${getShopId()}`), { params }), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGenerateWithdraw: () => useMutation(
    'postGenerateWithdraw',
    (payload) => API_SERVICE.post(urlServiceShops('generate-withdraw'), payload),
    {
      onSuccess: (data) => data,
      onError: (error) => error,
    },
  ),
  useGenerateWithdrawAffiliate: () => useMutation(
    'postGenerateWithdrawAffiliate',
    (payload) => API_SERVICE.post(urlServiceShops('generate-affiliate-withdraw'), payload),
    {
      onSuccess: (data) => data,
      onError: (error) => error,
    },
  ),
  useGenerateConversion: () => useMutation(
    'postGenerateConversion',
    (payload) => API_SERVICE.post(urlServiceShops('generate-conversion'), payload),
    {
      onSuccess: (data) => data,
      onError: (error) => error,
    },
  ),
  useGetNetworkPercentageAnalytics: () => useMutation(
    'GetNetworkPercentageAnalytics',
    ({ params } = {}) => API_SERVICE.get(urlServiceShops('total-invoices-currency'), { params }),
  ),
  useGetTotalInvoicesPerDay: () => useMutation(
    'GetTotalInvoicesPerDay',
    ({ params } = {}) => API_SERVICE.get(urlServiceShops('total-invoices-per-day'), { params }, {
      onSuccess: (data) => data,
    }),
  ),
  useGetTotalInvoicesPerMonth: () => useMutation(
    'GetTotalInvoicesPerMonth',
    ({ params } = {}) => API_SERVICE.get(urlServiceShops('total-invoices-per-month'), { params }, {
      onSuccess: (data) => data,
    }),
  ),
  useGetWithdraw: () => useMutation(
    'getWithdraw',
    ({ params } = {}) => API_SERVICE.get(urlServiceShops('withdrawals'), {
      params: {
        ...params,
        ordering: '-created_at',
      },
    }, {
      onSuccess: (data) => data,
    }),
  ),
  useGetConversions: () => useMutation(
    'getConversions',
    ({ params } = {}) => API_SERVICE.get(urlServiceShops('conversions'), {
      params: {
        ...params,
        ordering: '-created_at',
      },
    }, {
      onSuccess: (data) => data,
    }),
  ),
  usePostGenerateInvoice: () => useMutation(
    'generateCreatInvoice',
    (payload) => API_SERVICE.post(urlServiceShops('generate-invoice'), payload),
    {
      onSuccess: (data) => data,
      onError: (error) => error,
    },
  ),
  usePostGenerateReferrals: () => useMutation('generateReferrals', (payload) => API_SERVICE.post(urlServiceShops('generate-referral-link'), payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useGenerateToken: () => useMutation('generateReferrals', (payload) => API_SERVICE.post(`${baseUrl}profile/generate-token/`, payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useUpdateCurrencies: () => useMutation('updateCurrencies', (payload) => API_SERVICE.patch(urlServiceShops('currencies'), payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useUpdatePassword: () => useMutation('updateWithPassword', (payload) => API_SERVICE.post(`${baseUrl}profile/update-with-password/`, payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useUpdatePasswordShop: () => useMutation('updateWithPasswordShop', (payload) => API_SERVICE.post(urlServiceShops('update-with-password'), payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useUpdatePasswordShopWithId: (shopId) => useMutation('useUpdatePasswordShopWithId', (payload) => API_SERVICE.post(`${GET_SHOPS}${shopId}/update-with-password/`, payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useUpdateThreshold: () => useMutation('updateThreshold', (payload) => API_SERVICE.post(urlServiceShops('update-threshold'), payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useUpdateAutoConvertCurrency: () => useMutation('updateAutoConvertCurrency', (payload) => API_SERVICE.post(`${urlServiceShops('update-auto-convert-currency')}`, payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useUpdateAutoConvert: () => useMutation('updateAutoConvert', (payload) => API_SERVICE.post(urlServiceShops('update-auto-convert'), payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
  useCreateWithPassword: () => useMutation('createWithPassword', (payload) => API_SERVICE.post(`${baseUrl}shops/create-with-password/?shop=${getShopId()}/`, payload), {
    onSuccess: (data) => data,
    onError: (error) => error,
  }),
};
