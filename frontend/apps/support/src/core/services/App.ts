import apiService from '@support/core/services/index';
export const getProfile = {
  useGetProfile: () => apiService.get('profile/'),
}
