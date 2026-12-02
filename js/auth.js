var SESSION_KEY = 'cravely_v2_session';

if (hasTable('users')) {
  var storedUsers = getAll('users');
  var normalizedUsers = storedUsers.map(function (user) {
    return {
      id: Number(user.id),
      username: user.username,
      email: user.email,
      password: user.password || user.passwordHash,
      role: user.role
    };
  });
  if (JSON.stringify(storedUsers) !== JSON.stringify(normalizedUsers) &&
      !replaceAll('users', normalizedUsers)) {
    throw new Error('Could not update the user table schema.');
  }
}

function setSession(user) {
  var session = {
    id: Number(user.id),
    username: user.username,
    role: user.role
  };
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return session;
}

function getSession() {
  try {
    var session = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
    if (!session || !Number.isFinite(Number(session.id)) ||
        typeof session.username !== 'string' ||
        (session.role !== 'user' && session.role !== 'admin')) {
      return null;
    }
    return session;
  } catch (e) {
    return null;
  }
}

function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
}

function getHomeForRole(role) {
  return role === 'admin' ? 'dashboard.html' : 'browse.html';
}

function requireLogin() {
  if (getSession()) return true;
  window.location.replace('login.html');
  return false;
}

function requireRole(role) {
  var session = getSession();
  if (!session) {
    window.location.replace('login.html');
    return false;
  }
  if (session.role !== role) {
    window.location.replace(getHomeForRole(session.role));
    return false;
  }
  return true;
}

async function hashPassword(password) {
  if (!window.crypto || !window.crypto.subtle || !window.TextEncoder) {
    throw new Error('Secure password hashing is unavailable in this browser context.');
  }
  var bytes = new TextEncoder().encode(password);
  var digest = await window.crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest)).map(function (byte) {
    return byte.toString(16).padStart(2, '0');
  }).join('');
}
