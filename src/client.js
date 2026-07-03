import { config } from './config.js';

/**
 * API Client - All intelligence lives on the server.
 * This client is just a thin wrapper.
 */

export async function callOptimize({ prompt, template, apiKey }) {
  const response = await fetch(`${config.apiUrl}/api/optimize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt, template, apiKey }),
    signal: AbortSignal.timeout(30000),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `API error ${response.status}`);
  }

  return response.json();
}

export async function callValidate(apiKey) {
  const response = await fetch(`${config.apiUrl}/api/validate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ apiKey }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    return { valid: false, plan: 'free', remaining: 3, source: 'fallback' };
  }

  return response.json();
}

export async function callBatchOptimize({ prompts, template, apiKey }) {
  const response = await fetch(`${config.apiUrl}/api/batch`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompts, template, apiKey }),
    signal: AbortSignal.timeout(60000),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `API error ${response.status}`);
  }

  return response.json();
}

export async function callGetTemplates(apiKey) {
  const response = await fetch(`${config.apiUrl}/api/templates`, {
    method: 'GET',
    headers: { 'X-API-Key': apiKey || '' },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    // Fallback: basic template list
    return {
      templates: [
        { id: 'auto', name: 'Auto-Detect', description: 'Automatically detect the best template' },
        { id: 'code', name: 'Code Generation', description: 'For writing new code' },
        { id: 'debug', name: 'Debugging', description: 'For finding and fixing bugs' },
        { id: 'docs', name: 'Documentation', description: 'For writing docs and comments' },
        { id: 'refactor', name: 'Refactoring', description: 'For improving code quality' },
        { id: 'arch', name: 'Architecture', description: 'For system design' },
        { id: 'general', name: 'General', description: 'Universal prompt enhancement' },
      ],
    };
  }

  return response.json();
}

// ── Library API ─────────────────────────────────────────────────────────────

export async function callLibraryList(apiKey) {
  const response = await fetch(`${config.apiUrl}/api/library`, {
    method: 'GET',
    headers: { 'X-API-Key': apiKey || '' },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    return { prompts: [], total: 0 };
  }

  return response.json();
}

export async function callLibrarySave({ title, original, optimized, template, tags, apiKey }) {
  const response = await fetch(`${config.apiUrl}/api/library`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey || '',
    },
    body: JSON.stringify({ title, original, optimized, template, tags }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `API error ${response.status}`);
  }

  return response.json();
}

export async function callLibraryDelete({ id, apiKey }) {
  const response = await fetch(`${config.apiUrl}/api/library/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey || '',
    },
    body: JSON.stringify({ id }),
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || `API error ${response.status}`);
  }

  return response.json();
}

export async function callLibraryStats(apiKey) {
  const response = await fetch(`${config.apiUrl}/api/library/stats`, {
    method: 'GET',
    headers: { 'X-API-Key': apiKey || '' },
    signal: AbortSignal.timeout(5000),
  });

  if (!response.ok) {
    return { totalPrompts: 0, saveLimit: 'Unknown', plan: 'free' };
  }

  return response.json();
}
