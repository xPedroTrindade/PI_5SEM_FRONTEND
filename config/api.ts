import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const SESSION_KEYS = ['@driverpro:token', '@driverpro:user', '@driverpro:driver'];

const api = axios.create({
  baseURL: 'https://backend-driverpro.onrender.com',
  timeout: 60000,
});

// Chamado quando a API responde 401 (token expirado ou de antes da migração
// para UUID). O AuthContext registra aqui a limpeza do estado em memória;
// sem isso o app continuaria "logado" com todas as chamadas falhando.
let onUnauthorized: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('@driverpro:token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Só derruba a sessão se a requisição foi autenticada (login com senha errada também é 401).
    if (error.response?.status === 401 && error.config?.headers?.Authorization) {
      await AsyncStorage.multiRemove(SESSION_KEYS);
      onUnauthorized?.();
    }
    return Promise.reject(error);
  }
);

export default api;
