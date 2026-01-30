/**
 * Folder Tools
 *
 * MCP tools for Smartsheet folder management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { SmartsheetClient } from '../client.js';
import { formatError, formatResponse } from '../utils/formatters.js';

export function registerFolderTools(server: McpServer, client: SmartsheetClient): void {
  // List Home Folders
  server.tool(
    'smartsheet_list_folders',
    `List folders in the user's home.`,
    {
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async (params) => {
      try {
        const result = await client.listFolders(params);
        return formatResponse(result, 'json', 'folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Workspace Folders
  server.tool(
    'smartsheet_list_workspace_folders',
    `List folders in a workspace.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ workspaceId, ...params }) => {
      try {
        const result = await client.listWorkspaceFolders(workspaceId, params);
        return formatResponse(result, 'json', 'folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // List Folder Contents (subfolders)
  server.tool(
    'smartsheet_list_folder_folders',
    `List subfolders within a folder.`,
    {
      folderId: z.number().describe('Parent folder ID'),
      pageSize: z.number().optional().describe('Number of results per page'),
      page: z.number().optional().describe('Page number'),
      includeAll: z.boolean().optional().describe('Include all results'),
    },
    async ({ folderId, ...params }) => {
      try {
        const result = await client.listFolderFolders(folderId, params);
        return formatResponse(result, 'json', 'folders');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Get Folder
  server.tool(
    'smartsheet_get_folder',
    `Get details of a specific folder including its contents.`,
    {
      folderId: z.number().describe('Folder ID'),
    },
    async ({ folderId }) => {
      try {
        const result = await client.getFolder(folderId);
        return formatResponse(result, 'json', 'folder');
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Folder in Workspace
  server.tool(
    'smartsheet_create_folder_in_workspace',
    `Create a new folder in a workspace.`,
    {
      workspaceId: z.number().describe('Workspace ID'),
      name: z.string().describe('Folder name'),
    },
    async ({ workspaceId, name }) => {
      try {
        const result = await client.createFolderInWorkspace(workspaceId, name);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Folder created in workspace', folder: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Folder in Folder
  server.tool(
    'smartsheet_create_folder_in_folder',
    `Create a new subfolder in an existing folder.`,
    {
      folderId: z.number().describe('Parent folder ID'),
      name: z.string().describe('Folder name'),
    },
    async ({ folderId, name }) => {
      try {
        const result = await client.createFolderInFolder(folderId, name);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Subfolder created', folder: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Create Folder in Home
  server.tool(
    'smartsheet_create_folder_in_home',
    `Create a new folder in the user's home.`,
    {
      name: z.string().describe('Folder name'),
    },
    async ({ name }) => {
      try {
        const result = await client.createFolderInHome(name);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Folder created in home', folder: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Update Folder
  server.tool(
    'smartsheet_update_folder',
    `Update a folder's name.`,
    {
      folderId: z.number().describe('Folder ID'),
      name: z.string().describe('New folder name'),
    },
    async ({ folderId, name }) => {
      try {
        const result = await client.updateFolder(folderId, name);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Folder updated', folder: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Delete Folder
  server.tool(
    'smartsheet_delete_folder',
    `Delete a folder and all its contents.`,
    {
      folderId: z.number().describe('Folder ID to delete'),
    },
    async ({ folderId }) => {
      try {
        await client.deleteFolder(folderId);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: `Folder ${folderId} deleted` }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Copy Folder
  server.tool(
    'smartsheet_copy_folder',
    `Copy a folder to a new location.`,
    {
      folderId: z.number().describe('Folder ID to copy'),
      destinationId: z.number().describe('Destination folder or workspace ID'),
      destinationType: z.enum(['folder', 'workspace', 'home']).describe('Type of destination'),
      newName: z.string().optional().describe('New name for the copied folder'),
    },
    async ({ folderId, destinationId, destinationType, newName }) => {
      try {
        const result = await client.copyFolder(folderId, destinationId, destinationType, newName);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Folder copied', folder: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );

  // Move Folder
  server.tool(
    'smartsheet_move_folder',
    `Move a folder to a new location.`,
    {
      folderId: z.number().describe('Folder ID to move'),
      destinationId: z.number().describe('Destination folder or workspace ID'),
      destinationType: z.enum(['folder', 'workspace', 'home']).describe('Type of destination'),
    },
    async ({ folderId, destinationId, destinationType }) => {
      try {
        const result = await client.moveFolder(folderId, destinationId, destinationType);
        return {
          content: [{ type: 'text', text: JSON.stringify({ success: true, message: 'Folder moved', folder: result }, null, 2) }],
        };
      } catch (error) {
        return formatError(error);
      }
    }
  );
}
