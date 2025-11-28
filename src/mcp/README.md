# MCP Servers - Custom Internal Servers

Custom Model Context Protocol (MCP) servers for the ecommerce project.

## 📋 Overview

This directory contains custom MCP servers that extend Cursor AI capabilities:

1. **Internal API Server** - Integration with internal APIs (metrics, deployments, health checks)
2. **Monitoring Server** - System monitoring and alerting capabilities

## 🚀 Setup

### Prerequisites

- Node.js 18+ 
- npm or pnpm

### Installation

```bash
cd src/mcp
npm install
```

### Build

```bash
npm run build
```

This will compile TypeScript files to `dist/` directory.

## 📦 Servers

### Internal API Server

**File:** `internal-api-server.ts`

**Tools:**
- `get_metrics` - Get metrics from internal API
- `deploy_service` - Deploy a service to production/staging
- `get_health` - Get health status of internal services

**Environment Variables:**
- `INTERNAL_API_URL` - Base URL for internal API (default: http://localhost:8000)

**Usage:**
```bash
node dist/internal-api-server.js
```

### Monitoring Server

**File:** `monitoring-server.ts`

**Tools:**
- `get_system_health` - Get current system health metrics
- `create_alert` - Create monitoring alert for a service
- `get_metrics_history` - Get historical metrics for a service

**Usage:**
```bash
node dist/monitoring-server.js
```

## 🔧 Configuration

The servers are configured in `.cursor/mcp-settings.json`:

```json
{
  "mcps": {
    "internal-api": {
      "command": "node",
      "args": ["src/mcp/dist/internal-api-server.js"],
      "env": {
        "INTERNAL_API_URL": "http://localhost:8000"
      }
    },
    "monitoring": {
      "command": "node",
      "args": ["src/mcp/dist/monitoring-server.js"]
    }
  }
}
```

## 🧪 Testing

To test the servers manually:

```bash
# Build first
npm run build

# Test Internal API Server
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | node dist/internal-api-server.js

# Test Monitoring Server
echo '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}' | node dist/monitoring-server.js
```

## 📝 Development

### Watch Mode

```bash
npm run dev
```

This will watch for changes and recompile automatically.

### Adding New Tools

1. Add tool definition to `ListToolsRequestSchema` handler
2. Add tool implementation to `CallToolRequestSchema` handler
3. Rebuild: `npm run build`
4. Restart Cursor to reload MCP servers

## 🔍 Troubleshooting

### Server not connecting

1. Verify the server is built: `ls dist/`
2. Check Node.js version: `node -v` (should be 18+)
3. Verify MCP SDK is installed: `npm list @modelcontextprotocol/sdk`

### Tools not appearing

1. Restart Cursor after building
2. Check `.cursor/mcp-settings.json` paths are correct
3. Verify server logs in Cursor's MCP panel

### TypeScript errors

1. Run `npm install` to ensure dependencies are installed
2. Check `tsconfig.json` configuration
3. Verify TypeScript version: `npx tsc --version`

## 📚 Resources

- [MCP SDK Documentation](https://modelcontextprotocol.io)
- [Cursor MCP Guide](https://docs.cursor.com/mcp)

