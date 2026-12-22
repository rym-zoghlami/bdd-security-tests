# BDD & Security Tests: Cucumber (Gherkin) + OWASP checks

[![BDD & security tests](https://github.com/rym-zoghlami/bdd-security-tests/actions/workflows/tests.yml/badge.svg)](https://github.com/rym-zoghlami/bdd-security-tests/actions/workflows/tests.yml)
![Cucumber](https://img.shields.io/badge/Cucumber-11-23D96C?logo=cucumber&logoColor=white)
![Gherkin](https://img.shields.io/badge/Gherkin-BDD-5B9BD5)
![OWASP](https://img.shields.io/badge/OWASP-Top%2010-000000?logo=owasp&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-blue)

Behaviour-driven tests for the API of **Shady Meadows B&B** ([automationintesting.online](https://automationintesting.online)), a public hotel demo site.
The scenarios are written in **Gherkin**, so a product owner can read them, and they cover both **business rules** and **security checks based on the OWASP Top 10**.

## Example

```gherkin
@security @owasp-A01
Scenario: Admin action with a forged token is refused
  Given I use the session token "forged-token-123"
  When I send "POST" to "/api/room"
  Then the request is refused as unauthorised
```

## What is covered

| Feature | OWASP | Scenarios | Result |
|---|---|---|---|
| Guest contacts the hotel | – | valid message · boundary values on 5 fields (Scenario Outline) · empty message | ✅ 7 pass |
| Access control on admin data | A01 | admin actions without a session / with a forged token are refused · admin reads a message | ✅ 5 pass |
| Admin authentication | A07 | valid login + token check · 3 wrong-credential cases | ✅ 4 pass |
| Injection | A03 | SQL injection at login · XSS and SQL payloads in messages are stored as plain data and the inbox still works | ✅ 4 pass |
| **Open findings** (`@known-issue`) | A01 · A05 | see below | ❌ 7 fail, as expected |

**Last run: 21 scenarios / 79 steps passing · 7 open security findings.**

## Security findings on the demo site

These scenarios describe the **secure behaviour**, so they fail until the issue is fixed. They are tagged `@known-issue` and run in a separate, non-blocking CI job: the pipeline stays green, and the findings stay visible.

| # | Finding | OWASP | Severity |
|---|---|---|---|
| 1 | A guest's message, **including their email and phone**, can be read through `GET /api/message/{id}` **without logging in** | A01 Broken Access Control | 🔴 High |
| 2 | The session cookie has no `HttpOnly`, `Secure` or `SameSite` flag (`token=…; Path=/`) | A05 Security Misconfiguration | 🟠 Medium |
| 3 | Missing `Strict-Transport-Security` header | A05 | 🟠 Medium |
| 4 | Missing `X-Content-Type-Options` header | A05 | 🟠 Medium |
| 5 | Missing `Content-Security-Policy` header | A05 | 🟠 Medium |
| 6 | `X-Powered-By: Next.js` reveals the framework | A05 | 🟢 Low |
| 7 | A 400 error returns **internal Java class and method names** | A05 | 🟢 Low |

When a finding is fixed, its scenario starts passing: remove the tag and it becomes a regression test.

## Good practices shown
- **Gherkin as living documentation.** `Rule:`, `Scenario Outline` and `Examples` tables keep the specification and the tests in one place.
- **Tags drive execution.** `@security`, `@owasp-A01`, `@severity-high`, `@known-issue`; profiles in `cucumber.js` pick what runs.
- **Ethical testing.** The tests read **only the data they created**, never other visitors' messages, and an `After` hook **deletes** every message a scenario created.
- **Evidence in the report.** Every request and response is attached to the Cucumber HTML report.
- **No extra HTTP library.** Native `fetch` (Node 18+) inside a custom `World`.

## Run it

```bash
npm install
npm test              # functional + security (must pass)   → reports/report.html
npm run test:audit    # open findings (@known-issue)        → reports/audit.html
npm run test:all      # everything
npx cucumber-js --tags "@owasp-A01"     # one OWASP category
```

## Project structure
```
features/
  contact_message.feature
  security/
    access_control.feature          A01
    authentication.feature          A07 (+ cookie flags, A05)
    injection.feature               A03
    headers_and_disclosure.feature  A05
  step_definitions/   message.steps.js · security.steps.js
  support/            world.js (API client, sessions) · hooks.js (cleanup)
cucumber.js           profiles: default / audit / all
```

> Only run security tests against systems you are allowed to test. The target here is a public site made for test practice, and the tests send a handful of requests, no load and no brute force.

---
Part of my [QA portfolio](https://rym-zoghlami.github.io/qa-portfolio/) · Rim Zoghlami, QA Engineer
