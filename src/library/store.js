import fs from 'fs';
import crypto from 'crypto';
import { config } from '../config.js';

function readLibrary() {
  config.ensureLibraryDir();
  if (!fs.existsSync(config.libraryPath)) {
    return { prompts: [], stats: { totalOptimized: 0, favoriteTemplate: null } };
  }
  return JSON.parse(fs.readFileSync(config.libraryPath, 'utf8'));
}

function writeLibrary(data) {
  config.ensureLibraryDir();
  fs.writeFileSync(config.libraryPath, JSON.stringify(data, null, 2));
}

export function savePrompt({ title, original, optimized, template, tags = [] }) {
  const lib = readLibrary();
  const id = crypto.randomUUID();
  const prompt = {
    id,
    title: title || 'Untitled',
    original,
    optimized,
    template: template || 'general',
    tags,
    createdAt: new Date().toISOString(),
    useCount: 0,
  };
  lib.prompts.push(prompt);
  lib.stats.totalOptimized++;
  updateFavoriteTemplate(lib);
  writeLibrary(lib);
  return prompt;
}

export function listPrompts({ tag, template, limit = 50, offset = 0 } = {}) {
  const lib = readLibrary();
  let filtered = lib.prompts;

  if (tag) filtered = filtered.filter((p) => p.tags.includes(tag));
  if (template) filtered = filtered.filter((p) => p.template === template);

  return {
    prompts: filtered.slice(offset, offset + limit),
    total: filtered.length,
  };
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

export function getPrompt(id) {
  const lib = readLibrary();
  const prompt = lib.prompts.find((p) => p.id === id);
  if (prompt) prompt.useCount++;
  writeLibrary(lib);
  return prompt || null;
}

export function deletePrompt(id) {
  const lib = readLibrary();
  const idx = lib.prompts.findIndex((p) => p.id === id);
  if (idx === -1) return false;
  lib.prompts.splice(idx, 1);
  updateFavoriteTemplate(lib);
  writeLibrary(lib);
  return true;
}

export function getStats() {
  const lib = readLibrary();
  const allTags = lib.prompts.flatMap((p) => p.tags);
  const tagCounts = {};
  for (const t of allTags) tagCounts[t] = (tagCounts[t] || 0) + 1;

  return {
    totalPrompts: lib.prompts.length,
    totalOptimized: lib.stats.totalOptimized,
    favoriteTemplate: lib.stats.favoriteTemplate,
    topTags: Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag, count]) => ({ tag, count })),
  };
}

function updateFavoriteTemplate(lib) {
  const counts = {};
  for (const p of lib.prompts) counts[p.template] = (counts[p.template] || 0) + 1;
  lib.stats.favoriteTemplate = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
}
