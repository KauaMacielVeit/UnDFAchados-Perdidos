/* ===========================
   CONFIGURAÇÕES GLOBAIS
   =========================== */

const CONFIG = {
  // API Configuration
  API_BASE_URL: window.location.hostname === 'localhost' 
    ? 'http://localhost:3000'
    : window.location.origin,
  
  // Timeouts (em milissegundos)
  REQUEST_TIMEOUT: 30000,
  DEBOUNCE_DELAY: 300,
  
  // Validações
  VALIDATION: {
    MIN_PASSWORD_LENGTH: 6,
    MAX_PASSWORD_LENGTH: 100,
    MIN_NAME_LENGTH: 3,
    MAX_NAME_LENGTH: 100,
    CPF_REGEX: /^\d{3}\.\d{3}\.\d{3}-\d{2}$/,
    EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    DATE_FORMAT: 'DD/MM/YYYY',
  },
  
  // Mensagens
  MESSAGES: {
    NETWORK_ERROR: 'Não foi possível conectar ao servidor. Verifique sua conexão.',
    GENERIC_ERROR: 'Ocorreu um erro inesperado. Tente novamente.',
    LOADING: 'Carregando...',
    SUCCESS: 'Operação realizada com sucesso!',
  },
  
  // Páginas
  PAGES: {
    HOME: 'index.html',
    LOGIN: 'TelaDeLogin.html',
    REGISTER: 'TelaDeCadastro.html',
    OBJECTS: 'ConfigurarTelaDeObjetosPerdidos.html',
    ADMIN: 'ConfigurarTelaDoAdmAprovarObjetos.html',
    EMAIL_CONFIRMATION: 'TelaDeCodigoNoEmailCadastrado.html',
    PASSWORD_RECOVERY: 'TelaDeRecuperacaoDeSenha.html',
    NEW_PASSWORD: 'TelaDeNovaSenha.html',
  },
  
  // Storage keys
  STORAGE_KEYS: {
    USER_NAME: 'nomeUsuario',
    USER_EMAIL: 'emailUsuario',
    USER_CPF: 'cpfUsuario',
    AUTH_TOKEN: 'authToken',
  },
};

// Tornar configuração imutável
Object.freeze(CONFIG);
Object.freeze(CONFIG.VALIDATION);
Object.freeze(CONFIG.MESSAGES);
Object.freeze(CONFIG.PAGES);
Object.freeze(CONFIG.STORAGE_KEYS);
