const { setWorldConstructor, setDefaultTimeout } = require('@cucumber/cucumber');

const BASE_URL = process.env.BASE_URL || 'https://automationintesting.online';
const ADMIN = { username: process.env.ADMIN_USER || 'admin', password: process.env.ADMIN_PASS || 'password' };

setDefaultTimeout(20 * 1000);

/** One World per scenario: holds the last response and anything the scenario created. */
class ApiWorld {
  constructor({ attach, parameters }) {
    this.attach = attach;
    this.parameters = parameters;
    this.baseUrl = BASE_URL;
    this.admin = ADMIN;
    this.token = null;      // admin session token, when a step logs in
    this.response = null;   // { status, headers, body, text }
    this.created = {};      // ids of data this scenario created (never touch others' data)
  }

  async request(method, path, { body, cookie, headers = {} } = {}) {
    const res = await fetch(`${this.baseUrl}${path}`, {
      method,
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
      redirect: 'manual',
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch { /* not JSON */ }
    this.response = { status: res.status, headers: res.headers, body: json, text };
    // Evidence in the HTML report, like in a bug report.
    await this.attach(`${method} ${path} → ${res.status}\n${text.slice(0, 1500)}`, 'text/plain');
    return this.response;
  }

  async loginAsAdmin() {
    const res = await this.request('POST', '/api/auth/login', { body: this.admin });
    const setCookie = res.headers.get('set-cookie') || '';
    const match = setCookie.match(/token=([^;]+)/);
    if (res.status !== 200 || !match) throw new Error(`Admin login failed (${res.status})`);
    this.token = match[1];
    this.loginSetCookie = setCookie;
  }

  adminCookie() {
    return this.token ? `token=${this.token}` : undefined;
  }

  uniqueName(prefix = 'BDD') {
    return `[AUTO] ${prefix} ${Date.now()}`;
  }
}

setWorldConstructor(ApiWorld);
