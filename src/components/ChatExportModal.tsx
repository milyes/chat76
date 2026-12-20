import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Download, X, Copy, Check, FileJson, FileText, FileCode, Code2,
  MessageSquare, Layers, Eye, Sparkles, Clock, Database, Globe
} from 'lucide-react';
import hljs from 'highlight.js';
import { Language, Message, NansMode } from '../lib/gemini';
import { copyToClipboard } from '../lib/clipboard';
import {
  ExportContentMode,
  ExportFormat,
  ExportScope,
  ExportableSession,
  ExtractedCodeSnippet,
  buildFormattedExport,
  formatBytes,
  triggerFileDownload,
} from '../lib/exportHelper';

export interface ChatExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialFormat?: ExportFormat;
  language: Language;
  activeSessionId: string | null;
  activeMode: NansMode;
  activeModel: string;
  customSystemPrompt?: string;
  messages: Message[];
  sessions: ExportableSession[];
  showToast: (msg: string) => void;
}

export const ChatExportModal: React.FC<ChatExportModalProps> = ({
  isOpen,
  onClose,
  initialFormat = 'md',
  language,
  activeSessionId,
  activeMode,
  activeModel,
  customSystemPrompt,
  messages,
  sessions,
  showToast,
}) => {
  const isFR = language === 'FR';

  const [format, setFormat] = useState<ExportFormat>(initialFormat);
  const [scope, setScope] = useState<ExportScope>('active');
  const [contentMode, setContentMode] = useState<ExportContentMode>('full');
  const [includeTimestamps, setIncludeTimestamps] = useState(true);
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeGeneratedAssets, setIncludeGeneratedAssets] = useState(true);
  const [includeSystemPayloads, setIncludeSystemPayloads] = useState(false);
  const [prettyPrintJson, setPrettyPrintJson] = useState(true);

  const [rightTab, setRightTab] = useState<'preview' | 'snippets'>('preview');
  const [isOutputCopied, setIsOutputCopied] = useState(false);
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormat(initialFormat);
      if (messages.length === 0 && sessions.length > 0) {
        setScope('all-sessions');
      } else {
        setScope('active');
      }
      setIsOutputCopied(false);
    }
  }, [isOpen, initialFormat, messages.length, sessions.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const activeSessionTitle = useMemo(() => {
    const existing = sessions.find((s) => s.id === activeSessionId);
    if (existing?.title) return existing.title;
    const firstUser = messages.find((m) => m.role === 'user')?.content?.trim();
    if (!firstUser) return isFR ? 'Session Active' : 'Active Session';
    return firstUser.length > 48 ? `${firstUser.slice(0, 48)}...` : firstUser;
  }, [sessions, activeSessionId, messages, isFR]);

  const totalUniqueSessionCount = useMemo(() => {
    const ids = new Set(sessions.map((s) => s.id));
    if (messages.length > 0) ids.add(activeSessionId || 'active-session');
    return ids.size;
  }, [sessions, messages.length, activeSessionId]);

  const exportResult = useMemo(
    () =>
      buildFormattedExport({
        format,
        scope,
        contentMode,
        language,
        activeSessionId,
        activeSessionTitle,
        activeMode,
        activeModel,
        customSystemPrompt,
        messages,
        sessions,
        includeTimestamps,
        includeMetadata,
        includeSystemPayloads,
        includeGeneratedAssets,
        prettyPrintJson,
      }),
    [
      format,
      scope,
      contentMode,
      language,
      activeSessionId,
      activeSessionTitle,
      activeMode,
      activeModel,
      customSystemPrompt,
      messages,
      sessions,
      includeTimestamps,
      includeMetadata,
      includeSystemPayloads,
      includeGeneratedAssets,
      prettyPrintJson,
    ]
  );

  const previewTruncated = exportResult.content.length > 180000;
  const displayedPreview = useMemo(() => {
    const raw = previewTruncated
      ? `${exportResult.content.slice(0, 180000)}\n\n... [${isFR ? 'Aperçu tronqué — le téléchargement contiendra l\'intégralité du fichier' : 'Preview truncated — downloaded file includes full content'}]`
      : exportResult.content;
    return raw;
  }, [exportResult.content, previewTruncated, isFR]);

  const handleDownload = () => {
    if (exportResult.messageCount === 0) {
      showToast(isFR ? 'Aucun message à exporter' : 'No messages to export');
      return;
    }
    triggerFileDownload(exportResult.content, exportResult.filename, exportResult.mimeType);
    showToast(
      isFR
        ? `Export enregistré : ${exportResult.filename}`
        : `Export downloaded: ${exportResult.filename}`
    );
  };

  const handleCopyOutput = async () => {
    const ok = await copyToClipboard(exportResult.content);
    if (ok) {
      setIsOutputCopied(true);
      showToast(
        isFR
          ? `Sortie ${format.toUpperCase()} copiée dans le presse-papiers`
          : `Formatted ${format.toUpperCase()} copied to clipboard`
      );
      setTimeout(() => setIsOutputCopied(false), 2000);
    } else {
      showToast(isFR ? 'Impossible de copier la sortie' : 'Failed to copy output');
    }
  };

  const handleCopySnippet = async (snippet: ExtractedCodeSnippet) => {
    const ok = await copyToClipboard(snippet.code);
    if (ok) {
      setCopiedSnippetId(snippet.id);
      showToast(
        isFR
          ? `Extrait "${snippet.suggestedFilename}" copié`
          : `Snippet "${snippet.suggestedFilename}" copied`
      );
      setTimeout(() => setCopiedSnippetId(null), 1800);
    }
  };

  const handleDownloadSnippet = (snippet: ExtractedCodeSnippet) => {
    triggerFileDownload(snippet.code, snippet.suggestedFilename, 'text/plain');
    showToast(
      isFR
        ? `Fichier "${snippet.suggestedFilename}" téléchargé`
        : `Downloaded "${snippet.suggestedFilename}"`
    );
  };

  const highlightSnippet = (code: string, lang: string): string => {
    const sample = code.length > 20000 ? `${code.slice(0, 20000)}\n...` : code;
    try {
      if (lang && hljs.getLanguage(lang)) {
        return hljs.highlight(sample, { language: lang }).value;
      }
      return hljs.highlightAuto(sample).value;
    } catch {
      return sample
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
    }
  };

  const languageEntries = Object.entries(exportResult.languageBreakdown);
  const canDownload =
    exportResult.messageCount > 0 &&
    (contentMode !== 'snippets-only' || exportResult.snippetCount > 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xl"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-6xl max-h-[92vh] overflow-hidden rounded-3xl glass-panel border border-orange-500/50 bg-[#090403]/98 shadow-[0_0_60px_rgba(249,115,22,0.3)] flex flex-col font-mono"
          >
            {/* Header */}
            <div className="p-4 sm:p-5 border-b border-orange-500/30 bg-gradient-to-r from-[#1c0c06] via-[#2a1107] to-[#1c0c06] flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-950/60 flex-shrink-0">
                  <Download className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-extrabold text-base text-white tracking-wide">
                      {isFR
                        ? 'Export Conversation & Extraits de Code'
                        : 'Export Conversation & Code Snippets'}
                    </h2>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40 font-bold uppercase">
                      JSON / MD
                    </span>
                  </div>
                  <p className="text-[11px] text-white/50 truncate">
                    {isFR
                      ? 'Archive structurée avec détection automatique des blocs de code et téléchargement instantané'
                      : 'Structured archive with automatic code block extraction, live preview, and instant download'}
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer flex-shrink-0"
                title={isFR ? 'Fermer' : 'Close'}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-0">
              {/* Left Configuration Column */}
              <div className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-white/10 overflow-y-auto p-4 sm:p-5 space-y-5 bg-white/[0.015]">
                {/* Format Selector */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                    {isFR ? 'Format de fichier' : 'Export Format'}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setFormat('md')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        format === 'md'
                          ? 'bg-orange-600/25 border-orange-400 text-white shadow-[0_0_15px_rgba(249,115,22,0.25)]'
                          : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-white/70'
                      }`}
                    >
                      <FileText className={`w-4 h-4 flex-shrink-0 ${format === 'md' ? 'text-amber-300' : 'text-white/40'}`} />
                      <div>
                        <div className="text-xs font-bold">Markdown</div>
                        <div className="text-[10px] text-white/50">.md</div>
                      </div>
                    </button>
                    <button
                      onClick={() => setFormat('json')}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                        format === 'json'
                          ? 'bg-orange-600/25 border-orange-400 text-white shadow-[0_0_15px_rgba(249,115,22,0.25)]'
                          : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-white/70'
                      }`}
                    >
                      <FileJson className={`w-4 h-4 flex-shrink-0 ${format === 'json' ? 'text-amber-300' : 'text-white/40'}`} />
                      <div>
                        <div className="text-xs font-bold">JSON</div>
                        <div className="text-[10px] text-white/50">.json</div>
                      </div>
                    </button>
                  </div>
                </div>

                {/* Scope Selector */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                    {isFR ? 'Portée' : 'Scope'}
                  </label>
                  <div className="space-y-1.5">
                    <button
                      onClick={() => setScope('active')}
                      disabled={messages.length === 0}
                      className={`w-full px-3 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between text-xs ${
                        messages.length === 0
                          ? 'bg-white/[0.02] border-white/5 text-white/30 cursor-not-allowed'
                          : scope === 'active'
                            ? 'bg-orange-600/20 border-orange-400/80 text-white cursor-pointer'
                            : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-white/70 cursor-pointer'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <MessageSquare className="w-3.5 h-3.5 text-orange-400" />
                        <span>{isFR ? 'Session active' : 'Active session'}</span>
                      </span>
                      <span className="text-[10px] text-white/50">{messages.length} msg</span>
                    </button>

                    <button
                      onClick={() => setScope('all-sessions')}
                      disabled={totalUniqueSessionCount === 0}
                      className={`w-full px-3 py-2.5 rounded-xl border text-left transition-all flex items-center justify-between text-xs ${
                        totalUniqueSessionCount === 0
                          ? 'bg-white/[0.02] border-white/5 text-white/30 cursor-not-allowed'
                          : scope === 'all-sessions'
                            ? 'bg-orange-600/20 border-orange-400/80 text-white cursor-pointer'
                            : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-white/70 cursor-pointer'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Layers className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isFR ? 'Toutes les sessions' : 'All saved sessions'}</span>
                      </span>
                      <span className="text-[10px] text-white/50">{totalUniqueSessionCount}</span>
                    </button>
                  </div>
                </div>

                {/* Content Mode */}
                <div className="space-y-2">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-orange-300">
                    {isFR ? 'Contenu inclus' : 'Include'}
                  </label>
                  <div className="space-y-1.5">
                    {(
                      [
                        {
                          id: 'full',
                          icon: Sparkles,
                          label: isFR ? 'Conversation + Extraits de code' : 'Conversation + Code Snippets',
                        },
                        {
                          id: 'snippets-only',
                          icon: Code2,
                          label: isFR ? 'Extraits de code uniquement' : 'Code Snippets Only',
                        },
                        {
                          id: 'conversation-only',
                          icon: MessageSquare,
                          label: isFR ? 'Historique seul' : 'Conversation Only',
                        },
                      ] as const
                    ).map((item) => {
                      const Icon = item.icon;
                      const isActive = contentMode === item.id;
                      return (
                        <button
                          key={item.id}
                          onClick={() => setContentMode(item.id)}
                          className={`w-full px-3 py-2 rounded-xl border text-left transition-all flex items-center gap-2 text-xs cursor-pointer ${
                            isActive
                              ? 'bg-orange-600/20 border-orange-400/80 text-white'
                              : 'bg-white/[0.03] hover:bg-white/[0.07] border-white/10 text-white/70'
                          }`}
                        >
                          <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-amber-300' : 'text-white/40'}`} />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Options */}
                <div className="space-y-2.5 pt-2 border-t border-white/10 text-xs">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-orange-300 block">
                    {isFR ? 'Options de formatage' : 'Formatting Options'}
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeTimestamps}
                      onChange={(e) => setIncludeTimestamps(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <Clock className="w-3.5 h-3.5 text-white/40" />
                    <span>{isFR ? 'Inclure les horodatages' : 'Include timestamps'}</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeMetadata}
                      onChange={(e) => setIncludeMetadata(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <Database className="w-3.5 h-3.5 text-white/40" />
                    <span>{isFR ? 'Inclure les métadonnées (modèle, tokens)' : 'Include metadata (model, tokens)'}</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeGeneratedAssets}
                      onChange={(e) => setIncludeGeneratedAssets(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <Globe className="w-3.5 h-3.5 text-white/40" />
                    <span>{isFR ? 'Métadonnées médias / sites générés' : 'Generated media & site metadata'}</span>
                  </label>

                  <label className="flex items-center gap-2.5 cursor-pointer text-white/80 hover:text-white">
                    <input
                      type="checkbox"
                      checked={includeSystemPayloads}
                      onChange={(e) => setIncludeSystemPayloads(e.target.checked)}
                      className="accent-orange-500 rounded"
                    />
                    <FileCode className="w-3.5 h-3.5 text-white/40" />
                    <span>{isFR ? 'Payloads système Z-Puce' : 'Z-Puce system payloads'}</span>
                  </label>

                  {format === 'json' && (
                    <label className="flex items-center gap-2.5 cursor-pointer text-white/80 hover:text-white">
                      <input
                        type="checkbox"
                        checked={prettyPrintJson}
                        onChange={(e) => setPrettyPrintJson(e.target.checked)}
                        className="accent-orange-500 rounded"
                      />
                      <FileJson className="w-3.5 h-3.5 text-white/40" />
                      <span>{isFR ? 'Indenter le JSON (2 espaces)' : 'Pretty-print JSON (2 spaces)'}</span>
                    </label>
                  )}
                </div>

                {/* Detected Languages Summary */}
                {languageEntries.length > 0 && (
                  <div className="pt-3 border-t border-white/10 space-y-2">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-white/50">
                      {isFR ? 'Langages détectés' : 'Detected Languages'}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {languageEntries.map(([lang, count]) => (
                        <span
                          key={lang}
                          className="px-2 py-0.5 rounded-md bg-orange-500/15 border border-orange-500/30 text-orange-200 text-[10px]"
                        >
                          {lang}: <strong>{count}</strong>
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Right Preview & Snippets Panel */}
              <div className="lg:col-span-8 flex flex-col min-h-[340px] overflow-hidden bg-[#060201]">
                {/* Right Panel Tab Header */}
                <div className="px-4 py-2.5 border-b border-white/10 bg-black/50 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1 bg-white/[0.04] border border-white/10 rounded-xl p-0.5">
                    <button
                      onClick={() => setRightTab('preview')}
                      className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer font-bold ${
                        rightTab === 'preview'
                          ? 'bg-orange-600/30 text-orange-200 border border-orange-500/40'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isFR ? `Aperçu (${format.toUpperCase()})` : `Preview (${format.toUpperCase()})`}</span>
                    </button>
                    <button
                      onClick={() => setRightTab('snippets')}
                      className={`px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer font-bold ${
                        rightTab === 'snippets'
                          ? 'bg-orange-600/30 text-orange-200 border border-orange-500/40'
                          : 'text-white/60 hover:text-white'
                      }`}
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>
                        {isFR
                          ? `Extraits de code (${exportResult.snippetCount})`
                          : `Code Snippets (${exportResult.snippetCount})`}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center gap-3 text-[11px] text-white/50">
                    <span>{exportResult.messageCount} msg</span>
                    <span>•</span>
                    <span>{exportResult.snippetCount} {isFR ? 'extraits' : 'snippets'}</span>
                    <span>•</span>
                    <span className="text-orange-300 font-bold">{formatBytes(exportResult.byteSize)}</span>
                  </div>
                </div>

                {/* Right Panel Scrollable Content */}
                <div className="flex-1 overflow-y-auto p-4">
                  {rightTab === 'preview' ? (
                    exportResult.messageCount === 0 ? (
                      <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center text-white/40 space-y-2">
                        <FileText className="w-8 h-8 text-white/20" />
                        <p className="text-xs">
                          {isFR
                            ? 'Aucune conversation disponible à exporter pour le moment.'
                            : 'No conversation history available to export yet.'}
                        </p>
                      </div>
                    ) : (
                      <div className="rounded-2xl border border-white/10 bg-[#0b0503] overflow-hidden">
                        <div className="px-3.5 py-2 border-b border-white/10 bg-white/[0.03] flex items-center justify-between text-[11px] text-white/60 gap-2">
                          <span className="truncate text-orange-200 font-bold">{exportResult.filename}</span>
                          <span className="flex-shrink-0">
                            {exportResult.lineCount.toLocaleString()} {isFR ? 'lignes' : 'lines'}
                          </span>
                        </div>
                        <pre className="p-4 text-[11.5px] leading-relaxed text-slate-200/90 whitespace-pre-wrap break-words overflow-x-auto select-all max-h-[52vh]">
                          {displayedPreview}
                        </pre>
                      </div>
                    )
                  ) : exportResult.snippets.length === 0 ? (
                    <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center text-white/40 space-y-2">
                      <Code2 className="w-8 h-8 text-white/20" />
                      <p className="text-xs">
                        {isFR
                          ? 'Aucun bloc de code détecté dans cette sélection.'
                          : 'No fenced code blocks or generated websites found in this selection.'}
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {exportResult.snippets.map((snip) => (
                        <div
                          key={snip.id}
                          className="rounded-2xl border border-white/10 bg-[#0b0503] overflow-hidden"
                        >
                          <div className="px-3.5 py-2 border-b border-white/10 bg-white/[0.03] flex flex-wrap items-center justify-between gap-2 text-[11px]">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold uppercase text-[10px]">
                                {snip.language}
                              </span>
                              <span className="text-white font-bold truncate">{snip.suggestedFilename}</span>
                              <span className="text-white/40">
                                Msg #{snip.messageNumber} · {snip.lineCount} {isFR ? 'lignes' : 'lines'}
                              </span>
                              {snip.source === 'generated-website' && (
                                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[9px] uppercase">
                                  WEB
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => handleCopySnippet(snip)}
                                className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-orange-500/20 border border-white/10 text-white/80 hover:text-orange-200 flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                {copiedSnippetId === snip.id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-300">{isFR ? 'Copié' : 'Copied'}</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>{isFR ? 'Copier' : 'Copy'}</span>
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => handleDownloadSnippet(snip)}
                                className="px-2.5 py-1 rounded-lg bg-orange-600/25 hover:bg-orange-600/40 border border-orange-500/40 text-orange-200 flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>.{snip.extension}</span>
                              </button>
                            </div>
                          </div>
                          <pre className="p-3.5 text-[11px] leading-relaxed overflow-x-auto max-h-60 hljs bg-[#080402]">
                            <code
                              dangerouslySetInnerHTML={{
                                __html: highlightSnippet(snip.code, snip.language),
                              }}
                            />
                          </pre>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Action Bar */}
            <div className="p-4 border-t border-white/10 bg-[#0d0604]/95 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-[11px] text-white/50 truncate max-w-full">
                <span className="text-white/30">{isFR ? 'Fichier : ' : 'File: '}</span>
                <span className="text-orange-200 font-bold">{exportResult.filename}</span>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={handleCopyOutput}
                  disabled={!canDownload}
                  className={`px-4 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
                    !canDownload
                      ? 'bg-white/5 border-white/10 text-white/30 cursor-not-allowed'
                      : 'bg-white/5 hover:bg-white/10 border-white/15 text-white cursor-pointer'
                  }`}
                >
                  {isOutputCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">{isFR ? 'Copié' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-orange-400" />
                      <span>{isFR ? `Copier ${format.toUpperCase()}` : `Copy ${format.toUpperCase()}`}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownload}
                  disabled={!canDownload}
                  className={`px-5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-lg ${
                    !canDownload
                      ? 'bg-white/10 text-white/30 cursor-not-allowed'
                      : 'bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-white shadow-orange-950/60 cursor-pointer'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {isFR
                      ? `Télécharger .${format.toUpperCase()}`
                      : `Download .${format.toUpperCase()}`}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
