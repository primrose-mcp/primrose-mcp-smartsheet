/**
 * Webhook Tools
 *
 * MCP tools for Smartsheet webhook management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerWebhookTools(server: McpServer, client: SmartsheetClient): void {
  // List Webhooks
  server.tool(
    'smartsheet_list_webhooks',
    `List all webhooks for the user.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listWebhooks(params);
        return formatResponse(result, 'json', 'webhooks');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Webhook
  server.tool(
    'smartsheet_get_webhook',
    `Get a webhook by ID.`,
    {
      webhookId: z.number().describe('Webhook ID'),
    },
    async ({ webhookId }) => {
      try {
        const result = await client.getWebhook(webhookId);
        return formatResponse(result, 'json', 'webhook');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Webhook
  server.tool(
    'smartsheet_create_webhook',
    `Create a new webhook for a sheet.`,
    {
      name: z.string().describe('Webhook name'),
      callbackUrl: z.string().describe('URL to receive webhook callbacks'),
      scope: z.literal('sheet').describe('Webhook scope (currently only sheet is supported)'),
      scopeObjectId: z.number().describe('ID of the sheet to monitor'),
      events: z.array(z.string()).describe('Events to subscribe to (e.g., *.*,  row.created, cell.updated)'),
      version: z.number().optional().describe('Webhook version (1 for legacy, 2 for current)'),
    },
    async ({ name, callbackUrl, scope, scopeObjectId, events, version }) => {
      try {
        const result = await client.createWebhook({
          name,
          callbackUrl,
          scope,
          scopeObjectId,
          events,
          version: version || 1,
        });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Webhook created', webhook: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Webhook
  server.tool(
    'smartsheet_update_webhook',
    `Update a webhook.`,
    {
      webhookId: z.number().describe('Webhook ID'),
      enabled: z.boolean().optional().describe('Enable or disable the webhook'),
      events: z.array(z.string()).optional().describe('Events to subscribe to'),
    },
    async ({ webhookId, enabled, events }) => {
      try {
        const result = await client.updateWebhook(webhookId, { enabled, events });
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Webhook updated', webhook: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Webhook
  server.tool(
    'smartsheet_delete_webhook',
    `Delete a webhook.`,
    {
      webhookId: z.number().describe('Webhook ID to delete'),
    },
    async ({ webhookId }) => {
      try {
        await client.deleteWebhook(webhookId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Webhook ${webhookId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Reset Shared Secret
  server.tool(
    'smartsheet_reset_webhook_shared_secret',
    `Reset the shared secret for a webhook.`,
    {
      webhookId: z.number().describe('Webhook ID'),
    },
    async ({ webhookId }) => {
      try {
        const result = await client.resetWebhookSharedSecret(webhookId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Shared secret reset', webhook: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
