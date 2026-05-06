const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}/p/${path}`, options);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.erro || 'Erro na requisição');
  return json;
}

export function usePublicApi(slug) {
  const get = (path, params = {}) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (Array.isArray(v)) v.forEach((val) => qs.append(`${k}[]`, val));
      else qs.set(k, v);
    });
    const query = qs.toString() ? `?${qs}` : '';
    return req(`${slug}/${path}${query}`);
  };

  const post = (path, body) =>
    req(`${slug}/${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

  const patch = (path) =>
    req(`${slug}/${path}`, { method: 'PATCH' });

  return {
    getBarbearia: () => get(''),
    getServicos: () => get('servicos'),
    getBarbeiros: (servico_ids) => get('barbeiros', { servico_id: servico_ids }),
    getSlots: (data, barbeiro_id, duracao_total) =>
      get('slots', { data, barbeiro_id, duracao_total }),
    agendar: (body) => post('agendar', body),
    getAgendamentos: (telefone) => get('agendamentos', { telefone }),
    cancelarAgendamento: (id) => patch(`agendamentos/${id}/cancelar`),
  };
}
