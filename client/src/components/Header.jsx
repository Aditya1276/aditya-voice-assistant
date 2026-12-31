import { Menu, Moon, Settings, Sun } from 'lucide-react';

export default function Header({
  onExpandSidebar,
  sidebarCollapsed,
  backendOnline,
  modelName,
  theme,
  onToggleTheme,
  onOpenSettings,
}) {
  const statusLabel = backendOnline === null ? 'Connecting' : backendOnline ? 'Online' : 'Offline';
  const statusColor = backendOnline === true
    ? 'bg-success-container text-on-success-container'
    : backendOnline === false
      ? 'bg-error-container text-on-error-container'
      : 'bg-surface-container text-on-surface-variant';
  const dotColor = backendOnline === true ? 'bg-success' : backendOnline === false ? 'bg-error' : 'bg-warning';

  return (
    <header className="w-full px-gutter-xl py-gutter-md bg-surface-navy/70 backdrop-blur-md border-b border-outline-variant flex items-center justify-between gap-gutter-lg z-20">
      <div className="flex items-center gap-gutter-md">
        {sidebarCollapsed && (
          <button
            type="button"
            onClick={onExpandSidebar}
            aria-label="Open sidebar"
            className="w-10 h-10 rounded-md bg-surface-container border border-outline-variant items-center justify-center text-on-surface-variant hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan inline-flex"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        )}
        <div className="flex flex-col">
          <div className="flex items-center gap-gutter-sm">
            <h1 className="font-title text-title-lg tracking-wide">ADITYA</h1>
            <span className="font-body text-body-sm text-on-surface-variant hidden sm:inline">Your intelligent voice assistant.</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-gutter-md">
        <span
          title={modelName ? `Groq model: ${modelName}` : 'AI model'}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container border border-outline-variant text-on-surface max-w-[160px]"
        >
          <span className="w-2 h-2 rounded-full bg-electric-cyan shrink-0" aria-hidden="true" />
          <span className="font-label text-label-md truncate">{modelName ? modelName.split('/').pop() : 'ADITYA AI'}</span>
        </span>

        <span role="status" className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full ${statusColor}`}>
          <span className={`w-2 h-2 rounded-full ${dotColor}`} aria-hidden="true" />
          <span className="font-label text-label-md">{statusLabel}</span>
        </span>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          className="w-10 h-10 rounded-full bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant hover:text-electric-cyan transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
        >
          {theme === 'light' ? <Sun className="w-5 h-5" aria-hidden="true" /> : <Moon className="w-5 h-5" aria-hidden="true" />}
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open settings"
          className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-surface-container text-on-surface-variant border border-outline-variant transition-colors duration-state-change ease-state-change hover:bg-surface-container-high hover:text-electric-cyan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
        >
          <Settings className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
