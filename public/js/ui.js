/* ===========================
   MÓDULO DE INTERFACE
   =========================== */

const UI = {
  /**
   * Mostra mensagem de erro
   * @param {string} message
   * @param {HTMLElement} container
   */
  showError(message, container) {
    this.hideError(container);
    
    const errorDiv = document.createElement('div');
    errorDiv.className = 'alert alert-error';
    errorDiv.id = 'error-message';
    errorDiv.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"/>
      </svg>
      <span>${message}</span>
    `;
    container.appendChild(errorDiv);
    
    // Auto-remover após 5 segundos
    setTimeout(() => this.hideError(container), 5000);
  },

  /**
   * Esconde mensagem de erro
   * @param {HTMLElement} container
   */
  hideError(container) {
    const errorDiv = container.querySelector('#error-message');
    if (errorDiv) errorDiv.remove();
  },

  /**
   * Mostra mensagem de sucesso
   * @param {string} message
   * @param {HTMLElement} container
   */
  showSuccess(message, container) {
    this.hideSuccess(container);
    
    const successDiv = document.createElement('div');
    successDiv.className = 'alert alert-success';
    successDiv.id = 'success-message';
    successDiv.innerHTML = `
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
      </svg>
      <span>${message}</span>
    `;
    container.appendChild(successDiv);
    
    // Auto-remover após 5 segundos
    setTimeout(() => this.hideSuccess(container), 5000);
  },

  /**
   * Esconde mensagem de sucesso
   * @param {HTMLElement} container
   */
  hideSuccess(container) {
    const successDiv = container.querySelector('#success-message');
    if (successDiv) successDiv.remove();
  },

  /**
   * Mostra loading no botão
   * @param {HTMLButtonElement} button
   * @param {string} loadingText
   * @returns {Function} restore - Função para restaurar estado original
   */
  showButtonLoading(button, loadingText = CONFIG.MESSAGES.LOADING) {
    const originalText = button.innerHTML;
    const originalDisabled = button.disabled;
    
    button.disabled = true;
    button.innerHTML = `
      <span class="spinner"></span>
      <span style="margin-left: 8px;">${loadingText}</span>
    `;
    
    // Retorna função para restaurar estado original
    return () => {
      button.innerHTML = originalText;
      button.disabled = originalDisabled;
    };
  },

  /**
   * Mostra spinner de loading na página
   * @param {HTMLElement} container
   */
  showPageLoading(container) {
    const loadingDiv = document.createElement('div');
    loadingDiv.id = 'page-loading';
    loadingDiv.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 10001;
    `;
    loadingDiv.innerHTML = `
      <div style="text-align: center;">
        <div class="spinner" style="width: 40px; height: 40px; border-width: 4px; border-color: var(--roxo-principal); border-top-color: transparent;"></div>
        <p style="margin-top: 16px; color: var(--texto-secundario);">${CONFIG.MESSAGES.LOADING}</p>
      </div>
    `;
    container.appendChild(loadingDiv);
  },

  /**
   * Esconde loading da página
   * @param {HTMLElement} container
   */
  hidePageLoading(container) {
    const loadingDiv = container.querySelector('#page-loading');
    if (loadingDiv) loadingDiv.remove();
  },

  /**
   * Cria modal de confirmação
   * @param {Object} options - { title, message, confirmText, cancelText, onConfirm, onCancel }
   */
  showConfirmDialog({ title, message, confirmText = 'Confirmar', cancelText = 'Cancelar', onConfirm, onCancel }) {
    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'confirm-dialog';
    
    overlay.innerHTML = `
      <div class="modal">
        <div class="modal-header">
          <h3>${title}</h3>
        </div>
        <div class="modal-body">
          <p>${message}</p>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" id="cancel-btn">${cancelText}</button>
          <button class="btn btn-primary" id="confirm-btn">${confirmText}</button>
        </div>
      </div>
    `;
    
    document.body.appendChild(overlay);
    
    const confirmBtn = overlay.querySelector('#confirm-btn');
    const cancelBtn = overlay.querySelector('#cancel-btn');
    
    const closeDialog = () => {
      overlay.remove();
    };
    
    confirmBtn.addEventListener('click', () => {
      closeDialog();
      if (onConfirm) onConfirm();
    });
    
    cancelBtn.addEventListener('click', () => {
      closeDialog();
      if (onCancel) onCancel();
    });
    
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeDialog();
        if (onCancel) onCancel();
      }
    });
  },

  /**
   * Valida campo de formulário
   * @param {HTMLInputElement} input
   * @param {string} errorMessage
   * @returns {boolean}
   */
  validateField(input, errorMessage) {
    if (!input.value.trim()) {
      input.classList.add('error');
      this.showFieldError(input, errorMessage || 'Este campo é obrigatório');
      return false;
    }
    
    input.classList.remove('error');
    this.hideFieldError(input);
    return true;
  },

  /**
   * Mostra erro específico do campo
   * @param {HTMLInputElement} input
   * @param {string} message
   */
  showFieldError(input, message) {
    this.hideFieldError(input);
    
    const errorSpan = document.createElement('span');
    errorSpan.className = 'field-error';
    errorSpan.style.cssText = 'color: var(--erro); font-size: var(--fonte-sm); margin-top: 4px; display: block;';
    errorSpan.textContent = message;
    
    input.parentElement.appendChild(errorSpan);
  },

  /**
   * Esconde erro específico do campo
   * @param {HTMLInputElement} input
   */
  hideFieldError(input) {
    const errorSpan = input.parentElement.querySelector('.field-error');
    if (errorSpan) errorSpan.remove();
  },

  /**
   * Formata input de CPF automaticamente
   * @param {HTMLInputElement} input
   */
  setupCPFInput(input) {
    input.addEventListener('input', (e) => {
      e.target.value = Utils.formatCPF(e.target.value);
    });
  },

  /**
   * Formata input de data automaticamente
   * @param {HTMLInputElement} input
   */
  setupDateInput(input) {
    input.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length > 8) value = value.slice(0, 8);
      
      if (value.length >= 5) {
        value = `${value.slice(0, 2)}/${value.slice(2, 4)}/${value.slice(4)}`;
      } else if (value.length >= 3) {
        value = `${value.slice(0, 2)}/${value.slice(2)}`;
      }
      
      e.target.value = value;
    });
  },
};

// Tornar UI imutável
Object.freeze(UI);
