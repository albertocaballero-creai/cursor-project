import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { readFileSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

interface BugbotConfig {
  bugbot?: {
    enabled?: boolean;
    trigger_on?: string[];
    review_depth?: string;
    analysis_capabilities?: Record<string, boolean>;
    review_categories?: Record<string, any>;
    integration?: Record<string, any>;
  };
}

export function createBugbotValidateCommand(): Command {
  const command = new Command('validate-config');
  
  command
    .description('Validate BugBot configuration')
    .option('--strict', 'Enable strict validation mode')
    .action(async (options) => {
      const spinner = ora('Validating BugBot configuration...').start();
      
      try {
        const configPath = join(__dirname, '../../../config/bugbot.json');
        
        if (!existsSync(configPath)) {
          spinner.fail('BugBot config file not found');
          console.error(chalk.red(`\nConfig file not found: ${configPath}\n`));
          process.exit(1);
        }
        
        const config: BugbotConfig = JSON.parse(readFileSync(configPath, 'utf-8'));
        const bugbot = config.bugbot;
        
        if (!bugbot) {
          spinner.fail('Invalid BugBot configuration');
          console.error(chalk.red('\nConfiguration missing "bugbot" section\n'));
          process.exit(1);
        }
        
        spinner.succeed('Configuration loaded');
        
        console.log('\n' + chalk.bold.cyan('🤖 BugBot Configuration Validation\n'));
        
        const errors: string[] = [];
        const warnings: string[] = [];
        
        // Validate enabled status
        if (bugbot.enabled === undefined) {
          warnings.push('"enabled" field not specified (defaults to false)');
        } else {
          console.log(`  Status: ${bugbot.enabled ? chalk.green('ENABLED') : chalk.yellow('DISABLED')}\n`);
        }
        
        // Validate trigger_on
        if (!bugbot.trigger_on || !Array.isArray(bugbot.trigger_on)) {
          errors.push('"trigger_on" must be a non-empty array');
        } else {
          const validTriggers = ['pull_request_opened', 'pull_request_synchronize', 'commit_push'];
          const invalidTriggers = bugbot.trigger_on.filter(t => !validTriggers.includes(t));
          if (invalidTriggers.length > 0) {
            warnings.push(`Unknown trigger events: ${invalidTriggers.join(', ')}`);
          }
          console.log(chalk.bold('  Triggers:\n'));
          bugbot.trigger_on.forEach(trigger => {
            console.log(`    ${chalk.green('✓')} ${trigger}`);
          });
          console.log('');
        }
        
        // Validate review_depth
        const validDepths = ['basic', 'standard', 'comprehensive'];
        if (bugbot.review_depth && !validDepths.includes(bugbot.review_depth)) {
          warnings.push(`Invalid review_depth: ${bugbot.review_depth}. Valid values: ${validDepths.join(', ')}`);
        } else if (bugbot.review_depth) {
          console.log(`  Review Depth: ${chalk.cyan(bugbot.review_depth)}\n`);
        }
        
        // Validate analysis capabilities
        if (bugbot.analysis_capabilities) {
          console.log(chalk.bold('  Analysis Capabilities:\n'));
          const capabilities = bugbot.analysis_capabilities;
          Object.entries(capabilities).forEach(([key, enabled]) => {
            console.log(`    ${enabled ? chalk.green('✓') : chalk.gray('○')} ${key}`);
          });
          console.log('');
        } else {
          warnings.push('"analysis_capabilities" not configured');
        }
        
        // Validate review categories
        if (bugbot.review_categories) {
          console.log(chalk.bold('  Review Categories:\n'));
          Object.entries(bugbot.review_categories).forEach(([category, config]: [string, any]) => {
            const enabled = config?.enabled !== false;
            console.log(`    ${enabled ? chalk.green('✓') : chalk.gray('○')} ${category}`);
            if (config?.severity_threshold) {
              console.log(`      Severity Threshold: ${config.severity_threshold}`);
            }
          });
          console.log('');
        } else {
          warnings.push('"review_categories" not configured');
        }
        
        // Validate integration
        if (bugbot.integration) {
          console.log(chalk.bold('  Integrations:\n'));
          if (bugbot.integration.github) {
            console.log(`    ${chalk.green('✓')} GitHub`);
            const github = bugbot.integration.github;
            console.log(`      Create Review Comments: ${github.create_review_comments ? chalk.green('Yes') : chalk.red('No')}`);
            console.log(`      Request Changes on Critical: ${github.request_changes_on_critical ? chalk.green('Yes') : chalk.red('No')}`);
          }
          if (bugbot.integration.slack) {
            console.log(`    ${chalk.green('✓')} Slack`);
            const slack = bugbot.integration.slack;
            if (slack.channel) {
              console.log(`      Channel: ${slack.channel}`);
            }
          }
          console.log('');
        } else {
          warnings.push('"integration" not configured');
        }
        
        // Summary
        console.log(chalk.bold('📊 Validation Summary:\n'));
        
        if (errors.length === 0 && warnings.length === 0) {
          console.log(chalk.green('  ✓ Configuration is valid!\n'));
        } else {
          if (errors.length > 0) {
            console.log(chalk.red(`  ✗ Found ${errors.length} error(s):\n`));
            errors.forEach(error => {
              console.log(chalk.red(`    - ${error}`));
            });
            console.log('');
          }
          
          if (warnings.length > 0) {
            console.log(chalk.yellow(`  ⚠ Found ${warnings.length} warning(s):\n`));
            warnings.forEach(warning => {
              console.log(chalk.yellow(`    - ${warning}`));
            });
            console.log('');
          }
        }
        
        // Metrics preview
        const metrics = {
          bugbot_coverage: bugbot.enabled ? 100 : 0,
          auto_fix_application_rate: bugbot.enabled && bugbot.review_categories?.bugs?.auto_fix_suggestions ? 60 : 0,
          critical_issue_detection: bugbot.enabled ? 95 : 0,
          review_time_reduction: bugbot.enabled ? 70 : 0
        };
        
        console.log(chalk.bold('📈 Expected Metrics:\n'));
        console.log(`  BugBot Coverage: ${chalk.cyan(metrics.bugbot_coverage)}%`);
        console.log(`  Auto-fix Application Rate: ${chalk.cyan(metrics.auto_fix_application_rate)}%`);
        console.log(`  Critical Issue Detection: ${chalk.cyan(metrics.critical_issue_detection)}%`);
        console.log(`  Review Time Reduction: ${chalk.cyan(metrics.review_time_reduction)}%\n`);
        
        if (options.strict && errors.length > 0) {
          process.exit(1);
        }
        
      } catch (error: any) {
        spinner.fail('Failed to validate BugBot configuration');
        if (error instanceof SyntaxError) {
          console.error(chalk.red(`\nInvalid JSON: ${error.message}\n`));
        } else {
          console.error(chalk.red(`\nError: ${error.message}\n`));
        }
        process.exit(1);
      }
    });
  
  return command;
}

