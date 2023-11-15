import apiService from '@merchant/core/services';

export const apiSecurity = {
  useGetLatestSessions: ({ params }: any) => apiService.get('sessions/?ordering=create_at', {params}),
};
