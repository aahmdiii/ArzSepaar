import apiService from '../../../../../core/services';

export const GET_USERS = 'shops/';

type UsersApiRequestOptions = {
  limit?: number;
  offset?: number;
};

type Params = {
  id: string;
};
export const shopsApi = {
  useShopsApi: (params: UsersApiRequestOptions) => {
    return apiService.get(GET_USERS, { params });
  },
  useShopsApiWithId: ({ id }: Params) => {
    return apiService.get(GET_USERS + id + '/');
  },
};
