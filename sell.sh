#!/bin/bash
# Prompt Packer - Sell API Key
# Usage: ./sell.sh <email> <plan>

EMAIL=$1
PLAN=$2

if [ -z "$EMAIL" ] || [ -z "$PLAN" ]; then
    echo "Usage: ./sell.sh <email> <plan>"
    echo "Plans: starter, pro, team"
    echo ""
    echo "Example:"
    echo "  ./sell.sh customer@gmail.com starter"
    exit 1
fi

echo "🔑 Generating API key for $EMAIL ($PLAN)..."
echo ""

cd backend && node src/admin.js create "$EMAIL" "$PLAN"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📋 Send this to the customer:"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Payment confirmed! 🎉"
echo ""
echo "Your API key: [key from above]"
echo ""
echo "How to use:"
echo "1. npm install -g prompt-packer-mcp"
echo "2. Add to your MCP config:"
echo '   {"mcpServers": {"prompt-packer": {"command": "prompt-packer-mcp", "env": {"PROMPT_PACKER_API_KEY": "[key]"}}}}'
echo ""
echo "Enjoy! 🚀"
