import { getProvider } from './providers/index.js';
import { getTemplate } from './library/templates.js';
import { config } from './config.js';

// In-memory usage tracking (resets on server restart)
const usageTracker = {};

function getUsageCount(apiKey) {
  const day = new Date().toISOString().slice(0, 10);
  const key = apiKey || '__free__';
  if (!usageTracker[key] || usageTracker[key].day !== day) {
    usageTracker[key] = { day, count: 0 };
  }
  return usageTracker[key].count;
}

function incrementUsage(apiKey) {
  const day = new Date().toISOString().slice(0, 10);
  const key = apiKey || '__free__';
  if (!usageTracker[key] || usageTracker[key].day !== day) {
    usageTracker[key] = { day, count: 0 };
  }
  usageTracker[key].count++;
  return usageTracker[key].count;
}

export function checkUsageLimit(plan) {
  const limits = config.limits[plan] || config.limits.free;
  return limits.optimizationsPerDay;
}

export async function optimizePrompt({ prompt, template = 'general', provider: providerName, licenseInfo }) {
  // Check usage limit
  const plan = licenseInfo?.plan || 'free';
  const maxDaily = checkUsageLimit(plan);
  const currentUsage = getUsageCount(licenseInfo?.apiKey);
  if (maxDaily !== -1 && currentUsage >= maxDaily) {
    throw new Error(`Daily optimization limit reached (${maxDaily}/${maxDaily}). Upgrade via Telegram: @prompt_packer_subscription_bot`);
  }

  // Get template
  const tmpl = getTemplate(template);
  if (!tmpl) throw new Error(`Unknown template: ${template}`);

  // Get provider
  const provider = getProvider(providerName);

  // Run optimization
  const optimized = await provider.optimize(prompt, tmpl.systemPrompt);

  // Increment usage
  incrementUsage(licenseInfo?.apiKey);

  return {
    optimized,
    template: tmpl.name,
    provider: provider.name,
    model: getModelName(provider.name),
    plan,
    remaining: maxDaily === -1 ? -1 : maxDaily - (currentUsage + 1),
  };
}

function getModelName(providerName) {
  switch (providerName) {
    case 'openai': return config.openaiModel;
    case 'anthropic': return config.anthropicModel;
    case 'gemini': return config.geminiModel;
    case 'local': return config.localModel;
    default: return 'unknown';
  }
}
