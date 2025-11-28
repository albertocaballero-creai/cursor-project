#!/bin/bash

echo "🔧 Setting up Cursor CLI..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18 or higher is required. Current version: $(node -v)"
    exit 1
fi

echo "✓ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Build TypeScript
echo "🏗️  Building TypeScript..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Failed to build TypeScript"
    exit 1
fi

# Make bin file executable
chmod +x bin/cursor.js

echo "✅ Cursor CLI setup complete!"
echo ""
echo "You can now use the CLI with:"
echo "  node bin/cursor.js agents status"
echo "  node bin/cursor.js integrations test slack"
echo "  node bin/cursor.js bugbot validate-config"
echo "  node bin/cursor.js automation report --period 30days"

