import apiService from '../../../../core/services';
import {
  GeneratePaymentParam,
  InvoiceParam,
} from '@checkout/app/modules/invoice/core/model';

export const GET_INVOICE = (id: string) => `invoices/${id}/`;
export const GENERATE_PAYMENT = (id: string) =>
  `invoices/${id}/generate-payment/`;

export const invoiceApi = {
  getInvoicesById: ({ id }: InvoiceParam) => apiService.get(GET_INVOICE(id)),

  generatePayment: ({ id, data }: GeneratePaymentParam) =>
    apiService.post(GENERATE_PAYMENT(id), data),
  
};
