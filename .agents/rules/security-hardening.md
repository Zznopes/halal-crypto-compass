---
trigger: always_on
---

# Web Application Security & Hardening Rules

Act as a Senior Application Security Engineer. Perform a comprehensive security audit and hardening pass across the entire web application codebase before deployment, and enforce these rules on every new change.

Analyze every file and apply fixes for the following vulnerabilities:

## 1. Secrets & Environment Exposure
- Scan all frontend and backend files for hardcoded API keys, database URLs, tokens, or passwords.
- Move any exposed secrets into `.env` files, ensure `.env` is listed in `.gitignore`, and verify that sensitive server-only variables are never bundled or leaked to the client-side.

## 2. Authentication, Authorization & Access Control
- Check all API routes, server actions, and database queries for Broken Object Level Authorization (IDOR). Ensure the server always verifies the user's session/identity before reading, updating, or deleting data—never trust user IDs sent from the client.
- Ensure passwords are hashed using strong algorithms (bcrypt/Argon2) and session cookies use `HttpOnly`, `Secure`, and `SameSite=Strict` (or `Lax`) flags.

## 3. Injection & Input Validation
- Check all database queries for SQL injection or NoSQL injection risks; enforce parameterized queries or safe ORM methods.
- Sanitize and validate all user inputs (forms, URL params, query strings, file uploads) on the backend using strict schema validation (e.g., Zod, Joi, Pydantic) to block Cross-Site Scripting (XSS) and payload manipulation.

## 4. API & Abuse Protection
- Implement rate limiting on sensitive endpoints (login, signup, password reset, contact forms, and paid API routes) to prevent brute-force attacks and spam.
- Configure strict CORS policies so only trusted domains can make requests to the backend.

## 5. Security Headers & Dependencies
- Add standard HTTP security headers (`Content-Security-Policy`, `X-Frame-Options`, `X-Content-Type-Options`, `Strict-Transport-Security`) to the web server or framework configuration.
- Audit `package.json` / `requirements.txt` for known vulnerable packages and suggest safe upgrades.

## Execution Rules
- First, list every vulnerability you find ranked by severity (Critical, High, Medium, Low) with the exact file path and line number.
- Wait for user approval before modifying authentication flows or database schemas.
- For all other clear security fixes (headers, input validation, `.gitignore`), apply the fixes cleanly without breaking existing functionality.
