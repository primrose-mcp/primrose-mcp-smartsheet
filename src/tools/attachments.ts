/**
 * Attachment Tools
 *
 * MCP tools for Smartsheet attachment management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerAttachmentTools(server: McpServer, client: SmartsheetClient): void {
  // List Sheet Attachments
  server.tool(
    'smartsheet_list_sheet_attachments',
    `List all attachments on a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listSheetAttachments(sheetId, params);
        return formatResponse(result, 'json', 'attachments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Row Attachments
  server.tool(
    'smartsheet_list_row_attachments',
    `List all attachments on a row.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowId: z.number().describe('Row ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, rowId, ...params }) => {
      try {
        const result = await client.listRowAttachments(sheetId, rowId, params);
        return formatResponse(result, 'json', 'attachments');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Attachment
  server.tool(
    'smartsheet_get_attachment',
    `Get attachment details and download URL.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      attachmentId: z.number().describe('Attachment ID'),
    },
    async ({ sheetId, attachmentId }) => {
      try {
        const result = await client.getAttachment(sheetId, attachmentId);
        return formatResponse(result, 'json', 'attachment');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Attach URL to Sheet
  server.tool(
    'smartsheet_attach_url_to_sheet',
    `Attach a URL to a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      name: z.string().describe('Attachment name'),
      url: z.string().describe('URL to attach'),
      attachmentType: z.enum(['LINK', 'BOX_COM', 'DROPBOX', 'EGNYTE', 'EVERNOTE', 'GOOGLE_DRIVE', 'ONEDRIVE']).describe('Type of URL attachment'),
      description: z.string().optional().describe('Attachment description'),
    },
    async ({ sheetId, name, url, attachmentType, description }) => {
      try {
        const result = await client.attachUrlToSheet(sheetId, { name, url, attachmentType, description });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'URL attached to sheet', attachment: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Attach URL to Row
  server.tool(
    'smartsheet_attach_url_to_row',
    `Attach a URL to a row.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowId: z.number().describe('Row ID'),
      name: z.string().describe('Attachment name'),
      url: z.string().describe('URL to attach'),
      attachmentType: z.enum(['LINK', 'BOX_COM', 'DROPBOX', 'EGNYTE', 'EVERNOTE', 'GOOGLE_DRIVE', 'ONEDRIVE']).describe('Type of URL attachment'),
      description: z.string().optional().describe('Attachment description'),
    },
    async ({ sheetId, rowId, name, url, attachmentType, description }) => {
      try {
        const result = await client.attachUrlToRow(sheetId, rowId, { name, url, attachmentType, description });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'URL attached to row', attachment: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Attach URL to Comment
  server.tool(
    'smartsheet_attach_url_to_comment',
    `Attach a URL to a comment.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      commentId: z.number().describe('Comment ID'),
      name: z.string().describe('Attachment name'),
      url: z.string().describe('URL to attach'),
      attachmentType: z.enum(['LINK', 'BOX_COM', 'DROPBOX', 'EGNYTE', 'EVERNOTE', 'GOOGLE_DRIVE', 'ONEDRIVE']).describe('Type of URL attachment'),
      description: z.string().optional().describe('Attachment description'),
    },
    async ({ sheetId, commentId, name, url, attachmentType, description }) => {
      try {
        const result = await client.attachUrlToComment(sheetId, commentId, { name, url, attachmentType, description });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'URL attached to comment', attachment: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Attachment
  server.tool(
    'smartsheet_delete_attachment',
    `Delete an attachment from a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      attachmentId: z.number().describe('Attachment ID to delete'),
    },
    async ({ sheetId, attachmentId }) => {
      try {
        await client.deleteAttachment(sheetId, attachmentId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Attachment ${attachmentId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Discussion Attachments
  server.tool(
    'smartsheet_list_discussion_attachments',
    `List all attachments in a discussion.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      discussionId: z.number().describe('Discussion ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, discussionId, ...params }) => {
      try {
        const result = await client.listDiscussionAttachments(sheetId, discussionId, params);
        return formatResponse(result, 'json', 'attachments');
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
