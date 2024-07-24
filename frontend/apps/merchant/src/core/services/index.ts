import { toast } from 'react-toastify';
import axios, { AxiosError } from 'axios';

const apiService = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  timeout: 12000,
  withCredentials: true,
  headers: {
    Authorization: import.meta.env.VITE_AUTH_KEY,
  },
});

apiService.interceptors.request.use(
  (request) => {
    if (!navigator.onLine) {
      toast.error('Internet connection is lost! Please check internet');
      return Promise.reject(
        new Error('Internet connection is lost! Please check internet')
      );
    }
    request.params = { ...request.params };
    const cookiesValue = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrftoken='))
      ?.split('=')[1];
    request.headers['X-CSRFToken'] = cookiesValue;
    return request;
  },
  (error) => {
    return Promise.reject(error);
  }
);

apiService.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    catcherServerApi(error);
  }
);
export default apiService;

export const catcherServerApi = (error: unknown) => {
  if (error instanceof AxiosError) {
    switch (error.response?.status) {
    case 400: {
      if (error.response.data.detail) {
        toast.error(error.response.data.detail);
      } else {
        Object.keys(error.response.data).forEach((key) => {
          if (typeof error.response?.data[key] === 'string') {
            toast.error(error.response?.data[key]);
          } else {
            toast.error(`${key}: ${error.response?.data[key][0]}`);
          }
        });
      }
      break;
    }
    case 401: {
      toast.error('Authorization Error');
      setTimeout(() => {
        window.location.replace(`${window.location.origin}/auth/error/401`);
      }, 1000);
      break;
    }
    case 404: {
      toast.error('Not found');
      setTimeout(() => {
        // window.location.replace(`${import.meta.env.VITE_AUTH}login/`);
      }, 2000);
      break;
    }
    case 403: {
      if (window.location.pathname.split('/')[2] !== '403')
      window.location.replace(`${window.location.origin}/error/403`);
      if (error.response.data.detail) {
        toast.error(error.response.data.detail);
      } else {
        toast.error('403 forbidden');
      }
      break;
    }
    case 500: {
      toast.error('500 internal server');
      break;
    }
    }
  } else return 'Internal error!';
};
