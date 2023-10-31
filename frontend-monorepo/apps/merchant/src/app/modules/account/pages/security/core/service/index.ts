import apiService from '@merchant/core/services';

export const apiSecurity = {
  useGetLatestSessions: () => apiService.get('sessions/'),
};
