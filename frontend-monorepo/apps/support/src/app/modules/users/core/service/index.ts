import apiService from '../../../../../core/services';
import {useMutation} from '@tanstack/react-query';

export const GET_USERS = 'users/';

type Params = {
  id: string;
}

type UsersApiRequestOptions = {
  limit?: number;
  offset?: number;
};
export const usersApi = {
  useUsersApi: () => useMutation((params: UsersApiRequestOptions) => apiService.get(GET_USERS, {params})),
  useUsersApiWithId: () => useMutation(({id}: Params) => apiService.get(GET_USERS + id + '/')),
}
