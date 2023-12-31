import apiService from '@merchant/core/services';
import { DeleteReferral, Params, PayloadReferral } from '@merchant/core/models';
import {
  IncomeApiRequestOptions,
  IWithdrawalApiRequestOptions,
  ReferralApiRequestOptions,
} from '../model';
import { IParams } from '@merchant/app/modules/account/pages/security/core/model';

export const SHOP_URL = 'shops/';

export type ParamsWithdrawal = {
  id?: string;
  body: {
    address: string;
    amount: number;
    currency: string;
    note: string;
    token: string;
  };
};

type Contact = {
  inputValue: {
    name: string;
    phone: string;
  };
};
export const affiliateService = {
  useCreateReferral: (payload: PayloadReferral) =>
    apiService.post(SHOP_URL + payload.id + '/referral-links/', payload.body),
  useGetReferral: ({ id, params }: Params) =>
    apiService.get(SHOP_URL + id + '/referral-links/?ordering=-created_at', {
      params,
    }),
  useDeleteReferral: ({ id, referralId }: DeleteReferral) =>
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
    return apiService.get(
      `${SHOP_URL}${params.id}/affiliate-referrals/`,
      queryParameters
    );
  },
  useGetStats: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/affiliate-stats/'),

  useWithdrawalHistory: (params: IWithdrawalApiRequestOptions) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
        reference__icontains: params.params.reference__icontains,
        address__icontains: params.params.address__icontains,
        status: params.params.status,
        created_at__gt: params.params.created_at__gt,
        created_at__lt: params.params.created_at__lt,
      },
    };
    return apiService.get(
      `${SHOP_URL}${params.id}/affiliate-withdrawals/`,
      queryParameters
    );
  },
  postWithdrawal: (params: ParamsWithdrawal) => {
    return apiService.post(
      SHOP_URL + params.id + '/affiliate-withdrawals/',
      params.body
    );
  },
  useGetBalanceAvailable: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/balance/'),

  useGetCurrencies: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/currencies/?limit=99'),

  useAffiliateIncome: (params: IncomeApiRequestOptions) => {
    const queryParameters = {
      params: {
        limit: params.params.limit,
        offset: params.params.offset,
        reference__icontains: params.params.reference__icontains,
        email__icontains: params.params.email__icontains,
        created_at__gt: params.params.created_at__gt,
        created_at__lt: params.params.created_at__lt,
      },
    };
    return apiService.get(
      `${SHOP_URL}${params.id}/affiliate-deposits/`,
      queryParameters
    );
  },
  useGetPayoutWallet: ({ id, params }: IParams) =>
    apiService.get(`/shops/${id}/shop-wallets/`, { params }),
};

export const contactUs = {
  useContactUs: ({ inputValue }: Contact) =>
    apiService.post('profile/contact-us/', inputValue),
};
