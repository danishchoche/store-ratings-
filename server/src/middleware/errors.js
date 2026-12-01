export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export function handleError(error, _request, response, _next) {
  if (error instanceof HttpError) {
    return response.status(error.status).json({ error: error.message });
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' });
  }

  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body is too large.' });
  }

  if (error.type === 'charset.unsupported' || error.type === 'encoding.unsupported') {
    return response.status(415).json({ error: 'Use a supported JSON charset and content encoding.' });
  }

  if (error.code === '23505') {
    const message = error.constraint === 'users_email_unique'
      ? 'An account with that email already exists.'
      : 'That owner is already assigned to a store.';
    return response.status(409).json({ error: message });
  }

  console.error('Request failed:', error.message);
  return response.status(500).json({ error: 'Something went wrong.' });
}
