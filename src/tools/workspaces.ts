/**
 * Workspace Tools
 *
 * MCP tools for Smartsheet workspace management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerWorkspaceTools(server: McpServer, client: SmartsheetClient): void {
  // List Workspaces
  server.tool(
    'smartsheet_list_workspaces',
    `List all workspaces accessible to the user.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listWorkspaces(params);
        return formatResponse(result, 'json', 'workspaces');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Workspace
  server.tool(
    'smartsheet_get_workspace',
    `Get details of a specific workspace including its contents.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      loadAll: z.boolean().optional().describe('Load all nested contents'),
    },
    async ({ workspaceId, loadAll }) => {
      try {
        const result = await client.getWorkspace(workspaceId, loadAll);
        return formatResponse(result, 'json', 'workspace');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Workspace
  server.tool(
    'smartsheet_create_workspace',
    `Create a new workspace.`,
    {
      name: z.string().describe('Workspace name'),
    },
    async ({ name }) => {
      try {
        const result = await client.createWorkspace(name);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Workspace created', workspace: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Workspace
  server.tool(
    'smartsheet_update_workspace',
    `Update a workspace's name.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      name: z.string().describe('New workspace name'),
    },
    async ({ workspaceId, name }) => {
      try {
        const result = await client.updateWorkspace(workspaceId, name);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Workspace updated', workspace: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Workspace
  server.tool(
    'smartsheet_delete_workspace',
    `Delete a workspace and all its contents.`,
    {
      workspaceId: z.number().describe('Workspace ID to delete'),
    },
    async ({ workspaceId }) => {
      try {
        await client.deleteWorkspace(workspaceId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Workspace ${workspaceId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Copy Workspace
  server.tool(
    'smartsheet_copy_workspace',
    `Copy a workspace.`,
    {
      workspaceId: z.number().describe('Workspace ID to copy'),
      newName: z.string().describe('Name for the copied workspace'),
      destinationId: z.number().optional().describe('Destination folder or workspace ID'),
      destinationType: z.enum(['folder', 'workspace', 'home']).optional().describe('Type of destination'),
    },
    async ({ workspaceId, newName, destinationId, destinationType }) => {
      try {
        const result = await client.copyWorkspace(workspaceId, newName, destinationId, destinationType);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Workspace copied', workspace: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
