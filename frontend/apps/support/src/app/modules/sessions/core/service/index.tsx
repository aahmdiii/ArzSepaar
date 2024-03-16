import apiService from '../../../../../core/services';
import { ApiRequestOptions } from '@support/app/modules/sessions/core/model';

export const GET_SESSIONS = 'sessions/';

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
