import api from './api';

export const getSubscription = async () => (await api.get('/subscription')).data;
export const startPayment = async (payload) => (await api.post('/subscription/pay', payload)).data;
