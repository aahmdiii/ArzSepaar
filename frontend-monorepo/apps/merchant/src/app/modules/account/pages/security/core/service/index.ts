import apiService from '@merchant/core/services';
import {
  ICreateIps,
  ICreatePayoutWallets,
  IDeletedItem,
  IDeleteWithdrawalWallet,
  IParams,
} from '@merchant/app/modules/account/pages/security/core/model';
import { ParamsId } from '@merchant/core/models';

export const apiSecurity = {
  useGetLatestSessions: ({ params }: any) =>
    apiService.get('sessions/?ordering=-created_at', { params }),
  useGetPayoutWallet: ({ id, params }: IParams) =>
    apiService.get(`/shops/${id}/shop-wallets/`, { params }),
  useCreatePayoutWallet: ({ id, payload }: ICreatePayoutWallets) =>
    apiService.post(`/shops/${id}/shop-wallets/`, payload),
  useDeleteWithdrawalWallet: ({ shopId, id }: IDeleteWithdrawalWallet) =>
    apiService.delete(`/shops/${shopId}/shop-wallets/${id}/`),
  useGetShopCurrency: ({ id }: ParamsId) =>
    apiService.get(`/shops/${id}/currencies/?limit=99`),
  useCreateIps: ({ id, payload }: ICreateIps) =>
    apiService.post(`/shops/${id}/shop-ips/`, payload),
  useGetIpsShop: ({ id, params }: IParams) =>
    apiService.get(`/shops/${id}/shop-ips/`, { params }),
  useDeleteIps: ({ shopId, id }: IDeletedItem) =>
    apiService.delete(`/shops/${shopId}/shop-ips/${id}/`),
};
