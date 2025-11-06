/* ===========================
   UTILITÁRIOS GERAIS
   =========================== */

const Utils = {
  /**
   * Formata CPF adicionando pontos e hífen
   * @param {string} cpf - CPF sem formatação
   * @returns {string} CPF formatado
   */
  formatCPF(cpf) {
    cpf = cpf.replace(/\D/g, '');
    if (cpf.length > 11) cpf = cpf.slice(0, 11);
    
    if (cpf.length <= 3) return cpf;
    if (cpf.length <= 6) return `${cpf.slice(0, 3)}.${cpf.slice(3)}`;
    if (cpf.length <= 9) return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6)}`;
    return `${cpf.slice(0, 3)}.${cpf.slice(3, 6)}.${cpf.slice(6, 9)}-${cpf.slice(9, 11)}`;
  },

  /**
   * Valida formato de CPF
   * @param {string} cpf - CPF formatado
   * @returns {boolean}
   */
  validateCPF(cpf) {
    return CONFIG.VALIDATION.CPF_REGEX.test(cpf);
  },

  /**
   * Valida formato de email
   * @param {string} email
   * @returns {boolean}
   */
  validateEmail(email) {
    return CONFIG.VALIDATION.EMAIL_REGEX.test(email);
  },

  /**
   * Formata data de YYYY-MM-DD para DD/MM/YYYY
   * @param {string} dateString - Data no formato ISO
   * @returns {string} Data formatada
   */
  formatDate(dateString) {
    if (!dateString) return '';
    const [year, month, day] = dateString.split('-');
    return `${day}/${month}/${year}`;
  },

  /**
   * Converte data de DD/MM/YYYY para YYYY-MM-DD
   * @param {string} dateString - Data formatada
   * @returns {string} Data no formato ISO
   */
  parseDate(dateString) {
    const [day, month, year] = dateString.split('/');
    if (!day || !month || !year || year.length !== 4) {
      throw new Error('Data inválida. Use o formato DD/MM/YYYY.');
    }
    return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
  },

  /**
   * Debounce function para limitar execuções
   * @param {Function} func - Função a ser executada
   * @param {number} delay - Delay em milissegundos
   * @returns {Function}
   */
  debounce(func, delay = CONFIG.DEBOUNCE_DELAY) {
    let timeoutId;
    return function (...args) {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  },

  /**
   * Sanitiza string removendo caracteres especiais
   * @param {string} str
   * @returns {string}
   */
  sanitizeString(str) {
    if (!str) return '';
    return str.replace(/[<>'"]/g, '');
  },

  /**
   * Trunca texto com reticências
   * @param {string} text
   * @param {number} maxLength
   * @returns {string}
   */
  truncateText(text, maxLength = 100) {
    if (!text || text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  },

  /**
   * Copia texto para área de transferência
   * @param {string} text
   * @returns {Promise<boolean>}
   */
  async copyToClipboard(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.error('Erro ao copiar:', err);
      return false;
    }
  },

  /**
   * Gera ID único
   * @returns {string}
   */
  generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  },

  /**
   * Verifica se usuário está em dispositivo móvel
   * @returns {boolean}
   */
  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  },

  /**
   * Scroll suave para elemento
   * @param {string} elementId
   */
  smoothScrollTo(elementId) {
    const element = document.getElementById(elementId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  },

  /**
   * Obtém parâmetros da URL
   * @returns {Object}
   */
  getUrlParams() {
    const params = {};
    const searchParams = new URLSearchParams(window.location.search);
    for (const [key, value] of searchParams) {
      params[key] = value;
    }
    return params;
  },

  /**
   * Formata tamanho de arquivo
   * @param {number} bytes
   * @returns {string}
   */
  formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  },
};

// Tornar utilitários imutável
Object.freeze(Utils);
