import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  {
    name: "internal-api-server",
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
        name: "get_metrics",
        description: "Get metrics from internal API",
        inputSchema: {
          type: "object",
          properties: {
            endpoint: {
              type: "string",
              description: "Metrics endpoint (default: /metrics)",
              default: "/metrics",
            },
          },
        },
      },
      {
        name: "deploy_service",
        description: "Deploy a service to production",
        inputSchema: {
          type: "object",
          properties: {
            service: {
              type: "string",
              description: "Service name to deploy",
            },
            version: {
              type: "string",
              description: "Version to deploy",
            },
            environment: {
              type: "string",
              description: "Deployment environment",
              enum: ["staging", "production"],
              default: "production",
            },
          },
          required: ["service", "version"],
        },
      },
      {
        name: "get_health",
        description: "Get health status of internal services",
        inputSchema: {
          type: "object",
          properties: {
            service: {
              type: "string",
              description: "Service name (optional, returns all if not specified)",
            },
          },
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
      case "get_metrics": {
        const endpoint = (args as any)?.endpoint || "/metrics";
        const apiUrl = process.env.INTERNAL_API_URL || "http://localhost:8000";
        
        try {
          const response = await fetch(`${apiUrl}${endpoint}`);
          if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
          }
          const metrics = await response.json();

          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(metrics, null, 2),
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching metrics: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
            isError: true,
          };
        }
      }

      case "deploy_service": {
        const { service, version, environment = "production" } = args as {
          service: string;
          version: string;
          environment?: string;
        };

        // Simulate deployment (in production, this would call actual deployment API)
        const deployResult = {
          service,
          version,
          environment,
          status: "success",
          deployedAt: new Date().toISOString(),
          message: `Deployment successful: ${service}@${version} to ${environment}`,
        };

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(deployResult, null, 2),
            },
          ],
        };
      }

      case "get_health": {
        const { service } = args as { service?: string };
        const apiUrl = process.env.INTERNAL_API_URL || "http://localhost:8000";
        
        try {
          const healthUrl = service 
            ? `${apiUrl}/health/${service}`
            : `${apiUrl}/health`;
          
          const response = await fetch(healthUrl);
          const health = await response.json();

          return {
            content: [
              {
                type: "text",
                text: JSON.stringify(health, null, 2),
              },
            ],
          };
        } catch (error) {
          return {
            content: [
              {
                type: "text",
                text: `Error fetching health: ${error instanceof Error ? error.message : String(error)}`,
              },
            ],
            isError: true,
          };
        }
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
  console.error("Internal API MCP server running on stdio");
}

main().catch((error) => {
  console.error("Fatal error in main():", error);
  process.exit(1);
});