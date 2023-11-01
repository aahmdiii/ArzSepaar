import apiService from '@merchant/core/services';
import { Params } from '@merchant/core/models';

export const SHOP_URL = 'shops/';

export const invoiceLink = {
  useGetInvoiceLinkList: ({ id, params }: Params) =>
    apiService.get(SHOP_URL + id + '/invoices/?ordering=-created_at', { params }),
};
