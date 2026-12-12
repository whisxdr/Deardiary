import { lazy, Suspense, useEffect } from 'react';
import { Navigate, createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom';
import { ErrorBoundary } from '@/components/common';
import { Loading } from '@/components/illustrations';
import { APP_CONFIG, READER_PATTERN, ROUTES, WRITE_ENTRY_PATTERN } from '@/constants';

/**
 * Opened once at module scope for the landing routes, whose chunk graph the browser would
 * otherwise request only at first render, behind the entry's CPU-bound evaluation — a
 * 1.3 s idle gap on a throttled phone. Deep links keep it lazy: they render another route
 * first and must not pay for this graph.
 */
let dashboardModule: Promise<typeof import('@/pages/Dashboard/Dashboard')> | null = null;

function loadDashboard() {
  if (!dashboardModule) {
    dashboardModule = import('@/pages/Dashboard/Dashboard');
    // Without a handler the request can reject before `lazy` attaches one; `lazy` still
    // receives the rejection and the route error boundary shows its fallback.
    dashboardModule.catch(() => {});
  }
  return dashboardModule;
}

const Dashboard = lazy(loadDashboard);
const Write = lazy(() => import('@/pages/Write/WriteRoute'));
const Reader = lazy(() => import('@/pages/Reader/Reader'));
const Calendar = lazy(() => import('@/pages/Calendar/Calendar'));
const Stats = lazy(() => import('@/pages/Stats/Stats'));
const Settings = lazy(() => import('@/pages/Settings/Settings'));
const NotFoundPage = lazy(() => import('@/pages/NotFound/NotFound'));

const { home, dashboard: dashboardRoute } = ROUTES;
if (window.location.pathname === home || window.location.pathname === dashboardRoute) {
  loadDashboard();
}

/** Full-screen fallback shown while a route chunk loads. */
function RouteFallback() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-primary-50 dark:bg-primary-900">
      <Loading size={220} />
      {/*
        Serif, not the body font, on purpose: this fallback paints behind the opening
        screen within a few hundred milliseconds, and Inter is a 39 KB request that would
        then race the entry chunk — the thing that unblocks the app — for a slow link. The
        display face is already loaded for the greeting. On a direct deep link the opening
        is skipped and this line is the first thing shown, where the serif still reads.
      */}
      <p className="font-display text-sm text-primary-500 dark:text-primary-300">Opening your book</p>
    </div>
  );
}

/** Page names for the document title, keyed by the exact route path. */
const PAGE_TITLES: Record<string, string> = {
  [ROUTES.dashboard]: 'Entries',
  [ROUTES.calendar]: 'Calendar',
  [ROUTES.stats]: 'Stats',
  [ROUTES.settings]: 'Settings',
  [ROUTES.write]: 'New entry',
};

/** `/entry/` and `/write/`, derived from the patterns so a route rename stays in one place. */
const READER_PREFIX = READER_PATTERN.replace(':id', '');
const WRITE_ENTRY_PREFIX = WRITE_ENTRY_PATTERN.replace(':id', '');

/**
 * Document title for a pathname, or `null` for routes that own their title.
 *
 * The reader builds its title from the entry's own name, so it is left alone here.
 */
function documentTitle(pathname: string): string | null {
  // React Router treats a trailing slash as the same route, so the title must too:
  // `/write/` is the new-entry page, not the edit page its prefix suggests.
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
  if (path.startsWith(READER_PREFIX)) return null;
  if (path === ROUTES.home) return `${APP_CONFIG.name} — ${APP_CONFIG.tagline}`;
  if (path.startsWith(WRITE_ENTRY_PREFIX)) return `Edit entry — ${APP_CONFIG.name}`;
  const page = PAGE_TITLES[path];
  return page ? `${page} — ${APP_CONFIG.name}` : `Page not found — ${APP_CONFIG.name}`;
}

/**
 * Pathname whose content has already received focus, or `null` before the first render.
 *
 * Module scope rather than a ref: a lazy route chunk suspends this boundary while the
 * fallback shows, so a per-instance ref would forget that the previous route was handled
 * and skip the focus move on the route that actually needed it.
 */
let focusedPath: string | null = null;

/**
 * Clears a crashed page's error state on navigation.
 *
 * All routes share one ErrorBoundary instance, so without this the crash fallback
 * survived Back/Forward and the only way out was a reload. `location.key` changes per
 * history entry; it is passed as `resetKey` rather than as a React `key` so the boundary
 * resets without remounting the page, which would drop the reader's flip direction and
 * the dashboard's filters on every navigation.
 *
 * It also owns the per-route document title and moves focus to the main landmark, so a
 * route change is announced instead of leaving focus on `<body>`. Both are keyed on the
 * pathname: the header search box rewrites the query string on every keystroke, and
 * focusing the page mid-typing would take the caret away.
 */
function RouteBoundary({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { pathname } = location;

  useEffect(() => {
    const title = documentTitle(pathname);
    if (title) document.title = title;

    // The first render is not a navigation: focus stays where the browser put it, so the
    // header and the skip link are still the first tab stops on a fresh load.
    const previous = focusedPath;
    focusedPath = pathname;
    if (previous === null || previous === pathname) return;

    const main = document.getElementById('main-content');
    // `preventScroll` keeps the reader's arrow-key page turns from jumping to the top;
    // the focus move is for the announcement, not for scrolling.
    if (main && !main.contains(document.activeElement)) main.focus({ preventScroll: true });
  }, [pathname]);

  return <ErrorBoundary resetKey={location.key}>{children}</ErrorBoundary>;
}

/** Every route renders inside the app boundary, so a crash shows its own message. */
function withBoundary(element: React.ReactNode) {
  return <RouteBoundary>{element}</RouteBoundary>;
}

const router = createBrowserRouter([
  // The root hands straight over to the diary: the opening screen is the only cover now.
  { path: ROUTES.home, element: <Navigate to={ROUTES.dashboard} replace /> },
  { path: ROUTES.dashboard, element: withBoundary(<Dashboard />) },
  { path: ROUTES.write, element: withBoundary(<Write />) },
  { path: WRITE_ENTRY_PATTERN, element: withBoundary(<Write />) },
  { path: READER_PATTERN, element: withBoundary(<Reader />) },
  { path: ROUTES.calendar, element: withBoundary(<Calendar />) },
  { path: ROUTES.stats, element: withBoundary(<Stats />) },
  { path: ROUTES.settings, element: withBoundary(<Settings />) },
  { path: '*', element: withBoundary(<NotFoundPage />) },
]);

/** Route table with lazy chunks and a shared suspense boundary. */
export function AppRouter() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
