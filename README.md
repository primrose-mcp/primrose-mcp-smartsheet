# Smartsheet MCP Server

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-blue)](https://primrose.dev/mcp/smartsheet)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)](https://www.typescriptlang.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-orange)](https://workers.cloudflare.com/)

A Model Context Protocol (MCP) server for Smartsheet, enabling spreadsheet management, collaboration, and workflow automation.

## Features

- **Sheets** - Sheet management and operations
- **Rows** - Row data manipulation
- **Columns** - Column configuration
- **Workspaces** - Workspace organization
- **Folders** - Folder structure management
- **Reports** - Report generation
- **Dashboards** - Dashboard management
- **Users** - User administration
- **Groups** - Group management
- **Attachments** - File attachment handling
- **Discussions** - Comments and discussions
- **Sharing** - Access and permission management
- **Webhooks** - Event webhook configuration
- **Search** - Global search capabilities
- **Misc** - Additional utilities

## Quick Start

### Recommended: Primrose SDK

The easiest way to use this MCP server is with the Primrose SDK:

```bash
npm install primrose-mcp
```

```typescript
import { PrimroseMCP } from 'primrose-mcp';

const client = new PrimroseMCP({
  server: 'smartsheet',
  credentials: {
    accessToken: 'your-smartsheet-access-token'
  }
});
```

### Manual Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Deploy to Cloudflare Workers:
   ```bash
   npm run deploy
   ```

## Configuration

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Smartsheet-Access-Token` | Smartsheet API access token |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Smartsheet-Base-URL` | Override API base URL (default: https://api.smartsheet.com/2.0) |

## Available Tools

### Sheets
- `smartsheet_list_sheets` - List all sheets
- `smartsheet_get_sheet` - Get sheet with data
- `smartsheet_create_sheet` - Create a new sheet
- `smartsheet_update_sheet` - Update sheet properties
- `smartsheet_delete_sheet` - Delete a sheet
- `smartsheet_copy_sheet` - Copy a sheet
- `smartsheet_move_sheet` - Move sheet to folder/workspace

### Rows
- `smartsheet_list_rows` - List rows in a sheet
- `smartsheet_get_row` - Get row details
- `smartsheet_add_rows` - Add new rows
- `smartsheet_update_rows` - Update existing rows
- `smartsheet_delete_rows` - Delete rows
- `smartsheet_move_rows` - Move rows to another sheet
- `smartsheet_copy_rows` - Copy rows to another sheet

### Columns
- `smartsheet_list_columns` - List sheet columns
- `smartsheet_get_column` - Get column details
- `smartsheet_add_column` - Add a new column
- `smartsheet_update_column` - Update column properties
- `smartsheet_delete_column` - Delete a column

### Workspaces
- `smartsheet_list_workspaces` - List workspaces
- `smartsheet_get_workspace` - Get workspace details
- `smartsheet_create_workspace` - Create workspace
- `smartsheet_update_workspace` - Update workspace
- `smartsheet_delete_workspace` - Delete workspace

### Folders
- `smartsheet_list_folders` - List folders
- `smartsheet_get_folder` - Get folder contents
- `smartsheet_create_folder` - Create folder
- `smartsheet_update_folder` - Rename folder
- `smartsheet_delete_folder` - Delete folder

### Reports
- `smartsheet_list_reports` - List reports
- `smartsheet_get_report` - Get report data

### Dashboards
- `smartsheet_list_dashboards` - List dashboards
- `smartsheet_get_dashboard` - Get dashboard details

### Users
- `smartsheet_list_users` - List users
- `smartsheet_get_user` - Get user details
- `smartsheet_get_current_user` - Get current user

### Sharing
- `smartsheet_list_sheet_shares` - List sheet shares
- `smartsheet_share_sheet` - Share a sheet
- `smartsheet_update_share` - Update share permissions
- `smartsheet_delete_share` - Remove share access

### Discussions
- `smartsheet_list_discussions` - List discussions
- `smartsheet_create_discussion` - Create discussion
- `smartsheet_add_comment` - Add comment to discussion

### Attachments
- `smartsheet_list_attachments` - List attachments
- `smartsheet_get_attachment` - Get attachment details
- `smartsheet_delete_attachment` - Delete attachment

### Search
- `smartsheet_search` - Search across Smartsheet
- `smartsheet_search_sheet` - Search within a sheet

### Webhooks
- `smartsheet_list_webhooks` - List webhooks
- `smartsheet_create_webhook` - Create webhook
- `smartsheet_update_webhook` - Update webhook
- `smartsheet_delete_webhook` - Delete webhook

## Development

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Type checking
npm run typecheck

# Deploy to Cloudflare
npm run deploy
```

## Related Resources

- [Primrose SDK Documentation](https://primrose.dev/docs)
- [Smartsheet API Documentation](https://smartsheet.redoc.ly/)
- [Smartsheet Developer Portal](https://developers.smartsheet.com/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
