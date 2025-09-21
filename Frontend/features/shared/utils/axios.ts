import axios from 'axios';
import { Platform } from 'react-native';

export const baseUrls = {
  android: 'http://10.0.2.2:8081',
  ios: 'http://localhost:8081',
};

const axiosInstance = axios.create({
  baseURL: Platform.OS === 'android' ? baseUrls.android : baseUrls.ios,
  timeout: 5000,
});

export default axiosInstance;