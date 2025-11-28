import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { MetricsCollector } from '../services/metrics-collector.js';
import { AgentStatus } from '../types/metrics.js';

export function createAgentsStatusCommand(): Command {
  const command = new Command('status');
  
  command
    .description('Show status of background agents')
    .action(async () => {
      const spinner = ora('Checking agent status...').start();
      
      try {
        const collector = new MetricsCollector();
        const agents = collector.getActiveAgents();
        const metrics = collector.collectMetrics();
        
        spinner.succeed('Agent status retrieved');
        
        console.log('\n' + chalk.bold.cyan('🤖 Background Agents Status\n'));
        
        if (agents.length === 0) {
          console.log(chalk.yellow('  No active agents found.\n'));
        } else {
          agents.forEach((agent, index) => {
            const statusColor = 
              agent.status === 'active' ? chalk.green :
              agent.status === 'completed' ? chalk.blue :
              agent.status === 'failed' ? chalk.red :
              chalk.yellow;
            
            console.log(chalk.bold(`  ${index + 1}. ${agent.name}`));
            console.log(`     Status: ${statusColor(agent.status.toUpperCase())}`);
            if (agent.progress !== undefined) {
              console.log(`     Progress: ${agent.progress}%`);
            }
            if (agent.started_at) {
              console.log(`     Started: ${new Date(agent.started_at).toLocaleString()}`);
            }
            if (agent.error) {
              console.log(`     Error: ${chalk.red(agent.error)}`);
            }
            console.log('');
          });
        }
        
        console.log(chalk.bold('📊 Metrics Summary:\n'));
        console.log(`  Active Agents: ${chalk.cyan(metrics.background_agents.active_agents)}`);
        console.log(`  Automation Coverage: ${chalk.cyan(metrics.background_agents.automation_coverage)}%`);
        console.log(`  Human Intervention Reduction: ${chalk.cyan(metrics.background_agents.human_intervention_reduction)}%`);
        console.log(`  Task Completion Rate: ${chalk.cyan(metrics.background_agents.task_completion_rate)}%\n`);
        
      } catch (error: any) {
        spinner.fail('Failed to get agent status');
        console.error(chalk.red(`\nError: ${error.message}\n`));
        process.exit(1);
      }
    });
  
  return command;
}

