import axios from 'axios';

// When running on a physical device via Expo Go, replace localhost with your
// machine's LAN IP address (e.g. http://192.168.1.10:3001).
// On Android emulator use http://10.0.2.2:3001.
const BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
