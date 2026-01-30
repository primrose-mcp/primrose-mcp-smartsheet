/**
 * Smartsheet MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 * It supports both stateless (McpServer) and stateful (McpAgent) modes.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (API keys, etc.) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Smartsheet-Access-Token: Smartsheet API access token
 *
 * Optional Headers:
 * - X-Smartsheet-Base-URL: Override the default Smartsheet API base URL
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createSmartsheetClient } from './client.js';
import { registerSheetTools } from './tools/sheets.js';
import { registerRowTools } from './tools/rows.js';
import { registerColumnTools } from './tools/columns.js';
import { registerWorkspaceTools } from './tools/workspaces.js';
import { registerFolderTools } from './tools/folders.js';
import { registerReportTools } from './tools/reports.js';
import { registerDashboardTools } from './tools/dashboards.js';
import { registerUserTools } from './tools/users.js';
import { registerGroupTools } from './tools/groups.js';
import { registerAttachmentTools } from './tools/attachments.js';
import { registerDiscussionTools } from './tools/discussions.js';
import { registerSharingTools } from './tools/sharing.js';
import { registerWebhookTools } from './tools/webhooks.js';
import { registerSearchTools } from './tools/search.js';
import { registerMiscTools } from './tools/misc.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-smartsheet';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode (Option 2) instead.
 * The stateful McpAgent is better suited for single-tenant deployments where
 * credentials can be stored as wrangler secrets.
 *
 * @deprecated For multi-tenant support, use stateless mode with per-request credentials
 */
export class SmartsheetMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    // NOTE: Stateful mode requires credentials to be configured differently.
    // For multi-tenant, use the stateless endpoint at /mcp instead.
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Smartsheet-Access-Token header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createSmartsheetClient(credentials);

  // Register all tool groups
  registerSheetTools(server, client);
  registerRowTools(server, client);
  registerColumnTools(server, client);
  registerWorkspaceTools(server, client);
  registerFolderTools(server, client);
  registerReportTools(server, client);
  registerDashboardTools(server, client);
  registerUserTools(server, client);
  registerGroupTools(server, client);
  registerAttachmentTools(server, client);
  registerDiscussionTools(server, client);
  registerSharingTools(server, client);
  registerWebhookTools(server, client);
  registerSearchTools(server, client);
  registerMiscTools(server, client);

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Option 1: Stateful MCP with McpAgent (requires Durable Objects)
    // ==========================================================================
    // Uncomment to use McpAgent for stateful sessions:
    //
    // if (url.pathname === '/sse' || url.pathname === '/mcp') {
    //   return SmartsheetMcpAgent.serveSSE('/sse').fetch(request, env, ctx);
    // }

    // ==========================================================================
    // Option 2: Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Smartsheet-Access-Token'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      // This is the recommended approach for stateless MCP servers
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      // For SSE, we need to use McpAgent with serveSSE
      // Enable Durable Objects in wrangler.jsonc to use this
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Smartsheet MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Smartsheet-Access-Token': 'Smartsheet API access token',
          },
          optional_headers: {
            'X-Smartsheet-Base-URL': 'Override the default Smartsheet API base URL (default: https://api.smartsheet.com/2.0)',
          },
        },
        tools: {
          sheets: 'Sheet CRUD, copy, move, publish operations',
          rows: 'Row CRUD, copy, move, cell history',
          columns: 'Column CRUD operations',
          workspaces: 'Workspace CRUD, copy operations',
          folders: 'Folder CRUD, copy, move operations',
          reports: 'Report list, get, publish operations',
          dashboards: 'Dashboard list, get, copy, move operations',
          users: 'User management (admin), alternate emails',
          groups: 'Group management, member operations',
          attachments: 'Attachment management for sheets, rows, comments',
          discussions: 'Discussion and comment management',
          sharing: 'Share management for sheets, workspaces, reports',
          webhooks: 'Webhook CRUD, shared secret management',
          search: 'Global and sheet-level search',
          misc: 'Templates, favorites, contacts, home, automation, update requests, events, server info',
        },
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
