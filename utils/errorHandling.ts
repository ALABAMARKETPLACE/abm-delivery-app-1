export class APIError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public data?: any
  ) {
    super(message);
  }
}

export function handleAPIError(error: any): APIError {
  if (error?.statusCode) {
    return new APIError(
      error.statusCode,
      error.message || "An error occurred",
      error.data
    );
  }

  if (error?.response?.status) {
    return new APIError(
      error.response.status,
      error.response.data?.message || "Request failed",
      error.response.data
    );
  }

  if (error instanceof Error) {
    return new APIError(500, error.message);
  }

  return new APIError(500, "An unexpected error occurred");
}

export function retryAsync<T>(
  fn: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  return fn().catch((error) => {
    if (retries <= 0) throw error;
    return new Promise((resolve) => {
      setTimeout(() => resolve(retryAsync(fn, retries - 1, delay)), delay);
    });
  });
}

export async function debounce<T>(
  fn: (...args: any[]) => Promise<T>,
  wait: number
): Promise<T | undefined> {
  let timeoutId: NodeJS.Timeout;
  return new Promise((resolve) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => resolve(fn()), wait) as any as NodeJS.Timeout;
  });
}

export function throttle<T extends (...args: any[]) => any>(
  fn: T,
  limit: number
) {
  let inThrottle: boolean;
  return function (this: any, ...args: Parameters<T>) {
    if (!inThrottle) {
      fn.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
}
