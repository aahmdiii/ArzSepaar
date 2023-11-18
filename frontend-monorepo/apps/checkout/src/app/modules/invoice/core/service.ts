import apiService from '../../../../core/services';
import {GeneratePaymentParam, ApiParam} from '@checkout/core/models';

export const GET_INVOICE = (id: string) => `invoices/${id}/`;
export const GENERATE_PAYMENT = (id: string) =>
  `invoices/${id}/generate-payment/`;

export const invoiceApi = {
  getInvoicesById: ({ id }: ApiParam) => apiService.get(GET_INVOICE(id)),

  generatePayment: ({ id, data }: GeneratePaymentParam) =>
    apiService.post(GENERATE_PAYMENT(id), data),

};
