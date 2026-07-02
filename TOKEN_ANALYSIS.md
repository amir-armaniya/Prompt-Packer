# Detailed Token & Cost Analysis

## System Prompt Tokens (Your Secret Sauce)

Each tier gets a DIFFERENT system prompt. This is what users pay for.

| Tier | System Prompt | Tokens | What It Does |
|------|--------------|--------|--------------|
| Free | Basic | ~500 | Simple expansion, generic advice |
| Starter | Enhanced | ~800 | Better structure, some examples |
| Pro | Advanced | ~1,200 | Few-shot examples, chain-of-thought |
| Team | Premium | ~1,500 | Expert-level, multi-step reasoning |

**Key insight:** Users pay for the QUALITY of the system prompt, not the model.

## User Prompt Tokens (Varies by User Type)

### Free User Behavior
- Learning the tool, testing it out
- Short, simple prompts
- Average: 50-100 tokens
- **Pessimistic: 150 tokens**

### Starter User Behavior
- Regular developer, daily use
- Medium complexity prompts
- Average: 100-200 tokens
- **Pessimistic: 250 tokens**

### Pro User Behavior
- Power user, professional developer
- Complex, detailed prompts
- Average: 200-500 tokens
- **Pessimistic: 500 tokens**

### Team User Behavior
- Enterprise, very detailed requirements
- Long, complex prompts with context
- Average: 300-800 tokens
- **Pessimistic: 1000 tokens**

## Output Tokens (Optimized Prompt)

| Tier | Output Quality | Tokens | Description |
|------|---------------|--------|-------------|
| Free | Basic | 300-500 | Simple expansion |
| Starter | Enhanced | 500-800 | Better structure |
| Pro | Advanced | 800-1,200 | Detailed optimization |
| Team | Premium | 1,000-1,500 | Expert-level |

**Pessimistic estimates:** Free=500, Starter=800, Pro=1200, Team=1500

## Realistic Token Counts (Per Request)

### Free Tier
- System: 500 tokens
- User: 150 tokens (pessimistic)
- Output: 500 tokens
- **Total input: 650 tokens, Output: 500 tokens**

### Starter Tier
- System: 800 tokens
- User: 250 tokens (pessimistic)
- Output: 800 tokens
- **Total input: 1,050 tokens, Output: 800 tokens**

### Pro Tier
- System: 1,200 tokens
- User: 500 tokens (pessimistic)
- Output: 1,200 tokens
- **Total input: 1,700 tokens, Output: 1,200 tokens**

### Team Tier
- System: 1,500 tokens
- User: 1,000 tokens (pessimistic)
- Output: 1,500 tokens
- **Total input: 2,500 tokens, Output: 1,500 tokens**

## Cost Per Request (Pessimistic)

### DeepSeek V4 Flash ($0.14 input, $0.28 output per MTok)

| Tier | Input Cost | Output Cost | **Total/Request** |
|------|-----------|-------------|-------------------|
| Free | $0.000091 | $0.00014 | **$0.000231** |
| Starter | $0.000147 | $0.000224 | **$0.000371** |
| Pro | $0.000238 | $0.000336 | **$0.000574** |
| Team | $0.00035 | $0.00042 | **$0.00077** |

### DeepSeek V4 Pro ($0.435 input, $0.87 output per MTok)

| Tier | Input Cost | Output Cost | **Total/Request** |
|------|-----------|-------------|-------------------|
| Free | $0.000283 | $0.000435 | **$0.000718** |
| Starter | $0.000457 | $0.000696 | **$0.001153** |
| Pro | $0.00074 | $0.001044 | **$0.001784** |
| Team | $0.001088 | $0.001305 | **$0.002393** |

## Monthly Cost by Tier (Pessimistic)

### Free: 600 users × 90/month = 54,000 requests
- DeepSeek Flash: 54,000 × $0.000231 = **$12.47**

### Starter: 250 users × 4,500/month = 1,125,000 requests
- DeepSeek Flash: 1,125,000 × $0.000371 = **$417.38**

### Pro: 100 users × 30,000/month = 3,000,000 requests
- DeepSeek Flash: 3,000,000 × $0.000574 = **$1,722**
- DeepSeek Pro: 3,000,000 × $0.001784 = **$5,352**

### Team: 5 users × 45,000/month = 225,000 requests
- DeepSeek Flash: 225,000 × $0.00077 = **$173.25**
- DeepSeek Pro: 225,000 × $0.002393 = **$538.43**

## Profit Scenarios

### Scenario A: All Flash (Cheapest)
| Tier | Revenue | Cost | Profit |
|------|---------|------|--------|
| Free | $0 | $12.47 | -$12.47 |
| Starter | $2,250 | $417.38 | +$1,832.62 |
| Pro | $2,900 | $1,722 | +$1,178 |
| Team | $745 | $173.25 | +$571.75 |
| **Total** | $5,895 | $2,325.10 | **+$3,569.90 (61%)** |

### Scenario B: Flash + Pro for Team
| Tier | Revenue | Cost | Profit |
|------|---------|------|--------|
| Free | $0 | $12.47 | -$12.47 |
| Starter | $2,250 | $417.38 | +$1,832.62 |
| Pro | $2,900 | $1,722 | +$1,178 |
| Team | $745 | $538.43 | +$206.57 |
| **Total** | $5,895 | $2,690.28 | **+$3,204.72 (54%)** |

### Scenario C: Premium Models for Pro/Team
| Tier | Revenue | Cost | Profit |
|------|---------|------|--------|
| Free | $0 | $12.47 | -$12.47 |
| Starter | $2,250 | $417.38 | +$1,832.62 |
| Pro | $2,900 | $5,352 | **-$2,452** ❌ |
| Team | $745 | $538.43 | +$206.57 |
| **Total** | $5,895 | $6,320.28 | **-$425.28** ❌ |

## Exceptions Where You Might Lose Money

### 1. Pro Users with Premium Expectations
- If Pro users expect GPT-4 quality but get DeepSeek
- **Solution:** Make it clear Pro uses "advanced optimization" not "premium model"

### 2. Team Users with Very Long Prompts
- Enterprise prompts can be 2000+ tokens
- **Solution:** Cap output at 1500 tokens, or charge more

### 3. Abuse/Spam Users
- Someone writing scripts to mass-optimize
- **Solution:** Rate limiting per API key

### 4. Model Price Increases
- DeepSeek raises prices
- **Solution:** Keep 30% price buffer, multi-provider fallback

## Industry Standards

### What Others Charge
- LazyPrompter: ~$10-20/month (browser extension)
- PromptPerfect: ~$15-30/month
- PromptBase: Pay per prompt ($2-5 each)

### Your Pricing vs Market
| Plan | You | Market Average |
|------|-----|---------------|
| Starter | $9 | $10-15 |
| Pro | $29 | $15-30 |
| Team | $149 | $50-100 |

**Team is premium priced** - this is OK for enterprise features.

## Final Recommendation

### Pricing
| Plan | Price | Quota | Model |
|------|-------|-------|-------|
| Free | $0 | 3/day | DeepSeek V4 Flash |
| Starter | $9/mo | 150/day | DeepSeek V4 Flash |
| Pro | $29/mo | 500/day | DeepSeek V4 Flash |
| Team | $149/mo | 1000/day | DeepSeek V4 Pro |

### Why This Works
1. **Same model for Free/Starter/Pro** → Simple to manage
2. **Different system prompts** → Users pay for quality
3. **Team gets better model** → Justifies $149 price
4. **Guaranteed 54%+ margin** even with pessimistic estimates
5. **Market-competitive** pricing

### Exceptions (Acceptable Losses)
1. Free tier always loses money (customer acquisition cost)
2. Heavy Pro users might break even (acceptable)
3. Model price increases (keep 30% buffer)
