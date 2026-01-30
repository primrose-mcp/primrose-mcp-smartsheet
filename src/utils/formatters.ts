/**
 * Response Formatting Utilities
 *
 * Helpers for formatting Smartsheet tool responses in JSON or Markdown.
 */

import type {
  Column,
  Dashboard,
  Folder,
  Group,
  PaginatedResponse,
  Report,
  ResponseFormat,
  Row,
  SheetSummary,
  User,
  Webhook,
  Workspace,
} from '../types/entities.js';
import { SmartsheetApiError, formatErrorForLogging } from './errors.js';

/**
 * MCP tool response type
 * Note: Index signature required for MCP SDK 1.25+ compatibility
 */
export interface ToolResponse {
  [key: string]: unknown;
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

/**
 * Format a successful response
 */
export function formatResponse(
  data: unknown,
  format: ResponseFormat,
  entityType: string
): ToolResponse {
  if (format === 'markdown') {
    return {
      content: [{ type: 'text', text: formatAsMarkdown(data, entityType) }],
    };
  }
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
  };
}

/**
 * Format an error response
 */
export function formatError(error: unknown): ToolResponse {
  const errorInfo = formatErrorForLogging(error);

  let message: string;
  if (error instanceof SmartsheetApiError) {
    message = `Error: ${error.message}`;
    if (error.retryable) {
      message += ' (retryable)';
    }
  } else if (error instanceof Error) {
    message = `Error: ${error.message}`;
  } else {
    message = `Error: ${String(error)}`;
  }

  return {
    content: [
      {
        type: 'text',
        text: JSON.stringify({ error: message, details: errorInfo }, null, 2),
      },
    ],
    isError: true,
  };
}

/**
 * Format data as Markdown
 */
function formatAsMarkdown(data: unknown, entityType: string): string {
  if (isSmartsheetPaginatedResponse(data)) {
    return formatPaginatedAsMarkdown(data, entityType);
  }

  if (Array.isArray(data)) {
    return formatArrayAsMarkdown(data, entityType);
  }

  if (typeof data === 'object' && data !== null) {
    return formatObjectAsMarkdown(data as Record<string, unknown>, entityType);
  }

  return String(data);
}

/**
 * Type guard for Smartsheet paginated response
 */
function isSmartsheetPaginatedResponse(data: unknown): data is PaginatedResponse<unknown> {
  return (
    typeof data === 'object' &&
    data !== null &&
    'data' in data &&
    Array.isArray((data as PaginatedResponse<unknown>).data)
  );
}

/**
 * Format paginated response as Markdown
 */
function formatPaginatedAsMarkdown(data: PaginatedResponse<unknown>, entityType: string): string {
  const lines: string[] = [];

  lines.push(`## ${capitalize(entityType)}`);
  lines.push('');

  lines.push(`**Total:** ${data.totalCount} | **Page:** ${data.pageNumber} of ${data.totalPages} | **Page Size:** ${data.pageSize}`);
  lines.push('');

  if (data.data.length === 0) {
    lines.push('_No items found._');
    return lines.join('\n');
  }

  switch (entityType) {
    case 'sheets':
      lines.push(formatSheetsTable(data.data as SheetSummary[]));
      break;
    case 'workspaces':
      lines.push(formatWorkspacesTable(data.data as Workspace[]));
      break;
    case 'folders':
      lines.push(formatFoldersTable(data.data as Folder[]));
      break;
    case 'reports':
      lines.push(formatReportsTable(data.data as Report[]));
      break;
    case 'dashboards':
      lines.push(formatDashboardsTable(data.data as Dashboard[]));
      break;
    case 'users':
      lines.push(formatUsersTable(data.data as User[]));
      break;
    case 'groups':
      lines.push(formatGroupsTable(data.data as Group[]));
      break;
    case 'webhooks':
      lines.push(formatWebhooksTable(data.data as Webhook[]));
      break;
    case 'columns':
      lines.push(formatColumnsTable(data.data as Column[]));
      break;
    case 'rows':
      lines.push(formatRowsTable(data.data as Row[]));
      break;
    default:
      lines.push(formatGenericTable(data.data));
  }

  return lines.join('\n');
}

/**
 * Format sheets as Markdown table
 */
function formatSheetsTable(sheets: SheetSummary[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Access Level | Modified |');
  lines.push('|---|---|---|---|');

  for (const sheet of sheets) {
    lines.push(
      `| ${sheet.id} | ${sheet.name} | ${sheet.accessLevel || '-'} | ${sheet.modifiedAt || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format workspaces as Markdown table
 */
function formatWorkspacesTable(workspaces: Workspace[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Access Level | Favorite |');
  lines.push('|---|---|---|---|');

  for (const workspace of workspaces) {
    lines.push(
      `| ${workspace.id} | ${workspace.name} | ${workspace.accessLevel || '-'} | ${workspace.favorite ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format folders as Markdown table
 */
function formatFoldersTable(folders: Folder[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Favorite |');
  lines.push('|---|---|---|');

  for (const folder of folders) {
    lines.push(
      `| ${folder.id} | ${folder.name} | ${folder.favorite ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format reports as Markdown table
 */
function formatReportsTable(reports: Report[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Access Level | Total Rows |');
  lines.push('|---|---|---|---|');

  for (const report of reports) {
    lines.push(
      `| ${report.id} | ${report.name} | ${report.accessLevel || '-'} | ${report.totalRowCount || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format dashboards as Markdown table
 */
function formatDashboardsTable(dashboards: Dashboard[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Access Level | Favorite |');
  lines.push('|---|---|---|---|');

  for (const dashboard of dashboards) {
    lines.push(
      `| ${dashboard.id} | ${dashboard.name} | ${dashboard.accessLevel || '-'} | ${dashboard.favorite ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format users as Markdown table
 */
function formatUsersTable(users: User[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Email | Status | Admin |');
  lines.push('|---|---|---|---|---|');

  for (const user of users) {
    const name = user.name || `${user.firstName || ''} ${user.lastName || ''}`.trim() || '-';
    lines.push(
      `| ${user.id} | ${name} | ${user.email} | ${user.status || '-'} | ${user.admin ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format groups as Markdown table
 */
function formatGroupsTable(groups: Group[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Description | Owner |');
  lines.push('|---|---|---|---|');

  for (const group of groups) {
    lines.push(
      `| ${group.id} | ${group.name} | ${group.description || '-'} | ${group.owner || '-'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format webhooks as Markdown table
 */
function formatWebhooksTable(webhooks: Webhook[]): string {
  const lines: string[] = [];
  lines.push('| ID | Name | Scope | Status | Enabled |');
  lines.push('|---|---|---|---|---|');

  for (const webhook of webhooks) {
    lines.push(
      `| ${webhook.id} | ${webhook.name} | ${webhook.scope} | ${webhook.status} | ${webhook.enabled ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format columns as Markdown table
 */
function formatColumnsTable(columns: Column[]): string {
  const lines: string[] = [];
  lines.push('| ID | Title | Type | Primary | Index |');
  lines.push('|---|---|---|---|---|');

  for (const column of columns) {
    lines.push(
      `| ${column.id} | ${column.title} | ${column.type} | ${column.primary ? 'Yes' : 'No'} | ${column.index} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format rows as Markdown table
 */
function formatRowsTable(rows: Row[]): string {
  const lines: string[] = [];
  lines.push('| ID | Row # | Modified | Locked |');
  lines.push('|---|---|---|---|');

  for (const row of rows) {
    lines.push(
      `| ${row.id} | ${row.rowNumber || '-'} | ${row.modifiedAt || '-'} | ${row.locked ? 'Yes' : 'No'} |`
    );
  }

  return lines.join('\n');
}

/**
 * Format a generic array as Markdown table
 */
function formatGenericTable(items: unknown[]): string {
  if (items.length === 0) return '_No items_';

  const first = items[0] as Record<string, unknown>;
  const keys = Object.keys(first).slice(0, 5);

  const lines: string[] = [];
  lines.push(`| ${keys.join(' | ')} |`);
  lines.push(`|${keys.map(() => '---').join('|')}|`);

  for (const item of items) {
    const record = item as Record<string, unknown>;
    const values = keys.map((k) => String(record[k] ?? '-'));
    lines.push(`| ${values.join(' | ')} |`);
  }

  return lines.join('\n');
}

/**
 * Format an array as Markdown
 */
function formatArrayAsMarkdown(data: unknown[], entityType: string): string {
  return formatGenericTable(data);
}

/**
 * Format a single object as Markdown
 */
function formatObjectAsMarkdown(data: Record<string, unknown>, entityType: string): string {
  const lines: string[] = [];
  lines.push(`## ${capitalize(entityType.replace(/s$/, ''))}`);
  lines.push('');

  for (const [key, value] of Object.entries(data)) {
    if (value === null || value === undefined) continue;

    if (typeof value === 'object') {
      lines.push(`**${formatKey(key)}:**`);
      lines.push('```json');
      lines.push(JSON.stringify(value, null, 2));
      lines.push('```');
    } else {
      lines.push(`**${formatKey(key)}:** ${value}`);
    }
  }

  return lines.join('\n');
}

/**
 * Capitalize first letter
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Format a key for display (camelCase to Title Case)
 */
function formatKey(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
}
