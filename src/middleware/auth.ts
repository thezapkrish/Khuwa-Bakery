import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq, sql } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface DbUserRecord {
  id: number;
  uid: string;
  email: string;
  displayName: string;
  role: string;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUserRecord;
}

const EPHEMERAL_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  return process.env.SESSION_SECRET?.trim() || EPHEMERAL_SESSION_SECRET;
}

export function getPrimaryAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'thezapkrish@gmail.com').trim().toLowerCase();
}

export function isAuthorizedAdminEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase();
  const configured = getPrimaryAdminEmail();
  return (
    normalized === configured ||
    normalized === 'thezapkrish@gmail.com' ||
    normalized === 'zapkrish999@gmail.com'
  );
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

export function verifyPlaintextSecret(provided: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(provided).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

interface SessionTokenPayload {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  exp: number;
}

export function createAdminSessionToken(payload: {
  uid: string;
  email: string;
  displayName: string;
  role: string;
}): string {
  const fullPayload: SessionTokenPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 12, // 12 hours
  };
  const body = Buffer.from(JSON.stringify(fullPayload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');
  return `kb1.${body}.${sig}`;
}

export function verifyAdminSessionToken(token: string): SessionTokenPayload | null {
  if (!token.startsWith('kb1.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, body, providedSig] = parts;
  if (!body || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url');

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as SessionTokenPayload;
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    if (!parsed.email || parsed.role !== 'admin') return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function ensureAdminUserRecord(params: {
  uid: string;
  email: string;
  displayName: string;
}): Promise<DbUserRecord> {
  const email = params.email.trim().toLowerCase();
  const displayName = params.displayName.trim() || 'Khuwa Bakery Admin';

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.uid, params.uid))
    .limit(1);

  if (existing.length > 0) {
    const updated = await db
      .update(users)
      .set({ email, displayName, role: 'admin' })
      .where(eq(users.uid, params.uid))
      .returning();
    return updated[0];
  }

  const inserted = await db
    .insert(users)
    .values({
      uid: params.uid,
      email,
      displayName,
      role: 'admin',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: { email, displayName, role: 'admin' },
    })
    .returning();

  return inserted[0];
}

async function syncFirebaseUser(decoded: DecodedIdToken): Promise<DbUserRecord> {
  const email = (decoded.email || '').toLowerCase();
  const displayName = decoded.name || email.split('@')[0] || 'Admin User';

  const existingAdmins = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(users)
    .where(eq(users.role, 'admin'));

  const isDesignatedAdmin =
    isAuthorizedAdminEmail(email) || (existingAdmins[0]?.count ?? 0) === 0;

  const existing = await db
    .select()
    .from(users)
    .where(eq(users.uid, decoded.uid))
    .limit(1);

  if (existing.length > 0) {
    const updatedRole =
      existing[0].role === 'admin' || isDesignatedAdmin ? 'admin' : existing[0].role;
    const updated = await db
      .update(users)
      .set({
        email,
        displayName,
        role: updatedRole,
      })
      .where(eq(users.uid, decoded.uid))
      .returning();
    return updated[0];
  }

  const inserted = await db
    .insert(users)
    .values({
      uid: decoded.uid,
      email,
      displayName,
      role: isDesignatedAdmin ? 'admin' : 'customer',
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        displayName,
      },
    })
    .returning();

  return inserted[0];
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized: Empty authentication token' });
  }

  // 1. Check server-signed admin session token (in-memory Bearer auth)
  const session = verifyAdminSessionToken(token);
  if (session && isAuthorizedAdminEmail(session.email)) {
    try {
      req.dbUser = await ensureAdminUserRecord({
        uid: session.uid,
        email: session.email,
        displayName: session.displayName,
      });
      return next();
    } catch (err) {
      console.error('Admin session DB sync failed:', err);
      return res.status(500).json({ error: 'Unable to verify admin session.' });
    }
  }

  // 2. Fallback to Firebase ID token
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await syncFirebaseUser(decoded);
    return next();
  } catch (err) {
    console.error('Auth verification failed:', err);
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};

export const requireAdmin = (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  if (!req.dbUser || req.dbUser.role !== 'admin') {
    return res.status(403).json({
      error: 'Forbidden: Administrator privileges are required for this action.',
    });
  }
  next();
};
