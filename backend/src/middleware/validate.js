export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

/**
 * Format Zod validation errors into a flat field -> message map.
 */
function formatZodErrors(zodError) {
  const fieldErrors = {};
  for (const issue of zodError.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

/**
 * Validate req[source] against a Zod schema and store parsed result on req.validated[source].
 */
export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      return next(
        new AppError('Validation failed', 400, formatZodErrors(result.error))
      );
    }
    req.validated = req.validated || {};
    req.validated[source] = result.data;
    return next();
  };
}
