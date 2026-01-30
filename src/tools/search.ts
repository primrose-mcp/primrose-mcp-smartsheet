/**
 * Search Tools
 *
 * MCP tools for Smartsheet search functionality.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerSearchTools(server: McpServer, client: SmartsheetClient): void {
  // Search Everything
  server.tool(
    'smartsheet_search',
    `Search across all sheets, reports, dashboards, and folders.`,
    {
      query: z.string().describe('Search query'),
      scopes: z.array(z.enum(['attachments', 'cellData', 'comments', 'folderNames', 'reportNames', 'sheetNames', 'sightNames', 'summaryFields', 'templateNames', 'workspaceNames'])).optional().describe('Scopes to search within'),
      modifiedSince: z.string().optional().describe('ISO 8601 date to filter by modification time'),
      include: z.array(z.enum(['favoriteFlag', 'parentObjectFavoriteFlag'])).optional().describe('Additional information to include'),
    },
    async ({ query, scopes, modifiedSince, include }) => {
      try {
        const result = await client.search(query, { scopes, modifiedSince, include });
        return formatResponse(result, 'json', 'searchResults');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Search Sheet
  server.tool(
    'smartsheet_search_sheet',
    `Search within a specific sheet.`,
    {
      sheetId: z.number().describe('Sheet ID to search'),
      query: z.string().describe('Search query'),
    },
    async ({ sheetId, query }) => {
      try {
        const result = await client.searchSheet(sheetId, query);
        return formatResponse(result, 'json', 'searchResults');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
