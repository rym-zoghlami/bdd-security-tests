const { After } = require('@cucumber/cucumber');

// Clean up: delete every message this scenario created (needs an admin session).
After(async function () {
  const ids = this.created.messages || [];
  if (!ids.length) return;
  if (!this.token) await this.loginAsAdmin();
  for (const id of ids) {
    await this.request('DELETE', `/api/message/${id}`, { cookie: this.adminCookie() });
  }
});
