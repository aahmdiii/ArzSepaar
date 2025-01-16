import { CreateFiatPayment, FiatPaymentParam } from '@checkout/app/modules/fiat/core/model';
import apiService from '@checkout/core/services';
import { CreateWithPassword } from '@merchant/core/models';

export const FIAT_PAYMENT_URL = (id: string) => `fiat-payments/${id}/`;
const CREATE_FIAT_PAYMENT_URL = (id: string) => `fiat-payments/${id}/pay/`;

export const fiatPaymentApi = {
  getFiatPaymentStatus: ({ id }: FiatPaymentParam) =>
    apiService.get(FIAT_PAYMENT_URL(id)),
  createFiatPayment: ({ id ,payload }:CreateFiatPayment) =>
    apiService.post(CREATE_FIAT_PAYMENT_URL(id), payload),
};
