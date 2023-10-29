import {useMutation} from '@tanstack/react-query';
import apiService from '@merchant/core/services';

export const accountService = {
  useGetProfile: () => useMutation(() => apiService.get('profile/'))
}
