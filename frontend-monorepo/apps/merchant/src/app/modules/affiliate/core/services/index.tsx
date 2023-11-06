import apiService from '@merchant/core/services';
import {DeleteReferral, Params, PayloadReferral} from '@merchant/core/models';

export const SHOP_URL = 'shops/';

export const affiliateService = {
  useCreateReferral: (payload: PayloadReferral) =>
    apiService.post(SHOP_URL + payload.id + '/referral-links/', payload.body),
  useGetReferral: ({ id, params }: Params) =>
    apiService.get(SHOP_URL + id + '/referral-links/?ordering=-created_at', { params }),
  useDeleteReferral: ({ id, referralId }: DeleteReferral) =>
    apiService.delete(SHOP_URL + id + `/referral-links/${referralId}/`),
};
