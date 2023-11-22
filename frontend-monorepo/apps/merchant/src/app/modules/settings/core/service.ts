import apiService from '@merchant/core/services';
import {IUpdateShop} from '@merchant/app/modules/settings/core/model';
import {ParamsId} from '@merchant/core/models';


const SHOP_URL = '/shops/'

export interface IUpdateCurrencies extends ParamsId{
  currenciesId: string,
  payload: {
    commission_paid_by_user?: boolean,
    fee_paid_by_user?: boolean,
    auto_convert?: boolean,
    active?: boolean | string
  }
}

export const settingPaymentService = {
  useUpdateShop: ({ id, payload }: IUpdateShop) =>
    apiService.patch(SHOP_URL + `${id}/`, payload),
  useGetCurrenciesShop: ({id}: ParamsId) =>
    apiService.get(SHOP_URL + id + '/shops-currencies/?ordering=-created_at'),
  useUpdateShopCurrencies: ({id, currenciesId, payload}: IUpdateCurrencies) =>
    apiService.patch(SHOP_URL + id + '/shops-currencies/?/?limit=99' + `${currenciesId}/`, payload)
}
