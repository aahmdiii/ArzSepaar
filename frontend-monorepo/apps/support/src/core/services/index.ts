import axios, {AxiosError} from 'axios'
import {toast} from 'react-toastify'

console.log(import.meta.env.VITE_Authorization, 'import.meta.env.VITE_AUTH_KEY');

const apiService = axios.create({
  baseURL: import.meta.env.VITE_BASE_URL,
  timeout: 120_000,
  withCredentials: true,
  headers: {
    Authorization: import.meta.env.VITE_AUTH_KEY,
  },
})

apiService.interceptors.request.use(
  (request) => {
    if (!navigator.onLine) {
      toast.error('Internet connection is lost! Please check internet');
      return Promise.reject(new Error('Internet connection is lost! Please check internet'));
    }
    request.params = {...request.params};
    const cookiesValue = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrftoken='))
      ?.split('=')[1];
    request.headers['X-CSRFToken'] = cookiesValue;
    return request
  },
  (error) => {
    // Do something with request error
    return Promise.reject(error)
  },
)

apiService.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    catcherServerApi(error)
  },
)
export default apiService

export const catcherServerApi = (error: unknown) => {
  if (error instanceof AxiosError) {
    switch (error.response?.status) {
    case 400: {
      return toast.error('400 bad request')
    }
    case 401:
    case 404: {
      if (error.response.data.detail) {
        toast.error('Please login!');
      } else {
        Object.keys(error.response.data).forEach((key) => {
          toast.error(`${key}: ${error.response?.data[key][0]}`);
        });
      }
      setTimeout(() => {
        // window.location.replace(`${import.meta.env.VITE_APP_AUTH}login/`);
      }, 2000)
      break
    }
    case 403: {
      toast.error('403 forbidden');
      break
    }
    case 500: {
      toast.error('500 internal server');
      break
    }
    }
  } else return 'Internal error!'
}
