# G5: accounts (register, login, update)

**Concepts:** K11 · K18 · K19 · K20 · K22. Glossary: [README.md](README.md).

**What this gate built.** Accounts: `POST /api/auth/register`, `POST /api/auth/login` and `PUT /api/auth/update` in `routes/authRoutes.js`, a small middleware that checks the login token, and 14 tests. Four rulings shaped it: tokens expire after one hour (D-04); update knows the user from the token, not from a header (D-05); a failed login always answers 401 with one message; rate limiting is logged as debt for S3 (TD-14).

## Read-along tour

### K11 Input validation

1. **Open** [`/giftlink-backend/routes/authRoutes.js`](../../giftlink-backend/routes/authRoutes.js). **Look at** `body('firstName').trim().notEmpty()`, `body('email').trim().isEmail()` and `rejectInvalid`.
2. **What it does:** each `body(...)` line is a rule that runs before the handler. `rejectInvalid` collects the failures and answers **400** with every failed field, so the handler only ever sees clean input. The course's update route called `validationResult` with no rules defined, so it checked nothing; here every route has its rules.
3. **C#/.NET twin:** `[Required]`, `[EmailAddress]` on a request model, or a FluentValidation validator, with `[ApiController]` returning 400 automatically.

### K18 Password hashing

1. **In** `authRoutes.js`, **look at** `bcrypt.hash(req.body.password, await bcrypt.genSalt(10))` in register and `bcrypt.compare(...)` in login.
2. **What it does:** only a salted hash is stored. bcrypt is deliberately slow (cost 10 ≈ 2¹⁰ rounds), so guessing passwords from a stolen database is expensive, and the salt means two equal passwords store differently. Login hashes the attempt the same way and compares.
3. **Look at** `NO_USER_HASH`: an unknown email is still compared against a hash, so it takes as long as a wrong password and response time doesn't reveal which emails exist.
4. **C#/.NET twin:** ASP.NET Core Identity's `PasswordHasher<TUser>`.

### K19 JWT

1. **In** `authRoutes.js`, **look at** `signToken`: `jwt.sign({ user: { id } }, secret, { expiresIn: TOKEN_LIFETIME })`, where `TOKEN_LIFETIME` is `'1h'`.
2. **What it does:** a JWT is three base64 parts: header, payload (`{ user: { id }, iat, exp }`) and a signature made with `JWT_SECRET`. Anyone can read the payload, so it holds only the id; nobody without the secret can change it without breaking the signature. After `exp` (one hour, D-04), the token is refused.
3. **Try:** paste a token from the register call into a JWT decoder and see the payload, not the password.
4. **C#/.NET twin:** `JwtSecurityTokenHandler.CreateToken(...)` with `Expires = DateTime.UtcNow.AddHours(1)`.

### K20 Bearer header and auth middleware

1. **Open** [`/giftlink-backend/middleware/requireAuth.js`](../../giftlink-backend/middleware/requireAuth.js). **Look at** the split of `Authorization: Bearer <token>` and `jwt.verify(...)`.
2. **What it does:** the middleware runs before the update handler. No token, a forged one or an expired one → **401**. A good one → `req.userId` is set from the token, and update changes that user and no other.
3. **Why it changed (D-05):** the course's update took the user from an `email` header, so anyone who knew an email could rename that account. The round trip shows that call now gets 401 `Login required`.
4. **C#/.NET twin:** `AddAuthentication().AddJwtBearer(...)` plus `[Authorize]`, with the id read from `User.FindFirst(...)`.

### K22 Secrets hygiene (the token half)

1. **Open** `giftlink-backend/.env.sample`: `JWT_SECRET` is a placeholder. The real value in the git-ignored `.env` is 96 random characters, generated on this machine.
2. **Look at** [`register.txt`](../evidence/register.txt) and [`login.txt`](../evidence/login.txt): every `authtoken` value reads `<cut>`, as the labs require. A token is a key to the account for its lifetime.
3. **Look at** `signToken`: if `JWT_SECRET` is missing it throws instead of signing with an empty secret.
4. **C#/.NET twin:** the signing key in user-secrets or Key Vault, never in `appsettings.json`.

## Try it

With `npm start` running in `giftlink-backend`:

```bash
curl -X POST http://localhost:3060/api/auth/login -H 'Content-Type: application/json' -d '{"email":"demo.user@example.com","password":"wrong"}'
```

Expected: `{"error":"Invalid email or password"}` with status 401, the same as for an email that doesn't exist.

## Questions this doc answers

- Where are request bodies checked, and what does a client get back when a field is wrong?
- Why can't someone with the database read the passwords?
- What's inside a login token, and why doesn't it matter that anyone can read it?
- Why does a token stop working after an hour?
- How does update know which user is calling, and what was wrong with the course's email header?
- Why does a wrong password look exactly like an unknown email?
