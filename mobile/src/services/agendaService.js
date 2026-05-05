import api from './api';

export const getAgenda = async (data) => (await api.get('/agenda', { params: { data } })).data;
export const getSlots = async (data, barbeiro_id, servico_id) =>
  (await api.get('/agenda/slots', { params: { data, barbeiro_id, servico_id } })).data;
