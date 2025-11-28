import { Command } from 'commander';
import chalk from 'chalk';
import ora from 'ora';
import { format, subDays, parseISO } from 'date-fns';
import { MetricsCollector } from '../services/metrics-collector.js';
import { AutomationMetrics } from '../types/metrics.js';

export function createAutomationReportCommand(): Command {
  const command = new Command('report');
  
  command
    .description('Generate automation metrics report')
    .option('--period <days>', 'Report period in days', '30')
    .option('--format <format>', 'Output format (console, json)', 'console')
    .option('--output <file>', 'Output file path (for json format)')
    .action(async (options) => {
      const spinner = ora('Generating automation report...').start();
      
      try {
        const days = parseInt(options.period, 10);
        if (isNaN(days) || days < 1) {
          spinner.fail('Invalid period');
          console.error(chalk.red(`\nInvalid period: ${options.period}. Must be a positive number.\n`));
          process.exit(1);
        }
        
        const collector = new MetricsCollector();
        const metrics = collector.collectMetrics();
        const historical = collector.loadHistoricalMetrics(days);
        const saved = collector.saveMetrics();
        
        spinner.succeed('Report generated');
        
        if (options.format === 'json') {
          const report = {
            period_days: days,
            generated_at: new Date().toISOString(),
            current_metrics: metrics,
            historical_data: historical
          };
          
          const output = JSON.stringify(report, null, 2);
          
          if (options.output) {
            const fs = await import('fs');
            fs.writeFileSync(options.output, output);
            console.log(chalk.green(`\n✓ Report saved to: ${options.output}\n`));
          } else {
            console.log(output);
          }
          return;
        }
        
        // Console format
        console.log('\n' + chalk.bold.cyan('📊 Automation Metrics Report\n'));
        console.log(chalk.gray(`  Period: Last ${days} days`));
        console.log(chalk.gray(`  Generated: ${format(new Date(), 'PPpp')}\n`));
        
        // Background Agents Section
        console.log(chalk.bold.underline('🤖 Background Agents\n'));
        const bg = metrics.background_agents;
        console.log(`  Active Agents:        ${formatMetric(bg.active_agents, 5, '%')}`);
        console.log(`  Automation Coverage:  ${formatMetric(bg.automation_coverage, 75, '%')}`);
        console.log(`  Human Intervention Reduction: ${formatMetric(bg.human_intervention_reduction, 80, '%')}`);
        console.log(`  Task Completion Rate: ${formatMetric(bg.task_completion_rate, 92, '%')}\n`);
        
        // Code Review Automation Section
        console.log(chalk.bold.underline('🔍 Code Review Automation\n'));
        const review = metrics.code_review_automation;
        console.log(`  BugBot Coverage:            ${formatMetric(review.bugbot_coverage, 100, '%')}`);
        console.log(`  Auto-fix Application Rate:  ${formatMetric(review.auto_fix_application_rate, 60, '%')}`);
        console.log(`  Critical Issue Detection:   ${formatMetric(review.critical_issue_detection, 95, '%')}`);
        console.log(`  Review Time Reduction:      ${formatMetric(review.review_time_reduction, 70, '%')}\n`);
        
        // Team Collaboration Section
        console.log(chalk.bold.underline('👥 Team Collaboration\n'));
        const team = metrics.team_collaboration;
        console.log(`  Slack Integration Adoption:    ${formatMetric(team.slack_integration_adoption, 90, '%')}`);
        console.log(`  Context Switching Reduction:   ${formatMetric(team.context_switching_reduction, 50, '%')}`);
        console.log(`  Notification Relevance:        ${formatMetric(team.notification_relevance, 85, '%')}`);
        console.log(`  Team Response Time:            ${chalk.cyan(team.team_response_time)}\n`);
        
        // Overall Summary
        console.log(chalk.bold.underline('📈 Overall Automation Status\n'));
        const overallScore = calculateOverallScore(metrics);
        console.log(`  Overall Automation Score: ${formatScore(overallScore)}\n`);
        
        // Recommendations
        console.log(chalk.bold('💡 Recommendations:\n'));
        const recommendations = generateRecommendations(metrics);
        if (recommendations.length === 0) {
          console.log(chalk.green('  ✓ All systems are performing at target levels!\n'));
        } else {
          recommendations.forEach((rec, index) => {
            console.log(`  ${index + 1}. ${rec}\n`);
          });
        }
        
        // Historical trend
        if (historical.length > 0) {
          console.log(chalk.bold('📉 Historical Trend:\n'));
          console.log(chalk.gray('  (Historical data collection is in progress)\n'));
        }
        
      } catch (error: any) {
        spinner.fail('Failed to generate report');
        console.error(chalk.red(`\nError: ${error.message}\n`));
        process.exit(1);
      }
    });
  
  return command;
}

function formatMetric(value: number, target: number, suffix: string = ''): string {
  const diff = value - target;
  const color = diff >= 0 ? chalk.green : diff >= -10 ? chalk.yellow : chalk.red;
  const indicator = diff >= 0 ? '✓' : diff >= -10 ? '⚠' : '✗';
  return `${color(`${value}${suffix} ${indicator}`)} ${chalk.gray(`(target: ${target}${suffix})`)}`;
}

function formatScore(score: number): string {
  if (score >= 90) return chalk.green.bold(`${score}% (Excellent)`);
  if (score >= 75) return chalk.cyan.bold(`${score}% (Good)`);
  if (score >= 60) return chalk.yellow.bold(`${score}% (Fair)`);
  return chalk.red.bold(`${score}% (Needs Improvement)`);
}

function calculateOverallScore(metrics: AutomationMetrics): number {
  const weights = {
    background_agents: 0.4,
    code_review: 0.35,
    team_collaboration: 0.25
  };
  
  const bgScore = (
    (metrics.background_agents.automation_coverage * 0.3) +
    (metrics.background_agents.human_intervention_reduction * 0.3) +
    (metrics.background_agents.task_completion_rate * 0.4)
  );
  
  const reviewScore = (
    (metrics.code_review_automation.bugbot_coverage * 0.3) +
    (metrics.code_review_automation.auto_fix_application_rate * 0.2) +
    (metrics.code_review_automation.critical_issue_detection * 0.3) +
    (metrics.code_review_automation.review_time_reduction * 0.2)
  );
  
  const teamScore = (
    (metrics.team_collaboration.slack_integration_adoption * 0.3) +
    (metrics.team_collaboration.context_switching_reduction * 0.2) +
    (metrics.team_collaboration.notification_relevance * 0.3) +
    (metrics.team_collaboration.slack_integration_adoption > 0 ? 20 : 0) // Bonus for having Slack
  );
  
  return Math.round(
    (bgScore * weights.background_agents) +
    (reviewScore * weights.code_review) +
    (teamScore * weights.team_collaboration)
  );
}

function generateRecommendations(metrics: AutomationMetrics): string[] {
  const recommendations: string[] = [];
  
  if (metrics.background_agents.active_agents < 3) {
    recommendations.push(chalk.yellow('Consider enabling more background agents to increase automation coverage'));
  }
  
  if (metrics.code_review_automation.bugbot_coverage < 100) {
    recommendations.push(chalk.yellow('Enable BugBot to achieve 100% PR coverage'));
  }
  
  if (metrics.team_collaboration.slack_integration_adoption === 0) {
    recommendations.push(chalk.yellow('Configure Slack integration to improve team collaboration'));
  }
  
  if (metrics.background_agents.task_completion_rate < 90) {
    recommendations.push(chalk.yellow('Review failed agent tasks to improve completion rate'));
  }
  
  return recommendations;
}

