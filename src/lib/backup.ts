import type { Entry, PrivacySettings } from '@/types';

/** Days a diary must exist before the first backup nudge. */
export const BACKUP_REMIND_AFTER_DAYS = 14;

/** Days the nudge stays quiet after "Remind me in 7 days". */
export const BACKUP_SNOOZE_DAYS = 7;

const DAY_MS = 86_400_000;

export interface BackupReminderInput {
  entries: Entry[];
  privacy: Pick<PrivacySettings, 'lastBackupAt' | 'backupReminderSnoozedUntil'>;
  now: number;
}

/**
 * Whether to nudge for a backup now.
 *
 * Quiet unless every condition holds: there is something to back up, entries changed
 * since the last export, two weeks passed since the last protection, and the user has
 * not snoozed it. A diary that nags every day gets closed, so each condition is deliberate.
 */
export function shouldRemindBackup({ entries, privacy, now }: BackupReminderInput): boolean {
  if (entries.length === 0) return false;

  const snoozedUntil = privacy.backupReminderSnoozedUntil ? Date.parse(privacy.backupReminderSnoozedUntil) : 0;
  if (snoozedUntil > now) return false;

  const parsedBackup = privacy.lastBackupAt ? Date.parse(privacy.lastBackupAt) : NaN;
  const lastBackup = Number.isFinite(parsedBackup) ? parsedBackup : null;
  const latestChange = entries.reduce((latest, entry) => Math.max(latest, Date.parse(entry.updatedAt) || 0), 0);
  if (lastBackup !== null && latestChange <= lastBackup) return false;

  // The clock starts at the last backup, or at the first entry when the diary was never
  // backed up. Measuring from the diary's age instead would nag the day after an export.
  const firstEntry = entries.reduce((earliest, entry) => Math.min(earliest, Date.parse(entry.createdAt) || now), now);
  const clockStart = lastBackup ?? firstEntry;
  return now - clockStart >= BACKUP_REMIND_AFTER_DAYS * DAY_MS;
}
