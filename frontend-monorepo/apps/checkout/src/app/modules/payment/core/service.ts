import apiService from '../../../../core/services';
import { PaymentParam } from '@checkout/app/modules/payment/core/model';

export const GET_PAYMENT_STATUS = (id: string) => `payments/${id}/`;

export const paymentApi = {
  getPaymentStatus: ({ id }: PaymentParam) =>
    apiService.get(GET_PAYMENT_STATUS(id)),
};
