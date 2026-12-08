/**
 * JWT Utility Functions for Al-Farook Frontend
 * Handles token storage, retrieval, and decoding
 */

const JWT_TOKEN_KEY = 'al-farooq-token';
const API_URL = window.API_URL || '';

/**
 * Decode JWT token (without verification - verification happens on backend)
 * @param {string} token - JWT token to decode
 * @returns {object|null} Decoded payload or null if invalid
 */
function decodeJWT(token) {
  try {
    if (!token || typeof token !== 'string') return null;

    const parts = token.split('.');
    if (parts.length !== 3) return null;

    // Decode the payload (second part)
    const payload = parts[1];
    const decoded = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));

    return decoded;
  } catch (e) {
    console.error('Failed to decode JWT:', e);
    return null;
  }
}

/**
 * Get stored JWT token
 * @returns {string|null} Token or null if not found
 */
function getToken() {
  return sessionStorage.getItem(JWT_TOKEN_KEY) || localStorage.getItem(JWT_TOKEN_KEY);
}

/**
 * Save JWT token to storage
 * @param {string} token - JWT token to save
 * @param {boolean} persistent - Save to localStorage (true) or sessionStorage (false)
 */
function setToken(token, persistent = false) {
  if (persistent) {
    localStorage.setItem(JWT_TOKEN_KEY, token);
    sessionStorage.removeItem(JWT_TOKEN_KEY);
  } else {
    sessionStorage.setItem(JWT_TOKEN_KEY, token);
    localStorage.removeItem(JWT_TOKEN_KEY);
  }
}

/**
 * Remove stored token
 */
function clearToken() {
  sessionStorage.removeItem(JWT_TOKEN_KEY);
  localStorage.removeItem(JWT_TOKEN_KEY);
}

/**
 * Check if token exists and is valid (not expired)
 * @returns {boolean} True if valid token exists
 */
function isTokenValid() {
  const token = getToken();
  if (!token) return false;

  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) return false;

  // Check if token expires in the future
  const expiryTime = decoded.exp * 1000; // Convert to milliseconds
  return Date.now() < expiryTime;
}

/**
 * Get token expiry time remaining
 * @returns {number|null} Milliseconds until expiry, or null if no valid token
 */
function getTokenTimeRemaining() {
  const token = getToken();
  if (!token) return null;

  const decoded = decodeJWT(token);
  if (!decoded || !decoded.exp) return null;

  const expiryTime = decoded.exp * 1000;
  const remaining = expiryTime - Date.now();

  return remaining > 0 ? remaining : null;
}

/**
 * Get decoded token payload
 * @returns {object|null} Decoded token data
 */
function getTokenPayload() {
  const token = getToken();
  return token ? decodeJWT(token) : null;
}

/**
 * Get user info from token
 * @returns {object|null} User info {role, sub, restaurantId, staffId, etc}
 */
function getUserFromToken() {
  const payload = getTokenPayload();
  if (!payload) return null;

  return {
    role: payload.role,
    email: payload.sub,
    restaurantId: payload.restaurantId || null,
    staffId: payload.staffId || null,
    username: payload.username || null,
    permissions: payload.permissions || [],
    tokenExpiry: new Date(payload.exp * 1000)
  };
}

/**
 * Make authenticated API request
 * @param {string} path - API path (e.g., '/state', '/auth/login')
 * @param {object} options - Fetch options
 * @returns {Promise} API response
 */
async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.headers || {})
  };

  const token = getToken();
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && typeof options.body === 'object') {
    headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(API_URL + '/api' + path, {
    ...options,
    headers
  });

  if (!response.ok) {
    if (response.status === 401) {
      clearToken();
      window.location.href = '/frontend/index.html'; // Redirect to login
    }

    let errorData = {};
    try {
      errorData = await response.json();
    } catch (e) {}

    throw new Error(errorData.error || `Request failed (${response.status})`);
  }

  return response.json();
}

/**
 * Login user
 * @param {string} email - Email or username
 * @param {string} password - Password
 * @returns {Promise} {token, role, mustChangePassword}
 */
async function login(email, password) {
  const response = await fetch(API_URL + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Login failed');
  }

  setToken(data.token, false); // Store in sessionStorage
  return data;
}

/**
 * Logout user
 * @returns {Promise}
 */
async function logout() {
  try {
    await apiRequest('/auth/logout', { method: 'POST' });
  } catch (e) {
    console.warn('Logout request failed:', e);
  } finally {
    clearToken();
  }
}

/**
 * Check authentication status
 * @returns {boolean} True if user is authenticated
 */
function isAuthenticated() {
  return isTokenValid();
}

// Export functions
window.JWT = {
  decode: decodeJWT,
  getToken,
  setToken,
  clearToken,
  isValid: isTokenValid,
  getTimeRemaining: getTokenTimeRemaining,
  getPayload: getTokenPayload,
  getUser: getUserFromToken,
  apiRequest,
  login,
  logout,
  isAuthenticated
};

// Automatically redirect to login if token expires
setInterval(() => {
  if (getToken() && !isTokenValid()) {
    clearToken();
    window.location.href = '/frontend/index.html';
  }
}, 60000); // Check every minute
