export function errorHandler(err, _req, res, _next) {
  if (res.headersSent) {
    if (!res.writableEnded) res.end();
    return;
  }
  console.error('[ADITYA server error]', err?.message || 'Unknown error');
  res.status(500).json({ error: 'An internal server error occurred. Please try again.' });
}
