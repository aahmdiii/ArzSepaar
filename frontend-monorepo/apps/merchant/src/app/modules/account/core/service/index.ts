import apiService from '@merchant/core/services';

export const accountService = {
  useGetProfile: () => apiService.get('profile/'),
};
