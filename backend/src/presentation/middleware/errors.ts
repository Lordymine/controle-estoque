/**
 * Error Handling Middleware
 *
 * Provides centralized error handling for the Fastify server.
 * Handles validation errors, not found errors, and general server errors.
 * Ensures consistent error response format across all API endpoints.
 *
 * Error Responses:
 * - 400: Validation errors (Zod schema validation failures)
 * - 404: Route not found
 * - 500: Internal server errors
 *
 * @module middleware/errors
 */

import { FastifyError, FastifyRequest, FastifyReply } from 'fastify';

/**
 * Validation error details
 *
 * Used to format Zod validation errors into a consistent response structure.
 */
interface ValidationError {
  path: string[];
  message: string;
  code: string;
}

/**
 * Standard error response format
 *
 * Ensures all errors returned by the API have a consistent structure.
 */
interface ErrorResponse {
  error: string;
  message?: string;
  details?: ValidationError[];
  statusCode: number;
  timestamp?: string;
}

/**
 * Global error handler middleware
 *
 * Catches all errors thrown during request handling and formats them
 * into consistent API responses. Handles Zod validation errors specially
 * to provide detailed validation feedback.
 *
 * **Validation Errors (400):**
 * - Extracts Zod validation details
 * - Returns field-level error messages
 * - Helps clients correct their input
 *
 * **HTTP Errors (4xx/5xx):**
 * - Preserves status code from error
 * - Returns error message
 * - Logs for debugging
 *
 * **Unexpected Errors (500):**
 * - Returns generic error message
 * - Logs full error details
 * - Hides sensitive information from clients
 *
 * @param error - The error thrown during request handling
 * @param request - Fastify request object
 * @param reply - Fastify reply object
 *
 * @example
 * ```typescript
 * server.setErrorHandler((error, request, reply) => {
 *   return errorHandler(error, request, reply);
 * });
 * ```
 */
export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
): void {
  // Log error for debugging
  request.log.error({
    error: error.message,
    stack: error.stack,
    url: request.url,
    method: request.method,
    statusCode: error.statusCode,
  }, 'Request error');

  // Handle validation errors (Zod)
  if (error.validation && error.validation.length > 0) {
    const validationErrors: ValidationError[] = error.validation.map((issue) => ({
      path: issue.path,
      message: issue.message || 'Validation failed',
      code: issue.code,
    }));

    const response: ErrorResponse = {
      error: 'Validation Error',
      message: 'Request validation failed. Please check your input.',
      details: validationErrors,
      statusCode: 400,
      timestamp: new Date().toISOString(),
    };

    reply.status(400).send(response);
    return;
  }

  // Handle HTTP errors (with status code)
  const statusCode = error.statusCode || 500;
  const response: ErrorResponse = {
    error: error.name || 'Error',
    message: error.message || 'An unexpected error occurred',
    statusCode,
    timestamp: new Date().toISOString(),
  };

  // Don't expose internal error details in production
  if (statusCode >= 500) {
    response.error = 'Internal Server Error';
    response.message = 'An unexpected error occurred. Please try again later.';
    // Remove sensitive details
    delete (response as any).stack;
  }

  reply.status(statusCode).send(response);
}

/**
 * Not found handler middleware
 *
 * Handles requests to undefined routes. Returns a 404 error with
 * details about which route was not found.
 *
 * **Response Format:**
 * - error: "Not Found"
 * - message: Includes the method and URL that was not found
 * - statusCode: 404
 * - timestamp: ISO 8601 timestamp
 *
 * @param request - Fastify request object
 * @param reply - Fastify reply object
 *
 * @example
 * ```typescript
 * server.setNotFoundHandler((request, reply) => {
 *   return notFoundHandler(request, reply);
 * });
 * ```
 */
export function notFoundHandler(
  request: FastifyRequest,
  reply: FastifyReply
): void {
  const response: ErrorResponse = {
    error: 'Not Found',
    message: `Route ${request.method} ${request.url} not found`,
    statusCode: 404,
    timestamp: new Date().toISOString(),
  };

  reply.status(404).send(response);
}

/**
 * Register all error handlers on the Fastify server
 *
 * Convenience function to register both error and not found handlers.
 * Use this in server setup for cleaner code.
 *
 * @param server - Fastify server instance
 *
 * @example
 * ```typescript
 * import { createServer } from 'fastify';
 * import { registerErrorHandlers } from '@/presentation/middleware/errors.js';
 *
 * const server = createServer();
 * registerErrorHandlers(server);
 * ```
 */
export function registerErrorHandlers(server: import('fastify').FastifyInstance): void {
  server.setErrorHandler((error, request, reply) => {
    return errorHandler(error, request, reply);
  });

  server.setNotFoundHandler((request, reply) => {
    return notFoundHandler(request, reply);
  });
}
