/**
 * Report Tools
 *
 * MCP tools for Smartsheet report management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerReportTools(server: McpServer, client: SmartsheetClient): void {
  // List Reports
  server.tool(
    'smartsheet_list_reports',
    `List all reports accessible to the user.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listReports(params);
        return formatResponse(result, 'json', 'reports');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Report
  server.tool(
    'smartsheet_get_report',
    `Get a report by ID with its data.`,
    {
      reportId: z.number().describe('Report ID'),
      pageSize: z.number().optional().describe('Number of rows per page'),
      page: z.number().optional().describe('Page number'),
      include: z.array(z.string()).optional().describe('Elements to include: attachments, discussions, format, sourceSheets'),
      level: z.number().optional().describe('Level of detail (0-3)'),
    },
    async ({ reportId, pageSize, page, include, level }) => {
      try {
        const result = await client.getReport(reportId, { pageSize, page, include, level });
        return formatResponse(result, 'json', 'report');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Report Publish Status
  server.tool(
    'smartsheet_get_report_publish_status',
    `Get the publish status of a report.`,
    {
      reportId: z.number().describe('Report ID'),
    },
    async ({ reportId }) => {
      try {
        const result = await client.getReportPublishStatus(reportId);
        return formatResponse(result, 'json', 'publishStatus');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Set Report Publish Status
  server.tool(
    'smartsheet_set_report_publish_status',
    `Set the publish status of a report.`,
    {
      reportId: z.number().describe('Report ID'),
      readOnlyFullEnabled: z.boolean().describe('Enable read-only full view'),
      readOnlyFullAccessibleBy: z.enum(['ALL', 'ORG']).optional().describe('Who can access: ALL (anyone with link) or ORG (organization members)'),
    },
    async ({ reportId, readOnlyFullEnabled, readOnlyFullAccessibleBy }) => {
      try {
        const result = await client.setReportPublishStatus(reportId, { readOnlyFullEnabled, readOnlyFullAccessibleBy });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Report publish status updated', publishStatus: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
