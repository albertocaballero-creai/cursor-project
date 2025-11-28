export interface AutomationMetrics {
  background_agents: {
    active_agents: number;
    automation_coverage: number;
    human_intervention_reduction: number;
    task_completion_rate: number;
  };
  code_review_automation: {
    bugbot_coverage: number;
    auto_fix_application_rate: number;
    critical_issue_detection: number;
    review_time_reduction: number;
  };
  team_collaboration: {
    slack_integration_adoption: number;
    context_switching_reduction: number;
    notification_relevance: number;
    team_response_time: string;
  };
}

export interface AgentStatus {
  name: string;
  status: 'active' | 'idle' | 'failed' | 'completed';
  progress?: number;
  started_at?: string;
  completed_at?: string;
  error?: string;
}

export interface MetricsData {
  timestamp: string;
  metrics: AutomationMetrics;
  agents: AgentStatus[];
}

