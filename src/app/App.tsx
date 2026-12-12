import { useCallback, useEffect, useRef, useState } from 'react';
import { SplashScreen } from '@/components/splash/SplashScreen';
import { AppRouter } from './router';
import { Providers } from './providers';

/**
 * Root component: providers around the router, with the opening on top.
 *
 * The opening screen is a plain import rather than a lazy chunk: it is CSS-only, so it no
 * longer drags Framer Motion onto the first paint, and mounting it with the app is what
 * lets it take over from the static shell in index.html without a gap between the two.
 */
export function App() {
  const [showSplash, setShowSplash] = useState(true);
  const contentRef = useRef<HTMLDivElement>(null);
  const hideSplash = useCallback(() => setShowSplash(false), []);

  // The opening covers the app, so everything under it must be inert: the Skip button is
  // the only focusable control until the splash hands over. Without this a keyboard user
  // can Tab into a header and a page that are not visible yet.
  useEffect(() => {
    contentRef.current?.toggleAttribute('inert', showSplash);
  }, [showSplash]);

  return (
    <Providers>
      <div ref={contentRef}>
        <AppRouter />
      </div>
      {showSplash ? <SplashScreen onComplete={hideSplash} oncePerSession /> : null}
    </Providers>
  );
}
