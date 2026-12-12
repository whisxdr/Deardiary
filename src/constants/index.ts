export {
  APP_CONFIG,
  MOOD_FILTER_OPTIONS,
  SORT_OPTIONS,
  SPEED_INSIGHTS_ENABLED,
  WEEKDAYS,
  WORDS_PER_MINUTE,
} from './config';
export {
  AVATAR_API_BASE,
  AVATAR_CHOICES,
  AVATAR_STYLE,
  DEFAULT_AVATAR,
  DEFAULT_AVATAR_SEED,
  avatarUrl,
  choiceForSeed,
} from './avatar';
export type { AvatarChoice, AvatarGender } from './avatar';
export { EDITOR_PLACEHOLDER, ENTRY_TEMPLATES } from './editor';
export { DEFAULT_MOOD, MOODS, MOOD_STAMP_INK } from './moods';
export { QUOTES, quoteForDate } from './quotes';
export { LIMITS, TIMING } from './limits';
export { BACKUP_VERSION, LEGACY_SYNC_KEYS, STORAGE_KEYS, STORAGE_NAMESPACE } from './storageKeys';
export { READER_PATTERN, ROUTES, WRITE_ENTRY_PATTERN } from './routes';
