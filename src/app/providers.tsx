import { useEffect } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
// Imported from its own module rather than the `@/components/ui` barrel: the barrel also
// exports Modal, which imports Framer Motion, and this file is in the entry chunk for
// every route. Going through the barrel pulled the whole animation library into the
// initial bundle just to mount the toast host.
import { ToastHost } from '@/components/ui/Toast';
import { ErrorBoundary } from '@/components/common';
import { SPEED_INSIGHTS_ENABLED } from '@/constants';
import { useEntryStore, useSettingsStore } from '@/store';
import { useBackupReminder } from '@/hooks/useBackupReminder';
import { useStorageSync } from '@/hooks/useStorageSync';
import { useStorageWarning } from '@/hooks/useStorageWarning';
import { redactMeasureUrl } from '@/utils/url';

export interface ProvidersProps {
  children: React.ReactNode;
}

/** Hydrates both stores from localStorage on mount. */
function useBootstrap() {
  const hydrateEntries = useEntryStore((state) => state.hydrate);
  const hydrateSettings = useSettingsStore((state) => state.hydrate);

  useEffect(() => {
    hydrateEntries();
    hydrateSettings();
  }, [hydrateEntries, hydrateSettings]);
}

/** Wraps the app with error handling, bootstrap side effects and toasts. */
export function Providers({ children }: ProvidersProps) {
  useBootstrap();
  // A refused write has to be visible from every page, not just the composer.
  useStorageWarning();
  // Same reasoning for the backup nudge: it is about the whole diary, not one page.
  useBackupReminder();
  // Another tab's write is the one change this tab cannot see on its own.
  useStorageSync();
  // Two gates: the build must allow measuring, and the user must have opted in.
  const shareDiagnostics = useSettingsStore((state) => state.settings.privacy.shareDiagnostics);

  return (
    <ErrorBoundary>
      {children}
      <ToastHost />
      {SPEED_INSIGHTS_ENABLED && shareDiagnostics ? (
        <SpeedInsights
          beforeSend={(event) => {
            const url = redactMeasureUrl(event.url);
            return url ? { ...event, url } : null;
          }}
        />
      ) : null}
    </ErrorBoundary>
  );
}
