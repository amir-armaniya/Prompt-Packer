import os from 'os';
import path from 'path';
import fs from 'fs';

const HOME = os.homedir();
const LIBRARY_DIR = path.join(HOME, '.prompt-packer');

// Ensure library directory exists
if (!fs.existsSync(LIBRARY_DIR)) {
  fs.mkdirSync(LIBRARY_DIR, { recursive: true });
}

export const config = {
  // API Backend URL
  apiUrl: process.env.PROMPT_PACKER_API_URL || 'https://prompt-packer-api.amirarmaniya.workers.dev',

  // License key (user sets this)
  apiKey: process.env.PROMPT_PACKER_API_KEY || '',

  // Local prompt library
  libraryPath: process.env.LIBRARY_PATH || path.join(LIBRARY_DIR, 'library.json'),
};
