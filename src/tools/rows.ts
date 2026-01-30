/**
 * Row Tools
 *
 * MCP tools for Smartsheet row management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const cellInputSchema = z.object({
  columnId: z.number().describe('Column ID'),
  value: z.union([z.string(), z.number(), z.boolean(), z.null()]).optional().describe('Cell value'),
  formula: z.string().optional().describe('Cell formula'),
  strict: z.boolean().optional().describe('Strict mode for validation'),
  overrideValidation: z.boolean().optional().describe('Override column validation'),
});

const rowCreateSchema = z.object({
  cells: z.array(cellInputSchema).optional().describe('Cell values for the row'),
  toTop: z.boolean().optional().describe('Add row to top of sheet'),
  toBottom: z.boolean().optional().describe('Add row to bottom of sheet'),
  parentId: z.number().optional().describe('Parent row ID for hierarchy'),
  siblingId: z.number().optional().describe('Sibling row ID for positioning'),
  above: z.boolean().optional().describe('Add above sibling (default: below)'),
  locked: z.boolean().optional().describe('Lock the row'),
  expanded: z.boolean().optional().describe('Expand the row'),
});

const rowUpdateSchema = z.object({
  id: z.number().describe('Row ID to update'),
  cells: z.array(cellInputSchema).optional().describe('Updated cell values'),
  locked: z.boolean().optional().describe('Lock/unlock the row'),
  expanded: z.boolean().optional().describe('Expand/collapse the row'),
  toTop: z.boolean().optional().describe('Move row to top'),
  toBottom: z.boolean().optional().describe('Move row to bottom'),
  parentId: z.number().optional().describe('Move under parent row'),
  siblingId: z.number().optional().describe('Move next to sibling row'),
  above: z.boolean().optional().describe('Move above sibling'),
});

export function registerRowTools(server: McpServer, client: SmartsheetClient): void {
  // Get Row
  server.tool(
    'smartsheet_get_row',
    `Get a single row from a sheet.

Args:
  - sheetId: Sheet ID
  - rowId: Row ID
  - include: Optional elements to include (attachments, discussions, columns, columnType, format, objectValue, rowPermalink, rowWriterInfo)`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowId: z.number().describe('Row ID'),
      include: z.array(z.string()).optional().describe('Elements to include'),
      exclude: z.array(z.string()).optional().describe('Elements to exclude'),
    },
    async ({ sheetId, rowId, include, exclude }) => {
      try {
        const result = await client.getRow(sheetId, rowId, { include, exclude });
        return formatResponse(result, 'json', 'row');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Rows
  server.tool(
    'smartsheet_add_rows',
    `Add one or more rows to a sheet.

Each row can specify cell values and positioning (toTop, toBottom, parentId, siblingId).
Maximum 500 rows per request.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rows: z.array(rowCreateSchema).min(1).max(500).describe('Rows to add'),
    },
    async ({ sheetId, rows }) => {
      try {
        const result = await client.addRows(sheetId, rows);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `${result.length} row(s) added`, rows: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Rows
  server.tool(
    'smartsheet_update_rows',
    `Update one or more rows in a sheet.

Each row must include its ID and the cells/properties to update.
Maximum 500 rows per request.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rows: z.array(rowUpdateSchema).min(1).max(500).describe('Rows to update'),
    },
    async ({ sheetId, rows }) => {
      try {
        const result = await client.updateRows(sheetId, rows);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `${result.length} row(s) updated`, rows: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Rows
  server.tool(
    'smartsheet_delete_rows',
    `Delete one or more rows from a sheet.

Maximum ~300 rows per request due to URL length limits.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowIds: z.array(z.number()).min(1).describe('Row IDs to delete'),
      ignoreRowsNotFound: z.boolean().optional().describe('Ignore errors for non-existent rows'),
    },
    async ({ sheetId, rowIds, ignoreRowsNotFound }) => {
      try {
        const result = await client.deleteRows(sheetId, rowIds, ignoreRowsNotFound);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `${result.length} row(s) deleted`, deletedIds: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Copy Rows to Another Sheet
  server.tool(
    'smartsheet_copy_rows_to_sheet',
    `Copy rows from one sheet to another.

The destination sheet must have compatible columns.`,
    {
      sheetId: z.number().describe('Source sheet ID'),
      rowIds: z.array(z.number()).min(1).describe('Row IDs to copy'),
      destinationSheetId: z.number().describe('Destination sheet ID'),
    },
    async ({ sheetId, rowIds, destinationSheetId }) => {
      try {
        const result = await client.copyRowsToSheet(sheetId, rowIds, destinationSheetId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Rows copied', result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Move Rows to Another Sheet
  server.tool(
    'smartsheet_move_rows_to_sheet',
    `Move rows from one sheet to another.

The destination sheet must have compatible columns. Rows will be removed from the source sheet.`,
    {
      sheetId: z.number().describe('Source sheet ID'),
      rowIds: z.array(z.number()).min(1).describe('Row IDs to move'),
      destinationSheetId: z.number().describe('Destination sheet ID'),
    },
    async ({ sheetId, rowIds, destinationSheetId }) => {
      try {
        const result = await client.moveRowsToSheet(sheetId, rowIds, destinationSheetId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Rows moved', result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Cell History
  server.tool(
    'smartsheet_get_cell_history',
    `Get the modification history of a specific cell.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowId: z.number().describe('Row ID'),
      columnId: z.number().describe('Column ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ sheetId, rowId, columnId, pageSize, page }) => {
      try {
        const result = await client.getCellHistory(sheetId, rowId, columnId, { pageSize, page });
        return formatResponse(result, 'json', 'cellHistory');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
