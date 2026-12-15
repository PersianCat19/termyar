export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  static unauthorized(message = 'احراز هویت لازم است'): ApiError {
    return new ApiError(401, message);
  }

  static forbidden(message = 'دسترسی مجاز نیست'): ApiError {
    return new ApiError(403, message);
  }

  static notFound(message = 'یافت نشد'): ApiError {
    return new ApiError(404, message);
  }
}
