// ============================================================
// Templates Module - Content Template Management
// ============================================================

const Templates = {
  templates: [],

  // Load templates from API
  async load() {
    const result = await apiRequest('/chat/templates');
    if (result.success && result.data.templates) {
      this.templates = result.data.templates;
      this.render();
    }
  },

  // Render templates in sidebar
  render() {
    const container = document.getElementById('templatesList');
    if (!container) return;

    if (this.templates.length === 0) {
      container.innerHTML = '<div class="empty-state-text" style="padding: 8px; font-size: 0.75rem; color: var(--text-tertiary);">No templates available</div>';
      return;
    }

    container.innerHTML = this.templates.map(tpl => `
      <button class="template-btn" data-slug="${tpl.slug}" title="${tpl.description || tpl.name}">
        <span>${tpl.icon || '📝'}</span>
        <span>${tpl.name}</span>
      </button>
    `).join('');

    // Add click handlers
    container.querySelectorAll('.template-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const slug = btn.dataset.slug;
        this.use(slug);
      });
    });
  },

  // Use a template
  use(slug) {
    const template = this.templates.find(t => t.slug === slug);
    if (!template) return;

    // Optional: prompt for additional context
    const context = prompt(
      `📋 ${template.name}\n\n${template.description}\n\nAdd any specific details (optional):`,
      ''
    );

    // If user cancelled the prompt, don't send
    if (context === null) return;

    Chat.sendTemplate(slug, context);

    // Close mobile sidebar
    const sidebar = document.getElementById('sidebar');
    const overlay = document.getElementById('sidebarOverlay');
    if (sidebar) sidebar.classList.remove('open');
    if (overlay) overlay.classList.remove('show');
  }
};
