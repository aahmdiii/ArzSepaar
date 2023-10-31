import apiService from '@merchant/core/services';

export const generalSetting = {
  useGetProfile: () => apiService.get('/profile/'),
};
