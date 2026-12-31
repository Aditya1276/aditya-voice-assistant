import { PanelLeftClose, Plus, AudioLines, History, SlidersHorizontal, Settings, MessageSquare, MessageSquareText, Trash2 } from 'lucide-react';
import BrandMark from './BrandMark.jsx';

export default function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNew,
  onDelete,
  onOpenSettings,
  onOpenVoiceSettings,
  onCollapse,
  className = '',
}) {
  return (
    <aside
      aria-label="Primary Navigation"
      className={`w-60 shrink-0 min-h-screen bg-surface-panel/80 backdrop-blur-xl border-r border-outline-variant flex flex-col justify-between p-gutter-lg z-30 transition-transform duration-surface-enter ease-surface-enter dark:text-on-surface text-slate-900 ${className}`}
    >
      <div className="flex flex-col gap-gutter-xl min-h-0">
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-md">
            <div className="w-9 h-9 rounded-md bg-surface-navy border border-electric-cyan/40 flex items-center justify-center shrink-0">
              <BrandMark />
            </div>
            <div className="flex flex-col">
              <span className="font-title text-title-md tracking-widest">ADITYA</span>
              <span className="font-label text-label-sm text-electric-cyan uppercase tracking-wider">INTELLIGENT VOICE AI</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCollapse}
            aria-label="Collapse sidebar"
            className="w-8 h-8 rounded-sm flex items-center justify-center text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            <PanelLeftClose className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* New Conversation */}
        <button
          type="button"
          onClick={onNew}
          className="w-full min-h-[44px] inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-md rounded-md bg-primary-container text-on-primary-container font-label transition-colors duration-state-change ease-state-change hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
        >
          <Plus className="w-5 h-5" aria-hidden="true" />
          <span className="font-label text-label-lg">New Conversation</span>
        </button>

        {/* Primary Navigation */}
        <nav className="flex flex-col gap-gutter-xs" aria-label="Workspace Sections">
          <a
            href="#assistant"
            className="relative flex items-center gap-gutter-md px-gutter-md py-gutter-md rounded-md bg-electric-cyan/10 text-electric-cyan border border-electric-cyan/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-electric-cyan" aria-hidden="true" />
            <AudioLines className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-lg">Assistant</span>
          </a>
          <a
            href="#history"
            className="flex items-center gap-gutter-md px-gutter-md py-gutter-md rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            <History className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-lg">Conversation History</span>
          </a>
          <button
            type="button"
            onClick={onOpenVoiceSettings}
            className="w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-md rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            <SlidersHorizontal className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-lg">Voice Settings</span>
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="w-full text-left flex items-center gap-gutter-md px-gutter-md py-gutter-md rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
          >
            <Settings className="w-5 h-5" aria-hidden="true" />
            <span className="font-label text-label-lg">Settings</span>
          </button>
        </nav>

        <hr className="border-outline-variant" />

        {/* Recent Conversations */}
        <div id="history" className="flex flex-col gap-gutter-sm min-h-0">
          <h2 className="font-label text-label-sm text-on-surface-variant uppercase px-gutter-sm">Recent Conversations</h2>
          <ul className="flex flex-col gap-gutter-xs overflow-y-auto chat-scroll">
            {conversations.slice(0, 20).map((conv) => {
              const active = conv.id === activeId;
              return (
                <li key={conv.id} className="group flex items-center rounded-sm transition-colors duration-state-change">
                  <button
                    type="button"
                    onClick={() => onSelect(conv.id)}
                    title={conv.title}
                    className={`flex-1 min-w-0 text-left flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan ${
                      active
                        ? 'bg-surface-container-high/60 text-electric-cyan'
                        : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                    }`}
                  >
                    {active ? (
                      <MessageSquare className="w-4 h-4 text-electric-cyan shrink-0" aria-hidden="true" />
                    ) : (
                      <MessageSquareText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-body text-body-sm truncate">{conv.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(conv.id)}
                    aria-label={`Delete conversation: ${conv.title}`}
                    className="opacity-0 group-hover:opacity-100 focus:opacity-100 w-7 h-7 mr-1 rounded-sm flex items-center justify-center text-on-surface-variant hover:text-error transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-cyan"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* Bottom Profile Section (Stitch visual identity) */}
      <div className="pt-gutter-lg border-t border-outline-variant flex items-center justify-between gap-gutter-sm shrink-0">
        <div className="flex items-center gap-gutter-md">
          <div className="w-9 h-9 rounded-full bg-secondary-container text-on-secondary-container flex items-center justify-center border border-electric-cyan/30 shrink-0">
            <span className="font-label text-label-lg">AM</span>
          </div>
          <div className="flex flex-col">
            <span className="font-title text-title-sm">Aarav Mehta</span>
            <span className="font-label text-label-md text-on-surface-variant">Voice Workspace</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
