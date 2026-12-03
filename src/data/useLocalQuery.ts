import { liveQuery } from 'dexie';
import { useEffect, useState } from 'react';

export type QueryState<T> =
  { status: 'loading' } | { status: 'ready'; value: T } | { status: 'error' };

export function useLocalQuery<T>(query: () => Promise<T>) {
  const [result, setResult] = useState<QueryState<T>>({ status: 'loading' });

  useEffect(() => {
    const subscription = liveQuery(query).subscribe({
      next: (value) => setResult({ status: 'ready', value }),
      error: () => setResult({ status: 'error' }),
    });
    return () => subscription.unsubscribe();
  }, [query]);

  return result;
}
