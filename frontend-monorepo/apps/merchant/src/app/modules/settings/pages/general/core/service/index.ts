import {useMutation} from '@tanstack/react-query';
import apiService from '@merchant/core/services';

export const generalSetting = {
  useGetProfile: () => useMutation(() => apiService.get('/profile/')),
}
