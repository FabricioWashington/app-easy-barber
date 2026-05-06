import React, { useState, useEffect } from 'react';

function toDateParam(d) {
  return d.toISOString().slice(0, 10);
}

function addDays(d, n) {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
}

const DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

export default function SlotPicker({ barbeiro_id, duracao_total, onSelect, getSlots }) {
  const today = new Date();
  const dias = Array.from({ length: 14 }, (_, i) => addDays(today, i));

  const [dataSel, setDataSel] = useState(today);
  const [slots, setSlots] = useState([]);
  const [slotSel, setSlotSel] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSlots([]);
    setSlotSel(null);
    setLoading(true);
    getSlots(toDateParam(dataSel), barbeiro_id, duracao_total)
      .then(setSlots)
      .catch(() => setSlots([]))
      .finally(() => setLoading(false));
  }, [dataSel]);

  function labelData(d) {
    if (toDateParam(d) === toDateParam(today)) return 'HOJE';
    return `${String(d.getDate()).padStart(2, '0')}`;
  }

  function formatSlot(iso) {
    const d = new Date(iso);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function labelConfirm(iso) {
    const d = new Date(iso);
    return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()} às ${formatSlot(iso)}`;
  }

  return (
    <div style={{ padding: '0 16px 12px' }}>
      <div style={{ fontSize: 11, color: 'var(--text-subtle)', letterSpacing: 1, marginBottom: 8 }}>
        SELECIONE O DIA E HORÁRIO:
      </div>

      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 8, marginBottom: 12 }}>
        {dias.map((d) => {
          const sel = toDateParam(d) === toDateParam(dataSel);
          return (
            <div
              key={toDateParam(d)}
              onClick={() => setDataSel(d)}
              style={{
                minWidth: 52, flexShrink: 0, borderRadius: 10,
                backgroundColor: sel ? 'var(--primary)' : 'var(--surface-el)',
                border: `1px solid ${sel ? 'var(--primary)' : 'var(--border)'}`,
                padding: '8px 6px', cursor: 'pointer', textAlign: 'center',
              }}
            >
              <div style={{ fontSize: 9, color: sel ? '#1a1000' : 'var(--text-subtle)', fontWeight: '700' }}>
                {DIAS[d.getDay()]}
              </div>
              <div style={{ fontSize: 16, fontWeight: '800', color: sel ? '#1a1000' : 'var(--text)' }}>
                {labelData(d)}
              </div>
              <div style={{ fontSize: 9, color: sel ? '#1a1000' : 'var(--text-subtle)' }}>
                {MESES[d.getMonth()]}
              </div>
            </div>
          );
        })}
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>Carregando...</div>
      ) : slots.length === 0 ? (
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 20 }}>
          Nenhum horário disponível
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 12 }}>
          {slots.map((s) => {
            const sel = slotSel === s.inicio;
            return (
              <button
                key={s.inicio}
                onClick={() => setSlotSel(s.inicio)}
                style={{
                  backgroundColor: sel ? 'var(--primary)' : 'var(--surface-el)',
                  color: sel ? '#1a1000' : 'var(--text)',
                  borderRadius: 10, padding: '12px 0',
                  fontSize: 14, fontWeight: sel ? '700' : '400',
                  border: `1px solid ${sel ? 'var(--primary)' : 'var(--border)'}`,
                }}
              >
                {formatSlot(s.inicio)}
              </button>
            );
          })}
        </div>
      )}

      {slotSel && (
        <>
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 13, marginBottom: 10 }}>
            {labelConfirm(slotSel)}
          </div>
          <button
            onClick={() => onSelect(slotSel, labelConfirm(slotSel))}
            style={{
              width: '100%', backgroundColor: 'var(--surface-el)',
              borderRadius: 12, padding: 14, fontSize: 15, color: 'var(--text)',
              border: '1px solid var(--border)',
            }}
          >
            Enviar
          </button>
        </>
      )}
    </div>
  );
}
