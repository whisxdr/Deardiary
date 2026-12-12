/**
 * Backup-reminder conditions.
 *
 * A nudge that fires too early is noise and one that never fires defeats the point, so
 * the quiet cases matter as much as the loud one: a young diary, a fresh backup, a
 * snooze, and entries changed after the last export.
 *
 * Run: `node scripts/check-backup-reminder.mjs`
 */
import { loadSrc, reporter, entry } from './check-harness.mjs';

const { shouldRemindBackup } = await loadSrc('lib/backup.ts');

const { check, report } = reporter('backup reminder');
const NOW = Date.parse('2026-12-12T10:00:00.000Z');
const quiet = { lastBackupAt: null, backupReminderSnoozedUntil: null };

const oldEntry = entry('a', {
  createdAt: '2026-09-01T10:00:00.000Z',
  updatedAt: '2026-12-01T10:00:00.000Z',
});

check('nothing to back up yet', shouldRemindBackup({ entries: [], privacy: quiet, now: NOW }) === false);
check(
  'a diary younger than two weeks stays quiet',
  shouldRemindBackup({
    entries: [entry('b', { createdAt: '2026-12-05T10:00:00.000Z', updatedAt: '2026-12-11T10:00:00.000Z' })],
    privacy: quiet,
    now: NOW,
  }) === false,
);
check('an old diary with no backup asks once', shouldRemindBackup({ entries: [oldEntry], privacy: quiet, now: NOW }) === true);
check(
  'a backup after the last change silences it',
  shouldRemindBackup({
    entries: [oldEntry],
    privacy: { ...quiet, lastBackupAt: '2026-12-02T10:00:00.000Z' },
    now: NOW,
  }) === false,
);
check(
  'entries changed after the backup bring it back',
  shouldRemindBackup({
    entries: [oldEntry],
    privacy: { ...quiet, lastBackupAt: '2026-11-15T10:00:00.000Z' },
    now: NOW,
  }) === true,
);
check(
  'a fresh backup stays quiet even after a new entry on an old diary',
  shouldRemindBackup({
    entries: [oldEntry],
    privacy: { ...quiet, lastBackupAt: '2026-11-30T10:00:00.000Z' },
    now: NOW,
  }) === false,
);
check(
  'a backup older than two weeks asks again after later edits',
  shouldRemindBackup({
    entries: [oldEntry],
    privacy: { ...quiet, lastBackupAt: '2026-11-27T10:00:00.000Z' },
    now: NOW,
  }) === true,
);
check(
  'an unparseable backup date does not silence it',
  shouldRemindBackup({ entries: [oldEntry], privacy: { ...quiet, lastBackupAt: 'not a date' }, now: NOW }) === true,
);
check(
  'a snooze quiets it',
  shouldRemindBackup({
    entries: [oldEntry],
    privacy: { ...quiet, backupReminderSnoozedUntil: '2026-12-19T10:00:00.000Z' },
    now: NOW,
  }) === false,
);
check(
  'an expired snooze brings it back',
  shouldRemindBackup({
    entries: [oldEntry],
    privacy: { ...quiet, backupReminderSnoozedUntil: '2026-12-10T10:00:00.000Z' },
    now: NOW,
  }) === true,
);

process.exit(report() === 0 ? 0 : 1);
