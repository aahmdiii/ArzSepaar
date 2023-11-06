import apiService from '@merchant/core/services';
import {IBodyPostLink} from '@merchant/core/models';
import {ParamsPos} from '@merchant/app/modules/invoice/core/model';

export const SHOP_URL = 'shops/';

export const posTerminal = {
  usePostPosTerminal: (payload: IBodyPostLink) =>
    apiService.post(SHOP_URL + payload.id + '/pos-links/', payload.body),
  useGetPosTerminal: ({id, params}: ParamsPos) =>
    apiService.get(SHOP_URL + id + '/pos-links/', {params})
};
