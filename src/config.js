export const config = {
  // API Backend URL
  apiUrl: process.env.PROMPT_PACKER_API_URL || 'https://prompt-packer-api.amirarmaniya.workers.dev',

  // License key (user sets this)
  apiKey: process.env.PROMPT_PACKER_API_KEY || '',
};
