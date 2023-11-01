import apiService from '../../../../../core/services';

export const GET_CONVERSION = 'conversions/';
export const GET_WITHDRAWAL = 'withdrawals/';
export const GET_PAYMENT = 'payments/';


type ApiRequestOptions = {
  limit?: number;
  offset?: number;
};

export const requestApi = {
  useConversionApi: (params: ApiRequestOptions) =>
    apiService.get(GET_CONVERSION, { params }),

  useWithdrawalApi: (params: ApiRequestOptions) =>
    apiService.get(GET_WITHDRAWAL, { params }),

  usePayment: (params: ApiRequestOptions) => {
    return apiService.get(`${GET_PAYMENT}`, {params})
  },
};
