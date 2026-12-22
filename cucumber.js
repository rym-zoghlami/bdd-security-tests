// Profiles:
//   default – everything that must pass (blocks CI)
//   audit   – open security findings tagged @known-issue (expected to fail until fixed)
//   all     – both
const common = {
  paths: ['features/**/*.feature'],
  require: ['features/support/**/*.js', 'features/step_definitions/**/*.js'],
  format: ['progress-bar', 'summary'],
  formatOptions: { snippetInterface: 'async-await' },
};

module.exports = {
  default: { ...common, tags: 'not @known-issue', format: [...common.format, 'html:reports/report.html', 'json:reports/report.json'] },
  audit: { ...common, tags: '@known-issue', format: [...common.format, 'html:reports/audit.html'] },
  all: { ...common, format: [...common.format, 'html:reports/all.html'] },
};
