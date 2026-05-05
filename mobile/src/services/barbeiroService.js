import api from './api';
export const getBarbeiros = async () => (await api.get('/barbeiros')).data;
