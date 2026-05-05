const { pool } = require('../../utils/db');

async function getConfiguracoes(barbearia_id) {
  const { rows } = await pool.query(
    `SELECT * FROM configuracoes WHERE barbearia_id=$1`, [barbearia_id]
  );
  return rows[0] || null;
}

async function upsertConfiguracoes(barbearia_id, campos) {
  const {
    escala_horarios, moeda, fuso_horario, cor_principal,
    agendamento_anonimo, lista_espera, cancelar_pelo_chat,
    antecedencia_cancelamento, antecedencia_minima_agendar,
    periodo_maximo_agendar, texto_adicional
  } = campos;
  const { rows } = await pool.query(
    `INSERT INTO configuracoes (barbearia_id, escala_horarios, moeda, fuso_horario, cor_principal,
       agendamento_anonimo, lista_espera, cancelar_pelo_chat, antecedencia_cancelamento,
       antecedencia_minima_agendar, periodo_maximo_agendar, texto_adicional)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
     ON CONFLICT (barbearia_id) DO UPDATE SET
       escala_horarios=EXCLUDED.escala_horarios, moeda=EXCLUDED.moeda,
       fuso_horario=EXCLUDED.fuso_horario, cor_principal=EXCLUDED.cor_principal,
       agendamento_anonimo=EXCLUDED.agendamento_anonimo, lista_espera=EXCLUDED.lista_espera,
       cancelar_pelo_chat=EXCLUDED.cancelar_pelo_chat,
       antecedencia_cancelamento=EXCLUDED.antecedencia_cancelamento,
       antecedencia_minima_agendar=EXCLUDED.antecedencia_minima_agendar,
       periodo_maximo_agendar=EXCLUDED.periodo_maximo_agendar,
       texto_adicional=EXCLUDED.texto_adicional
     RETURNING *`,
    [barbearia_id, escala_horarios, moeda, fuso_horario, cor_principal,
     agendamento_anonimo, lista_espera, cancelar_pelo_chat, antecedencia_cancelamento,
     antecedencia_minima_agendar, periodo_maximo_agendar, texto_adicional]
  );
  return rows[0];
}

module.exports = { getConfiguracoes, upsertConfiguracoes };
