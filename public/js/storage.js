/* ===========================
   MÓDULO DE ARMAZENAMENTO
   =========================== */

const Storage = {
  /**
   * Salva item no localStorage
   * @param {string} key
   * @param {any} value
   */
  set(key, value) {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
    } catch (error) {
      console.error('Erro ao salvar no localStorage:', error);
    }
  },

  /**
   * Obtém item do localStorage
   * @param {string} key
   * @returns {any}
   */
  get(key) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error('Erro ao ler do localStorage:', error);
      return null;
    }
  },

  /**
   * Remove item do localStorage
   * @param {string} key
   */
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (error) {
      console.error('Erro ao remover do localStorage:', error);
    }
  },

  /**
   * Limpa todo o localStorage
   */
  clear() {
    try {
      localStorage.clear();
    } catch (error) {
      console.error('Erro ao limpar localStorage:', error);
    }
  },

  /**
   * Salva dados do usuário
   * @param {Object} userData - { nome, email, cpf }
   */
  saveUserData(userData) {
    this.set(CONFIG.STORAGE_KEYS.USER_NAME, userData.nome);
    this.set(CONFIG.STORAGE_KEYS.USER_EMAIL, userData.email);
    this.set(CONFIG.STORAGE_KEYS.USER_CPF, userData.cpf || '000.000.000-00');
  },

  /**
   * Obtém dados do usuário
   * @returns {Object|null}
   */
  getUserData() {
    const nome = this.get(CONFIG.STORAGE_KEYS.USER_NAME);
    const email = this.get(CONFIG.STORAGE_KEYS.USER_EMAIL);
    const cpf = this.get(CONFIG.STORAGE_KEYS.USER_CPF);
    
    if (!nome || !email) return null;
    
    return { nome, email, cpf };
  },

  /**
   * Remove dados do usuário (logout)
   */
  clearUserData() {
    this.remove(CONFIG.STORAGE_KEYS.USER_NAME);
    this.remove(CONFIG.STORAGE_KEYS.USER_EMAIL);
    this.remove(CONFIG.STORAGE_KEYS.USER_CPF);
    this.remove(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  },

  /**
   * Verifica se usuário está logado
   * @returns {boolean}
   */
  isLoggedIn() {
    return !!this.getUserData();
  },

  /**
   * Redireciona para login se não estiver logado
   */
  requireAuth() {
    if (!this.isLoggedIn()) {
      window.location.href = CONFIG.PAGES.LOGIN;
    }
  },

  /**
   * Salva token de autenticação
   * @param {string} token
   */
  saveAuthToken(token) {
    this.set(CONFIG.STORAGE_KEYS.AUTH_TOKEN, token);
  },

  /**
   * Obtém token de autenticação
   * @returns {string|null}
   */
  getAuthToken() {
    return this.get(CONFIG.STORAGE_KEYS.AUTH_TOKEN);
  },
};

// Tornar Storage imutável
Object.freeze(Storage);
