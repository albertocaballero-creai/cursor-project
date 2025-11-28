#!/usr/bin/env node

import { Command } from 'commander';
import chalk from 'chalk';
import { createAgentsStatusCommand } from './commands/agents-status.js';
import { createSlackTestCommand } from './commands/slack-test.js';
import { createBugbotValidateCommand } from './commands/bugbot-validate.js';
import { createAutomationReportCommand } from './commands/automation-report.js';

const program = new Command();

program
  .name('cursor')
  .description('Cursor CLI tool for automation metrics and diagnostics')
  .version('1.0.0');

// Agents subcommand
const agentsCommand = new Command('agents');
agentsCommand.description('Manage and monitor background agents');
agentsCommand.addCommand(createAgentsStatusCommand());
program.addCommand(agentsCommand);

// Integrations subcommand
const integrationsCommand = new Command('integrations');
integrationsCommand.description('Test and manage integrations');
const testCommand = new Command('test');
testCommand.addCommand(createSlackTestCommand());
integrationsCommand.addCommand(testCommand);
program.addCommand(integrationsCommand);

// Bugbot subcommand
const bugbotCommand = new Command('bugbot');
bugbotCommand.description('BugBot code review automation');
bugbotCommand.addCommand(createBugbotValidateCommand());
program.addCommand(bugbotCommand);

// Automation subcommand
const automationCommand = new Command('automation');
automationCommand.description('Automation metrics and reporting');
automationCommand.addCommand(createAutomationReportCommand());
program.addCommand(automationCommand);

// Error handling
program.configureOutput({
  writeErr: (str) => process.stderr.write(chalk.red(str))
});

// Parse arguments
program.parse();

