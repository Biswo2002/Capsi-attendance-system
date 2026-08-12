import AppStorage, { appStorageReady } from '$/utils/AppStorage';
import { STORAGE_KEYS } from '$/utils/storageKeys';

export type AuthSession = {
  phone: string;
  loggedInAt: string;
};

function isSession(value: unknown): value is AuthSession {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const session = value as AuthSession;
  return (
    typeof session.phone === 'string' &&
    session.phone.length === 10 &&
    typeof session.loggedInAt === 'string'
  );
}

export async function loadAuthSession(): Promise<AuthSession | null> {
  await appStorageReady;
  const raw = AppStorage.getItem(STORAGE_KEYS.AUTH_SESSION);
  return isSession(raw) ? raw : null;
}

export async function saveAuthSession(session: AuthSession): Promise<void> {
  await AppStorage.setItem(
    STORAGE_KEYS.AUTH_SESSION,
    session as unknown as Record<string, unknown>,
  );
}

export async function clearAuthSession(): Promise<void> {
  await AppStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
}

export function maskPhone(phone: string): string {
  if (phone.length !== 10) {
    return phone;
  }
  return `+91 ${phone.slice(0, 2)}•••• ${phone.slice(8)}`;
}

export function formatPhonePretty(phone: string): string {
  if (phone.length !== 10) {
    return phone;
  }
  return `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
}
