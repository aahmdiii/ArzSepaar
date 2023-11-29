import apiService from '@merchant/core/services';
import {
  CreateWithPassword,
  ICreateMember,
  IGetMembers,
  IUpdateShop,
  ParamsId,
  IDeleteMember,
} from '@merchant/core/models';

export const accountService = {
  useGetProfile: () => apiService.get('profile/'),
  useGetShops: () => apiService.get('shops/'),
  useUpdateDefaultShop: ({ id }: ParamsId) =>
    apiService.post(`/shops/${id}/default/`),
  useCreateShop: ({ payload }: CreateWithPassword) =>
    apiService.post('/shops/create-with-password/', payload),
  useUpdateShop: ({ id, payload }: IUpdateShop) =>
    apiService.post(`shops/${id}/update-with-password/`, payload),
  useGetMembers: ({ shopId }: IGetMembers) =>
    apiService.get(`/shops/${shopId}/members/?ordering=-created_at`),
  useCreateMember: ({ shopId, payload }: ICreateMember) =>
    apiService.post(`/shops/${shopId}/members/`, payload),
  useDeleteMember: ({ params }: IDeleteMember) =>
    apiService.delete(`/shops/${params.shopId}/members/${params.id}/`),
};
