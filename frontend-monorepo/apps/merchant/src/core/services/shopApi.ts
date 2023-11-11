import apiService from '@merchant/core/services/index';

export const getShops = {
  useGetShops: () => apiService.get('shops/'),
  useGetProfile: () => apiService.get('profile/'),
};
