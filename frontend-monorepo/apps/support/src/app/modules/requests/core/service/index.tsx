import apiService from '../../../../../core/services';
import {APIPayment, APIWithdrawal, IFilterSectionConversion} from '../model';

export const GET_CONVERSION = 'conversions/';
export const GET_WITHDRAWAL = 'withdrawals/';
export const GET_PAYMENT = 'payments/';

type Params = {
  id: string
}
export const requestApi = {
  useConversionApi: (params: IFilterSectionConversion) =>
    apiService.get(GET_CONVERSION, {params}),

  useConversionWithId: ({id}: Params) => {
    return apiService.get(`${GET_CONVERSION}${id}/`)
  },

  useWithdrawalApi: (params: APIWithdrawal) =>
    apiService.get(GET_WITHDRAWAL, {params}),

  useWithdrawalWithId: ({id}: Params) => {
    return apiService.get(`${GET_WITHDRAWAL}${id}/`)
  },

  usePayment: (params: APIPayment) => {
    return apiService.get(`${GET_PAYMENT}`, {params})
  },

  usePaymentWithId: ({id}: Params) => {
    return apiService.get(`${GET_PAYMENT}${id}/`)
  },
};
