// API client for the TEDx Django backend.
//
// Set VITE_API_BASE_URL when building (see .env.example). `npm run dev` falls back to a backend on
// this computer. A build without the setting makes no requests at all: pages keep their built-in
// content and forms offer email instead.

const configured = import.meta.env.VITE_API_BASE_URL || (import.meta.env.DEV ? 'http://localhost:8000' : '');
const API_BASE = configured.replace(/\/+$/, '');

export const OFFICIAL_EMAIL = 'tedxiimtuniversity@gmail.com';
export const isApiConfigured = Boolean(API_BASE);

const OFFLINE_MESSAGE = 'We can’t reach our server right now. Please try again in a little while.';

const offline = (cause) => {
  const error = new Error(OFFLINE_MESSAGE, { cause });
  error.offline = true;
  return error;
};

/** True when nobody received the request, or the server itself is broken: the moment to offer another way through. */
export const isServerDown = (error) => Boolean(error?.offline) || error?.status >= 500 || error?.status === 404;

const firstMessage = (data) => {
  if (!data || typeof data !== 'object') return '';
  const direct = data.error || data.message || data.detail;
  if (typeof direct === 'string') return direct;
  return Object.values(data).flat().find((value) => typeof value === 'string') || '';
};

const readJson = async (response) => {
  if (response.status === 204) return null;
  try {
    return await response.json();
  } catch (cause) {
    throw offline(cause);
  }
};

class ApiService {
  constructor() {
    this.token = localStorage.getItem('tedx_access_token');
    this.refreshing = null;
  }

  setToken(token) {
    this.token = token;
    if (token) {
      localStorage.setItem('tedx_access_token', token);
    } else {
      localStorage.removeItem('tedx_access_token');
    }
  }

  getHeaders(isFormData = false) {
    const headers = {};
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    const token = this.token || localStorage.getItem('tedx_access_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  /** Sends the request, renews an expired session once, and turns every failure into an Error with a readable message. */
  async send(endpoint, options = {}) {
    if (!isApiConfigured) throw offline();
    const isFormData = options.body instanceof FormData;
    const attempt = () => fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers: { ...this.getHeaders(isFormData), ...options.headers },
    }).catch((cause) => { throw offline(cause); });

    let response = await attempt();
    const isLoginRequest = endpoint.endsWith('/login/');
    if (response.status === 401 && !isLoginRequest && await this.refreshToken()) {
      response = await attempt();
    }
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      const fallback = response.status >= 500 ? OFFLINE_MESSAGE : `Request failed with status ${response.status}`;
      const error = new Error(firstMessage(data) || fallback);
      error.status = response.status;
      error.data = data;
      throw error;
    }
    return response;
  }

  async request(endpoint, options = {}) {
    return readJson(await this.send(endpoint, options));
  }

  /** Several requests can hit an expired session together; they share one renewal. */
  refreshToken() {
    this.refreshing ??= this.renewToken().finally(() => { this.refreshing = null; });
    return this.refreshing;
  }

  async renewToken() {
    const refresh = localStorage.getItem('tedx_refresh_token');
    if (!refresh) return false;
    try {
      const res = await fetch(`${API_BASE}/api/accounts/token/refresh/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (!data.access) return false;
      this.setToken(data.access);
      if (data.refresh) localStorage.setItem('tedx_refresh_token', data.refresh);
      return true;
    } catch {
      return false;
    }
  }

  get(endpoint, params) {
    const given = Object.entries(params || {}).filter(([, value]) => value !== undefined && value !== null);
    const query = new URLSearchParams(given).toString();
    return this.request(query ? `${endpoint}?${query}` : endpoint, { method: 'GET' });
  }

  post(endpoint, body) {
    return this.request(endpoint, {
      method: 'POST',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  patch(endpoint, body) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }

  /** Saves a protected file. A plain link would arrive at the server without the sign-in. */
  async download(endpoint, filename) {
    const blob = await (await this.send(endpoint, { method: 'GET' })).blob();
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), { href: url, download: filename });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
}

export const api = new ApiService();
export default api;
