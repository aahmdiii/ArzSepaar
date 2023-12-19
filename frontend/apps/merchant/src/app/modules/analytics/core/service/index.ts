import apiService from '@merchant/core/services';

export const SHOP_URL = 'shops/';

type Id = {
  id?: string;
};

type Params = {
  id?: string;
  params: {
    created_at__lt: string;
    created_at__gt: string;
  };
};
export const analyticsAPI = {
  useDailyDeposit: (params: Params) => {
    const queryParameters = {
      params: {
        created_at__gt: params.params.created_at__gt,
        created_at__lt: params.params.created_at__lt,
      },
    };
    return apiService.get(
      SHOP_URL + params.id + '/daily-deposits/?ordering:-created_at',
      queryParameters
    );
  },
  useDailyCurrenciesDeposit: (params: Params) => {
    const queryParameters = {
      params: {
        created_at__gt: params.params.created_at__gt,
        created_at__lt: params.params.created_at__lt,
      },
    };
    return apiService.get(
      SHOP_URL + params.id + '/daily-currencies-deposits/',
      queryParameters
    );
  },

  useTotalSummery: ({ id }: Id) => {
    return apiService.get(SHOP_URL + id + '/total-deposits-summary/');
  },

  useMonthlyDeposits: (params: Params) => {
    const queryParameters = {
      params: {
        created_at__gt: params.params.created_at__gt,
        created_at__lt: params.params.created_at__lt,
      },
    };
    return apiService.get(
      SHOP_URL + params.id + '/monthly-deposits/?ordering:-created_at',
      queryParameters
    );
  },
};
