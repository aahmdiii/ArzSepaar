import axios from 'axios';

const apiService = axios.create({
  baseURL: 'https://jsonplaceholder.typicode.com/', // api base_url
  timeout: 120000, // request timeout,
});

apiService.interceptors.request.use(
  (req) => req,
  // req.headers['Authorization'] ='Bearer ' + store.state.user.user_token;
  (error) => Promise.reject(error),
  // Do something with request error
);

export default apiService;
