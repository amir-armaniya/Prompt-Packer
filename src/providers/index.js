import { openaiProvider } from './openai.js';
import { anthropicProvider } from './anthropic.js';
import { geminiProvider } from './gemini.js';
import { localProvider } from './local.js';
import { config } from '../config.js';

const providers = {
  openai: openaiProvider,
  anthropic: anthropicProvider,
  gemini: geminiProvider,
  local: localProvider,
};

let activeProviderName = config.defaultProvider;

export function getProvider(name) {
  const provider = providers[name || activeProviderName];
  if (!provider) throw new Error(`Unknown provider: ${name}. Available: ${Object.keys(providers).join(', ')}`);
  return provider;
}

export function setActiveProvider(name) {
  if (!providers[name]) throw new Error(`Unknown provider: ${name}. Available: ${Object.keys(providers).join(', ')}`);
  activeProviderName = name;
  return name;
}

export function getActiveProviderName() {
  return activeProviderName;
}

export function listProviders() {
  return Object.keys(providers);
}
