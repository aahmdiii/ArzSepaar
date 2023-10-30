import {useMutation} from '@tanstack/react-query';
import apiService from '@merchant/core/services/index';

export const getShops = {
  useGetShops: () => useMutation(() => apiService.get('shops/'), {
    onSuccess: (data) => data
  }),
}
