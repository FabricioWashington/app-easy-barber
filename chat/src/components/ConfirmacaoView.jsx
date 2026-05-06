import React from 'react';

export default function ConfirmacaoView({ onMeusAgendamentos, onNovo }) {
  return (
    <div style={{ padding: '0 16px 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
      {[
        { label: 'Meus agendamentos', action: onMeusAgendamentos },
        { label: 'Novo agendamento', action: onNovo },
      ].map(({ label, action }) => (
        <button
          key={label}
          onClick={action}
          style={{
            width: '100%', backgroundColor: 'var(--surface-el)',
            borderRadius: 12, padding: 14, fontSize: 15, color: 'var(--text-muted)',
            border: '1px solid var(--border)',
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
