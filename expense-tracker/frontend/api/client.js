import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// IMPORTANT: replace with your backend's local IP when testing on a physical device
// e.g. http://192.168.1.5:5000/api
const BASE_URL = 'http://10.0.2.2:5000/api'; // 10.0.2.2 = localhost for Android emulator

const client = axios.create({
  baseURL: BASE_URL,
});

// Attach JWT token to every request if available
client.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default client;
