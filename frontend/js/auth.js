// ============================================================
// Auth Module - Login, Logout, Profile Management
// ============================================================

const Auth = {
  // Check authentication and redirect if needed
  check() {
    if (!isLoggedIn()) {
      window.location.href = '/login';
      return false;
    }
    return true;
  },

  // Setup user UI elements
  setupUserUI() {
    const user = getCurrentUser();
    if (!user) return;

    const userInitial = document.getElementById('userInitial');
    const userName = document.getElementById('userName');
    const userEmail = document.getElementById('userEmail');
    const profileName = document.getElementById('profileName');
    const profileEmail = document.getElementById('profileEmail');

    if (userInitial) userInitial.textContent = user.name ? user.name[0].toUpperCase() : 'U';
    if (userName) userName.textContent = user.name || 'User';
    if (userEmail) userEmail.textContent = user.email || '';
    if (profileName) profileName.value = user.name || '';
    if (profileEmail) profileEmail.value = user.email || '';
  },

  // Logout
  logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('currentSessionId');
    window.location.href = '/login';
  },

  // Update profile
  async updateProfile(name) {
    const result = await apiRequest('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify({ name })
    });

    if (result.success) {
      const user = getCurrentUser();
      user.name = name;
      localStorage.setItem('user', JSON.stringify(user));
      Auth.setupUserUI();
      showToast('Profile updated!', 'success');
    } else {
      showToast(result.message || 'Failed to update profile', 'error');
    }

    return result;
  },

  // Change password
  async changePassword(currentPassword, newPassword) {
    const result = await apiRequest('/auth/password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    });

    if (result.success) {
      showToast('Password changed successfully!', 'success');
    } else {
      showToast(result.message || 'Failed to change password', 'error');
    }

    return result;
  },

  // Setup event listeners for auth-related elements
  setupEventListeners() {
    // User dropdown toggle
    const userAvatarBtn = document.getElementById('userAvatarBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    if (userAvatarBtn && userDropdown) {
      userAvatarBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
      });

      document.addEventListener('click', () => {
        userDropdown.classList.remove('show');
      });
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => Auth.logout());
    }

    // Profile modal
    const profileBtn = document.getElementById('profileBtn');
    const profileModal = document.getElementById('profileModal');
    const closeProfileModal = document.getElementById('closeProfileModal');

    if (profileBtn && profileModal) {
      profileBtn.addEventListener('click', () => {
        profileModal.style.display = 'flex';
        document.getElementById('userDropdown').classList.remove('show');
      });
    }

    if (closeProfileModal && profileModal) {
      closeProfileModal.addEventListener('click', () => {
        profileModal.style.display = 'none';
      });

      profileModal.addEventListener('click', (e) => {
        if (e.target === profileModal) profileModal.style.display = 'none';
      });
    }

    // Profile form
    const profileForm = document.getElementById('profileForm');
    if (profileForm) {
      profileForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('profileName').value.trim();
        if (name) await Auth.updateProfile(name);
      });
    }

    // Password form
    const passwordForm = document.getElementById('passwordForm');
    if (passwordForm) {
      passwordForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;

        if (newPassword.length < 6) {
          showToast('New password must be at least 6 characters', 'warning');
          return;
        }

        const result = await Auth.changePassword(currentPassword, newPassword);
        if (result.success) {
          document.getElementById('currentPassword').value = '';
          document.getElementById('newPassword').value = '';
        }
      });
    }
  }
};
