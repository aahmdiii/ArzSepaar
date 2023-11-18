import apiService from '@merchant/core/services';
import {CreateWithPassword, ICreateMember, IGetMembers, IUpdateShop, ParamsId} from '@merchant/core/models';

export const accountService = {
  useGetProfile: () => apiService.get('profile/'),
  useGetShops: () => apiService.get('shops/'),
  useUpdateDefaultShop: ({ id }: ParamsId) => apiService.post(`/shops/${id}/default/`),
  useCreateShop: ({ payload }: CreateWithPassword) => apiService.post('/shops/create-with-password/', payload),
  useUpdateShop: ({ id, payload }: IUpdateShop) => apiService.post(`shops/${id}/update-with-password/`, payload),
  useGetMembers: ({ shopId, payload }:IGetMembers) => apiService.get(`/shops/${shopId}/members/`),
  useCreateMember: ({ shopId, payload }:ICreateMember) => apiService.post(`/shops/${shopId}/members/`, payload)
};
