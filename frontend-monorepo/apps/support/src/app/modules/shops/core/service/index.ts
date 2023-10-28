import apiService from '../../../../../core/services';
import {useMutation} from '@tanstack/react-query';

export const GET_USERS = 'shops/';

type UsersApiRequestOptions = {
  limit?: number;
  offset?: number;
};

type Params = {
  id: string;
}
export const shopsApi = {
  useShopsApi: () => useMutation((params: UsersApiRequestOptions) => apiService.get(GET_USERS, {params})),
  useShopsApiWithId: () => useMutation(({id}: Params) => apiService.get(GET_USERS + id + '/'), {
    onSuccess: ({data}) => data
  }),
}
