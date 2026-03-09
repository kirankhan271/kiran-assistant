// ============================================================
// Admin Dashboard Module
// ============================================================

(function() {
  // Check auth and admin role
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  if (!token || user.role !== 'admin') {
    alert('Access denied. Admin privileges required.');
    window.location.href = '/login';
    return;
  }

  // DOM Elements
  const totalUsers = document.getElementById('totalUsers');
  const totalChats = document.getElementById('totalChats');
  const activeUsers24h = document.getElementById('activeUsers24h');
  const chatsToday = document.getElementById('chatsToday');
  const activeUsers7d = document.getElementById('activeUsers7d');
  const totalFavorites = document.getElementById('totalFavorites');
  const usersTableBody = document.getElementById('usersTableBody');
  const chatsTableBody = document.getElementById('chatsTableBody');

  // Load dashboard data
  async function loadDashboard() {
    const result = await apiRequest('/admin/dashboard');
    if (!result.success) {
      console.error('Failed to load dashboard');
      return;
    }

    const { stats, recentChats } = result.data;

    // Update stats
    if (stats) {
      totalUsers.textContent = stats.total_users || 0;
      totalChats.textContent = stats.total_chats || 0;
      activeUsers24h.textContent = stats.active_users_24h || 0;
      chatsToday.textContent = stats.chats_today || 0;
      activeUsers7d.textContent = stats.active_users_7d || 0;
      totalFavorites.textContent = stats.total_favorites || 0;
    }

    // Load recent chats
    if (recentChats && recentChats.length > 0) {
      chatsTableBody.innerHTML = recentChats.map(chat => `
        <tr>
          <td>${chat.id}</td>
          <td>${escapeHtml(chat.user_name)} <br><small style="color:var(--text-tertiary)">${escapeHtml(chat.user_email)}</small></td>
          <td class="msg-preview">${escapeHtml(truncate(chat.message, 60))}</td>
          <td>${chat.command ? `<code>${escapeHtml(chat.command)}</code>` : '—'}</td>
          <td>${formatFullDate(chat.created_at)}</td>
        </tr>
      `).join('');
    } else {
      chatsTableBody.innerHTML = '<tr><td colspan="5" class="table-empty">No chats yet</td></tr>';
    }
  }

  // Load users
  async function loadUsers() {
    const result = await apiRequest('/admin/users');
    if (!result.success) return;

    const { users } = result.data;

    if (users && users.length > 0) {
      usersTableBody.innerHTML = users.map(u => `
        <tr>
          <td>${u.id}</td>
          <td>${escapeHtml(u.name)}</td>
          <td>${escapeHtml(u.email)}</td>
          <td><span class="role-badge ${u.role}">${u.role}</span></td>
          <td>${u.last_login ? formatFullDate(u.last_login) : 'Never'}</td>
          <td>${formatFullDate(u.created_at)}</td>
          <td>
            ${u.role !== 'admin' ? `<button class="delete-btn" data-user-id="${u.id}">Delete</button>` : '—'}
          </td>
        </tr>
      `).join('');

      // Delete handlers
      usersTableBody.querySelectorAll('.delete-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!confirm('Are you sure you want to delete this user?')) return;
          
          const userId = btn.dataset.userId;
          const result = await apiRequest(`/admin/user/${userId}`, { method: 'DELETE' });
          
          if (result.success) {
            showToast('User deleted', 'success');
            loadUsers();
            loadDashboard();
          } else {
            showToast(result.message || 'Failed to delete user', 'error');
          }
        });
      });
    } else {
      usersTableBody.innerHTML = '<tr><td colspan="7" class="table-empty">No users yet</td></tr>';
    }
  }

  // Tab switching
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
      
      btn.classList.add('active');
      const tab = btn.dataset.tab;
      document.getElementById(`${tab}Tab`).style.display = 'block';
    });
  });

  // Logout
  document.getElementById('adminLogout').addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  });

  // Initialize
  loadDashboard();
  loadUsers();
})();
