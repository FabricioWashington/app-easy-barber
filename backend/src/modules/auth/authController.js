const authService = require('./authService');

async function loginController(req, res, next) {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Email e senha são obrigatórios' });
    }
    const result = await authService.login(email, senha);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function registerController(req, res, next) {
  try {
    const { nome, nome_barbearia, email, senha, telefone } = req.body;
    if (!nome || !nome_barbearia || !email || !senha) {
      return res.status(400).json({ erro: 'Nome, nome da barbearia, email e senha são obrigatórios' });
    }
    if (senha.length < 6) {
      return res.status(400).json({ erro: 'A senha deve ter pelo menos 6 caracteres' });
    }
    const result = await authService.register(nome, nome_barbearia, email, senha, telefone);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { loginController, registerController };
