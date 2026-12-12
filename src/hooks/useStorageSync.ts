import { useEffect } from 'react';
import { STORAGE_NAMESPACE } from '@/constants';
import { useEntryStore, useSettingsStore } from '@/store';

/**
 * Re-reads the diary when another tab writes it.
 *
 * The `storage` event fires only in the tabs that did not write, and both refreshes only
 * read, so there is no feedback loop. Without this a second tab keeps showing stale
 * entries and settings until it happens to reload, even though its own writes are
 * already conflict-guarded.
 */
export function useStorageSync(): void {
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      // A null key means another tab called localStorage.clear().
      if (event.key !== null && !event.key.startsWith(`${STORAGE_NAMESPACE}:`)) return;
      useEntryStore.getState().refresh();
      useSettingsStore.getState().refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);
}
