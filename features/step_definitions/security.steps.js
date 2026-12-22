const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');

// ---------- sessions ----------
Given('I am not logged in', function () {
  this.token = null;
});

Given('I use the session token {string}', function (token) {
  this.token = token;
});

Given('I am logged in as the administrator', async function () {
  await this.loginAsAdmin();
});

When("I log in with the administrator's credentials", async function () {
  await this.loginAsAdmin();
});

When('I log in as {string} with password {string}', async function (username, password) {
  await this.request('POST', '/api/auth/login', { body: { username, password } });
});

// ---------- generic requests ----------
When('I send {string} to {string}', async function (method, path) {
  const body = method === 'POST' && path === '/api/room'
    ? { roomName: '999', type: 'Single', accessible: true, roomPrice: 1, features: ['TV'] }
    : undefined;
  await this.request(method, path, { body, cookie: this.adminCookie() });
});

When('I open the home page', async function () {
  await this.request('GET', '/', { headers: { Accept: 'text/html' } });
});

// ---------- outcomes ----------
Then('the request is refused as unauthorised', function () {
  assert.ok([401, 403].includes(this.response.status),
    `expected 401 or 403, got ${this.response.status}`);
});

Then('the login is refused', function () {
  assert.ok([401, 403].includes(this.response.status),
    `expected the login to be refused, got ${this.response.status}`);
});

Then('a session token is issued', function () {
  assert.ok(this.token, 'no token cookie after a valid login');
});

Then('no session token is issued', function () {
  const setCookie = this.response.headers.get('set-cookie') || '';
  assert.ok(!/token=/.test(setCookie), `a token was issued: ${setCookie}`);
});

Then('the token is accepted by the token check', async function () {
  const res = await this.request('POST', '/api/auth/validate', { body: { token: this.token } });
  assert.equal(res.status, 200);
});

Then('the session cookie has the {string} flag', function (flag) {
  assert.match(this.loginSetCookie, new RegExp(`;\\s*${flag}\\b`, 'i'),
    `Set-Cookie is "${this.loginSetCookie}"`);
});

Then('the session cookie has a {string} policy', function (attr) {
  assert.match(this.loginSetCookie, new RegExp(`;\\s*${attr}=(Strict|Lax)`, 'i'),
    `Set-Cookie is "${this.loginSetCookie}"`);
});

Then('the response has the {string} header', function (header) {
  assert.ok(this.response.headers.has(header), `missing header ${header}`);
});

Then('the response does not have the {string} header', function (header) {
  assert.ok(!this.response.headers.has(header),
    `${header}: ${this.response.headers.get(header)}`);
});

Then('the error response does not mention internal class names', function () {
  assert.equal(this.response.status, 400);
  assert.ok(!/\b(com|org)\.[a-z]+\.[A-Za-z.]+/.test(this.response.text),
    'the error message contains Java package/class names');
});
