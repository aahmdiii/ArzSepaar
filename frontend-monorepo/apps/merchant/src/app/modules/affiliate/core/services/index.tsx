import apiService from '@merchant/core/services';
import {DeleteReferral, Params, PayloadReferral} from '@merchant/core/models';
import {IncomeApiRequestOptions, IWithdrawalApiRequestOptions, ReferralApiRequestOptions} from '../model';

export const SHOP_URL = 'shops/';

interface IOptionItem {
  currency_name: string;
  currency_fee: number;
  currency_price: number;
}

export type ParamsWithdrawal = {
  id?: string;
  params: {
    address: string,
    amount: number,
    currency: IOptionItem,
    note: string,
  }
};
export const affiliateService = {
  useCreateReferral: (payload: PayloadReferral) =>
    apiService.post(SHOP_URL + payload.id + '/referral-links/', payload.body),
  useGetReferral: ({id, params}: Params) =>
    apiService.get(SHOP_URL + id + '/referral-links/?ordering=-created_at', {params}),
  useDeleteReferral: ({id, referralId}: DeleteReferral) =>
    apiService.delete(SHOP_URL + id + `/referral-links/${referralId}/`),

  useAffiliateReferral: (params: ReferralApiRequestOptions) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
        email__icontains: params.params.email__icontains,
        level: params.params.level,
      },
    };
    return apiService.get(`${SHOP_URL}${params.id}/affiliate-referrals/`, queryParameters);
  },
  useGetStats: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/affiliate-stats/'),

  useWithdrawalHistory: (params: IWithdrawalApiRequestOptions) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
        reference__icontains: params.params.reference__icontains,
        address__icontains: params.params.address__icontains,
        status: params.params.status,
      },
    };
    return apiService.get(`${SHOP_URL}${params.id}/affiliate-withdrawals/`, queryParameters)
  },
  postWithdrawal: (params: ParamsWithdrawal) => {
    const queryParameters = {
      params: {
        address: params.params.address,
        amount: params.params.amount,
        currency: params.params.currency,
        note: params.params.note,
      },
    };
    return apiService.post(SHOP_URL + params.id + '/affiliate-withdrawals/', queryParameters)
  },
  useGetBalanceAvailable: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/balance/'),

  useGetCurrencies: ({id}: Params) =>
    apiService.get(SHOP_URL + id + '/shops-currencies/'),

  useAffiliateIncome: (params: IncomeApiRequestOptions) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
        reference__icontains: params.params.reference__icontains,
        email__icontains: params.params.email__icontains,
      },
    };
    return apiService.get(`${SHOP_URL}${params.id}/affiliate-deposits/`, queryParameters);
  },
};
