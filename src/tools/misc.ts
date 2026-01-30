/**
 * Miscellaneous Tools
 *
 * MCP tools for Smartsheet templates, favorites, contacts, home, automation,
 * update requests, events, cross-sheet references, and server info.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerMiscTools(server: McpServer, client: SmartsheetClient): void {
  // ===== Templates =====

  // List Public Templates
  server.tool(
    'smartsheet_list_public_templates',
    `List all public templates available.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listPublicTemplates(params);
        return formatResponse(result, 'json', 'templates');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List User-Created Templates
  server.tool(
    'smartsheet_list_user_templates',
    `List templates created by the current user.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listUserTemplates(params);
        return formatResponse(result, 'json', 'templates');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Favorites =====

  // List Favorites
  server.tool(
    'smartsheet_list_favorites',
    `List all favorites for the current user.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listFavorites(params);
        return formatResponse(result, 'json', 'favorites');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Favorite
  server.tool(
    'smartsheet_add_favorite',
    `Add an item to favorites.`,
    {
      type: z.enum(['sheet', 'folder', 'report', 'template', 'workspace', 'sight']).describe('Type of item to favorite'),
      objectId: z.number().describe('ID of the item to favorite'),
    },
    async ({ type, objectId }) => {
      try {
        const result = await client.addFavorite(type, objectId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Added to favorites', favorite: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Add Multiple Favorites
  server.tool(
    'smartsheet_add_favorites',
    `Add multiple items to favorites.`,
    {
      favorites: z.array(z.object({
        type: z.enum(['sheet', 'folder', 'report', 'template', 'workspace', 'sight']).describe('Type of item'),
        objectId: z.number().describe('ID of the item'),
      })).min(1).describe('Items to add to favorites'),
    },
    async ({ favorites }) => {
      try {
        const result = await client.addFavorites(favorites);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `${result.length} item(s) added to favorites`, favorites: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Remove Favorite
  server.tool(
    'smartsheet_remove_favorite',
    `Remove an item from favorites.`,
    {
      type: z.enum(['sheet', 'folder', 'report', 'template', 'workspace', 'sight']).describe('Type of item'),
      objectId: z.number().describe('ID of the item to remove from favorites'),
    },
    async ({ type, objectId }) => {
      try {
        await client.removeFavorite(type, objectId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Removed from favorites' }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Home =====

  // Get Home
  server.tool(
    'smartsheet_get_home',
    `Get the home folder contents.`,
    {},
    async () => {
      try {
        const result = await client.getHome();
        return formatResponse(result, 'json', 'home');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Contacts =====

  // List Contacts
  server.tool(
    'smartsheet_list_contacts',
    `List all contacts for the current user.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listContacts(params);
        return formatResponse(result, 'json', 'contacts');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Contact
  server.tool(
    'smartsheet_get_contact',
    `Get a contact by ID.`,
    {
      contactId: z.string().describe('Contact ID'),
    },
    async ({ contactId }) => {
      try {
        const result = await client.getContact(contactId);
        return formatResponse(result, 'json', 'contact');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Cross-Sheet References =====

  // List Cross-Sheet References
  server.tool(
    'smartsheet_list_cross_sheet_references',
    `List all cross-sheet references for a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listCrossSheetReferences(sheetId, params);
        return formatResponse(result, 'json', 'crossSheetReferences');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Cross-Sheet Reference
  server.tool(
    'smartsheet_get_cross_sheet_reference',
    `Get a cross-sheet reference by ID.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      crossSheetReferenceId: z.number().describe('Cross-sheet reference ID'),
    },
    async ({ sheetId, crossSheetReferenceId }) => {
      try {
        const result = await client.getCrossSheetReference(sheetId, crossSheetReferenceId);
        return formatResponse(result, 'json', 'crossSheetReference');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Cross-Sheet Reference
  server.tool(
    'smartsheet_create_cross_sheet_reference',
    `Create a cross-sheet reference.`,
    {
      sheetId: z.number().describe('Sheet ID where the reference will be used'),
      name: z.string().describe('Name for the cross-sheet reference'),
      sourceSheetId: z.number().describe('ID of the source sheet'),
      startRowId: z.number().optional().describe('Start row ID'),
      endRowId: z.number().optional().describe('End row ID'),
      startColumnId: z.number().optional().describe('Start column ID'),
      endColumnId: z.number().optional().describe('End column ID'),
    },
    async ({ sheetId, name, sourceSheetId, startRowId, endRowId, startColumnId, endColumnId }) => {
      try {
        const result = await client.createCrossSheetReference(sheetId, {
          name,
          sourceSheetId,
          startRowId,
          endRowId,
          startColumnId,
          endColumnId,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Cross-sheet reference created', crossSheetReference: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Automation Rules =====

  // List Automation Rules
  server.tool(
    'smartsheet_list_automation_rules',
    `List all automation rules for a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listAutomationRules(sheetId, params);
        return formatResponse(result, 'json', 'automationRules');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Automation Rule
  server.tool(
    'smartsheet_get_automation_rule',
    `Get an automation rule by ID.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      automationRuleId: z.number().describe('Automation rule ID'),
    },
    async ({ sheetId, automationRuleId }) => {
      try {
        const result = await client.getAutomationRule(sheetId, automationRuleId);
        return formatResponse(result, 'json', 'automationRule');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Automation Rule
  server.tool(
    'smartsheet_update_automation_rule',
    `Update an automation rule.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      automationRuleId: z.number().describe('Automation rule ID'),
      enabled: z.boolean().describe('Enable or disable the rule'),
    },
    async ({ sheetId, automationRuleId, enabled }) => {
      try {
        const result = await client.updateAutomationRule(sheetId, automationRuleId, { enabled });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Automation rule updated', automationRule: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Automation Rule
  server.tool(
    'smartsheet_delete_automation_rule',
    `Delete an automation rule.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      automationRuleId: z.number().describe('Automation rule ID to delete'),
    },
    async ({ sheetId, automationRuleId }) => {
      try {
        await client.deleteAutomationRule(sheetId, automationRuleId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Automation rule ${automationRuleId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Update Requests =====

  // List Update Requests
  server.tool(
    'smartsheet_list_update_requests',
    `List all update requests for a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listUpdateRequests(sheetId, params);
        return formatResponse(result, 'json', 'updateRequests');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Update Request
  server.tool(
    'smartsheet_get_update_request',
    `Get an update request by ID.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      updateRequestId: z.number().describe('Update request ID'),
    },
    async ({ sheetId, updateRequestId }) => {
      try {
        const result = await client.getUpdateRequest(sheetId, updateRequestId);
        return formatResponse(result, 'json', 'updateRequest');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Update Request
  server.tool(
    'smartsheet_create_update_request',
    `Create an update request to request row updates from users.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      rowIds: z.array(z.number()).min(1).describe('Row IDs to request updates for'),
      sendTo: z.array(z.object({
        email: z.string().describe('Recipient email address'),
      })).min(1).describe('Recipients for the update request'),
      columnIds: z.array(z.number()).optional().describe('Column IDs to include in the request'),
      subject: z.string().optional().describe('Email subject'),
      message: z.string().optional().describe('Email message'),
      ccMe: z.boolean().optional().describe('CC the sender'),
      includeAttachments: z.boolean().optional().describe('Include attachments'),
      includeDiscussions: z.boolean().optional().describe('Include discussions'),
    },
    async ({ sheetId, rowIds, sendTo, columnIds, subject, message, ccMe, includeAttachments, includeDiscussions }) => {
      try {
        const result = await client.createUpdateRequest(sheetId, {
          rowIds,
          sendTo,
          columnIds,
          subject,
          message,
          ccMe,
          includeAttachments,
          includeDiscussions,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Update request created', updateRequest: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Update Request
  server.tool(
    'smartsheet_delete_update_request',
    `Delete an update request.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      updateRequestId: z.number().describe('Update request ID to delete'),
    },
    async ({ sheetId, updateRequestId }) => {
      try {
        await client.deleteUpdateRequest(sheetId, updateRequestId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Update request ${updateRequestId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Sent Update Requests
  server.tool(
    'smartsheet_list_sent_update_requests',
    `List all sent update requests for a sheet.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ sheetId, ...params }) => {
      try {
        const result = await client.listSentUpdateRequests(sheetId, params);
        return formatResponse(result, 'json', 'sentUpdateRequests');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Sent Update Request
  server.tool(
    'smartsheet_get_sent_update_request',
    `Get a sent update request by ID.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      sentUpdateRequestId: z.number().describe('Sent update request ID'),
    },
    async ({ sheetId, sentUpdateRequestId }) => {
      try {
        const result = await client.getSentUpdateRequest(sheetId, sentUpdateRequestId);
        return formatResponse(result, 'json', 'sentUpdateRequest');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Sent Update Request
  server.tool(
    'smartsheet_delete_sent_update_request',
    `Delete a sent update request.`,
    {
      sheetId: z.number().describe('Sheet ID'),
      sentUpdateRequestId: z.number().describe('Sent update request ID to delete'),
    },
    async ({ sheetId, sentUpdateRequestId }) => {
      try {
        await client.deleteSentUpdateRequest(sheetId, sentUpdateRequestId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Sent update request ${sentUpdateRequestId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Events =====

  // List Events
  server.tool(
    'smartsheet_list_events',
    `List events (audit log) for the organization.`,
    {
      since: z.string().optional().describe('ISO 8601 timestamp to get events since'),
      streamPosition: z.string().optional().describe('Stream position for pagination'),
      maxCount: z.number().optional().describe('Maximum number of events to return'),
      numericDates: z.boolean().optional().describe('Return dates as milliseconds since epoch'),
    },
    async ({ since, streamPosition, maxCount, numericDates }) => {
      try {
        const result = await client.listEvents({ since, streamPosition, maxCount, numericDates });
        return formatResponse(result, 'json', 'events');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // ===== Server Info =====

  // Get Server Info
  server.tool(
    'smartsheet_get_server_info',
    `Get Smartsheet server information including supported features.`,
    {},
    async () => {
      try {
        const result = await client.getServerInfo();
        return formatResponse(result, 'json', 'serverInfo');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Test Connection
  server.tool(
    'smartsheet_test_connection',
    `Test the connection to Smartsheet API.`,
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Connection successful', user: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
