/**
 * Discussion and Comment Tools
 *
 * MCP tools for Smartsheet discussion and comment management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerDiscussionTools(server: McpServer, client: SmartsheetClient): void {
  // List Sheet Discussions
  server.tool(
    'smartsheet_list_sheet_discussions',
    `List all discussions on a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      includeAll: z.boolean().optional().describe('Include all discussions'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listSheetDiscussions(sheetId, params);
        return formatResponse(result, 'json', 'discussions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Row Discussions
  server.tool(
    'smartsheet_list_row_discussions',
    `List all discussions on a row.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowId: z.number().describe('Row ID'),
      includeAll: z.boolean().optional().describe('Include all discussions'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
    },
    async ({ sheetId, rowId, ...params }) => {
      try {
        const result = await client.listRowDiscussions(sheetId, rowId, params);
        return formatResponse(result, 'json', 'discussions');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Discussion
  server.tool(
    'smartsheet_get_discussion',
    `Get a discussion by ID.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      discussionId: z.number().describe('Discussion ID'),
    },
    async ({ sheetId, discussionId }) => {
      try {
        const result = await client.getDiscussion(sheetId, discussionId);
        return formatResponse(result, 'json', 'discussion');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Discussion on Sheet
  server.tool(
    'smartsheet_create_sheet_discussion',
    `Create a new discussion on a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      comment: z.string().describe('Initial comment text'),
    },
    async ({ sheetId, comment }) => {
      try {
        const result = await client.createSheetDiscussion(sheetId, { text: comment });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Discussion created', discussion: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Discussion on Row
  server.tool(
    'smartsheet_create_row_discussion',
    `Create a new discussion on a row.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowId: z.number().describe('Row ID'),
      comment: z.string().describe('Initial comment text'),
    },
    async ({ sheetId, rowId, comment }) => {
      try {
        const result = await client.createRowDiscussion(sheetId, rowId, { text: comment });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Discussion created on row', discussion: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Discussion
  server.tool(
    'smartsheet_delete_discussion',
    `Delete a discussion.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      discussionId: z.number().describe('Discussion ID to delete'),
    },
    async ({ sheetId, discussionId }) => {
      try {
        await client.deleteDiscussion(sheetId, discussionId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Discussion ${discussionId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Comment to Discussion
  server.tool(
    'smartsheet_add_comment',
    `Add a comment to a discussion.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      discussionId: z.number().describe('Discussion ID'),
      text: z.string().describe('Comment text'),
    },
    async ({ sheetId, discussionId, text }) => {
      try {
        const result = await client.addComment(sheetId, discussionId, { text });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Comment added', comment: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Comment
  server.tool(
    'smartsheet_get_comment',
    `Get a comment by ID.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      commentId: z.number().describe('Comment ID'),
    },
    async ({ sheetId, commentId }) => {
      try {
        const result = await client.getComment(sheetId, commentId);
        return formatResponse(result, 'json', 'comment');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Comment
  server.tool(
    'smartsheet_update_comment',
    `Update a comment.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      commentId: z.number().describe('Comment ID'),
      text: z.string().describe('New comment text'),
    },
    async ({ sheetId, commentId, text }) => {
      try {
        const result = await client.updateComment(sheetId, commentId, { text });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Comment updated', comment: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Comment
  server.tool(
    'smartsheet_delete_comment',
    `Delete a comment.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      commentId: z.number().describe('Comment ID to delete'),
    },
    async ({ sheetId, commentId }) => {
      try {
        await client.deleteComment(sheetId, commentId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Comment ${commentId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
