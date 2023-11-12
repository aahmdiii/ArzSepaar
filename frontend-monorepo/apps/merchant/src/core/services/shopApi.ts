import apiService from '@merchant/core/services/index';

export const getShops = {
  useGetProfile: () => apiService.get('profile/'),
};
