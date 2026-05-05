import api from './api';

export const getBarbeiros = async () => (await api.get('/barbeiros')).data;

export const getHorarios = async () => (await api.get('/horarios')).data;

export const updateHorarios = async (horarios) =>
  (await api.patch('/horarios', { horarios })).data;
