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

      // ── Library Endpoints ────────────────────────────────────────────────
      // GET /api/library - List prompts
      if (path === '/api/library' && method === 'GET') {
        return await handleLibraryList(request, env, cors);
      }
      // POST /api/library - Save prompt
      if (path === '/api/library' && method === 'POST') {
        return await handleLibrarySave(request, env, cors);
      }
      // DELETE /api/library/:id - Delete prompt
      if (path.startsWith('/api/library/') && method === 'DELETE') {
        const id = path.split('/api/library/')[1];
        return await handleLibraryDelete(id, request, env, cors);
      }
      // POST /api/library/delete - Delete prompt (alternative)
      if (path === '/api/library/delete' && method === 'POST') {
        const { id } = await request.json();
        return await handleLibraryDelete(id, request, env, cors);
      }
      // GET /api/library/stats - Library stats
      if (path === '/api/library/stats' && method === 'GET') {
        return await handleLibraryStats(request, env, cors);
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
      error: `Daily limit reached (${license.dailyLimit || 3}/day). Upgrade via Telegram: @prompt_packer_subscription_bot`,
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
    return json(cors, { error: 'Upgrade via Telegram: @prompt_packer_subscription_bot' }, 403);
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
// 📚 LIBRARY (Server-side)
// ═══════════════════════════════════════════════════════════════════════════

async function handleLibraryList(request, env, cors) {
  const apiKey = request.headers.get('X-API-Key');
  if (!apiKey) return json(cors, { error: 'Missing API key' }, 401);

  const license = await validateLicense(apiKey, env);
  if (!license.valid && license.plan === 'free') {
    // Free users can see limited library
  }

  const day = new Date().toISOString().slice(0, 10);
  const data = await env.USAGE.get(`library:${apiKey}`, { type: 'json' });
  const prompts = data?.prompts || [];

  // Free users only see 2 popular prompts
  if (license.plan === 'free') {
    return json(cors, { prompts: prompts.slice(0, 2), total: prompts.length, plan: 'free' });
  }

  return json(cors, { prompts, total: prompts.length, plan: license.plan });
}

async function handleLibrarySave(request, env, cors) {
  const apiKey = request.headers.get('X-API-Key');
  if (!apiKey) return json(cors, { error: 'Missing API key' }, 401);

  const license = await validateLicense(apiKey, env);
  const { title, original, optimized, template, tags } = await request.json();

  if (!title || !original || !optimized) {
    return json(cors, { error: 'Missing required fields' }, 400);
  }

  // Check save limits
  const data = await env.USAGE.get(`library:${apiKey}`, { type: 'json' });
  const prompts = data?.prompts || [];
  const saveLimit = SAVE_LIMITS[license.plan] || 3;

  if (saveLimit !== -1 && prompts.length >= saveLimit) {
    return json(cors, {
      error: `Save limit reached (${saveLimit}). Upgrade your plan.`,
      code: 'SAVE_LIMIT_EXCEEDED'
    }, 403);
  }

  const id = crypto.randomUUID();
  const prompt = {
    id,
    title: title || 'Untitled',
    original,
    optimized,
    template: template || 'auto',
    tags: tags || [],
    createdAt: new Date().toISOString(),
  };

  prompts.push(prompt);
  await env.USAGE.put(`library:${apiKey}`, JSON.stringify({ prompts }));

  return json(cors, { success: true, prompt });
}

async function handleLibraryDelete(id, request, env, cors) {
  const apiKey = request.headers.get('X-API-Key');
  if (!apiKey) return json(cors, { error: 'Missing API key' }, 401);

  if (!id) return json(cors, { error: 'Missing prompt ID' }, 400);

  const data = await env.USAGE.get(`library:${apiKey}`, { type: 'json' });
  const prompts = data?.prompts || [];
  const idx = prompts.findIndex(p => p.id === id || p.id.startsWith(id));

  if (idx === -1) return json(cors, { error: 'Prompt not found' }, 404);

  prompts.splice(idx, 1);
  await env.USAGE.put(`library:${apiKey}`, JSON.stringify({ prompts }));

  return json(cors, { success: true, deleted: id });
}

async function handleLibraryStats(request, env, cors) {
  const apiKey = request.headers.get('X-API-Key');
  if (!apiKey) return json(cors, { error: 'Missing API key' }, 401);

  const data = await env.USAGE.get(`library:${apiKey}`, { type: 'json' });
  const prompts = data?.prompts || [];
  const license = await validateLicense(apiKey, env);
  const saveLimit = SAVE_LIMITS[license.plan] || 3;

  return json(cors, {
    totalPrompts: prompts.length,
    saveLimit: saveLimit === -1 ? 'Unlimited' : saveLimit,
    plan: license.plan,
  });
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
const USDT_ADDRESS = 'TLwwU98WvdTNvPWKhgfcS6dCMxxN7ZnVsi';
const PLANS_INFO = {
  starter: { price: 9, dailyLimit: 150, name: 'Starter', features: '150 optimizations/day, All templates' },
  pro: { price: 29, dailyLimit: 500, name: 'Pro', features: '500 optimizations/day, Advanced prompts, Priority support' },
  team: { price: 149, dailyLimit: 1000, name: 'Team', features: '1000 optimizations/day, Enterprise features, Custom templates' },
};

async function handleTelegramWebhook(request, env, cors) {
  const update = await request.json();

  // Handle callback queries (button clicks)
  if (update.callback_query) {
    await handleCallbackQuery(update.callback_query, env);
    return json(cors, { ok: true });
  }

  // Handle messages
  const msg = update.message;
  if (!msg) return json(cors, { ok: true });

  const chatId = String(msg.chat.id);
  const userId = String(msg.from.id);
  const username = msg.from.username || msg.from.first_name;
  const isAdmin = userId === TELEGRAM_OWNER_ID;

  // Handle photos (payment receipt)
  if (msg.photo || msg.document) {
    if (!isAdmin) {
      await handlePaymentProof(msg, chatId, userId, username, env);
    }
    return json(cors, { ok: true });
  }

  // Handle text messages
  if (!msg.text) return json(cors, { ok: true });

  const text = msg.text.trim();
  const [command, ...args] = text.split(' ');

  if (isAdmin) {
    await handleAdminCommand(command, args, chatId, env, username);
  } else {
    await handleCustomerCommand(command, args, chatId, userId, username, env, text);
  }

  return json(cors, { ok: true });
}

// ═══════════════════════════════════════════════════════════════════════════
// 👆 CALLBACK QUERIES (Button Clicks)
// ═══════════════════════════════════════════════════════════════════════════

async function handleCallbackQuery(callback, env) {
  const chatId = String(callback.message.chat.id);
  const userId = String(callback.from.id);
  const username = callback.from.username || callback.from.first_name;
  const data = callback.data;
  const isAdmin = userId === TELEGRAM_OWNER_ID;

  // Answer callback to remove loading
  await answerCallback(env, callback.id);

  if (isAdmin) {
    await handleAdminCallback(data, chatId, env);
  } else {
    await handleCustomerCallback(data, chatId, userId, username, env);
  }
}

async function handleCustomerCallback(data, chatId, userId, username, env) {
  if (data.startsWith('buy_')) {
    const plan = data.replace('buy_', '');
    if (!PLANS_INFO[plan]) return;

    const requestId = Math.random().toString(36).slice(2, 10);
    const pending = {
      requestId,
      chatId,
      userId,
      username,
      plan,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    await env.LICENSES.put(`pending:${requestId}`, JSON.stringify(pending));

    await sendTelegram(env, chatId,
      `✅ ${PLANS_INFO[plan].name} Plan Selected\n\n` +
      `💰 Price: $${PLANS_INFO[plan].price}/month\n` +
      `📊 ${PLANS_INFO[plan].features}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `💳 Payment Instructions:\n\n` +
      `1. Send exactly $${PLANS_INFO[plan].price} USDT (TRC20) to:\n\n` +
      `<code>${USDT_ADDRESS}</code>\n\n` +
      `2. After payment, send:\n` +
      `   - Transaction hash, OR\n` +
      `   - Screenshot of receipt\n\n` +
      `📋 Request ID: ${requestId}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `Your API key will be delivered here after verification.`,
      {
        inline_keyboard: [
          [{ text: '❌ Cancel', callback_data: `cancel_${requestId}` }]
        ]
      }
    );
  }

  if (data === 'cancel') {
    await sendWelcomeMessage(chatId, env);
  }

  if (data.startsWith('cancel_')) {
    const requestId = data.replace('cancel_', '');
    await env.LICENSES.delete(`pending:${requestId}`);
    await sendTelegram(env, chatId, 'Purchase cancelled.');
  }

  if (data === 'plans') {
    await showPlansMenu(chatId, env);
  }

  if (data === 'help') {
    await sendTelegram(env, chatId,
      '📖 Help\n\n' +
      'How to buy:\n' +
      '1. Click "Buy Plan" below\n' +
      '2. Choose your plan\n' +
      '3. Send USDT payment\n' +
      '4. Send transaction hash or screenshot\n' +
      '5. Receive your API key\n\n' +
      'Need support? Just send a message here.'
    );
  }

  if (data === 'my_key') {
    const keys = await env.LICENSES.list();
    for (const k of keys.keys) {
      if (k.name.startsWith('pending:')) continue;
      const lic = await env.LICENSES.get(k.name, { type: 'json' });
      if (lic && lic.chatId === chatId) {
        const expired = new Date(lic.expiresAt) < new Date();
        await sendTelegram(env, chatId,
          `${expired ? '⚠️ EXPIRED' : '✅ ACTIVE'}\n\n` +
          `Plan: ${lic.plan}\n` +
          `Key: ${lic.apiKey}\n` +
          `Expires: ${lic.expiresAt}\n\n` +
          `Setup:\n` +
          '1. npm install -g prompt-packer-mcp\n' +
          '2. Add to MCP config:\n' +
          `   "PROMPT_PACKER_API_KEY": "${lic.apiKey}"`
        );
        return;
      }
    }
    await sendTelegram(env, chatId, 'No active license found. Buy a plan to get started!');
  }
}

async function handleAdminCallback(data, chatId, env) {
  if (data.startsWith('approve_')) {
    const requestId = data.replace('approve_', '');
    const pending = await env.LICENSES.get(`pending:${requestId}`, { type: 'json' });
    if (!pending) {
      await sendTelegram(env, chatId, 'Request not found or already processed.');
      return;
    }

    const apiKey = generateLicenseKey(pending.plan);
    const license = createLicenseObj(apiKey, pending.email || 'unknown', pending.plan);
    license.chatId = pending.chatId;
    license.username = pending.username;
    await env.LICENSES.put(apiKey, JSON.stringify(license));
    await env.LICENSES.delete(`pending:${requestId}`);

    await sendTelegram(env, pending.chatId,
      '🎉 Payment Approved!\n\n' +
      `Your API Key:\n${apiKey}\n\n` +
      `Plan: ${pending.plan}\n` +
      `Valid until: ${license.expiresAt}\n\n` +
      `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n` +
      `Setup Instructions:\n\n` +
      '1. Install:\n' +
      'npm install -g prompt-packer-mcp\n\n' +
      '2. Add to your MCP config:\n' +
      `{\n  "PROMPT_PACKER_API_KEY": "${apiKey}"\n}`
    );

    await sendTelegram(env, chatId,
      `✅ Approved!\n\n` +
      `Key: ${apiKey}\n` +
      `Plan: ${pending.plan}\n` +
      `User: @${pending.username || 'unknown'}`
    );
  }

  if (data.startsWith('reject_')) {
    const requestId = data.replace('reject_', '');
    const pending = await env.LICENSES.get(`pending:${requestId}`, { type: 'json' });
    if (pending) {
      await env.LICENSES.delete(`pending:${requestId}`);
      await sendTelegram(env, pending.chatId, '❌ Payment not verified. Please contact support if you believe this is an error.');
      await sendTelegram(env, chatId, 'Request rejected.');
    }
  }

  if (data === 'admin_pending') {
    const keys = await env.LICENSES.list({ prefix: 'pending:' });
    if (keys.keys.length === 0) {
      await sendTelegram(env, chatId, 'No pending requests.');
      return;
    }

    for (const k of keys.keys.slice(0, 5)) {
      const p = await env.LICENSES.get(k.name, { type: 'json' });
      if (p) {
        const reqId = k.name.replace('pending:', '');
        await sendTelegram(env, chatId,
          `📋 New Purchase\n\n` +
          `Plan: ${p.plan} ($${PLANS_INFO[p.plan]?.price})\n` +
          `User: @${p.username || 'unknown'}\n` +
          `Tx: ${p.txHash || 'Waiting...'}\n` +
          `Receipt: ${p.hasPhoto ? '✅ Received' : '❌ Not received'}\n` +
          `Time: ${p.createdAt}`,
          {
            inline_keyboard: [
              [
                { text: '✅ Approve', callback_data: `approve_${reqId}` },
                { text: '❌ Reject', callback_data: `reject_${reqId}` }
              ]
            ]
          }
        );
      }
    }
  }

  if (data === 'admin_stats') {
    const keys = await env.LICENSES.list();
    const licenses = keys.keys.filter(k => !k.name.startsWith('pending:'));
    let total = 0, active = 0, expired = 0;
    const planCount = { starter: 0, pro: 0, team: 0 };

    for (const k of licenses) {
      const lic = await env.LICENSES.get(k.name, { type: 'json' });
      if (lic) {
        total++;
        if (new Date(lic.expiresAt) < new Date()) expired++;
        else active++;
        planCount[lic.plan] = (planCount[lic.plan] || 0) + 1;
      }
    }

    await sendTelegram(env, chatId,
      `📊 Statistics\n\n` +
      `Total: ${total}\n` +
      `Active: ${active}\n` +
      `Expired: ${expired}\n\n` +
      `By Plan:\n` +
      `Starter: ${planCount.starter}\n` +
      `Pro: ${planCount.pro}\n` +
      `Team: ${planCount.team}`
    );
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 📸 PAYMENT PROOF (Photos & Documents)
// ═══════════════════════════════════════════════════════════════════════════

async function handlePaymentProof(msg, chatId, userId, username, env) {
  const keys = await env.LICENSES.list({ prefix: 'pending:' });
  let latestPending = null;

  for (const k of keys.keys) {
    const p = await env.LICENSES.get(k.name, { type: 'json' });
    if (p && p.userId === userId && p.status === 'pending') {
      latestPending = p;
      break;
    }
  }

  if (!latestPending) {
    await sendTelegram(env, chatId, 'No pending purchase found. Start by clicking "Buy Plan".');
    return;
  }

  // Store that photo was received
  latestPending.hasPhoto = true;
  latestPending.photoFileId = msg.photo ? msg.photo[msg.photo.length - 1].file_id : msg.document?.file_id;
  latestPending.submittedAt = new Date().toISOString();
  await env.LICENSES.put(`pending:${latestPending.requestId}`, JSON.stringify(latestPending));

  // Send photo to admin
  if (msg.photo) {
    await sendPhoto(env, TELEGRAM_OWNER_ID, latestPending.photoFileId,
      `📸 Payment Receipt\n\n` +
      `Plan: ${latestPending.plan} ($${PLANS_INFO[latestPending.plan]?.price})\n` +
      `User: @${username || 'unknown'}\n` +
      `ID: ${latestPending.requestId}`
    );
  } else {
    await sendTelegram(env, TELEGRAM_OWNER_ID,
      `📎 Payment Receipt (Document)\n\n` +
      `Plan: ${latestPending.plan} ($${PLANS_INFO[latestPending.plan]?.price})\n` +
      `User: @${username || 'unknown'}\n` +
      `ID: ${latestPending.requestId}`
    );
  }

  // Also notify admin with approve/reject buttons
  await sendTelegram(env, TELEGRAM_OWNER_ID,
    `Action required for: ${latestPending.requestId}`,
    {
      inline_keyboard: [
        [
          { text: '✅ Approve', callback_data: `approve_${latestPending.requestId}` },
          { text: '❌ Reject', callback_data: `reject_${latestPending.requestId}` }
        ]
      ]
    }
  );

  await sendTelegram(env, chatId,
    '✅ Receipt received!\n\n' +
    'Your payment is being verified.\n' +
    'You will receive your API key shortly.'
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 👑 ADMIN COMMANDS
// ═══════════════════════════════════════════════════════════════════════════

async function handleAdminCommand(command, args, chatId, env, username) {
  switch (command) {
    case '/start':
    case '/help':
      await sendTelegram(env, chatId,
        '👑 Prompt Packer Admin Panel\n\n' +
        'Manage your subscription business from here.',
        {
          inline_keyboard: [
            [{ text: '📋 Pending Orders', callback_data: 'admin_pending' }],
            [{ text: '📊 Statistics', callback_data: 'admin_stats' }],
            [{ text: '🔑 Create License', callback_data: 'admin_create' }],
          ]
        }
      );
      break;

    case '/create': {
      const [email, plan] = args;
      if (!email || !plan) {
        await sendTelegram(env, chatId, 'Usage: /create email plan');
        break;
      }
      if (!PLANS_INFO[plan]) {
        await sendTelegram(env, chatId, 'Invalid plan. Use: starter, pro, team');
        break;
      }

      const apiKey = generateLicenseKey(plan);
      const license = createLicenseObj(apiKey, email, plan);
      await env.LICENSES.put(apiKey, JSON.stringify(license));

      await sendTelegram(env, chatId,
        '✅ License Created\n\n' +
        `Key: ${apiKey}\n` +
        `Plan: ${plan}\n` +
        `Email: ${email}\n` +
        `Expires: ${license.expiresAt}`
      );
      break;
    }

    case '/pending': {
      const keys = await env.LICENSES.list({ prefix: 'pending:' });
      if (keys.keys.length === 0) {
        await sendTelegram(env, chatId, 'No pending requests.');
        break;
      }

      for (const k of keys.keys.slice(0, 5)) {
        const p = await env.LICENSES.get(k.name, { type: 'json' });
        if (p) {
          const reqId = k.name.replace('pending:', '');
          await sendTelegram(env, chatId,
            `📋 Purchase Request\n\n` +
            `Plan: ${p.plan} ($${PLANS_INFO[p.plan]?.price})\n` +
            `User: @${p.username || 'unknown'}\n` +
            `Tx: ${p.txHash || 'Waiting...'}\n` +
            `Receipt: ${p.hasPhoto ? '✅' : '❌'}`,
            {
              inline_keyboard: [
                [
                  { text: '✅ Approve', callback_data: `approve_${reqId}` },
                  { text: '❌ Reject', callback_data: `reject_${reqId}` }
                ]
              ]
            }
          );
        }
      }
      break;
    }

    case '/list': {
      const keys = await env.LICENSES.list();
      const licenses = keys.keys.filter(k => !k.name.startsWith('pending:'));
      if (licenses.length === 0) {
        await sendTelegram(env, chatId, 'No licenses found.');
        break;
      }

      let list = 'All Licenses:\n\n';
      for (const k of licenses.slice(0, 20)) {
        const lic = await env.LICENSES.get(k.name, { type: 'json' });
        if (lic) {
          const expired = new Date(lic.expiresAt) < new Date();
          list += `${expired ? '⚠️' : '✅'} ${lic.plan} | ${lic.email}\nKey: ${lic.apiKey}\n\n`;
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
        `License Details:\n\n` +
        `Key: ${lic.apiKey}\n` +
        `Plan: ${lic.plan}\n` +
        `Email: ${lic.email}\n` +
        `Status: ${expired ? 'EXPIRED' : 'ACTIVE'}\n` +
        `Expires: ${lic.expiresAt}\n` +
        `Used today: ${usage}/${limits[lic.plan] || 0}`
      );
      break;
    }

    case '/send': {
      const chatTarget = args[0];
      const message = args.slice(1).join(' ');
      if (!chatTarget || !message) {
        await sendTelegram(env, chatId, 'Usage: /send <chat_id or email> <message>');
        break;
      }

      let targetChatId = chatTarget;
      if (!chatTarget.match(/^\d+$/)) {
        const keys = await env.LICENSES.list();
        for (const k of keys.keys) {
          if (k.name.startsWith('pending:')) continue;
          const lic = await env.LICENSES.get(k.name, { type: 'json' });
          if (lic && lic.email === chatTarget && lic.chatId) {
            targetChatId = lic.chatId;
            break;
          }
        }
      }

      if (!targetChatId.match(/^\d+$/)) {
        await sendTelegram(env, chatId, 'Could not find chat ID for this email.');
        break;
      }

      await sendTelegram(env, targetChatId, message);
      await sendTelegram(env, chatId, `✅ Message sent to ${chatTarget}`);
      break;
    }

    default:
      await sendTelegram(env, chatId, 'Unknown command. Use /help');
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 👤 CUSTOMER COMMANDS
// ═══════════════════════════════════════════════════════════════════════════

async function handleCustomerCommand(command, args, chatId, userId, username, env, text) {
  switch (command) {
    case '/start':
      await sendWelcomeMessage(chatId, env);
      break;

    case '/plans':
      await showPlansMenu(chatId, env);
      break;

    case '/help':
      await sendTelegram(env, chatId,
        '📖 Help\n\n' +
        'How to buy:\n' +
        '1. Click "Buy Plan" below\n' +
        '2. Choose your plan\n' +
        '3. Send USDT payment\n' +
        '4. Send transaction hash or screenshot\n' +
        '5. Receive your API key\n\n' +
        'Need support? Just send a message here.'
      );
      break;

    case '/my_key': {
      const keys = await env.LICENSES.list();
      for (const k of keys.keys) {
        if (k.name.startsWith('pending:')) continue;
        const lic = await env.LICENSES.get(k.name, { type: 'json' });
        if (lic && lic.chatId === chatId) {
          const expired = new Date(lic.expiresAt) < new Date();
          await sendTelegram(env, chatId,
            `${expired ? '⚠️ EXPIRED' : '✅ ACTIVE'}\n\n` +
            `Plan: ${lic.plan}\n` +
            `Key: ${lic.apiKey}\n` +
            `Expires: ${lic.expiresAt}\n\n` +
            `Setup:\n` +
            '1. npm install -g prompt-packer-mcp\n' +
            '2. Add to MCP config:\n' +
            `   "PROMPT_PACKER_API_KEY": "${lic.apiKey}"`
          );
          return;
        }
      }
      await sendTelegram(env, chatId, 'No active license found.');
      break;
    }

    default: {
      // Check if user is sending a transaction hash
      if (!text.startsWith('/') && text.length > 10) {
        const keys = await env.LICENSES.list({ prefix: 'pending:' });
        let latestPending = null;

        for (const k of keys.keys) {
          const p = await env.LICENSES.get(k.name, { type: 'json' });
          if (p && p.userId === userId && p.status === 'pending') {
            latestPending = p;
            break;
          }
        }

        if (latestPending) {
          latestPending.txHash = text;
          latestPending.submittedAt = new Date().toISOString();
          await env.LICENSES.put(`pending:${latestPending.requestId}`, JSON.stringify(latestPending));

          await sendTelegram(env, TELEGRAM_OWNER_ID,
            `💰 New Payment\n\n` +
            `Plan: ${latestPending.plan} ($${PLANS_INFO[latestPending.plan]?.price})\n` +
            `User: @${username || 'unknown'}\n` +
            `Tx Hash: ${text}`,
            {
              inline_keyboard: [
                [
                  { text: '✅ Approve', callback_data: `approve_${latestPending.requestId}` },
                  { text: '❌ Reject', callback_data: `reject_${latestPending.requestId}` }
                ]
              ]
            }
          );

          await sendTelegram(env, chatId,
            '✅ Transaction received!\n\n' +
            'Waiting for verification.\n' +
            'You will receive your API key shortly.'
          );
          return;
        }
      }

      // Default message for unrecognized input
      await sendWelcomeMessage(chatId, env);
    }
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// 📨 MESSAGE BUILDERS
// ═══════════════════════════════════════════════════════════════════════════

async function sendWelcomeMessage(chatId, env) {
  await sendTelegram(env, chatId,
    '🚀 Welcome to Prompt Packer!\n\n' +
    'Transform your prompts into powerful, detailed instructions for AI.\n\n' +
    '✨ What you get:\n' +
    '- AI-powered prompt optimization\n' +
    '- 6 specialized templates\n' +
    '- Works with Claude, GPT, Gemini, and more\n' +
    '- Prompt library to save & reuse\n\n' +
    '👇 Choose an option below:',
    {
      inline_keyboard: [
        [{ text: '💰 View Plans & Pricing', callback_data: 'plans' }],
        [{ text: '🔑 My License Key', callback_data: 'my_key' }],
        [{ text: '📖 How It Works', callback_data: 'help' }],
      ]
    }
  );
}

async function showPlansMenu(chatId, env) {
  await sendTelegram(env, chatId,
    '💎 Choose Your Plan\n\n' +
    `🟢 Starter - $9/month\n` +
    `   ${PLANS_INFO.starter.features}\n\n` +
    `🔵 Pro - $29/month\n` +
    `   ${PLANS_INFO.pro.features}\n\n` +
    `👑 Team - $149/month\n` +
    `   ${PLANS_INFO.team.features}\n\n` +
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n' +
    'Select a plan to get started:',
    {
      inline_keyboard: [
        [{ text: '🟢 Starter - $9', callback_data: 'buy_starter' }],
        [{ text: '🔵 Pro - $29', callback_data: 'buy_pro' }],
        [{ text: '👑 Team - $149', callback_data: 'buy_team' }],
        [{ text: '❌ Cancel', callback_data: 'cancel' }],
      ]
    }
  );
}

// ═══════════════════════════════════════════════════════════════════════════
// 🔧 HELPERS
// ═══════════════════════════════════════════════════════════════════════════

function generateLicenseKey(plan) {
  const prefix = { starter: 'pp_start', pro: 'pp_pro', team: 'pp_team' };
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix[plan]}_${random}`;
}

function createLicenseObj(apiKey, email, plan) {
  return {
    apiKey,
    email,
    plan,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
  };
}

async function sendTelegram(env, chatId, text, replyMarkup) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) return;

  const body = { chat_id: chatId, text, parse_mode: 'HTML' };
  if (replyMarkup) {
    body.reply_markup = replyMarkup;
  }

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

async function answerCallback(env, callbackId) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/answerCallbackQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ callback_query_id: callbackId }),
  });
}

async function sendPhoto(env, chatId, photo, caption) {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token) return;

  await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: chatId, photo, caption }),
  });
}
