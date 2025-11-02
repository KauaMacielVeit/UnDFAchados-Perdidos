const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const nodemailer = require('nodemailer');
const crypto = require('crypto');
const multer = require('multer'); // Importar multer
const path = require('path');     // Importar path

const app = express();

// SERVE ARQUIVOS ESTÁTICOS DA PASTA RAIZ (incluindo .html)
app.use(express.static('.'));

// NOVO: SERVIR ARQUIVOS DA PASTA 'uploads'
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use(cors());
app.use(bodyParser.json());

// =================== CONFIGURAÇÃO DO MYSQL ===================
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root',
  database: 'undf_achados',
  port: 3306
});

db.connect(err => {
  if (err) throw err;
  console.log('✅ Conectado ao MySQL');
});

// =================== CONFIGURAÇÃO DO NODEMAILER ===================
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "undfachadosperdidos@gmail.com",
    pass: "wfeztugunionedhx"
  }
});

// =================== CONFIGURAÇÃO DO MULTER (UPLOAD) ===================
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // Pasta onde as imagens serão salvas
  },
  filename: function (req, file, cb) {
    // Garante um nome de arquivo único (data + extensão original)
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });


// =================== ROTA DE CADASTRO ===================
app.post('/cadastro', async (req, res) => {
  const { nome, email, senha } = req.body;
  
  if (!nome || !email || !senha) {
    return res.status(400).send({ message: 'Todos os campos são obrigatórios.' });
  }

  const senhaCriptografada = await bcrypt.hash(senha, 10);
  const token = crypto.randomBytes(32).toString('hex');

  db.query(
    'INSERT INTO usuarios (nome, email, senha, token_verificacao) VALUES (?, ?, ?, ?)',
    [nome, email, senhaCriptografada, token],
    async (err) => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).send({ message: 'E-mail já cadastrado' });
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
            <a href="http://localhost:3000/verificar-email?token=${token}"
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

// =================== ROTA DE VERIFICAÇÃO (ATUALIZADA) ===================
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
      // REDIRECIONA PARA A PÁGINA DE SUCESSO
      return res.redirect('/TelaDeEmailConfirmadoComSucesso.html');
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

    const isAdmin = email === 'admundfachadosperdidos@gmail.com';

    res.status(200).send({
      message: 'Login bem-sucedido!',
      nome: usuario.nome,
      email: usuario.email,
      isAdmin: isAdmin
    });
  });
});

// =========================================================================
// =================== NOVAS ROTAS DE RECUPERAÇÃO DE SENHA ===================
// =========================================================================

// =================== ROTA PARA SOLICITAR RECUPERAÇÃO DE SENHA ===================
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

        // IMPORTANTE: Por segurança, nunca confirme se o e-mail existe ou não.
        if (results.length === 0) {
            return res.status(200).send({ message: 'Se o e-mail estiver cadastrado, um link de recuperação será enviado.' });
        }

        const usuario = results[0];

        if (!usuario.email_verificado) {
             return res.status(200).send({ message: 'Se o e-mail estiver cadastrado, um link de recuperação será enviado.' });
        }

        // 1. Gerar Token e Data de Expiração (1 hora)
        const token = crypto.randomBytes(32).toString('hex');
        const expira = new Date(Date.now() + 3600000); // 1 hora a partir de agora

        // 2. Salvar o token no banco de dados
        db.query(
            'UPDATE usuarios SET token_reset_senha = ?, token_reset_expira = ? WHERE id = ?',
            [token, expira, usuario.id],
            async (err) => {
                if (err) {
                    console.error(err);
                    return res.status(500).send({ message: 'Erro ao salvar token de recuperação.' });
                }

                // 3. Criar o e-mail
                const mailOptions = {
                    from: '"UnDF Achados & Perdidos" <undfachadosperdidos@gmail.com>',
                    to: usuario.email,
                    subject: 'Recuperação de Senha – UnDF Achados & Perdidos',
                    html: `
                        <p>Prezado(a) ${usuario.nome},</p>
                        <p>Recebemos uma solicitação para redefinir sua senha. Se foi você, clique no botão abaixo para criar uma nova senha:</p>
                        <div style="text-align: left; margin: 24px 0;">
                            <a href="http://localhost:3000/TelaDeNovaSenha.html?token=${token}"
                               style="display: inline-block; padding: 12px 28px; background-color: #6C4AB6; color: white; text-decoration: none; border-radius: 8px; font-weight: bold; font-family: Arial, sans-serif; font-size: 16px;">
                                Redefinir minha senha
                            </a>
                        </div>
                        <p>Este link é válido por <strong>1 hora</strong>. Se você não solicitou esta alteração, por favor, ignore este e-mail.</p>
                        <p>Atenciosamente,<br>
                        <strong>Equipe UnDF Achados & Perdidos</strong></p>
                    `
                };

                // 4. Enviar o e-mail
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

// =================== ROTA PARA REDEFINIR A SENHA ===================
app.post('/redefinir-senha', async (req, res) => {
    const { token, novaSenha } = req.body;

    if (!token || !novaSenha) {
        return res.status(400).send({ message: 'Token e nova senha são obrigatórios.' });
    }

    // 1. Validar o token e se não está expirado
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
            
            // 2. Criptografar a nova senha
            const senhaCriptografada = await bcrypt.hash(novaSenha, 10);

            // 3. Atualizar a senha e limpar os campos de token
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
// =========================================================================
// =================== FIM DAS ROTAS DE RECUPERAÇÃO ========================
// =========================================================================


// =================== ROTAS PARA OBJETOS ===================
app.post('/registrar-objeto', upload.single('foto-objeto'), (req, res) => {
  const { nome, descricao, local, data } = req.body;

  let fotoUrl = null;
  if (req.file) {
    fotoUrl = `http://localhost:3000/uploads/${req.file.filename}`;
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

// =================== INICIAR SERVIDOR ===================
app.listen(3000, () => {
  console.log('🚀 Servidor rodando em http://localhost:3000');
});