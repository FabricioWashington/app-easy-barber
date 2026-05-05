const { createClient } = require('@supabase/supabase-js');
const pool = require('../../utils/db');
const { AppError } = require('../../utils/errors');
const { seedBarbearia } = require('../subscription/seedService');

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

async function login(email, senha) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error || !data.session) {
    throw new AppError('Email ou senha inválidos', 401);
  }

  const { rows } = await pool.query(
    'SELECT id, barbearia_id, nome, perfil FROM usuarios WHERE id = $1 AND ativo = TRUE',
    [data.user.id]
  );

  if (!rows.length) {
    throw new AppError('Usuário não cadastrado no sistema', 401);
  }

  return { token: data.session.access_token, usuario: rows[0] };
}

async function register(nome, nomeBarbearia, email, senha, telefone) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password: senha,
    email_confirm: true,
  });

  if (error) {
    if (error.message.includes('already registered') || error.message.includes('already been registered')) {
      throw new AppError('Email já cadastrado', 409);
    }
    throw new AppError(error.message, 400);
  }

  const userId = data.user.id;
  const client = await pool.connect();
  let barbeariaId;

  try {
    await client.query('BEGIN');

    const { rows: [barbearia] } = await client.query(
      `INSERT INTO barbearias (nome) VALUES ($1) RETURNING id`,
      [nomeBarbearia]
    );

    await client.query(
      `INSERT INTO usuarios (id, barbearia_id, nome, perfil, telefone) VALUES ($1, $2, $3, 'ADMIN', $4)`,
      [userId, barbearia.id, nome, telefone || null]
    );

    await client.query('COMMIT');
    barbeariaId = barbearia.id;
  } catch (err) {
    await client.query('ROLLBACK');
    await supabase.auth.admin.deleteUser(userId);
    throw err;
  } finally {
    client.release();
  }

  seedBarbearia(barbeariaId).catch((err) =>
    console.error(`[seed] Erro ao popular barbearia ${barbeariaId}:`, err.message)
  );

  const { data: session, error: loginError } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (loginError || !session.session) {
    throw new AppError('Cadastro criado, mas erro ao fazer login automático', 500);
  }

  const { rows } = await pool.query(
    'SELECT id, barbearia_id, nome, perfil FROM usuarios WHERE id = $1',
    [userId]
  );

  return { token: session.session.access_token, usuario: rows[0] };
}

module.exports = { login, register };
