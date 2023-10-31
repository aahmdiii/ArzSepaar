import apiService from '../../../../../core/services';
import { UsersApiRequestOptions, UsersParams } from '../../core/model';

export const GET_USERS = 'users/';

export const usersApi = {
  useUsersApi: (params: UsersApiRequestOptions) =>
    apiService.get(GET_USERS, { params }),

  useUsersApiWithId: ({ id }: UsersParams) =>
    apiService.get(GET_USERS + id + '/'),
};
