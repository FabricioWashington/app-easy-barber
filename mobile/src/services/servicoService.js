import api from './api';
export const getServicos = async () => (await api.get('/servicos')).data;
