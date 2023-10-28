import apiService from '../../../../../core/services';

export const GET_SHOPS = 'shops/';

type ShopsApiRequestOptions = {
  limit?: number;
  offset?: number;
};

type Params = {
  id: string;
};
export const shopsApi = {
  useShopsApi: (params: ShopsApiRequestOptions) => {
    return apiService.get(GET_SHOPS, { params });
  },
  useShopsApiWithId: ({ id }: Params) => {
    return apiService.get(GET_SHOPS + id + '/');
  },
};
