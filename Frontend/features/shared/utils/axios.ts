import axios from 'axios';

import { API_BASE_URL } from '@/features/shared/url';

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 5000,
});

export default axiosInstance;
