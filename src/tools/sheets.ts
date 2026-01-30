/**
 * Sheet Tools
 *
 * MCP tools for Smartsheet sheet management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

const columnSchema = z.object({
  title: z.string().describe('Column title'),
  type: z.enum([
    'TEXT_NUMBER', 'DATE', 'DATETIME', 'CONTACT_LIST', 'CHECKBOX',
    'PICKLIST', 'MULTI_PICKLIST', 'DURATION', 'PREDECESSOR',
    'ABSTRACT_DATETIME', 'MULTI_CONTACT_LIST'
  ]).describe('Column type'),
  primary: z.boolean().optional().describe('Is this the primary column'),
  options: z.array(z.string()).optional().describe('Options for PICKLIST columns'),
  width: z.number().optional().describe('Column width in pixels'),
});

export function registerSheetTools(server: McpServer, client: SmartsheetClient): void {
  // List Sheets
  server.tool(
    'smartsheet_list_sheets',
    `List all sheets accessible to the user.

Returns a paginated list of sheets with their IDs, names, and access levels.`,
    {
      pageSize: z.number().int().min(1).max(500).optional().describe('Number of sheets per page (default: 100)'),
      page: z.number().int().min(1).optional().describe('Page number (1-indexed)'),
      includeAll: z.boolean().optional().describe('Include all results (ignore pagination)'),
    },
    async (params) => {
      try {
        const result = await client.listSheets(params);
        return formatResponse(result, 'json', 'sheets');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Sheet
  server.tool(
    'smartsheet_get_sheet',
    `Get a sheet by ID with all its data including columns and rows.

Args:
  - sheetId: The sheet ID
  - include: Optional comma-separated list of elements to include (attachments, discussions, format, etc.)`,
    {
      sheetId: z.number().describe('Sheet ID'),
      include: z.array(z.string()).optional().describe('Elements to include: attachments, discussions, format, filterDefinitions, objectValue, ownerInfo, rowPermalink, rowWriterInfo, source, summary, writerInfo'),
      exclude: z.array(z.string()).optional().describe('Elements to exclude'),
      rowIds: z.array(z.number()).optional().describe('Specific row IDs to include'),
      columnIds: z.array(z.number()).optional().describe('Specific column IDs to include'),
      pageSize: z.number().optional().describe('Number of rows per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ sheetId, include, exclude, rowIds, columnIds, pageSize, page }) => {
      try {
        const result = await client.getSheet(sheetId, { include, exclude, rowIds, columnIds, pageSize, page });
        return formatResponse(result, 'json', 'sheet');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Sheet
  server.tool(
    'smartsheet_create_sheet',
    `Create a new sheet in the user's Sheets folder.

Args:
  - name: Sheet name
  - columns: Array of column definitions (at least one column required, first column must be primary)`,
    {
      name: z.string().describe('Sheet name'),
      columns: z.array(columnSchema).min(1).describe('Column definitions (first should be primary)'),
    },
    async ({ name, columns }) => {
      try {
        const result = await client.createSheet(name, columns);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet created', sheet: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Sheet in Folder
  server.tool(
    'smartsheet_create_sheet_in_folder',
    `Create a new sheet in a specific folder.`,
    {
      folderId: z.number().describe('Folder ID'),
      name: z.string().describe('Sheet name'),
      columns: z.array(columnSchema).min(1).describe('Column definitions'),
    },
    async ({ folderId, name, columns }) => {
      try {
        const result = await client.createSheetInFolder(folderId, name, columns);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet created in folder', sheet: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Sheet in Workspace
  server.tool(
    'smartsheet_create_sheet_in_workspace',
    `Create a new sheet in a specific workspace.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      name: z.string().describe('Sheet name'),
      columns: z.array(columnSchema).min(1).describe('Column definitions'),
    },
    async ({ workspaceId, name, columns }) => {
      try {
        const result = await client.createSheetInWorkspace(workspaceId, name, columns);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet created in workspace', sheet: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Sheet from Template
  server.tool(
    'smartsheet_create_sheet_from_template',
    `Create a new sheet from an existing template.`,
    {
      name: z.string().describe('New sheet name'),
      fromId: z.number().describe('Template ID to create from'),
      includes: z.array(z.string()).optional().describe('Elements to include: data, attachments, discussions, cellLinks, forms'),
    },
    async ({ name, fromId, includes }) => {
      try {
        const result = await client.createSheetFromTemplate(name, fromId, includes);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet created from template', sheet: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Sheet
  server.tool(
    'smartsheet_update_sheet',
    `Update a sheet's name.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      name: z.string().describe('New sheet name'),
    },
    async ({ sheetId, name }) => {
      try {
        const result = await client.updateSheet(sheetId, name);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet updated', sheet: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Sheet
  server.tool(
    'smartsheet_delete_sheet',
    `Delete a sheet permanently.`,
    {
      sheetId: z.number().describe('Sheet ID to delete'),
    },
    async ({ sheetId }) => {
      try {
        await client.deleteSheet(sheetId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Sheet ${sheetId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Copy Sheet
  server.tool(
    'smartsheet_copy_sheet',
    `Copy a sheet to a new location.`,
    {
      sheetId: z.number().describe('Sheet ID to copy'),
      destinationId: z.number().describe('Destination folder or workspace ID'),
      destinationType: z.enum(['folder', 'workspace', 'home']).describe('Type of destination'),
      newName: z.string().optional().describe('New name for the copied sheet'),
    },
    async ({ sheetId, destinationId, destinationType, newName }) => {
      try {
        const result = await client.copySheet(sheetId, destinationId, destinationType, newName);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet copied', sheet: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Move Sheet
  server.tool(
    'smartsheet_move_sheet',
    `Move a sheet to a new location.`,
    {
      sheetId: z.number().describe('Sheet ID to move'),
      destinationId: z.number().describe('Destination folder or workspace ID'),
      destinationType: z.enum(['folder', 'workspace', 'home']).describe('Type of destination'),
    },
    async ({ sheetId, destinationId, destinationType }) => {
      try {
        const result = await client.moveSheet(sheetId, destinationId, destinationType);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Sheet moved', sheet: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Sheet Publish Status
  server.tool(
    'smartsheet_get_sheet_publish_status',
    `Get the publish status of a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
    },
    async ({ sheetId }) => {
      try {
        const result = await client.getSheetPublishStatus(sheetId);
        return formatResponse(result, 'json', 'publishStatus');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Set Sheet Publish Status
  server.tool(
    'smartsheet_set_sheet_publish_status',
    `Set the publish status of a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      readOnlyLiteEnabled: z.boolean().optional().describe('Enable read-only lite view'),
      readOnlyFullEnabled: z.boolean().optional().describe('Enable read-only full view'),
      readWriteEnabled: z.boolean().optional().describe('Enable read-write view'),
      icalEnabled: z.boolean().optional().describe('Enable iCal feed'),
    },
    async ({ sheetId, ...publishOptions }) => {
      try {
        const result = await client.setSheetPublishStatus(sheetId, publishOptions);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Publish status updated', publishStatus: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
