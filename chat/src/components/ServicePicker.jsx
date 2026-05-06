import React, { useState } from 'react';

export default function ServicePicker({ servicos, onConfirm }) {
  const [sel, setSel] = useState([]);

  function toggle(id) {
    setSel((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  }

  return (
    <div style={{ padding: '0 16px 12px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', letterSpacing: 1, marginBottom: 8 }}>
        SELECIONE OS SERVIÇOS:
      </div>
      <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 8 }}>
        {servicos.map((s) => {
          const selected = sel.includes(s.id);
          return (
            <div
              key={s.id}
              onClick={() => toggle(s.id)}
              style={{
                minWidth: 120, flexShrink: 0, borderRadius: 14,
                backgroundColor: selected ? 'var(--primary)' : 'var(--surface-el)',
                border: `2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                padding: 12, cursor: 'pointer', position: 'relative',
              }}
            >
              <div style={{
                position: 'absolute', top: 8, right: 8,
                width: 18, height: 18, borderRadius: 4,
                backgroundColor: selected ? '#fff' : 'transparent',
                border: `2px solid ${selected ? 'var(--primary)' : 'var(--border)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {selected && <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 800 }}>✓</span>}
              </div>
              <div style={{ height: 60, backgroundColor: 'var(--border)', borderRadius: 8, marginBottom: 8 }} />
              <div style={{ fontSize: 14, fontWeight: '700', color: selected ? '#1a1000' : 'var(--text)', marginBottom: 2 }}>{s.nome}</div>
              <div style={{ fontSize: 12, color: selected ? '#1a1000' : 'var(--text-muted)' }}>
                R$ {Number(s.preco).toFixed(2)}
              </div>
              <div style={{ fontSize: 12, color: selected ? '#1a1000' : 'var(--text-muted)' }}>
                {s.duracao_min}min
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', textAlign: 'right', marginBottom: 10 }}>
        ARRASTE PARA O LADO PARA VER MAIS →
      </div>
      <button
        onClick={() => sel.length > 0 && onConfirm(sel)}
        style={{
          width: '100%', backgroundColor: sel.length > 0 ? 'var(--surface-el)' : 'var(--border)',
          borderRadius: 12, padding: 14, fontSize: 15,
          color: sel.length > 0 ? 'var(--text)' : 'var(--text-subtle)',
        }}
      >
        Enviar
      </button>
    </div>
  );
}
