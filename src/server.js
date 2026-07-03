#!/usr/bin/env node

/**
 * Prompt Packer MCP Server
 *
 * This is a THIN CLIENT. All intelligence lives on the server.
 * The MCP server just passes prompts to the API and returns results.
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { callOptimize, callValidate, callBatchOptimize, callGetTemplates, callLibraryList, callLibrarySave, callLibraryDelete, callLibraryStats } from './client.js';
import { config } from './config.js';

const server = new McpServer({
  name: 'prompt-packer',
  version: '2.3.0',
});

// ── Tools ──────────────────────────────────────────────────────────────────

server.tool(
  'optimize',
  'Optimize a prompt using AI. Transforms brief prompts into detailed, structured ones for better results.',
  {
    prompt: z.string().describe('The prompt to optimize'),
    template: z.enum(['auto', 'code', 'debug', 'docs', 'refactor', 'arch', 'general'])
      .optional()
      .describe('Template type (default: auto-detect)'),
    apiKey: z.string().optional().describe('Your license key'),
  },
  async ({ prompt, template, apiKey }) => {
    const key = apiKey || config.apiKey;

    try {
      const result = await callOptimize({ prompt, template: template || 'auto', apiKey: key });

      // Format response
      const lines = [
        '✅ Prompt Optimized',
        '',
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
        '',
        '📝 OPTIMIZED PROMPT:',
        result.optimized,
        '',
        '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      ];

      if (result.model) lines.push(`Model: ${result.model}`);
      if (result.plan) lines.push(`Plan: ${result.plan}`);
      if (result.remaining !== undefined && result.remaining !== -1) {
        lines.push(`Remaining: ${result.remaining}`);
      }

      return { content: [{ type: 'text', text: lines.join('\n') }] };
    } catch (err) {
      const msg = err.message || 'Unknown error';

      // Handle quota exceeded
      if (msg.includes('quota') || msg.includes('limit') || msg.includes('429')) {
        return {
          content: [{
            type: 'text',
            text: `❌ Daily limit reached.\n\nFree: 3/day | Starter: 150/day | Pro: 500/day | Team: 1000/day\n\nUpgrade via Telegram: @prompt_packer_subscription_bot`,
          }],
          isError: true,
        };
      }

      // Handle no API key configured
      if (msg.includes('401') || msg.includes('unauthorized') || msg.includes('invalid')) {
        return {
          content: [{
            type: 'text',
            text: `❌ Invalid or missing API key.\n\nGet your key via Telegram: @prompt_packer_subscription_bot\n\nThen set:\nPROMPT_PACKER_API_KEY=pp_xxx`,
          }],
          isError: true,
        };
      }

      return {
        content: [{ type: 'text', text: `❌ Error: ${msg}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'save_prompt',
  'Save an optimized prompt to your library for reuse.',
  {
    title: z.string().describe('Short title'),
    original: z.string().describe('Original prompt'),
    optimized: z.string().describe('Optimized prompt'),
    template: z.string().optional().describe('Template used'),
    tags: z.array(z.string()).optional().describe('Tags'),
  },
  async ({ title, original, optimized, template, tags }) => {
    const key = config.apiKey;
    try {
      const result = await callLibrarySave({ title, original, optimized, template, tags, apiKey: key });
      return {
        content: [{ type: 'text', text: `Saved: "${result.prompt.title}" (ID: ${result.prompt.id.slice(0, 8)})` }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `❌ ${err.message}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'list_prompts',
  'Browse your saved prompt library.',
  {
    tag: z.string().optional().describe('Filter by tag'),
    template: z.string().optional().describe('Filter by template'),
    limit: z.number().optional().describe('Max results'),
  },
  async ({ tag, template, limit }) => {
    const key = config.apiKey;
    try {
      const result = await callLibraryList(key);
      let prompts = result.prompts || [];

      // Apply filters locally
      if (tag) prompts = prompts.filter(p => p.tags?.includes(tag));
      if (template) prompts = prompts.filter(p => p.template === template);
      if (limit) prompts = prompts.slice(0, limit);

      if (prompts.length === 0) {
        return { content: [{ type: 'text', text: 'Library is empty.' }] };
      }
      const lines = prompts.map((p) =>
        `[${p.id.slice(0, 8)}] ${p.title}\n  Template: ${p.template} | Tags: ${p.tags?.join(', ') || '-'}`
      );
      return {
        content: [{ type: 'text', text: `Library (${result.total}):\n\n${lines.join('\n\n')}` }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `❌ ${err.message}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'search_prompts',
  'Search your prompt library.',
  { query: z.string().describe('Search keyword') },
  async ({ query }) => {
    const key = config.apiKey;
    try {
      const result = await callLibraryList(key);
      const prompts = result.prompts || [];
      const q = query.toLowerCase();
      const filtered = prompts.filter(p =>
        p.title?.toLowerCase().includes(q) ||
        p.original?.toLowerCase().includes(q) ||
        p.optimized?.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      );

      if (filtered.length === 0) {
        return { content: [{ type: 'text', text: `No results for "${query}".` }] };
      }
      const lines = filtered.map((p) => `[${p.id.slice(0, 8)}] ${p.title}`);
      return {
        content: [{ type: 'text', text: `Results for "${query}" (${filtered.length}):\n${lines.join('\n')}` }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `❌ ${err.message}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'delete_prompt',
  'Delete a prompt from your library.',
  { id: z.string().describe('Prompt ID (first 8 chars or full UUID)') },
  async ({ id }) => {
    const key = config.apiKey;
    try {
      await callLibraryDelete({ id, apiKey: key });
      return {
        content: [{ type: 'text', text: `Deleted: ${id}` }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `Not found: ${id}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'get_library_stats',
  'Get your prompt library stats.',
  {},
  async () => {
    const key = config.apiKey;
    try {
      const stats = await callLibraryStats(key);
      return {
        content: [{ type: 'text', text: `Prompts: ${stats.totalPrompts} | Limit: ${stats.saveLimit} | Plan: ${stats.plan}` }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `❌ ${err.message}` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'batch_optimize',
  'Optimize multiple prompts (requires paid plan).',
  {
    prompts: z.array(z.string()).describe('Prompts to optimize'),
    template: z.enum(['auto', 'code', 'debug', 'docs', 'refactor', 'arch', 'general']).optional(),
    apiKey: z.string().optional().describe('Your license key'),
  },
  async ({ prompts, template, apiKey }) => {
    const key = apiKey || config.apiKey;
    try {
      const result = await callBatchOptimize({ prompts, template, apiKey: key });
      const lines = result.results.map((r, i) =>
        r.success
          ? `--- ${i + 1} ---\nOriginal: ${r.original}\nOptimized:\n${r.optimized}`
          : `--- ${i + 1} ---\nOriginal: ${r.original}\nError: ${r.error}`
      );
      return {
        content: [{ type: 'text', text: `Batch (${result.results.filter((r) => r.success).length}/${result.results.length}):\n\n${lines.join('\n\n')}` }],
      };
    } catch (err) {
      return {
        content: [{ type: 'text', text: `❌ ${err.message}\n\nUpgrade via Telegram: @prompt_packer_subscription_bot` }],
        isError: true,
      };
    }
  }
);

server.tool(
  'get_templates',
  'List available templates.',
  {},
  async () => {
    const key = config.apiKey;
    const result = await callGetTemplates(key);
    const lines = result.templates.map((t) => `• ${t.id}: ${t.name} — ${t.description}`);
    return { content: [{ type: 'text', text: `Templates:\n\n${lines.join('\n')}` }] };
  }
);

server.tool(
  'check_license',
  'Check your license status and daily usage.',
  { apiKey: z.string().optional() },
  async ({ apiKey }) => {
    const key = apiKey || config.apiKey;
    const result = await callValidate(key);
    const limits = { free: 3, starter: 150, pro: 500, team: 1000 };
    const dailyLimit = limits[result.plan] || 3;
    const lines = [
      `Plan: ${result.plan || 'none'}`,
      `Valid: ${result.valid}`,
      `Daily limit: ${dailyLimit}/day`,
      `Used today: ${result.usedToday || 0}`,
      `Remaining: ${result.remaining ?? dailyLimit}`,
      result.resetAt ? `Resets at: ${result.resetAt}` : '',
    ].filter(Boolean);
    return { content: [{ type: 'text', text: lines.join('\n') }] };
  }
);

// ── Prompts (MCP Prompts) ──────────────────────────────────────────────────

server.prompt('quick-optimize', 'Quickly optimize any prompt', [
  { name: 'prompt', description: 'The prompt to optimize', required: true },
], ({ prompt }) => ({
  messages: [{
    role: 'user',
    content: { type: 'text', text: `Optimize this prompt:\n\n${prompt}` },
  }],
}));

server.prompt('code-optimize', 'Optimize for code generation', [
  { name: 'prompt', description: 'The code prompt', required: true },
], ({ prompt }) => ({
  messages: [{
    role: 'user',
    content: { type: 'text', text: `Optimize this for code generation:\n\n${prompt}` },
  }],
}));

// ── Resources ──────────────────────────────────────────────────────────────

server.resource('library', 'prompt-packer://library', async (uri) => {
  const key = config.apiKey;
  const result = await callLibraryList(key);
  return {
    contents: [{
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(result.prompts || [], null, 2),
    }],
  };
});

server.resource('stats', 'prompt-packer://stats', async (uri) => {
  const key = config.apiKey;
  const stats = await callLibraryStats(key);
  return {
    contents: [{
      uri: uri.href,
      mimeType: 'application/json',
      text: JSON.stringify(stats, null, 2),
    }],
  };
});

// ── Start ──────────────────────────────────────────────────────────────────

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Prompt Packer MCP Server started');
  console.error(`API: ${config.apiUrl}`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
