/**
 * Column Tools
 *
 * MCP tools for Smartsheet column management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const columnTypeEnum = z.enum([
  'TEXT_NUMBER', 'DATE', 'DATETIME', 'CONTACT_LIST', 'CHECKBOX',
  'PICKLIST', 'MULTI_PICKLIST', 'DURATION', 'PREDECESSOR',
  'ABSTRACT_DATETIME', 'MULTI_CONTACT_LIST'
]);

export function registerColumnTools(server: McpServer, client: SmartsheetClient): void {
  // List Columns
  server.tool(
    'smartsheet_list_columns',
    `List all columns in a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listColumns(sheetId, params);
        return formatResponse(result, 'json', 'columns');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Column
  server.tool(
    'smartsheet_get_column',
    `Get details of a specific column.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      columnId: z.number().describe('Column ID'),
    },
    async ({ sheetId, columnId }) => {
      try {
        const result = await client.getColumn(sheetId, columnId);
        return formatResponse(result, 'json', 'column');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Column
  server.tool(
    'smartsheet_add_column',
    `Add a new column to a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      title: z.string().describe('Column title'),
      type: columnTypeEnum.describe('Column type'),
      index: z.number().optional().describe('Column position (0-indexed)'),
      primary: z.boolean().optional().describe('Is primary column'),
      options: z.array(z.string()).optional().describe('Options for PICKLIST columns'),
      symbol: z.string().optional().describe('Symbol type (for CHECKBOX columns)'),
      width: z.number().optional().describe('Column width in pixels'),
      formula: z.string().optional().describe('Column formula'),
      hidden: z.boolean().optional().describe('Hide the column'),
      validation: z.boolean().optional().describe('Enable validation'),
      description: z.string().optional().describe('Column description'),
    },
    async ({ sheetId, ...column }) => {
      try {
        const result = await client.addColumn(sheetId, column);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Column added', column: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Multiple Columns
  server.tool(
    'smartsheet_add_columns',
    `Add multiple columns to a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      columns: z.array(z.object({
        title: z.string().describe('Column title'),
        type: columnTypeEnum.describe('Column type'),
        index: z.number().optional().describe('Column position'),
        primary: z.boolean().optional().describe('Is primary column'),
        options: z.array(z.string()).optional().describe('Options for PICKLIST'),
        width: z.number().optional().describe('Column width'),
      })).min(1).describe('Columns to add'),
    },
    async ({ sheetId, columns }) => {
      try {
        const result = await client.addColumns(sheetId, columns);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `${result.length} column(s) added`, columns: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Column
  server.tool(
    'smartsheet_update_column',
    `Update an existing column.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      columnId: z.number().describe('Column ID'),
      title: z.string().optional().describe('New column title'),
      type: columnTypeEnum.optional().describe('New column type'),
      index: z.number().optional().describe('New column position'),
      options: z.array(z.string()).optional().describe('New options for PICKLIST'),
      symbol: z.string().optional().describe('New symbol type'),
      width: z.number().optional().describe('New column width'),
      formula: z.string().optional().describe('New column formula'),
      hidden: z.boolean().optional().describe('Hide/show column'),
      validation: z.boolean().optional().describe('Enable/disable validation'),
      description: z.string().optional().describe('New column description'),
    },
    async ({ sheetId, columnId, ...updates }) => {
      try {
        const result = await client.updateColumn(sheetId, columnId, updates);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Column updated', column: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Column
  server.tool(
    'smartsheet_delete_column',
    `Delete a column from a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      columnId: z.number().describe('Column ID to delete'),
    },
    async ({ sheetId, columnId }) => {
      try {
        await client.deleteColumn(sheetId, columnId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Column ${columnId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
