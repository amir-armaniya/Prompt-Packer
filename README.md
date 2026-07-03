# Prompt Packer MCP

> AI-powered prompt optimization MCP server. Works with Claude Code, Cline, Codex, MiMo Code, and all MCP-compatible tools.

Type a few words, get a detailed, structured prompt optimized for your AI model.

## Features

- **AI-Powered Optimization** — Transforms vague prompts into detailed, structured ones
- **6 Templates** — Code Generation, Debugging, Documentation, Refactoring, Architecture, General
- **Multi-Provider** — OpenAI, Anthropic, Gemini, Local (Ollama/LM Studio)
- **Prompt Library** — Save, search, and reuse optimized prompts locally
- **Auto-Detection** — Automatically picks the best template based on your prompt
- **Batch Processing** — Optimize multiple prompts at once (Pro plan)

## Quick Start

### Install

```bash
npm install -g prompt-packer-mcp
```

### Configure with Claude Code

Add to `~/.claude/settings.json`:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "prompt-packer-mcp",
      "env": {
        "OPENAI_API_KEY": "sk-your-key-here",
        "DEFAULT_PROVIDER": "openai"
      }
    }
  }
}
```

### Configure with Cline (VS Code)

Add to VS Code settings or `.vscode/settings.json`:

```json
{
  "cline.mcpServers": {
    "prompt-packer": {
      "command": "prompt-packer-mcp",
      "env": {
        "OPENAI_API_KEY": "sk-your-key-here"
      }
    }
  }
}
```

### Configure with Cursor

Add to Cursor MCP settings:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "prompt-packer-mcp",
      "env": {
        "OPENAI_API_KEY": "sk-your-key-here"
      }
    }
  }
}
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `DEFAULT_PROVIDER` | `openai` | AI provider: `openai`, `anthropic`, `gemini`, `local` |
| `OPENAI_API_KEY` | — | Your OpenAI API key |
| `OPENAI_BASE_URL` | `https://api.openai.com/v1` | Custom OpenAI-compatible endpoint (Groq, Together, etc.) |
| `OPENAI_MODEL` | `gpt-4o-mini` | OpenAI model name |
| `ANTHROPIC_API_KEY` | — | Your Anthropic API key |
| `ANTHROPIC_MODEL` | `claude-3-5-sonnet-20241022` | Anthropic model name |
| `GEMINI_API_KEY` | — | Your Google Gemini API key |
| `GEMINI_MODEL` | `gemini-1.5-flash` | Gemini model name |
| `LOCAL_BASE_URL` | `http://localhost:11434/v1` | Local LLM endpoint |
| `LOCAL_MODEL` | `llama3` | Local model name |
| `PROMPT_PACKER_API_KEY` | — | Your Prompt Packer license key |
| `LIBRARY_PATH` | `~/.prompt-packer/library.json` | Prompt library storage path |

## Using Different Providers

### OpenAI (default)
```json
{ "DEFAULT_PROVIDER": "openai", "OPENAI_API_KEY": "sk-xxx" }
```

### Anthropic Claude
```json
{ "DEFAULT_PROVIDER": "anthropic", "ANTHROPIC_API_KEY": "sk-ant-xxx" }
```

### Google Gemini
```json
{ "DEFAULT_PROVIDER": "gemini", "GEMINI_API_KEY": "xxx" }
```

### Local (Ollama)
```json
{ "DEFAULT_PROVIDER": "local", "LOCAL_BASE_URL": "http://localhost:11434/v1" }
```

### Groq (fast, cheap)
```json
{ "DEFAULT_PROVIDER": "openai", "OPENAI_BASE_URL": "https://api.groq.com/openai/v1", "OPENAI_API_KEY": "gsk_xxx", "OPENAI_MODEL": "llama-3.1-70b-versatile" }
```

## MCP Tools

| Tool | Description | Free | Starter | Pro | Team |
|------|-------------|------|---------|-----|------|
| `optimize` | AI prompt optimization | 3/day | 150/day | 500/day | 1000/day |
| `save_prompt` | Save to library | 3 total | 99 | Unlimited | Unlimited |
| `list_prompts` | Browse library | 2 popular | Yes | Yes | Yes |
| `search_prompts` | Search library | No | Yes | Yes | Yes |
| `delete_prompt` | Remove from library | No | Yes | Yes | Yes |
| `get_library_stats` | Usage stats | Yes | Yes | Yes | Yes |
| `batch_optimize` | Multiple prompts | No | Yes | Yes | Yes |
| `get_templates` | List templates | 4 basic | All | All | All |
| `check_license` | License status | Yes | Yes | Yes | Yes |

## Pricing

| Plan | Price | Optimize | Save | Features |
|------|-------|----------|------|----------|
| Free | $0 | 3/day | 3 total | Basic optimization |
| Starter | $9/mo | 150/day | 99 | Enhanced prompts |
| Pro | $29/mo | 500/day | Unlimited | Advanced prompts + examples |
| Team | $149/mo | 1000/day | Unlimited | Enterprise-grade prompts |

## Templates

| Template | Use Case |
|----------|----------|
| `codeGeneration` | Building new features, functions, components |
| `debugging` | Finding and fixing bugs |
| `documentation` | Writing docs, READMEs, comments |
| `refactoring` | Improving existing code quality |
| `architecture` | System design, scalability planning |
| `general` | Any other prompt enhancement |

## Pricing & Payment

| Plan | Price | Optimize | Features |
|------|-------|----------|----------|
| Free | $0 | 3/day | Basic optimization |
| Starter | $9/mo | 150/day | Enhanced prompts |
| Pro | $29/mo | 500/day | Advanced prompts + examples |
| Team | $149/mo | 1000/day | Enterprise-grade prompts |

### How to Buy

1. Send USDT (TRC20) to the address below
2. Contact us on Telegram with your transaction hash
3. Receive your API key

**USDT (TRC20) Address:**
```
TLwwU98WvdTNvPWKhgfcS6dCMxxN7ZnVsi
```

**Telegram:** @your_username

## Local Development

```bash
git clone https://github.com/your-username/prompt-packer-mcp.git
cd prompt-packer-mcp
npm install
npm start
```

Test with MCP Inspector:

```bash
npx @modelcontextprotocol/inspector node src/server.js
```

## License

MIT
