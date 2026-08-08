# Security — Authentication & Session Management

> **OpenAPI version**: 3.1.0  
> **Base URL**: `/api/auth`  
> **Auth scheme**: HTTP-only cookie (`auth_token`, JWT HS256)

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                        Request lifecycle                             │
│                                                                      │
│  Browser ──► proxy.ts (route guard, cookie-only check)              │
│               │                                                      │
│               ├── Protected route + no valid cookie → redirect /login│
│               ├── Auth route + valid cookie → redirect /dashboard    │
│               └── Pass through → Next.js handler                    │
│                                                                      │
│  API Handler ──► lib/dal.ts (verifySession / requireSession)        │
│                   └── lib/auth.ts (verifyToken, rotateTokenIfNeeded) │
│                        └── lib/config.ts (JWT_SECRET, SESSION_COOKIE)│
└──────────────────────────────────────────────────────────────────────┘
```

### Key components

| File | Role |
|---|---|
| `lib/config.ts` | Central env/config module — single source of truth for all runtime constants |
| `lib/auth.ts` | JWT sign/verify, token rotation, cookie options |
| `lib/dal.ts` | Data Access Layer — `verifySession()`, `requireSession()`, `getAuthenticatedUser()` |
| `lib/db.ts` | Sequelize singleton + User model |
| `proxy.ts` | Next.js route guard — optimistic cookie check, no DB |
| `app/api/auth/` | REST API route handlers |

### Session model

- **Stateless JWT cookies** — no server-side session store.  
- Token signed with HS256, default TTL **7 days** (configurable via `TOKEN_TTL_S`).
- Cookie flags: `HttpOnly`, `Secure` (production only), `SameSite=Lax`.

### Token rotation

Two-layer rotation strategy:

1. **Silent rotation** — `GET /api/auth/me` automatically re-issues a fresh token if the current one is within `TOKEN_ROTATION_WINDOW_S` (default 24 h) of expiry. The client receives the new token transparently in the `Set-Cookie` header.  
2. **Explicit rotation** — `POST /api/auth/refresh` lets clients proactively rotate their token at any time (e.g. on app resume).

### Password security

- Passwords hashed with **bcrypt** (work factor 10, configurable via `BCRYPT_ROUNDS`).  
- Minimum length **8 characters** (configurable via `PASSWORD_MIN_LENGTH`).  
- Login errors use a single generic message to prevent user enumeration.

---

## OpenAPI 3.1 Specification

```yaml
openapi: "3.1.0"

info:
  title: Monotone Auth API
  version: "1.0.0"
  description: |
    JWT cookie-based authentication and session management for the Monotone /
    DIPOLE platform. All tokens are delivered via HTTP-only cookies; clients
    do not need to handle tokens directly.
  contact:
    name: DIPOLE Makers Studio

servers:
  - url: /api/auth
    description: Auth API (relative, same origin)

# ---------------------------------------------------------------------------
# Shared schemas
# ---------------------------------------------------------------------------
components:
  schemas:

    User:
      type: object
      description: Safe user representation (no passwordHash).
      properties:
        id:
          type: integer
          example: 42
        email:
          type: string
          format: email
          example: "ada@dipole.studio"
        name:
          type: string
          example: "Ada Lovelace"
        createdAt:
          type: string
          format: date-time
          example: "2026-08-08T12:00:00.000Z"
      required: [id, email, name]

    AuthSuccess:
      type: object
      properties:
        success:
          type: boolean
          example: true
        user:
          $ref: "#/components/schemas/User"
      required: [success, user]

    ErrorResponse:
      type: object
      properties:
        error:
          type: string
          example: "Invalid email or password"
      required: [error]

    MessageResponse:
      type: object
      properties:
        success:
          type: boolean
        message:
          type: string
      required: [success, message]

  responses:
    Unauthorized:
      description: Missing or invalid session cookie.
      content:
        application/json:
          schema:
            $ref: "#/components/schemas/ErrorResponse"
          example:
            error: "Authentication required"

    InternalError:
      description: Unexpected server error.
      content:
        application/json:
          schema:
            $ref: "#/components/schemas/ErrorResponse"
          example:
            error: "Internal server error"

  # Auth cookie — set by the server, read by the server. Clients never touch it.
  securitySchemes:
    cookieAuth:
      type: apiKey
      in: cookie
      name: auth_token
      description: |
        HTTP-only JWT cookie. Set automatically on login/register.
        Rotated transparently by GET /me or explicitly via POST /refresh.

# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------
paths:

  /register:
    post:
      operationId: registerUser
      summary: Register a new user account
      description: |
        Creates a new user, hashes the password with bcrypt, signs a JWT,
        and sets the `auth_token` cookie. Returns **201 Created** on success.
      tags: [Authentication]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                  format: email
                  example: "ada@dipole.studio"
                password:
                  type: string
                  minLength: 8
                  example: "securePass1!"
                name:
                  type: string
                  example: "Ada Lovelace"
              required: [email, password]
      responses:
        "201":
          description: Account created. `auth_token` cookie is set.
          headers:
            Set-Cookie:
              description: HTTP-only auth cookie containing a signed JWT.
              schema:
                type: string
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/AuthSuccess"
        "400":
          description: Validation error (missing fields, bad email, short password).
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
              examples:
                missingFields:
                  value: { error: "Email and password are required" }
                badEmail:
                  value: { error: "Invalid email format" }
                shortPassword:
                  value: { error: "Password must be at least 8 characters" }
        "409":
          description: Email already registered.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
              example:
                error: "An account with this email already exists"
        "500":
          $ref: "#/components/responses/InternalError"

  /login:
    post:
      operationId: loginUser
      summary: Authenticate with email and password
      description: |
        Verifies credentials against the database. On success, signs a JWT and
        sets the `auth_token` cookie. Uses a generic error message on failure
        to prevent user enumeration.
      tags: [Authentication]
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                email:
                  type: string
                  format: email
                  example: "ada@dipole.studio"
                password:
                  type: string
                  example: "securePass1!"
              required: [email, password]
      responses:
        "200":
          description: Login successful. `auth_token` cookie is set.
          headers:
            Set-Cookie:
              description: HTTP-only auth cookie containing a signed JWT.
              schema:
                type: string
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/AuthSuccess"
        "400":
          description: Missing or malformed fields.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
        "401":
          description: Invalid credentials (generic to prevent enumeration).
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
              example:
                error: "Invalid email or password"
        "500":
          $ref: "#/components/responses/InternalError"

  /logout:
    post:
      operationId: logoutUser
      summary: End the current session
      description: |
        Clears the `auth_token` cookie by setting its expiry to the epoch.
        No request body required. Safe to call even if not authenticated.
      tags: [Session]
      security:
        - cookieAuth: []
      responses:
        "200":
          description: Session ended.
          headers:
            Set-Cookie:
              description: Expired auth cookie (clears the browser cookie).
              schema:
                type: string
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/MessageResponse"
              example:
                success: true
                message: "Logged out successfully"
        "500":
          $ref: "#/components/responses/InternalError"

  /me:
    get:
      operationId: getCurrentUser
      summary: Get the authenticated user's profile
      description: |
        Reads the session cookie, verifies the JWT, and returns the user record
        from the database (safe fields only).

        **Token rotation**: if the current token is within 24 hours of expiry,
        a fresh token is silently issued and returned via `Set-Cookie`.
      tags: [Session]
      security:
        - cookieAuth: []
      responses:
        "200":
          description: Authenticated. User profile returned.
          headers:
            Set-Cookie:
              description: |
                Present only when silent token rotation occurs (token near expiry).
              schema:
                type: string
          content:
            application/json:
              schema:
                type: object
                properties:
                  authenticated:
                    type: boolean
                    example: true
                  user:
                    $ref: "#/components/schemas/User"
        "401":
          description: No valid session cookie.
          content:
            application/json:
              schema:
                type: object
                properties:
                  authenticated:
                    type: boolean
                    example: false
                  user:
                    type: "null"
        "404":
          description: Session valid but user no longer exists in the database.
          content:
            application/json:
              schema:
                type: object
                properties:
                  authenticated:
                    type: boolean
                    example: false
                  user:
                    type: "null"
        "500":
          $ref: "#/components/responses/InternalError"

  /refresh:
    post:
      operationId: refreshToken
      summary: Explicitly rotate the session token
      description: |
        Reads the current `auth_token` cookie, verifies it, and issues a
        brand-new JWT with a full fresh TTL (token rotation). Use this endpoint
        to proactively renew a session — e.g. on app resume or before a
        long operation.

        Returns **401** if the cookie is absent or the token has already expired.
      tags: [Session]
      security:
        - cookieAuth: []
      responses:
        "200":
          description: Token rotated. New `auth_token` cookie is set.
          headers:
            Set-Cookie:
              description: Fresh HTTP-only auth cookie with a full new TTL.
              schema:
                type: string
          content:
            application/json:
              schema:
                type: object
                properties:
                  success:
                    type: boolean
                    example: true
                  message:
                    type: string
                    example: "Token rotated successfully"
                  user:
                    $ref: "#/components/schemas/User"
        "401":
          $ref: "#/components/responses/Unauthorized"
        "500":
          $ref: "#/components/responses/InternalError"

  /password:
    post:
      operationId: changePassword
      summary: Change the authenticated user's password
      description: |
        Verifies the current password, then replaces it with a freshly
        bcrypt-hashed new password. Requires an active session.

        The session cookie is **not** invalidated after a password change —
        the user remains logged in. To force re-login on all devices, call
        `POST /logout` after this endpoint.
      tags: [Account]
      security:
        - cookieAuth: []
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              properties:
                currentPassword:
                  type: string
                  example: "oldPass1!"
                newPassword:
                  type: string
                  minLength: 8
                  example: "newSecurePass2@"
              required: [currentPassword, newPassword]
      responses:
        "200":
          description: Password updated.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/MessageResponse"
              example:
                success: true
                message: "Password updated successfully"
        "400":
          description: Validation failure (missing fields or new password too short).
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
              examples:
                missingFields:
                  value: { error: "currentPassword and newPassword are required" }
                tooShort:
                  value: { error: "New password must be at least 8 characters" }
        "401":
          description: Not authenticated, or current password is incorrect.
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/ErrorResponse"
              examples:
                notAuthenticated:
                  value: { error: "Authentication required" }
                wrongPassword:
                  value: { error: "Current password is incorrect" }
        "500":
          $ref: "#/components/responses/InternalError"
```

---

## Configuration Reference

All values are loaded at startup from `lib/config.ts`. Set them via `.env.local`.

| Variable | Default | Description |
|---|---|---|
| `JWT_SECRET` | *(built-in fallback — change in prod)* | HS256 signing secret |
| `TOKEN_TTL_S` | `604800` (7 days) | Token lifetime in seconds |
| `TOKEN_ROTATION_WINDOW_S` | `86400` (24 h) | Silent rotation threshold |
| `DB_STORAGE` | `database.sqlite` | SQLite file path |
| `PASSWORD_MIN_LENGTH` | `8` | Minimum password length |
| `BCRYPT_ROUNDS` | `10` | bcrypt work factor |

> [!CAUTION]
> Always set a strong `JWT_SECRET` in production. The built-in fallback is only for local development.

---

## Route Guard (proxy.ts)

The `proxy.ts` file intercepts all non-API, non-static requests before they reach the page handler.

| Condition | Action |
|---|---|
| Unauthenticated → protected route (`/dashboard/**`) | Redirect to `/login?next=<path>` |
| Authenticated → auth-only route (`/login`, `/signup`) | Redirect to `/dashboard` |
| Everything else | Pass through |

The guard performs **only cookie-level verification** (no DB calls) to keep it fast and Edge-compatible.
