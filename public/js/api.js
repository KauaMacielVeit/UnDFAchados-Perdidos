/* ===========================
   MÓDULO DE API
   =========================== */

const API = {
  /**
   * Realiza requisição HTTP
   * @param {string} endpoint
   * @param {Object} options
   * @returns {Promise<Object>}
   */
  async request(endpoint, options = {}) {
    const url = `${CONFIG.API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), CONFIG.REQUEST_TIMEOUT);
      
      const response = await fetch(url, {
        ...config,
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);

      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          message: data.message || CONFIG.MESSAGES.GENERIC_ERROR,
          data: data,
        };
      }

      return data;
    } catch (error) {
      if (error.name === 'AbortError') {
        throw { message: 'Requisição excedeu o tempo limite.' };
      }
      
      if (!navigator.onLine) {
        throw { message: 'Sem conexão com a internet.' };
      }

      throw error.message ? error : { message: CONFIG.MESSAGES.NETWORK_ERROR };
    }
  },

  /**
   * Cadastra novo usuário
   * @param {Object} userData - { nome, email, senha, cpf }
   * @returns {Promise<Object>}
   */
  async cadastrar(userData) {
    return await this.request('/cadastro', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  },

  /**
   * Realiza login
   * @param {Object} credentials - { email, senha }
   * @returns {Promise<Object>}
   */
  async login(credentials) {
    return await this.request('/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  /**
   * Solicita recuperação de senha
   * @param {string} email
   * @returns {Promise<Object>}
   */
  async solicitarRecuperacao(email) {
    return await this.request('/solicitar-recuperacao', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
  },

  /**
   * Redefine senha
   * @param {Object} data - { token, novaSenha }
   * @returns {Promise<Object>}
   */
  async redefinirSenha(data) {
    return await this.request('/redefinir-senha', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  /**
   * Registra novo objeto
   * @param {FormData} formData
   * @returns {Promise<Object>}
   */
  async registrarObjeto(formData) {
    const url = `${CONFIG.API_BASE_URL}/registrar-objeto`;
    
    try {
      const response = await fetch(url, {
        method: 'POST',
        body: formData, // FormData não precisa de Content-Type
      });

      const data = await response.json();

      if (!response.ok) {
        throw {
          status: response.status,
          message: data.message || CONFIG.MESSAGES.GENERIC_ERROR,
        };
      }

      return data;
    } catch (error) {
      throw error.message ? error : { message: CONFIG.MESSAGES.NETWORK_ERROR };
    }
  },

  /**
   * Lista objetos pendentes (Admin)
   * @returns {Promise<Array>}
   */
  async listarObjetosPendentes() {
    return await this.request('/objetos-pendentes');
  },

  /**
   * Lista objetos aprovados
   * @returns {Promise<Array>}
   */
  async listarObjetosAprovados() {
    return await this.request('/objetos-aprovados');
  },

  /**
   * Atualiza status do objeto
   * @param {number} id
   * @param {string} status - 'aprovado' ou 'rejeitado'
   * @returns {Promise<Object>}
   */
  async atualizarStatusObjeto(id, status) {
    return await this.request(`/objeto/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  /**
   * Reivindica objeto
   * @param {number} id
   * @returns {Promise<Object>}
   */
  async reivindicarObjeto(id) {
    return await this.request(`/objeto/${id}/reivindicar`, {
      method: 'POST',
    });
  },

  /**
   * Deleta objeto (Admin)
   * @param {number} id
   * @returns {Promise<Object>}
   */
  async deletarObjeto(id) {
    return await this.request(`/objeto/${id}`, {
      method: 'DELETE',
    });
  },
};

// Tornar API imutável
Object.freeze(API);
