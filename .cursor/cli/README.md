# Cursor CLI Tool

CLI tool for managing Cursor automation metrics, agents, and integrations.

## Installation

```bash
cd .cursor/cli
npm install
npm run build
```

## Usage

After building, you can use the CLI commands:

```bash
# Show background agents status
node bin/cursor.js agents status

# Test Slack integration
node bin/cursor.js integrations test slack

# Validate BugBot configuration
node bin/cursor.js bugbot validate-config

# Generate automation report
node bin/cursor.js automation report --period 30days
```

## Development

```bash
# Install dependencies
npm install

# Build TypeScript
npm run build

# Run in development mode
npm run dev agents status
```

## Commands

### `cursor agents status`

Displays the current status of all background agents and their metrics.

### `cursor integrations test slack`

Tests the Slack integration configuration and validates credentials.

### `cursor bugbot validate-config`

Validates the BugBot configuration file for errors and best practices.

### `cursor automation report --period <days>`

Generates a comprehensive automation metrics report for the specified period.

Options:
- `--period <days>`: Number of days to include in the report (default: 30)
- `--format <format>`: Output format - 'console' or 'json' (default: console)
- `--output <file>`: Output file path for JSON format

## Configuration

The CLI reads configuration from:
- `.cursor/config/background-agents.json`
- `.cursor/config/bugbot.json`
- `.cursor/config/slack-integration.json`

Metrics are stored in:
- `.cursor/metrics/data.json`

