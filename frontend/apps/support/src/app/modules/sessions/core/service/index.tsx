import apiService from '../../../../../core/services';

export const GET_SESSIONS = 'sessions/';

type ApiRequestOptions = {
  limit?: number;
  offset?: number;
  ip_address__icontains?: string;
  user?: string | null;
  created_at__gt?: string;
  created_at__lt?: string;
};

export const sessionApi = {
  useSessionApi: (params: ApiRequestOptions) => {
    return apiService.get(GET_SESSIONS, {
      params: {
        ...params,
        ordering: '-created_at',
      },
    });
  },
};
