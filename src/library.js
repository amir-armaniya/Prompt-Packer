import fs from 'fs';
import crypto from 'crypto';
import { config } from './config.js';

/**
 * Local Prompt Library - Simple JSON storage.
 * This is NOT the intelligence - just a save/load feature.
 */

function readLibrary() {
  if (!fs.existsSync(config.libraryPath)) {
    return { prompts: [], stats: { totalOptimized: 0 } };
  }
  return JSON.parse(fs.readFileSync(config.libraryPath, 'utf8'));
}

function writeLibrary(data) {
  fs.writeFileSync(config.libraryPath, JSON.stringify(data, null, 2));
}

export function savePrompt({ title, original, optimized, template, tags = [] }) {
  const lib = readLibrary();
  const prompt = {
    id: crypto.randomUUID(),
    title: title || 'Untitled',
    original,
    optimized,
    template: template || 'auto',
    tags,
    createdAt: new Date().toISOString(),
  };
  lib.prompts.push(prompt);
  lib.stats.totalOptimized++;
  writeLibrary(lib);
  return prompt;
}

export function listPrompts({ tag, template, limit = 50 } = {}) {
  const lib = readLibrary();
  let filtered = lib.prompts;
  if (tag) filtered = filtered.filter((p) => p.tags.includes(tag));
  if (template) filtered = filtered.filter((p) => p.template === template);
  return { prompts: filtered.slice(0, limit), total: filtered.length };
}

export function searchPrompts(query) {
  const lib = readLibrary();
  const q = query.toLowerCase();
  const results = lib.prompts.filter(
    (p) =>
      p.title.toLowerCase().includes(q) ||
      p.original.toLowerCase().includes(q) ||
      p.optimized.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
  );
  return { prompts: results, total: results.length };
}

export function deletePrompt(id) {
  const lib = readLibrary();
  const idx = lib.prompts.findIndex((p) => p.id === id || p.id.startsWith(id));
  if (idx === -1) return false;
  lib.prompts.splice(idx, 1);
  writeLibrary(lib);
  return true;
}

export function getStats() {
  const lib = readLibrary();
  return {
    totalPrompts: lib.prompts.length,
    totalOptimized: lib.stats.totalOptimized,
  };
}
