/**
 * Dashboard (Sight) Tools
 *
 * MCP tools for Smartsheet dashboard management.
 * Note: Dashboards are called "Sights" in the API.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerDashboardTools(server: McpServer, client: SmartsheetClient): void {
  // List Dashboards
  server.tool(
    'smartsheet_list_dashboards',
    `List all dashboards accessible to the user.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listDashboards(params);
        return formatResponse(result, 'json', 'dashboards');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Dashboard
  server.tool(
    'smartsheet_get_dashboard',
    `Get a dashboard by ID with its widgets.`,
    {
      dashboardId: z.number().describe('Dashboard ID'),
    },
    async ({ dashboardId }) => {
      try {
        const result = await client.getDashboard(dashboardId);
        return formatResponse(result, 'json', 'dashboard');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Dashboard
  server.tool(
    'smartsheet_delete_dashboard',
    `Delete a dashboard.`,
    {
      dashboardId: z.number().describe('Dashboard ID to delete'),
    },
    async ({ dashboardId }) => {
      try {
        await client.deleteDashboard(dashboardId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Dashboard ${dashboardId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Copy Dashboard
  server.tool(
    'smartsheet_copy_dashboard',
    `Copy a dashboard.`,
    {
      dashboardId: z.number().describe('Dashboard ID to copy'),
      newName: z.string().describe('Name for the copied dashboard'),
      destinationId: z.number().optional().describe('Destination folder or workspace ID'),
      destinationType: z.enum(['folder', 'workspace', 'home']).optional().describe('Type of destination'),
    },
    async ({ dashboardId, newName, destinationId, destinationType }) => {
      try {
        const result = await client.copyDashboard(dashboardId, newName, destinationId, destinationType);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Dashboard copied', dashboard: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Move Dashboard
  server.tool(
    'smartsheet_move_dashboard',
    `Move a dashboard to a new location.`,
    {
      dashboardId: z.number().describe('Dashboard ID to move'),
      destinationId: z.number().describe('Destination folder or workspace ID'),
      destinationType: z.enum(['folder', 'workspace', 'home']).describe('Type of destination'),
    },
    async ({ dashboardId, destinationId, destinationType }) => {
      try {
        const result = await client.moveDashboard(dashboardId, destinationId, destinationType);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Dashboard moved', dashboard: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
