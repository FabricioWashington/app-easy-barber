import api from './api';

export const getProdutos = async () => (await api.get('/produtos')).data;
export const criarProduto = async (p) => (await api.post('/produtos', p)).data;
export const atualizarProduto = async (id, p) => (await api.patch(`/produtos/${id}`, p)).data;
export const excluirProduto = async (id) => (await api.delete(`/produtos/${id}`)).data;
