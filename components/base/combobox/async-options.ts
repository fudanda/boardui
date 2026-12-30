export type AsyncOption = { id: string; label: string; description?: string; disabled?: boolean };
export type OptionPage<T extends AsyncOption> = { items: readonly T[]; hasMore: boolean };
export type LoadOptions<T extends AsyncOption> = (request: {
  query: string; page: number; signal: AbortSignal;
}) => Promise<OptionPage<T>>;

export function mergeOptions<T extends AsyncOption>(previous: readonly T[], page: readonly T[]) {
  const result = new Map(previous.map(item => [item.id, item]));
  for (const item of page) result.set(item.id, item);
  return [...result.values()];
}

export async function loadPage<T extends AsyncOption>(load: LoadOptions<T>, signal: AbortSignal, query: string,
  page: number, previous: readonly T[]) {
  signal.throwIfAborted();
  const result = await load({ query, page, signal });
  // The host may not support cancellation. Reject late responses even then.
  signal.throwIfAborted();
  return { items: mergeOptions(page === 1 ? [] : previous, result.items), hasMore: result.hasMore };
}
