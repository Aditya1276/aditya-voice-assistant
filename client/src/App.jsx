import { useCallback, useEffect, useState } from 'react';
import useVoiceAssistant from './hooks/useVoiceAssistant.js';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import VoiceOrb from './components/VoiceOrb.jsx';
import VoiceStatus from './components/VoiceStatus.jsx';
import VoiceControls from './components/VoiceControls.jsx';
import ChatWindow from './components/ChatWindow.jsx';
import MessageInput from './components/MessageInput.jsx';
import AssistantStatusPanel from './components/AssistantStatusPanel.jsx';
import SettingsModal from './components/SettingsModal.jsx';

export default function App() {
  const assistant = useVoiceAssistant();
  const { chat, status, errorMessage } = assistant;
  const { settings } = chat;

  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth < 1024);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [micMuted, setMicMuted] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState(null);
  const [replayMessageId, setReplayMessageId] = useState(null);

  const messages = chat.activeConversation?.messages || [];
  const lastMessage = messages[messages.length - 1];
  const streamingMessageId = (status === 'processing' || status === 'speaking')
    && lastMessage?.role === 'assistant' && !lastMessage.error
    ? lastMessage.id
    : null;

  useEffect(() => {
    if (status !== 'speaking') setReplayMessageId(null);
  }, [status]);

  const handleToggleMicMute = useCallback(() => {
    setMicMuted((prev) => {
      if (!prev && status === 'listening') assistant.stopAll();
      return !prev;
    });
  }, [assistant, status]);

  const handleSpeak = useCallback(() => {
    if (micMuted || !assistant.recognitionSupported) return;
    setReplayMessageId(null);
    assistant.startListening();
  }, [assistant, micMuted]);

  const handleToggleLanguage = useCallback(() => {
    if (status === 'listening') assistant.stopAll();
    chat.updateSettings({ language: settings.language === 'hi-IN' ? 'en-IN' : 'hi-IN', voiceURI: '' });
  }, [assistant, chat, settings.language, status]);

  const handleToggleVoiceOutput = useCallback(() => {
    chat.updateSettings({ voiceEnabled: !settings.voiceEnabled });
  }, [chat, settings.voiceEnabled]);

  const handleSend = useCallback((text) => {
    setReplayMessageId(null);
    assistant.sendMessage(text);
  }, [assistant]);

  const handleNewConversation = useCallback(() => {
    assistant.stopAll();
    chat.newConversation();
    setReplayMessageId(null);
  }, [assistant, chat]);

  const handleRegenerate = useCallback(() => {
    setReplayMessageId(null);
    assistant.regenerate();
  }, [assistant]);

  const handleCopy = useCallback(async (message) => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopiedMessageId(message.id);
      setTimeout(() => setCopiedMessageId((prev) => (prev === message.id ? null : prev)), 1800);
    } catch {
      window.alert('Could not copy to clipboard.');
    }
  }, []);

  const handleReplay = useCallback((message) => {
    if (replayMessageId === message.id) {
      assistant.stopAll();
      return;
    }
    setReplayMessageId(message.id);
    assistant.replay(message.content);
  }, [assistant, replayMessageId]);

  return (
    <div
      id="app-shell"
      data-voice-state={status}
      className="min-h-screen w-full flex bg-surface-void text-on-surface relative overflow-x-hidden"
    >
      {/* Mobile backdrop when sidebar drawer is open */}
      {!sidebarCollapsed && (
        <div
          className="fixed inset-0 bg-surface-void/60 z-30 lg:hidden"
          onClick={() => setSidebarCollapsed(true)}
          aria-hidden="true"
        />
      )}

      <div className={`${sidebarCollapsed ? 'hidden' : 'flex'} lg:flex shrink-0`}>
        <Sidebar
          conversations={chat.conversations}
          activeId={chat.activeId}
          onSelect={(id) => { assistant.stopAll(); chat.selectConversation(id); }}
          onNew={handleNewConversation}
          onDelete={(id) => { assistant.stopAll(); chat.deleteConversation(id); }}
          onOpenSettings={() => setSettingsOpen(true)}
          onOpenVoiceSettings={() => setSettingsOpen(true)}
          onCollapse={() => setSidebarCollapsed(true)}
        />
      </div>

      <div className="flex-1 min-w-0 min-h-screen flex flex-col bg-surface-navy ambient-stage-glow relative">
        <Header
          onExpandSidebar={() => setSidebarCollapsed(false)}
          sidebarCollapsed={sidebarCollapsed}
          backendOnline={assistant.backendOnline}
          modelName={assistant.modelName}
          theme={settings.theme}
          onToggleTheme={() => chat.updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main
          id="assistant"
          className="flex-1 flex flex-col justify-between max-w-4xl w-full mx-auto px-gutter-xl pt-gutter-xl pb-gutter-lg gap-gutter-lg"
        >
          <section aria-label="ADITYA Voice Core" className="flex flex-col items-center text-center gap-gutter-lg shrink-0">
            <VoiceOrb status={status} />

            <div className="flex flex-col items-center gap-gutter-xs">
              <h2 className="font-display text-display-lg-mobile md:text-display-lg text-balance">Hello, I&apos;m ADITYA.</h2>
              <p className="font-body text-body-lg text-on-surface-variant text-pretty">Intelligence that listens.</p>
            </div>

            <VoiceStatus
              status={status}
              interimTranscript={assistant.interimTranscript}
              errorMessage={errorMessage || assistant.speechWarning}
              voiceEnabled={settings.voiceEnabled}
              onReset={assistant.stopAll}
            />

            <VoiceControls
              status={status}
              language={settings.language}
              voiceEnabled={settings.voiceEnabled}
              micMuted={micMuted}
              recognitionSupported={assistant.recognitionSupported}
              onToggleMicMute={handleToggleMicMute}
              onSpeak={handleSpeak}
              onStop={assistant.stopAll}
              onToggleLanguage={handleToggleLanguage}
              onToggleVoiceOutput={handleToggleVoiceOutput}
            />
          </section>

          <ChatWindow
            messages={messages}
            status={status}
            streamingMessageId={streamingMessageId}
            replayingMessageId={replayMessageId}
            copiedMessageId={copiedMessageId}
            onCopy={handleCopy}
            onRegenerate={handleRegenerate}
            onReplay={handleReplay}
          />

          <MessageInput
            onSend={handleSend}
            onVoiceInput={handleSpeak}
            disabled={status === 'listening' || status === 'processing' || status === 'speaking'}
            recognitionSupported={assistant.recognitionSupported}
          />
        </main>
      </div>

      <AssistantStatusPanel
        status={status}
        language={settings.language}
        voiceEnabled={settings.voiceEnabled}
        recognitionSupported={assistant.recognitionSupported}
        speechSupported={assistant.speechSupported}
        onQuickPrompt={handleSend}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        voices={assistant.voices}
        onClose={() => setSettingsOpen(false)}
        onUpdate={chat.updateSettings}
        onClearHistory={() => {
          assistant.stopAll();
          chat.clearAllConversations();
        }}
      />
    </div>
  );
}
