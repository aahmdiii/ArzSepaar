import apiService from '@merchant/core/services';
import { IUpdateProfile, IUpdateShop, ParamsId } from '@merchant/core/models';

export const generalSetting = {
  useGetProfile: () => apiService.get('/profile/'),
  useUpdateProfile: ({ payload }: IUpdateProfile) => apiService.patch('profile/update/', payload),
  useGenerateNewToken: ({ id }: ParamsId) => apiService.post(`/shops/${id}/tokens/`),
  useUpdateWithPassword: ({ id, payload }: IUpdateShop) => apiService.patch(`/shops/${id}/`, payload)
};
