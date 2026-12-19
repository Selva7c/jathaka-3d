/* ==========================================================================
   Jathaka 3D PWA — Multi-User Authentication & Account Manager (auth.js)
   - Register, Sign In, Switch Account, Sign Out & Guest Quick Access
   - SHA-256 salted password hashing (Web Crypto with safe fallback)
   - Per-user isolated birth-profile storage (preserves legacy profiles)
   ========================================================================== */
window.JAuth = (function () {
  'use strict';

  const USERS_KEY = 'jathaka3d_users_v1';
  const SESSION_KEY = 'jathaka3d_session_v1';
  const LEGACY_PROFILES_KEY = 'jathaka3d_profiles_v1';

  async function hashPassword(str, salt = 'jathaka3d_salt_v1') {
    const raw = salt + ':' + String(str || '');
    try {
      if (window.crypto && window.crypto.subtle && typeof TextEncoder !== 'undefined') {
        const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      }
    } catch (_) {}
    // Deterministic fallback hash when subtle crypto is unavailable
    let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    return ((h1 >>> 0).toString(16).padStart(8, '0') + (h2 >>> 0).toString(16).padStart(8, '0'));
  }

  function getUsers() {
    try {
      const arr = JSON.parse(localStorage.getItem(USERS_KEY) || '[]');
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveUsers(users) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(users)); } catch (_) {}
  }

  function getSession() {
    try {
      const s = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null');
      return s && s.id ? s : null;
    } catch (_) {
      return null;
    }
  }

  function setSession(user) {
    const sess = {
      id: user.id,
      name: user.name,
      username: user.username,
      isGuest: !!user.isGuest,
      isPrimary: !!user.isPrimary,
      signedInAt: new Date().toISOString()
    };
    try { localStorage.setItem(SESSION_KEY, JSON.stringify(sess)); } catch (_) {}
    return sess;
  }

  function normUser(u) {
    return String(u || '').trim().toLowerCase();
  }

  async function register({ name, username, password }) {
    const cleanName = String(name || '').trim();
    const cleanUser = normUser(username);
    if (!cleanName || cleanName.length < 2) {
      return { ok: false, err: 'Please enter your full name (at least 2 characters).' };
    }
    if (!cleanUser || cleanUser.length < 3) {
      return { ok: false, err: 'Please enter a valid username or email (at least 3 characters).' };
    }
    if (!password || String(password).length < 4) {
      return { ok: false, err: 'Password must be at least 4 characters.' };
    }

    const users = getUsers();
    if (users.some((u) => u.username === cleanUser)) {
      return { ok: false, err: 'An account with this username/email already exists. Please Sign In.' };
    }

    const passHash = await hashPassword(password);
    const isPrimary = users.length === 0;
    const newUser = {
      id: 'u_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: cleanName,
      username: cleanUser,
      passHash,
      isPrimary,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      loginCount: 1
    };
    users.push(newUser);
    saveUsers(users);
    const session = setSession(newUser);
    return { ok: true, user: session };
  }

  async function login({ username, password }) {
    const cleanUser = normUser(username);
    if (!cleanUser || !password) {
      return { ok: false, err: 'Please enter both username/email and password.' };
    }
    const users = getUsers();
    const hit = users.find((u) => u.username === cleanUser);
    if (!hit) {
      return { ok: false, err: 'Account not found. Please check your username or Create Account.' };
    }
    const passHash = await hashPassword(password);
    if (hit.passHash !== passHash) {
      return { ok: false, err: 'Incorrect password. Please try again.' };
    }
    hit.lastLoginAt = new Date().toISOString();
    hit.loginCount = (hit.loginCount || 0) + 1;
    saveUsers(users);
    const session = setSession(hit);
    return { ok: true, user: session };
  }

  function loginAsGuest(label = 'Guest Explorer') {
    const sess = setSession({
      id: 'guest_default',
      name: label,
      username: 'guest',
      isGuest: true,
      isPrimary: getUsers().length === 0
    });
    return { ok: true, user: sess };
  }

  function signOut() {
    try { localStorage.removeItem(SESSION_KEY); } catch (_) {}
  }

  function deleteUser(userId) {
    const users = getUsers().filter((u) => u.id !== userId);
    saveUsers(users);
    try { localStorage.removeItem('jathaka3d_profiles_' + userId); } catch (_) {}
    const sess = getSession();
    if (sess && sess.id === userId) signOut();
  }

  function getProfileStorageKey() {
    const sess = getSession();
    if (!sess || sess.isGuest || sess.isPrimary) return LEGACY_PROFILES_KEY;
    return 'jathaka3d_profiles_' + sess.id;
  }

  return {
    getUsers,
    getSession,
    register,
    login,
    loginAsGuest,
    signOut,
    deleteUser,
    getProfileStorageKey
  };
})();
