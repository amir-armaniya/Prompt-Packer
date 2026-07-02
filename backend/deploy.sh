#!/bin/bash
# Prompt Packer Backend Deployment Script

echo "🚀 Prompt Packer Backend Deployment"
echo "===================================="

# Check if wrangler is installed
if ! command -v npx &> /dev/null; then
    echo "❌ npx not found. Please install Node.js first."
    exit 1
fi

# Install dependencies
echo "📦 Installing dependencies..."
cd backend && npm install

# Check if logged in to Cloudflare
echo "🔐 Checking Cloudflare login..."
npx wrangler whoami 2>/dev/null
if [ $? -ne 0 ]; then
    echo "📝 Please login to Cloudflare:"
    npx wrangler login
fi

# Create KV namespaces
echo "🗄️  Creating KV namespaces..."
npx wrangler kv namespace create LICENSES 2>/dev/null || echo "LICENSES namespace already exists"
npx wrangler kv namespace create USAGE 2>/dev/null || echo "USAGE namespace already exists"

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Set your API key:"
echo "   npx wrangler secret put AI_API_KEY"
echo ""
echo "2. (Optional) Set custom base URL:"
echo "   npx wrangler secret put AI_BASE_URL"
echo ""
echo "3. Deploy:"
echo "   npx wrangler deploy"
echo ""
echo "4. Test:"
echo "   curl https://prompt-packer-api.your-subdomain.workers.dev/api/health"
