/**
 * Smartsheet API Client
 *
 * Comprehensive API client for Smartsheet API 2.0
 * Implements all major Smartsheet operations including sheets, rows, columns,
 * workspaces, folders, reports, dashboards, users, groups, webhooks, and more.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different API tokens.
 */

import type {
  AlternateEmail,
  Attachment,
  AttachmentCreateInput,
  AutomationRule,
  CellHistory,
  Column,
  ColumnCreateInput,
  ColumnUpdateInput,
  Comment,
  CommentCreateInput,
  CrossSheetReference,
  CrossSheetReferenceCreateInput,
  Dashboard,
  Discussion,
  EventResult,
  Favorite,
  Folder,
  Group,
  GroupMember,
  Home,
  PaginatedResponse,
  PaginationParams,
  Report,
  ReportPublish,
  ReportPublishInput,
  Row,
  RowCreateInput,
  RowUpdateInput,
  SearchResult,
  ServerInfo,
  Share,
  ShareCreateInput,
  Sheet,
  SheetPublish,
  SheetPublishInput,
  SheetSummary,
  SmartsheetContact,
  Template,
  UpdateRequest,
  UpdateRequestCreateInput,
  User,
  UserProfile,
  Webhook,
  WebhookCreateInput,
  WebhookUpdateInput,
  Workspace,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, SmartsheetApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const API_BASE_URL = 'https://api.smartsheet.com/2.0';

// Rate limit: 300 requests per minute per access token
// Some resource-intensive operations count as 10 requests

// =============================================================================
// Smartsheet Client Interface
// =============================================================================

export interface SmartsheetClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Current User
  getCurrentUser(): Promise<UserProfile>;

  // Sheets
  listSheets(params?: PaginationParams): Promise<PaginatedResponse<SheetSummary>>;
  getSheet(sheetId: number, options?: GetSheetOptions): Promise<Sheet>;
  createSheet(name: string, columns: ColumnCreateInput[]): Promise<Sheet>;
  createSheetInFolder(folderId: number, name: string, columns: ColumnCreateInput[]): Promise<Sheet>;
  createSheetInWorkspace(workspaceId: number, name: string, columns: ColumnCreateInput[]): Promise<Sheet>;
  createSheetFromTemplate(name: string, fromId: number, includes?: string[]): Promise<Sheet>;
  updateSheet(sheetId: number, name: string): Promise<Sheet>;
  deleteSheet(sheetId: number): Promise<void>;
  copySheet(sheetId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home', newName?: string): Promise<Sheet>;
  moveSheet(sheetId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home'): Promise<Sheet>;

  // Sheet Publish
  getSheetPublishStatus(sheetId: number): Promise<SheetPublish>;
  setSheetPublishStatus(sheetId: number, input: SheetPublishInput): Promise<SheetPublish>;

  // Columns
  listColumns(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Column>>;
  getColumn(sheetId: number, columnId: number): Promise<Column>;
  addColumn(sheetId: number, column: ColumnCreateInput): Promise<Column>;
  addColumns(sheetId: number, columns: ColumnCreateInput[]): Promise<Column[]>;
  updateColumn(sheetId: number, columnId: number, column: ColumnUpdateInput): Promise<Column>;
  deleteColumn(sheetId: number, columnId: number): Promise<void>;

  // Rows
  getRow(sheetId: number, rowId: number, options?: GetRowOptions): Promise<Row>;
  addRows(sheetId: number, rows: RowCreateInput[]): Promise<Row[]>;
  updateRows(sheetId: number, rows: RowUpdateInput[]): Promise<Row[]>;
  deleteRows(sheetId: number, rowIds: number[], ignoreRowsNotFound?: boolean): Promise<number[]>;
  copyRowsToSheet(sheetId: number, rowIds: number[], destinationSheetId: number): Promise<{ destinationSheetId: number; rowMappings: { from: number; to: number }[] }>;
  moveRowsToSheet(sheetId: number, rowIds: number[], destinationSheetId: number): Promise<{ destinationSheetId: number; rowMappings: { from: number; to: number }[] }>;

  // Cell History
  getCellHistory(sheetId: number, rowId: number, columnId: number, params?: PaginationParams): Promise<PaginatedResponse<CellHistory>>;

  // Workspaces
  listWorkspaces(params?: PaginationParams): Promise<PaginatedResponse<Workspace>>;
  getWorkspace(workspaceId: number, loadAll?: boolean): Promise<Workspace>;
  createWorkspace(name: string): Promise<Workspace>;
  updateWorkspace(workspaceId: number, name: string): Promise<Workspace>;
  deleteWorkspace(workspaceId: number): Promise<void>;
  copyWorkspace(workspaceId: number, newName: string, destinationId?: number, destinationType?: 'folder' | 'workspace' | 'home'): Promise<Workspace>;

  // Folders
  listFolders(params?: PaginationParams): Promise<PaginatedResponse<Folder>>;
  listWorkspaceFolders(workspaceId: number, params?: PaginationParams): Promise<PaginatedResponse<Folder>>;
  listFolderFolders(folderId: number, params?: PaginationParams): Promise<PaginatedResponse<Folder>>;
  getFolder(folderId: number): Promise<Folder>;
  createFolderInWorkspace(workspaceId: number, name: string): Promise<Folder>;
  createFolderInFolder(folderId: number, name: string): Promise<Folder>;
  createFolderInHome(name: string): Promise<Folder>;
  updateFolder(folderId: number, name: string): Promise<Folder>;
  deleteFolder(folderId: number): Promise<void>;
  copyFolder(folderId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home', newName?: string): Promise<Folder>;
  moveFolder(folderId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home'): Promise<Folder>;

  // Reports
  listReports(params?: PaginationParams): Promise<PaginatedResponse<Report>>;
  getReport(reportId: number, options?: GetReportOptions): Promise<Report>;
  getReportPublishStatus(reportId: number): Promise<ReportPublish>;
  setReportPublishStatus(reportId: number, input: ReportPublishInput): Promise<ReportPublish>;

  // Dashboards (Sights)
  listDashboards(params?: PaginationParams): Promise<PaginatedResponse<Dashboard>>;
  getDashboard(dashboardId: number): Promise<Dashboard>;
  deleteDashboard(dashboardId: number): Promise<void>;
  copyDashboard(dashboardId: number, newName: string, destinationId?: number, destinationType?: 'folder' | 'workspace' | 'home'): Promise<Dashboard>;
  moveDashboard(dashboardId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home'): Promise<Dashboard>;

  // Users
  listUsers(params?: PaginationParams & { email?: string }): Promise<PaginatedResponse<User>>;
  getUser(userId: number): Promise<User>;
  addUser(user: { email: string; admin?: boolean; licensedSheetCreator?: boolean; firstName?: string; lastName?: string; groupAdmin?: boolean; resourceViewer?: boolean }): Promise<User>;
  updateUser(userId: number, updates: { admin?: boolean; licensedSheetCreator?: boolean; firstName?: string; lastName?: string; groupAdmin?: boolean; resourceViewer?: boolean }): Promise<User>;
  removeUser(userId: number, options?: { transferTo?: number; transferSheets?: boolean; removeFromSharing?: boolean }): Promise<void>;

  // User Alternate Emails
  listAlternateEmails(userId: number): Promise<AlternateEmail[]>;
  addAlternateEmail(userId: number, email: string): Promise<AlternateEmail>;
  deleteAlternateEmail(userId: number, alternateEmailId: number): Promise<void>;
  makeAlternateEmailPrimary(userId: number, alternateEmailId: number): Promise<AlternateEmail>;

  // Groups
  listGroups(params?: PaginationParams): Promise<PaginatedResponse<Group>>;
  getGroup(groupId: number): Promise<Group>;
  createGroup(group: { name: string; description?: string; members?: { email: string }[] }): Promise<Group>;
  updateGroup(groupId: number, updates: { name?: string; description?: string; ownerId?: number }): Promise<Group>;
  deleteGroup(groupId: number): Promise<void>;
  addGroupMembers(groupId: number, members: { email: string }[]): Promise<GroupMember[]>;
  removeGroupMember(groupId: number, userId: number): Promise<void>;

  // Attachments
  listSheetAttachments(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Attachment>>;
  listRowAttachments(sheetId: number, rowId: number, params?: PaginationParams): Promise<PaginatedResponse<Attachment>>;
  listDiscussionAttachments(sheetId: number, discussionId: number, params?: PaginationParams): Promise<PaginatedResponse<Attachment>>;
  getAttachment(sheetId: number, attachmentId: number): Promise<Attachment>;
  attachUrlToSheet(sheetId: number, attachment: AttachmentCreateInput): Promise<Attachment>;
  attachUrlToRow(sheetId: number, rowId: number, attachment: AttachmentCreateInput): Promise<Attachment>;
  attachUrlToComment(sheetId: number, commentId: number, attachment: AttachmentCreateInput): Promise<Attachment>;
  deleteAttachment(sheetId: number, attachmentId: number): Promise<void>;

  // Discussions
  listSheetDiscussions(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Discussion>>;
  listRowDiscussions(sheetId: number, rowId: number, params?: PaginationParams): Promise<PaginatedResponse<Discussion>>;
  getDiscussion(sheetId: number, discussionId: number): Promise<Discussion>;
  createSheetDiscussion(sheetId: number, comment: CommentCreateInput): Promise<Discussion>;
  createRowDiscussion(sheetId: number, rowId: number, comment: CommentCreateInput): Promise<Discussion>;
  deleteDiscussion(sheetId: number, discussionId: number): Promise<void>;

  // Comments
  getComment(sheetId: number, commentId: number): Promise<Comment>;
  addComment(sheetId: number, discussionId: number, comment: CommentCreateInput): Promise<Comment>;
  updateComment(sheetId: number, commentId: number, comment: { text: string }): Promise<Comment>;
  deleteComment(sheetId: number, commentId: number): Promise<void>;

  // Sharing
  listSheetShares(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>>;
  getSheetShare(sheetId: number, shareId: string): Promise<Share>;
  listReportShares(reportId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>>;
  listWorkspaceShares(workspaceId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>>;
  listDashboardShares(dashboardId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>>;
  shareSheet(sheetId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]>;
  shareReport(reportId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]>;
  shareWorkspace(workspaceId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]>;
  shareDashboard(dashboardId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]>;
  updateSheetShare(sheetId: number, shareId: string, accessLevel: string): Promise<Share>;
  updateWorkspaceShare(workspaceId: number, shareId: string, accessLevel: string): Promise<Share>;
  deleteSheetShare(sheetId: number, shareId: string): Promise<void>;
  deleteWorkspaceShare(workspaceId: number, shareId: string): Promise<void>;
  deleteReportShare(reportId: number, shareId: string): Promise<void>;

  // Webhooks
  listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>>;
  getWebhook(webhookId: number): Promise<Webhook>;
  createWebhook(webhook: WebhookCreateInput): Promise<Webhook>;
  updateWebhook(webhookId: number, webhook: WebhookUpdateInput): Promise<Webhook>;
  deleteWebhook(webhookId: number): Promise<void>;
  resetWebhookSharedSecret(webhookId: number): Promise<Webhook>;

  // Templates
  listPublicTemplates(params?: PaginationParams): Promise<PaginatedResponse<Template>>;
  listUserTemplates(params?: PaginationParams): Promise<PaginatedResponse<Template>>;

  // Search
  search(query: string, options?: { scopes?: string[]; modifiedSince?: string; include?: string[] }): Promise<SearchResult>;
  searchSheet(sheetId: number, query: string): Promise<SearchResult>;

  // Favorites
  listFavorites(params?: PaginationParams): Promise<PaginatedResponse<Favorite>>;
  addFavorite(type: string, objectId: number): Promise<Favorite>;
  addFavorites(favorites: { type: string; objectId: number }[]): Promise<Favorite[]>;
  removeFavorite(type: string, objectId: number): Promise<void>;

  // Home
  getHome(includes?: string[]): Promise<Home>;

  // Contacts
  listContacts(params?: PaginationParams): Promise<PaginatedResponse<SmartsheetContact>>;
  getContact(contactId: string): Promise<SmartsheetContact>;

  // Cross-sheet References
  listCrossSheetReferences(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<CrossSheetReference>>;
  getCrossSheetReference(sheetId: number, crossSheetReferenceId: number): Promise<CrossSheetReference>;
  createCrossSheetReference(sheetId: number, reference: CrossSheetReferenceCreateInput): Promise<CrossSheetReference>;

  // Automation Rules
  listAutomationRules(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<AutomationRule>>;
  getAutomationRule(sheetId: number, automationRuleId: number): Promise<AutomationRule>;
  updateAutomationRule(sheetId: number, automationRuleId: number, updates: { enabled: boolean }): Promise<AutomationRule>;
  deleteAutomationRule(sheetId: number, automationRuleId: number): Promise<void>;

  // Update Requests
  listUpdateRequests(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<UpdateRequest>>;
  getUpdateRequest(sheetId: number, updateRequestId: number): Promise<UpdateRequest>;
  createUpdateRequest(sheetId: number, updateRequest: UpdateRequestCreateInput): Promise<UpdateRequest>;
  deleteUpdateRequest(sheetId: number, updateRequestId: number): Promise<void>;

  // Sent Update Requests
  listSentUpdateRequests(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<UpdateRequest>>;
  getSentUpdateRequest(sheetId: number, sentUpdateRequestId: number): Promise<UpdateRequest>;
  deleteSentUpdateRequest(sheetId: number, sentUpdateRequestId: number): Promise<void>;

  // Events
  listEvents(params?: EventParams): Promise<EventResult>;

  // Server Info
  getServerInfo(): Promise<ServerInfo>;
}

// =============================================================================
// Options Interfaces
// =============================================================================

export interface GetSheetOptions {
  include?: string[];
  exclude?: string[];
  rowIds?: number[];
  columnIds?: number[];
  rowNumbers?: number[];
  rowsModifiedSince?: string;
  filterId?: number;
  pageSize?: number;
  page?: number;
  level?: number;
}

export interface GetRowOptions {
  include?: string[];
  exclude?: string[];
}

export interface GetReportOptions {
  pageSize?: number;
  page?: number;
  include?: string[];
  level?: number;
}

export interface EventParams {
  since?: string;
  streamPosition?: string;
  maxCount?: number;
  numericDates?: boolean;
}

// =============================================================================
// Smartsheet Client Implementation
// =============================================================================

class SmartsheetClientImpl implements SmartsheetClient {
  private credentials: TenantCredentials;
  private baseUrl: string;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
    this.baseUrl = credentials.baseUrl || API_BASE_URL;
  }

  private getAuthHeaders(): Record<string, string> {
    if (this.credentials.accessToken) {
      return {
        Authorization: `Bearer ${this.credentials.accessToken}`,
        'Content-Type': 'application/json',
      };
    }

    throw new AuthenticationError(
      'No credentials provided. Include X-Smartsheet-Access-Token header.'
    );
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded (300 requests/minute)', retryAfter ? parseInt(retryAfter, 10) : 60);
    }

    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your Smartsheet access token.');
    }

    if (!response.ok) {
      const errorBody = await response.text();
      let message = `Smartsheet API error: ${response.status}`;
      let errorCode: number | undefined;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.message || errorJson.error || message;
        errorCode = errorJson.errorCode;
      } catch {
        // Use default message
      }
      throw new SmartsheetApiError(message, response.status, errorCode);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private buildPaginationParams(params?: PaginationParams): URLSearchParams {
    const queryParams = new URLSearchParams();
    if (params?.pageSize) queryParams.set('pageSize', String(params.pageSize));
    if (params?.page) queryParams.set('page', String(params.page));
    if (params?.includeAll) queryParams.set('includeAll', 'true');
    return queryParams;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      const user = await this.getCurrentUser();
      return {
        connected: true,
        message: `Successfully connected to Smartsheet as ${user.email}`,
      };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Current User
  // ===========================================================================

  async getCurrentUser(): Promise<UserProfile> {
    return this.request<UserProfile>('/users/me');
  }

  // ===========================================================================
  // Sheets
  // ===========================================================================

  async listSheets(params?: PaginationParams): Promise<PaginatedResponse<SheetSummary>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<SheetSummary>>(`/sheets?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getSheet(sheetId: number, options?: GetSheetOptions): Promise<Sheet> {
    const queryParams = new URLSearchParams();
    if (options?.include) queryParams.set('include', options.include.join(','));
    if (options?.exclude) queryParams.set('exclude', options.exclude.join(','));
    if (options?.rowIds) queryParams.set('rowIds', options.rowIds.join(','));
    if (options?.columnIds) queryParams.set('columnIds', options.columnIds.join(','));
    if (options?.rowNumbers) queryParams.set('rowNumbers', options.rowNumbers.join(','));
    if (options?.rowsModifiedSince) queryParams.set('rowsModifiedSince', options.rowsModifiedSince);
    if (options?.filterId) queryParams.set('filterId', String(options.filterId));
    if (options?.pageSize) queryParams.set('pageSize', String(options.pageSize));
    if (options?.page) queryParams.set('page', String(options.page));
    if (options?.level) queryParams.set('level', String(options.level));
    const query = queryParams.toString();
    return this.request<Sheet>(`/sheets/${sheetId}${query ? `?${query}` : ''}`);
  }

  async createSheet(name: string, columns: ColumnCreateInput[]): Promise<Sheet> {
    const response = await this.request<{ result: Sheet }>('/sheets', {
      method: 'POST',
      body: JSON.stringify({ name, columns }),
    });
    return response.result;
  }

  async createSheetInFolder(folderId: number, name: string, columns: ColumnCreateInput[]): Promise<Sheet> {
    const response = await this.request<{ result: Sheet }>(`/folders/${folderId}/sheets`, {
      method: 'POST',
      body: JSON.stringify({ name, columns }),
    });
    return response.result;
  }

  async createSheetInWorkspace(workspaceId: number, name: string, columns: ColumnCreateInput[]): Promise<Sheet> {
    const response = await this.request<{ result: Sheet }>(`/workspaces/${workspaceId}/sheets`, {
      method: 'POST',
      body: JSON.stringify({ name, columns }),
    });
    return response.result;
  }

  async createSheetFromTemplate(name: string, fromId: number, includes?: string[]): Promise<Sheet> {
    const body: Record<string, unknown> = { name, fromId };
    if (includes) body.includes = includes;
    const response = await this.request<{ result: Sheet }>('/sheets', {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.result;
  }

  async updateSheet(sheetId: number, name: string): Promise<Sheet> {
    const response = await this.request<{ result: Sheet }>(`/sheets/${sheetId}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
    return response.result;
  }

  async deleteSheet(sheetId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}`, { method: 'DELETE' });
  }

  async copySheet(sheetId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home', newName?: string): Promise<Sheet> {
    const body: Record<string, unknown> = {
      destinationId,
      destinationType,
    };
    if (newName) body.newName = newName;
    const response = await this.request<{ result: Sheet }>(`/sheets/${sheetId}/copy`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.result;
  }

  async moveSheet(sheetId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home'): Promise<Sheet> {
    const response = await this.request<{ result: Sheet }>(`/sheets/${sheetId}/move`, {
      method: 'POST',
      body: JSON.stringify({ destinationId, destinationType }),
    });
    return response.result;
  }

  // ===========================================================================
  // Sheet Publish
  // ===========================================================================

  async getSheetPublishStatus(sheetId: number): Promise<SheetPublish> {
    return this.request<SheetPublish>(`/sheets/${sheetId}/publish`);
  }

  async setSheetPublishStatus(sheetId: number, input: SheetPublishInput): Promise<SheetPublish> {
    const response = await this.request<{ result: SheetPublish }>(`/sheets/${sheetId}/publish`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return response.result;
  }

  // ===========================================================================
  // Columns
  // ===========================================================================

  async listColumns(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Column>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Column>>(`/sheets/${sheetId}/columns?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getColumn(sheetId: number, columnId: number): Promise<Column> {
    return this.request<Column>(`/sheets/${sheetId}/columns/${columnId}`);
  }

  async addColumn(sheetId: number, column: ColumnCreateInput): Promise<Column> {
    const response = await this.request<{ result: Column[] }>(`/sheets/${sheetId}/columns`, {
      method: 'POST',
      body: JSON.stringify([column]),
    });
    return response.result[0];
  }

  async addColumns(sheetId: number, columns: ColumnCreateInput[]): Promise<Column[]> {
    const response = await this.request<{ result: Column[] }>(`/sheets/${sheetId}/columns`, {
      method: 'POST',
      body: JSON.stringify(columns),
    });
    return response.result;
  }

  async updateColumn(sheetId: number, columnId: number, column: ColumnUpdateInput): Promise<Column> {
    const response = await this.request<{ result: Column }>(`/sheets/${sheetId}/columns/${columnId}`, {
      method: 'PUT',
      body: JSON.stringify(column),
    });
    return response.result;
  }

  async deleteColumn(sheetId: number, columnId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/columns/${columnId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Rows
  // ===========================================================================

  async getRow(sheetId: number, rowId: number, options?: GetRowOptions): Promise<Row> {
    const queryParams = new URLSearchParams();
    if (options?.include) queryParams.set('include', options.include.join(','));
    if (options?.exclude) queryParams.set('exclude', options.exclude.join(','));
    const query = queryParams.toString();
    return this.request<Row>(`/sheets/${sheetId}/rows/${rowId}${query ? `?${query}` : ''}`);
  }

  async addRows(sheetId: number, rows: RowCreateInput[]): Promise<Row[]> {
    const response = await this.request<{ result: Row[] }>(`/sheets/${sheetId}/rows`, {
      method: 'POST',
      body: JSON.stringify(rows),
    });
    return response.result;
  }

  async updateRows(sheetId: number, rows: RowUpdateInput[]): Promise<Row[]> {
    const response = await this.request<{ result: Row[] }>(`/sheets/${sheetId}/rows`, {
      method: 'PUT',
      body: JSON.stringify(rows),
    });
    return response.result;
  }

  async deleteRows(sheetId: number, rowIds: number[], ignoreRowsNotFound?: boolean): Promise<number[]> {
    const queryParams = new URLSearchParams();
    queryParams.set('ids', rowIds.join(','));
    if (ignoreRowsNotFound) queryParams.set('ignoreRowsNotFound', 'true');
    const response = await this.request<{ result: number[] }>(`/sheets/${sheetId}/rows?${queryParams}`, {
      method: 'DELETE',
    });
    return response.result;
  }

  async copyRowsToSheet(sheetId: number, rowIds: number[], destinationSheetId: number): Promise<{ destinationSheetId: number; rowMappings: { from: number; to: number }[] }> {
    const response = await this.request<{ result: { destinationSheetId: number; rowMappings: { from: number; to: number }[] } }>(`/sheets/${sheetId}/rows/copy`, {
      method: 'POST',
      body: JSON.stringify({
        rowIds,
        to: { sheetId: destinationSheetId },
      }),
    });
    return response.result;
  }

  async moveRowsToSheet(sheetId: number, rowIds: number[], destinationSheetId: number): Promise<{ destinationSheetId: number; rowMappings: { from: number; to: number }[] }> {
    const response = await this.request<{ result: { destinationSheetId: number; rowMappings: { from: number; to: number }[] } }>(`/sheets/${sheetId}/rows/move`, {
      method: 'POST',
      body: JSON.stringify({
        rowIds,
        to: { sheetId: destinationSheetId },
      }),
    });
    return response.result;
  }

  // ===========================================================================
  // Cell History
  // ===========================================================================

  async getCellHistory(sheetId: number, rowId: number, columnId: number, params?: PaginationParams): Promise<PaginatedResponse<CellHistory>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<CellHistory>>(`/sheets/${sheetId}/rows/${rowId}/columns/${columnId}/history?${queryParams}`);
    return this.mapListResponse(response);
  }

  // ===========================================================================
  // Workspaces
  // ===========================================================================

  async listWorkspaces(params?: PaginationParams): Promise<PaginatedResponse<Workspace>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Workspace>>(`/workspaces?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getWorkspace(workspaceId: number, loadAll?: boolean): Promise<Workspace> {
    const queryParams = loadAll ? '?loadAll=true' : '';
    return this.request<Workspace>(`/workspaces/${workspaceId}${queryParams}`);
  }

  async createWorkspace(name: string): Promise<Workspace> {
    const response = await this.request<{ result: Workspace }>('/workspaces', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    return response.result;
  }

  async updateWorkspace(workspaceId: number, name: string): Promise<Workspace> {
    const response = await this.request<{ result: Workspace }>(`/workspaces/${workspaceId}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
    return response.result;
  }

  async deleteWorkspace(workspaceId: number): Promise<void> {
    await this.request<void>(`/workspaces/${workspaceId}`, { method: 'DELETE' });
  }

  async copyWorkspace(workspaceId: number, newName: string, destinationId?: number, destinationType?: 'folder' | 'workspace' | 'home'): Promise<Workspace> {
    const body: Record<string, unknown> = { newName };
    if (destinationId) body.destinationId = destinationId;
    if (destinationType) body.destinationType = destinationType;
    const response = await this.request<{ result: Workspace }>(`/workspaces/${workspaceId}/copy`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.result;
  }

  // ===========================================================================
  // Folders
  // ===========================================================================

  async listFolders(params?: PaginationParams): Promise<PaginatedResponse<Folder>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Folder>>(`/home/folders?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listWorkspaceFolders(workspaceId: number, params?: PaginationParams): Promise<PaginatedResponse<Folder>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Folder>>(`/workspaces/${workspaceId}/folders?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listFolderFolders(folderId: number, params?: PaginationParams): Promise<PaginatedResponse<Folder>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Folder>>(`/folders/${folderId}/folders?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getFolder(folderId: number): Promise<Folder> {
    return this.request<Folder>(`/folders/${folderId}`);
  }

  async createFolderInWorkspace(workspaceId: number, name: string): Promise<Folder> {
    const response = await this.request<{ result: Folder }>(`/workspaces/${workspaceId}/folders`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    return response.result;
  }

  async createFolderInFolder(folderId: number, name: string): Promise<Folder> {
    const response = await this.request<{ result: Folder }>(`/folders/${folderId}/folders`, {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    return response.result;
  }

  async createFolderInHome(name: string): Promise<Folder> {
    const response = await this.request<{ result: Folder }>('/home/folders', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
    return response.result;
  }

  async updateFolder(folderId: number, name: string): Promise<Folder> {
    const response = await this.request<{ result: Folder }>(`/folders/${folderId}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
    return response.result;
  }

  async deleteFolder(folderId: number): Promise<void> {
    await this.request<void>(`/folders/${folderId}`, { method: 'DELETE' });
  }

  async copyFolder(folderId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home', newName?: string): Promise<Folder> {
    const body: Record<string, unknown> = { destinationId, destinationType };
    if (newName) body.newName = newName;
    const response = await this.request<{ result: Folder }>(`/folders/${folderId}/copy`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.result;
  }

  async moveFolder(folderId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home'): Promise<Folder> {
    const response = await this.request<{ result: Folder }>(`/folders/${folderId}/move`, {
      method: 'POST',
      body: JSON.stringify({ destinationId, destinationType }),
    });
    return response.result;
  }

  // ===========================================================================
  // Reports
  // ===========================================================================

  async listReports(params?: PaginationParams): Promise<PaginatedResponse<Report>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Report>>(`/reports?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getReport(reportId: number, options?: GetReportOptions): Promise<Report> {
    const queryParams = new URLSearchParams();
    if (options?.pageSize) queryParams.set('pageSize', String(options.pageSize));
    if (options?.page) queryParams.set('page', String(options.page));
    if (options?.include) queryParams.set('include', options.include.join(','));
    if (options?.level) queryParams.set('level', String(options.level));
    const query = queryParams.toString();
    return this.request<Report>(`/reports/${reportId}${query ? `?${query}` : ''}`);
  }

  async getReportPublishStatus(reportId: number): Promise<ReportPublish> {
    return this.request<ReportPublish>(`/reports/${reportId}/publish`);
  }

  async setReportPublishStatus(reportId: number, input: ReportPublishInput): Promise<ReportPublish> {
    const response = await this.request<{ result: ReportPublish }>(`/reports/${reportId}/publish`, {
      method: 'PUT',
      body: JSON.stringify(input),
    });
    return response.result;
  }

  // ===========================================================================
  // Dashboards (Sights)
  // ===========================================================================

  async listDashboards(params?: PaginationParams): Promise<PaginatedResponse<Dashboard>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Dashboard>>(`/sights?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getDashboard(dashboardId: number): Promise<Dashboard> {
    return this.request<Dashboard>(`/sights/${dashboardId}`);
  }

  async deleteDashboard(dashboardId: number): Promise<void> {
    await this.request<void>(`/sights/${dashboardId}`, { method: 'DELETE' });
  }

  async copyDashboard(dashboardId: number, newName: string, destinationId?: number, destinationType?: 'folder' | 'workspace' | 'home'): Promise<Dashboard> {
    const body: Record<string, unknown> = { newName };
    if (destinationId) body.destinationId = destinationId;
    if (destinationType) body.destinationType = destinationType;
    const response = await this.request<{ result: Dashboard }>(`/sights/${dashboardId}/copy`, {
      method: 'POST',
      body: JSON.stringify(body),
    });
    return response.result;
  }

  async moveDashboard(dashboardId: number, destinationId: number, destinationType: 'folder' | 'workspace' | 'home'): Promise<Dashboard> {
    const response = await this.request<{ result: Dashboard }>(`/sights/${dashboardId}/move`, {
      method: 'POST',
      body: JSON.stringify({ destinationId, destinationType }),
    });
    return response.result;
  }

  // ===========================================================================
  // Users
  // ===========================================================================

  async listUsers(params?: PaginationParams): Promise<PaginatedResponse<User>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<User>>(`/users?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getUser(userId: number): Promise<User> {
    return this.request<User>(`/users/${userId}`);
  }

  async addUser(user: { email: string; admin?: boolean; licensedSheetCreator?: boolean; firstName?: string; lastName?: string; groupAdmin?: boolean; resourceViewer?: boolean }): Promise<User> {
    const response = await this.request<{ result: User }>('/users', {
      method: 'POST',
      body: JSON.stringify(user),
    });
    return response.result;
  }

  async updateUser(userId: number, updates: { admin?: boolean; licensedSheetCreator?: boolean; firstName?: string; lastName?: string; groupAdmin?: boolean; resourceViewer?: boolean }): Promise<User> {
    const response = await this.request<{ result: User }>(`/users/${userId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.result;
  }

  async removeUser(userId: number, options?: { transferTo?: number; transferSheets?: boolean; removeFromSharing?: boolean }): Promise<void> {
    const queryParams = new URLSearchParams();
    if (options?.transferTo) queryParams.set('transferTo', String(options.transferTo));
    if (options?.transferSheets !== undefined) queryParams.set('transferSheets', String(options.transferSheets));
    if (options?.removeFromSharing !== undefined) queryParams.set('removeFromSharing', String(options.removeFromSharing));
    const query = queryParams.toString();
    await this.request<void>(`/users/${userId}${query ? `?${query}` : ''}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // User Alternate Emails
  // ===========================================================================

  async listAlternateEmails(userId: number): Promise<AlternateEmail[]> {
    const response = await this.request<{ data: AlternateEmail[] }>(`/users/${userId}/alternateemails`);
    return response.data;
  }

  async addAlternateEmail(userId: number, email: string): Promise<AlternateEmail> {
    const response = await this.request<{ result: AlternateEmail[] }>(`/users/${userId}/alternateemails`, {
      method: 'POST',
      body: JSON.stringify([{ email }]),
    });
    return response.result[0];
  }

  async deleteAlternateEmail(userId: number, alternateEmailId: number): Promise<void> {
    await this.request<void>(`/users/${userId}/alternateemails/${alternateEmailId}`, { method: 'DELETE' });
  }

  async makeAlternateEmailPrimary(userId: number, alternateEmailId: number): Promise<AlternateEmail> {
    const response = await this.request<{ result: AlternateEmail }>(`/users/${userId}/alternateemails/${alternateEmailId}/makeprimary`, {
      method: 'POST',
    });
    return response.result;
  }

  // ===========================================================================
  // Groups
  // ===========================================================================

  async listGroups(params?: PaginationParams): Promise<PaginatedResponse<Group>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Group>>(`/groups?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getGroup(groupId: number): Promise<Group> {
    return this.request<Group>(`/groups/${groupId}`);
  }

  async createGroup(group: { name: string; description?: string; members?: { email: string }[] }): Promise<Group> {
    const response = await this.request<{ result: Group }>('/groups', {
      method: 'POST',
      body: JSON.stringify(group),
    });
    return response.result;
  }

  async updateGroup(groupId: number, updates: { name?: string; description?: string; ownerId?: number }): Promise<Group> {
    const response = await this.request<{ result: Group }>(`/groups/${groupId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.result;
  }

  async deleteGroup(groupId: number): Promise<void> {
    await this.request<void>(`/groups/${groupId}`, { method: 'DELETE' });
  }

  async addGroupMembers(groupId: number, members: { email: string }[]): Promise<GroupMember[]> {
    const response = await this.request<{ result: GroupMember[] }>(`/groups/${groupId}/members`, {
      method: 'POST',
      body: JSON.stringify(members),
    });
    return response.result;
  }

  async removeGroupMember(groupId: number, userId: number): Promise<void> {
    await this.request<void>(`/groups/${groupId}/members/${userId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Attachments
  // ===========================================================================

  async listSheetAttachments(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Attachment>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Attachment>>(`/sheets/${sheetId}/attachments?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listRowAttachments(sheetId: number, rowId: number, params?: PaginationParams): Promise<PaginatedResponse<Attachment>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Attachment>>(`/sheets/${sheetId}/rows/${rowId}/attachments?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listDiscussionAttachments(sheetId: number, discussionId: number, params?: PaginationParams): Promise<PaginatedResponse<Attachment>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Attachment>>(`/sheets/${sheetId}/discussions/${discussionId}/attachments?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getAttachment(sheetId: number, attachmentId: number): Promise<Attachment> {
    return this.request<Attachment>(`/sheets/${sheetId}/attachments/${attachmentId}`);
  }

  async attachUrlToSheet(sheetId: number, attachment: AttachmentCreateInput): Promise<Attachment> {
    const response = await this.request<{ result: Attachment }>(`/sheets/${sheetId}/attachments`, {
      method: 'POST',
      body: JSON.stringify(attachment),
    });
    return response.result;
  }

  async attachUrlToRow(sheetId: number, rowId: number, attachment: AttachmentCreateInput): Promise<Attachment> {
    const response = await this.request<{ result: Attachment }>(`/sheets/${sheetId}/rows/${rowId}/attachments`, {
      method: 'POST',
      body: JSON.stringify(attachment),
    });
    return response.result;
  }

  async attachUrlToComment(sheetId: number, commentId: number, attachment: AttachmentCreateInput): Promise<Attachment> {
    const response = await this.request<{ result: Attachment }>(`/sheets/${sheetId}/comments/${commentId}/attachments`, {
      method: 'POST',
      body: JSON.stringify(attachment),
    });
    return response.result;
  }

  async deleteAttachment(sheetId: number, attachmentId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/attachments/${attachmentId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Discussions
  // ===========================================================================

  async listSheetDiscussions(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Discussion>> {
    const queryParams = this.buildPaginationParams(params);
    queryParams.set('include', 'comments');
    const response = await this.request<SmartsheetListResponse<Discussion>>(`/sheets/${sheetId}/discussions?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listRowDiscussions(sheetId: number, rowId: number, params?: PaginationParams): Promise<PaginatedResponse<Discussion>> {
    const queryParams = this.buildPaginationParams(params);
    queryParams.set('include', 'comments');
    const response = await this.request<SmartsheetListResponse<Discussion>>(`/sheets/${sheetId}/rows/${rowId}/discussions?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getDiscussion(sheetId: number, discussionId: number): Promise<Discussion> {
    return this.request<Discussion>(`/sheets/${sheetId}/discussions/${discussionId}`);
  }

  async createSheetDiscussion(sheetId: number, comment: CommentCreateInput): Promise<Discussion> {
    const response = await this.request<{ result: Discussion }>(`/sheets/${sheetId}/discussions`, {
      method: 'POST',
      body: JSON.stringify({ comment }),
    });
    return response.result;
  }

  async createRowDiscussion(sheetId: number, rowId: number, comment: CommentCreateInput): Promise<Discussion> {
    const response = await this.request<{ result: Discussion }>(`/sheets/${sheetId}/rows/${rowId}/discussions`, {
      method: 'POST',
      body: JSON.stringify({ comment }),
    });
    return response.result;
  }

  async deleteDiscussion(sheetId: number, discussionId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/discussions/${discussionId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Comments
  // ===========================================================================

  async getComment(sheetId: number, commentId: number): Promise<Comment> {
    return this.request<Comment>(`/sheets/${sheetId}/comments/${commentId}`);
  }

  async addComment(sheetId: number, discussionId: number, comment: CommentCreateInput): Promise<Comment> {
    const response = await this.request<{ result: Comment }>(`/sheets/${sheetId}/discussions/${discussionId}/comments`, {
      method: 'POST',
      body: JSON.stringify(comment),
    });
    return response.result;
  }

  async updateComment(sheetId: number, commentId: number, comment: { text: string }): Promise<Comment> {
    const response = await this.request<{ result: Comment }>(`/sheets/${sheetId}/comments/${commentId}`, {
      method: 'PUT',
      body: JSON.stringify(comment),
    });
    return response.result;
  }

  async deleteComment(sheetId: number, commentId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/comments/${commentId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Sharing
  // ===========================================================================

  async listSheetShares(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Share>>(`/sheets/${sheetId}/shares?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listReportShares(reportId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Share>>(`/reports/${reportId}/shares?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listWorkspaceShares(workspaceId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Share>>(`/workspaces/${workspaceId}/shares?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listDashboardShares(dashboardId: number, params?: PaginationParams): Promise<PaginatedResponse<Share>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Share>>(`/sights/${dashboardId}/shares?${queryParams}`);
    return this.mapListResponse(response);
  }

  async shareSheet(sheetId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]> {
    const queryParams = sendEmail !== undefined ? `?sendEmail=${sendEmail}` : '';
    const response = await this.request<{ result: Share[] }>(`/sheets/${sheetId}/shares${queryParams}`, {
      method: 'POST',
      body: JSON.stringify(shares),
    });
    return response.result;
  }

  async shareReport(reportId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]> {
    const queryParams = sendEmail !== undefined ? `?sendEmail=${sendEmail}` : '';
    const response = await this.request<{ result: Share[] }>(`/reports/${reportId}/shares${queryParams}`, {
      method: 'POST',
      body: JSON.stringify(shares),
    });
    return response.result;
  }

  async shareWorkspace(workspaceId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]> {
    const queryParams = sendEmail !== undefined ? `?sendEmail=${sendEmail}` : '';
    const response = await this.request<{ result: Share[] }>(`/workspaces/${workspaceId}/shares${queryParams}`, {
      method: 'POST',
      body: JSON.stringify(shares),
    });
    return response.result;
  }

  async shareDashboard(dashboardId: number, shares: ShareCreateInput[], sendEmail?: boolean): Promise<Share[]> {
    const queryParams = sendEmail !== undefined ? `?sendEmail=${sendEmail}` : '';
    const response = await this.request<{ result: Share[] }>(`/sights/${dashboardId}/shares${queryParams}`, {
      method: 'POST',
      body: JSON.stringify(shares),
    });
    return response.result;
  }

  async getSheetShare(sheetId: number, shareId: string): Promise<Share> {
    return this.request<Share>(`/sheets/${sheetId}/shares/${shareId}`);
  }

  async updateSheetShare(sheetId: number, shareId: string, accessLevel: string): Promise<Share> {
    const response = await this.request<{ result: Share }>(`/sheets/${sheetId}/shares/${shareId}`, {
      method: 'PUT',
      body: JSON.stringify({ accessLevel }),
    });
    return response.result;
  }

  async updateWorkspaceShare(workspaceId: number, shareId: string, accessLevel: string): Promise<Share> {
    const response = await this.request<{ result: Share }>(`/workspaces/${workspaceId}/shares/${shareId}`, {
      method: 'PUT',
      body: JSON.stringify({ accessLevel }),
    });
    return response.result;
  }

  async deleteSheetShare(sheetId: number, shareId: string): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/shares/${shareId}`, { method: 'DELETE' });
  }

  async deleteWorkspaceShare(workspaceId: number, shareId: string): Promise<void> {
    await this.request<void>(`/workspaces/${workspaceId}/shares/${shareId}`, { method: 'DELETE' });
  }

  async deleteReportShare(reportId: number, shareId: string): Promise<void> {
    await this.request<void>(`/reports/${reportId}/shares/${shareId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Webhooks
  // ===========================================================================

  async listWebhooks(params?: PaginationParams): Promise<PaginatedResponse<Webhook>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Webhook>>(`/webhooks?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getWebhook(webhookId: number): Promise<Webhook> {
    return this.request<Webhook>(`/webhooks/${webhookId}`);
  }

  async createWebhook(webhook: WebhookCreateInput): Promise<Webhook> {
    const response = await this.request<{ result: Webhook }>('/webhooks', {
      method: 'POST',
      body: JSON.stringify(webhook),
    });
    return response.result;
  }

  async updateWebhook(webhookId: number, webhook: WebhookUpdateInput): Promise<Webhook> {
    const response = await this.request<{ result: Webhook }>(`/webhooks/${webhookId}`, {
      method: 'PUT',
      body: JSON.stringify(webhook),
    });
    return response.result;
  }

  async deleteWebhook(webhookId: number): Promise<void> {
    await this.request<void>(`/webhooks/${webhookId}`, { method: 'DELETE' });
  }

  async resetWebhookSharedSecret(webhookId: number): Promise<Webhook> {
    const response = await this.request<{ result: Webhook }>(`/webhooks/${webhookId}/resetsharedsecret`, {
      method: 'POST',
    });
    return response.result;
  }

  // ===========================================================================
  // Templates
  // ===========================================================================

  async listPublicTemplates(params?: PaginationParams): Promise<PaginatedResponse<Template>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Template>>(`/templates/public?${queryParams}`);
    return this.mapListResponse(response);
  }

  async listUserTemplates(params?: PaginationParams): Promise<PaginatedResponse<Template>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Template>>(`/templates?${queryParams}`);
    return this.mapListResponse(response);
  }

  // ===========================================================================
  // Search
  // ===========================================================================

  async search(query: string, options?: { scopes?: string[]; modifiedSince?: string; include?: string[] }): Promise<SearchResult> {
    const queryParams = new URLSearchParams();
    queryParams.set('query', query);
    if (options?.scopes) queryParams.set('scopes', options.scopes.join(','));
    if (options?.modifiedSince) queryParams.set('modifiedSince', options.modifiedSince);
    if (options?.include) queryParams.set('include', options.include.join(','));
    return this.request<SearchResult>(`/search?${queryParams}`);
  }

  async searchSheet(sheetId: number, query: string): Promise<SearchResult> {
    const queryParams = new URLSearchParams();
    queryParams.set('query', query);
    return this.request<SearchResult>(`/search/sheets/${sheetId}?${queryParams}`);
  }

  // ===========================================================================
  // Favorites
  // ===========================================================================

  async listFavorites(params?: PaginationParams): Promise<PaginatedResponse<Favorite>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<Favorite>>(`/favorites?${queryParams}`);
    return this.mapListResponse(response);
  }

  async addFavorite(type: string, objectId: number): Promise<Favorite> {
    const response = await this.request<{ result: Favorite[] }>('/favorites', {
      method: 'POST',
      body: JSON.stringify([{ type, objectId }]),
    });
    return response.result[0];
  }

  async addFavorites(favorites: { type: string; objectId: number }[]): Promise<Favorite[]> {
    const response = await this.request<{ result: Favorite[] }>('/favorites', {
      method: 'POST',
      body: JSON.stringify(favorites),
    });
    return response.result;
  }

  async removeFavorite(type: string, objectId: number): Promise<void> {
    await this.request<void>(`/favorites/${type}/${objectId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Home
  // ===========================================================================

  async getHome(includes?: string[]): Promise<Home> {
    const queryParams = includes ? `?include=${includes.join(',')}` : '';
    return this.request<Home>(`/home${queryParams}`);
  }

  // ===========================================================================
  // Contacts
  // ===========================================================================

  async listContacts(params?: PaginationParams): Promise<PaginatedResponse<SmartsheetContact>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<SmartsheetContact>>(`/contacts?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getContact(contactId: string): Promise<SmartsheetContact> {
    return this.request<SmartsheetContact>(`/contacts/${contactId}`);
  }

  // ===========================================================================
  // Cross-sheet References
  // ===========================================================================

  async listCrossSheetReferences(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<CrossSheetReference>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<CrossSheetReference>>(`/sheets/${sheetId}/crosssheetreferences?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getCrossSheetReference(sheetId: number, crossSheetReferenceId: number): Promise<CrossSheetReference> {
    return this.request<CrossSheetReference>(`/sheets/${sheetId}/crosssheetreferences/${crossSheetReferenceId}`);
  }

  async createCrossSheetReference(sheetId: number, reference: CrossSheetReferenceCreateInput): Promise<CrossSheetReference> {
    const response = await this.request<{ result: CrossSheetReference }>(`/sheets/${sheetId}/crosssheetreferences`, {
      method: 'POST',
      body: JSON.stringify(reference),
    });
    return response.result;
  }

  // ===========================================================================
  // Automation Rules
  // ===========================================================================

  async listAutomationRules(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<AutomationRule>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<AutomationRule>>(`/sheets/${sheetId}/automationrules?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getAutomationRule(sheetId: number, automationRuleId: number): Promise<AutomationRule> {
    return this.request<AutomationRule>(`/sheets/${sheetId}/automationrules/${automationRuleId}`);
  }

  async updateAutomationRule(sheetId: number, automationRuleId: number, updates: { enabled: boolean }): Promise<AutomationRule> {
    const response = await this.request<{ result: AutomationRule }>(`/sheets/${sheetId}/automationrules/${automationRuleId}`, {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
    return response.result;
  }

  async deleteAutomationRule(sheetId: number, automationRuleId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/automationrules/${automationRuleId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Update Requests
  // ===========================================================================

  async listUpdateRequests(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<UpdateRequest>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<UpdateRequest>>(`/sheets/${sheetId}/updaterequests?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getUpdateRequest(sheetId: number, updateRequestId: number): Promise<UpdateRequest> {
    return this.request<UpdateRequest>(`/sheets/${sheetId}/updaterequests/${updateRequestId}`);
  }

  async createUpdateRequest(sheetId: number, updateRequest: UpdateRequestCreateInput): Promise<UpdateRequest> {
    const response = await this.request<{ result: UpdateRequest }>(`/sheets/${sheetId}/updaterequests`, {
      method: 'POST',
      body: JSON.stringify(updateRequest),
    });
    return response.result;
  }

  async deleteUpdateRequest(sheetId: number, updateRequestId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/updaterequests/${updateRequestId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Sent Update Requests
  // ===========================================================================

  async listSentUpdateRequests(sheetId: number, params?: PaginationParams): Promise<PaginatedResponse<UpdateRequest>> {
    const queryParams = this.buildPaginationParams(params);
    const response = await this.request<SmartsheetListResponse<UpdateRequest>>(`/sheets/${sheetId}/sentupdaterequests?${queryParams}`);
    return this.mapListResponse(response);
  }

  async getSentUpdateRequest(sheetId: number, sentUpdateRequestId: number): Promise<UpdateRequest> {
    return this.request<UpdateRequest>(`/sheets/${sheetId}/sentupdaterequests/${sentUpdateRequestId}`);
  }

  async deleteSentUpdateRequest(sheetId: number, sentUpdateRequestId: number): Promise<void> {
    await this.request<void>(`/sheets/${sheetId}/sentupdaterequests/${sentUpdateRequestId}`, { method: 'DELETE' });
  }

  // ===========================================================================
  // Events
  // ===========================================================================

  async listEvents(params?: EventParams): Promise<EventResult> {
    const queryParams = new URLSearchParams();
    if (params?.since) queryParams.set('since', params.since);
    if (params?.streamPosition) queryParams.set('streamPosition', params.streamPosition);
    if (params?.maxCount) queryParams.set('maxCount', String(params.maxCount));
    if (params?.numericDates !== undefined) queryParams.set('numericDates', String(params.numericDates));
    const query = queryParams.toString();
    return this.request<EventResult>(`/events${query ? `?${query}` : ''}`);
  }

  // ===========================================================================
  // Server Info
  // ===========================================================================

  async getServerInfo(): Promise<ServerInfo> {
    return this.request<ServerInfo>('/serverinfo');
  }

  // ===========================================================================
  // Helper Methods
  // ===========================================================================

  private mapListResponse<T>(response: SmartsheetListResponse<T>): PaginatedResponse<T> {
    return {
      data: response.data || [],
      pageNumber: response.pageNumber || 1,
      pageSize: response.pageSize || 100,
      totalCount: response.totalCount || 0,
      totalPages: response.totalPages || 1,
    };
  }
}

// =============================================================================
// Response Types
// =============================================================================

interface SmartsheetListResponse<T> {
  data?: T[];
  pageNumber?: number;
  pageSize?: number;
  totalCount?: number;
  totalPages?: number;
}

// =============================================================================
// Factory Function
// =============================================================================

export function createSmartsheetClient(credentials: TenantCredentials): SmartsheetClient {
  return new SmartsheetClientImpl(credentials);
}
