/**
 * Error Handling Utilities
 *
 * Custom error classes and error handling helpers for Smartsheet API.
 */

/**
 * Base Smartsheet API error
 */
export class SmartsheetApiError extends Error {
  public statusCode?: number;
  public code: string;
  public errorCode?: number;
  public retryable: boolean;

  constructor(message: string, statusCode?: number, errorCode?: number, retryable = false) {
    super(message);
    this.name = 'SmartsheetApiError';
    this.statusCode = statusCode;
    this.errorCode = errorCode;
    this.code = errorCode ? `SMARTSHEET_${errorCode}` : 'SMARTSHEET_ERROR';
    this.retryable = retryable;
  }
}

/**
 * Rate limit exceeded error
 * Smartsheet rate limit: 300 requests per minute per access token
 */
export class RateLimitError extends SmartsheetApiError {
  public retryAfterSeconds: number;

  constructor(message: string, retryAfterSeconds: number) {
    super(message, 429, undefined, true);
    this.name = 'RateLimitError';
    this.code = 'RATE_LIMIT_EXCEEDED';
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

/**
 * Authentication error
 */
export class AuthenticationError extends SmartsheetApiError {
  constructor(message: string) {
    super(message, 401, undefined, false);
    this.name = 'AuthenticationError';
    this.code = 'AUTHENTICATION_FAILED';
  }
}

/**
 * Not found error
 */
export class NotFoundError extends SmartsheetApiError {
  constructor(entityType: string, id: string | number) {
    super(`${entityType} with ID '${id}' not found`, 404, undefined, false);
    this.name = 'NotFoundError';
    this.code = 'NOT_FOUND';
  }
}

/**
 * Validation error
 */
export class ValidationError extends SmartsheetApiError {
  public details: Record<string, string[]>;

  constructor(message: string, details: Record<string, string[]> = {}) {
    super(message, 400, undefined, false);
    this.name = 'ValidationError';
    this.code = 'VALIDATION_ERROR';
    this.details = details;
  }
}

/**
 * Check if an error is retryable
 */
export function isRetryableError(error: unknown): boolean {
  if (error instanceof SmartsheetApiError) {
    return error.retryable;
  }
  if (error instanceof Error) {
    return (
      error.message.includes('network') ||
      error.message.includes('timeout') ||
      error.message.includes('ECONNRESET')
    );
  }
  return false;
}

/**
 * Format an error for logging
 */
export function formatErrorForLogging(error: unknown): Record<string, unknown> {
  if (error instanceof SmartsheetApiError) {
    return {
      name: error.name,
      message: error.message,
      code: error.code,
      statusCode: error.statusCode,
      errorCode: error.errorCode,
      retryable: error.retryable,
      ...(error instanceof RateLimitError && { retryAfterSeconds: error.retryAfterSeconds }),
      ...(error instanceof ValidationError && { details: error.details }),
    };
  }
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return { error: String(error) };
}
