export class HttpClient {
  #baseUrl;

  constructor(baseUrl) {
    this.#baseUrl = baseUrl;
  }

  getToken() {
    return localStorage.getItem('access_token');
  }

  setSession(token, username) {
    localStorage.setItem('access_token', token);
    localStorage.setItem('current_user', username);
  }

  clearSession() {
    localStorage.removeItem('access_token');
    localStorage.removeItem('current_user');
  }

  async request(endpoint, { method = 'GET', body = null, requiresAuth = true } = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };

    if (requiresAuth) {
      const token = this.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const config = { method, headers };
    if (body !== null) {
      config.body = JSON.stringify(body);
    }

    const response = await fetch(`${this.#baseUrl}${endpoint}`, config);

    // Tự động đăng xuất nếu JWT hết hạn hoặc không hợp lệ (401)
    if (response.status === 401 && requiresAuth) {
      this.clearSession();
      window.dispatchEvent(new CustomEvent('auth:expired'));
      throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    }

    if (!response.ok) {
      const errorPayload = await response.json().catch(() => ({}));
      throw new Error(errorPayload.detail || `Lỗi HTTP ${response.status}`);
    }

    return response.status === 204 ? null : response.json();
  }

  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  }

  post(endpoint, body, requiresAuth = true) {
    return this.request(endpoint, { method: 'POST', body, requiresAuth });
  }

  patch(endpoint, body) {
    return this.request(endpoint, { method: 'PATCH', body });
  }

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
}