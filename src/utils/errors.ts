import type { TFunction } from 'i18next';

type ErrorLike = {
  message?: unknown;
  status?: unknown;
  name?: unknown;
};

const toStringSafe = (v: unknown) => {
  if (typeof v === 'string') return v;
  if (v == null) return '';
  try {
    return String(v);
  } catch {
    return '';
  }
};

export const getErrorMessage = (error: unknown, t: TFunction) => {
  const e = (error ?? {}) as ErrorLike;
  const raw = toStringSafe(e.message) || toStringSafe(error);
  const msg = raw.trim();

  if (!msg) return t('common.errorDesc');

  const lower = msg.toLowerCase();

  if (lower.includes('no api key found') || lower.includes('apikey')) {
    return t('common.misconfiguredSupabase');
  }

  if (lower.includes('network request failed') || lower.includes('failed to fetch')) {
    return t('common.networkError');
  }

  if (lower.includes('permission') || lower.includes('not authorized') || lower.includes('not allowed')) {
    return t('common.permissionDenied');
  }

  if (msg.includes('Invalid login credentials')) return t('auth.invalidCredentials');
  if (msg.includes('Email not confirmed')) return t('auth.emailNotConfirmed');

  return msg;
};
