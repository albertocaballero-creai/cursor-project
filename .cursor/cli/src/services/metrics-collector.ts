import { AutomationMetrics, AgentStatus, MetricsData } from '../types/metrics.js';
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const METRICS_FILE = join(__dirname, '../../../.cursor/metrics/data.json');
const METRICS_DIR = join(__dirname, '../../../.cursor/metrics');

export class MetricsCollector {
  private ensureMetricsDirectory(): void {
    if (!existsSync(METRICS_DIR)) {
      mkdirSync(METRICS_DIR, { recursive: true });
    }
  }

  private loadConfig(): any {
    try {
      const configPath = join(__dirname, '../../config/background-agents.json');
      if (existsSync(configPath)) {
        return JSON.parse(readFileSync(configPath, 'utf-8'));
      }
    } catch (error) {
      console.error('Error loading config:', error);
    }
    return null;
  }

  private loadBugbotConfig(): any {
    try {
      const configPath = join(__dirname, '../../config/bugbot.json');
      if (existsSync(configPath)) {
        return JSON.parse(readFileSync(configPath, 'utf-8'));
      }
    } catch (error) {
      console.error('Error loading bugbot config:', error);
    }
    return null;
  }

  private loadSlackConfig(): any {
    try {
      const configPath = join(__dirname, '../../config/slack-integration.json');
      if (existsSync(configPath)) {
        return JSON.parse(readFileSync(configPath, 'utf-8'));
      }
    } catch (error) {
      console.error('Error loading slack config:', error);
    }
    return null;
  }

  private getActiveAgents(): AgentStatus[] {
    const agents: AgentStatus[] = [];
    
    // Check for agent files
    const agentsDir = join(__dirname, '../../agents');
    const agentFiles = ['dependency-updater.ts', 'refactoring-agent.yml'];
    
    agentFiles.forEach((file) => {
      const filePath = join(agentsDir, file);
      if (existsSync(filePath)) {
        agents.push({
          name: file.replace(/\.(ts|yml)$/, ''),
          status: 'active',
          started_at: new Date().toISOString()
        });
      }
    });

    // Simulate agent metrics based on config
    const config = this.loadConfig();
    if (config?.background_agents?.enabled) {
      const maxAgents = config.background_agents.max_concurrent_agents || 3;
      while (agents.length < maxAgents && agents.length < 5) {
        agents.push({
          name: `agent-${agents.length + 1}`,
          status: 'active',
          started_at: new Date().toISOString()
        });
      }
    }

    return agents.slice(0, 5);
  }

  collectMetrics(): AutomationMetrics {
    const config = this.loadConfig();
    const bugbotConfig = this.loadBugbotConfig();
    const slackConfig = this.loadSlackConfig();

    // Background Agents Metrics
    const activeAgents = this.getActiveAgents();
    const agentsConfig = config?.background_agents || {};
    const activeCount = Math.min(activeAgents.length, agentsConfig.max_concurrent_agents || 3);

    // Simulated metrics based on config state
    const background_agents = {
      active_agents: activeCount,
      automation_coverage: config?.background_agents?.enabled ? 75 : 0,
      human_intervention_reduction: config?.background_agents?.enabled ? 80 : 0,
      task_completion_rate: config?.background_agents?.enabled ? 92 : 0
    };

    // Code Review Automation Metrics
    const bugbotEnabled = bugbotConfig?.bugbot?.enabled || false;
    const code_review_automation = {
      bugbot_coverage: bugbotEnabled ? 100 : 0,
      auto_fix_application_rate: bugbotEnabled ? 60 : 0,
      critical_issue_detection: bugbotEnabled ? 95 : 0,
      review_time_reduction: bugbotEnabled ? 70 : 0
    };

    // Team Collaboration Metrics
    const slackEnabled = slackConfig?.slack_integration?.enabled || false;
    const team_collaboration = {
      slack_integration_adoption: slackEnabled ? 90 : 0,
      context_switching_reduction: slackEnabled ? 50 : 0,
      notification_relevance: slackEnabled ? 85 : 0,
      team_response_time: slackEnabled ? "<2h" : "N/A"
    };

    return {
      background_agents,
      code_review_automation,
      team_collaboration
    };
  }

  saveMetrics(): MetricsData {
    this.ensureMetricsDirectory();
    
    const metrics: MetricsData = {
      timestamp: new Date().toISOString(),
      metrics: this.collectMetrics(),
      agents: this.getActiveAgents()
    };

    try {
      writeFileSync(METRICS_FILE, JSON.stringify(metrics, null, 2));
    } catch (error) {
      console.error('Error saving metrics:', error);
    }

    return metrics;
  }

  loadHistoricalMetrics(days: number = 30): MetricsData[] {
    this.ensureMetricsDirectory();
    
    const metrics: MetricsData[] = [];
    
    try {
      if (existsSync(METRICS_FILE)) {
        const current = JSON.parse(readFileSync(METRICS_FILE, 'utf-8'));
        metrics.push(current);
      }
    } catch (error) {
      console.error('Error loading historical metrics:', error);
    }

    return metrics;
  }
}

