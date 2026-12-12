import { useEffect } from 'react';
import { Button, toast } from '@/components/ui';
import { estimateUsage, hasPersistentStorage, requestPersistentStorage } from '@/lib/storage';
import { formatBytes } from '@/lib';
import { useEntryStore, useSettingsStore } from '@/store';
import { formatLongDate } from '@/utils';

/** Roughly the localStorage ceiling per origin; warn well before a save starts failing. */
const STORAGE_CEILING = 5 * 1024 * 1024;
const WARN_AT = 0.8;

/**
 * Backup status, the persistent-storage request and the near-limit warning.
 *
 * The request runs from the button, never on load: Firefox prompts the user, and Chrome
 * decides from usage, so a request without a user action is ignored or denied.
 */
export function StorageProtectionRow() {
  const settings = useSettingsStore((state) => state.settings);
  const update = useSettingsStore((state) => state.update);
  // Subscribed so the usage figure recomputes when an entry is added or removed.
  useEntryStore((state) => state.entries);
  const privacy = settings.privacy;
  const usage = estimateUsage();
  const nearLimit = usage >= STORAGE_CEILING * WARN_AT;

  // A grant made in an earlier session is not in the imported settings; sync it once.
  useEffect(() => {
    void hasPersistentStorage().then((granted) => {
      const current = useSettingsStore.getState().settings.privacy;
      if (granted !== current.storagePersisted) {
        useSettingsStore.getState().update({ privacy: { ...current, storagePersisted: granted } });
      }
    });
  }, []);

  const protect = async () => {
    const granted = await requestPersistentStorage();
    const current = useSettingsStore.getState().settings.privacy;
    update({ privacy: { ...current, storagePersisted: granted } });
    if (granted) toast.success('Your browser will keep the diary unless you clear it.');
    else toast.info('The browser did not grant persistent storage. Keep a recent backup.');
  };

  return (
    <div className="flex flex-col gap-2 rounded-md border border-primary-200 p-3 dark:border-primary-700">
      <p className="font-body text-xs text-primary-500 dark:text-primary-300">
        {privacy.lastBackupAt
          ? `Last backup: ${formatLongDate(privacy.lastBackupAt)}.`
          : 'No backup yet: your entries exist only in this browser.'}
      </p>
      {privacy.storagePersisted ? (
        <p className="font-body text-xs text-primary-500 dark:text-primary-300">
          This browser promised to keep your diary until you clear it.
        </p>
      ) : (
        <Button variant="outline" onClick={() => void protect()}>
          Protect my diary
        </Button>
      )}
      {nearLimit ? (
        <p role="alert" className="font-body text-xs text-error-text">
          {formatBytes(usage)} stored, close to the browser limit. Export a backup and remove old entries before a save
          is refused.
        </p>
      ) : null}
    </div>
  );
}
