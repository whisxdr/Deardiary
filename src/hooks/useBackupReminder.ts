import { useEffect } from 'react';
import { toast } from '@/components/ui';
import { BACKUP_SNOOZE_DAYS, shouldRemindBackup } from '@/lib/backup';
import { exportBackup } from '@/services';
import { useEntryStore, useSettingsStore } from '@/store';

const DAY_MS = 86_400_000;

/** Shown at most once per page load; a toast that reopens on every change is nagging. */
let remindedThisSession = false;

/** Exports a backup and records when it happened, which silences the reminder. */
export function exportBackupNow(): void {
  const { settings, update } = useSettingsStore.getState();
  update({ privacy: { ...settings.privacy, lastBackupAt: new Date().toISOString() } });
  exportBackup(useEntryStore.getState().entries);
}

/**
 * Nudges for a backup when entries changed since the last export.
 *
 * Mounted once, in the providers, like the storage warning: the condition is about the
 * whole diary, not the page the user happens to be on. "Remind me in 7 days" is offered
 * because a reminder the user cannot silence is the one that gets the app closed.
 */
export function useBackupReminder(): void {
  const entries = useEntryStore((state) => state.entries);
  const privacy = useSettingsStore((state) => state.settings.privacy);
  const hydrated = useSettingsStore((state) => state.hydrated);

  useEffect(() => {
    if (!hydrated || remindedThisSession) return;
    const now = Date.now();
    if (!shouldRemindBackup({ entries, privacy, now })) return;
    remindedThisSession = true;
    toast('Your diary has no recent backup', {
      description: 'Entries changed since the last export. A backup is the only copy that survives a cleared browser.',
      duration: Infinity,
      action: { label: 'Export now', onClick: exportBackupNow },
      cancel: {
        label: 'Remind me in 7 days',
        onClick: () => {
          const { settings, update } = useSettingsStore.getState();
          update({
            privacy: {
              ...settings.privacy,
              backupReminderSnoozedUntil: new Date(now + BACKUP_SNOOZE_DAYS * DAY_MS).toISOString(),
            },
          });
        },
      },
    });
  }, [entries, hydrated, privacy]);
}
