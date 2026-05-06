import { useState, useCallback } from 'react';
import { usePublicApi } from './usePublicApi';

export function useChat(slug) {
  const api = usePublicApi(slug);

  const [messages, setMessages] = useState([]);
  const [step, setStep] = useState('saudacao');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [barbearia, setBarbearia] = useState(null);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [servicos, setServicos] = useState([]);
  const [servicosSel, setServicosSel] = useState([]);
  const [barbeiros, setBarbeiros] = useState([]);
  const [barbeiro, setBarbeiro] = useState(null);
  const [slot, setSlot] = useState(null);
  const [telefone, setTelefone] = useState('');
  const [agendamentoConfirmado, setAgendamentoConfirmado] = useState(null);
  const [meusAgendamentos, setMeusAgendamentos] = useState([]);

  function addBot(text) {
    setMessages((m) => [...m, { role: 'bot', text }]);
  }

  function addUser(text) {
    setMessages((m) => [...m, { role: 'user', text }]);
  }

  const iniciar = useCallback(async () => {
    setLoading(true);
    try {
      const b = await api.getBarbearia();
      setBarbearia(b);
      const svcs = await api.getServicos();
      setServicos(svcs);

      addBot(`Olá, tudo bem? Sou a assistente virtual d${b.nome.endsWith('a') ? 'a' : 'o'} ${b.nome} e cuido do agendamento dos serviços dos profissionais dele(a), ok?`);
      await delay(800);
      addBot('Qual o seu nome? Escreva seu nome e sobrenome, por favor.');
      setStep('nome');
    } catch {
      addBot('Ops, não consegui carregar as informações da barbearia. Tente novamente.');
    } finally { setLoading(false); }
  }, [slug]);

  async function enviarNome(valor) {
    if (!valor.trim()) return;
    addUser(valor);
    setNome(valor.trim());
    await delay(600);
    addBot(`Como vai, ${valor.trim().split(' ')[0]}! Tudo bem?`);
    await delay(600);
    addBot('Diga seu e-mail por favor, para que possamos lembrá-lo de seu agendamento. Diga somente ele abaixo:');
    setStep('email');
  }

  async function enviarEmail(valor) {
    if (valor) addUser(valor);
    else addUser('(pulado)');
    setEmail(valor || '');
    await delay(600);
    addBot('Por qual serviço você está procurando?');
    setStep('servico');
  }

  async function enviarServicos(ids) {
    const nomes = ids.map((id) => servicos.find((s) => s.id === id)?.nome).join(' & ');
    addUser(nomes);
    setServicosSel(ids);
    setLoading(true);
    try {
      const candidatos = await api.getBarbeiros(ids);
      if (candidatos.length === 0) {
        await delay(600);
        addBot('Ops... No momento não temos nenhum profissional para essa combinação de serviços');
        await delay(600);
        addBot('Por qual serviço você está procurando?');
        setServicosSel([]);
        return;
      }
      setBarbeiros(candidatos);
      if (candidatos.length === 1) {
        setBarbeiro(candidatos[0]);
        await delay(600);
        addBot('Certo, e qual o melhor dia e horário para você ser atendido?');
        setStep('slot');
      } else {
        await delay(600);
        addBot('Qual profissional você prefere?');
        setStep('barbeiro');
      }
    } finally { setLoading(false); }
  }

  async function enviarBarbeiro(b) {
    addUser(b.nome);
    setBarbeiro(b);
    await delay(600);
    addBot('Certo, e qual o melhor dia e horário para você ser atendido?');
    setStep('slot');
  }

  async function enviarSlot(slotIso, label) {
    addUser(label);
    setSlot(slotIso);
    await delay(600);
    addBot('Que bom, qual seu telefone?');
    setStep('telefone');
  }

  async function enviarTelefone(valor) {
    addUser(valor);
    setTelefone(valor);
    setLoading(true);
    try {
      addBot('Perfeito....');
      const ag = await api.agendar({
        nome,
        email,
        telefone: valor,
        servico_id: servicosSel[0],
        barbeiro_id: barbeiro.id,
        inicio: slot,
      });
      setAgendamentoConfirmado(ag);

      const svcsNomes = servicosSel.map((id) => servicos.find((s) => s.id === id)?.nome).join(' & ');
      const svcsPreco = servicosSel.reduce((acc, id) => acc + (Number(servicos.find((s) => s.id === id)?.preco) || 0), 0);
      const dataFmt = new Date(slot).toLocaleString('pt-BR', {
        weekday: 'short', day: 'numeric', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });

      await delay(800);
      addBot(`Agendamento realizado: Um(a) ${svcsNomes} - (R$ ${svcsPreco.toFixed(2)}), com o(a) ${barbeiro.nome} no(a) ${dataFmt}.`);
      await delay(600);
      addBot('Muito obrigado, até mais!');
      setStep('confirmacao');
    } catch (e) {
      addBot(`Ops, não foi possível realizar o agendamento: ${e.message}`);
    } finally { setLoading(false); }
  }

  async function carregarMeusAgendamentos() {
    setLoading(true);
    try {
      const lista = await api.getAgendamentos(telefone);
      setMeusAgendamentos(lista);
      setStep('meus_agendamentos');
    } finally { setLoading(false); }
  }

  async function cancelarAgendamento(id) {
    await api.cancelarAgendamento(id);
    setMeusAgendamentos((prev) => prev.filter((a) => a.id !== id));
  }

  function novoAgendamento() {
    setServicosSel([]);
    setBarbeiro(null);
    setSlot(null);
    setAgendamentoConfirmado(null);
    addBot('Por qual serviço você está procurando?');
    setStep('servico');
  }

  return {
    messages, step, loading, error,
    barbearia, nome, email, servicos, servicosSel, barbeiros, barbeiro,
    slot, telefone, agendamentoConfirmado, meusAgendamentos,
    iniciar,
    enviarNome, enviarEmail, enviarServicos, enviarBarbeiro,
    enviarSlot, enviarTelefone,
    carregarMeusAgendamentos, cancelarAgendamento, novoAgendamento,
  };
}

function delay(ms) { return new Promise((r) => setTimeout(r, ms)); }
