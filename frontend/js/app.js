// ============================================================
// App Initialization - Main Entry Point
// ============================================================

(function() {
  'use strict';

  // Check authentication - bypassed
  // if (!Auth.check()) return;

  // Initialize modules
  Auth.setupUserUI();
  Auth.setupEventListeners();
  Chat.init();
  Templates.load();
  VoiceInput.init();

  // Dark mode toggle
  const darkModeToggle = document.getElementById('darkModeToggle');
  const themeIcon = document.getElementById('themeIcon');
  const themeText = document.getElementById('themeText');

  // Load saved theme
  const savedTheme = localStorage.getItem('theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeUI(savedTheme);

  if (darkModeToggle) {
    darkModeToggle.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme');
      const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
      
      document.documentElement.setAttribute('data-theme', newTheme);
      localStorage.setItem('theme', newTheme);
      updateThemeUI(newTheme);
    });
  }

  function updateThemeUI(theme) {
    if (themeIcon) themeIcon.textContent = theme === 'dark' ? '🌙' : '☀️';
    if (themeText) themeText.textContent = theme === 'dark' ? 'Dark Mode' : 'Light Mode';
  }

  // ==================== Mode Switch ====================
  const modeToggle = document.getElementById('modeToggle');
  if (modeToggle) {
    const savedMode = localStorage.getItem('aiMode') || 'content';
    modeToggle.value = savedMode;

    modeToggle.addEventListener('change', (e) => {
      const mode = e.target.value;
      localStorage.setItem('aiMode', mode);
      showToast(mode === 'normal' ? '🤖 Switched to Normal AI mode' : '🎬 Switched to Content Creator mode', 'info', 2500);
      // Notify backend (optional)
      apiRequest('/ai/set-mode', { method: 'POST', body: JSON.stringify({ mode }) });
    });
  }

  // ==================== Trend Detector ====================
  const trendDetectorBtn = document.getElementById('trendDetectorBtn');
  if (trendDetectorBtn) {
    trendDetectorBtn.addEventListener('click', () => {
      // Show niche input dialog
      const overlay = document.createElement('div');
      overlay.className = 'niche-input-overlay';
      overlay.innerHTML = `
        <div class="niche-input-box">
          <h3>🔥 Viral Trend Detector</h3>
          <input type="text" id="nicheInput" placeholder="Enter niche (e.g., fitness, food, tech) or leave empty for all" autofocus>
          <div class="niche-input-actions">
            <button class="btn-secondary" id="nicheCancel">Cancel</button>
            <button class="btn-primary" id="nicheDetect">🔍 Detect Trends</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);

      const nicheInput = document.getElementById('nicheInput');
      const detect = async () => {
        const niche = nicheInput.value.trim();
        overlay.remove();

        if (!Chat.currentSessionId) {
          Chat.currentSessionId = generateUUID();
          localStorage.setItem('currentSessionId', Chat.currentSessionId);
        }
        if (Chat.welcomeScreen) Chat.welcomeScreen.style.display = 'none';
        if (Chat.messagesArea) Chat.messagesArea.style.display = 'block';

        Chat.addMessage('user', niche ? `🔥 Detect viral trends in: ${niche}` : '🔥 Detect viral trends');
        Chat.setLoading(true);

        const result = await apiRequest('/ai/trends', {
          method: 'POST',
          body: JSON.stringify({ sessionId: Chat.currentSessionId, niche: niche || undefined })
        });

        Chat.setLoading(false);
        if (result.success) {
          Chat.addMessage('assistant', result.data.response, result.data.id);
          Chat.loadSessions();
        } else {
          Chat.addMessage('assistant', '❌ ' + (result.message || 'Failed to detect trends'));
        }
      };

      document.getElementById('nicheDetect').addEventListener('click', detect);
      document.getElementById('nicheCancel').addEventListener('click', () => overlay.remove());
      nicheInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') detect(); });
      overlay.addEventListener('click', (e) => { if (e.target === overlay) overlay.remove(); });
    });
  }

  // ==================== Image Generation ====================
  const imageGenBtn = document.getElementById('imageGenBtn');
  if (imageGenBtn) {
    imageGenBtn.addEventListener('click', () => {
      const messageInput = document.getElementById('messageInput');
      const inputText = messageInput ? messageInput.value.trim() : '';

      if (inputText) {
        // Use text from input as prompt
        messageInput.value = '';
        messageInput.style.height = 'auto';
        generateImage(inputText);
      } else {
        // Prompt user for image description
        const userPrompt = prompt('🎨 Describe the image you want to generate:');
        if (userPrompt && userPrompt.trim()) {
          generateImage(userPrompt.trim());
        }
      }
    });
  }

  async function generateImage(imagePrompt) {
    if (!Chat.currentSessionId) {
      Chat.currentSessionId = generateUUID();
      localStorage.setItem('currentSessionId', Chat.currentSessionId);
    }
    if (Chat.welcomeScreen) Chat.welcomeScreen.style.display = 'none';
    if (Chat.messagesArea) Chat.messagesArea.style.display = 'block';

    Chat.addMessage('user', `🎨 Generate image: ${imagePrompt}`);
    Chat.setLoading(true);

    const result = await apiRequest('/ai/generate-image', {
      method: 'POST',
      body: JSON.stringify({ prompt: imagePrompt, sessionId: Chat.currentSessionId })
    });

    Chat.setLoading(false);
    if (result.success) {
      Chat.addImageMessage(result.data.imageUrl, result.data.prompt);
      Chat.loadSessions();
    } else {
      Chat.addMessage('assistant', '❌ ' + (result.message || 'Failed to generate image'));
    }
  }

  // Focus input on load
  const messageInput = document.getElementById('messageInput');
  if (messageInput) {
    setTimeout(() => messageInput.focus(), 100);
  }

  console.log('🤖 Kiran\'s Assistant initialized');
})();
