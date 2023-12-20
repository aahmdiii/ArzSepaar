import axios, { AxiosError } from 'axios';
import { toast } from 'react-toastify';

const apiService = axios.create({
  baseURL: 'https://dev-zion-public-api.devastation.ru/',
  // baseURL: import.meta.env.VITE_BASE_URL,
  timeout: 120_000,
});

apiService.interceptors.request.use(
  (request) => {
    if (!navigator.onLine) {
      toast.error('Internet connection is lost! Please check internet');
      return Promise.reject(
        new Error('Internet connection is lost! Please check internet')
      );
    }
    return request;
  },
  (error) => {
    // Do something with request error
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
          toast.error(`${key}: ${error.response?.data[key][0]}`);
        });
      }
      break;
    }
    case 401:
    case 404: {
      toast.error('Not found');
      setTimeout(() => {
        // window.location.replace(`${import.meta.env.VITE_AUTH}login/`);
      }, 2000);
      break;
    }
    case 403: {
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
