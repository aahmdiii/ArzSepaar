import apiService from '@merchant/core/services';
import {CreateWithPassword, IUpdateShop, ParamsId} from '@merchant/core/models';

export const accountService = {
  useGetProfile: () => apiService.get('profile/'),
  useGetShops: () => apiService.get('shops/'),
  useUpdateDefaultShop: ({ id }: ParamsId) => apiService.post(`/shops/${id}/default/`),
  useCreateShop: ({ payload }: CreateWithPassword) => apiService.post('/shops/create-with-password/', payload),
  useUpdateShop: ({ id, payload }: IUpdateShop) => apiService.post(`shops/${id}/update-with-password/`, payload)
};
