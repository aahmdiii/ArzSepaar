import {useMutation} from '@tanstack/react-query';
import apiService from '@support/core/services';

export const getShops = {
  useGetShops: () => useMutation(() => apiService.get('shops/'), {
    onSuccess: (data) => data
  }),
}
