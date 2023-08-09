import axios from 'axios';

const API_SERVICE = axios.create({
  timeout: 120000,
  withCredentials: true,
  // headers: {
  //   Authorization: process.env.REACT_APP_AUTH_KEY,
  // },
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
