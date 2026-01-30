/**
 * Pagination Utilities
 *
 * Helpers for handling pagination with Smartsheet API.
 * Smartsheet uses page-based pagination with pageNumber, pageSize, totalCount, totalPages.
 */

import type { PaginatedResponse, PaginationParams } from '../types/entities.js';

/**
 * Default pagination settings
 */
export const PAGINATION_DEFAULTS = {
  pageSize: 100,
  maxPageSize: 500,
} as const;

/**
 * Normalize pagination parameters
 */
export function normalizePaginationParams(
  params?: PaginationParams,
  maxPageSize = PAGINATION_DEFAULTS.maxPageSize
): Required<Pick<PaginationParams, 'pageSize'>> & Omit<PaginationParams, 'pageSize'> {
  return {
    pageSize: Math.min(params?.pageSize || PAGINATION_DEFAULTS.pageSize, maxPageSize),
    page: params?.page,
    includeAll: params?.includeAll,
  };
}

/**
 * Create an empty paginated response
 */
export function emptyPaginatedResponse<T>(): PaginatedResponse<T> {
  return {
    data: [],
    pageNumber: 1,
    pageSize: PAGINATION_DEFAULTS.pageSize,
    totalCount: 0,
    totalPages: 0,
  };
}

/**
 * Create a paginated response from an array
 */
export function createPaginatedResponse<T>(
  data: T[],
  options: {
    pageNumber?: number;
    pageSize?: number;
    totalCount?: number;
    totalPages?: number;
  } = {}
): PaginatedResponse<T> {
  const pageSize = options.pageSize || PAGINATION_DEFAULTS.pageSize;
  const totalCount = options.totalCount ?? data.length;
  return {
    data,
    pageNumber: options.pageNumber || 1,
    pageSize,
    totalCount,
    totalPages: options.totalPages ?? Math.ceil(totalCount / pageSize),
  };
}

/**
 * Calculate if there are more pages
 */
export function hasMorePages(pageNumber: number, totalPages: number): boolean {
  return pageNumber < totalPages;
}

/**
 * Get next page number
 */
export function getNextPage(pageNumber: number, totalPages: number): number | undefined {
  return pageNumber < totalPages ? pageNumber + 1 : undefined;
}

/**
 * Get previous page number
 */
export function getPreviousPage(pageNumber: number): number | undefined {
  return pageNumber > 1 ? pageNumber - 1 : undefined;
}
