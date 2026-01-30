/**
 * Smartsheet Entity Types
 *
 * Type definitions for Smartsheet API entities.
 * Based on Smartsheet API 2.0 specification.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return per page (default: 100, max: 500) */
  pageSize?: number;
  /** Page number for pagination (1-indexed) */
  page?: number;
  /** Include all results (ignore pagination) */
  includeAll?: boolean;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  data: T[];
  /** Page number */
  pageNumber: number;
  /** Page size */
  pageSize: number;
  /** Total count of items */
  totalCount: number;
  /** Total pages available */
  totalPages: number;
}

// =============================================================================
// Common Types
// =============================================================================

export type ResponseFormat = 'json' | 'markdown';

export type AccessLevel =
  | 'VIEWER'
  | 'COMMENTER'
  | 'EDITOR'
  | 'EDITOR_SHARE'
  | 'ADMIN'
  | 'OWNER';

export type ColumnType =
  | 'TEXT_NUMBER'
  | 'DATE'
  | 'DATETIME'
  | 'CONTACT_LIST'
  | 'CHECKBOX'
  | 'PICKLIST'
  | 'MULTI_PICKLIST'
  | 'DURATION'
  | 'PREDECESSOR'
  | 'ABSTRACT_DATETIME'
  | 'MULTI_CONTACT_LIST';

export type SystemColumnType =
  | 'AUTO_NUMBER'
  | 'CREATED_BY'
  | 'CREATED_DATE'
  | 'MODIFIED_BY'
  | 'MODIFIED_DATE';

// =============================================================================
// User
// =============================================================================

export interface User {
  id: number;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  admin?: boolean;
  licensedSheetCreator?: boolean;
  groupAdmin?: boolean;
  resourceViewer?: boolean;
  status?: 'ACTIVE' | 'PENDING' | 'DECLINED' | 'DEACTIVATED';
  sheetCount?: number;
  lastLogin?: string;
  customWelcomeScreenViewed?: string;
}

export interface UserProfile extends User {
  account?: {
    id: number;
    name: string;
  };
  profileImage?: {
    imageId: string;
    height: number;
    width: number;
  };
  title?: string;
  department?: string;
  company?: string;
  workPhone?: string;
  mobilePhone?: string;
  role?: string;
  locale?: string;
  timeZone?: string;
}

// =============================================================================
// Sheet
// =============================================================================

export interface Sheet {
  id: number;
  name: string;
  accessLevel?: AccessLevel;
  permalink?: string;
  createdAt?: string;
  modifiedAt?: string;
  version?: number;
  totalRowCount?: number;
  columns?: Column[];
  rows?: Row[];
  effectiveAttachmentOptions?: string[];
  ganttEnabled?: boolean;
  dependenciesEnabled?: boolean;
  resourceManagementEnabled?: boolean;
  resourceManagementType?: string;
  cellImageUploadEnabled?: boolean;
  favorite?: boolean;
  showParentRowsForFilters?: boolean;
  owner?: string;
  ownerId?: number;
  source?: SheetSource;
  userSettings?: SheetUserSettings;
  projectSettings?: ProjectSettings;
  workspace?: { id: number; name: string };
}

export interface SheetSource {
  id: number;
  type: 'sheet' | 'report' | 'template';
}

export interface SheetUserSettings {
  criticalPathEnabled?: boolean;
  displaySummaryTasks?: boolean;
}

export interface ProjectSettings {
  workingDays?: string[];
  nonWorkingDays?: string[];
  lengthOfDay?: number;
}

export interface SheetSummary {
  id: number;
  name: string;
  accessLevel?: AccessLevel;
  permalink?: string;
  createdAt?: string;
  modifiedAt?: string;
}

// =============================================================================
// Column
// =============================================================================

export interface Column {
  id: number;
  index: number;
  title: string;
  type: ColumnType;
  primary?: boolean;
  validation?: boolean;
  width?: number;
  version?: number;
  options?: string[];
  symbol?: string;
  systemColumnType?: SystemColumnType;
  autoNumberFormat?: AutoNumberFormat;
  tags?: string[];
  formula?: string;
  hidden?: boolean;
  locked?: boolean;
  lockedForUser?: boolean;
  contactOptions?: ContactOption[];
  description?: string;
}

export interface AutoNumberFormat {
  prefix?: string;
  suffix?: string;
  fill?: string;
  startingNumber?: number;
}

export interface ContactOption {
  name: string;
  email: string;
}

export interface ColumnCreateInput {
  title: string;
  type: ColumnType;
  index?: number;
  primary?: boolean;
  options?: string[];
  symbol?: string;
  systemColumnType?: SystemColumnType;
  autoNumberFormat?: AutoNumberFormat;
  width?: number;
  formula?: string;
  hidden?: boolean;
  validation?: boolean;
  description?: string;
}

export interface ColumnUpdateInput {
  title?: string;
  type?: ColumnType;
  index?: number;
  options?: string[];
  symbol?: string;
  width?: number;
  formula?: string;
  hidden?: boolean;
  validation?: boolean;
  description?: string;
}

// =============================================================================
// Row
// =============================================================================

export interface Row {
  id: number;
  sheetId?: number;
  rowNumber?: number;
  version?: number;
  filteredOut?: boolean;
  inCriticalPath?: boolean;
  locked?: boolean;
  lockedForUser?: boolean;
  expanded?: boolean;
  accessLevel?: AccessLevel;
  format?: string;
  conditionalFormat?: string;
  cells?: Cell[];
  columns?: Column[];
  createdAt?: string;
  createdBy?: User;
  modifiedAt?: string;
  modifiedBy?: User;
  parentId?: number;
  siblingId?: number;
  permalink?: string;
  attachments?: Attachment[];
  discussions?: Discussion[];
}

export interface RowLocation {
  toTop?: boolean;
  toBottom?: boolean;
  parentId?: number;
  siblingId?: number;
  above?: boolean;
  indent?: number;
  outdent?: number;
}

export interface RowCreateInput extends RowLocation {
  cells?: CellInput[];
  locked?: boolean;
  expanded?: boolean;
  format?: string;
}

export interface RowUpdateInput {
  id: number;
  cells?: CellInput[];
  locked?: boolean;
  expanded?: boolean;
  format?: string;
  toTop?: boolean;
  toBottom?: boolean;
  parentId?: number;
  siblingId?: number;
  above?: boolean;
  indent?: number;
  outdent?: number;
}

// =============================================================================
// Cell
// =============================================================================

export interface Cell {
  columnId: number;
  value?: CellValue;
  displayValue?: string;
  formula?: string;
  hyperlink?: Hyperlink;
  image?: CellImage;
  linkInFromCell?: CellLink;
  linksOutToCells?: CellLink[];
  objectValue?: ObjectValue;
  overrideValidation?: boolean;
  strict?: boolean;
  format?: string;
  conditionalFormat?: string;
}

export type CellValue = string | number | boolean | null;

export interface CellInput {
  columnId: number;
  value?: CellValue;
  formula?: string;
  hyperlink?: Hyperlink;
  linkInFromCell?: CellLinkInput;
  objectValue?: ObjectValue;
  overrideValidation?: boolean;
  strict?: boolean;
  format?: string;
}

export interface Hyperlink {
  url?: string;
  sheetId?: number;
  reportId?: number;
  sightId?: number;
}

export interface CellImage {
  id: string;
  height: number;
  width: number;
  altText?: string;
}

export interface CellLink {
  sheetId: number;
  sheetName?: string;
  columnId: number;
  rowId: number;
  status: 'OK' | 'BROKEN' | 'INACCESSIBLE' | 'DISABLED' | 'NOT_SHARED' | 'BLOCKED' | 'CIRCULAR';
}

export interface CellLinkInput {
  sheetId: number;
  columnId: number;
  rowId: number;
}

export interface ObjectValue {
  objectType: string;
  [key: string]: unknown;
}

// =============================================================================
// Workspace
// =============================================================================

export interface Workspace {
  id: number;
  name: string;
  accessLevel?: AccessLevel;
  permalink?: string;
  favorite?: boolean;
  sheets?: SheetSummary[];
  folders?: Folder[];
  reports?: ReportSummary[];
  templates?: Template[];
  sights?: DashboardSummary[];
}

// =============================================================================
// Folder
// =============================================================================

export interface Folder {
  id: number;
  name: string;
  permalink?: string;
  favorite?: boolean;
  sheets?: SheetSummary[];
  folders?: Folder[];
  reports?: ReportSummary[];
  templates?: Template[];
  sights?: DashboardSummary[];
}

// =============================================================================
// Report
// =============================================================================

export interface Report {
  id: number;
  name: string;
  accessLevel?: AccessLevel;
  permalink?: string;
  createdAt?: string;
  modifiedAt?: string;
  columns?: Column[];
  rows?: Row[];
  totalRowCount?: number;
  sourceSheets?: SheetSummary[];
  scope?: ReportScope;
  favorite?: boolean;
}

export interface ReportSummary {
  id: number;
  name: string;
  accessLevel?: AccessLevel;
  permalink?: string;
}

export interface ReportScope {
  sheets?: SheetSummary[];
  workspaces?: { id: number; name: string }[];
}

// =============================================================================
// Dashboard (Sight)
// =============================================================================

export interface Dashboard {
  id: number;
  name: string;
  accessLevel?: AccessLevel;
  permalink?: string;
  createdAt?: string;
  modifiedAt?: string;
  backgroundColor?: string;
  columnCount?: number;
  widgets?: Widget[];
  favorite?: boolean;
  source?: { id: number; type: string };
  workspace?: { id: number; name: string };
}

export interface DashboardSummary {
  id: number;
  name: string;
  accessLevel?: AccessLevel;
  permalink?: string;
  favorite?: boolean;
}

export interface Widget {
  id: number;
  type: string;
  title?: string;
  showTitle?: boolean;
  showTitleIcon?: boolean;
  titleFormat?: string;
  xPosition?: number;
  yPosition?: number;
  width?: number;
  height?: number;
  version?: number;
  contents?: WidgetContents;
}

export interface WidgetContents {
  type: string;
  cellData?: CellDataItem[];
  hyperlink?: Hyperlink;
  shortcutData?: ShortcutDataItem[];
  htmlContent?: string;
  reportId?: number;
  sheetId?: number;
  [key: string]: unknown;
}

export interface CellDataItem {
  columnId: number;
  rowId: number;
  sheetId: number;
  objectValue?: ObjectValue;
  dataSource?: string;
}

export interface ShortcutDataItem {
  hyperlink: Hyperlink;
  label?: string;
  labelFormat?: string;
}

// =============================================================================
// Attachment
// =============================================================================

export interface Attachment {
  id: number;
  name: string;
  attachmentType:
    | 'FILE'
    | 'BOX_COM'
    | 'DROPBOX'
    | 'EGNYTE'
    | 'EVERNOTE'
    | 'GOOGLE_DRIVE'
    | 'LINK'
    | 'ONEDRIVE';
  mimeType?: string;
  parentId?: number;
  parentType?: 'SHEET' | 'ROW' | 'COMMENT';
  createdAt?: string;
  createdBy?: User;
  sizeInKb?: number;
  url?: string;
  urlExpiresInMillis?: number;
  attachmentSubType?: string;
  description?: string;
}

export interface AttachmentCreateInput {
  name: string;
  url?: string;
  attachmentType?: string;
  attachmentSubType?: string;
  description?: string;
}

// =============================================================================
// Discussion & Comment
// =============================================================================

export interface Discussion {
  id: number;
  title?: string;
  parentId?: number;
  parentType?: 'SHEET' | 'ROW';
  accessLevel?: AccessLevel;
  lastCommentedAt?: string;
  lastCommentedUser?: User;
  commentCount?: number;
  comments?: Comment[];
  readOnly?: boolean;
  createdBy?: User;
}

export interface Comment {
  id: number;
  discussionId?: number;
  text: string;
  createdAt?: string;
  createdBy?: User;
  modifiedAt?: string;
  attachments?: Attachment[];
}

export interface CommentCreateInput {
  text: string;
}

// =============================================================================
// Group
// =============================================================================

export interface Group {
  id: number;
  name: string;
  description?: string;
  owner?: string;
  ownerId?: number;
  createdAt?: string;
  modifiedAt?: string;
  members?: GroupMember[];
}

export interface GroupMember {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  name?: string;
}

// =============================================================================
// Sharing
// =============================================================================

export interface Share {
  id: string;
  type: 'USER' | 'GROUP';
  userId?: number;
  groupId?: number;
  email?: string;
  name?: string;
  accessLevel: AccessLevel;
  scope?: 'WORKSPACE' | 'ITEM';
  createdAt?: string;
  modifiedAt?: string;
  subject?: string;
  message?: string;
  ccMe?: boolean;
}

export interface ShareCreateInput {
  email?: string;
  groupId?: number;
  accessLevel: AccessLevel;
  subject?: string;
  message?: string;
  ccMe?: boolean;
}

// =============================================================================
// Webhook
// =============================================================================

export interface Webhook {
  id: number;
  name: string;
  apiClientId?: string;
  apiClientName?: string;
  scope: 'sheet' | 'workspace';
  scopeObjectId: number;
  events: string[];
  callbackUrl: string;
  sharedSecret?: string;
  enabled: boolean;
  status: 'ENABLED' | 'DISABLED_BY_OWNER' | 'DISABLED_ADMINISTRATIVE' | 'DISABLED_CALLBACK_FAILED' | 'DISABLED_SCOPE_INACCESSIBLE' | 'DISABLED_VERIFICATION_FAILED' | 'NEW_NOT_VERIFIED';
  version: number;
  subscope?: WebhookSubscope;
  createdAt?: string;
  modifiedAt?: string;
  disabledDetails?: string;
  stats?: WebhookStats;
}

export interface WebhookSubscope {
  columnIds?: number[];
}

export interface WebhookStats {
  lastCallbackAttempt?: string;
  lastCallbackAttemptRetryCount?: number;
  lastSuccessfulCallback?: string;
}

export interface WebhookCreateInput {
  name: string;
  callbackUrl: string;
  scope: 'sheet' | 'workspace';
  scopeObjectId: number;
  events: string[];
  version: number;
  subscope?: WebhookSubscope;
}

export interface WebhookUpdateInput {
  enabled?: boolean;
  callbackUrl?: string;
  events?: string[];
  subscope?: WebhookSubscope;
}

// =============================================================================
// Template
// =============================================================================

export interface Template {
  id: number;
  name: string;
  description?: string;
  accessLevel?: AccessLevel;
  type: 'sheet' | 'report';
  blank?: boolean;
  globalTemplate?: string;
  image?: string;
  largeImage?: string;
  categories?: string[];
  locales?: string[];
  tags?: string[];
}

// =============================================================================
// Search
// =============================================================================

export interface SearchResult {
  results: SearchResultItem[];
  totalCount: number;
}

export interface SearchResultItem {
  contextData?: string[];
  objectId: number;
  objectType: 'row' | 'sheet' | 'report' | 'folder' | 'workspace' | 'sight' | 'template' | 'discussion' | 'attachment';
  parentObjectId?: number;
  parentObjectName?: string;
  parentObjectType?: string;
  text?: string;
  favorite?: boolean;
}

// =============================================================================
// Favorites
// =============================================================================

export interface Favorite {
  type: 'sheet' | 'folder' | 'report' | 'template' | 'sight' | 'workspace';
  objectId: number;
}

// =============================================================================
// Home (Folders and Items)
// =============================================================================

export interface Home {
  sheets?: SheetSummary[];
  folders?: Folder[];
  reports?: ReportSummary[];
  templates?: Template[];
  sights?: DashboardSummary[];
  workspaces?: Workspace[];
}

// =============================================================================
// Contact (Smartsheet Contact)
// =============================================================================

export interface SmartsheetContact {
  id: string;
  name?: string;
  email: string;
}

// =============================================================================
// Cross-sheet Reference
// =============================================================================

export interface CrossSheetReference {
  id: number;
  name: string;
  sourceSheetId: number;
  startRowId?: number;
  endRowId?: number;
  startColumnId?: number;
  endColumnId?: number;
  status: 'OK' | 'BLOCKED' | 'BROKEN' | 'CIRCULAR' | 'DISABLED' | 'INVALID' | 'NOT_SHARED';
}

export interface CrossSheetReferenceCreateInput {
  name: string;
  sourceSheetId: number;
  startRowId?: number;
  endRowId?: number;
  startColumnId?: number;
  endColumnId?: number;
}

// =============================================================================
// Cell History
// =============================================================================

export interface CellHistory {
  columnId: number;
  rowId: number;
  columnType: ColumnType;
  displayValue?: string;
  value?: CellValue;
  modifiedAt?: string;
  modifiedBy?: User;
}

// =============================================================================
// Automation Rule
// =============================================================================

export interface AutomationRule {
  id: number;
  name: string;
  enabled: boolean;
  createdAt?: string;
  createdBy?: User;
  modifiedAt?: string;
  modifiedBy?: User;
  userCanModify?: boolean;
  action?: AutomationAction;
}

export interface AutomationAction {
  type: string;
  frequency?: string;
  recipients?: AutomationRecipient[];
  message?: string;
  includeAllColumns?: boolean;
  includeAttachments?: boolean;
  includeDiscussions?: boolean;
  notifyAllSharedUsers?: boolean;
}

export interface AutomationRecipient {
  email?: string;
  groupId?: number;
}

// =============================================================================
// Update Request
// =============================================================================

export interface UpdateRequest {
  id: number;
  sheetId?: number;
  rowIds?: number[];
  columnIds?: number[];
  includeAttachments?: boolean;
  includeDiscussions?: boolean;
  sentBy?: User;
  sentTo?: User;
  subject?: string;
  message?: string;
  schedule?: UpdateRequestSchedule;
  createdAt?: string;
  modifiedAt?: string;
}

export interface UpdateRequestSchedule {
  type: 'ONCE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  startAt?: string;
  endAt?: string;
  dayOfWeek?: string;
  dayOfMonth?: number;
  repeatEvery?: number;
  lastSentAt?: string;
  nextSendAt?: string;
}

export interface UpdateRequestCreateInput {
  rowIds: number[];
  columnIds?: number[];
  includeAttachments?: boolean;
  includeDiscussions?: boolean;
  sendTo: { email: string }[];
  subject?: string;
  message?: string;
  ccMe?: boolean;
  schedule?: UpdateRequestSchedule;
}

// =============================================================================
// Server Info
// =============================================================================

export interface ServerInfo {
  supportedLocales?: string[];
  formats?: {
    currency?: string[];
    dateFormat?: string[];
    decimalSymbol?: string[];
    numberFormat?: string[];
    thousandsSeparator?: string[];
  };
}

// =============================================================================
// Events
// =============================================================================

export interface EventResult {
  moreAvailable: boolean;
  nextStreamPosition?: string;
  data: Event[];
}

export interface Event {
  eventId: string;
  objectType: string;
  action: string;
  objectId: number;
  eventTimestamp: string;
  userId: number;
  requestUserId?: number;
  accessTokenName?: string;
  source?: string;
  additionalDetails?: Record<string, unknown>;
}

// =============================================================================
// Sheet Publish Status
// =============================================================================

export interface SheetPublish {
  readOnlyLiteEnabled?: boolean;
  readOnlyFullEnabled?: boolean;
  readWriteEnabled?: boolean;
  icalEnabled?: boolean;
  readOnlyLiteUrl?: string;
  readOnlyFullUrl?: string;
  readWriteUrl?: string;
  icalUrl?: string;
  readOnlyLiteSslUrl?: string;
  readOnlyFullSslUrl?: string;
  readWriteSslUrl?: string;
}

export interface SheetPublishInput {
  readOnlyLiteEnabled?: boolean;
  readOnlyFullEnabled?: boolean;
  readWriteEnabled?: boolean;
  icalEnabled?: boolean;
}

// =============================================================================
// Report Publish Status
// =============================================================================

export interface ReportPublish {
  readOnlyFullEnabled?: boolean;
  readOnlyFullUrl?: string;
  readOnlyFullAccessibleBy?: string;
  readOnlyFullSslUrl?: string;
}

export interface ReportPublishInput {
  readOnlyFullEnabled: boolean;
  readOnlyFullAccessibleBy?: 'ALL' | 'ORG';
}

// =============================================================================
// Alternate Email
// =============================================================================

export interface AlternateEmail {
  id: number;
  email: string;
  confirmed: boolean;
}
