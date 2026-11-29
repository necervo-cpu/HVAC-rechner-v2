import { Suspense, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  applyUpdate, checkForUpdate, fetchRemoteVersion, registerServiceWorker, resetAppCache,
} from './lib/appUpdate';
import {
  getStoredThemeSetting, initThemeSystem, setThemeSetting, toggleTheme,
  type ThemeMode, type ThemeSetting,
} from './lib/theme-init';
import { getCategory, getVisibleModules, type CategoryId, type ModuleId } from './modules/registry';
import { useBetaUnlock } from './hooks/useBetaUnlock';
import {
  HOME, canGoBack, getBackLabel, getViewKey, goBack, openCategory, openModule, type NavState,
} from './lib/navigation';
import { AppSidebar } from './components/AppSidebar';
import { MobileTopBar } from './components/MobileTopBar';
import { DesktopActionBar, ErrorBoundary, SettingsModal } from './components';
import { UpdateOverlay } from './components/UpdateProgress';
import { HomeView } from './components/HomeView';
import { CategoryView } from './components/CategoryView';
import { CalcPresetsSettings } from './components/CalcPresetsSettings';
import { EdgeSwipeIndicator, useEdgeSwipeBack } from './hooks/useEdgeSwipeBack';
import { useFavorites } from './hooks/useFavorites';
import { useRecentCalculators } from './hooks/useRecentCalculators';
import { useScrollFades } from './hooks/useScrollFades';
import { shareContent, APP_SHARE_INFO, getAppShareUrl } from './utils/share';

export function App() {
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [themeSetting, setThemeSettingState] = useState<ThemeSetting>('system');
  const [nav, setNav] = useState<NavState<CategoryId, ModuleId>>(HOME);
  const [query, setQuery] = useState('');
  const [navDirection, setNavDirection] = useState<'push' | 'pop'>('push');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { recordRecent } = useRecentCalculators();
  const betaUnlocked = useBetaUnlock();
  const visibleModules = getVisibleModules(betaUnlocked);
  const [resetKey, setResetKey] = useState(0);

  const [needRefresh, setNeedRefresh] = useState(false);
  const [remoteVersion, setRemoteVersion] = useState<string | null>(null);
  const [busyTitle, setBusyTitle] = useState('App-Aktualisierung');
  const [busyLabel, setBusyLabel] = useState<string | null>(null);
  const [busyProgress, setBusyProgress] = useState(0);
  const [errorNote, setErrorNote] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const errorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { isScrolled, isAtBottom } = useScrollFades(sentinelRef, getViewKey(nav));

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    };
  }, []);

  const showToast = (message: string) => {
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    setToastMessage(message);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage((cur) => (cur === message ? null : cur));
      toastTimerRef.current = null;
    }, 2000);
  };

  const handleShareApp = async () => {
    const result = await shareContent({ ...APP_SHARE_INFO, url: getAppShareUrl() });
    if (result === 'copied') showToast('Link in Zwischenablage kopiert');
  };

  const runBusy = async (
    options: { title?: string; step1: string; step2: string },
    task: (onRestart: () => void) => Promise<void>
  ) => {
    if (busyLabel) return;
    setErrorNote(null);
    setIsSettingsOpen(false);
    setBusyTitle(options.title ?? 'App wird aktualisiert');
    setBusyLabel(options.step1);
    setBusyProgress(25);
    await new Promise((resolve) => setTimeout(resolve, 250));
    setBusyLabel(options.step2);
    setBusyProgress(65);
    try {
      await task(() => {
        setBusyLabel('App wird neu gestartet…');
        setBusyProgress(100);
      });
    } catch {
      setBusyLabel(null);
      setErrorNote(
        navigator.onLine ? 'Vorgang fehlgeschlagen. Bitte erneut versuchen.' : 'Offline – Update-Prüfung nicht möglich'
      );
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
      errorTimerRef.current = setTimeout(() => {
        setErrorNote(null);
        errorTimerRef.current = null;
      }, 5000);
    }
  };

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    void registerServiceWorker(() => {
      setNeedRefresh(true);
      void fetchRemoteVersion().then((ver) => ver && setRemoteVersion(ver)).catch(() => {});
    }).then((reg) => {
      if (reg) timer = setInterval(() => reg.update().catch(() => {}), 60 * 60 * 1000);
    });
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const { theme: initial, cleanup } = initThemeSystem(null, setTheme);
    setTheme(initial);
    setThemeSettingState(getStoredThemeSetting());
    return cleanup;
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [nav]);

  const handleToggleTheme = () => {
    const next = toggleTheme();
    setTheme(next);
    setThemeSettingState(next);
  };

  const handleThemeSettingChange = (newSetting: ThemeSetting) => {
    setThemeSettingState(newSetting);
    setTheme(setThemeSetting(newSetting));
  };

  const currentVersion = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.25.0';
  const displayVersion = remoteVersion || currentVersion;

  const handleUpdateApp = () => {
    void runBusy(
      { title: `App-Aktualisierung (v${displayVersion})`, step1: 'Prüfe auf neue Version…', step2: 'Neue Version wird aktiviert...' },
      applyUpdate
    );
  };

  const handleCheckForUpdate = async (): Promise<boolean> => {
    try {
      const remote = await fetchRemoteVersion();
      if (remote) setRemoteVersion(remote);
    } catch { /* Offline oder Server-Fehler */ }
    const found = await checkForUpdate();
    if (found) setNeedRefresh(true);
    return found;
  };

  const handleBack = () => { setIsSidebarOpen(false); setNavDirection('pop'); setNav((prev) => goBack(prev)); };
  const handleSelectHome = () => { setIsSidebarOpen(false); setNavDirection('pop'); setNav(HOME); };
  const handleOpenCategory = (id: CategoryId) => { setIsSidebarOpen(false); setNavDirection('push'); setNav(openCategory(id)); };
  const handleOpenModule = (id: ModuleId, fromSearch: boolean) => {
    const mod = visibleModules.find((m) => m.id === id);
    if (!mod) return;
    setIsSidebarOpen(false);
    setNavDirection('push');
    setResetKey(0);
    recordRecent(id);
    setNav(openModule(id, mod.category, fromSearch));
  };

  const { isSwiping, swipeProgress } = useEdgeSwipeBack({
    onBack: () => (isSettingsOpen ? setIsSettingsOpen(false) : handleBack()),
    enabled: canGoBack(nav) || isSettingsOpen,
  });

  const activeModule = nav.level === 'module' ? (visibleModules.find((m) => m.id === nav.moduleId) ?? null) : null;
  const navHidden =
    (nav.level === 'module' && activeModule === null) ||
    (nav.level === 'category' && !visibleModules.some((m) => m.category === nav.categoryId));
  useEffect(() => { if (navHidden) setNav(HOME); }, [navHidden]);

  const backLabel = getBackLabel(nav, (id) => getCategory(id).label);
  const categoryLabel = nav.level !== 'home' ? getCategory(nav.categoryId).label : 'HVAC-R Rechner';
  const pageTitle = activeModule?.title ?? categoryLabel;

  return (
    <>
      <EdgeSwipeIndicator isSwiping={isSwiping} progress={swipeProgress} />

      <AppSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        activeLevel={nav.level}
        activeCategoryId={nav.level !== 'home' ? nav.categoryId : null}
        onSelectHome={handleSelectHome}
        onSelectCategory={handleOpenCategory}
        betaUnlocked={betaUnlocked}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSettings={() => setIsSettingsOpen(true)}
        needRefresh={needRefresh}
        version={currentVersion}
      />

      <MobileTopBar
        isScrolled={isScrolled}
        onOpenMenu={() => setIsSidebarOpen(true)}
        backLabel={backLabel}
        onBack={handleBack}
        title={pageTitle}
        isHome={nav.level === 'home'}
        hasActiveModule={activeModule !== null}
        resetKey={resetKey}
        onResetModule={() => setResetKey((k) => k + 1)}
        isFavorite={activeModule ? isFavorite(activeModule.id) : false}
        favoriteColor={activeModule ? getCategory(activeModule.category).color.varName : undefined}
        onToggleFavorite={() => activeModule && toggleFavorite(activeModule.id)}
        onShareApp={handleShareApp}
      />

      <div className="app-main-area">
        <div className="app-content-container">
          {needRefresh && (
            <aside role="status" aria-live="polite" className="mb-4 anim-banner-enter">
              <div className="update-card">
                <span className="material-symbols-rounded update-card__icon" aria-hidden="true">system_update</span>
                <div className="min-w-0 flex-1">
                  <h3 className="update-card__title">Neue App-Version v{displayVersion} verfügbar</h3>
                  <p className="update-card__text">Verbesserte Offline-Stabilität und aktualisierte Datenformate.</p>
                </div>
                <button type="button" disabled={busyLabel !== null} onClick={handleUpdateApp} className="update-card__btn">
                  Aktualisieren
                </button>
              </div>
            </aside>
          )}

          <DesktopActionBar
            backLabel={backLabel}
            onBack={handleBack}
            hasActiveModule={activeModule !== null}
            resetKey={resetKey}
            onResetModule={() => setResetKey((k) => k + 1)}
            isFavorite={activeModule ? isFavorite(activeModule.id) : false}
            favoriteColor={activeModule ? getCategory(activeModule.category).color.varName : undefined}
            onToggleFavorite={() => activeModule && toggleFavorite(activeModule.id)}
          />

          <main key={getViewKey(nav)} data-category={activeModule?.category} className={`min-w-0 ${navDirection === 'push' ? 'anim-view-push' : 'anim-view-pop'}`}>
            {nav.level === 'module' && activeModule ? (
              <ErrorBoundary key={getViewKey(nav)} onGoHome={handleSelectHome}>
                <Suspense fallback={<div className="flex min-h-[300px] items-center justify-center" aria-label="Rechner wird geladen…"><div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--border-separator)] border-t-[var(--accent)]" /></div>}>
                  <activeModule.component key={resetKey} />
                </Suspense>
              </ErrorBoundary>
            ) : nav.level === 'category' ? (
              <CategoryView categoryId={nav.categoryId} onOpenModule={(id) => handleOpenModule(id, false)} />
            ) : (
              <HomeView query={query} onQueryChange={setQuery} onOpenCategory={handleOpenCategory} onOpenModuleFromSearch={(id) => handleOpenModule(id, true)} />
            )}
          </main>

          <div ref={sentinelRef} aria-hidden="true" style={{ height: '1px' }} />
        </div>
      </div>

      <div className={`bottom-edge-fade ${isAtBottom ? 'is-hidden' : ''}`} aria-hidden="true" />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        themeSetting={themeSetting}
        onThemeSettingChange={handleThemeSettingChange}
        needRefresh={needRefresh}
        onUpdateApp={handleUpdateApp}
        onResetCache={() => void runBusy({ title: 'App-Cache zurücksetzen', step1: 'Caches werden geleert…', step2: 'Dateien werden neu geladen…' }, resetAppCache)}
        onCheckForUpdate={handleCheckForUpdate}
        onShareApp={handleShareApp}
      >
        <CalcPresetsSettings />
      </SettingsModal>

      {busyLabel && <UpdateOverlay title={busyTitle} label={busyLabel} progress={busyProgress} onDismiss={() => setBusyLabel(null)} />}

      {errorNote && (
        <div role="alert" className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom,0px)+1rem)] z-[60] mx-auto max-w-md md:max-w-3xl lg:max-w-4xl rounded-[var(--radius-control)] border border-[var(--system-red-border)] bg-[var(--bg-elevated)] px-4 py-3 text-center text-[14px] text-[var(--text-primary)]">
          {errorNote}
        </div>
      )}

      {toastMessage && createPortal(
        <div role="status" aria-live="polite" className="toast-pill is-visible">
          <span className="material-symbols-rounded text-[20px] text-[var(--system-green)]" aria-hidden="true">check_circle</span>
          <span>{toastMessage}</span>
        </div>,
        document.body
      )}
    </>
  );
}

export default App;
