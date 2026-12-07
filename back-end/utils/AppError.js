// Operational error: safe to show its message to the client.
export default class AppError extends Error {
  constructor(message, statusCode = 500, extra = {}) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    this.extra = extra;
  }
}
