import apiService from '@merchant/core/services';
import {IBodyPostLink, Params} from '@merchant/core/models';
import {IMasPayout, ParamsPos} from '@merchant/app/modules/invoice/core/model';

export const SHOP_URL = 'shops/';

type Id = {
  id?: string
}

export const posTerminal = {
  usePostPosTerminal: (payload: IBodyPostLink) =>
    apiService.post(SHOP_URL + payload.id + '/pos-links/', payload.body),
  useGetPosTerminal: ({id, params}: ParamsPos) =>
    apiService.get(SHOP_URL + id + '/pos-links/', {params})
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
