# Prompt Packer - Cost & Profit Analysis

## Cheapest Models (Groq)

| Model | Input/MTok | Output/MTok | Cost/Optimization |
|-------|-----------|-------------|-------------------|
| Llama 3.1 8B | $0.05 | $0.08 | $0.00007 |
| GPT OSS 20B | $0.075 | $0.30 | $0.00020 |
| Llama 4 Scout | $0.11 | $0.34 | $0.00024 |
| Llama 3.3 70B | $0.59 | $0.79 | $0.00082 |

## Worst Case: Everyone Hits Max Quota

Assumptions: 1000 users total, every user maxes out daily.

### With Llama 3.1 8B ($0.00007/request)

- Free: 600 users × 90/month = 54,000 requests → cost $3.78
- Starter: 250 users × 4,500/month = 1,125,000 → cost $78.75
- Pro: 100 users × 30,000/month = 3,000,000 → cost $210
- Team: 5 users × 90,000/month = 450,000 → cost $31.50

Total cost: $324/month
Total revenue: (250×$9) + (100×$29) + (5×$79) = $2,250 + $2,900 + $395 = $5,545
**Net profit: $5,221/month (94% margin)**

### With Llama 4 Scout ($0.00024/request)

- Free: 54,000 × $0.00024 = $12.96
- Starter: 1,125,000 × $0.00024 = $270
- Pro: 3,000,000 × $0.00024 = $720
- Team: 450,000 × $0.00024 = $108

Total cost: $1,111/month
Total revenue: $5,545
**Net profit: $4,434/month (80% margin)**

## Recommended Pricing

| Plan | Price | Optimize | Save | List | Search | Delete | Model |
|------|-------|----------|------|------|--------|--------|-------|
| Free | $0 | 3/day | 3 total | 2 popular | No | No | Llama 3.1 8B |
| Starter | $9/mo | 150/day | 99 | Yes | Yes | Yes | Llama 3.1 8B |
| Pro | $29/mo | 1000/day | Unlimited | Yes | Yes | Yes | Llama 4 Scout |
| Team | $79/mo | 3000/day | Unlimited | Yes | Yes | Yes | Llama 4 Scout |

## Break-even Analysis

With Llama 4 Scout at $0.00024/request:
- Starter: break-even at 37,500 requests/month (1,250/day)
- Pro: break-even at 120,833 requests/month (4,028/day)
- Team: break-even at 329,166 requests/month (10,972/day)

All quotas are well below break-even points. Profitable.
