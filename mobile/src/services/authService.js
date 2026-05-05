import api from './api';
import { saveToken, saveUser, clearAuth } from '../utils/storage';

export async function login(email, senha) {
  const { data } = await api.post('/auth/login', { email, senha });
  await saveToken(data.token);
  await saveUser(data.usuario);
  return data.usuario;
}

export async function register(nome, nome_barbearia, email, senha, telefone) {
  const { data } = await api.post('/auth/register', { nome, nome_barbearia, email, senha, telefone });
  await saveToken(data.token);
  await saveUser(data.usuario);
  return data.usuario;
}

export async function logout() {
  await clearAuth();
}
