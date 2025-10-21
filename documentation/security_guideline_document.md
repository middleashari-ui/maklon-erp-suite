# Security Guidelines for Maklon-ERP-Suite

This document defines the security best practices and requirements for the **maklon-erp-suite**—a full-stack Next.js application tailored for Cosmetic Contract Manufacturing. It aligns with core security principles to ensure a robust, resilient, and compliant ERP platform.

---

## 1. Security by Design & Secure Defaults

- **Threat Modeling**: Identify and document key assets (user data, inventory records, financial entries) and threat vectors (injection, unauthorized access, data leakage) before implementation.
- **Secure Defaults**:
  - Enable HTTPS redirects (`next.config.js` and server-level).
  - Set `NODE_ENV=production` in deployment; disable verbose logging and debug flags.
  - Default to deny access on all new API routes until explicitly authorized.
- **Least Privilege**:
  - Database user: grant only `SELECT`, `INSERT`, `UPDATE`, `DELETE` on ERP tables; no admin DDL in production.
  - Docker containers: run as non-root user; drop unnecessary Linux capabilities.

---

## 2. Authentication, Session & Role-Based Access Control (RBAC)

### 2.1 Robust Authentication

- Use `better-auth` with the following configurations:
  - Enforce strong password policy: minimum 12 characters, mixed case, digits, symbols.
  - Store passwords with Argon2id or bcrypt (unique per-user salt).
- Ensure secure session cookies:
  - `HttpOnly`, `Secure`, `SameSite=Strict`.
  - Regenerate session identifiers upon login and privilege escalation.
  - Set idle and absolute timeouts (e.g., 15 min idle, 8 hr absolute).
- Implement Multi-Factor Authentication (MFA) for key roles (e.g., finance, system administrator).

### 2.2 Role-Based Access Control

- Define roles (e.g., `admin`, `warehouse_manager`, `accountant`, `qc_inspector`) in the database.
- Enforce server-side checks in every API route:
  ```ts
  // /app/api/finance/ledger/route.ts
  import { requireRole } from '@/lib/auth';

  export async function POST(req) {
    const user = await requireRole(req, ['accountant', 'admin']);
    // proceed with ledger entry creation
  }
  ```
- Do not trust client-provided role claims; always fetch permissions from the session store or database.

---

## 3. API & Business Logic Security

- **HTTPS Everywhere**: All internal and external calls must use TLS 1.2+ with HSTS.
- **Parameterized Queries & ORM Safety**:
  - Use Drizzle ORM or prepared statements to prevent SQL injection.
  - Validate all `where` and `orderBy` inputs (e.g., column names) against allow-lists.
- **Input Validation**:
  - Use `zod` or `Yup` schemas to validate and sanitize JSON payloads.
  - Enforce strict types on API handlers (TypeScript + runtime checks).
- **Rate Limiting & Throttling**:
  - Implement rate limits per IP or per user on sensitive endpoints (e.g., login, order creation).
- **CORS**:
  - Allow only authorized origins (e.g., ERP web domain) with specific HTTP methods.
- **CSRF Protection**:
  - Use anti-CSRF tokens for all state-changing POST/PUT/DELETE requests.

---

## 4. Data Protection & Privacy

- **Encryption in Transit**: Enforce TLS for all client–server and service–database communications.
- **Encryption at Rest**:
  - Enable Transparent Data Encryption (TDE) in PostgreSQL or use encrypted volumes.
- **Sensitive Data Handling**:
  - Never store PII or API keys in plaintext.
  - Use a secrets manager (e.g., HashiCorp Vault, AWS Secrets Manager) for database credentials, JWT signing keys, external API tokens.
- **Logging & Masking**:
  - Omit or mask sensitive fields (passwords, credit card numbers, social security) in logs and API error messages.
  - Implement structured logging (JSON) and centralized log aggregation (ELK, CloudWatch).

---

## 5. Frontend Security Practices

- **Output Encoding**:
  - Escape all user-provided data in React components to prevent XSS.
  - Use libraries like `DOMPurify` if rendering arbitrary HTML.
- **Content Security Policy (CSP)**:
  - Serve a strict CSP header (`script-src 'self' https://trusted-cdn.com`, `object-src 'none'`).
- **Secure Headers**:
  - `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: same-origin`
- **Cookie Storage**: Avoid `localStorage` for tokens; rely on HttpOnly cookies or in-memory storage with short TTLs.

---

## 6. Infrastructure & Deployment Security

- **Container Hardening**:
  - Use minimal base images (e.g., `node:18-alpine`).
  - Scan images for CVEs (Trivy, Clair) and rebuild on vulnerability alerts.
- **Configuration Management**:
  - Store infrastructure as code (Terraform, CloudFormation) with secure defaults and immutable infrastructure patterns.
- **Network Security**:
  - Expose only necessary ports (80/443) via a web proxy (Nginx, Envoy).
  - Place databases in private subnets; restrict inbound access to application servers.
- **Secrets Management**: Mount secrets at runtime using the platform’s secret injection mechanism; do not bake them into images.

---

## 7. Dependency & Change Management

- **Dependency Vetting**:
  - Use lockfiles (`package-lock.json`) and pin direct dependencies.
  - Regularly audit with `npm audit` or Snyk.
- **Automated Scanning**:
  - Integrate SCA tools in CI (GitHub Actions, GitLab CI) to catch new CVEs.
- **Library Updates**:
  - Apply minor and patch upgrades automatically; schedule quarterly reviews for major upgrades.

---

## 8. Monitoring, Incident Response & Audit

- **Real-Time Monitoring**:
  - Track application performance, error rates (Prometheus/Grafana, Datadog).
- **Audit Trails**:
  - Log all changes to inventory, financial ledgers, and user privileges with timestamps and user IDs.
- **Alerting & Incident Response**:
  - Define alerts for suspicious activities (multiple failed logins, excessive rate-limit hits).
  - Maintain an incident response playbook covering containment, eradication, and post-mortem.

---

## 9. Developer and Operational Best Practices

- **Secure Coding Standards**: Enforce linting rules (ESLint, Prettier) including security plugins (eslint-plugin-security).
- **Code Reviews**: Require at least one security-focused reviewer per PR for critical modules (auth, inventory, finance).
- **Testing**:
  - Unit tests for all business logic (e.g., FIFO, COGS calculations).
  - Integration/E2E tests (Playwright/Cypress) simulating real user workflows.
- **Secrets in CI**:
  - Use CI/CD secret stores; revoke tokens upon employee offboarding.
- **Continuous Hardening**:
  - Periodic penetration tests and code audits by external security teams.

---

By adhering to these guidelines, the **maklon-erp-suite** will achieve a defense-in-depth posture, ensuring data integrity, confidentiality, and availability for a mission-critical cosmetic manufacturing ERP system.