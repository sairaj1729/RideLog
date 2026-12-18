export class ApiError extends Error {
  constructor(statusCode, code, message, details = undefined) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(code = 'VALIDATION_ERROR', message = 'Invalid request.', details) {
    return new ApiError(400, code, message, details);
  }

  static unauthorized(code = 'AUTH_REQUIRED', message = 'Authentication is required.') {
    return new ApiError(401, code, message);
  }

  static forbidden(message = 'You do not have permission to perform this action.') {
    return new ApiError(403, 'FORBIDDEN', message);
  }

  static notFound(message = 'Resource not found.') {
    return new ApiError(404, 'NOT_FOUND', message);
  }

  static conflict(code = 'CONFLICT', message = 'Resource conflict.') {
    return new ApiError(409, code, message);
  }

  static internal(message = 'An unexpected server error occurred.') {
    return new ApiError(500, 'INTERNAL_ERROR', message);
  }
}
