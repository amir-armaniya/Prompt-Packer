import fs from 'fs';
import path from 'path';
import os from 'os';

const HOME = os.homedir();
const LIBRARY_DIR = path.join(HOME, '.prompt-packer');
const LIBRARY_PATH = process.env.LIBRARY_PATH || path.join(LIBRARY_DIR, 'library.json');

function ensureLibraryDir() {
  if (!fs.existsSync(LIBRARY_DIR)) {
    fs.mkdirSync(LIBRARY_DIR, { recursive: true });
  }
}

export const config = {
  // License / Auth
  apiKey: process.env.PROMPT_PACKER_API_KEY || '',
  apiUrl: process.env.PROMPT_PACKER_API_URL || 'https://api.promptpacker.com',

  // AI Provider
  defaultProvider: process.env.DEFAULT_PROVIDER || 'openai',

  // OpenAI
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  openaiBaseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
  openaiModel: process.env.OPENAI_MODEL || 'gpt-4o-mini',

  // Anthropic
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || '',
  anthropicModel: process.env.ANTHROPIC_MODEL || 'claude-3-5-sonnet-20241022',

  // Gemini
  geminiApiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',

  // Local
  localBaseUrl: process.env.LOCAL_BASE_URL || 'http://localhost:11434/v1',
  localModel: process.env.LOCAL_MODEL || 'llama3',

  // Library
  libraryPath: LIBRARY_PATH,
  ensureLibraryDir,

  // Limits (per tier)
  limits: {
    free: { optimizationsPerDay: 10, libraryMaxPrompts: 50 },
    pro: { optimizationsPerDay: 500, libraryMaxPrompts: -1 },
    team: { optimizationsPerDay: -1, libraryMaxPrompts: -1 },
  },
};
