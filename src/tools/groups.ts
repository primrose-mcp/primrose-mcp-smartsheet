/**
 * Group Tools
 *
 * MCP tools for Smartsheet group management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerGroupTools(server: McpServer, client: SmartsheetClient): void {
  // List Groups
  server.tool(
    'smartsheet_list_groups',
    `List all groups in the organization.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listGroups(params);
        return formatResponse(result, 'json', 'groups');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Group
  server.tool(
    'smartsheet_get_group',
    `Get a group by ID.`,
    {
      groupId: z.number().describe('Group ID'),
    },
    async ({ groupId }) => {
      try {
        const result = await client.getGroup(groupId);
        return formatResponse(result, 'json', 'group');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Group
  server.tool(
    'smartsheet_create_group',
    `Create a new group.`,
    {
      name: z.string().describe('Group name'),
      description: z.string().optional().describe('Group description'),
      members: z.array(z.object({
        email: z.string().describe('Member email address'),
      })).optional().describe('Initial group members'),
    },
    async ({ name, description, members }) => {
      try {
        const result = await client.createGroup({ name, description, members });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Group created', group: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Group
  server.tool(
    'smartsheet_update_group',
    `Update a group's name or description.`,
    {
      groupId: z.number().describe('Group ID'),
      name: z.string().optional().describe('New group name'),
      description: z.string().optional().describe('New group description'),
      ownerId: z.number().optional().describe('New owner user ID'),
    },
    async ({ groupId, ...updates }) => {
      try {
        const result = await client.updateGroup(groupId, updates);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Group updated', group: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Group
  server.tool(
    'smartsheet_delete_group',
    `Delete a group.`,
    {
      groupId: z.number().describe('Group ID to delete'),
    },
    async ({ groupId }) => {
      try {
        await client.deleteGroup(groupId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Group ${groupId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Group Members
  server.tool(
    'smartsheet_add_group_members',
    `Add members to a group.`,
    {
      groupId: z.number().describe('Group ID'),
      members: z.array(z.object({
        email: z.string().describe('Member email address'),
      })).min(1).describe('Members to add'),
    },
    async ({ groupId, members }) => {
      try {
        const result = await client.addGroupMembers(groupId, members);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `${result.length} member(s) added`, members: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Remove Group Member
  server.tool(
    'smartsheet_remove_group_member',
    `Remove a member from a group.`,
    {
      groupId: z.number().describe('Group ID'),
      userId: z.number().describe('User ID to remove'),
    },
    async ({ groupId, userId }) => {
      try {
        await client.removeGroupMember(groupId, userId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `User ${userId} removed from group` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
