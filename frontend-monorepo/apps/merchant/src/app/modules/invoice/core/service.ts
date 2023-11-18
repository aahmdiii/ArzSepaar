import apiService from '@merchant/core/services';
import {IBodyPostLink, Params} from '@merchant/core/models';
import {ICreateSubscription, IMasPayout, ParamsPos, UpdateParamsPos} from '@merchant/app/modules/invoice/core/model';

export const SHOP_URL = 'shops/';

type Id = {
  id?: string
}

export const posTerminalService = {
  usePostPosTerminal: (payload: IBodyPostLink) =>
    apiService.post(SHOP_URL + payload.id + '/pos-links/', payload.body),
  useGetPosTerminal: ({id, params}: ParamsPos) =>
    apiService.get(SHOP_URL + id + '/pos-links/', {params}),
  useUpdateSlug: ({slugId, shopId, payload}: UpdateParamsPos) =>
    apiService.put(`/shops/${shopId}/pos-links/${slugId}/`, payload)
};

export const massWithdrawals = {
  usePostMassPayoutCreate: (payload: IMasPayout) =>
    apiService.post(SHOP_URL + payload.id + '/mass-withdrawals/', payload.body)
}

export const donationLink = {
  useDonationLink: ({id}: Id) =>
    apiService.get(SHOP_URL + id + '/donation-links/')
}

export const massWithdrawal = {
  useGetMassWithdrawal: ({id}: Id) =>
    apiService.get(SHOP_URL + id + '/mass-withdrawals/?ordering=-created_at'),
}


export const subscriptionService =  {
  useCreateSubscription: ({ id, payload }:ICreateSubscription) =>
    apiService.post(`/shops/${id}/subscriptions/`, payload),
  useGetCurrencies: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/shops-currencies/'),
}
