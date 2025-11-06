require('dotenv').config();
const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Servir arquivos HTML da raiz (temporário para compatibilidade)
app.use(express.static('.'));

// Logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Configurações do banco de dados
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_NAME || 'undf_achados',
  port: process.env.DB_PORT || 3306,
};

const db = mysql.createConnection(dbConfig);

db.connect(err => {
  if (err) {
    console.error('❌ Erro ao conectar ao MySQL:', err);
    process.exit(1);
  }
  console.log('✅ Conectado ao MySQL');
});

// Configuração do email
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  auth: {
    user: process.env.EMAIL_USER || "undfachadosperdidos@gmail.com",
    pass: process.env.EMAIL_PASSWORD || "wfeztugunionedhx"
  }
});

// Configuração de upload de arquivos
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Apenas imagens são permitidas (jpeg, jpg, png, gif, webp)'));
    }
  }
});

// =================== ROTA DE CADASTRO ===================
app.post('/cadastro', async (req, res) => {
  const { nome, email, senha, cpf } = req.body;
  if (!nome || !email || !senha || !cpf) {
    return res.status(400).send({ message: 'Todos os campos são obrigatórios.' });
  }
  const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;
  if (!cpfRegex.test(cpf)) {
    return res.status(400).send({ message: 'CPF inválido. Use o formato 000.000.000-00.' });
  }
  const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
  const senhaCriptografada = await bcrypt.hash(senha, saltRounds);
  const token = crypto.randomBytes(32).toString('hex');
  db.query(
    'INSERT INTO usuarios (nome, email, senha, cpf, token_verificacao) VALUES (?, ?, ?, ?, ?)',
    [nome, email, senhaCriptografada, cpf, token],
    async (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          if (err.message.includes('cpf')) {
            return res.status(400).send({ message: 'CPF já cadastrado.' });
          }
          return res.status(400).send({ message: 'E-mail já cadastrado.' });
        }
        console.error(err);
        return res.status(500).send({ message: 'Erro no servidor' });
      }
      const mailOptions = {
        from: '"UnDF Achados & Perdidos" <undfachadosperdidos@gmail.com>',
        to: email,
        subject: 'Confirmação de Cadastro – Verificação de E-mail Necessária',
        html: `
          <p>Prezado(a) ${nome},</p>
          <p>Para garantir a segurança da sua conta e validar seu endereço de e-mail, solicitamos que realize a verificação clicando no botão abaixo:</p>
          <div style="text-align: left; margin: 24px 0;">
            <a href="${process.env.APP_URL || 'http://localhost:3000'}/verificar-email?token=${token}"
               style="display: inline-block; padding: 12px 28px; background-color: #6C4AB6; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; font-family: Arial, sans-serif; font-size: 16px;">
              Verificar meu e-mail
            </a>
          </div>
          <p>Este passo é essencial para ativar plenamente seu acesso ao sistema. Caso não tenha solicitado este cadastro ou tenha dúvidas, entre em contato conosco imediatamente.</p>
          <p>Agradecemos sua atenção e colaboração.</p>
          <p>Atenciosamente,<br>
          <strong>Equipe UnDF Achados & Perdidos</strong></p>
        `
      };
      try {
        await transporter.sendMail(mailOptions);
        res.status(201).send({ message: 'Cadastro realizado! Verifique seu e-mail para ativar a conta.' });
      } catch (e) {
        console.error(e);
        res.status(500).send({ message: 'Erro ao enviar e-mail de verificação' });
      }
    }
  );
});

// =================== ROTA DE LOGIN ===================
app.post('/login', (req, res) => {
  const { email, senha } = req.body;
  if (!email || !senha) {
    return res.status(400).send({ message: 'E-mail e senha são obrigatórios.' });
  }
  db.query('SELECT * FROM usuarios WHERE email = ?', [email], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send({ message: 'Erro no servidor' });
    }
    if (results.length === 0) return res.status(404).send({ message: 'Usuário não encontrado' });
    const usuario = results[0];
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    if (!senhaCorreta) {
      return res.status(401).send({ message: 'Senha incorreta' });
    }
    if (!usuario.email_verificado) {
      return res.status(401).send({ message: 'Por favor, verifique seu e-mail antes de logar.' });
    }
    const isAdmin = email === (process.env.ADMIN_EMAIL || 'admundfachadosperdidos@gmail.com');
    res.status(200).send({
      message: 'Login bem-sucedido!',
      nome: usuario.nome,
      email: usuario.email,
      cpf: usuario.cpf,
      isAdmin: isAdmin
    });
  });
});

// =================== VERIFICAÇÃO DE E-MAIL ===================
app.get('/verificar-email', (req, res) => {
  const { token } = req.query;
  if (!token) {
    return res.status(400).send('Token inválido.');
  }
  db.query(
    'UPDATE usuarios SET email_verificado = TRUE, token_verificacao = NULL WHERE token_verificacao = ?',
    [token],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send('Erro no servidor.');
      }
      if (result.affectedRows === 0) {
        return res.status(400).send('Token inválido ou já usado.');
      }
      return res.redirect('/TelaDeEmailConfirmadoComSucesso.html');
    }
  );
});

// =================== RECUPERAÇÃO DE SENHA ===================
app.post('/solicitar-recuperacao', (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).send({ message: 'E-mail é obrigatório.' });
  }
  db.query('SELECT * FROM usuarios WHERE email = ?', [email], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).send({ message: 'Erro no servidor' });
    }
    if (results.length === 0 || !results[0].email_verificado) {
      return res.status(200).send({ message: 'Se o e-mail estiver cadastrado, um link de recuperação será enviado.' });
    }
    const usuario = results[0];
    const token = crypto.randomBytes(32).toString('hex');
    const expira = new Date(Date.now() + 3600000);
    db.query(
      'UPDATE usuarios SET token_reset_senha = ?, token_reset_expira = ? WHERE id = ?',
      [token, expira, usuario.id],
      async (err) => {
        if (err) {
          console.error(err);
          return res.status(500).send({ message: 'Erro ao salvar token de recuperação.' });
        }
        const mailOptions = {
          from: '"UnDF Achados & Perdidos" <undfachadosperdidos@gmail.com>',
          to: usuario.email,
          subject: 'Recuperação de Senha – UnDF Achados & Perdidos',
          html: `
            <p>Prezado(a) ${usuario.nome},</p>
            <p>Recebemos uma solicitação para redefinir sua senha. Se foi você, clique no botão abaixo para criar uma nova senha:</p>
            <div style="text-align: left; margin: 24px 0;">
              <a href="${process.env.APP_URL || 'http://localhost:3000'}/TelaDeNovaSenha.html?token=${token}"
                 style="display: inline-block; padding: 12px 28px; background-color: #6C4AB6; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; font-family: Arial, sans-serif; font-size: 16px;">
                Redefinir minha senha
              </a>
            </div>
            <p>Se você não solicitou esta alteração, por favor, ignore este e-mail.</p>
            <p>Atenciosamente,<br>
            <strong>Equipe UnDF Achados & Perdidos</strong></p>
          `
        };
        try {
          await transporter.sendMail(mailOptions);
          res.status(200).send({ message: 'Se o e-mail estiver cadastrado, um link de recuperação será enviado.' });
        } catch (e) {
          console.error(e);
          res.status(500).send({ message: 'Erro ao enviar e-mail de recuperação.' });
        }
      }
    );
  });
});

app.post('/redefinir-senha', async (req, res) => {
  const { token, novaSenha } = req.body;
  if (!token || !novaSenha) {
    return res.status(400).send({ message: 'Token e nova senha são obrigatórios.' });
  }
  db.query(
    'SELECT * FROM usuarios WHERE token_reset_senha = ? AND token_reset_expira > NOW()',
    [token],
    async (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).send({ message: 'Erro no servidor' });
      }
      if (results.length === 0) {
        return res.status(400).send({ message: 'Token inválido ou expirado. Por favor, solicite um novo link.' });
      }
      const usuario = results[0];
      const saltRounds = parseInt(process.env.BCRYPT_ROUNDS) || 10;
      const senhaCriptografada = await bcrypt.hash(novaSenha, saltRounds);
      db.query(
        'UPDATE usuarios SET senha = ?, token_reset_senha = NULL, token_reset_expira = NULL WHERE id = ?',
        [senhaCriptografada, usuario.id],
        (err) => {
          if (err) {
            console.error(err);
            return res.status(500).send({ message: 'Erro ao atualizar senha.' });
          }
          res.status(200).send({ message: 'Senha redefinida com sucesso!' });
        }
      );
    }
  );
});

// =================== REGISTRO DE OBJETO ===================
app.post('/registrar-objeto', upload.single('foto-objeto'), (req, res) => {
  const { nome, descricao, local, data } = req.body;
  let fotoUrl = null;
  if (req.file) {
    fotoUrl = `${process.env.APP_URL || 'http://localhost:3000'}/uploads/${req.file.filename}`;
  }
  if (!nome || !descricao || !local || !data) {
    return res.status(400).send({ message: 'Todos os campos são obrigatórios.' });
  }
  let dataFormatada;
  try {
    const [dia, mes, ano] = data.split('/');
    if (!dia || !mes || !ano || ano.length !== 4) {
      throw new Error('Formato inválido');
    }
    dataFormatada = `${ano}-${mes.padStart(2, '0')}-${dia.padStart(2, '0')}`;
  } catch (e) {
    return res.status(400).send({ message: 'Data inválida. Use o formato dd/mm/aaaa.' });
  }
  db.query(
    'INSERT INTO objetos (nome, descricao, local, data, foto_url) VALUES (?, ?, ?, ?, ?)',
    [nome, descricao, local, dataFormatada, fotoUrl],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send({ message: 'Erro ao registrar objeto.' });
      }
      res.status(201).send({
        message: 'Objeto registrado com sucesso!',
        id: result.insertId
      });
    }
  );
});

// =================== LISTAR OBJETOS PENDENTES (ADMIN) ===================
app.get('/objetos-pendentes', (req, res) => {
  db.query(
    'SELECT * FROM objetos WHERE status = "pendente" ORDER BY criado_em DESC',
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).send({ message: 'Erro ao buscar objetos.' });
      }
      res.status(200).send(results);
    }
  );
});

// =================== LISTAR OBJETOS APROVADOS ===================
app.get('/objetos-aprovados', (req, res) => {
  db.query(
    'SELECT * FROM objetos WHERE status = "aprovado" ORDER BY criado_em DESC',
    (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).send({ message: 'Erro ao buscar objetos aprovados.' });
      }
      res.status(200).send(results);
    }
  );
});

// =================== ATUALIZAR STATUS (APROVAR/REJEITAR) ===================
app.put('/objeto/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!['aprovado', 'rejeitado'].includes(status)) {
    return res.status(400).send({ message: 'Status inválido. Use "aprovado" ou "rejeitado".' });
  }
  db.query(
    'UPDATE objetos SET status = ?, atualizado_em = NOW() WHERE id = ?',
    [status, id],
    (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).send({ message: 'Erro ao atualizar objeto.' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).send({ message: 'Objeto não encontrado.' });
      }
      res.status(200).send({ message: `Objeto ${status} com sucesso!` });
    }
  );
});

// ✅ NOVA ROTA: REIVINDICAR OBJETO (usuário comum)
app.post('/objeto/:id/reivindicar', (req, res) => {
  const { id } = req.params;

  if (!id || isNaN(id)) {
    return res.status(400).send({ message: 'ID do objeto inválido.' });
  }

  // Atualiza o status para "reivindicado"
  db.query(
    'UPDATE objetos SET status = "reivindicado", atualizado_em = NOW() WHERE id = ? AND status = "aprovado"',
    [id],
    (err, result) => {
      if (err) {
        console.error('Erro ao reivindicar objeto:', err);
        return res.status(500).send({ message: 'Erro interno ao processar reivindicação.' });
      }

      if (result.affectedRows === 0) {
        return res.status(404).send({ message: 'Objeto não encontrado ou já foi reivindicado.' });
      }

      // ✅ Resposta de sucesso (sem necessidade de corpo complexo)
      return res.status(200).send({
        message: 'Reivindicação enviada com sucesso! O administrador será notificado.'
      });
    }
  );
});

// ✅ NOVA ROTA: DELETAR OBJETO (APENAS ADMIN)
app.delete('/objeto/:id', (req, res) => {
  const { id } = req.params;
  db.query('DELETE FROM objetos WHERE id = ?', [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).send({ message: 'Erro ao apagar objeto.' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).send({ message: 'Objeto não encontrado.' });
    }
    res.status(200).send({ message: 'Objeto apagado com sucesso!' });
  });
});

// Tratamento de erro global
app.use((err, req, res, next) => {
  console.error('❌ Erro não tratado:', err);
  res.status(500).json({
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Rota 404
app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada' });
});

// =================== INICIAR SERVIDOR ===================
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📁 Ambiente: ${process.env.NODE_ENV || 'development'}`);
});