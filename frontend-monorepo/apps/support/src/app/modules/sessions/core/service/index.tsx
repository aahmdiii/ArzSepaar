import apiService from '../../../../../core/services';

export const GET_SESSIONS = 'sessions/';

type ApiRequestOptions = {
  limit?: number;
  offset?: number;
};

export const sessionApi = {
  useSessionApi: (params: ApiRequestOptions) => {
    return apiService.get(GET_SESSIONS, {params});
  },
}
