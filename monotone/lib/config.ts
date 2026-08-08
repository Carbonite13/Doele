/**
 * lib/config.ts
 *
 * Central configuration module. Every environment variable and derived constant
 * is resolved here once at module load time. All other modules must import from
 * this file rather than reading `process.env` directly, so misconfiguration is
 * caught in one place and early.
*/

function requireEnv(key: string, fallback?: string): string {
    const value = process.env[key] ?? fallback;
    if (!value) {
        throw new Error(
            `[config] Missing required environment variable: ${key}. ` +
            `Set it in .env.local or your deployment environment.`
        );
    }
    return value;
}

// ---------------------------------------------------------------------------
// Auth / JWT
// ---------------------------------------------------------------------------

/** Secret used to sign and verify JWT tokens. Must be at least 32 characters. */
export const JWT_SECRET = requireEnv(
    'JWT_SECRET',
    'dipole-monotone-secret-key-2026-change-in-production'
);

/** Name of the HTTP-only cookie that carries the auth token. */
export const SESSION_COOKIE = 'auth_token';

/** JWT token lifetime in seconds (default: 7 days). */
export const TOKEN_TTL_S = parseInt(
    process.env.TOKEN_TTL_S ?? String(60 * 60 * 24 * 7),
    10
);

/**
 * How many seconds before expiry a token is considered "near expiry" and
 * should be silently rotated on GET /api/auth/me (default: 24 h).
 */
export const TOKEN_ROTATION_WINDOW_S = parseInt(
    process.env.TOKEN_ROTATION_WINDOW_S ?? String(60 * 60 * 24),
    10
);

// ---------------------------------------------------------------------------
// Database
// ---------------------------------------------------------------------------

/** Filesystem path for the SQLite database file. */
export const DB_STORAGE = process.env.DB_STORAGE ?? 'database.sqlite';

// ---------------------------------------------------------------------------
// Application
// ---------------------------------------------------------------------------

export const NODE_ENV = process.env.NODE_ENV ?? 'development';
export const IS_PRODUCTION = NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// Password policy
// ---------------------------------------------------------------------------

/** Minimum length enforced for new passwords. */
export const PASSWORD_MIN_LENGTH = 8;

/** bcrypt work factor. */
export const BCRYPT_ROUNDS = 10;
