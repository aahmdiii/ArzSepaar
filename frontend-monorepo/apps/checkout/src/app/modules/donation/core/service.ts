import apiService from '../../../../core/services';
import {GeneratePaymentParam, ApiParam} from '@checkout/core/models';

export const GET_DONATION = (id: string) => `donation-links/${id}/`;
export const GENERATE_PAYMENT = (id: string) =>
  `donation-links/${id}/generate-payment/`;

export const donationApi = {
  getDonationById: ({ id }: ApiParam) => apiService.get(GET_DONATION(id)),

  generatePayment: ({ id, data }: GeneratePaymentParam) =>
    apiService.post(GENERATE_PAYMENT(id), data),

};
