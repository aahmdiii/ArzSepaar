import apiService from '../../../../../core/services';
import {useMutation} from '@tanstack/react-query';

export const GET_CONVERSION = 'conversions/';
export const GET_WITHDRAWAL = 'withdrawals/';

type ApiRequestOptions = {
  limit?: number;
  offset?: number;
};

export const requestApi = {
  useConversionApi: () => useMutation((params: ApiRequestOptions) => apiService.get(GET_CONVERSION, {params})),
  useWithdrawalApi: () => useMutation((params: ApiRequestOptions) => apiService.get(GET_WITHDRAWAL, {params})),

}
