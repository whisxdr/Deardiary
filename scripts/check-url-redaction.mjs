/**
 * URL redaction for the opt-in Speed Insights event.
 *
 * The measuring script receives `event.url`, and a diary URL carries the search text
 * (`?q=`), the tags (`?tag=`), the day (`?date=`) and the entry id in its path. This suite
 * imports the app's real `src/utils/url.ts` through the shared harness and pins that none
 * of them survive, and that an unparseable URL is dropped rather than sent as-is.
 *
 * Run: `node scripts/check-url-redaction.mjs`
 */
import { loadSrc, reporter } from './check-harness.mjs';

const { redactPath, redactMeasureUrl } = await loadSrc('utils/url.ts');

const { check, report } = reporter('url redaction');

const UUID = '3f2a1c9e-8b7d-4e6a-9f01-2c3d4e5f6a7b';

check('entry uuid segment becomes :id', redactPath(`/entry/${UUID}`) === '/entry/:id', redactPath(`/entry/${UUID}`));
check('numeric segment becomes :id', redactPath('/write/42') === '/write/:id', redactPath('/write/42'));
check('route names survive', redactPath('/dashboard') === '/dashboard', redactPath('/dashboard'));

check(
  'search text and tags are dropped',
  redactMeasureUrl(`https://diary.example/dashboard?q=heartbreak&tag=salt%20%26%20pepper`) ===
    'https://diary.example/dashboard',
  redactMeasureUrl('https://diary.example/dashboard?q=heartbreak&tag=family'),
);
check(
  'entry id and hash are dropped',
  redactMeasureUrl(`https://diary.example/entry/${UUID}#top`) === 'https://diary.example/entry/:id',
  redactMeasureUrl(`https://diary.example/entry/${UUID}#top`),
);
check('an unparseable url returns null', redactMeasureUrl('not a url') === null, String(redactMeasureUrl('not a url')));

process.exit(report() === 0 ? 0 : 1);
