import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  {
    name: "monitoring-server",
    version: "0.1.0",
  },
  {
    capabilities: {
      tools: {},
      resources: {},
    },
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_system_health",
        description: "Get current system health metrics for all services",
        inputSchema: {
          type: "object",
          properties: {
            service: {
              type: "string",
              description: "Optional: specific service to check",
            },
          },
        },
      },
      {
        name: "create_alert",
        description: "Create a monitoring alert for a service",
        inputSchema: {
          type: "object",
          properties: {
            service: {
              type: "string",
              description: "Service name to monitor",
            },
            metric: {
              type: "string",
              description: "Metric to monitor (e.g., cpu_usage, memory_usage, response_time)",
            },
            threshold: {
              type: "number",
              description: "Threshold value",
            },
            condition: {
              type: "string",
              description: "Condition (gt, lt, eq)",
              enum: ["gt", "lt", "eq", "gte", "lte"],
            },
            severity: {
              type: "string",
              description: "Alert severity",
              enum: ["low", "medium", "high", "critical"],
              default: "medium",
            },
          },
          required: ["service", "metric", "threshold", "condition"],
        },
      },
      {
        name: "get_metrics_history",
        description: "Get historical metrics for a service",
        inputSchema: {
          type: "object",
          properties: {
            service: {
              type: "string",
              description: "Service name",
            },
            metric: {
              type: "string",
              description: "Metric name",
            },
            timeRange: {
              type: "string",
              description: "Time range (1h, 24h, 7d, 30d)",
              enum: ["1h", "24h", "7d", "30d"],
              default: "24h",
            },
          },
          required: ["service", "metric"],
        },
      },
    ],
  };
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case "get_system_health": {
        const { service } = args as { service?: string };
        
        // Simulate health check (in production, this would query actual monitoring system)
        const healthData = {
          timestamp: new Date().toISOString(),
          overall: "healthy",
          services: service
            ? {
                [service]: {
                  status: "healthy",
                  cpu: 45.2,
                  memory: 62.1,
                  responseTime: 120,
                  uptime: 99.9,
                },
              }
            : {
                backend: {
                  status: "healthy",
                  cpu: 45.2,
                  memory: 62.1,
                  responseTime: 120,
                  uptime: 99.9,
                },
                frontend: {
                  status: "healthy",
                  cpu: 12.3,
                  memory: 34.5,
                  responseTime: 85,
                  uptime: 99.8,
                },
                database: {
                  status: "healthy",
                  cpu: 28.7,
                  memory: 45.2,
                  connections: 45,
                  uptime: 100.0,
                },
              },
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(healthData, null, 2),
            },
          ],
        };
      }

      case "create_alert": {
        const {
          service,
          metric,
          threshold,
          condition,
          severity = "medium",
        } = args as {
          service: string;
          metric: string;
          threshold: number;
          condition: string;
          severity?: string;
        };

        // Simulate alert creation (in production, this would create actual alert)
        const alert = {
          id: `alert-${Date.now()}`,
          service,
          metric,
          threshold,
          condition,
          severity,
          status: "active",
          createdAt: new Date().toISOString(),
          message: `Alert created: ${service} ${metric} ${condition} ${threshold}`,
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(alert, null, 2),
            },
          ],
        };
      }

      case "get_metrics_history": {
        const {
          service,
          metric,
          timeRange = "24h",
        } = args as {
          service: string;
          metric: string;
          timeRange?: string;
        };

        // Simulate historical data (in production, this would query time-series DB)
        const history = {
          service,
          metric,
          timeRange,
          dataPoints: Array.from({ length: 24 }, (_, i) => ({
            timestamp: new Date(Date.now() - (23 - i) * 3600000).toISOString(),
            value: Math.random() * 100,
          })),
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(history, null, 2),
            },
          ],
        };
      }

      default:
        throw new Error(`Unknown tool: ${name}`);
    }
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: `Error: ${error instanceof Error ? error.message : String(error)}`,
        },
      ],
      isError: true,
    };
  }
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Monitoring MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});