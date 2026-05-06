import React, { useEffect, useRef } from 'react';
import { useChat } from './hooks/useChat';
import { usePublicApi } from './hooks/usePublicApi';
import ChatBubble from './components/ChatBubble';
import TypingIndicator from './components/TypingIndicator';
import InputField from './components/InputField';
import ServicePicker from './components/ServicePicker';
import BarberPicker from './components/BarberPicker';
import SlotPicker from './components/SlotPicker';
import PhoneInput from './components/PhoneInput';
import ConfirmacaoView from './components/ConfirmacaoView';
import MeusAgendamentos from './components/MeusAgendamentos';

function getSlug() {
  const path = window.location.pathname.replace(/^\//, '');
  if (path) return path;
  return new URLSearchParams(window.location.search).get('slug') || '';
}

export default function App() {
  const slug = getSlug();
  const api = usePublicApi(slug);
  const chat = useChat(slug);
  const bottomRef = useRef(null);

  useEffect(() => { chat.iniciar(); }, []);
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages, chat.step, chat.loading]);

  if (chat.step === 'meus_agendamentos') {
    return (
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg)' }}>
        <MeusAgendamentos
          agendamentos={chat.meusAgendamentos}
          onCancelar={chat.cancelarAgendamento}
          onVoltar={() => chat.novoAgendamento()}
        />
      </div>
    );
  }

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg)' }}>
      <div style={{ flex: 1, overflowY: 'auto', paddingTop: 20, paddingBottom: 8 }}>
        {chat.messages.map((m, i) => (
          <ChatBubble key={i} role={m.role} text={m.text} />
        ))}
        {chat.loading && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {chat.step === 'nome' && (
        <InputField placeholder="Seu nome e sobrenome" onSend={chat.enviarNome} />
      )}

      {chat.step === 'email' && (
        <InputField
          placeholder="Seu email"
          type="email"
          onSend={chat.enviarEmail}
          extraButton={
            <button
              onClick={() => chat.enviarEmail('')}
              style={{
                width: '100%', background: 'none',
                padding: '10px 14px', fontSize: 15, color: 'var(--text-muted)',
              }}
            >
              Pular
            </button>
          }
        />
      )}

      {chat.step === 'servico' && (
        <ServicePicker servicos={chat.servicos} onConfirm={chat.enviarServicos} />
      )}

      {chat.step === 'barbeiro' && (
        <BarberPicker barbeiros={chat.barbeiros} onSelect={chat.enviarBarbeiro} />
      )}

      {chat.step === 'slot' && (
        <SlotPicker
          barbeiro_id={chat.barbeiro?.id}
          duracao_total={chat.servicosSel.reduce((acc, id) => {
            const s = chat.servicos.find((sv) => sv.id === id);
            return acc + (s?.duracao_min || 0);
          }, 0)}
          onSelect={chat.enviarSlot}
          getSlots={api.getSlots}
        />
      )}

      {chat.step === 'telefone' && (
        <PhoneInput onSend={chat.enviarTelefone} />
      )}

      {chat.step === 'confirmacao' && (
        <ConfirmacaoView
          onMeusAgendamentos={chat.carregarMeusAgendamentos}
          onNovo={chat.novoAgendamento}
        />
      )}
    </div>
  );
}
