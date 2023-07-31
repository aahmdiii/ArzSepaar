import axios from 'axios';
import configuration from '../config';

const API_SERVICE = axios.create({
  baseURL: configuration(),
  timeout: 120000,
  headers: {
    Authorization: process.env.REACT_APP_AUTH_KEY,
  },
});

API_SERVICE.interceptors.request.use(
  (req) => {
    req.params = { ...req.params };
    return req;
  },
  (error) =>
  // eslint-disable-next-line implicit-arrow-linebreak
    Promise.reject(error),

);

export default API_SERVICE;
