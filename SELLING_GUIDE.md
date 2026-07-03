# راهنمای فروش Prompt Packer

## خلاصه ساده فرایند فروش

```
کاربر میخواد بخره
    ↓
شما آدرس USDT رو بهش میدید
    ↓
کاربر پرداخت میکنه
    ↓
شما در تلگرام/ایمیل تایید میکنید
    ↓
کلید API رو براش میفرستید
    ↓
کاربر استفاده میکنه
```

## قدم ۱: کیف پول Trust Wallet بسازید

1. اپلیکیشن Trust Wallet رو نصب کنید (رایگان)
   - iOS: App Store
   - Android: Google Play

2. ثبت‌نام کنید (ایمیل + رمز عبور)

3. کیف پول بسازید:
   - روی "Create a new wallet" بزنید
   - عبارت ۱۲ کلمه‌ای رو یادداشت کنید (خیلی مهم!)
   - این عبارت = کلید ورود شما به پول‌هاتون

4. آدرس USDT (TRC20) رو پیدا کنید:
   - روی "Receive" بزنید
   - "USDT" رو انتخاب کنید
   - "TRC20" رو انتخاب کنید
   - آدرسی مثل این میبینید: `TJ3m...abc123`

5. این آدرس رو کپی کنید و نگه دارید

## قدم ۲: قیمت‌ها رو مشخص کنید

| پلن | قیمت دلاری | قیمت USDT |
|-----|-----------|-----------|
| Starter | $9 | 9 USDT |
| Pro | $29 | 29 USDT |
| Team | $149 | 149 USDT |

**نکته:** USDT همیشه = ۱ دلار

## قدم ۳: کلیدهای API بسازید

### برای هر مشتری:

```bash
# کلید Starter
pp_start_abc123xyz

# کلید Pro
pp_pro_def456uvw

# کلید Team
pp_team_ghi789rst
```

### نحوه ساخت:

```bash
cd /home/xd/Project/Prompt-Packer-mcp
node backend/src/admin.js create customer@email.com starter
```

خروجی:
```
🔑 Key: pp_start_abc123xyz
📋 Plan: starter
📧 Email: customer@email.com
```

## قدم ۴: فرایند فروش

### پیام به مشتری:

```
سلام!

ممنون از علاقه‌تون به Prompt Packer!

لینک پرداخت:
- Starter ($9): آدرس USDT شما
- Pro ($29): آدرس USDT شما  
- Team ($149): آدرس USDT شما

آدرس USDT (TRC20):
TJ3m...abc123

بعد از پرداخت، تراکنش رو برام بفرستید تا کلید API رو براتون بفرستم.
```

### بعد از پرداخت:

1. مشتری تراکنش رو میفرسته (لینک یا هش)
2. شما در Trust Wallet تایید میکنید
3. کلید API رو براش میفرستید

### پیام ارسال کلید:

```
پرداخت تایید شد! 🎉

کلید API شما:
pp_start_abc123xyz

نحوه استفاده:
1. npm install -g prompt-packer-mcp
2. در تنظیمات MCP:
   {
     "mcpServers": {
       "prompt-packer": {
         "command": "prompt-packer-mcp",
         "env": {
           "PROMPT_PACKER_API_KEY": "pp_start_abc123xyz"
         }
       }
     }
   }

موفق باشید! 🚀
```

## قدم ۵: انتشار در npm

```bash
cd /home/xd/Project/Prompt-Packer-mcp

# ساخت حساب npm
# https://www.npmjs.com/signup

# لاگین
npm login

# انتشار
npm publish
```

## قدم ۶: بازاریابی ساده

### جاهایی که معرفی کنید:

1. **GitHub** - README خوب بنویسید
2. **Twitter/X** - پست بذارید
3. **Reddit** - r/mcp, r/ClaudeAI, r/LocalLLaMA
4. **Discord** - سرورهای Claude Code, Cline
5. **تلگرام** - گروه‌های توسعه‌دهنده

### پیام نمونه:

```
🔥 Prompt Packer MCP - بهینه‌سازی پرامپت با AI

✅ ۳ بهینه‌سازی رایگان در روز
✅ کار با Claude Code, Cline, Codex
✅ قیمت از $9/ماه

npm install -g prompt-packer-mcp

GitHub: https://github.com/amir-armaniya/Prompt-Packer-mcp
```

## نکات مهم

### امنیت:
- عبارت ۱۲ کلمه‌ای رو جایی ذخیره کنید
- هرگز به کسی ندید
- کلیدهای API رو ایمن نگه دارید

### پشتیبانی:
- به سوالات مشتریان سریع جواب بدید
- مشکلاتشون رو حل کنید
- نظرات مثبت جمع کنید

### مالیات:
- درآمد رمز ارز هم مشمول مالیاته
- با یک حسابدار مشورت کنید
