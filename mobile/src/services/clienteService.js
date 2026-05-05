import api from './api';

export const getClientes = async (busca) => (await api.get('/clientes', { params: { busca } })).data;
export const createCliente = async (p) => (await api.post('/clientes', p)).data;
export const getHistorico = async (id) => (await api.get(`/clientes/${id}/historico`)).data;
