import React from 'react';

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

function formatData(iso) {
  const d = new Date(iso);
  return `${DIAS[d.getDay()]}, ${d.getDate()} ${MESES[d.getMonth()]} às ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
}

export default function MeusAgendamentos({ agendamentos, onCancelar, onVoltar }) {
  return (
    <div style={{ flex: 1, overflow: 'auto' }}>
      <div style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 12 }}>
        <button onClick={onVoltar} style={{ background: 'none', fontSize: 22, color: 'var(--text)' }}>←</button>
        <div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Meus</div>
          <div style={{ fontSize: 28, fontWeight: '800', color: 'var(--text)' }}>Agendamentos</div>
        </div>
      </div>

      {agendamentos.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 40 }}>
          Nenhum agendamento futuro
        </div>
      ) : (
        agendamentos.map((a) => (
          <div key={a.id} style={{
            margin: '0 16px 12px',
            backgroundColor: 'var(--surface-el)',
            borderRadius: 14,
            padding: 16,
            border: '1px solid var(--border)',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 6 }}>{formatData(a.inicio)}</div>
              <button
                onClick={() => onCancelar(a.id)}
                style={{
                  backgroundColor: 'var(--danger)', borderRadius: 6,
                  padding: '4px 10px', fontSize: 11, color: '#fff', fontWeight: '700',
                }}
              >
                CANCELAR
              </button>
            </div>
            <div style={{ fontSize: 17, fontWeight: '700', color: 'var(--text)' }}>{a.servico}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>
              PROFISSIONAL: {a.barbeiro.toUpperCase()}
            </div>
            <div style={{ fontSize: 15, fontWeight: '700', color: 'var(--primary)', marginTop: 6 }}>
              R$ {Number(a.preco).toFixed(2)}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
