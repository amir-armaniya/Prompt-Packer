#!/usr/bin/env node

/**
 * Prompt Packer MCP Server v2
 * Paid AI prompt optimization with multi-provider support and prompt library.
 * Works with Claude Code, Cline, Codex, MiMo Code, and all MCP-compatible tools.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { optimizePrompt, checkUsageLimit } from './optimizer.js';
import { validateLicense } from './auth/validator.js';
import { savePrompt, listPrompts, searchPrompts, deletePrompt, getStats } from './library/store.js';
import { listTemplates } from './library/templates.js';
import { getActiveProviderName, setActiveProvider, listProviders } from './providers/index.js';
import { config } from './config.js';

const server = new McpServer({
  name: 'prompt-packer',
  version: '2.0.0',
});

// ── Tools ──────────────────────────────────────────────────────────────────

server.tool(
  'optimize',
  'Optimize a prompt using AI. Transforms brief/vague prompts into detailed, structured prompts for better AI results.',
  {
    prompt: z.string().describe('The prompt to optimize'),
    template: z.enum(['codeGeneration', 'debugging', 'documentation', 'refactoring', 'architecture', 'general'])
      .optional()
      .describe('Optimization template (default: auto-detect)'),
    provider: z.enum(['openai', 'anthropic', 'gemini', 'local'])
      .optional()
      .describe('AI provider to use (default: configured provider)'),
    apiKey: z.string().optional().describe('Your Prompt Packer license key for paid features'),
  },
  async ({ prompt, template, provider, apiKey }) => {
    const licenseKey = apiKey || config.apiKey;
    const licenseInfo = await validateLicense(licenseKey);

    // Auto-detect template if not specified
    let tmpl = template;
    if (!tmpl) {
      const lower = prompt.toLowerCase();
      if (lower.includes('bug') || lower.includes('error') || lower.includes('fix') || lower.includes('debug')) {
        tmpl = 'debugging';
      } else if (lower.includes('test') || lower.includes('refactor') || lower.includes('clean')) {
        tmpl = 'refactoring';
      } else if (lower.includes('doc') || lower.includes('readme') || lower.includes('comment')) {
        tmpl = 'documentation';
      } else if (lower.includes('design') || lower.includes('architect') || lower.includes('system')) {
        tmpl = 'architecture';
      } else if (lower.includes('code') || lower.includes('function') || lower.includes('implement') || lower.includes('build') || lower.includes('create')) {
        tmpl = 'codeGeneration';
      } else {
        tmpl = 'general';
      }
    }

    try {
      const result = await optimizePrompt({
        prompt,
        template: tmpl,
        provider,
        licenseInfo,
      });

      return {
        content: [{
          type: 'text',
          text: formatOptimizeResult(result, prompt),
        }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `Optimization failed: ${err.message}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'save_prompt',
  'Save an optimized prompt to your local library for reuse.',
  {
    title: z.string().describe('A short title for this prompt'),
    original: z.string().describe('The original prompt'),
    optimized: z.string().describe('The optimized prompt'),
    template: z.string().optional().describe('Template used'),
    tags: z.array(z.string()).optional().describe('Tags for organization'),
  },
  async ({ title, original, optimized, template, tags }) => {
    const saved = savePrompt({ title, original, optimized, template, tags });
    return {
      content: [{ type: 'text', text: `Prompt saved with ID: ${saved.id}\nTitle: ${saved.title}` }],
    };
  }
);

server.tool(
  'list_prompts',
  'Browse your saved prompt library.',
  {
    tag: z.string().optional().describe('Filter by tag'),
    template: z.string().optional().describe('Filter by template'),
    limit: z.number().optional().describe('Max results (default: 50)'),
  },
  async ({ tag, template, limit }) => {
    const result = listPrompts({ tag, template, limit });
    if (result.prompts.length === 0) {
      return { content: [{ type: 'text', text: 'No prompts found in library.' }] };
    }
    const lines = result.prompts.map((p) => {
      return `[${p.id.slice(0, 8)}] ${p.title}\n  Template: ${p.template} | Tags: ${p.tags.join(', ') || 'none'} | Uses: ${p.useCount}\n  Original: ${p.original.slice(0, 80)}${p.original.length > 80 ? '...' : ''}`;
    });
    return {
      content: [{ type: 'text', text: `Prompt Library (${result.total} total):\n\n${lines.join('\n\n')}` }],
    };
  }
);

server.tool(
  'search_prompts',
  'Search your prompt library by keyword.',
  {
    query: z.string().describe('Search keyword'),
  },
  async ({ query }) => {
    const result = searchPrompts(query);
    if (result.prompts.length === 0) {
      return { content: [{ type: 'text', text: `No prompts matching "${query}".` }] };
    }
    const lines = result.prompts.map((p) => {
      return `[${p.id.slice(0, 8)}] ${p.title}\n  Template: ${p.template} | Uses: ${p.useCount}`;
    });
    return {
      content: [{ type: 'text', text: `Search results for "${query}" (${result.total}):\n\n${lines.join('\n\n')}` }],
    };
  }
);

server.tool(
  'delete_prompt',
  'Delete a prompt from your library by ID.',
  {
    id: z.string().describe('Prompt ID (first 8 chars or full UUID)'),
  },
  async ({ id }) => {
    const deleted = deletePrompt(id);
    return {
      content: [{ type: 'text', text: deleted ? `Prompt ${id} deleted.` : `Prompt ${id} not found.` }],
    };
  }
);

server.tool(
  'get_library_stats',
  'Get usage statistics for your prompt library.',
  {},
  async () => {
    const stats = getStats();
    const lines = [
      `Total prompts: ${stats.totalPrompts}`,
      `Total optimized: ${stats.totalOptimized}`,
      `Favorite template: ${stats.favoriteTemplate || 'none'}`,
    ];
    if (stats.topTags.length > 0) {
      lines.push(`Top tags: ${stats.topTags.map((t) => `${t.tag}(${t.count})`).join(', ')}`);
    }
    return { content: [{ type: 'text', text: lines.join('\n') }] };
  }
);

server.tool(
  'batch_optimize',
  'Optimize multiple prompts at once (Pro/Team plan required).',
  {
    prompts: z.array(z.string()).describe('Array of prompts to optimize'),
    template: z.enum(['codeGeneration', 'debugging', 'documentation', 'refactoring', 'architecture', 'general'])
      .optional()
      .describe('Template to use for all prompts'),
    apiKey: z.string().optional().describe('Your license key'),
  },
  async ({ prompts, template, apiKey }) => {
    const licenseKey = apiKey || config.apiKey;
    const licenseInfo = await validateLicense(licenseKey);
    if (licenseInfo.plan === 'free') {
      return {
        content: [{ type: 'text', text: 'Batch optimization requires Pro or Team plan. Upgrade at https://promptpacker.com' }],
        isError: true,
      };
    }

    const results = [];
    for (const p of prompts) {
      try {
        const result = await optimizePrompt({ prompt: p, template, licenseInfo });
        results.push({ original: p, optimized: result.optimized, success: true });
      } catch (err) {
        results.push({ original: p, error: err.message, success: false });
      }
    }

    const output = results.map((r, i) => {
      if (r.success) {
        return `--- Prompt ${i + 1} ---\nOriginal: ${r.original}\nOptimized:\n${r.optimized}`;
      }
      return `--- Prompt ${i + 1} ---\nOriginal: ${r.original}\nError: ${r.error}`;
    }).join('\n\n');

    return { content: [{ type: 'text', text: `Batch Optimization (${results.filter((r) => r.success).length}/${results.length} succeeded):\n\n${output}` }] };
  }
);

server.tool(
  'get_templates',
  'List all available optimization templates.',
  {},
  async () => {
    const templates = listTemplates();
    const lines = templates.map((t) => `• ${t.id}: ${t.name} — ${t.description}`);
    return { content: [{ type: 'text', text: `Available templates:\n\n${lines.join('\n')}` }] };
  }
);

server.tool(
  'set_provider',
  'Switch the active AI provider.',
  {
    provider: z.enum(['openai', 'anthropic', 'gemini', 'local']).describe('Provider to activate'),
  },
  async ({ provider }) => {
    setActiveProvider(provider);
    return { content: [{ type: 'text', text: `Active provider set to: ${provider}` }] };
  }
);

server.tool(
  'check_license',
  'Check your license status and usage.',
  {
    apiKey: z.string().optional().describe('License key to check'),
  },
  async ({ apiKey }) => {
    const licenseKey = apiKey || config.apiKey;
    const result = await validateLicense(licenseKey);
    const lines = [
      `Valid: ${result.valid}`,
      `Plan: ${result.plan}`,
      result.remaining === -1 ? 'Usage: Unlimited' : `Remaining today: ${result.remaining}`,
      `Source: ${result.source}`,
    ];
    return { content: [{ type: 'text', text: lines.join('\n') }] };
  }
);

// ── Prompts (MCP Prompts) ──────────────────────────────────────────────────

server.prompt('quick-optimize', 'Quickly optimize any prompt', [
  { name: 'prompt', description: 'The prompt to optimize', required: true },
], ({ prompt }) => ({
  messages: [{
    role: 'user',
    content: { type: 'text', text: `Optimize this prompt for better AI results:\n\n${prompt}` },
  }],
}));

server.prompt('code-optimize', 'Optimize a prompt for code generation', [
  { name: 'prompt', description: 'The code-related prompt to optimize', required: true },
], ({ prompt }) => ({
  messages: [{
    role: 'user',
    content: { type: 'text', text: `Optimize this prompt specifically for code generation:\n\n${prompt}` },
  }],
}));

server.prompt('debug-optimize', 'Optimize a prompt for debugging', [
  { name: 'prompt', description: 'The debugging prompt to optimize', required: true },
], ({ prompt }) => ({
  messages: [{
    role: 'user',
    content: { type: 'text', text: `Optimize this prompt specifically for debugging:\n\n${prompt}` },
  }],
}));

// ── Resources ──────────────────────────────────────────────────────────────

server.resource('library', 'prompt-packer://library', async (uri) => {
  const result = listPrompts({ limit: 100 });
  return {
    contents: [{
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(result.prompts, null, 2),
    }],
  };
});

server.resource('stats', 'prompt-packer://stats', async (uri) => {
  const stats = getStats();
  return {
    contents: [{
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(stats, null, 2),
    }],
  };
});

// ── Helpers ────────────────────────────────────────────────────────────────

function formatOptimizeResult(result, original) {
  return `✅ Prompt Optimized

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📝 OPTIMIZED PROMPT:
${result.optimized}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Template: ${result.template}
Provider: ${result.provider}
Model: ${result.model}
Plan: ${result.plan}${result.remaining !== -1 ? `\nRemaining today: ${result.remaining}` : '\nUsage: Unlimited'}`;
}

// ── Start ──────────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Prompt Packer MCP Server v2.0 started');
}

main().catch((err) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
