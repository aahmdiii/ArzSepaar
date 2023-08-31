import axios from 'axios';
import { toast } from 'react-toastify';

const API_SERVICE = axios.create({
  timeout: 120000,
  withCredentials: true,
  headers: {
    Authorization: process.env.REACT_APP_AUTH_KEY,
  },
});

API_SERVICE.interceptors.request.use(
  (req) => {
    if (!navigator.onLine) {
      toast.error('Internet connection is lost! Please check internet');
      return Promise.reject(new Error('Internet connection is lost! Please check internet'));
    }
    req.params = { ...req.params };
    const cookiesValue = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrftoken='))
      ?.split('=')[1];
    req.headers['X-CSRFToken'] = cookiesValue;
    return req;
  },
  (error) =>
  // eslint-disable-next-line implicit-arrow-linebreak
    Promise.reject(error),
);

API_SERVICE.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response.status === 401) {
      toast.error('Please login!');
      window.location.replace(`${process.env.REACT_APP_AUTH}login/`);
    }
    if (error.response.status === 500) {
      window.location.replace(`${window.location.origin}/error/500`);
      toast.error('error');
    }
    // eslint-disable-next-line implicit-arrow-linebreak
    return Promise.reject(error);
  },
);

export default API_SERVICE;
