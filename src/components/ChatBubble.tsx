import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Bot, User, Copy, Check, Clock, Volume2, VolumeX, FileDown, 
  Terminal, Zap, Activity, Cpu, Image as ImageIcon, FileText,
  Sparkles, Maximize2, Download, X
} from 'lucide-react';
import { Message, Language, NansMode } from '../lib/gemini';
import { MarkdownRenderer } from './MarkdownRenderer';
import { SystemPayloadViewer } from './SystemPayloadViewer';
import { createZPucePayload } from '../lib/payloadHelper';
import { getEstimatedReadingTime } from './ChatInterface';
import { NansImageFrame } from './NansImageFrame';
import { NansVideoFrame } from './NansVideoFrame';
import { NansWebsiteFrame } from './NansWebsiteFrame';

export interface ChatBubbleProps {
  message: Message;
  index: number;
  isStreamingThis: boolean;
  isLoading: boolean;
  isLastMessage: boolean;
  language: Language;
  speakingMessageId: string | null;
  copiedMessageId: string | null;
  showSystemLogs: boolean;
  isInspected: boolean;
  selectedModel: string;
  currentMode: NansMode;
  isLocalZeroMode: boolean;
  temperature: number;
  onCopyMessage: (content: string, id: string) => void;
  onToggleTTS: (id: string, text: string) => void;
  onDownloadMessage: (msg: Message) => void;
  onToggleMessageLogs: (id: string) => void;
  showToast: (msg: string) => void;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({
  message,
  index,
  isStreamingThis,
  isLoading,
  isLastMessage,
  language,
  speakingMessageId,
  copiedMessageId,
  showSystemLogs,
  isInspected,
  selectedModel,
  currentMode,
  isLocalZeroMode,
  temperature,
  onCopyMessage,
  onToggleTTS,
  onDownloadMessage,
  onToggleMessageLogs,
  showToast
}) => {
  const isUser = message.role === 'user';
  const readingTime = getEstimatedReadingTime(message.content, language);

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className={`flex gap-3 lg:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      {/* Bot Avatar */}
      {!isUser && (
        <div
          className={`flex-shrink-0 w-8 h-8 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center mt-1 shadow-lg shadow-orange-950/50 glow-primary ${
            isStreamingThis ? 'animate-pulse ring-2 ring-orange-500/50' : ''
          }`}
        >
          <Bot className="w-4 h-4 text-white" />
        </div>
      )}

      <div className={`max-w-[88%] lg:max-w-[82%] group relative ${isUser ? 'text-right' : 'text-left'}`}>
        {/* Header bar above message */}
        <div className="flex items-center justify-between mb-1 px-1 font-mono text-[10px] uppercase text-white/30">
          {isUser ? (
            <div className="flex items-center justify-between w-full">
              <button
                onClick={() => onCopyMessage(message.content, `user-${message.id || index}`)}
                className="opacity-0 group-hover:opacity-100 flex items-center gap-1 px-2 py-0.5 rounded bg-white/5 hover:bg-orange-500/20 text-white/50 hover:text-orange-200 border border-white/10 transition-all cursor-pointer text-[9.5px]"
                title={language === 'FR' ? "Copier l'invite utilisateur" : "Copy user prompt"}
              >
                {copiedMessageId === `user-${message.id || index}` ? (
                  <>
                    <Check className="w-2.5 h-2.5 text-green-400" />
                    <span className="text-green-400 font-bold">Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-2.5 h-2.5 text-orange-400" />
                    <span>{language === 'FR' ? 'Copier Invite' : 'Copy Prompt'}</span>
                  </>
                )}
              </button>
              <span className="text-orange-400/80">User_Terminal</span>
            </div>
          ) : (
            <div className="flex items-center justify-between w-full">
              {isStreamingThis ? (
                <span className="text-orange-400 font-bold flex items-center gap-1.5 animate-pulse">
                  <Zap className="w-3 h-3 text-orange-400 animate-spin" />
                  <span>
                    MILYES-IA V9 • {language === 'FR' ? 'STREAMING FLUX NEURAL...' : 'STREAMING NEURAL RESPONSE...'}
                  </span>
                </span>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-orange-400/90 font-bold flex items-center gap-1">
                    MILYES-IA V9
                    {message.latencyMs && (
                      <span className="text-[9px] text-white/30 font-normal">
                        ({message.latencyMs}ms)
                      </span>
                    )}
                  </span>

                  {/* Estimated Reading Time Badge */}
                  {readingTime && (
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-mono text-[9px] border transition-all ${
                        readingTime.isLong
                          ? 'bg-orange-500/15 border-orange-500/40 text-orange-300 shadow-[0_0_8px_rgba(249,115,22,0.15)] font-semibold'
                          : 'bg-white/5 border-white/10 text-white/60'
                      }`}
                      title={
                        language === 'FR'
                          ? `Temps de lecture estimé: ${readingTime.display} (${readingTime.words} mots, vitesse moyenne 200 mots/min)`
                          : `Estimated reading time: ${readingTime.display} (${readingTime.words} words, ~200 WPM)`
                      }
                    >
                      <Clock className={`w-2.5 h-2.5 ${readingTime.isLong ? 'text-orange-400' : 'text-white/40'}`} />
                      <span>{language === 'FR' ? `${readingTime.display} de lecture` : `${readingTime.display} read`}</span>
                      {readingTime.isLong && (
                        <span className="text-[8.5px] text-orange-400/70 hidden sm:inline font-normal">
                          • {readingTime.words} {language === 'FR' ? 'mots' : 'words'}
                        </span>
                      )}
                    </span>
                  )}
                </div>
              )}

              {message.content && !isStreamingThis && (
                <div className="flex items-center gap-1.5">
                  {/* Text-to-Speech Button */}
                  <button
                    onClick={() => onToggleTTS(message.id, message.content)}
                    className={`flex items-center gap-1 px-2 py-0.5 rounded-md border transition-all cursor-pointer ${
                      speakingMessageId === message.id
                        ? 'bg-orange-500/30 border-orange-500/60 text-orange-200 animate-pulse shadow-[0_0_12px_rgba(249,115,22,0.4)]'
                        : 'bg-white/5 hover:bg-orange-500/20 text-white/70 hover:text-orange-300 border-white/10'
                    }`}
                    title={
                      speakingMessageId === message.id
                        ? (language === 'FR' ? "Arrêter la synthèse vocale" : "Stop Text-to-Speech")
                        : (language === 'FR' ? "Écouter la réponse (Text-to-Speech)" : "Read response aloud (Text-to-Speech)")
                    }
                  >
                    {speakingMessageId === message.id ? (
                      <>
                        <VolumeX className="w-3 h-3 text-orange-400 animate-bounce" />
                        <span className="text-[10px] text-orange-300 font-bold">{language === 'FR' ? 'Stop' : 'Stop'}</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-3 h-3 text-orange-400" />
                        <span className="text-[10px]">{language === 'FR' ? 'Écouter' : 'TTS'}</span>
                      </>
                    )}
                  </button>

                  {/* Copy to Clipboard Button (Header) */}
                  <button
                    onClick={() => onCopyMessage(message.content, message.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-md border transition-all cursor-pointer font-mono font-medium shadow-sm ${
                      copiedMessageId === message.id
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 shadow-[0_0_10px_rgba(16,185,129,0.3)]'
                        : 'bg-white/5 hover:bg-orange-500/25 text-white/80 hover:text-orange-200 border-white/10 hover:border-orange-500/40'
                    }`}
                    title={language === 'FR' ? "Copier la réponse dans le presse-papiers" : "Copy full response to clipboard"}
                  >
                    {copiedMessageId === message.id ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span className="text-emerald-400 text-[10px] font-bold">{language === 'FR' ? 'Copié !' : 'Copied!'}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3 text-orange-400" />
                        <span className="text-[10px] font-semibold">{language === 'FR' ? 'Copier' : 'Copy'}</span>
                      </>
                    )}
                  </button>

                  {/* Download Button */}
                  <button
                    onClick={() => onDownloadMessage(message)}
                    className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 hover:bg-orange-500/20 text-white/70 hover:text-orange-300 border border-white/10 transition-all cursor-pointer"
                    title={language === 'FR' ? "Télécharger cette réponse (.md)" : "Download response (.md)"}
                  >
                    <FileDown className="w-3 h-3 text-orange-400" />
                    <span className="text-[10px]">{language === 'FR' ? 'Télécharger' : 'Download'}</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Message Content Bubble Container */}
        <div
          className={`p-4 lg:p-5 rounded-2xl border transition-all text-left ${
            isUser
              ? 'bg-orange-600/20 border-orange-500/40 text-orange-100 rounded-tr-none shadow-md'
              : isStreamingThis
                ? 'glass-panel text-white/90 border-orange-500/60 rounded-tl-none shadow-[0_0_25px_rgba(249,115,22,0.25)] bg-gradient-to-r from-[#0d0705]/95 via-[#1a0c07]/95 to-[#0d0705]/95 animate-nans-glow'
                : 'glass-panel text-white/90 border-white/10 rounded-tl-none shadow-xl bg-[#0d0705]/80'
          }`}
        >
          {isUser ? (
            <div className="space-y-2">
              {/* Markdown Rendered User Message Content: supports code blocks and lists */}
              <MarkdownRenderer content={message.content} role="user" />

              {/* Render Attachment Badges in User Bubbles */}
              {message.attachments && message.attachments.length > 0 && (
                <div className="pt-2 border-t border-orange-500/30 flex flex-wrap gap-1.5">
                  {message.attachments.map((att, attIdx) => (
                    <div
                      key={attIdx}
                      className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/40 border border-orange-500/30 font-mono text-[10px] text-orange-200"
                    >
                      {att.type === 'image' ? (
                        <ImageIcon className="w-3 h-3 text-amber-300" />
                      ) : (
                        <FileText className="w-3 h-3 text-orange-400" />
                      )}
                      <span className="truncate max-w-[150px]">{att.name}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              {message.content ? (
                /* Markdown Rendered Assistant Message Content: full syntax highlighting, code blocks, lists, tables */
                <MarkdownRenderer content={message.content} isStreaming={isStreamingThis} role="model" />
              ) : (
                isLoading && isLastMessage ? (
                  <div className="flex items-center gap-2.5 text-orange-400 font-mono text-xs py-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-ping" />
                    <span className="flex items-center gap-1.5 font-bold tracking-wide">
                      <span>
                        {language === 'FR' ? 'INITIALISATION DU FLUX NEURAL NANS...' : 'INITIALIZING NANS NEURAL STREAM...'}
                      </span>
                      <span className="inline-block w-2.5 h-4 bg-gradient-to-t from-orange-600 to-amber-400 rounded-[2px] animate-nans-cursor" />
                    </span>
                  </div>
                ) : null
              )}
            </div>
          )}

          {/* Render Generated Image with authentic NANS-Style Frame */}
          {message.generatedImage && (
            <NansImageFrame
              imageUrl={message.generatedImage.url}
              prompt={message.generatedImage.prompt}
              model={message.generatedImage.model || 'imagen-3.0-generate-002'}
              aspectRatio={message.generatedImage.aspectRatio || '1:1'}
              style={message.generatedImage.style}
              seed={message.generatedImage.seed}
              latencyMs={message.generatedImage.latencyMs}
              isSuperLocal={message.generatedImage.isSuperLocal}
              showToast={showToast}
              language={language}
            />
          )}

          {/* Render Generated Video with authentic NANS-Style Frame */}
          {message.generatedVideo && (
            <NansVideoFrame
              videoUrl={message.generatedVideo.url}
              prompt={message.generatedVideo.prompt}
              model={message.generatedVideo.model || 'veo-2.0-generate-001'}
              aspectRatio={message.generatedVideo.aspectRatio || '16:9'}
              durationSeconds={message.generatedVideo.durationSeconds || 5}
              fps={message.generatedVideo.fps || 30}
              cameraMotion={message.generatedVideo.cameraMotion}
              style={message.generatedVideo.style}
              seed={message.generatedVideo.seed}
              latencyMs={message.generatedVideo.latencyMs}
              isSuperLocal={message.generatedVideo.isSuperLocal}
              showToast={showToast}
              language={language}
            />
          )}

          {/* Render IA_BUILDER_CREATE_WEBSITE with live interactive preview frame */}
          {message.generatedWebsite && (
            <NansWebsiteFrame
              title={message.generatedWebsite.title}
              htmlContent={message.generatedWebsite.htmlContent}
              engine={message.generatedWebsite.engine}
              latencyMs={message.generatedWebsite.latencyMs}
              tokensEstimate={message.generatedWebsite.tokensEstimate}
              isLocalZero={message.generatedWebsite.isLocalZero}
              showToast={showToast}
              language={language}
            />
          )}

          {/* Floating Real-Time NANS Telemetry Status Panel during Stream Generation */}
          {isStreamingThis && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 6, scale: 0.96 }}
              className="mt-2.5 p-2 px-3.5 rounded-xl bg-gradient-to-r from-[#170a04]/95 via-[#240e06]/95 to-[#170a04]/95 border border-orange-500/60 shadow-[0_0_20px_rgba(249,115,22,0.35)] backdrop-blur-md flex flex-wrap items-center justify-between gap-2.5 font-mono text-[10px] text-orange-200"
            >
              <div className="flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span>
                </span>
                <span className="font-bold text-orange-300 tracking-wider flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
                  <span>NANS_TELEMETRY</span>
                </span>
              </div>

              <div className="flex items-center gap-2.5 divide-x divide-orange-500/30 text-white/90">
                <div className="flex items-center gap-1.5 pl-1">
                  <span className="text-white/40 uppercase text-[9px]">{language === 'FR' ? 'Tokens :' : 'Tokens:'}</span>
                  <span className="font-bold text-amber-300 font-mono text-[11px]">
                    ~{Math.max(1, Math.ceil((message.content?.length || 0) / 3.8))}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 pl-2.5">
                  <span className="text-white/40 uppercase text-[9px]">{language === 'FR' ? 'Vitesse :' : 'Speed:'}</span>
                  <span className="font-bold text-emerald-300 font-mono text-[11px]">
                    ~{Math.min(125, Math.max(28, Math.round(((message.content?.length || 0) / 3.8) / 0.75)))} tok/s
                  </span>
                </div>

                <div className="flex items-center gap-1.5 pl-2.5 hidden sm:flex">
                  <span className="text-white/40 uppercase text-[9px]">{language === 'FR' ? 'Latence :' : 'Latency:'}</span>
                  <span className="font-bold text-cyan-300 font-mono text-[11px]">
                    {message.latencyMs ? `${message.latencyMs}ms` : '< 1.2ms'}
                  </span>
                </div>

                <div className="flex items-center gap-1 pl-2.5">
                  <Cpu className="w-3.5 h-3.5 text-orange-400 animate-spin" />
                  <span className="text-[9.5px] text-orange-300 font-bold uppercase tracking-wider">Z-PUCE V9</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Copy, Download & TTS Footer Bar inside assistant bubble */}
          {!isUser && message.content && (
            <div className="mt-3 pt-2 border-t border-white/5 flex justify-between items-center gap-2">
              <div className="flex items-center gap-2 text-[10px] font-mono text-white/30 uppercase">
                <span>
                  {message.tokensEstimate ? `~${message.tokensEstimate} tokens` : 'AI Output'}
                </span>
                {readingTime && (
                  <>
                    <span className="text-white/20">•</span>
                    <span 
                      className="flex items-center gap-1 text-orange-300/80 normal-case hover:text-orange-200 transition-colors"
                      title={language === 'FR' ? `Volume: ${readingTime.words} mots (~200 mpm)` : `Volume: ${readingTime.words} words (~200 WPM)`}
                    >
                      <Clock className="w-2.5 h-2.5 text-orange-400" />
                      <span>{language === 'FR' ? `${readingTime.display} de lecture` : `${readingTime.display} read`}</span>
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                {/* Text-To-Speech (TTS) Button */}
                <button
                  onClick={() => onToggleTTS(message.id, message.content)}
                  className={`p-1 px-2.5 rounded-md font-mono text-[10px] flex items-center gap-1.5 transition-all border cursor-pointer ${
                    speakingMessageId === message.id
                      ? 'bg-orange-500/30 border-orange-500/60 text-orange-200 animate-pulse glow-primary font-bold'
                      : 'bg-white/5 hover:bg-orange-500/20 text-white/70 hover:text-orange-200 border-white/10'
                  }`}
                  title={
                    speakingMessageId === message.id
                      ? (language === 'FR' ? "Arrêter la lecture" : "Stop Speech")
                      : (language === 'FR' ? "Écouter la réponse avec la synthèse vocale" : "Listen to response with Text-to-Speech")
                  }
                >
                  {speakingMessageId === message.id ? (
                    <>
                      <VolumeX className="w-3 h-3 text-orange-400 animate-bounce" />
                      <span className="text-orange-300 font-bold">{language === 'FR' ? 'Stop Écoute' : 'Stop TTS'}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3 text-orange-400" />
                      <span>{language === 'FR' ? 'Écouter' : 'Read Aloud'}</span>
                    </>
                  )}
                </button>

                {/* Copy Full Response Button */}
                <button
                  onClick={() => onCopyMessage(message.content, message.id)}
                  className={`p-1 px-3 rounded-md font-mono text-[10.5px] flex items-center gap-1.5 transition-all border font-medium cursor-pointer shadow-sm ${
                    copiedMessageId === message.id
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
                      : 'bg-white/5 hover:bg-orange-500/25 text-white/80 hover:text-orange-200 border-white/10 hover:border-orange-500/40'
                  }`}
                  title={language === 'FR' ? "Copier l'intégralité de la réponse dans le presse-papiers" : "Copy complete response to clipboard"}
                >
                  {copiedMessageId === message.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-bold">{language === 'FR' ? 'Copié !' : 'Copied!'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-orange-400" />
                      <span>{language === 'FR' ? 'Copier la réponse' : 'Copy Response'}</span>
                    </>
                  )}
                </button>

                {/* System Logs / Payload JSON Toggle Button */}
                <button
                  onClick={() => onToggleMessageLogs(message.id)}
                  className={`p-1 px-2.5 rounded-md font-mono text-[10px] flex items-center gap-1.5 transition-all border cursor-pointer ${
                    showSystemLogs || isInspected
                      ? 'bg-orange-500/25 border-orange-500/60 text-orange-200 shadow-[0_0_8px_rgba(249,115,22,0.25)] font-bold'
                      : 'bg-white/5 hover:bg-orange-500/20 text-white/60 hover:text-orange-200 border-white/10'
                  }`}
                  title={language === 'FR' ? "Afficher les Logs Système & Payload JSON Z-Puce" : "Inspect System Logs & Z-Puce JSON Payload"}
                >
                  <Terminal className="w-3 h-3 text-orange-400" />
                  <span>{language === 'FR' ? 'Logs JSON' : 'Logs JSON'}</span>
                </button>

                <button
                  onClick={() => onDownloadMessage(message)}
                  className="p-1 px-2.5 rounded-md bg-white/5 hover:bg-orange-500/20 text-white/60 hover:text-orange-200 font-mono text-[10px] flex items-center gap-1.5 transition-all border border-white/10 cursor-pointer"
                  title={language === 'FR' ? "Télécharger le texte (.md)" : "Download response (.md)"}
                >
                  <FileDown className="w-3 h-3 text-orange-400" />
                  <span>.MD</span>
                </button>
              </div>
            </div>
          )}

          {/* Render System Logs / Z-Puce JSON Payload Viewer */}
          {!isUser && message.content && (showSystemLogs || isInspected) && (
            <SystemPayloadViewer 
              payload={message.systemPayload || createZPucePayload({
                prompt: "Requête active",
                responseContent: message.content,
                latencyMs: message.latencyMs || 24,
                tokensEstimate: message.tokensEstimate || Math.ceil(message.content.length / 4),
                model: selectedModel,
                mode: currentMode,
                isLocalZero: isLocalZeroMode,
                temperature,
              })}
              language={language}
              showToast={showToast}
              defaultExpanded={true}
            />
          )}
        </div>
      </div>

      {/* User Avatar */}
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-xl bg-orange-600/30 border border-orange-500/40 flex items-center justify-center mt-1 shadow-md">
          <User className="w-4 h-4 text-orange-300" />
        </div>
      )}
    </motion.div>
  );
};
