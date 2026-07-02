import { config } from '../config.js';
import { readCache, writeCache } from './cache.js';

const CACHE_KEY = 'license_validation';
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24 hours

export async function validateLicense(apiKey) {
  if (!apiKey) return { valid: false, plan: 'free', source: 'no-key' };

  // Check local cache first
  const cached = readCache(CACHE_KEY);
  if (cached && cached.apiKey === apiKey && Date.now() - cached.timestamp < CACHE_TTL) {
    return { ...cached.result, source: 'cache' };
  }

  // Try cloud validation
  try {
    const response = await fetch(`${config.apiUrl}/api/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ apiKey }),
      signal: AbortSignal.timeout(5000),
    });

    if (response.ok) {
      const result = await response.json();
      const validationResult = {
        valid: result.valid,
        plan: result.plan || 'free',
        remaining: result.remaining ?? -1,
        expiresAt: result.expiresAt || null,
        source: 'cloud',
      };
      writeCache(CACHE_KEY, { apiKey, result: validationResult, timestamp: Date.now() });
      return validationResult;
    }
  } catch {
    // Cloud unavailable, fall through
  }

  // Fallback: local pattern validation
  return validateLocal(apiKey);
}

function validateLocal(apiKey) {
  if (apiKey.startsWith('pp_team_')) {
    return { valid: true, plan: 'team', remaining: -1, source: 'local' };
  }
  if (apiKey.startsWith('pp_pro_')) {
    return { valid: true, plan: 'pro', remaining: 500, source: 'local' };
  }
  if (apiKey.startsWith('pp_free_')) {
    return { valid: true, plan: 'free', remaining: 10, source: 'local' };
  }
  return { valid: false, plan: null, source: 'local' };
}
