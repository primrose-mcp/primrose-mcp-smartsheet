/**
 * User Tools
 *
 * MCP tools for Smartsheet user management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerUserTools(server: McpServer, client: SmartsheetClient): void {
  // Get Current User
  server.tool(
    'smartsheet_get_current_user',
    `Get the current user's profile information.`,
    {},
    async () => {
      try {
        const result = await client.getCurrentUser();
        return formatResponse(result, 'json', 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Users (Admin only)
  server.tool(
    'smartsheet_list_users',
    `List all users in the organization (requires admin privileges).`,
    {
      email: z.string().optional().describe('Filter by email address'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listUsers(params);
        return formatResponse(result, 'json', 'users');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get User
  server.tool(
    'smartsheet_get_user',
    `Get a user by ID (requires admin privileges).`,
    {
      userId: z.number().describe('User ID'),
    },
    async ({ userId }) => {
      try {
        const result = await client.getUser(userId);
        return formatResponse(result, 'json', 'user');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add User (Admin only)
  server.tool(
    'smartsheet_add_user',
    `Add a new user to the organization (requires admin privileges).`,
    {
      email: z.string().describe('User email address'),
      admin: z.boolean().optional().describe('Grant admin privileges'),
      licensedSheetCreator: z.boolean().optional().describe('Grant sheet creator license'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      groupAdmin: z.boolean().optional().describe('Grant group admin privileges'),
      resourceViewer: z.boolean().optional().describe('Grant resource viewer access'),
    },
    async ({ email, admin, licensedSheetCreator, firstName, lastName, groupAdmin, resourceViewer }) => {
      try {
        const result = await client.addUser({
          email,
          admin,
          licensedSheetCreator,
          firstName,
          lastName,
          groupAdmin,
          resourceViewer,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'User added', user: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update User (Admin only)
  server.tool(
    'smartsheet_update_user',
    `Update a user's information (requires admin privileges).`,
    {
      userId: z.number().describe('User ID'),
      admin: z.boolean().optional().describe('Admin privileges'),
      licensedSheetCreator: z.boolean().optional().describe('Sheet creator license'),
      firstName: z.string().optional().describe('First name'),
      lastName: z.string().optional().describe('Last name'),
      groupAdmin: z.boolean().optional().describe('Group admin privileges'),
      resourceViewer: z.boolean().optional().describe('Resource viewer access'),
    },
    async ({ userId, ...updates }) => {
      try {
        const result = await client.updateUser(userId, updates);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'User updated', user: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Remove User (Admin only)
  server.tool(
    'smartsheet_remove_user',
    `Remove a user from the organization (requires admin privileges).`,
    {
      userId: z.number().describe('User ID to remove'),
      transferTo: z.number().optional().describe('User ID to transfer sheets to'),
      transferSheets: z.boolean().optional().describe('Transfer sheets to another user'),
      removeFromSharing: z.boolean().optional().describe('Remove from all shared items'),
    },
    async ({ userId, transferTo, transferSheets, removeFromSharing }) => {
      try {
        await client.removeUser(userId, { transferTo, transferSheets, removeFromSharing });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `User ${userId} removed` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Alternate Emails
  server.tool(
    'smartsheet_list_alternate_emails',
    `List alternate email addresses for a user.`,
    {
      userId: z.number().describe('User ID'),
    },
    async ({ userId }) => {
      try {
        const result = await client.listAlternateEmails(userId);
        return formatResponse(result, 'json', 'alternateEmails');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Alternate Email
  server.tool(
    'smartsheet_add_alternate_email',
    `Add an alternate email address for a user.`,
    {
      userId: z.number().describe('User ID'),
      email: z.string().describe('Alternate email address'),
    },
    async ({ userId, email }) => {
      try {
        const result = await client.addAlternateEmail(userId, email);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Alternate email added', alternateEmail: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Alternate Email
  server.tool(
    'smartsheet_delete_alternate_email',
    `Delete an alternate email address for a user.`,
    {
      userId: z.number().describe('User ID'),
      alternateEmailId: z.number().describe('Alternate email ID'),
    },
    async ({ userId, alternateEmailId }) => {
      try {
        await client.deleteAlternateEmail(userId, alternateEmailId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Alternate email deleted' }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Make Alternate Email Primary
  server.tool(
    'smartsheet_make_alternate_email_primary',
    `Make an alternate email address the primary email for a user.`,
    {
      userId: z.number().describe('User ID'),
      alternateEmailId: z.number().describe('Alternate email ID to make primary'),
    },
    async ({ userId, alternateEmailId }) => {
      try {
        const result = await client.makeAlternateEmailPrimary(userId, alternateEmailId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Alternate email made primary', alternateEmail: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
