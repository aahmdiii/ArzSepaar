import apiService from '../../../../core/services';
import {GeneratePaymentParam, ApiParam} from '@checkout/core/models';

export const GET_POS = (id: string) => `pos-links/${id}/`;
export const GENERATE_PAYMENT = (id: string) =>
  `pos-links/${id}/generate-payment/`;

export const posApi = {
  getPosById: ({ id }: ApiParam) => apiService.get(GET_POS(id)),

  generatePayment: ({ id, data }: GeneratePaymentParam) =>
    apiService.post(GENERATE_PAYMENT(id), data),
};
