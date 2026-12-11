# `.github` Index

Repository governance, issue intake templates, and automated CI configuration for GiftLink.

| Path | Purpose | Scope |
|---|---|---|
| [`ISSUE_TEMPLATE/user-story.md`](ISSUE_TEMPLATE/user-story.md) | Agile user story intake template with fenced Gherkin acceptance criteria and `new` triage label | Planning / Backlog |
| [`pull_request_template.md`](pull_request_template.md) | Pull request verification template requiring `Closes #N`, `Target SemVer`, and `G0`–`G6` gate checks | Code Review |
| [`workflows/ci.yml`](workflows/ci.yml) | GitHub Actions `ci` job running ESLint, backend/sentiment/frontend tests against MongoDB 8.2, and production build | Continuous Integration |
