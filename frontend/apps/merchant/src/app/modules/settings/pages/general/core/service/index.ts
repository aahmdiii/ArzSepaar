import apiService from '@merchant/core/services';
import {IUpdateShop, ParamsId} from '@merchant/core/models';

export const generalSetting = {
  useGetProfile: () => apiService.get('/profile/'),
  useGenerateNewToken: ({ id }: ParamsId) => apiService.post(`/shops/${id}/tokens/`),
  useUpdateWithPassword: ({ id, payload }: IUpdateShop) => apiService.post(`/shops/${id}/update-with-password/`, payload)
};
