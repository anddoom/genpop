import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { BrandLogo } from './components/BrandLogo';
import { DocPages } from './components/DocPages';
import { MethodBadge } from './components/MethodBadge';
import { SearchModal } from './components/SearchModal';
import {
  API_BASE_URL,
  NAV_GROUPS,
  WEB_APP_URL,
  type DocPageId,
} from './data/docsContent';

const ALL_PAGES = NAV_GROUPS.flatMap((g) => g.items);

function getInitialPageFromHash(): DocPageId {
  if (typeof window === 'undefined') return 'introduction';
  const raw = window.location.hash.replace(/^#/, '').trim();
  const match = ALL_PAGES.find((p) => p.id === raw);
  return match ? match.id : 'introduction';
}

export function App() {
  const [activePage, setActivePage] = useState<DocPageId>(() =>
    getInitialPageFromHash()
  );
  const [darkMode, setDarkMode] = useState<boolean>(true);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    const onHashChange = () => {
      const next = getInitialPageFromHash();
      setActivePage(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const currentIndex = ALL_PAGES.findIndex((p) => p.id === activePage);
  const prevPage = currentIndex > 0 ? ALL_PAGES[currentIndex - 1] : null;
  const nextPage =
    currentIndex >= 0 && currentIndex < ALL_PAGES.length - 1
      ? ALL_PAGES[currentIndex + 1]
      : null;

  const navigate = (id: DocPageId) => {
    setActivePage(id);
    setMobileMenuOpen(false);
    const nextHash = id === 'introduction' ? '' : `#${id}`;
    if (window.location.hash !== nextHash) {
      window.history.replaceState(
        null,
        '',
        nextHash || window.location.pathname + window.location.search
      );
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarContent = () => (
    <nav className="space-y-6 py-4" aria-label="Menu da documentação">
      {NAV_GROUPS.map((group) => (
        <div key={group.title} className="space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-500">
            {group.title}
          </p>
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.id === activePage;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.id);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-left text-[13px] transition-colors cursor-pointer ${
                    active
                      ? 'bg-zinc-900 text-white font-semibold dark:bg-zinc-800/90 dark:text-white'
                      : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900/80 dark:hover:text-zinc-200'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.method && (
                    <MethodBadge method={item.method} compact />
                  )}
                  {item.badge && (
                    <span className="rounded bg-zinc-200/70 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
                      {item.badge}
                    </span>
                  )}
                </a>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen bg-white text-zinc-900 dark:bg-[#09090b] dark:text-zinc-100 transition-colors">
      {/* Top Navbar inspirada no resend.com/docs */}
      <header className="sticky top-0 z-30 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800/80 dark:bg-[#09090b]/85">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              aria-label="Abrir navegação"
            >
              {mobileMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => navigate('introduction')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <BrandLogo className="h-7 w-7 shrink-0" />
              <span className="text-sm font-bold tracking-tight">GenPoP</span>
              <span className="rounded-md border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 text-[10px] font-semibold text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
                Docs
              </span>
            </button>

            <div className="hidden md:flex items-center gap-4 ml-4 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <a
                href="#api-overview"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('api-overview');
                }}
                className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                API Reference
              </a>
              <a
                href="#mcp-setup"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('mcp-setup');
                }}
                className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                MCP Server
              </a>
              <a
                href="#schema-pop"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('schema-pop');
                }}
                className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                Schema
              </a>
              <a
                href="#full-reference"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('full-reference');
                }}
                className="hover:text-zinc-900 dark:hover:text-white cursor-pointer"
              >
                1 Página
              </a>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-500 hover:border-zinc-300 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Buscar...</span>
              <kbd className="hidden md:inline rounded border border-zinc-300 px-1 text-[10px] dark:border-zinc-700">
                Ctrl K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800 cursor-pointer"
              title="Alternar tema"
              aria-label="Alternar tema claro/escuro"
            >
              {darkMode ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <a
              href={WEB_APP_URL}
              target="_blank"
              rel="noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200 transition-colors"
            >
              <span>Abrir App</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </header>

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-zinc-200 bg-white px-4 pb-4 dark:border-zinc-800 dark:bg-[#09090b]">
          {renderSidebarContent()}
        </div>
      )}

      {/* Layout Principal */}
      <div className="hero-glow">
        <div className="mx-auto flex max-w-7xl gap-8 px-4 sm:px-6">
          {/* Sidebar Esquerda */}
          <aside className="docs-scroll hidden lg:block w-64 shrink-0 sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto border-r border-zinc-200/80 pr-4 dark:border-zinc-800/80">
            {renderSidebarContent()}
          </aside>

          {/* Conteúdo Central */}
          <main className="min-w-0 flex-1 py-10">
            <div className="mx-auto max-w-4xl space-y-12">
              <DocPages
                pageId={activePage}
                baseUrl={API_BASE_URL}
                onNavigate={navigate}
              />

              {/* Navegação Anterior / Próximo */}
              <footer className="border-t border-zinc-200 pt-6 dark:border-zinc-800/80 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {prevPage ? (
                    <button
                      type="button"
                      onClick={() => navigate(prevPage.id)}
                      className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-left hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-600 transition-colors cursor-pointer"
                    >
                      <ArrowLeft className="h-4 w-4 text-zinc-400 shrink-0" />
                      <div>
                        <p className="text-[11px] text-zinc-500">Anterior</p>
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {prevPage.label}
                        </p>
                      </div>
                    </button>
                  ) : (
                    <div />
                  )}

                  {nextPage ? (
                    <button
                      type="button"
                      onClick={() => navigate(nextPage.id)}
                      className="flex items-center justify-end gap-3 rounded-xl border border-zinc-200 bg-white p-4 text-right hover:border-zinc-400 dark:border-zinc-800 dark:bg-zinc-900/40 dark:hover:border-zinc-600 transition-colors cursor-pointer"
                    >
                      <div>
                        <p className="text-[11px] text-zinc-500">Próximo</p>
                        <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {nextPage.label}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-zinc-400 shrink-0" />
                    </button>
                  ) : (
                    <div />
                  )}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-zinc-500">
                  <div className="flex items-center gap-2">
                    <BrandLogo className="h-5 w-5 shrink-0" />
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      GenPoP
                    </span>
                    <span className="text-zinc-300 dark:text-zinc-700">•</span>
                    <span>Documentação Oficial</span>
                  </div>

                  <nav
                    aria-label="Links do rodapé"
                    className="flex flex-wrap items-center gap-5"
                  >
                    <a
                      href={WEB_APP_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                    >
                      Aplicação Web
                    </a>
                    <button
                      type="button"
                      onClick={() => navigate('api-overview')}
                      className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      API Reference
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('mcp-setup')}
                      className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors cursor-pointer"
                    >
                      MCP Server
                    </button>
                    <a
                      href={`${WEB_APP_URL}/privacidade.html`}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors"
                    >
                      Privacidade (LGPD)
                    </a>
                  </nav>
                </div>
              </footer>
            </div>
          </main>
        </div>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectPage={navigate}
      />
    </div>
  );
}

