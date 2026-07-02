# راهنمای فارسی Prompt Packer MCP

## این ابزار چیکار میکنه؟

Prompt Packer یه سرور MCP هست که پرامپت‌های شما رو با کمک هوش مصنوعی بهینه میکنه. کافیه چند کلمه بنویسید، یه پرامپت کامل و ساختاریافته تحویل میگیرید.

## نصب

```bash
npm install -g prompt-packer-mcp
```

## اجرا و تست

### تست سریع با MCP Inspector

```bash
npx @modelcontextprotocol/inspector node /home/xd/Project/Prompt-Packer-mcp/src/server.js
```

این دستور یه صفحه وب باز میکنه که میتونید تمام ابزارها رو تست کنید.

### اجرا مستقیم

```bash
node /home/xd/Project/Prompt-Packer-mcp/src/server.js
```

## اتصال به ابزارهای کدنویسی

### Claude Code

فایل `~/.claude/settings.json` رو ویرایش کنید:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "node",
      "args": ["/home/xd/Project/Prompt-Packer-mcp/src/server.js"],
      "env": {
        "OPENAI_API_KEY": "کلید API خودتون رو اینجا بذارید",
        "DEFAULT_PROVIDER": "openai"
      }
    }
  }
}
```

### Cline (افزونه VS Code)

تنظیمات VS Code یا `.vscode/settings.json`:

```json
{
  "cline.mcpServers": {
    "prompt-packer": {
      "command": "node",
      "args": ["/home/xd/Project/Prompt-Packer-mcp/src/server.js"],
      "env": {
        "OPENAI_API_KEY": "کلید API شما"
      }
    }
  }
}
```

### Cursor

تنظیمات MCP در Cursor:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "node",
      "args": ["/home/xd/Project/Prompt-Packer-mcp/src/server.js"],
      "env": {
        "OPENAI_API_KEY": "کلید API شما"
      }
    }
  }
}
```

### Codex (OpenAI)

فایل `~/.codex/config.json`:

```json
{
  "mcpServers": {
    "prompt-packer": {
      "command": "node",
      "args": ["/home/xd/Project/Prompt-Packer-mcp/src/server.js"],
      "env": {
        "OPENAI_API_KEY": "کلید API شما"
      }
    }
  }
}
```

## تنظیم ارائه‌دهنده هوش مصنوعی

### OpenAI (پیش‌فرض)
```json
{ "DEFAULT_PROVIDER": "openai", "OPENAI_API_KEY": "sk-xxx" }
```

### Anthropic Claude
```json
{ "DEFAULT_PROVIDER": "anthropic", "ANTHROPIC_API_KEY": "sk-ant-xxx" }
```

### Google Gemini
```json
{ "DEFAULT_PROVIDER": "gemini", "GEMINI_API_KEY": "کلید شما" }
```

### مدل محلی (Ollama)
```json
{ "DEFAULT_PROVIDER": "local", "LOCAL_BASE_URL": "http://localhost:11434/v1" }
```

### Groq (سریع و ارزان)
```json
{
  "DEFAULT_PROVIDER": "openai",
  "OPENAI_BASE_URL": "https://api.groq.com/openai/v1",
  "OPENAI_API_KEY": "gsk_xxx",
  "OPENAI_MODEL": "llama-3.1-70b-versatile"
}
```

## ابزارهای MCP

| ابزار | توضیح | رایگان | پرو | تیم |
|--------|--------|--------|-----|-----|
| `optimize` | بهینه‌سازی پرامپت با AI | 10/روز | 500/روز | نامحدود |
| `save_prompt` | ذخیره در کتابخانه | 50 پرامپت | نامحدود | نامحدود |
| `list_prompts` | مشاهده کتابخانه | بله | بله | بله |
| `search_prompts` | جستجو در کتابخانه | بله | بله | بله |
| `delete_prompt` | حذف از کتابخانه | بله | بله | بله |
| `get_library_stats` | آمار استفاده | بله | بله | بله |
| `batch_optimize` | بهینه‌سازی چندگانه | خیر | بله | بله |
| `get_templates` | لیست قالب‌ها | بله | بله | بله |
| `set_provider` | تغییر ارائه‌دهنده | خیر | بله | بله |
| `check_license` | وضعیت لایسنس | بله | بله | بله |

## قالب‌ها (Templates)

| قالب | کاربرد |
|--------|--------|
| `codeGeneration` | ساخت ویژگی جدید، تابع، کامپوننت |
| `debugging` | پیدا کردن و رفع باگ |
| `documentation` | نوشتن مستندات، README، کامنت |
| `refactoring` | بهبود کیفیت کد موجود |
| `architecture` | طراحی سیستم، مقیاس‌پذیری |
| `general` | بهبود هر نوع پرامپت |

## قیمت‌گذاری

| پлан | قیمت | محدودیت | امکانات |
|------|-------|---------|---------|
| رایگان | $0 | 10 بهینه‌سازی/روز | قالب‌های پایه، 50 پرامپت ذخیره |
| پرو | $9/ماه | 500/روز | همه قالب‌ها، کتابخانه نامحدود، پردازش دسته‌ای |
| تیم | $29/ماه | نامحدود | قالب سفارشی، اشتراک‌گذاری تیمی |

## دیپلوی و انتشار

### انتشار در npm

```bash
cd /home/xd/Project/Prompt-Packer-mcp
npm login
npm publish
```

### استقرار بک‌اند (API اعتبارسنجی لایسنس)

بک‌اند روی Cloudflare Workers مستقر کنید:

```bash
cd backend
npm install
npx wrangler deploy
```

## عیب‌یابی

### سرور شروع نمیشه
```bash
# بررسی نسخه Node.js (حداقل 18)
node --version

# نصب مجدد dependency
npm install
```

### خطای API
```bash
# بررسی کلید API
echo $OPENAI_API_KEY

# تست مستقیم
curl https://api.openai.com/v1/models -H "Authorization: Bearer $OPENAI_API_KEY"
```

### MCP وصل نمیشه
```bash
# بررسی لاگ‌ها
tail -f ~/.prompt-packer/cache/*.json

# تست با Inspector
npx @modelcontextprotocol/inspector node src/server.js
```
