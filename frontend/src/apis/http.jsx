import axios from 'axios';
import store from '../redux/store';
import { setError } from '../redux/temp.slice';

const DEBUG = process.env.NODE_ENV === 'development';

const APIKit = axios.create({
  timeout: 30000,
});

APIKit.interceptors.request.use(
  (config) => {
    const authoredConfig = config;

    if (DEBUG === true) {
      authoredConfig.headers.Authorization = process.env.REACT_APP_AUTH_KEY;
    }
    const cookieValue = document.cookie
      .split('; ')
      .find((row) => row.startsWith('csrftoken='))
      ?.split('=')[1];
    authoredConfig.headers['X-CSRFToken'] = cookieValue;
    return config;
  },
  (error) => Promise.reject(error),
);

APIKit.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response) throw (err.response);
    if (err.response.status) {
      store.dispatch(setError(err.response.status));
    }
    return Promise.reject(err);
  },
);

export default APIKit;
