export const ACCOUNT_SESSIONS_PAGE_SIZE = 10;

export type AccountSession = {
  id: string;
  created_at: string | null;
  updated_at: string | null;
  user_agent: string | null;
  is_current: boolean;
};

export type AccountSessionsPage = {
  sessions: AccountSession[];
  total: number;
  limit: number;
  offset: number;
};

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const record = (value: unknown): value is Record<string, unknown> => value !== null && typeof value === 'object' && !Array.isArray(value);
const date = (value: unknown): value is string | null => value === null || (typeof value === 'string' && Number.isFinite(Date.parse(value)));

/** Reject unavailable/malformed RPCs instead of presenting a fabricated empty list. */
export function parseAccountSessionsPage(value: unknown): AccountSessionsPage {
  if (!record(value) || !Array.isArray(value.sessions)
    || !Number.isSafeInteger(value.total) || (value.total as number) < 0
    || !Number.isInteger(value.limit) || (value.limit as number) < 1 || (value.limit as number) > 50
    || !Number.isSafeInteger(value.offset) || (value.offset as number) < 0) throw new Error('Invalid session page');

  const sessions = value.sessions.map((row: unknown): AccountSession => {
    if (!record(row) || typeof row.id !== 'string' || !uuid.test(row.id)
      || !date(row.created_at) || !date(row.updated_at)
      || (row.user_agent !== null && typeof row.user_agent !== 'string')
      || typeof row.is_current !== 'boolean') throw new Error('Invalid account session');
    // Copy only the documented fields, even if an unexpected server field is added.
    return { id: row.id, created_at: row.created_at, updated_at: row.updated_at, user_agent: row.user_agent, is_current: row.is_current };
  });
  const total = value.total as number, limit = value.limit as number, offset = value.offset as number;
  if (sessions.length > limit || sessions.length > Math.max(0, total - offset)
    || new Set(sessions.map(row => row.id)).size !== sessions.length
    || sessions.filter(row => row.is_current).length > 1) throw new Error('Inconsistent session page');
  return { sessions, total, limit, offset };
}
