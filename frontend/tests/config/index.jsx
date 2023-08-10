import axios from 'axios';

const API_SERVICE_RESET = axios.create({
  headers: {
    Authorization: 'Test 1190b585-2d4a-4b3d-a9f7-cdefb7b6a718',
  },
  baseURL: 'https://dev-zion-public-api.devastation.ru/data/reset/',
});

export default API_SERVICE_RESET;
