# UnDF Achados & Perdidos 🔍

Sistema web completo para gerenciamento de objetos perdidos e encontrados na Universidade do Distrito Federal (UnDF).

## 📋 Índice

- [Sobre](#sobre)
- [Funcionalidades](#funcionalidades)
- [Tecnologias](#tecnologias)
- [Pré-requisitos](#pré-requisitos)
- [Instalação](#instalação)
- [Configuração](#configuração)
- [Uso](#uso)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [API Endpoints](#api-endpoints)
- [Contribuindo](#contribuindo)
- [Licença](#licença)

## 🎯 Sobre

O **UnDF Achados & Perdidos** é uma plataforma desenvolvida para facilitar a recuperação de objetos perdidos no campus da UnDF. O sistema permite que usuários registrem objetos encontrados, busquem por itens perdidos e reivindiquem seus pertences de forma simples e eficiente.

### Principais características:

- ✅ Sistema de autenticação completo com verificação de email
- 🔐 Recuperação de senha segura
- 📸 Upload de fotos dos objetos encontrados
- 👥 Painel administrativo para moderação
- 📱 Interface responsiva e moderna
- 🔔 Notificações por email
- 🎨 Design profissional e intuitivo

## ⚡ Funcionalidades

### Para Usuários Comuns:
- Cadastro e login seguro
- Busca de objetos perdidos
- Registro de objetos encontrados com foto
- Reivindicação de objetos
- Perfil de usuário

### Para Administradores:
- Aprovação/rejeição de objetos registrados
- Gerenciamento de solicitações pendentes
- Exclusão de registros
- Visão geral de todas as atividades

## 🛠️ Tecnologias

### Frontend:
- **HTML5** - Estrutura semântica
- **CSS3** - Estilização moderna com variáveis CSS
- **JavaScript (ES6+)** - Lógica do cliente
- **Google Fonts (Inter)** - Tipografia profissional

### Backend:
- **Node.js** - Runtime JavaScript
- **Express.js** - Framework web
- **MySQL** - Banco de dados relacional
- **Bcrypt** - Criptografia de senhas
- **Nodemailer** - Envio de emails
- **Multer** - Upload de arquivos
- **dotenv** - Variáveis de ambiente

## 📦 Pré-requisitos

Antes de começar, certifique-se de ter instalado:

- [Node.js](https://nodejs.org/) (v14 ou superior)
- [MySQL](https://www.mysql.com/) (v8 ou superior)
- [Git](https://git-scm.com/)
- Um editor de código (recomendado: [VS Code](https://code.visualstudio.com/))

## 🚀 Instalação

### 1. Clone o repositório

```bash
git clone https://github.com/seu-usuario/undf-achados-perdidos.git
cd undf-achados-perdidos
```

### 2. Instale as dependências

```bash
npm install
```

### 3. Configure o banco de dados

Execute o script SQL para criar o banco de dados e as tabelas:

```bash
mysql -u root -p < undf_achados.sql
```

Ou crie manualmente o banco de dados:

```sql
CREATE DATABASE undf_achados;

USE undf_achados;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  senha VARCHAR(255) NOT NULL,
  cpf VARCHAR(14) UNIQUE NOT NULL,
  email_verificado BOOLEAN DEFAULT FALSE,
  token_verificacao VARCHAR(255),
  token_reset_senha VARCHAR(255),
  token_reset_expira DATETIME,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE objetos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT NOT NULL,
  local VARCHAR(255) NOT NULL,
  data DATE NOT NULL,
  foto_url VARCHAR(500),
  status ENUM('pendente', 'aprovado', 'rejeitado', 'reivindicado') DEFAULT 'pendente',
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### 4. Configure as variáveis de ambiente

Copie o arquivo `.env.example` para `.env`:

```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:

```env
# Banco de dados
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=sua_senha
DB_NAME=undf_achados
DB_PORT=3306

# Servidor
PORT=3000
NODE_ENV=development

# Email
EMAIL_SERVICE=gmail
EMAIL_USER=seu_email@gmail.com
EMAIL_PASSWORD=sua_senha_de_app

# Segurança
BCRYPT_ROUNDS=10

# URLs
APP_URL=http://localhost:3000
FRONTEND_URL=http://localhost:3000

# Admin
ADMIN_EMAIL=admin@undf.edu.br
```

### 5. Inicie o servidor

```bash
npm start
```

O servidor estará rodando em `http://localhost:3000`

## ⚙️ Configuração

### Configuração de Email

Para o envio de emails funcionar, você precisa:

1. Usar uma conta Gmail
2. Habilitar "Verificação em duas etapas"
3. Gerar uma "Senha de app" específica
4. Usar essa senha no arquivo `.env`

### Configuração de Upload

Por padrão, os uploads são salvos na pasta `uploads/`. Para alterar:

1. Edite o arquivo `Server.js`
2. Modifique a configuração do `multer`
3. Ajuste o limite de tamanho de arquivo (padrão: 5MB)

## 📖 Uso

### Acessando o Sistema

1. Abra o navegador e acesse `http://localhost:3000`
2. Clique em "Cadastrar" para criar uma nova conta
3. Verifique seu email e clique no link de verificação
4. Faça login com suas credenciais

### Registrando um Objeto Encontrado

1. Faça login no sistema
2. Clique em "Registrar Objeto"
3. Preencha os detalhes (nome, descrição, local, data)
4. Adicione uma foto (opcional)
5. Aguarde aprovação do administrador

### Buscando Objetos Perdidos

1. Acesse a página "Objetos Perdidos"
2. Use os filtros de busca
3. Clique em "Reivindicar" se encontrar seu objeto
4. Aguarde contato do administrador

### Painel Administrativo

Acesse com o email configurado como `ADMIN_EMAIL`:

1. Visualize objetos pendentes
2. Aprove ou rejeite registros
3. Gerencie solicitações de reivindicação
4. Delete registros inválidos

## 📁 Estrutura do Projeto

```
undf-achados-perdidos/
├── public/                    # Arquivos públicos
│   ├── css/                   # Estilos
│   │   ├── variables.css      # Variáveis CSS globais
│   │   ├── base.css           # Estilos base
│   │   ├── components.css     # Componentes reutilizáveis
│   │   └── responsive.css     # Responsividade
│   ├── js/                    # Scripts
│   │   ├── config.js          # Configurações globais
│   │   ├── utils.js           # Funções utilitárias
│   │   ├── api.js             # Chamadas à API
│   │   ├── ui.js              # Manipulação de UI
│   │   └── storage.js         # LocalStorage
│   ├── assets/                # Assets estáticos
│   │   └── images/            # Imagens
│   └── pages/                 # Páginas HTML (futuro)
├── uploads/                   # Uploads de usuários
├── config/                    # Configurações (futuro)
├── src/                       # Código fonte (futuro)
├── .env                       # Variáveis de ambiente (não commitado)
├── .env.example               # Exemplo de .env
├── .gitignore                 # Arquivos ignorados pelo Git
├── Server.js                  # Servidor principal
├── package.json               # Dependências do projeto
├── undf_achados.sql           # Script do banco de dados
└── README.md                  # Este arquivo

# Arquivos HTML (raiz - serão movidos para public/pages)
├── index.html
├── TelaDeLogin.html
├── TelaDeCadastro.html
├── ConfigurarTelaDeObjetosPerdidos.html
└── ... (outras páginas)
```

## 🔌 API Endpoints

### Autenticação

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/cadastro` | Cadastra novo usuário |
| POST | `/login` | Autentica usuário |
| GET | `/verificar-email` | Verifica email do usuário |
| POST | `/solicitar-recuperacao` | Solicita recuperação de senha |
| POST | `/redefinir-senha` | Redefine senha do usuário |

### Objetos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/registrar-objeto` | Registra novo objeto |
| GET | `/objetos-aprovados` | Lista objetos aprovados |
| GET | `/objetos-pendentes` | Lista objetos pendentes (admin) |
| PUT | `/objeto/:id` | Atualiza status do objeto (admin) |
| POST | `/objeto/:id/reivindicar` | Reivindica objeto |
| DELETE | `/objeto/:id` | Deleta objeto (admin) |

### Exemplos de Requisição

#### Cadastro de Usuário

```javascript
POST /cadastro
Content-Type: application/json

{
  "nome": "João Silva",
  "email": "joao@exemplo.com",
  "senha": "senha123",
  "cpf": "123.456.789-00"
}
```

#### Login

```javascript
POST /login
Content-Type: application/json

{
  "email": "joao@exemplo.com",
  "senha": "senha123"
}
```

#### Registrar Objeto

```javascript
POST /registrar-objeto
Content-Type: multipart/form-data

{
  "nome": "Carteira Preta",
  "descricao": "Carteira de couro preta encontrada no laboratório",
  "local": "Laboratório de Informática - Bloco A",
  "data": "15/12/2024",
  "foto-objeto": [arquivo de imagem]
}
```

## 🤝 Contribuindo

Contribuições são bem-vindas! Para contribuir:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

### Padrões de Código

- Use **ESLint** para linting
- Siga a convenção de nomenclatura **camelCase** para JavaScript
- Use **comentários descritivos** para código complexo
- Teste suas alterações antes de commitar
- Escreva mensagens de commit claras e descritivas

## 📝 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👥 Autores

- **Equipe UnDF Achados & Perdidos**

## 📞 Contato

- Email: undfachadosperdidos@gmail.com
- Documentação: [Google Docs](https://docs.google.com/document/d/1BJTsCZmBfe8AteAMTXm4hiwBedsFMEDZygs51bfe5H0/edit)

## 🙏 Agradecimentos

- Universidade do Distrito Federal (UnDF)
- Comunidade acadêmica
- Todos os contribuidores

---

⭐ Se este projeto foi útil para você, considere dar uma estrela no repositório!
