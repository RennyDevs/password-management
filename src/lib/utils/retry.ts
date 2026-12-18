/**
 * Ejecuta una función async con reintentos y backoff exponencial.
 *
 * Útil para operaciones de red que pueden fallar de forma transitoria
 * (ej. errores de CORS, tiempo de espera, caídas momentáneas del servidor).
 *
 * @param fn        Función async a ejecutar.
 * @param maxAttempts Número máximo de intentos (default 3).
 * @param baseDelay   Retraso base en ms (se duplica en cada intento).
 * @param shouldRetry Predicado opcional para decidir si reintentar según el error.
 * @returns El resultado de la función.
 * @throws El último error si se agotan los intentos.
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  { maxAttempts = 3, baseDelay = 1000, shouldRetry }: {
    maxAttempts?: number;
    baseDelay?: number;
    shouldRetry?: (err: unknown) => boolean;
  } = {}
): Promise<T> {
  let lastError: unknown;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;

      // Si no queda ningún intento, lanzar el error
      if (attempt === maxAttempts) break;

      // Si hay un predicado personalizado, respetarlo
      if (shouldRetry && !shouldRetry(err)) break;

      // Retraso exponencial: 1s, 2s, 4s, ...
      const delay = baseDelay * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }

  throw lastError;
}

/**
 * Predicado para decidir si reintentar una petición de Supabase.
 * Reintenta en errores de red (CORS, timeout, 5xx, etc.)
 * pero NO en errores de autenticación o validación (4xx).
 */
export function isSupabaseRetryable(err: unknown): boolean {
  if (err instanceof TypeError && err.message.includes('fetch')) {
    // Errores de red: CORS, DNS, timeout, conexión rechazada
    return true;
  }

  const msg = err instanceof Error ? err.message : String(err);

  // CORS explícito
  if (/cors|cross.origin/i.test(msg)) return true;

  // Errores de red genéricos de Supabase
  if (/network|fetch|failed to fetch/i.test(msg)) return true;

  // 5xx del servidor
  if (/5\d\d/.test(msg)) return true;

  // 401, 403, 404, 409 no son retryables
  return false;
}
