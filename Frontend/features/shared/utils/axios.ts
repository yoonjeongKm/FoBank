import axios from 'axios';

import { API_BASE_URL, Token } from '@/features/shared/url';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
  headers: {
    Authorization: `Bearer ${Token}`,
  },
});

export default axiosInstance;
