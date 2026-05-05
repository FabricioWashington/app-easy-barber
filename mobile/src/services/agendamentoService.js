import api from './api';

export const createAgendamento = async (p) => (await api.post('/agendamentos', p)).data;
export const updateAgendamento = async (id, p) => (await api.patch(`/agendamentos/${id}`, p)).data;
export const cancelAgendamento = async (id) => (await api.delete(`/agendamentos/${id}`)).data;
