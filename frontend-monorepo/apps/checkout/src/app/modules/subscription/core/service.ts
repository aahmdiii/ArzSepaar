import apiService from '../../../../core/services';
import {GeneratePaymentParam, ApiParam} from '@checkout/core/models';

export const GET_SUBSCRIPTION = (id: string) => `subscription-customers/${id}/`;
export const GENERATE_PAYMENT = (id: string) =>
  `subscription-customers/${id}/generate-payment/`;

export const subscriptionApi = {
  getSubscriptionById: ({ id }: ApiParam) => apiService.get(GET_SUBSCRIPTION(id)),

  generatePayment: ({ id, data }: GeneratePaymentParam) =>
    apiService.post(GENERATE_PAYMENT(id), data),

};
