const { Given, When, Then } = require('@cucumber/cucumber');
const assert = require('node:assert/strict');

// ---------- Given ----------
Given('a guest message with valid details', function () {
  this.message = {
    name: this.uniqueName('Guest'),
    email: 'qa.bdd@example.com',
    phone: '01234567890',
    subject: 'Room availability',
    description: 'Hello, is the suite free next month? Automated BDD test.',
  };
});

Given('an empty guest message', function () {
  this.message = { name: '', email: '', phone: '', subject: '', description: '' };
});

Given('the {word} is {string}', function (field, value) {
  assert.ok(field in this.message, `Unknown message field "${field}"`);
  this.message[field] = value;
});

Given('a guest has sent a message to the hotel', async function () {
  this.message = {
    name: this.uniqueName('Guest'),
    email: 'guest.private@example.com',
    phone: '01234567890',
    subject: 'Private enquiry',
    description: 'Personal data used to check access control. Automated BDD test.',
  };
  const res = await this.request('POST', '/api/message', { body: this.message });
  assert.equal(res.status, 201, 'setup: the message could not be created');
  this.messageId = res.body.messageid;
  (this.created.messages ||= []).push(this.messageId);
});

// ---------- When ----------
When('the guest sends the message', async function () {
  const res = await this.request('POST', '/api/message', { body: this.message });
  if (res.status === 201 && res.body?.messageid) {
    this.messageId = res.body.messageid;
    (this.created.messages ||= []).push(this.messageId);
  }
});

When('I read that message', async function () {
  await this.request('GET', `/api/message/${this.messageId}`, { cookie: this.adminCookie() });
});

// ---------- Then ----------
Then('the message is accepted', function () {
  assert.equal(this.response.status, 201, 'a valid message should answer 201 Created');
  assert.ok(this.response.body?.messageid, 'the response should give the new message id');
});

Then('the hotel can read it in the admin inbox', async function () {
  await this.loginAsAdmin();
  const res = await this.request('GET', `/api/message/${this.messageId}`, { cookie: this.adminCookie() });
  assert.equal(res.status, 200);
  assert.equal(res.body.name, this.message.name);
  assert.equal(res.body.subject, this.message.subject);
});

Then('the hotel reads back exactly {string} in the {word}', async function (payload, field) {
  await this.loginAsAdmin();
  const res = await this.request('GET', `/api/message/${this.messageId}`, { cookie: this.adminCookie() });
  assert.equal(res.status, 200);
  assert.equal(res.body[field], payload, 'the payload should be stored unchanged, as plain data');
});

Then('the message list still works', async function () {
  const res = await this.request('GET', '/api/message', { cookie: this.adminCookie() });
  assert.equal(res.status, 200, 'after the payload, the message list should still load');
  assert.ok(Array.isArray(res.body?.messages));
});

Then('the message is refused with the error {string}', function (error) {
  assert.equal(this.response.status, 400);
  assert.ok(this.response.body?.fieldErrors?.includes(error),
    `expected "${error}" in ${JSON.stringify(this.response.body?.fieldErrors)}`);
});

Then('every field is reported in the errors', function () {
  assert.equal(this.response.status, 400);
  const errors = this.response.body.fieldErrors.join(' | ');
  for (const field of ['Name', 'Email', 'Phone', 'Subject', 'Message']) {
    assert.ok(errors.includes(field), `no error for ${field} in: ${errors}`);
  }
});

Then("I see the guest's email and phone", function () {
  assert.equal(this.response.status, 200);
  assert.equal(this.response.body.email, this.message.email);
  assert.equal(this.response.body.phone, this.message.phone);
});

Then("the response does not contain the guest's email or phone", function () {
  assert.ok(!this.response.text.includes(this.message.email), 'guest email is exposed');
  assert.ok(!this.response.text.includes(this.message.phone), 'guest phone is exposed');
});
