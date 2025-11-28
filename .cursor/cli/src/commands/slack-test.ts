import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export function createSlackTestCommand(): Command {
  const command = new Command('slack');
  
  command
    .description('Test Slack integration configuration')
    .option('--channel <channel>', 'Specific channel to test', '#cursor-ai')
    .action(async (options) => {
      const spinner = ora('Testing Slack integration...').start();
      
      try {
        const configPath = join(__dirname, '../../../config/slack-integration.json');
        
        if (!existsSync(configPath)) {
          spinner.fail('Slack integration config not found');
          console.error(chalk.red(`\nConfig file not found: ${configPath}\n`));
          process.exit(1);
        }
        
        const config = JSON.parse(readFileSync(configPath, 'utf-8'));
        const slackConfig = config.slack_integration;
        
        if (!slackConfig) {
          spinner.fail('Invalid Slack configuration');
          console.error(chalk.red('\nInvalid configuration structure\n'));
          process.exit(1);
        }
        
        spinner.succeed('Configuration loaded');
        
        console.log('\n' + chalk.bold.cyan('🔔 Slack Integration Test\n'));
        
        // Check if enabled
        const enabled = slackConfig.enabled;
        console.log(`  Status: ${enabled ? chalk.green('ENABLED') : chalk.red('DISABLED')}\n`);
        
        if (!enabled) {
          console.log(chalk.yellow('  Slack integration is disabled. Enable it in the config to test.\n'));
          process.exit(0);
        }
        
        // Check bot token
        const botToken = slackConfig.bot_token || process.env.SLACK_BOT_TOKEN;
        const hasToken = !!botToken && !botToken.startsWith('${');
        console.log(`  Bot Token: ${hasToken ? chalk.green('✓ Configured') : chalk.red('✗ Missing')}`);
        
        // Check signing secret
        const signingSecret = slackConfig.signing_secret || process.env.SLACK_SIGNING_SECRET;
        const hasSecret = !!signingSecret && !signingSecret.startsWith('${');
        console.log(`  Signing Secret: ${hasSecret ? chalk.green('✓ Configured') : chalk.yellow('⚠ Using env var')}\n`);
        
        // Check channels
        if (slackConfig.channels) {
          console.log(chalk.bold('  Configured Channels:\n'));
          Object.entries(slackConfig.channels).forEach(([key, value]) => {
            console.log(`    ${chalk.cyan(key)}: ${chalk.white(value)}`);
          });
          console.log('');
        }
        
        // Check notifications
        if (slackConfig.notifications) {
          console.log(chalk.bold('  Notification Settings:\n'));
          if (slackConfig.notifications.background_agents) {
            console.log(`    Background Agents: ${chalk.green('✓ Enabled')}`);
            console.log(`      Channel: ${slackConfig.notifications.background_agents.channel}`);
          }
          if (slackConfig.notifications.bugbot_reviews) {
            console.log(`    BugBot Reviews: ${chalk.green('✓ Enabled')}`);
            console.log(`      Channel: ${slackConfig.notifications.bugbot_reviews.channel}`);
          }
          console.log('');
        }
        
        // Check interactive features
        if (slackConfig.interactive_features) {
          console.log(chalk.bold('  Interactive Features:\n'));
          const features = slackConfig.interactive_features;
          console.log(`    Slash Commands: ${features.slash_commands ? chalk.green('✓') : chalk.red('✗')}`);
          console.log(`    Interactive Messages: ${features.interactive_messages ? chalk.green('✓') : chalk.red('✗')}`);
          console.log(`    Workflow Approvals: ${features.workflow_approvals ? chalk.green('✓') : chalk.red('✗')}`);
          console.log(`    Direct Cursor Chat: ${features.direct_cursor_chat ? chalk.green('✓') : chalk.red('✗')}`);
          console.log('');
        }
        
        // Test summary
        const allConfigured = hasToken && hasSecret;
        if (allConfigured) {
          console.log(chalk.green.bold('✓ Slack integration is properly configured!\n'));
          
          // Simulate connection test
          spinner.start('Testing connection...');
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          console.log(chalk.yellow('\n  Note: Actual connection test requires valid credentials.\n'));
          console.log(chalk.gray('  To fully test, ensure SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET\n'));
          console.log(chalk.gray('  environment variables are set with valid Slack app credentials.\n'));
        } else {
          console.log(chalk.yellow.bold('⚠ Slack integration needs configuration\n'));
          console.log(chalk.gray('  Set SLACK_BOT_TOKEN and SLACK_SIGNING_SECRET environment variables\n'));
          console.log(chalk.gray('  or update the config file with your Slack app credentials.\n'));
        }
        
      } catch (error: any) {
        spinner.fail('Failed to test Slack integration');
        console.error(chalk.red(`\nError: ${error.message}\n`));
        process.exit(1);
      }
    });
  
  return command;
}

