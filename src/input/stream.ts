import type { ParseResult, ValidationError } from "./types.ts";

export async function* chunkStream<T>(
  chunks: readonly T[],
): AsyncGenerator<T, void, unknown> {
  for (const chunk of chunks) {
    yield chunk;
  }
}

export async function collectStream<T>(
  stream: AsyncIterable<T>,
): Promise<T[]> {
  const result: T[] = [];
  for await (const item of stream) {
    result.push(item);
  }
  return result;
}

export interface StreamParseOptions {
  signal?: AbortSignal;
}

export interface StreamParseResult<T> {
  results: T[];
  errors: { index: number; errors: ValidationError[] }[];
}

export async function parseStream<T>(
  stream: AsyncIterable<string>,
  parser: (text: string) => ParseResult<T>,
  options: StreamParseOptions = {},
): Promise<StreamParseResult<T>> {
  const results: T[] = [];
  const errors: { index: number; errors: ValidationError[] }[] = [];
  let index = 0;

  for await (const text of stream) {
    if (options.signal?.aborted) {
      break;
    }
    const parsed = parser(text);
    if (parsed.ok) {
      results.push(parsed.value);
    } else {
      errors.push({ index, errors: parsed.errors });
    }
    index += 1;
  }

  return { results, errors };
}

export function createDebounceValidator<T>(
  validate: (value: T) => Promise<ValidationError[]>,
  delayMs: number,
) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let latestValue: T | null = null;
  let latestResolve: ((errors: ValidationError[]) => void) | null = null;
  let latestReject: ((error: unknown) => void) | null = null;
  let generation = 0;

  const cancel = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    if (latestReject) {
      latestReject(new Error("debounced validation cancelled"));
      latestReject = null;
      latestResolve = null;
    }
    latestValue = null;
  };

  const validateValue = (value: T): Promise<ValidationError[]> => {
    const currentGeneration = ++generation;
    return new Promise((resolve, reject) => {
      latestResolve = resolve;
      latestReject = reject;
      latestValue = value;

      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(async () => {
        if (currentGeneration !== generation) return;
        timer = null;
        const valueToValidate = latestValue;
        latestValue = null;
        latestResolve = null;
        latestReject = null;
        try {
          const errors = await validate(valueToValidate as T);
          resolve(errors);
        } catch (error) {
          reject(error);
        }
      }, delayMs);
    });
  };

  return { validate: validateValue, cancel };
}
