// ============================================================
// Chat Module - Message Handling, History, Sessions, Favorites
// ============================================================

const Chat = {
  currentSessionId: null,
  isLoading: false,
  messagesArea: null,
  chatContainer: null,
  welcomeScreen: null,

  // Initialize chat
  init() {
    this.messagesArea = document.getElementById('messagesArea');
    this.chatContainer = document.getElementById('chatContainer');
    this.welcomeScreen = document.getElementById('welcomeScreen');
    this.currentSessionId = localStorage.getItem('currentSessionId') || null;

    this.setupEventListeners();
    this.loadSessions();

    // If there's a current session, load it
    if (this.currentSessionId) {
      this.loadSession(this.currentSessionId);
    }
  },

  // Setup event listeners
  setupEventListeners() {
    const sendBtn = document.getElementById('sendBtn');
    const messageInput = document.getElementById('messageInput');
    const newChatBtn = document.getElementById('newChatBtn');

    // Send message
    if (sendBtn) {
      sendBtn.addEventListener('click', () => this.sendMessage());
    }

    // Input handling
    if (messageInput) {
      messageInput.addEventListener('input', () => {
        autoResize(messageInput);
        const sendBtn = document.getElementById('sendBtn');
        sendBtn.disabled = !messageInput.value.trim();
      });

      messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          if (messageInput.value.trim()) {
            this.sendMessage();
          }
        }
      });
    }

    // New chat
    if (newChatBtn) {
      newChatBtn.addEventListener('click', () => this.newChat());
    }

    // Suggestion cards
    document.querySelectorAll('.suggestion-card').forEach(card => {
      card.addEventListener('click', () => {
        const message = card.dataset.message;
        if (message) {
          messageInput.value = message;
          this.sendMessage();
        }
      });
    });

    // Command buttons
    document.querySelectorAll('.command-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const command = btn.dataset.command;
        if (command) {
          messageInput.value = command;
          messageInput.focus();
          autoResize(messageInput);
          document.getElementById('sendBtn').disabled = false;
        }
      });
    });

    // Sidebar toggle sections
    const toggleTemplates = document.getElementById('toggleTemplates');
    const toggleCommands = document.getElementById('toggleCommands');
    
    if (toggleTemplates) {
      toggleTemplates.addEventListener('click', () => {
        toggleTemplates.classList.toggle('collapsed');
        document.getElementById('templatesList').classList.toggle('collapsed');
      });
    }

    if (toggleCommands) {
      toggleCommands.addEventListener('click', () => {
        toggleCommands.classList.toggle('collapsed');
        document.getElementById('commandsList').classList.toggle('collapsed');
      });
    }

    // Favorites modal
    const favoritesBtn = document.getElementById('favoritesBtn');
    const favoritesModal = document.getElementById('favoritesModal');
    const closeFavoritesModal = document.getElementById('closeFavoritesModal');

    if (favoritesBtn) {
      favoritesBtn.addEventListener('click', () => {
        this.loadFavorites();
        favoritesModal.style.display = 'flex';
      });
    }

    if (closeFavoritesModal) {
      closeFavoritesModal.addEventListener('click', () => {
        favoritesModal.style.display = 'none';
      });
    }

    if (favoritesModal) {
      favoritesModal.addEventListener('click', (e) => {
        if (e.target === favoritesModal) favoritesModal.style.display = 'none';
      });
    }

    // Mobile sidebar
    const menuToggle = document.getElementById('menuToggle');
    const sidebar = document.getElementById('sidebar');

    if (menuToggle) {
      // Create overlay
      const overlay = document.createElement('div');
      overlay.className = 'sidebar-overlay';
      overlay.id = 'sidebarOverlay';
      document.body.appendChild(overlay);

      menuToggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        overlay.classList.toggle('show');
      });

      overlay.addEventListener('click', () => {
        sidebar.classList.remove('open');
        overlay.classList.remove('show');
      });
    }
  },

  // Send message to AI
  async sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const message = messageInput.value.trim();
    
    if (!message || this.isLoading) return;

    // Create session if needed
    if (!this.currentSessionId) {
      this.currentSessionId = generateUUID();
      localStorage.setItem('currentSessionId', this.currentSessionId);
    }

    // Hide welcome screen, show messages
    if (this.welcomeScreen) this.welcomeScreen.style.display = 'none';
    if (this.messagesArea) this.messagesArea.style.display = 'block';

    // Display user message
    this.addMessage('user', message);

    // Clear input
    messageInput.value = '';
    messageInput.style.height = 'auto';
    document.getElementById('sendBtn').disabled = true;

    // Show typing indicator
    this.setLoading(true);

    try {
      const mode = localStorage.getItem('aiMode') || 'content';
      const result = await apiRequest('/chat/send', {
        method: 'POST',
        body: JSON.stringify({
          message,
          sessionId: this.currentSessionId,
          mode
        })
      });

      this.setLoading(false);

      if (result.success) {
        this.addMessage('assistant', result.data.response, result.data.id);
        this.loadSessions(); // Refresh sidebar
      } else {
        this.addMessage('assistant', '❌ ' + (result.message || 'Failed to get response. Please try again.'));
        showToast(result.message || 'Failed to get response', 'error');
      }
    } catch (error) {
      this.setLoading(false);
      this.addMessage('assistant', '❌ Network error. Please check your connection and try again.');
      showToast('Connection error', 'error');
    }
  },

  // Add image message to chat UI
  addImageMessage(imageUrl, prompt) {
    const uid = 'img_' + Date.now();
    const messageDiv = document.createElement('div');
    messageDiv.className = 'message assistant';
    messageDiv.innerHTML = `
      <div class="message-avatar">🎨</div>
      <div class="message-body">
        <div class="message-sender">Sajid's AI</div>
        <div class="message-content">
          <p>🎨 <strong>Image Generated!</strong></p>
          <div class="generated-image-container">
            <div id="${uid}_loader" style="display:flex;align-items:center;justify-content:center;height:200px;color:#888;background:#1a1a2e;border-radius:12px;">
              <span style="animation:pulse 1.5s infinite">⏳ Loading image...</span>
            </div>
            <img id="${uid}" src="${imageUrl}" alt="Generated: ${escapeHtml(prompt)}" class="generated-image" loading="lazy" style="display:none;max-width:100%;border-radius:12px;cursor:pointer;"
              onload="this.style.display='block';document.getElementById('${uid}_loader').style.display='none';"
              onerror="document.getElementById('${uid}_loader').innerHTML='<span>⚠️ Image failed to load. Click Open URL below.</span>';"
              onclick="window.open(this.src, '_blank')">
          </div>
          <p class="image-prompt-text">Prompt: "${escapeHtml(prompt)}"</p>
        </div>
        <div class="message-actions">
          <button class="msg-action-btn" onclick="window.open('${imageUrl.replace(/'/g, "\\'")}', '_blank')" title="Open Image">🔗 Open URL</button>
          <button class="msg-action-btn copy-btn" onclick="copyToClipboard('${imageUrl.replace(/'/g, "\\'")}')" title="Copy URL">📋 Copy URL</button>
        </div>
      </div>
    `;
    this.messagesArea.appendChild(messageDiv);
    this.scrollToBottom();
  },

  // Send template request
  async sendTemplate(slug, context = '') {
    if (this.isLoading) return;

    if (!this.currentSessionId) {
      this.currentSessionId = generateUUID();
      localStorage.setItem('currentSessionId', this.currentSessionId);
    }

    if (this.welcomeScreen) this.welcomeScreen.style.display = 'none';
    if (this.messagesArea) this.messagesArea.style.display = 'block';

    const displayMsg = context 
      ? `📋 Template: ${slug} — ${context}` 
      : `📋 Using template: ${slug}`;
    this.addMessage('user', displayMsg);
    this.setLoading(true);

    const mode = localStorage.getItem('aiMode') || 'content';
    try {
      const result = await apiRequest('/chat/template', {
        method: 'POST',
        body: JSON.stringify({
          templateSlug: slug,
          context,
          sessionId: this.currentSessionId,
          mode
        })
      });

      this.setLoading(false);

      if (result.success) {
        this.addMessage('assistant', result.data.response, result.data.id);
        this.loadSessions();
      } else {
        this.addMessage('assistant', '❌ ' + (result.message || 'Failed to generate content.'));
      }
    } catch (error) {
      this.setLoading(false);
      this.addMessage('assistant', '❌ Network error. Please try again.');
    }
  },

  // Add message to UI
  addMessage(role, content, chatId = null) {
    const user = getCurrentUser();
    const initial = user && user.name ? user.name[0].toUpperCase() : 'U';

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${role}`;
    
    const avatar = role === 'user' 
      ? `<div class="message-avatar">${initial}</div>` 
      : `<div class="message-avatar">🤖</div>`;

    const senderName = role === 'user' ? 'You' : "Sajid's AI";
    
    const formattedContent = role === 'assistant' ? formatResponse(content) : `<p>${escapeHtml(content)}</p>`;

    let actions = '';
    if (role === 'assistant') {
      actions = `
        <div class="message-actions">
          <button class="msg-action-btn copy-btn" data-content="${escapeHtml(content).replace(/"/g, '&quot;')}" title="Copy">
            📋 Copy
          </button>
          ${chatId ? `<button class="msg-action-btn favorite-btn" data-chat-id="${chatId}" title="Save to Favorites">⭐ Save</button>` : ''}
          <button class="msg-action-btn export-btn" data-content="${escapeHtml(content).replace(/"/g, '&quot;')}" title="Export PDF">
            📄 PDF
          </button>
        </div>
      `;
    }

    messageDiv.innerHTML = `
      ${avatar}
      <div class="message-body">
        <div class="message-sender">${senderName}</div>
        <div class="message-content">${formattedContent}</div>
        ${actions}
      </div>
    `;

    this.messagesArea.appendChild(messageDiv);

    // Attach event listeners for action buttons
    const copyBtn = messageDiv.querySelector('.copy-btn');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => copyToClipboard(content));
    }

    const favoriteBtn = messageDiv.querySelector('.favorite-btn');
    if (favoriteBtn) {
      favoriteBtn.addEventListener('click', () => {
        this.addFavorite(chatId);
        favoriteBtn.textContent = '✅ Saved';
        favoriteBtn.disabled = true;
      });
    }

    const exportBtn = messageDiv.querySelector('.export-btn');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => ExportPDF.export(content));
    }

    // Scroll to bottom
    this.scrollToBottom();
  },

  // Scroll chat to bottom
  scrollToBottom() {
    if (this.chatContainer) {
      setTimeout(() => {
        this.chatContainer.scrollTop = this.chatContainer.scrollHeight;
      }, 50);
    }
  },

  // Set loading state
  setLoading(loading) {
    this.isLoading = loading;
    const typingIndicator = document.getElementById('typingIndicator');
    const sendBtn = document.getElementById('sendBtn');

    if (typingIndicator) {
      typingIndicator.style.display = loading ? 'flex' : 'none';
    }

    if (loading) {
      this.scrollToBottom();
    }
  },

  // New chat
  newChat() {
    this.currentSessionId = null;
    localStorage.removeItem('currentSessionId');
    
    if (this.messagesArea) this.messagesArea.innerHTML = '';
    if (this.welcomeScreen) this.welcomeScreen.style.display = 'flex';
    if (this.messagesArea) this.messagesArea.style.display = 'none';

    // Update chat title
    const chatTitle = document.getElementById('chatTitle');
    if (chatTitle) chatTitle.textContent = "Sajid's Assistant";

    // Deactivate session items
    document.querySelectorAll('.session-item').forEach(item => {
      item.classList.remove('active');
    });

    // Close mobile sidebar
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');

    // Focus input
    const messageInput = document.getElementById('messageInput');
    if (messageInput) messageInput.focus();
  },

  // Load sessions list
  async loadSessions() {
    const result = await apiRequest('/chat/sessions');
    if (!result.success) return;

    const sessionsList = document.getElementById('sessionsList');
    if (!sessionsList) return;

    if (!result.data.sessions || result.data.sessions.length === 0) {
      sessionsList.innerHTML = `
        <div class="empty-state" style="padding: 20px 10px;">
          <div class="empty-state-icon">💬</div>
          <div class="empty-state-text">No conversations yet</div>
        </div>
      `;
      return;
    }

    sessionsList.innerHTML = result.data.sessions.map(session => `
      <div class="session-item ${session.session_id === this.currentSessionId ? 'active' : ''}" 
           data-session-id="${session.session_id}">
        <span>💬</span>
        <span class="session-text">${truncate(session.first_message, 30)}</span>
        <button class="session-delete" data-session-id="${session.session_id}" title="Delete">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <polyline points="3 6 5 6 21 6"></polyline>
            <path d="M19 6l-2 14H7L5 6"></path>
          </svg>
        </button>
      </div>
    `).join('');

    // Session click handlers
    sessionsList.querySelectorAll('.session-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.session-delete')) return;
        const sessionId = item.dataset.sessionId;
        this.loadSession(sessionId);
      });
    });

    // Delete handlers
    sessionsList.querySelectorAll('.session-delete').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.deleteSession(btn.dataset.sessionId);
      });
    });
  },

  // Load a specific session
  async loadSession(sessionId) {
    const result = await apiRequest(`/chat/session/${sessionId}`);
    if (!result.success) return;

    this.currentSessionId = sessionId;
    localStorage.setItem('currentSessionId', sessionId);

    // Hide welcome, show messages
    if (this.welcomeScreen) this.welcomeScreen.style.display = 'none';
    if (this.messagesArea) {
      this.messagesArea.style.display = 'block';
      this.messagesArea.innerHTML = '';
    }

    // Render messages
    if (result.data.messages) {
      result.data.messages.forEach(msg => {
        this.addMessage('user', msg.message);
        this.addMessage('assistant', msg.response, msg.id);
      });
    }

    // Update active session in sidebar
    document.querySelectorAll('.session-item').forEach(item => {
      item.classList.toggle('active', item.dataset.sessionId === sessionId);
    });

    // Update chat title
    if (result.data.messages && result.data.messages.length > 0) {
      const chatTitle = document.getElementById('chatTitle');
      if (chatTitle) chatTitle.textContent = truncate(result.data.messages[0].message, 50);
    }

    // Close mobile sidebar
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
  },

  // Delete a session
  async deleteSession(sessionId) {
    if (!confirm('Delete this conversation?')) return;

    const result = await apiRequest(`/chat/session/${sessionId}`, {
      method: 'DELETE'
    });

    if (result.success) {
      showToast('Conversation deleted', 'success');
      
      if (this.currentSessionId === sessionId) {
        this.newChat();
      }
      
      this.loadSessions();
    } else {
      showToast('Failed to delete conversation', 'error');
    }
  },

  // Add to favorites
  async addFavorite(chatId, title = '') {
    const result = await apiRequest('/chat/favorite', {
      method: 'POST',
      body: JSON.stringify({ chatId, title: title || 'Saved Idea' })
    });

    if (result.success) {
      showToast('Saved to favorites! ⭐', 'success');
    } else {
      showToast(result.message || 'Failed to save', 'error');
    }
  },

  // Load favorites
  async loadFavorites() {
    const result = await apiRequest('/chat/favorites');
    const container = document.getElementById('favoritesContent');
    if (!container) return;

    if (!result.success || !result.data.favorites || result.data.favorites.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">⭐</div>
          <div class="empty-state-text">No favorites saved yet.<br>Save your best content ideas here!</div>
        </div>
      `;
      return;
    }

    container.innerHTML = result.data.favorites.map(fav => `
      <div class="favorite-item" data-id="${fav.id}">
        <div class="favorite-header">
          <span class="favorite-title">${escapeHtml(fav.title)}</span>
          <span class="favorite-date">${formatDate(fav.created_at)}</span>
        </div>
        <div class="favorite-message">💬 ${escapeHtml(truncate(fav.message, 100))}</div>
        <div class="favorite-response">${formatResponse(fav.response)}</div>
        <div class="favorite-actions">
          <button class="btn btn-secondary" onclick="copyToClipboard(\`${fav.response.replace(/`/g, '\\`').replace(/\\/g, '\\\\')}\`)">📋 Copy</button>
          <button class="btn btn-danger" onclick="Chat.removeFavorite(${fav.id}, this)">🗑️ Remove</button>
        </div>
      </div>
    `).join('');
  },

  // Remove favorite
  async removeFavorite(id, btn) {
    const result = await apiRequest(`/chat/favorite/${id}`, {
      method: 'DELETE'
    });

    if (result.success) {
      const item = btn.closest('.favorite-item');
      if (item) item.remove();
      showToast('Removed from favorites', 'success');
    }
  }
};
