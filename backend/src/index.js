/**
 * Prompt Packer API - The Brain
 * 
 * ALL intelligence lives here. System prompts, templates, quality logic.
 * This is what users pay for. They can never copy this.
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    const cors = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-API-Key, X-Admin-Key',
    };

    if (method === 'OPTIONS') return new Response(null, { headers: cors });

    try {
      // POST /api/optimize - Main optimization endpoint
      if (path === '/api/optimize' && method === 'POST') {
        return await handleOptimize(request, env, cors);
      }

      // POST /api/batch - Batch optimization
      if (path === '/api/batch' && method === 'POST') {
        return await handleBatch(request, env, cors);
      }

      // POST /api/validate - License validation
      if (path === '/api/validate' && method === 'POST') {
        return await handleValidate(request, env, cors);
      }

      // GET /api/templates - List templates
      if (path === '/api/templates' && method === 'GET') {
        return await handleTemplates(request, env, cors);
      }

      // POST /api/admin/create - Create license (protected)
      if (path === '/api/admin/create' && method === 'POST') {
        return await handleCreateLicense(request, env, cors);
      }

      // POST /api/telegram/webhook - Telegram bot
      if (path === '/api/telegram/webhook' && method === 'POST') {
        return await handleTelegramWebhook(request, env, cors);
      }

      // GET /api/health
      if (path === '/api/health') {
        return json(cors, { status: 'ok' });
      }

      return new Response('Not Found', { status: 404, headers: cors });
    } catch (err) {
      return json(cors, { error: err.message }, 500);
    }
  },
};

// ═══════════════════════════════════════════════════════════════════════════
// 🧠 INTELLIGENCE - THIS IS THE SECRET SAUCE
// ═══════════════════════════════════════════════════════════════════════════

const SYSTEM_PROMPTS = {
  auto: `You are an elite prompt engineer. Your ONLY job is to take a brief, vague, or incomplete prompt and transform it into a highly detailed, structured, optimized prompt that will produce exceptional results from any AI model.

RULES:
1. Analyze the user's intent from context clues
2. Identify the domain (code, writing, analysis, etc.)
3. Add specific technical requirements
4. Include constraints and quality criteria
5. Structure logically with clear sections
6. Add examples if helpful
7. Make it self-contained (no external references needed)
8. Keep the optimized prompt 2-4x longer than original

OUTPUT: Only the optimized prompt. No explanations, no meta-commentary.`,

  code: `You are a senior software architect and prompt engineer. Transform the user's code-related prompt into a comprehensive, production-ready specification.

ADD:
- Programming language and framework (infer if not specified)
- File structure and module organization
- Error handling requirements
- Input/output types and validation
- Testing expectations (unit, integration)
- Performance requirements
- Security considerations
- Code style and patterns to follow
- Edge cases to handle
- Dependencies and their versions

The optimized prompt should make it IMPOSSIBLE for the AI to produce bad code.
OUTPUT: Only the optimized prompt.`,

  debug: `You are a world-class debugging specialist. Transform the debugging prompt into a comprehensive diagnostic request.

ADD:
- Environment details (OS, language version, framework)
- Error message analysis request
- Reproduction steps
- Expected vs actual behavior
- Log analysis guidelines
- Common cause checklist for this error type
- Debugging strategy (binary search, logging, etc.)
- Potential root causes ranked by likelihood
- Verification steps after fix

The optimized prompt should help the AI find the bug in ONE attempt.
OUTPUT: Only the optimized prompt.`,

  docs: `You are a technical documentation expert. Transform the prompt into a comprehensive documentation request.

ADD:
- Documentation type (API ref, tutorial, guide, README)
- Target audience and skill level
- Required sections and structure
- Code examples needed
- Diagrams or visual aids
- Formatting standards
- Version compatibility notes
- Common pitfalls to document
- Quick start section requirements

OUTPUT: Only the optimized prompt.`,

  refactor: `You are a code quality expert. Transform the refactoring prompt into a comprehensive improvement plan.

ADD:
- Current code quality assessment criteria
- Specific code smells to look for
- SOLID principles compliance
- Performance benchmarks to meet
- Test coverage requirements
- Backward compatibility constraints
- Risk assessment for each change
- Step-by-step refactoring order
- Verification checklist

OUTPUT: Only the optimized prompt.`,

  arch: `You are a principal software architect. Transform the architecture prompt into a comprehensive system design request.

ADD:
- Functional requirements
- Non-functional requirements (scale, latency, availability)
- Technology comparison with trade-offs
- API design (REST/GraphQL/gRPC)
- Data model and storage strategy
- Caching strategy
- Security architecture
- Deployment topology
- Monitoring and observability
- Cost estimation
- Migration path from current state

OUTPUT: Only the optimized prompt.`,

  general: `You are a world-class prompt engineer. Transform ANY prompt into a more effective, detailed version.

IMPROVE:
- Clarity and specificity
- Context and background
- Constraints and requirements
- Expected output format
- Quality criteria
- Edge cases
- Examples if helpful

The optimized prompt should be 2-4x more detailed than the original.
OUTPUT: Only the optimized prompt.`,
};

// ═══════════════════════════════════════════════════════════════════════════
// 🎯 TIER-SPECIFIC PROMPTS (Quality increases with tier)
// ═══════════════════════════════════════════════════════════════════════════

const TIER_PREFIX = {
  free: `You are a helpful assistant. Improve this prompt slightly by making it clearer and more specific. Keep it concise.
`,
  starter: `You are a skilled prompt engineer. Enhance this prompt by adding structure, specific requirements, and clear output format expectations. Make it 2x more detailed.
`,
  pro: `You are an elite prompt engineering expert with 10 years of experience. Transform this prompt using advanced techniques:
- Chain-of-thought reasoning structure
- Few-shot examples (include 2-3 examples of ideal output)
- Specific technical constraints
- Quality criteria and success metrics
- Edge cases and error handling
Make it 3x more detailed and production-ready.
`,
  team: `You are a world-class prompt architect specializing in enterprise-grade AI systems. Apply premium optimization:
- Multi-step reasoning framework
- Comprehensive few-shot examples (3-5 detailed examples)
- Role-based context injection
- Technical specifications with exact requirements
- Quality assurance checklist
- Performance benchmarks
- Security and compliance considerations
- Documentation requirements
Make it 4x more detailed, enterprise-ready, and auditable.
`,
};

function getTierPrompt(template, plan) {
  const basePrompt = SYSTEM_PROMPTS[template] || SYSTEM_PROMPTS.auto;
  const prefix = TIER_PREFIX[plan] || TIER_PREFIX.free;
  return `${prefix}\n\n${basePrompt}`;
}

// ═══════════════════════════════════════════════════════════════════════════
// HANDLERS
// ═══════════════════════════════════════════════════════════════════════════

async function handleOptimize(request, env, cors) {
  const { prompt, template = 'auto', apiKey } = await request.json();

  if (!prompt) return json(cors, { error: 'Missing prompt' }, 400);

  // Validate license
  const license = await validateLicense(apiKey, env);
  if (!license.valid) {
    return json(cors, {
      error: `Daily limit reached (${license.dailyLimit || 3}/day). Upgrade at https://promptpacker.com`,
      code: 'QUOTA_EXCEEDED',
      resetAt: license.resetAt,
    }, 403);
  }

  // Get tier-specific system prompt (quality increases with tier)
  const systemPrompt = getTierPrompt(template, license.plan);

  // Call AI with tier-appropriate model
  const optimized = await callAI(systemPrompt, prompt, env, license.plan);

  // Track usage
  await trackUsage(apiKey, env);

  return json(cors, {
    optimized,
    template,
    model: env.AI_MODEL || 'deepseek-v4-flash',
    plan: license.plan,
    remaining: license.remaining,
    resetAt: license.resetAt,
  });
}

async function handleBatch(request, env, cors) {
  const { prompts, template = 'auto', apiKey } = await request.json();

  if (!Array.isArray(prompts) || prompts.length === 0) {
    return json(cors, { error: 'Missing prompts array' }, 400);
  }

  const license = await validateLicense(apiKey, env);
  if (!license.valid) {
    return json(cors, { error: 'Upgrade at https://promptpacker.com' }, 403);
  }

  // Check if paid plan
  if (license.plan === 'free') {
    return json(cors, { error: 'Batch requires paid plan' }, 403);
  }

  const systemPrompt = getTierPrompt(template, license.plan);
  const results = [];

  for (const p of prompts) {
    try {
      const optimized = await callAI(systemPrompt, p, env, license.plan);
      results.push({ original: p, optimized, success: true });
    } catch (err) {
      results.push({ original: p, error: err.message, success: false });
    }
  }

  await trackUsage(apiKey, env, prompts.length);

  return json(cors, { results, plan: license.plan, model: env.AI_MODEL || 'deepseek-v4-flash' });
}

async function handleValidate(request, env, cors) {
  const { apiKey } = await request.json();
  const license = await validateLicense(apiKey, env);
  return json(cors, license);
}

async function handleTemplates(request, env, cors) {
  const apiKey = request.headers.get('X-API-Key') || '';
  const license = await validateLicense(apiKey, env);

  // Free users only see basic templates
  const templates = [
    { id: 'auto', name: 'Auto-Detect', description: 'AI picks the best template', free: true },
    { id: 'code', name: 'Code Generation', description: 'For writing new code', free: true },
    { id: 'debug', name: 'Debugging', description: 'For finding and fixing bugs', free: true },
    { id: 'general', name: 'General', description: 'Universal enhancement', free: true },
  ];

  // Paid templates
  if (license.plan !== 'free') {
    templates.push(
      { id: 'docs', name: 'Documentation', description: 'For writing docs' },
      { id: 'refactor', name: 'Refactoring', description: 'For improving code' },
      { id: 'arch', name: 'Architecture', description: 'For system design' },
    );
  }

  return json(cors, { templates, plan: license.plan });
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔑 ADMIN: Create License (Protected)
// ═══════════════════════════════════════════════════════════════════════════

async function handleCreateLicense(request, env, cors) {
  // Protected endpoint - requires admin key
  const adminKey = request.headers.get('X-Admin-Key');
  if (adminKey !== env.ADMIN_KEY) {
    return json(cors, { error: 'Unauthorized' }, 403);
  }

  const { email, plan } = await request.json();
  if (!email || !plan) {
    return json(cors, { error: 'Missing email or plan' }, 400);
  }

  const validPlans = ['starter', 'pro', 'team'];
  if (!validPlans.includes(plan)) {
    return json(cors, { error: 'Invalid plan. Use: starter, pro, team' }, 400);
  }

  // Generate API key
  const prefix = { starter: 'pp_start', pro: 'pp_pro', team: 'pp_team' };
  const random = Math.random().toString(36).slice(2, 10);
  const apiKey = `${prefix[plan]}_${random}`;

  // Store in KV
  const license = {
    apiKey,
    email,
    plan,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };

  await env.LICENSES.put(apiKey, JSON.stringify(license));

  return json(cors, {
    success: true,
    apiKey,
    plan,
    email,
    expiresAt: license.expiresAt,
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔐 LICENSE & USAGE (Daily Limits)
// ═══════════════════════════════════════════════════════════════════════════

// Daily quotas per tier
const DAILY_LIMITS = { free: 3, starter: 150, pro: 500, team: 1000 };
// Save limits (total for free, monthly for paid)
const SAVE_LIMITS = { free: 3, starter: 99, pro: -1, team: -1 };

async function validateLicense(apiKey, env) {
  const day = new Date().toISOString().slice(0, 10);

  if (!apiKey) {
    const usage = parseInt(await env.USAGE.get(`free:${day}`) || '0');
    return {
      valid: usage < 3,
      plan: 'free',
      dailyLimit: 3,
      remaining: Math.max(0, 3 - usage),
      usedToday: usage,
      resetAt: `${day}T23:59:59Z`,
    };
  }

  const license = await env.LICENSES.get(apiKey, { type: 'json' });
  if (!license) {
    return { valid: false, plan: null, error: 'Invalid key' };
  }

  if (license.expiresAt && new Date(license.expiresAt) < new Date()) {
    return { valid: false, plan: null, error: 'Expired' };
  }

  // Daily tracking for all tiers
  const usage = parseInt(await env.USAGE.get(`${license.plan}:${day}`) || '0');
  const dailyLimit = DAILY_LIMITS[license.plan] || 3;

  return {
    valid: usage < dailyLimit,
    plan: license.plan,
    dailyLimit,
    remaining: Math.max(0, dailyLimit - usage),
    usedToday: usage,
    email: license.email,
    resetAt: `${day}T23:59:59Z`,
  };
}

async function trackUsage(apiKey, env, count = 1) {
  const day = new Date().toISOString().slice(0, 10);
  const plan = apiKey ? (await getPlan(apiKey, env)) : 'free';
  const key = `${plan}:${day}`;
  const current = parseInt(await env.USAGE.get(key) || '0');
  await env.USAGE.put(key, String(current + count));
}

async function getPlan(apiKey, env) {
  if (!apiKey) return 'free';
  const license = await env.LICENSES.get(apiKey, { type: 'json' });
  return license?.plan || 'free';
}

// ═══════════════════════════════════════════════════════════════════════════
// 🤖 AI CALL (Flexible Provider Support)
// ═══════════════════════════════════════════════════════════════════════════

// Default models per tier (can be overridden via env)
const DEFAULT_MODELS = {
  free: 'deepseek-v4-flash',
  starter: 'deepseek-v4-flash',
  pro: 'deepseek-v4-flash',
  team: 'deepseek-v4-pro',
};

async function callAI(systemPrompt, userPrompt, env, plan = 'free') {
  // Use env variables for flexibility: AI_API_KEY, AI_BASE_URL, AI_MODEL_*
  const apiKey = env.AI_API_KEY || env.DEEPSEEK_API_KEY || env.OPENAI_API_KEY;
  const baseUrl = env.AI_BASE_URL || 'https://api.deepseek.com';

  // Allow per-tier model override via env: AI_MODEL_FREE, AI_MODEL_STARTER, etc.
  const modelKey = `AI_MODEL_${plan.toUpperCase()}`;
  const model = env[modelKey] || env.AI_MODEL || DEFAULT_MODELS[plan] || 'deepseek-v4-flash';

  const response = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`AI API error: ${response.status}`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}

// ═══════════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════════

function json(headers, body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...headers, 'Content-Type': 'application/json' },
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// 🤖 TELEGRAM BOT
// ═══════════════════════════════════════════════════════════════════════════

const TELEGRAM_OWNER_ID = '81566526';

async function handleTelegramWebhook(request, env, cors) {
  const update = await request.json();
  const msg = update.message;

  if (!msg || !msg.text) return json(cors, { ok: true });

  const chatId = String(msg.chat.id);
  const text = msg.text.trim();
  const userId = String(msg.from.id);

  // Only owner can use admin commands
  if (userId !== TELEGRAM_OWNER_ID) {
    await sendTelegram(env, chatId, 'Access denied.');
    return json(cors, { ok: true });
  }

  const [command, ...args] = text.split(' ');

  switch (command) {
    case '/start':
      await sendTelegram(env, chatId,
        'Prompt Packer Admin Bot\n\n' +
        'Commands:\n' +
        '/create <email> <plan> - Create license\n' +
        '/list - List all licenses\n' +
        '/check <key> - Check license\n' +
        '/help - Show this menu\n\n' +
        'Plans: starter, pro, team'
      );
      break;

    case '/help':
      await sendTelegram(env, chatId,
        'Commands:\n\n' +
        '/create customer@email.com starter\n' +
        '/create customer@email.com pro\n' +
        '/create customer@email.com team\n\n' +
        '/list - Show all licenses\n' +
        '/check pp_start_xxx - Check a key'
      );
      break;

    case '/create': {
      const [email, plan] = args;
      if (!email || !plan) {
        await sendTelegram(env, chatId, 'Usage: /create email plan\nExample: /create user@gmail.com starter');
        break;
      }
      if (!['starter', 'pro', 'team'].includes(plan)) {
        await sendTelegram(env, chatId, 'Invalid plan. Use: starter, pro, team');
        break;
      }

      // Create license via internal function
      const prefix = { starter: 'pp_start', pro: 'pp_pro', team: 'pp_team' };
      const random = Math.random().toString(36).slice(2, 10);
      const apiKey = `${prefix[plan]}_${random}`;

      const license = {
        apiKey,
        email,
        plan,
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      };

      await env.LICENSES.put(apiKey, JSON.stringify(license));

      await sendTelegram(env, chatId,
        'License created!\n\n' +
        `Key: ${apiKey}\n` +
        `Plan: ${plan}\n` +
        `Email: ${email}\n` +
        `Expires: ${license.expiresAt}\n\n` +
        `Send to customer:\n\n` +
        `Your API key: ${apiKey}\n` +
        'Use: npm install -g prompt-packer-mcp'
      );
      break;
    }

    case '/list': {
      const keys = await env.LICENSES.list();
      if (keys.keys.length === 0) {
        await sendTelegram(env, chatId, 'No licenses found.');
        break;
      }

      let list = 'All licenses:\n\n';
      for (const k of keys.keys.slice(0, 20)) {
        const lic = await env.LICENSES.get(k.name, { type: 'json' });
        if (lic) {
          const expired = new Date(lic.expiresAt) < new Date();
          list += `${expired ? 'EXPIRED' : 'ACTIVE'} | ${lic.plan} | ${lic.email}\nKey: ${lic.apiKey}\n\n`;
        }
      }
      await sendTelegram(env, chatId, list);
      break;
    }

    case '/check': {
      const key = args[0];
      if (!key) {
        await sendTelegram(env, chatId, 'Usage: /check pp_start_xxx');
        break;
      }
      const lic = await env.LICENSES.get(key, { type: 'json' });
      if (!lic) {
        await sendTelegram(env, chatId, 'License not found.');
        break;
      }
      const expired = new Date(lic.expiresAt) < new Date();
      const day = new Date().toISOString().slice(0, 10);
      const usage = parseInt(await env.USAGE.get(`${lic.plan}:${day}`) || '0');
      const limits = { starter: 150, pro: 500, team: 1000 };

      await sendTelegram(env, chatId,
        `Key: ${lic.apiKey}\n` +
        `Plan: ${lic.plan}\n` +
        `Email: ${lic.email}\n` +
        `Status: ${expired ? 'EXPIRED' : 'ACTIVE'}\n` +
        `Expires: ${lic.expiresAt}\n` +
        `Used today: ${usage}/${limits[lic.plan] || 0}`
      );
      break;
    }

    default:
      await sendTelegram(env, chatId, 'Unknown command. Use /help');
  }

  return json(cors, { ok: true });
}

async function sendTelegram(env, chatId, text) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, text }),
  });
}
