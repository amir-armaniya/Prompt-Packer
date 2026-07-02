# Model Comparison - Best Value for Prompt Optimization

## Chinese Models (Cheapest + Good Quality)

| Model | Provider | Input/MTok | Output/MTok | Cost/Request | Quality |
|-------|----------|-----------|-------------|--------------|---------|
| DeepSeek V4 Flash | DeepSeek | $0.14 | $0.28 | $0.00022 | Very Good |
| DeepSeek V4 Pro | DeepSeek | $0.435 | $0.87 | $0.00070 | Excellent |
| Qwen 3.6 Flash | Alibaba | ~$0.10 | ~$0.30 | $0.00020 | Good |
| Qwen 3.7 Plus | Alibaba | ~$0.30 | ~$0.90 | $0.00063 | Very Good |
| Qwen 3.7 Max | Alibaba | ~$1.00 | ~$3.00 | $0.00215 | Excellent |
| GLM 5.2 | Zhipu | ~$0.20 | ~$0.60 | $0.00042 | Good |
| MiniMax M2.7 | MiniMax | ~$0.15 | ~$0.45 | $0.00030 | Good |
| MiMo V2.5 Pro | Xiaomi | ~$0.20 | ~$0.60 | $0.00042 | Very Good |

## Western Models

| Model | Provider | Input/MTok | Output/MTok | Cost/Request | Quality |
|-------|----------|-----------|-------------|--------------|---------|
| GPT-4o-mini | OpenAI | $0.15 | $0.60 | $0.00040 | Good |
| Gemini 1.5 Flash | Google | $0.075 | $0.30 | $0.00020 | Good |
| Gemini 2.0 Flash | Google | $0.10 | $0.40 | $0.00026 | Very Good |
| Claude Haiku 3.5 | Anthropic | $0.80 | $4.00 | $0.00256 | Excellent |
| Llama 3.3 70B | Groq | $0.59 | $0.79 | $0.00082 | Good |

## Recommended: Tiered Model Strategy

### Free Tier: DeepSeek V4 Flash
- Cost: $0.00022/request
- 3/day × 30 days = 90 requests → $0.02/month
- Quality: Very Good (good enough for free users)

### Starter Tier: DeepSeek V4 Flash
- Cost: $0.00022/request
- 150/day × 30 days = 4,500 requests → $0.99/month
- Price: $9/month → Profit: $8.01/month (89% margin)

### Pro Tier: DeepSeek V4 Pro
- Cost: $0.00070/request
- 1000/day × 30 days = 30,000 requests → $21/month
- Price: $29/month → Profit: $8/month (28% margin)

### Team Tier: Qwen 3.7 Max
- Cost: $0.00215/request
- 1500/day × 30 days = 45,000 requests → $96.75/month
- Price: $149/month → Profit: $52.25/month (35% margin)

## Worst Case Profit (1000 users, all max usage)

| Tier | Users | Cost | Revenue | Profit |
|------|-------|------|---------|--------|
| Free | 600 | $12 | $0 | -$12 |
| Starter | 250 | $247.50 | $2,250 | +$2,002.50 |
| Pro | 100 | $2,100 | $2,900 | +$800 |
| Team | 5 | $483.75 | $745 | +$261.25 |
| **Total** | 955 | $2,843.25 | $5,895 | **+$3,051.75** |

## Why Chinese Models Are Better Choice

1. **DeepSeek V4 Flash**: $0.00022/request (cheapest good quality)
2. **DeepSeek V4 Pro**: $0.00070/request (excellent quality, still cheap)
3. **Qwen 3.7 Max**: $0.00215/request (top tier, for Team plan)
4. All support OpenAI-compatible API format
5. All have good English + Chinese support
6. All are newer models (2025-2026)

## Final Pricing

| Plan | Price | Optimize | Model | Cost/Month | Profit |
|------|-------|----------|-------|------------|--------|
| Free | $0 | 3/day | DeepSeek V4 Flash | $0.02 | -$0.02 |
| Starter | $9/mo | 150/day | DeepSeek V4 Flash | $0.99 | +$8.01 |
| Pro | $29/mo | 1000/day | DeepSeek V4 Pro | $21 | +$8 |
| Team | $149/mo | 1500/day | Qwen 3.7 Max | $96.75 | +$52.25 |
