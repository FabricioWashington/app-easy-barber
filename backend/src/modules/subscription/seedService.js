const pool = require('../../utils/db');

async function seedBarbearia(barbearia_id) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const servicos = [
      { nome: 'Corte Masculino', duracao_min: 30, preco: 30.00 },
      { nome: 'Barba', duracao_min: 20, preco: 20.00 },
      { nome: 'Corte + Barba', duracao_min: 45, preco: 45.00 },
      { nome: 'Sobrancelha', duracao_min: 10, preco: 10.00 },
      { nome: 'Corte Infantil', duracao_min: 30, preco: 25.00 },
    ];

    for (const s of servicos) {
      await client.query(
        `INSERT INTO servicos (barbearia_id, nome, duracao_min, preco) VALUES ($1, $2, $3, $4)`,
        [barbearia_id, s.nome, s.duracao_min, s.preco]
      );
    }

    for (let dia = 1; dia <= 5; dia++) {
      await client.query(
        `INSERT INTO horarios_funcionamento
         (barbearia_id, dia_semana, abertura, fechamento, almoco_inicio, almoco_fim)
         VALUES ($1, $2, '08:00', '18:00', '12:00', '13:00')`,
        [barbearia_id, dia]
      );
    }

    await client.query(
      `INSERT INTO horarios_funcionamento (barbearia_id, dia_semana, abertura, fechamento)
       VALUES ($1, 6, '08:00', '13:00')`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO horarios_funcionamento (barbearia_id, dia_semana) VALUES ($1, 0)`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO clientes (barbearia_id, nome) VALUES ($1, 'Cliente Teste')`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO subscriptions (barbearia_id) VALUES ($1)`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO configuracoes (barbearia_id) VALUES ($1) ON CONFLICT DO NOTHING`,
      [barbearia_id]
    );

    await client.query(
      `INSERT INTO mensagens_manuais (barbearia_id,
        lembrete, confirmacao, cancelamento, remarketing, link_agendamento, fila_espera)
       VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT DO NOTHING`,
      [
        barbearia_id,
        'Olá, {nome_cliente} tudo bem?\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\n*{servicos}* - {valor_servicos}*',
        '*Agendamento realizado com sucesso pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* está confirmado!\n\nEm caso de dúvidas, responda a essa mensagem!',
        '*Agendamento cancelado pelo estabelecimento!*\n\nOlá {nome_cliente}, tudo bem?\n\nSeu horário *{data_agendamento} às {hora_agendamento}* foi cancelado!\n\nEm caso de dúvidas, responda a essa mensagem!',
        'Olá, {nome_cliente}! Sentimos sua falta. Que tal uma nova experiência conosco?\nConfira nossos serviços atualizados e agende sua visita:\n\n{link_agendamento}\n\nEsperamos você!',
        'Olá, tudo bem?\n\nSe deseja *agendar algum de nossos serviços* use nosso novo assistente pessoal abaixo, é rápido e fácil.\n\n✅ {link_agendamento}\n\nAguardo você aqui na(o) {nome_estabelecimento} 👊👊',
        'Olá, {nome_cliente}! O espaço na nossa agenda foi liberado e você pode agendar seu horário agora mesmo.\n\nClique no link para garantir seu atendimento:\n{link_agendamento}\n\nEstamos ansiosos para recebê-lo!'
      ]
    );

    const barbRes = await client.query(`SELECT nome FROM barbearias WHERE id=$1`, [barbearia_id]);
    const nomeBarbearia = barbRes.rows[0]?.nome || 'barbearia';
    const slugBase = nomeBarbearia.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
    await client.query(
      `INSERT INTO links_agendamento (barbearia_id, slug, online) VALUES ($1,$2,TRUE) ON CONFLICT DO NOTHING`,
      [barbearia_id, slugBase]
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { seedBarbearia };
