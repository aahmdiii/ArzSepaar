import apiService from '@merchant/core/services';
import { IBodyPostLink, Params } from '@merchant/core/models';
import {
  ICreateSubscription,
  IMasPayout,
  ParamsPos,
  UpdateParamsPos,
} from '@merchant/app/modules/invoice/core/model';
import {
  ICreateDonation,
  IPatchDonation,
} from '@merchant/app/modules/account/core/model';

export const SHOP_URL = 'shops/';

type ApiRequestOptionsMassWithdrawal = {
  params: {
    limit?: number;
    offset?: number | null;
    reference__icontains?: string;
    created_at__gt?: string;
    created_at__lt?: string;
  };
  id?: string;
};

type ApiRequestOptionsSubscriptions = {
  params: {
    limit?: number;
    offset?: number;
  };
  id?: string;
};

type GetSubscriptionWithId = {
  params: {
    id?: string;
    idShop?: string;
  };
  body?: {
    order_id?: string;
    order_description?: string;
    currency?: string;
    amount?: string;
    interval_day?: string;
    active?: boolean;
  };
};

export const posTerminalService = {
  usePostPosTerminal: (payload: IBodyPostLink) =>
    apiService.post(SHOP_URL + payload.id + '/pos-links/', payload.body),
  useGetPosTerminal: ({ id, params }: ParamsPos) =>
    apiService.get(SHOP_URL + id + '/pos-links/?ordering=-created_at', {
      params,
    }),
  useUpdateSlug: ({ slugId, shopId, payload }: UpdateParamsPos) =>
    apiService.put(`/shops/${shopId}/pos-links/${slugId}/`, payload),
};

export const massWithdrawals = {
  usePostMassPayoutCreate: (payload: IMasPayout) =>
    apiService.post(SHOP_URL + payload.id + '/mass-withdrawals/', payload.body),
};

export const donationLink = {
  useDonationLink: (params: ApiRequestOptionsSubscriptions) =>
    apiService.get(
      SHOP_URL + params.id + '/donation-links/?ordering=-created_at',
      params
    ),
  useCreateDonationLink: ({ shopId, payload }: ICreateDonation) =>
    apiService.post(`/shops/${shopId}/donation-links/`, payload),
  useUpdateDonationLink: ({ shopId, donationId, payload }: IPatchDonation) =>
    apiService.patch(`/shops/${shopId}/donation-links/${donationId}/`, payload),
};

export const massWithdrawal = {
  useGetMassWithdrawal: (params: ApiRequestOptionsMassWithdrawal) =>
    apiService.get(
      SHOP_URL + params.id + '/mass-withdrawals/?ordering=-created_at',
      params
    ),
};

export const subscription = {
  useGetSubscription: (params: ApiRequestOptionsSubscriptions) =>
    apiService.get(
      SHOP_URL + params.id + '/subscriptions/?ordering=-created_at',
      params
    ),
};

export const subscriptionService = {
  useCreateSubscription: ({ id, payload }: ICreateSubscription) =>
    apiService.post(`/shops/${id}/subscriptions/`, payload),
  useGetCurrencies: ({ id }: Params) =>
    apiService.get(SHOP_URL + id + '/currencies/?limit=99'),
  useGetSubscriptionWithId: (params: GetSubscriptionWithId) =>
    apiService.get(
      `${SHOP_URL}${params.params.idShop}/subscriptions/${params.params.id}/?ordering=-created_at`
    ),
  useUpdateSubscription: (params: GetSubscriptionWithId) =>
    apiService.patch(
      `${SHOP_URL}${params.params.idShop}/subscriptions/${params.params.id}/`,
      params.body
    ),
};
