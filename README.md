# Prompt Packer MCP

> AI-powered prompt optimization MCP server. Transform vague prompts into detailed, structured ones.

[![npm version](https://img.shields.io/npm/v/prompt-packer-mcp.svg)](https://www.npmjs.com/package/prompt-packer-mcp)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## What it does

Type a few words like "write a login function" and get a production-ready, detailed prompt that includes error handling, security considerations, testing requirements, and more.

```
Before: "write a login function"

After:  You are a senior software architect. Generate a production-ready 
        login function with: input validation, bcrypt password hashing, 
        JWT token generation, rate limiting, SQL injection prevention, 
        unit tests, integration tests, and comprehensive error handling...
```

## Features

- **AI-Powered Optimization** — Transforms vague prompts into detailed, structured ones
- **6 Templates** — Code Generation, Debugging, Documentation, Refactoring, Architecture, General
- **Prompt Library** — Save, search, and reuse optimized prompts locally
- **Auto-Detection** — Automatically picks the best template based on your prompt
- **Batch Processing** — Optimize multiple prompts at once (Pro plan)
- **Works Everywhere** — Claude Code, Cline, Cursor, MiMo Code, and all MCP-compatible tools

## Quick Start

### 1. Install

```bash
npm install -g prompt-packer-mcp
```

### 2. Get an API Key

Message our Telegram bot to purchase a plan:

**Telegram:** [@prompt_packer_subscription_bot](https://t.me/prompt_packer_subscription_bot)

| Plan | Price | Optimizations/day |
|------|-------|-------------------|
| Free | $0 | 3 |
| Starter | $9/mo | 150 |
| Pro | $29/mo | 500 |
| Team | $149/mo | 1000 |

### 3. Configure

Add to your MCP configuration:

#### Claude Code

Add to `~/.claude/settings.json`:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "prompt-packer-mcp",
      "env": {
        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"
      }
    }
  }
}
```

#### Cline (VS Code)

Add to `.vscode/settings.json`:

```json
{
  "cline.mcpServers": {
    "prompt-packer": {
      "command": "prompt-packer-mcp",
      "env": {
        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"
      }
    }
  }
}
```

#### Cursor

Add to Cursor MCP settings:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "prompt-packer-mcp",
      "env": {
        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"
      }
    }
  }
}
```

#### MiMo Code

Add to `~/.mimocode/settings.json`:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "prompt-packer-mcp",
      "env": {
        "PROMPT_PACKER_API_KEY": "pp_start_xxxxx"
      }
    }
  }
}
```

### 4. Use

In your AI tool, just type your prompt and the MCP server will optimize it automatically. Or use the `optimize` tool directly:

```
optimize: "write a login function"
```

## Available Tools

| Tool | Description | Free | Starter | Pro | Team |
|------|-------------|------|---------|-----|------|
| `optimize` | AI prompt optimization | 3/day | 150/day | 500/day | 1000/day |
| `save_prompt` | Save to local library | 3 total | 99 | Unlimited | Unlimited |
| `list_prompts` | Browse saved prompts | 2 popular | Yes | Yes | Yes |
| `search_prompts` | Search your library | No | Yes | Yes | Yes |
| `batch_optimize` | Optimize multiple prompts | No | Yes | Yes | Yes |
| `get_templates` | List available templates | 4 basic | All | All | All |
| `check_license` | Check your plan & usage | Yes | Yes | Yes | Yes |

## Templates

| Template | Best for |
|----------|----------|
| `auto` | Auto-detect the best template (default) |
| `code` | Building new features, functions, components |
| `debug` | Finding and fixing bugs |
| `docs` | Writing documentation, READMEs |
| `refactor` | Improving existing code quality |
| `arch` | System design, scalability planning |
| `general` | Any other prompt enhancement |

## How it works

```
You type: "write a login function"
         ↓
Prompt Packer adds: error handling, security, tests, validation
         ↓
You get: Production-ready prompt that leaves no room for bad code
         ↓
Your AI model produces better results
```

## Pricing

| Plan | Price | Optimize/day | Save | Features |
|------|-------|--------------|------|----------|
| Free | $0 | 3 | 3 total | Basic optimization |
| Starter | $9/mo | 150 | 99 | All templates, enhanced prompts |
| Pro | $29/mo | 500 | Unlimited | Advanced prompts + few-shot examples |
| Team | $149/mo | 1000 | Unlimited | Enterprise-grade + priority support |

### How to Buy

1. Open Telegram and message [@prompt_packer_subscription_bot](https://t.me/prompt_packer_subscription_bot)
2. Click "View Plans & Pricing"
3. Select your plan
4. Send USDT (TRC20) to the provided address
5. Send your transaction hash or payment screenshot
6. Receive your API key instantly

## FAQ

**Do I need my own AI API key?**
No. The optimization happens on our servers. You only need your Prompt Packer API key.

**What AI model is used?**
We use DeepSeek for optimal cost and quality. Pro and Team plans get access to advanced models.

**Can I use it without paying?**
Yes! The free plan gives you 3 optimizations per day.

**Is my data safe?**
Your prompts are processed and not stored. We don't retain your data after optimization.

## Local Development

```bash
git clone https://github.com/amir-armaniya/Prompt-Packer-mcp.git
cd Prompt-Packer-mcp
npm install
npm start
```

Test with MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node src/server.js
```

## License

MIT
