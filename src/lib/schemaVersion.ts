// Every worker payload carries schema_version (conventions.md). The app refuses a major
// version it doesn't know and shows "update the app", instead of drawing garbage.
export const SCHEMA_VERSION = 1;

export const canRead = (payload: unknown): boolean =>
  typeof payload === 'object' &&
  payload !== null &&
  (payload as { schema_version?: unknown }).schema_version === SCHEMA_VERSION;
