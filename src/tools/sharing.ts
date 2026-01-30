/**
 * Sharing Tools
 *
 * MCP tools for Smartsheet sharing management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const accessLevelEnum = z.enum(['VIEWER', 'COMMENTER', 'EDITOR', 'EDITOR_SHARE', 'ADMIN', 'OWNER']);

export function registerSharingTools(server: McpServer, client: SmartsheetClient): void {
  // List Sheet Shares
  server.tool(
    'smartsheet_list_sheet_shares',
    `List all shares for a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listSheetShares(sheetId, params);
        return formatResponse(result, 'json', 'shares');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Sheet Share
  server.tool(
    'smartsheet_get_sheet_share',
    `Get a specific share for a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      shareId: z.string().describe('Share ID'),
    },
    async ({ sheetId, shareId }) => {
      try {
        const result = await client.getSheetShare(sheetId, shareId);
        return formatResponse(result, 'json', 'share');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Share Sheet
  server.tool(
    'smartsheet_share_sheet',
    `Share a sheet with users or groups.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      shares: z.array(z.object({
        email: z.string().optional().describe('Email address to share with'),
        groupId: z.number().optional().describe('Group ID to share with'),
        accessLevel: accessLevelEnum.describe('Access level'),
        subject: z.string().optional().describe('Email subject'),
        message: z.string().optional().describe('Email message'),
        ccMe: z.boolean().optional().describe('CC the sender'),
      })).min(1).describe('Share recipients'),
      sendEmail: z.boolean().optional().describe('Send notification email'),
    },
    async ({ sheetId, shares, sendEmail }) => {
      try {
        const result = await client.shareSheet(sheetId, shares, sendEmail);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet shared', shares: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Sheet Share
  server.tool(
    'smartsheet_update_sheet_share',
    `Update a sheet share's access level.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      shareId: z.string().describe('Share ID'),
      accessLevel: accessLevelEnum.describe('New access level'),
    },
    async ({ sheetId, shareId, accessLevel }) => {
      try {
        const result = await client.updateSheetShare(sheetId, shareId, accessLevel);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Share updated', share: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Sheet Share
  server.tool(
    'smartsheet_delete_sheet_share',
    `Remove a share from a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      shareId: z.string().describe('Share ID to remove'),
    },
    async ({ sheetId, shareId }) => {
      try {
        await client.deleteSheetShare(sheetId, shareId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Share removed' }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Workspace Shares
  server.tool(
    'smartsheet_list_workspace_shares',
    `List all shares for a workspace.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ workspaceId, ...params }) => {
      try {
        const result = await client.listWorkspaceShares(workspaceId, params);
        return formatResponse(result, 'json', 'shares');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Share Workspace
  server.tool(
    'smartsheet_share_workspace',
    `Share a workspace with users or groups.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      shares: z.array(z.object({
        email: z.string().optional().describe('Email address to share with'),
        groupId: z.number().optional().describe('Group ID to share with'),
        accessLevel: accessLevelEnum.describe('Access level'),
        subject: z.string().optional().describe('Email subject'),
        message: z.string().optional().describe('Email message'),
        ccMe: z.boolean().optional().describe('CC the sender'),
      })).min(1).describe('Share recipients'),
      sendEmail: z.boolean().optional().describe('Send notification email'),
    },
    async ({ workspaceId, shares, sendEmail }) => {
      try {
        const result = await client.shareWorkspace(workspaceId, shares, sendEmail);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Workspace shared', shares: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Workspace Share
  server.tool(
    'smartsheet_update_workspace_share',
    `Update a workspace share's access level.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      shareId: z.string().describe('Share ID'),
      accessLevel: accessLevelEnum.describe('New access level'),
    },
    async ({ workspaceId, shareId, accessLevel }) => {
      try {
        const result = await client.updateWorkspaceShare(workspaceId, shareId, accessLevel);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Share updated', share: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Workspace Share
  server.tool(
    'smartsheet_delete_workspace_share',
    `Remove a share from a workspace.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      shareId: z.string().describe('Share ID to remove'),
    },
    async ({ workspaceId, shareId }) => {
      try {
        await client.deleteWorkspaceShare(workspaceId, shareId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Share removed' }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Report Shares
  server.tool(
    'smartsheet_list_report_shares',
    `List all shares for a report.`,
    {
      reportId: z.number().describe('Report ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ reportId, ...params }) => {
      try {
        const result = await client.listReportShares(reportId, params);
        return formatResponse(result, 'json', 'shares');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Share Report
  server.tool(
    'smartsheet_share_report',
    `Share a report with users or groups.`,
    {
      reportId: z.number().describe('Report ID'),
      shares: z.array(z.object({
        email: z.string().optional().describe('Email address to share with'),
        groupId: z.number().optional().describe('Group ID to share with'),
        accessLevel: accessLevelEnum.describe('Access level'),
        subject: z.string().optional().describe('Email subject'),
        message: z.string().optional().describe('Email message'),
        ccMe: z.boolean().optional().describe('CC the sender'),
      })).min(1).describe('Share recipients'),
      sendEmail: z.boolean().optional().describe('Send notification email'),
    },
    async ({ reportId, shares, sendEmail }) => {
      try {
        const result = await client.shareReport(reportId, shares, sendEmail);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Report shared', shares: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Report Share
  server.tool(
    'smartsheet_delete_report_share',
    `Remove a share from a report.`,
    {
      reportId: z.number().describe('Report ID'),
      shareId: z.string().describe('Share ID to remove'),
    },
    async ({ reportId, shareId }) => {
      try {
        await client.deleteReportShare(reportId, shareId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Share removed' }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
