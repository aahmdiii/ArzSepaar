import {useMutation} from '@tanstack/react-query';
import apiService from '@merchant/core/services';

export const apiSecurity = {
  useGetLatestSessions: () => useMutation(() => apiService.get('sessions/'))
}
