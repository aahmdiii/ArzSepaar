import apiService from '@merchant/core/services';
import {useMutation} from '@tanstack/react-query';
import {Params} from '@merchant/core/models';

export const SHOP_URL = 'shops/';

export const invoiceLink = {
  useGetInvoiceLinkList: () => useMutation(({ id, params }: Params) => apiService.get(SHOP_URL + id + '/invoices/', {params}), {
    onSuccess: (data) => data
  })
}
