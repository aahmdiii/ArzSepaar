import apiService from '../../../../../core/services';
import {
  APIPayment,
  APIWithdrawal,
  IApiConversion,
  Params,
  Payload,
} from '../model';

export const GET_CONVERSION = 'conversions/';
export const GET_WITHDRAWAL = 'withdrawals/';
export const GET_PAYMENT = 'payments/';

export const requestApi = {
  useConversionApi: (params: IApiConversion) =>
    apiService.get(GET_CONVERSION, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    }),

  useConversionWithId: ({ id }: Params) => {
    return apiService.get(`${GET_CONVERSION}${id}/`);
  },

  useWithdrawalApi: (params: APIWithdrawal) =>
    apiService.get(GET_WITHDRAWAL, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    }),

  useWithdrawalWithId: ({ id }: Params) => {
    return apiService.get(`${GET_WITHDRAWAL}${id}/`);
  },

  usePayment: (params: APIPayment) => {
    return apiService.get(`${GET_PAYMENT}`, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    });
  },

  useGetCurrenciesShop: () =>
    apiService.get(`currencies/?ordering=-created_at&limit=99`),

  usePaymentWithId: ({ id }: Params) => {
    return apiService.get(`${GET_PAYMENT}${id}/`);
  },

  useTroubleshoot: ({ id }: Params) => {
    return apiService.post(`${GET_PAYMENT}${id}/troubleshoot/`);
  },
  useTriggerHook: ({ id }: Params) => {
    return apiService.post(`${GET_PAYMENT}${id}/trigger-hook/`);
  },

  useChangeCurrency: ({ id, body }: Payload) => {
    return apiService.post(`${GET_PAYMENT}${id}/change-currency/`, body);
  },
  useGetCurrency: () => {
    return apiService.get(`currencies/?limit=99&offset=0`);
  },

  useAcceptConversion: (params: Payload) =>
    apiService.post(`${GET_CONVERSION}${params.id}/approve/`, params.body),
  useDisapproveConversion: ({ id }: Params) =>
    apiService.post(`${GET_CONVERSION}${id}/disapprove/`),
  useAcceptWithdrawal: (params: Payload) =>
    apiService.post(`${GET_WITHDRAWAL}${params.id}/approve/`, params.body),
  useDisapproveWithdrawal: ({ id }: Params) =>
    apiService.post(`${GET_WITHDRAWAL}${id}/disapprove/`),
  useGetHotWallet: ({ id }: Params) => {
    return apiService.get(`currencies/${id}/hotwallet-balance/`);
  },

  useManualCollect: ({ id, body }: Payload) => {
    return apiService.post(`${GET_PAYMENT}${id}/manual-collect/`, body);
  },
};
