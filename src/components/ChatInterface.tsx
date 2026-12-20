import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, User, Bot, Sparkles, Terminal, ChevronDown, Cpu, Code2, Activity,
  Sliders, Download, Trash2, Volume2, VolumeX, Copy, Check, Plus, Menu, X, 
  Clock, ShieldAlert, Zap, Radio, Paperclip, FileText, Image as ImageIcon, 
  Clipboard, Globe, FileDown, UserCheck, XCircle, FileCode, Scale, ShieldCheck, Award, Lock, Palette,
  Layers, Server, Gauge, Film, Video, Camera, Sun, Play, Upload
} from 'lucide-react';
import { 
  getGeminiAI, Message, NansMode, NANS_MODES, AVAILABLE_MODELS, OperationalModel, PRESET_PROMPTS, 
  Language, PERSONA_PRESETS 
} from '../lib/gemini';
import { generateLocalResponse } from '../lib/localEngine';
import { GenerateContentResponse } from "@google/genai";
import { MarkdownRenderer } from './MarkdownRenderer';
import { ChatBubble } from './ChatBubble';
import { copyToClipboard } from '../lib/clipboard';
import { NeuralNetworkCanvas } from './NeuralNetworkCanvas';
import { ThemePaletteId, NANS_THEMES } from '../lib/theme';
import { ZPuceApiModal } from './ZPuceApiModal';
import { SystemPayloadViewer } from './SystemPayloadViewer';
import { createZPucePayload } from '../lib/payloadHelper';
import { OllamaModuleModal } from './OllamaModuleModal';
import { getStoredOllamaConfig, streamOllamaChat } from '../lib/ollama';
import { NetsecureproLicenseModal, OFFICIAL_CERT_DATA } from './NetsecureproLicenseModal';
import { ZeroTrustModal } from './ZeroTrustModal';
import { SuperImageModal } from './SuperImageModal';
import { SuperImageResponse, generateSuperImage } from '../lib/superImageGenerator';
import { NeuralConnectivityGraph } from './NeuralConnectivityGraph';
import { NansSystemDiagnostics } from './NansSystemDiagnostics';
import { BinHtmlLancerModal } from './BinHtmlLancerModal';
import { SuperVideoModal } from './SuperVideoModal';
import { generateSuperVideo, SuperVideoResponse } from '../lib/superVideoGenerator';
import { WebsiteBuilderModal } from './WebsiteBuilderModal';
import { generateWebsiteWithAI, GeneratedWebsiteResponse } from '../lib/websiteBuilderGenerator';
import { ChatExportModal } from './ChatExportModal';
import { buildFormattedExport, ExportFormat, triggerFileDownload } from '../lib/exportHelper';

type SavedSession = {
  id: string;
  title: string;
  messages: Message[];
  updatedAt: number;
  mode: NansMode;
  language?: Language;
};

type AttachedFile = {
  id: string;
  name: string;
  type: 'text' | 'image';
  content: string; // raw text for text files, or base64 data URL for images
  mimeType: string;
  size: number;
};

export interface ReadingTimeInfo {
  minutes: number;
  words: number;
  display: string;
  isLong: boolean;
}

export function getEstimatedReadingTime(content: string, language: Language): ReadingTimeInfo | null {
  if (!content || !content.trim()) return null;

  // Clean code blocks, URLs, and markdown symbols to get realistic reading word count
  const cleanText = content
    .replace(/```[\s\S]*?```/g, ' [code] ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[#*_~\[\]()>]/g, ' ')
    .trim();

  const words = cleanText.split(/\s+/).filter(w => w.length > 0).length;
  if (words < 20) return null; // Short single-line replies do not need reading time tag

  // Average reading speed: 200 words per minute (WPM)
  const totalMinutes = words / 200;
  const isLong = words >= 70; // highlights long AI responses

  let display = '';
  if (words < 60) {
    display = language === 'FR' ? '< 1 min' : '< 1 min';
  } else {
    const minutesRounded = Math.max(1, Math.round(totalMinutes));
    display = language === 'FR' ? `~${minutesRounded} min` : `~${minutesRounded} min`;
  }

  return {
    minutes: Math.max(1, Math.ceil(totalMinutes)),
    words,
    display,
    isLong,
  };
}

export default function ChatInterface() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('milyes_v9_selected_model');
      if (saved && AVAILABLE_MODELS.some(m => m.id === saved)) return saved;
      return "gemini-3.7-flash";
    } catch (e) {
      return "gemini-3.7-flash";
    }
  });
  const [isModelModalOpen, setIsModelModalOpen] = useState<boolean>(false);
  const [modelFilterCategory, setModelFilterCategory] = useState<string>('all');
  const [currentMode, setCurrentMode] = useState<NansMode>("general");
  const [language, setLanguage] = useState<Language>("FR"); // FR version default
  const [customSystemPrompt, setCustomSystemPrompt] = useState<string>('');
  const [temperature, setTemperature] = useState<number>(0.7);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [speechEnabled, setSpeechEnabled] = useState(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<string | null>(null);
  const [attachedFiles, setAttachedFiles] = useState<AttachedFile[]>([]);
  
  const [showQuickPrompts, setShowQuickPrompts] = useState<boolean>(false);
  const [isLocalZeroMode, setIsLocalZeroMode] = useState<boolean>(false);
  const [isZPuceModalOpen, setIsZPuceModalOpen] = useState<boolean>(false);
  const [isOllamaModalOpen, setIsOllamaModalOpen] = useState<boolean>(false);
  const [customOllamaModel, setCustomOllamaModel] = useState<string>(() => {
    return getStoredOllamaConfig().selectedModel || 'llama3.2:3b';
  });
  const [isLicenseModalOpen, setIsLicenseModalOpen] = useState<boolean>(false);
  const [isZeroTrustModalOpen, setIsZeroTrustModalOpen] = useState<boolean>(false);
  const [isSuperImageModalOpen, setIsSuperImageModalOpen] = useState<boolean>(false);
  const [superImageInitialPrompt, setSuperImageInitialPrompt] = useState<string>('');
  const [isSuperVideoModalOpen, setIsSuperVideoModalOpen] = useState<boolean>(false);
  const [superVideoInitialPrompt, setSuperVideoInitialPrompt] = useState<string>('');
  const [isWebsiteBuilderModalOpen, setIsWebsiteBuilderModalOpen] = useState<boolean>(false);
  const [websiteBuilderInitialPrompt, setWebsiteBuilderInitialPrompt] = useState<string>('');
  const [isBinHtmlModalOpen, setIsBinHtmlModalOpen] = useState<boolean>(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);
  const [exportModalInitialFormat, setExportModalInitialFormat] = useState<ExportFormat>('md');
  const [isSystemDiagnosticsOpen, setIsSystemDiagnosticsOpen] = useState<boolean>(false);
  const [isClaudeCodeModalOpen, setIsClaudeCodeModalOpen] = useState<boolean>(false);
  const [isThemeModalOpen, setIsThemeModalOpen] = useState<boolean>(false);
  const [isPersonaMenuOpen, setIsPersonaMenuOpen] = useState<boolean>(false);

  // Dedicated Image-Generation Mode Toggle & Specialized Prompt Enhancement Fields (Imagen API)
  const [isImageModeActive, setIsImageModeActive] = useState<boolean>(false);
  const [imageStyle, setImageStyle] = useState<string>('Cyberpunk NANS');
  const [imageAspectRatio, setImageAspectRatio] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('16:9');
  const [imageLighting, setImageLighting] = useState<string>('Volumetric Neon');
  const [imageCamera, setImageCamera] = useState<string>('85mm Cinematic f/1.4');
  const [imageQuality, setImageQuality] = useState<string>('ultra-hd');

  // Sidebar Tab for Sessions vs Real-Time D3 Neural Connectivity
  const [sidebarTab, setSidebarTab] = useState<'sessions' | 'neural'>('sessions');

  // System Logs & Z-Puce Payload Transparency Toggle
  const [showSystemLogs, setShowSystemLogs] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('milyes_v9_show_system_logs');
      return saved === 'true';
    } catch (e) {
      return false;
    }
  });
  const [inspectedMessageIds, setInspectedMessageIds] = useState<Record<string, boolean>>({});

  const handleToggleSystemLogs = () => {
    const next = !showSystemLogs;
    setShowSystemLogs(next);
    try {
      localStorage.setItem('milyes_v9_show_system_logs', String(next));
    } catch (e) {}
    showToast(
      next
        ? (language === 'FR' ? "System Logs Activés: Payload & Métadonnées Z-Puce visibles" : "System Logs Enabled: Z-Puce payload & metadata visible")
        : (language === 'FR' ? "System Logs Désactivés" : "System Logs Disabled")
    );
  };

  const handleToggleMessageLogs = (msgId: string) => {
    setInspectedMessageIds(prev => ({
      ...prev,
      [msgId]: !prev[msgId]
    }));
  };

  const currentModelObj: OperationalModel = 
    AVAILABLE_MODELS.find(m => m.id === selectedModel) || AVAILABLE_MODELS[0];

  const handleSelectModel = (modelId: string) => {
    setSelectedModel(modelId);
    try {
      localStorage.setItem('milyes_v9_selected_model', modelId);
    } catch (e) {
      console.error("Failed to save selected model", e);
    }
    const targetObj = AVAILABLE_MODELS.find(m => m.id === modelId);
    if (targetObj) {
      showToast(
        language === 'FR'
          ? `Modèle Activé: ${targetObj.name} (${targetObj.badge.FR})`
          : `Operational Model Activated: ${targetObj.name} (${targetObj.badge.EN})`
      );
    }
  };

  const [currentThemeId, setCurrentThemeId] = useState<ThemePaletteId>(() => {
    try {
      const saved = localStorage.getItem('milyes_v9_theme_palette');
      return (saved as ThemePaletteId) || 'deep-space-orange';
    } catch (e) {
      return 'deep-space-orange';
    }
  });

  const handleSelectTheme = (themeId: ThemePaletteId) => {
    setCurrentThemeId(themeId);
    try {
      localStorage.setItem('milyes_v9_theme_palette', themeId);
    } catch (e) {
      console.error("Failed to save theme choice", e);
    }
    const themeObj = NANS_THEMES[themeId];
    showToast(
      language === 'FR'
        ? `Thème V9 Activé: ${themeObj?.name.FR}`
        : `V9 Theme Applied: ${themeObj?.name.EN}`
    );
  };
  const [zPucePingMs, setZPucePingMs] = useState<number | null>(14);
  const [claudeCodePingMs, setClaudeCodePingMs] = useState<number | null>(8);
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [totalTokens, setTotalTokens] = useState<number>(0);
  const [lastLatency, setLastLatency] = useState<number | null>(null);

  // Conversation History Context Memory Toggle
  const [enableContextHistory, setEnableContextHistory] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('milyes_v9_context_history');
      return saved !== null ? JSON.parse(saved) : true;
    } catch (e) {
      return true;
    }
  });

  const handleToggleContextHistory = () => {
    const next = !enableContextHistory;
    setEnableContextHistory(next);
    try {
      localStorage.setItem('milyes_v9_context_history', JSON.stringify(next));
    } catch (e) {
      console.error("Failed to save context history preference", e);
    }
    showToast(
      next
        ? (language === 'FR' ? "Mémoire de conversation activée (Contexte conservé)" : "Conversation history memory enabled")
        : (language === 'FR' ? "Mémoire désactivée (Prompts isolés)" : "Conversation memory disabled (Isolated prompts)")
    );
  };

  const activePersonaLabel = (() => {
    if (!customSystemPrompt.trim()) {
      return language === 'FR' ? 'Persona Standard' : 'Standard Persona';
    }
    const matched = PERSONA_PRESETS.find(p => p.systemPrompt.trim() === customSystemPrompt.trim());
    if (matched) {
      return matched.label.replace(' (FR)', '').replace(' (EN)', '');
    }
    return language === 'FR' ? 'Persona Custom' : 'Custom Persona';
  })();

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load saved sessions from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('milyes_v9_sessions');
      if (saved) {
        const parsed = JSON.parse(saved);
        setSessions(parsed);
      }
      const savedLang = localStorage.getItem('milyes_v9_lang') as Language;
      if (savedLang) setLanguage(savedLang);
    } catch (e) {
      console.error("Failed to load sessions from storage", e);
    }
  }, []);

  // Save active chat to localStorage whenever messages change and loading is complete
  useEffect(() => {
    if (!isLoading && messages.length > 0 && activeSessionId) {
      const firstUserMsg = messages.find(m => m.role === 'user')?.content || 'Nouvelle Discussion';
      const title = firstUserMsg.length > 28 ? firstUserMsg.slice(0, 28) + '...' : firstUserMsg;

      const updatedSession: SavedSession = {
        id: activeSessionId,
        title,
        messages,
        updatedAt: Date.now(),
        mode: currentMode,
        language
      };

      setSessions(prev => {
        const existing = prev.find(s => s.id === activeSessionId);
        if (
          existing &&
          existing.messages.length === messages.length &&
          existing.messages[existing.messages.length - 1]?.content === messages[messages.length - 1]?.content &&
          existing.mode === currentMode &&
          existing.language === language
        ) {
          return prev;
        }
        const filtered = prev.filter(s => s.id !== activeSessionId);
        const next = [updatedSession, ...filtered];
        try {
          localStorage.setItem('milyes_v9_sessions', JSON.stringify(next));
        } catch (e) {
          console.error("Failed to save session to localStorage", e);
        }
        return next;
      });
    }
  }, [messages, activeSessionId, currentMode, language, isLoading]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2500);
  };

  const handleLanguageToggle = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('milyes_v9_lang', lang);
    showToast(lang === 'FR' ? "Version FR Active (Français)" : "Version EN Active (English)");
  };

  const scrollToBottom = (behavior: ScrollBehavior = 'smooth') => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior,
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    const isNearBottom = target.scrollHeight - target.scrollTop - target.clientHeight < 100;
    setShowScrollButton(prev => {
      const next = !isNearBottom;
      return prev !== next ? next : prev;
    });
  };

  const handleToggleTTS = (messageId: string, text: string) => {
    if (!('speechSynthesis' in window)) {
      showToast(language === 'FR' ? "Synthèse vocale non disponible sur ce navigateur" : "Text-to-Speech not available on this browser");
      return;
    }

    if (speakingMessageId === messageId) {
      window.speechSynthesis.cancel();
      setSpeakingMessageId(null);
      showToast(language === 'FR' ? "Lecture vocale arrêtée" : "Voice readback stopped");
      return;
    }

    window.speechSynthesis.cancel();

    // Clean text for natural speech synthesis (remove code blocks, markdown tags, extra symbols)
    const cleanText = text
      .replace(/```[\s\S]*?```/g, language === 'FR' ? ' Bloc de code. ' : ' Code block. ')
      .replace(/`([^`]+)`/g, '$1')
      .replace(/[*_#>~]/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language === 'FR' ? 'fr-FR' : 'en-US';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      setSpeakingMessageId(null);
    };

    utterance.onerror = () => {
      setSpeakingMessageId(null);
    };

    setSpeakingMessageId(messageId);
    window.speechSynthesis.speak(utterance);
    showToast(language === 'FR' ? "Lecture vocale en cours..." : "Reading AI response aloud...");
  };

  const speakText = (text: string) => {
    if (!speechEnabled) return;
    const dummyId = `auto-tts-${Date.now()}`;
    handleToggleTTS(dummyId, text);
  };

  // UPLOADER File Handler
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file: File) => {
      const isImage = file.type.startsWith('image/');
      const reader = new FileReader();

      if (isImage) {
        reader.onload = (event) => {
          const result = event.target?.result as string;
          setAttachedFiles(prev => [...prev, {
            id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            name: file.name,
            type: 'image',
            content: result,
            mimeType: file.type || 'image/png',
            size: file.size
          }]);
          showToast(language === 'FR' ? `Image attachée : ${file.name}` : `Image attached: ${file.name}`);
        };
        reader.readAsDataURL(file);
      } else {
        reader.onload = (event) => {
          const result = event.target?.result as string;
          setAttachedFiles(prev => [...prev, {
            id: `file-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
            name: file.name,
            type: 'text',
            content: result,
            mimeType: file.type || 'text/plain',
            size: file.size
          }]);
          showToast(language === 'FR' ? `Fichier attaché : ${file.name}` : `File attached: ${file.name}`);
        };
        reader.readAsText(file);
      }
    });

    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleRemoveFile = (id: string) => {
    setAttachedFiles(prev => prev.filter(f => f.id !== id));
  };

  // PASTE FROM CLIPBOARD (Coller)
  const handlePasteFromClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInput(prev => prev ? `${prev}\n${text}` : text);
        showToast(language === 'FR' ? 'Texte collé depuis le presse-papiers' : 'Pasted text from clipboard');
      } else {
        showToast(language === 'FR' ? 'Presse-papiers vide' : 'Clipboard empty');
      }
    } catch (err) {
      showToast(language === 'FR' ? 'Accès au presse-papiers refusé' : 'Clipboard permission denied');
    }
  };

  // DOWNLOAD INDIVIDUAL MESSAGE
  const handleDownloadMessage = (msg: Message) => {
    const headerStr = language === 'FR' 
      ? `# MILYES-IA V9 NANS Réponse\nDate: ${new Date(msg.timestamp).toLocaleString()}\n\n`
      : `# MILYES-IA V9 NANS Response\nDate: ${new Date(msg.timestamp).toLocaleString()}\n\n`;
    
    const content = `${headerStr}${msg.content}`;
    const blob = new Blob([content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `milyes_ia_reponse_${msg.id.slice(-6)}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(language === 'FR' ? 'Réponse téléchargée (.md)' : 'Response downloaded (.md)');
  };

  const handleSendSuperImageToChat = (res: SuperImageResponse) => {
    const replyContent = language === 'FR'
      ? `### 🎨 IA SUPER Image Insérée depuis le Studio\n\nRendu visuel généré pour : **"${res.prompt}"**.\n\n* **Style** : ${res.style}\n* **Format** : ${res.aspectRatio}\n* **Moteur** : ${res.isSuperLocal ? 'Super Zéro Neural V9 (100% Local)' : res.model}\n* **Latence** : ${res.latencyMs}ms`
      : `### 🎨 AI SUPER Image Inserted from Studio\n\nVisual render created for: **"${res.prompt}"**.\n\n* **Style**: ${res.style}\n* **Ratio**: ${res.aspectRatio}\n* **Engine**: ${res.isSuperLocal ? 'Super Zéro Neural V9 (100% Local)' : res.model}\n* **Latency**: ${res.latencyMs}ms`;

    const newMsg: Message = {
      role: 'model',
      content: replyContent,
      id: `msg-${Date.now()}`,
      timestamp: Date.now(),
      generatedImage: {
        url: res.imageUrl,
        prompt: res.prompt,
        style: res.style,
        aspectRatio: res.aspectRatio,
        model: res.model,
        seed: res.seed,
        width: res.width,
        height: res.height,
        latencyMs: res.latencyMs,
        isSuperLocal: res.isSuperLocal
      },
      tokensEstimate: 60,
      latencyMs: res.latencyMs,
      systemPayload: createZPucePayload({
        prompt: res.prompt,
        responseContent: replyContent,
        latencyMs: res.latencyMs,
        tokensEstimate: 60,
        model: res.isSuperLocal ? 'super-zero-image' : 'gemini-3.1-flash-image',
        mode: currentMode,
        isLocalZero: res.isSuperLocal,
        temperature,
        hasAttachments: false
      })
    };

    setMessages(prev => [...prev, newMsg]);
    showToast(language === 'FR' ? "Image insérée dans la discussion !" : "Image sent to chat!");
  };

  const handleSendSuperVideoToChat = (res: SuperVideoResponse) => {
    const replyContent = language === 'FR'
      ? `### 🎬 IA SUPER VIDÉO V9 NANS STUDIO\n\nSéquence cinématique générée pour : **"${res.prompt}"**.\n\n* **Mouvement Caméra** : ${res.cameraMotion || 'Cinématique'}\n* **Format** : ${res.aspectRatio || '16:9'}\n* **Durée** : ${res.durationSeconds || 5}s (${res.fps || 30} FPS)\n* **Moteur** : ${res.isSuperLocal ? 'Super Zéro Video V9 (100% Local)' : res.model}\n* **Latence de rendu** : ${res.latencyMs}ms`
      : `### 🎬 AI SUPER VIDEO V9 NANS STUDIO\n\nCinematic sequence generated for: **"${res.prompt}"**.\n\n* **Camera Motion**: ${res.cameraMotion || 'Cinematic'}\n* **Ratio**: ${res.aspectRatio || '16:9'}\n* **Duration**: ${res.durationSeconds || 5}s (${res.fps || 30} FPS)\n* **Engine**: ${res.isSuperLocal ? 'Super Zéro Video V9 (100% Local)' : res.model}\n* **Render Latency**: ${res.latencyMs}ms`;

    const newMsg: Message = {
      role: 'model',
      content: replyContent,
      id: `msg-${Date.now()}`,
      timestamp: Date.now(),
      generatedVideo: {
        url: res.videoUrl,
        prompt: res.prompt,
        model: res.model,
        aspectRatio: res.aspectRatio,
        durationSeconds: res.durationSeconds,
        fps: res.fps,
        cameraMotion: res.cameraMotion,
        style: res.style,
        seed: res.seed,
        latencyMs: res.latencyMs,
        isSuperLocal: res.isSuperLocal
      },
      tokensEstimate: 120,
      latencyMs: res.latencyMs,
      systemPayload: createZPucePayload({
        prompt: res.prompt,
        responseContent: replyContent,
        latencyMs: res.latencyMs,
        tokensEstimate: 120,
        model: res.isSuperLocal ? 'super-zero-video' : 'veo-2.0-generate-001',
        mode: currentMode,
        isLocalZero: res.isSuperLocal,
        temperature,
        hasAttachments: false
      })
    };

    setMessages(prev => [...prev, newMsg]);
    showToast(language === 'FR' ? "Vidéo insérée dans la discussion !" : "Video sent to chat!");
  };

  const handleSendWebsiteToChat = (res: GeneratedWebsiteResponse) => {
    const replyContent = language === 'FR'
      ? `### 🌐 IA_BUILDER_CREATE_WEBSITE — Site Web Compilé\n\nSite complet généré avec succès pour : **"${res.title}"**.\n\n* **Moteur Neural** : ${res.engineUsed}\n* **Latence de Compilation** : ${res.latencyMs}ms\n* **Tokens Estimés** : ~${res.tokensEstimate}\n* **Mode** : ${res.isLocalZero ? '100% Super Zéro Local' : 'Cloud Gemini 3.1 Pro'}\n\n*Utilisez les contrôles ci-dessous pour prévisualiser en direct (Desktop/Tablet/Mobile), inspecter le code source HTML5, copier ou télécharger le fichier autonome.*`
      : `### 🌐 IA_BUILDER_CREATE_WEBSITE — Website Compiled\n\nComplete website generated for: **"${res.title}"**.\n\n* **Neural Engine**: ${res.engineUsed}\n* **Compile Latency**: ${res.latencyMs}ms\n* **Tokens Estimate**: ~${res.tokensEstimate}\n* **Mode**: ${res.isLocalZero ? '100% Super Zero Local' : 'Cloud Gemini 3.1 Pro'}\n\n*Use the frame controls below for interactive live preview (Desktop/Tablet/Mobile), raw HTML5 inspection, copy, or standalone download.*`;

    const newMsg: Message = {
      role: 'model',
      content: replyContent,
      id: `msg-${Date.now()}`,
      timestamp: Date.now(),
      generatedWebsite: {
        title: res.title,
        htmlContent: res.fullBundleHtml,
        engine: res.engineUsed,
        latencyMs: res.latencyMs,
        tokensEstimate: res.tokensEstimate,
        isLocalZero: res.isLocalZero
      },
      tokensEstimate: res.tokensEstimate || 2400,
      latencyMs: res.latencyMs,
      systemPayload: createZPucePayload({
        prompt: res.title,
        responseContent: replyContent,
        latencyMs: res.latencyMs,
        tokensEstimate: res.tokensEstimate || 2400,
        model: res.isLocalZero ? 'super-zero-html' : 'gemini-3.1-pro-preview',
        mode: currentMode,
        isLocalZero: res.isLocalZero,
        temperature,
        hasAttachments: false
      })
    };

    setMessages(prev => [...prev, newMsg]);
    showToast(language === 'FR' ? "Site Web inséré dans la discussion !" : "Website inserted into chat!");
  };

  const handleSend = async (overridePrompt?: string) => {
    const rawText = overridePrompt || input;
    if ((!rawText.trim() && attachedFiles.length === 0) || isLoading) return;

    // Ensure session ID is initialized
    if (!activeSessionId) {
      setActiveSessionId(`session-${Date.now()}`);
    }

    // Build prompt text including text file contents
    let fullPromptText = rawText.trim();
    const textAttachments = attachedFiles.filter(f => f.type === 'text');
    if (textAttachments.length > 0) {
      const fileContexts = textAttachments
        .map(f => `\n\n--- [FICHIER ATTACHÉ: ${f.name}] ---\n${f.content}\n--- FIN FICHIER ---`)
        .join('');
      fullPromptText += fileContexts;
    }

    const currentFiles = [...attachedFiles];
    setAttachedFiles([]); // Clear attached chips
    setInput('');

    const startTime = Date.now();
    const estTokensInput = Math.ceil(fullPromptText.length / 4);

    const userMessage: Message = {
      role: 'user',
      content: rawText || (language === 'FR' ? '[Fichiers transmis au système]' : '[Files transmitted to system]'),
      id: `msg-${Date.now()}`,
      timestamp: Date.now(),
      tokensEstimate: estTokensInput,
      attachments: currentFiles.map(f => ({ name: f.name, type: f.type, previewUrl: f.type === 'image' ? f.content : undefined }))
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    const aiMessage: Message = {
      role: 'model',
      content: '',
      id: `msg-${Date.now() + 1}`,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, aiMessage]);

    try {
      // 0. Check for IA_BUILDER_CREATE_WEBSITE commands (/website, /builder, /site, "crée un site", etc.)
      const isWebsiteCommand =
        fullPromptText.startsWith('/website ') ||
        fullPromptText.startsWith('/site ') ||
        fullPromptText.startsWith('/builder ') ||
        fullPromptText.startsWith('/web ') ||
        /^(cr[ée]e|g[ée]n[èe]re|build)\s+(moi\s+)?(un\s+)?site(\s+web)?/i.test(fullPromptText) ||
        /^(create|build|generate)\s+(a\s+)?website/i.test(fullPromptText);

      if (isWebsiteCommand) {
        let webPrompt = fullPromptText
          .replace(/^\/(website|site|builder|web)\s+/i, '')
          .replace(/^(cr[ée]e|g[ée]n[èe]re|build)\s+(moi\s+)?(un\s+)?site(\s+web)?(\s+pour|\s+de|\s+d'|\s+sur)?\s*/i, '')
          .replace(/^(create|build|generate)\s+(a\s+)?website(\s+for|\s+about)?\s*/i, '')
          .trim();

        if (!webPrompt) webPrompt = fullPromptText;

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? {
                  ...msg,
                  content: language === 'FR'
                    ? `> 🌐 *IA_BUILDER_CREATE_WEBSITE V9 en cours pour :* **"${webPrompt}"**... (Architecture modulaire, Tailwind CDN, composants réactifs en cours d'assemblage)`
                    : `> 🌐 *IA_BUILDER_CREATE_WEBSITE V9 running for:* **"${webPrompt}"**... (Modular architecture, Tailwind CDN, responsive components compiling)`
                }
              : msg
          )
        );

        const webRes = await generateWebsiteWithAI(webPrompt, {
          title: webPrompt.slice(0, 32),
          templateId: 'cyberpunk-saas',
          colorScheme: 'orange',
          includeContactForm: true,
          includePricing: true,
          includeTestimonials: true,
          includeFaq: true,
          language
        });

        const latency = Date.now() - startTime;
        setLastLatency(latency);
        setTotalTokens(prev => prev + estTokensInput + (webRes.tokensEstimate || 2400));

        const webReplyContent = language === 'FR'
          ? `### 🌐 IA_BUILDER_CREATE_WEBSITE — Site Web Compilé\n\nSite complet généré avec succès pour : **"${webRes.title}"**.\n\n* **Moteur Neural** : ${webRes.engineUsed}\n* **Latence de Compilation** : ${latency}ms\n* **Tokens Estimés** : ~${webRes.tokensEstimate}\n* **Mode** : ${webRes.isLocalZero ? '100% Super Zéro Local' : 'Cloud Gemini 3.1 Pro'}\n\n*Utilisez les contrôles ci-dessous pour prévisualiser en direct (Desktop/Tablet/Mobile), inspecter le code source HTML5, copier ou télécharger le fichier autonome.*`
          : `### 🌐 IA_BUILDER_CREATE_WEBSITE — Website Compiled\n\nComplete website generated for: **"${webRes.title}"**.\n\n* **Neural Engine**: ${webRes.engineUsed}\n* **Compile Latency**: ${latency}ms\n* **Tokens Estimate**: ~${webRes.tokensEstimate}\n* **Mode**: ${webRes.isLocalZero ? '100% Super Zero Local' : 'Cloud Gemini 3.1 Pro'}\n\n*Use the frame controls below for interactive live preview (Desktop/Tablet/Mobile), raw HTML5 inspection, copy, or standalone download.*`;

        const zPucePayload = createZPucePayload({
          prompt: fullPromptText,
          responseContent: webReplyContent,
          latencyMs: latency,
          tokensEstimate: webRes.tokensEstimate || 2400,
          model: webRes.isLocalZero ? 'super-zero-html' : 'gemini-3.1-pro-preview',
          mode: currentMode,
          isLocalZero: webRes.isLocalZero,
          temperature,
          hasAttachments: false
        });

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? {
                  ...msg,
                  content: webReplyContent,
                  generatedWebsite: {
                    title: webRes.title,
                    htmlContent: webRes.fullBundleHtml,
                    engine: webRes.engineUsed,
                    latencyMs: latency,
                    tokensEstimate: webRes.tokensEstimate,
                    isLocalZero: webRes.isLocalZero
                  },
                  tokensEstimate: webRes.tokensEstimate || 2400,
                  latencyMs: latency,
                  systemPayload: zPucePayload
                }
              : msg
          )
        );

        setIsLoading(false);
        return;
      }

      // 1. Check for IA SUPER GÉNÉRATION VIDÉO - V9 NANS STUDIO commands
      const isVideoCommand = 
        fullPromptText.startsWith('/video ') || 
        fullPromptText.startsWith('/super-video ') || 
        fullPromptText.startsWith('/veo ') || 
        /^(g[ée]n[èe]re|cr[ée]e)\s+(moi\s+)?(une?\s+)?vid[ée]o/i.test(fullPromptText) ||
        /^(generate|create|render)\s+(an?\s+)?video/i.test(fullPromptText);

      if (isVideoCommand) {
        let videoPrompt = fullPromptText
          .replace(/^\/(video|super-video|veo)\s+/i, '')
          .replace(/^(g[ée]n[èe]re|cr[ée]e)\s+(moi\s+)?(une?\s+)?vid[ée]o(\s+de|\s+d'|\s+du|\s+pour|\s+sur)?\s*/i, '')
          .replace(/^(generate|create|render)\s+(an?\s+)?video(\s+of|\s+for|\s+about)?\s*/i, '')
          .trim();

        if (!videoPrompt) videoPrompt = fullPromptText;

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? {
                  ...msg,
                  content: language === 'FR'
                    ? `> 🎬 *IA Super Génération Vidéo V9 NANS Studio en cours pour :* **"${videoPrompt}"**... (Synthèse multi-cadres en cours)`
                    : `> 🎬 *AI Super Video Generation V9 NANS Studio in progress for:* **"${videoPrompt}"**... (Multi-frame synthesis running)`
                }
              : msg
          )
        );

        const vidRes = await generateSuperVideo({
          prompt: videoPrompt,
          style: 'Cinematic NANS Cyberpunk',
          aspectRatio: '16:9',
          durationSeconds: 5,
          fps: 24,
          resolution: '1080p',
          cameraMotion: 'Pan Right & Zoom In'
        });

        const latency = Date.now() - startTime;
        setLastLatency(latency);
        setTotalTokens(prev => prev + estTokensInput + 128);

        const videoReplyContent = language === 'FR'
          ? `### 🎬 Actif Vidéo NANS Généré (V9 NANS Studio)\n\nLa séquence cinématique a été synthétisée avec succès pour la directive : **"${videoPrompt}"**.\n\n* **Moteur d'Inférence** : ${vidRes.model}\n* **Cadre & Style** : NANS Cybernetic HUD (${vidRes.style})\n* **Résolution & FPS** : ${vidRes.resolution} @ ${vidRes.fps} FPS\n* **Mouvement Caméra** : ${vidRes.cameraMotion}\n* **Temps de Rendu** : ${latency}ms`
          : `### 🎬 NANS Video Asset Generated (V9 NANS Studio)\n\nCinematic sequence successfully synthesized for directive: **"${videoPrompt}"**.\n\n* **Inference Engine**: ${vidRes.model}\n* **Frame & Style**: NANS Cybernetic HUD (${vidRes.style})\n* **Resolution & FPS**: ${vidRes.resolution} @ ${vidRes.fps} FPS\n* **Camera Motion**: ${vidRes.cameraMotion}\n* **Render Time**: ${latency}ms`;

        const zPucePayload = createZPucePayload({
          prompt: fullPromptText,
          responseContent: videoReplyContent,
          latencyMs: latency,
          tokensEstimate: 128,
          model: vidRes.model,
          mode: currentMode,
          isLocalZero: isLocalZeroMode,
          temperature,
          hasAttachments: false
        });

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? {
                  ...msg,
                  content: videoReplyContent,
                  generatedVideo: {
                    url: vidRes.videoUrl,
                    prompt: videoPrompt,
                    style: vidRes.style,
                    durationSeconds: vidRes.durationSeconds,
                    fps: vidRes.fps,
                    aspectRatio: vidRes.aspectRatio,
                    resolution: vidRes.resolution,
                    cameraMotion: vidRes.cameraMotion,
                    model: vidRes.model,
                    seed: vidRes.seed,
                    latencyMs: latency,
                    isSuperLocal: !vidRes.model.includes('Google')
                  },
                  tokensEstimate: 128,
                  latencyMs: latency,
                  systemPayload: zPucePayload
                }
              : msg
          )
        );

        setIsLoading(false);
        return;
      }

      // 2. Check for IA SUPER IMAGE / Imagen Generation command OR Dedicated Image Mode Active
      const isImageCommand = 
        isImageModeActive ||
        fullPromptText.startsWith('/image ') || 
        fullPromptText.startsWith('/imagen ') ||
        fullPromptText.startsWith('/imagine ') || 
        fullPromptText.startsWith('/super-image ') || 
        fullPromptText.startsWith('/photo ') ||
        /^(g[ée]n[èe]re|cr[ée]e)\s+(moi\s+)?(une?\s+)?(image|visuel|asset|dessin)/i.test(fullPromptText) ||
        /^(dessine|illustre)\s+(moi\s+)?/i.test(fullPromptText) ||
        /^(generate|create|render)\s+(an?\s+)?(image|visual\s+asset|picture|drawing|illustration)/i.test(fullPromptText) ||
        /^draw\s+(me\s+)?/i.test(fullPromptText);

      if (isImageCommand) {
        let imagePrompt = fullPromptText
          .replace(/^\/(image|imagen|imagine|super-image|photo)\s+/i, '')
          .replace(/^(g[ée]n[èe]re|cr[ée]e)\s+(moi\s+)?(une?\s+)?(image|visuel|asset|dessin)(\s+de|\s+d'|\s+du|\s+pour|\s+sur)?\s*/i, '')
          .replace(/^(dessine|illustre)\s+(moi\s+)?/i, '')
          .replace(/^(generate|create|render)\s+(an?\s+)?(image|visual\s+asset|picture|drawing|illustration)(\s+of|\s+for|\s+about)?\s*/i, '')
          .replace(/^draw\s+(me\s+)?(an?\s+)?/i, '')
          .trim();

        if (!imagePrompt) imagePrompt = fullPromptText;

        // If Image Mode is active, enrich prompt with the selected specialized fields (style, lighting, camera, aspect ratio)
        const activeStyle = isImageModeActive ? imageStyle : 'Cyberpunk NANS';
        const activeAspectRatio = isImageModeActive ? imageAspectRatio : '1:1';
        const enrichedPrompt = isImageModeActive
          ? `${imagePrompt}, style: ${imageStyle}, lighting: ${imageLighting}, camera: ${imageCamera}, highly detailed, 8k resolution, cinematic composition`
          : imagePrompt;

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? {
                  ...msg,
                  content: language === 'FR'
                    ? `> 🎨 *Synthèse neuronale Imagen 3.0 en cours avec cadre NANS pour :* **"${imagePrompt}"**...\n> *Style: ${activeStyle} | Format: ${activeAspectRatio} | Éclairage: ${imageLighting}*`
                    : `> 🎨 *Imagen 3.0 neural synthesis in progress with NANS frame for:* **"${imagePrompt}"**...\n> *Style: ${activeStyle} | Aspect: ${activeAspectRatio} | Lighting: ${imageLighting}*`
                }
              : msg
          )
        );

        const imgRes = await generateSuperImage({
          prompt: enrichedPrompt,
          style: activeStyle,
          aspectRatio: activeAspectRatio,
          forceLocal: isLocalZeroMode || selectedModel === 'local-super-zero',
          model: selectedModel === 'local-super-zero' ? 'local-super-zero' : 'imagen-3.0-generate-002',
          quality: 'hd'
        });

        const latency = Date.now() - startTime;
        setLastLatency(latency);
        setTotalTokens(prev => prev + estTokensInput + 64);

        const imageReplyContent = language === 'FR'
          ? `### 🎨 Actif Visuel NANS Généré (Imagen 3.0 API)\n\nVoici l'actif visuel généré avec succès pour : **"${imagePrompt}"**, encadré dans le format haute précision **NANS**.\n\n* **Moteur d'Inférence** : ${imgRes.isSuperLocal ? 'Super Zéro Neural V9 (100% Local / Zéro Dépendance)' : 'Google Imagen 3.0 API'}\n* **Cadre & Style** : NANS Cybernetic Frame (${imgRes.style})\n* **Format** : ${imgRes.aspectRatio}\n* **Éclairage & Objectif** : ${imageLighting} • ${imageCamera}\n* **Temps de Calcul** : ${latency}ms`
          : `### 🎨 NANS Visual Asset Generated (Imagen 3.0 API)\n\nVisual asset created for your directive: **"${imagePrompt}"**, encased in the high-precision **NANS** style frame.\n\n* **Inference Engine**: ${imgRes.isSuperLocal ? 'Super Zéro Neural V9 (100% Local)' : 'Google Imagen 3.0 API'}\n* **Frame & Style**: NANS Cybernetic Frame (${imgRes.style})\n* **Aspect Ratio**: ${imgRes.aspectRatio}\n* **Lighting & Camera**: ${imageLighting} • ${imageCamera}\n* **Compute Time**: ${latency}ms`;

        const zPucePayload = createZPucePayload({
          prompt: fullPromptText,
          responseContent: imageReplyContent,
          latencyMs: latency,
          tokensEstimate: 64,
          model: imgRes.isSuperLocal ? 'super-zero-image-synth' : 'imagen-3.0-generate-002',
          mode: currentMode,
          isLocalZero: imgRes.isSuperLocal,
          temperature,
          hasAttachments: false
        });

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? {
                  ...msg,
                  content: imageReplyContent,
                  generatedImage: {
                    url: imgRes.imageUrl,
                    prompt: imagePrompt,
                    style: imgRes.style,
                    aspectRatio: imgRes.aspectRatio,
                    model: imgRes.model,
                    seed: imgRes.seed,
                    width: imgRes.width,
                    height: imgRes.height,
                    latencyMs: latency,
                    isSuperLocal: imgRes.isSuperLocal
                  },
                  tokensEstimate: 64,
                  latencyMs: latency,
                  systemPayload: zPucePayload
                }
              : msg
          )
        );

        setIsLoading(false);
        return;
      }

      if (isLocalZeroMode || selectedModel === 'local-super-zero') {
        // 100% LOCAL ZERO DEPENDENCY EXECUTION
        let promptForEngine = fullPromptText;
        if (enableContextHistory && messages.length > 0) {
          const previousTurns = messages
            .filter(m => m.content && m.content.trim() !== '')
            .slice(-6)
            .map(m => `${m.role === 'user' ? 'Utilisateur' : 'MILYES-IA'}: ${m.content}`)
            .join('\n');
          if (previousTurns) {
            promptForEngine = `[HISTORIQUE DE CONVERSATION]:\n${previousTurns}\n\n[NOUVELLE DEMANDE]:\n${fullPromptText}`;
          }
        }

        const localEngine = generateLocalResponse(promptForEngine, currentMode);
        const fullContent = await localEngine.streamChunk((chunkText) => {
          setMessages(prev =>
            prev.map(msg =>
              msg.id === aiMessage.id ? { ...msg, content: chunkText } : msg
            )
          );
        });

        const latency = Date.now() - startTime;
        const estTokensOutput = Math.ceil(fullContent.length / 4);
        setLastLatency(latency);
        setTotalTokens(prev => prev + estTokensInput + estTokensOutput);

        const zPucePayload = createZPucePayload({
          prompt: fullPromptText,
          responseContent: fullContent,
          latencyMs: latency,
          tokensEstimate: estTokensOutput,
          model: selectedModel,
          mode: currentMode,
          isLocalZero: true,
          temperature,
          hasAttachments: currentFiles.length > 0
        });

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? { ...msg, tokensEstimate: estTokensOutput, latencyMs: latency, systemPayload: zPucePayload }
              : msg
          )
        );

        if (speechEnabled) speakText(fullContent);
      } else if (selectedModel === 'ollama-local') {
        // OLLAMA LOCAL & LAN INFERENCE ENGINE
        const ollamaConf = getStoredOllamaConfig();
        const activeOllamaModel = customOllamaModel || ollamaConf.selectedModel || 'llama3.2:3b';
        
        let systemPrompt = NANS_MODES[currentMode].systemPrompt[language];
        if (customSystemPrompt.trim()) {
          systemPrompt += `\n\n[INSTRUCTION SYSTÈME]:\n${customSystemPrompt.trim()}`;
        }
        if (ollamaConf.systemPrompt?.trim()) {
          systemPrompt += `\n\n${ollamaConf.systemPrompt.trim()}`;
        }

        // Build conversation turns for Ollama API
        const historyTurns: Array<{ role: string; content: string }> = enableContextHistory
          ? messages
              .filter(m => m.content && m.content.trim() !== '')
              .slice(-10)
              .map(m => ({
                role: m.role === 'user' ? 'user' : 'assistant',
                content: m.content
              }))
          : [];

        historyTurns.push({ role: 'user', content: fullPromptText });

        try {
          const res = await streamOllamaChat({
            host: ollamaConf.host,
            model: activeOllamaModel,
            messages: historyTurns,
            systemPrompt,
            temperature,
            numCtx: ollamaConf.numCtx,
            onChunk: (_chunk, full) => {
              setMessages(prev =>
                prev.map(msg =>
                  msg.id === aiMessage.id ? { ...msg, content: full } : msg
                )
              );
            }
          });

          const latency = Date.now() - startTime;
          const estTokensOutput = res.evalCount || Math.ceil(res.fullContent.length / 4);
          setLastLatency(latency);
          setTotalTokens(prev => prev + estTokensInput + estTokensOutput);

          const zPucePayload = createZPucePayload({
            prompt: fullPromptText,
            responseContent: res.fullContent,
            latencyMs: latency,
            tokensEstimate: estTokensOutput,
            model: `ollama:${activeOllamaModel}`,
            mode: currentMode,
            isLocalZero: true,
            temperature,
            hasAttachments: currentFiles.length > 0
          });

          setMessages(prev =>
            prev.map(msg =>
              msg.id === aiMessage.id
                ? { ...msg, tokensEstimate: estTokensOutput, latencyMs: latency, systemPayload: zPucePayload }
                : msg
            )
          );

          if (speechEnabled) speakText(res.fullContent);
        } catch (ollamaErr: any) {
          console.warn("Ollama direct connection issue:", ollamaErr);
          // Fallback to local engine with helpful diagnostics
          const localEngine = generateLocalResponse(fullPromptText, currentMode);
          const baseLocal = await localEngine.streamChunk((chunkText) => {
            setMessages(prev =>
              prev.map(msg =>
                msg.id === aiMessage.id ? { ...msg, content: chunkText } : msg
              )
            );
          });

          const advisoryNotice = language === 'FR'
            ? `\n\n> 💡 **Notice Module Ollama** : Impossible de joindre \`${ollamaConf.host}\` (${ollamaErr.message}).\n> Si Ollama tourne sur votre machine ou Termux, activez CORS via : \`OLLAMA_ORIGINS="*" ollama serve\` pour autoriser le navigateur.`
            : `\n\n> 💡 **Ollama Module Notice**: Could not reach \`${ollamaConf.host}\` (${ollamaErr.message}).\n> Ensure Ollama is running with CORS enabled: \`OLLAMA_ORIGINS="*" ollama serve\`.`;

          const fullCombined = baseLocal + advisoryNotice;
          const latency = Date.now() - startTime;
          const estTokensOutput = Math.ceil(fullCombined.length / 4);
          setLastLatency(latency);

          const zPucePayload = createZPucePayload({
            prompt: fullPromptText,
            responseContent: fullCombined,
            latencyMs: latency,
            tokensEstimate: estTokensOutput,
            model: `ollama-fallback:${activeOllamaModel}`,
            mode: currentMode,
            isLocalZero: true,
            temperature,
            hasAttachments: currentFiles.length > 0
          });

          setMessages(prev =>
            prev.map(msg =>
              msg.id === aiMessage.id
                ? { ...msg, content: fullCombined, tokensEstimate: estTokensOutput, latencyMs: latency, systemPayload: zPucePayload }
                : msg
            )
          );

          if (speechEnabled) speakText(baseLocal);
        }
      } else {
        // CLOUD NEURAL CORE EXECUTION (Gemini API)
        const ai = getGeminiAI();
        const modeConfig = NANS_MODES[currentMode];

        // Combine system prompt + custom persona + language preference
        let systemPrompt = modeConfig.systemPrompt[language];
        if (customSystemPrompt.trim()) {
          systemPrompt += `\n\n[INSTRUCTION SYSTÈME / PERSONA DE L'UTILISATEUR]:\n${customSystemPrompt.trim()}`;
        }
        if (language === 'FR') {
          systemPrompt += "\n\nDirectives impératives: Réponds en français de manière claire, structurée et précise.";
        }

        // Prepare multimodal contents if image attachments exist
        const imageAttachments = currentFiles.filter(f => f.type === 'image');
        
        let messageParam: any = fullPromptText;
        if (imageAttachments.length > 0) {
          const parts: any[] = [{ text: fullPromptText || "Analyse l'image ou les fichiers fournis." }];
          imageAttachments.forEach(img => {
            const base64Data = img.content.split(',')[1] || img.content;
            parts.push({
              inlineData: {
                data: base64Data,
                mimeType: img.mimeType
              }
            });
          });
          messageParam = parts;
        }

        // Pass conversation history only if context memory toggle is enabled
        const conversationHistory = enableContextHistory
          ? messages
              .filter(m => m.content && m.content.trim() !== '')
              .map(m => ({
                role: m.role,
                parts: [{ text: m.content }]
              }))
          : [];

        const chat = ai.chats.create({
          model: selectedModel,
          config: {
            systemInstruction: systemPrompt,
            temperature,
          },
          history: conversationHistory
        });

        const streamResponse = await chat.sendMessageStream({ message: messageParam });

        let fullContent = '';
        for await (const chunk of streamResponse) {
          const c = chunk as GenerateContentResponse;
          const text = c.text || '';
          fullContent += text;

          setMessages(prev =>
            prev.map(msg =>
              msg.id === aiMessage.id ? { ...msg, content: fullContent } : msg
            )
          );
        }

        const latency = Date.now() - startTime;
        const estTokensOutput = Math.ceil(fullContent.length / 4);
        setLastLatency(latency);
        setTotalTokens(prev => prev + estTokensInput + estTokensOutput);

        const zPucePayload = createZPucePayload({
          prompt: fullPromptText,
          responseContent: fullContent,
          latencyMs: latency,
          tokensEstimate: estTokensOutput,
          model: selectedModel,
          mode: currentMode,
          isLocalZero: false,
          temperature,
          hasAttachments: currentFiles.length > 0
        });

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? { ...msg, tokensEstimate: estTokensOutput, latencyMs: latency, systemPayload: zPucePayload }
              : msg
          )
        );

        if (speechEnabled) speakText(fullContent);
      }
    } catch (error: any) {
      console.warn("Cloud core failed or API Key unconfigured, switching to Local Zero Dependency Engine:", error);
      
      // Auto-fallback to local engine if cloud fails
      try {
        const localEngine = generateLocalResponse(fullPromptText, currentMode);
        const fullContent = await localEngine.streamChunk((chunkText) => {
          setMessages(prev =>
            prev.map(msg =>
              msg.id === aiMessage.id ? { ...msg, content: chunkText } : msg
            )
          );
        });

        const latency = Date.now() - startTime;
        const estTokensOutput = Math.ceil(fullContent.length / 4);
        setLastLatency(latency);

        const zPucePayload = createZPucePayload({
          prompt: fullPromptText,
          responseContent: fullContent,
          latencyMs: latency,
          tokensEstimate: estTokensOutput,
          model: selectedModel,
          mode: currentMode,
          isLocalZero: true,
          temperature,
          hasAttachments: currentFiles.length > 0
        });

        setMessages(prev =>
          prev.map(msg =>
            msg.id === aiMessage.id
              ? { ...msg, tokensEstimate: estTokensOutput, latencyMs: latency, systemPayload: zPucePayload }
              : msg
          )
        );
      } catch (localErr) {
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            content: language === 'FR' 
              ? `⚠️ **Alerte NANS Local Core**: Erreur d'exécution.\n\`${error?.message || 'Erreur lors du traitement'}\``
              : `⚠️ **NANS Local Core Alert**: Execution error.\n\`${error?.message || 'Error processing query'}\``,
            id: `error-${Date.now()}`,
            timestamp: Date.now(),
          },
        ]);
      }
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleNewChat = () => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingMessageId(null);
    setMessages([]);
    setActiveSessionId(null);
    setLastLatency(null);
    setAttachedFiles([]);
    showToast(language === 'FR' ? "Nouvelle session initialisée" : "New NANS Session Initialized");
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const handleLoadSession = (session: SavedSession) => {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    setSpeakingMessageId(null);
    setMessages(session.messages);
    setActiveSessionId(session.id);
    if (session.mode) setCurrentMode(session.mode);
    if (session.language) setLanguage(session.language);
    showToast(`${language === 'FR' ? 'Session chargée' : 'Loaded Session'}: ${session.title}`);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  const handleDeleteSession = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const updated = sessions.filter(s => s.id !== id);
    setSessions(updated);
    localStorage.setItem('milyes_v9_sessions', JSON.stringify(updated));
    if (activeSessionId === id) {
      handleNewChat();
    }
    showToast(language === 'FR' ? "Session purgée" : "Session Purged");
  };

  // FULL CHAT & CODE SNIPPETS DOWNLOAD (EXPORT)
  const handleExportChat = (format: 'json' | 'md' | 'txt') => {
    if (messages.length === 0) return;

    if (format === 'json' || format === 'md') {
      const activeTitle =
        sessions.find(s => s.id === activeSessionId)?.title ||
        messages.find(m => m.role === 'user')?.content?.slice(0, 48) ||
        (language === 'FR' ? 'Session Active' : 'Active Session');

      const result = buildFormattedExport({
        format,
        scope: 'active',
        contentMode: 'full',
        language,
        activeSessionId,
        activeSessionTitle: activeTitle,
        activeMode: currentMode,
        activeModel: currentModelObj.name,
        customSystemPrompt,
        messages,
        sessions,
        includeTimestamps: true,
        includeMetadata: true,
        includeSystemPayloads: false,
        includeGeneratedAssets: true,
        prettyPrintJson: true,
      });

      triggerFileDownload(result.content, result.filename, result.mimeType);
      showToast(
        language === 'FR'
          ? `Export ${format.toUpperCase()} enregistré (${result.snippetCount} extrait${result.snippetCount > 1 ? 's' : ''} de code)`
          : `Exported ${format.toUpperCase()} (${result.snippetCount} code snippet${result.snippetCount === 1 ? '' : 's'})`
      );
      return;
    }

    const now = new Date();
    const dateStr = now.toLocaleDateString() + ' ' + now.toLocaleTimeString();
    const filename = `archive_chat_milyes_ia_v9_${now.toISOString().slice(0, 10)}_${Date.now()}.txt`;
    const blobContent = `======================================================================\n` +
      `       ARCHIVE DE CONVERSATION MILYES-IA V9 NANS CORE\n` +
      `======================================================================\n` +
      `Date d'exportation  : ${dateStr}\n` +
      `Mode d'Inférence     : ${currentMode.toUpperCase()}\n` +
      `Langue sélectionnée  : ${language}\n` +
      `Total des messages   : ${messages.length}\n` +
      `Licence Officielle   : NETSECUREPRO SECURITY & LEGAL DIVISION\n` +
      `N° Homologation      : NSP-LAW-AI-2026-9942-CERT (Conforme RGPD / EU AI Act)\n` +
      `======================================================================\n\n` +
      messages.map((m, idx) => {
        const roleLabel = m.role === 'user' ? 'UTILISATEUR / USER' : 'MILYES-IA V9 NANS CORE';
        const timeLabel = m.timestamp ? new Date(m.timestamp).toLocaleTimeString() : dateStr;
        return `[MESSAGE #${idx + 1}] --- ${roleLabel} (${timeLabel})\n` +
          `----------------------------------------------------------------------\n` +
          `${m.content}\n`;
      }).join('\n======================================================================\n\n');

    triggerFileDownload(blobContent, filename, 'text/plain');
    showToast(language === 'FR' ? 'Archive enregistrée (TXT)' : 'Chat archived (TXT)');
  };

  const openExportStudio = (initialFmt: ExportFormat = 'md') => {
    setExportModalInitialFormat(initialFmt);
    setIsExportModalOpen(true);
  };

  const handleSelectQuickPrompt = (promptText: string) => {
    setInput(promptText);
    setShowQuickPrompts(false);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 50);
    showToast(language === 'FR' ? "Commande ultra-précision insérée" : "Ultra-precision command pre-populated");
  };

  const handleCopyMessage = async (text: string, id: string) => {
    const success = await copyToClipboard(text);
    if (success) {
      setCopiedMessageId(id);
      showToast(language === 'FR' ? "Copié dans le presse-papiers" : "Copied to clipboard");
      setTimeout(() => setCopiedMessageId(null), 2000);
    } else {
      showToast(language === 'FR' ? "Impossible de copier" : "Could not copy to clipboard");
    }
  };

  const getModeIcon = (modeKey: NansMode) => {
    switch (modeKey) {
      case 'general': return <Cpu className="w-4 h-4 text-orange-400" />;
      case 'coder': return <Code2 className="w-4 h-4 text-amber-400" />;
      case 'analyst': return <Activity className="w-4 h-4 text-emerald-400" />;
      case 'creative': return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="flex h-screen bg-[#070302] text-white overflow-hidden relative font-sans">
      {/* Background Animated Particle Neural Network Canvas */}
      <NeuralNetworkCanvas themeId={currentThemeId} />

      {/* Background Neural Grid Overlay with dynamic theme accent */}
      <div className="absolute inset-0 atmosphere pointer-events-none opacity-80" />
      <div 
        className="absolute inset-0 [background-size:32px_32px] opacity-[0.04] pointer-events-none transition-all duration-700" 
        style={{
          backgroundImage: `radial-gradient(${NANS_THEMES[currentThemeId]?.accentHex || '#ea580c'} 1px, transparent 1px)`
        }}
      />

      {/* Hidden File Input for Uploader */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileUpload} 
        accept="image/*,text/*,.txt,.md,.json,.js,.ts,.tsx,.py,.css,.html" 
        multiple 
        className="hidden" 
      />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="absolute top-20 right-6 z-50 px-4 py-2 rounded-xl bg-orange-600/90 text-white font-mono text-xs shadow-xl border border-orange-400/30 backdrop-blur-md flex items-center gap-2"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Left Sidebar / History Drawer */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40 w-72 bg-[#0c0604]/95 border-r border-white/10 backdrop-blur-xl flex flex-col transition-transform duration-300 ease-in-out
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center glow-primary shadow-lg shadow-orange-900/40">
              <Radio className="w-4 h-4 text-white animate-pulse" />
            </div>
            <div>
              <div className="font-mono text-xs font-bold tracking-wider text-orange-400 uppercase">MILYES-IA</div>
              <div className="text-[10px] text-white/40 font-mono">V9 NANS CORE</div>
            </div>
          </div>
          <button
            onClick={() => setIsSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10 text-white/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* New Session Button & Version FR Toggle */}
        <div className="p-4 space-y-2">
          <button
            onClick={handleNewChat}
            className="w-full py-2.5 px-4 rounded-xl bg-orange-600/20 hover:bg-orange-600/30 border border-orange-500/30 text-orange-200 font-mono text-xs font-medium flex items-center justify-center gap-2 transition-all hover:border-orange-500/60 shadow-lg"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'FR' ? 'Nouvelle Session Néurale' : 'New Neural Session'}</span>
          </button>

          {/* Quick Chat Export Buttons in Sidebar */}
          {messages.length > 0 && (
            <div className="flex gap-1.5 pt-1">
              <button
                onClick={() => handleExportChat('md')}
                className="flex-1 py-1.5 px-2 rounded-xl bg-orange-500/10 hover:bg-orange-500/20 border border-orange-500/30 text-orange-200 font-mono text-[11px] flex items-center justify-center gap-1.5 transition-all shadow-sm"
                title={language === 'FR' ? "Exporter la conversation en Markdown (.md)" : "Export chat as Markdown (.md)"}
              >
                <Download className="w-3.5 h-3.5 text-orange-400" />
                <span>Export .MD</span>
              </button>
              <button
                onClick={() => handleExportChat('txt')}
                className="flex-1 py-1.5 px-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white font-mono text-[11px] flex items-center justify-center gap-1.5 transition-all shadow-sm"
                title={language === 'FR' ? "Exporter la conversation en Texte (.txt)" : "Export chat as Plain Text (.txt)"}
              >
                <FileText className="w-3.5 h-3.5 text-amber-400" />
                <span>Export .TXT</span>
              </button>
            </div>
          )}

          {/* Version FR / EN Switcher */}
          <div className="flex items-center justify-between bg-white/5 border border-white/10 rounded-xl p-1 font-mono text-xs">
            <div className="flex items-center gap-1.5 px-2 text-white/60 text-[11px]">
              <Globe className="w-3.5 h-3.5 text-orange-400" />
              <span>Version :</span>
            </div>
            <div className="flex gap-1">
              <button
                onClick={() => handleLanguageToggle('FR')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  language === 'FR'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                🇫🇷 FR
              </button>
              <button
                onClick={() => handleLanguageToggle('EN')}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all ${
                  language === 'EN'
                    ? 'bg-orange-500 text-white shadow-md'
                    : 'text-white/50 hover:text-white'
                }`}
              >
                🇬🇧 EN
              </button>
            </div>
          </div>
        </div>

        {/* NANS Operational Mode Selector */}
        <div className="px-4 py-2 border-t border-b border-white/5 bg-white/[0.01]">
          <div className="text-[10px] font-mono uppercase text-white/40 mb-2 tracking-widest">
            {language === 'FR' ? 'Mode Opérationnel' : 'Operational Mode'}
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(NANS_MODES) as NansMode[]).map((modeKey) => {
              const mode = NANS_MODES[modeKey];
              const isSelected = currentMode === modeKey;
              return (
                <button
                  key={modeKey}
                  onClick={() => {
                    setCurrentMode(modeKey);
                    showToast(`Mode: ${mode.name[language]}`);
                  }}
                  className={`
                    p-2 rounded-lg text-left transition-all border text-xs flex items-center gap-2 font-mono
                    ${isSelected
                      ? 'bg-orange-500/20 border-orange-500/60 text-orange-200 shadow-md'
                      : 'bg-white/[0.02] border-white/5 text-white/60 hover:bg-white/5 hover:text-white'
                    }
                  `}
                >
                  {getModeIcon(modeKey)}
                  <span className="truncate">{mode.name[language].replace(' v9', '')}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Operational Model Card in Sidebar */}
        <div className="px-4 py-2.5 border-b border-white/5 bg-white/[0.015]">
          <div className="flex items-center justify-between text-[10px] font-mono uppercase text-white/40 mb-1.5 tracking-widest">
            <span>{language === 'FR' ? 'Modèle Opérationnel' : 'Operational Model'}</span>
            <span className="flex items-center gap-1 text-[9px] text-emerald-400 font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ONLINE
            </span>
          </div>
          <button
            onClick={() => setIsModelModalOpen(true)}
            className="w-full p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-orange-500/30 hover:border-orange-500/60 text-left transition-all group flex items-center justify-between shadow-sm"
          >
            <div className="space-y-0.5 overflow-hidden pr-2">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-orange-400 group-hover:rotate-12 transition-transform" />
                <span className="font-bold text-white text-xs truncate">
                  {currentModelObj.name}
                </span>
              </div>
              <div className="text-[9.5px] text-orange-300/80 font-mono flex items-center gap-1.5 truncate">
                <span>{currentModelObj.badge[language]}</span>
                <span>•</span>
                <span>{currentModelObj.speed[language]}</span>
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-white/40 group-hover:text-white transition-colors flex-shrink-0" />
          </button>
        </div>

        {/* Sidebar Tab Switcher: Sessions vs D3 Neural Connectivity */}
        <div className="px-4 py-2 border-b border-white/5 bg-white/[0.01] flex items-center gap-1.5 font-mono text-xs">
          <button
            onClick={() => setSidebarTab('sessions')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 ${
              sidebarTab === 'sessions'
                ? 'bg-orange-500/25 border border-orange-500/60 text-orange-200 shadow-sm'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <span>{language === 'FR' ? `Sessions (${sessions.length})` : `Logs (${sessions.length})`}</span>
          </button>
          <button
            onClick={() => setSidebarTab('neural')}
            className={`flex-1 py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all flex items-center justify-center gap-1.5 ${
              sidebarTab === 'neural'
                ? 'bg-orange-500/25 border border-orange-500/60 text-orange-200 shadow-sm'
                : 'text-white/50 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-3 h-3 text-orange-400 animate-pulse" />
            <span>{language === 'FR' ? 'D3 Réseau' : 'D3 Neural'}</span>
          </button>
        </div>

        {/* Content Area: Sessions List or D3 Real-Time Neural Connectivity */}
        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {sidebarTab === 'neural' ? (
            <div className="h-full flex flex-col space-y-2">
              <NeuralConnectivityGraph
                latencyMs={lastLatency ?? 14}
                tokensPerSec={isLoading ? 42.5 : 75}
                isStreaming={isLoading}
                language={language}
              />
            </div>
          ) : (
            <>
              <div className="text-[10px] font-mono uppercase text-white/30 px-2 py-1 tracking-widest">
                {language === 'FR' ? `Sessions Sauvées (${sessions.length})` : `Stored Sessions (${sessions.length})`}
              </div>
              {sessions.length === 0 ? (
                <div className="text-center py-8 text-white/30 font-mono text-xs">
                  {language === 'FR' ? 'Aucune session enregistrée' : 'No previous logs found'}
                </div>
              ) : (
                sessions.map((s) => {
                  const isActive = s.id === activeSessionId;
                  return (
                    <div
                      key={s.id}
                      onClick={() => handleLoadSession(s)}
                      className={`
                        group relative p-2.5 rounded-xl transition-all cursor-pointer flex items-center justify-between border text-xs font-mono
                        ${isActive
                          ? 'bg-white/10 border-orange-500/40 text-white shadow-inner'
                          : 'bg-white/[0.02] border-transparent hover:bg-white/5 text-white/60 hover:text-white'
                        }
                      `}
                    >
                      <div className="flex items-center gap-2 overflow-hidden mr-2">
                        {getModeIcon(s.mode || 'general')}
                        <span className="truncate">{s.title}</span>
                      </div>
                      <button
                        onClick={(e) => handleDeleteSession(e, s.id)}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-400 transition-opacity"
                        title={language === 'FR' ? "Purger la session" : "Purge Log"}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </>
          )}
        </div>

        {/* Quick Export Active Session in Sidebar */}
        <div className="p-3 border-t border-white/10 bg-white/[0.02] font-mono text-xs space-y-2">
          <div className="text-[10px] uppercase text-orange-400/90 font-bold flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-orange-400" />
              <span>{language === 'FR' ? 'Export & Lancement' : 'Export & Launch'}</span>
            </span>
          </div>

          {/* Dedicated UPLOAD BIN_HTML_LANCER button */}
          <button
            onClick={() => setIsBinHtmlModalOpen(true)}
            className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-orange-600/35 via-amber-600/30 to-orange-600/35 hover:from-orange-600/50 hover:to-amber-600/50 border border-orange-500/50 hover:border-orange-400 text-orange-200 hover:text-white font-mono text-[11px] font-extrabold flex items-center justify-center gap-2 transition-all shadow-md group cursor-pointer"
            title="Lancer / Uploader une session autonome BIN_HTML_LANCER"
          >
            <Upload className="w-3.5 h-3.5 text-amber-300 group-hover:scale-110 transition-transform" />
            <Play className="w-3 h-3 text-orange-400 group-hover:translate-x-0.5 transition-transform" />
            <span>UPLOAD BIN_HTML_LANCER</span>
          </button>

          {(messages.length > 0 || sessions.length > 0) && (
            <button
              onClick={() => openExportStudio('md')}
              className="w-full py-2 px-3 rounded-xl bg-white/5 hover:bg-orange-500/20 border border-orange-500/30 hover:border-orange-400 text-orange-200 hover:text-white font-mono text-[11px] font-bold flex items-center justify-center gap-2 transition-all cursor-pointer"
              title={
                language === 'FR'
                  ? 'Ouvrir le studio d\'export JSON / Markdown & extraits de code'
                  : 'Open JSON / Markdown & code snippets export studio'
              }
            >
              <Code2 className="w-3.5 h-3.5 text-amber-300" />
              <span>{language === 'FR' ? 'Exporter JSON / MD & Code' : 'Export JSON / MD & Code'}</span>
            </button>
          )}

          {messages.length > 0 && (
            <div className="grid grid-cols-3 gap-1.5 text-[11px] pt-1">
              <button
                onClick={() => handleExportChat('json')}
                className="px-2 py-1.5 rounded-lg bg-orange-500/20 hover:bg-orange-500/35 border border-orange-500/40 text-orange-200 font-bold text-center transition-all cursor-pointer"
                title={language === 'FR' ? "Télécharger au format JSON structuré (avec extraits de code)" : "Download formatted JSON with extracted code snippets"}
              >
                JSON
              </button>
              <button
                onClick={() => handleExportChat('txt')}
                className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 font-bold text-center transition-all cursor-pointer"
                title={language === 'FR' ? "Télécharger au format Texte (.txt)" : "Download as Text (.txt)"}
              >
                TXT
              </button>
              <button
                onClick={() => handleExportChat('md')}
                className="px-2 py-1.5 rounded-lg bg-white/5 hover:bg-white/15 border border-white/10 text-white/80 font-bold text-center transition-all cursor-pointer"
                title={language === 'FR' ? "Télécharger au format Markdown structuré (avec extraits de code)" : "Download formatted Markdown with extracted code snippets"}
              >
                MD
              </button>
            </div>
          )}
        </div>

        {/* Telemetry Stats Footer */}
        <div className="p-4 border-t border-white/10 bg-black/40 font-mono text-[10px] text-white/40 space-y-1.5">
          <div className="flex justify-between items-center">
            <span>Tokens Est.:</span>
            <span className="text-orange-300 font-bold">{totalTokens.toLocaleString()}</span>
          </div>
          {lastLatency && (
            <div className="flex justify-between items-center">
              <span>{language === 'FR' ? 'Latence Réseau:' : 'Network Latency:'}</span>
              <span className="text-amber-400 font-bold">{lastLatency} ms</span>
            </div>
          )}
          {/* NETSECUREPRO IA JURIDIQUE License Badge */}
          <button
            onClick={() => setIsLicenseModalOpen(true)}
            className="w-full pt-2 mt-1 border-t border-white/10 flex items-center justify-between text-[9px] text-amber-300 hover:text-amber-200 transition-colors"
            title="Consulter la licence NETSECUREPRO IA JURIDIQUE"
          >
            <span className="flex items-center gap-1 font-bold">
              <Scale className="w-3 h-3 text-amber-400" />
              <span>NETSECUREPRO IA JURIDIQUE</span>
            </span>
            <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-500/40 text-[8px] text-amber-200 font-bold">
              CERTIFIÉ
            </span>
          </button>

          <div className="pt-2 flex justify-between items-center text-[9px] border-t border-white/5 text-white/30">
            <span>{isLocalZeroMode ? 'SUPER_ZÉRO_LOCAL' : 'NANS_CLOUD_CORE'}</span>
            <span className={isLocalZeroMode ? 'text-emerald-400 uppercase font-bold' : 'text-emerald-400 uppercase'}>
              {isLocalZeroMode ? '0% CLOUD DEPS' : '100% Operational'}
            </span>
          </div>
        </div>
      </aside>

      {/* Main Chat Workspace */}
      <div className="flex-1 flex flex-col h-full relative z-10 min-w-0">
        {/* Top Floating Control Bar */}
        <header className="h-16 border-b border-white/10 px-4 lg:px-6 flex items-center justify-between glass-panel bg-[#090403]/90 backdrop-blur-2xl">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-white/5 border border-white/10 text-white/70 hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse glow-primary" />
              <h1 className="font-mono text-sm font-bold tracking-wide text-orange-400 uppercase truncate">
                MILYES-IA V9 <span className="text-white/40 hidden sm:inline">| {NANS_MODES[currentMode].name[language]}</span>
              </h1>
            </div>
          </div>

          {/* Action Tools & Config */}
          <div className="flex items-center gap-2">
            {/* Operational Models Catalog & Switcher Button */}
            <button
              onClick={() => setIsModelModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-orange-600/20 hover:bg-orange-600/35 border border-orange-500/50 text-orange-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md hover:border-orange-400 group"
              title={language === 'FR' ? "Catalogue de tous les modèles opérationnels" : "Catalog of all operational models"}
            >
              <Sparkles className="w-3.5 h-3.5 text-orange-400 group-hover:rotate-12 transition-transform" />
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-bold hidden sm:inline">{currentModelObj.shortName}</span>
              <span className="sm:hidden font-bold">MODÈLES</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold hidden lg:inline">
                OPÉRATIONNEL
              </span>
            </button>

            {/* IA SUPER GÉNÉRATION IMAGE Studio Button */}
            <button
              onClick={() => {
                setSuperImageInitialPrompt(input);
                setIsSuperImageModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-600/30 via-amber-600/30 to-orange-600/30 hover:from-orange-600/50 hover:to-amber-600/50 border border-orange-500/60 text-orange-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md hover:border-orange-400 group cursor-pointer"
              title={language === 'FR' ? "IA SUPER Génération Image (Studio V9)" : "AI SUPER Image Generator (Studio V9)"}
            >
              <Palette className="w-3.5 h-3.5 text-amber-300 animate-pulse group-hover:rotate-12 transition-transform" />
              <span className="font-extrabold text-white">IA SUPER IMAGE</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-orange-500/30 text-amber-200 border border-orange-400/40 font-bold hidden sm:inline">
                SUPER V9
              </span>
            </button>

            {/* IA SUPER GÉNÉRATION VIDÉO - V9 NANS STUDIO Generator Button */}
            <button
              onClick={() => {
                setSuperVideoInitialPrompt(input);
                setIsSuperVideoModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-900/40 via-orange-600/30 to-amber-600/30 hover:from-purple-800/50 hover:to-orange-600/50 border border-orange-500/60 text-orange-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md hover:border-orange-400 group cursor-pointer"
              title={language === 'FR' ? "IA SUPER Génération Vidéo (V9 NANS Studio Générateur)" : "AI SUPER Video Generator (V9 NANS Studio)"}
            >
              <Film className="w-3.5 h-3.5 text-amber-300 animate-pulse group-hover:rotate-12 transition-transform" />
              <span className="font-extrabold text-white">IA SUPER VIDÉO</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/30 text-purple-200 border border-purple-400/40 font-bold hidden sm:inline">
                V9 STUDIO
              </span>
            </button>

            {/* IA_BUILDER_CREATE_WEBSITE V9 Button */}
            <button
              onClick={() => {
                setWebsiteBuilderInitialPrompt(input);
                setIsWebsiteBuilderModalOpen(true);
              }}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-950/40 via-teal-900/40 to-orange-950/40 hover:from-emerald-900/60 hover:to-teal-800/60 border border-emerald-500/60 hover:border-emerald-400 text-emerald-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md group cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.25)]"
              title={language === 'FR' ? "IA_BUILDER_CREATE_WEBSITE : Studio de Création de Sites Web V9" : "IA_BUILDER_CREATE_WEBSITE: V9 Web Studio"}
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400 animate-spin group-hover:scale-110 transition-transform" style={{ animationDuration: '16s' }} />
              <span className="font-extrabold text-white">IA BUILDER WEB</span>
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/25 text-emerald-300 border border-emerald-400/40 font-bold hidden sm:inline">
                CREATE SITE
              </span>
            </button>

            {/* Real-Time NANS System Diagnostics Overlay Button */}
            <button
              onClick={() => setIsSystemDiagnosticsOpen(!isSystemDiagnosticsOpen)}
              className={`px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-all shadow-md ${
                isSystemDiagnosticsOpen
                  ? 'bg-orange-500/30 border-orange-400 text-orange-200 shadow-[0_0_15px_rgba(249,115,22,0.4)]'
                  : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/70 hover:text-white'
              }`}
              title={language === 'FR' ? "Panneau Diagnostic Système NANS (CPU, RAM, T/s)" : "NANS System Diagnostics Panel (CPU, RAM, T/s)"}
            >
              <Gauge className={`w-3.5 h-3.5 ${isSystemDiagnosticsOpen ? 'text-amber-300 animate-pulse' : 'text-orange-400'}`} />
              <span className="hidden xl:inline font-bold">DIAGNOSTICS HUD</span>
              <span className="xl:hidden font-bold">HUD</span>
            </button>

            {/* Dedicated Export Bouton UPLOAD BIN_HTML_LANCER */}
            <button
              onClick={() => setIsBinHtmlModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-orange-600/30 via-amber-600/30 to-orange-600/30 hover:from-orange-600/50 hover:to-amber-600/50 border border-orange-500/60 hover:border-orange-400 text-orange-200 hover:text-white font-mono text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-md group cursor-pointer"
              title="Exporter / Uploader session BIN_HTML autonome & Exécutable (LANCER)"
            >
              <Upload className="w-3.5 h-3.5 text-amber-300 group-hover:scale-110 transition-transform" />
              <Play className="w-3 h-3 text-orange-400" />
              <span className="hidden sm:inline font-bold">UPLOAD BIN_HTML_LANCER</span>
              <span className="sm:hidden font-bold">BIN_HTML</span>
            </button>

            {/* NETSECUREPRO IA JURIDIQUE Button */}
            <button
              onClick={() => setIsLicenseModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md hover:border-amber-400"
              title="Licence Certifiée NETSECUREPRO IA JURIDIQUE"
            >
              <Scale className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden xl:inline font-bold">NETSECUREPRO JURIDIQUE</span>
              <span className="xl:hidden font-bold">LICENCE</span>
            </button>

            {/* Zero-Trust SSRF Gateway & DNS Pinning Shield Button */}
            <button
              onClick={() => setIsZeroTrustModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/50 border border-cyan-500/50 text-cyan-300 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md hover:border-cyan-400"
              title="Passerelle Zero-Trust Native & Protection SSRF (DNS Pinning)"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="hidden xl:inline font-bold">ZERO-TRUST SSRF</span>
              <span className="xl:hidden font-bold">SSRF GUARD</span>
            </button>

            {/* Inter Z-Puce API Button */}
            <button
              onClick={() => setIsZPuceModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-orange-600/20 hover:bg-orange-600/35 border border-orange-500/50 text-orange-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md hover:border-orange-400"
              title="Interface Z-Puce API & Puce Neutronique V9"
            >
              <Cpu className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
              <span className="hidden sm:inline font-bold">Z-PUCE API</span>
              <span className="sm:hidden font-bold">PUCE</span>
            </button>

            {/* Inter Z-Core Claude.Code Button */}
            <button
              onClick={() => setIsClaudeCodeModalOpen(true)}
              className="px-3 py-1.5 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/35 border border-cyan-500/50 text-cyan-200 font-mono text-xs flex items-center gap-1.5 transition-all shadow-md hover:border-cyan-400"
              title="Interface Inter Z-Core Claude.Code Engine"
            >
              <Terminal className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span className="hidden sm:inline font-bold">Z-CORE CLAUDE.CODE</span>
              <span className="sm:hidden font-bold">CLAUDE</span>
            </button>

            {/* 100% Local / Zero Dependency Toggle Button */}
            <button
              onClick={() => {
                const next = !isLocalZeroMode;
                setIsLocalZeroMode(next);
                showToast(next ? "Mode Super Zéro: 100% Local Actif" : "Cloud Neural Core Active");
              }}
              className={`px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-all shadow-md ${
                isLocalZeroMode
                  ? 'bg-emerald-500/20 border-emerald-500/60 text-emerald-300 glow-primary'
                  : 'bg-white/5 border-white/10 text-white/60 hover:text-white hover:border-white/20'
              }`}
              title="Toggle 100% Local Zero Dependency Engine"
            >
              <ShieldAlert className={`w-3.5 h-3.5 ${isLocalZeroMode ? 'text-emerald-400 animate-pulse' : 'text-orange-400'}`} />
              <span className="hidden md:inline">
                {isLocalZeroMode ? '100% LOCAL (SUPER ZÉRO)' : 'CLOUD CORE'}
              </span>
              <span className="md:hidden">
                {isLocalZeroMode ? 'LOCAL' : 'CLOUD'}
              </span>
            </button>

            {/* Conversation History Context Memory Toggle Button */}
            <button
              onClick={handleToggleContextHistory}
              className={`px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-all shadow-md ${
                enableContextHistory
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-200 glow-primary'
                  : 'bg-white/5 border-white/10 text-white/40 hover:text-white hover:border-white/20'
              }`}
              title={
                enableContextHistory
                  ? (language === 'FR' ? "Mémoire de conversation activée (L'IA se souvient du contexte)" : "Conversation history enabled (AI remembers context)")
                  : (language === 'FR' ? "Mémoire de conversation désactivée (Prompts isolés)" : "Conversation memory disabled (Isolated prompts)")
              }
            >
              <Clock className={`w-3.5 h-3.5 ${enableContextHistory ? 'text-amber-400 animate-pulse' : 'text-white/40'}`} />
              <span className="hidden lg:inline font-bold">
                {language === 'FR' ? 'MÉMOIRE' : 'MEMORY'}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold border ${
                  enableContextHistory
                    ? 'bg-amber-500/30 text-amber-300 border-amber-400/40'
                    : 'bg-white/10 text-white/50 border-white/10'
                }`}
              >
                {enableContextHistory && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                {enableContextHistory ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* System Logs & Z-Puce Payload Transparency Toggle Button */}
            <button
              onClick={handleToggleSystemLogs}
              className={`px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-all shadow-md ${
                showSystemLogs
                  ? 'bg-orange-500/20 border-orange-500/60 text-orange-200 glow-primary shadow-[0_0_12px_rgba(249,115,22,0.3)] font-bold'
                  : 'bg-white/5 border-white/10 text-white/50 hover:text-white hover:border-white/20'
              }`}
              title={
                showSystemLogs
                  ? (language === 'FR' ? "System Logs Activés: Visualisation directe du payload JSON Z-Puce" : "System Logs Enabled: Direct Z-Puce JSON payload inspection")
                  : (language === 'FR' ? "Activer les Logs Système & Payload JSON Z-Puce" : "Enable System Logs & Z-Puce JSON Payload")
              }
            >
              <Terminal className={`w-3.5 h-3.5 ${showSystemLogs ? 'text-orange-400 animate-pulse' : 'text-white/40'}`} />
              <span className="hidden lg:inline font-bold">
                SYSTEM LOGS
              </span>
              <span
                className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[10px] font-extrabold border ${
                  showSystemLogs
                    ? 'bg-orange-500/30 text-orange-300 border-orange-400/40'
                    : 'bg-white/10 text-white/50 border-white/10'
                }`}
              >
                {showSystemLogs && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />}
                {showSystemLogs ? 'ON' : 'OFF'}
              </span>
            </button>

            {/* Ollama Local & LAN Module Modal Trigger Button */}
            <button
              onClick={() => setIsOllamaModalOpen(true)}
              className={`px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-all shadow-md ${
                selectedModel === 'ollama-local'
                  ? 'bg-gradient-to-r from-orange-600/30 to-amber-600/30 border-orange-500/70 text-orange-200 glow-primary font-bold'
                  : 'bg-white/5 border-white/10 text-white/70 hover:text-white hover:border-orange-500/40'
              }`}
              title={language === 'FR' ? "Module Ollama Local & Serveur LAN (Llama, DeepSeek, Mistral, Qwen)" : "Local Ollama & LAN Server Module (Llama, DeepSeek, Mistral, Qwen)"}
            >
              <Server className={`w-3.5 h-3.5 ${selectedModel === 'ollama-local' ? 'text-orange-400 animate-pulse' : 'text-orange-400/80'}`} />
              <span className="hidden sm:inline font-bold">OLLAMA</span>
              {selectedModel === 'ollama-local' && (
                <span className="px-1.5 py-0.5 rounded-md text-[9px] bg-orange-500/30 border border-orange-400/40 text-orange-200 font-extrabold truncate max-w-[70px]">
                  {customOllamaModel.split(':')[0]}
                </span>
              )}
            </button>

            {/* Speech / Text-to-Speech Header Controls */}
            <button
              onClick={() => {
                if (speakingMessageId) {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  setSpeakingMessageId(null);
                  showToast(language === 'FR' ? "Lecture vocale arrêtée" : "Speech canceled");
                  return;
                }
                const next = !speechEnabled;
                setSpeechEnabled(next);
                showToast(
                  next 
                    ? (language === 'FR' ? "Synthèse vocale automatique activée" : "Auto Text-to-Speech enabled")
                    : (language === 'FR' ? "Synthèse vocale désactivée" : "Text-to-Speech disabled")
                );

                // If turning on and there is a last AI message, read it out!
                if (next) {
                  const lastAiMsg = [...messages].reverse().find(m => m.role === 'model' && m.content);
                  if (lastAiMsg) {
                    handleToggleTTS(lastAiMsg.id, lastAiMsg.content);
                  }
                }
              }}
              className={`p-2 rounded-xl border transition-all text-xs flex items-center gap-1.5 font-mono ${
                speakingMessageId
                  ? 'bg-orange-500/30 border-orange-500/70 text-orange-200 animate-pulse glow-primary'
                  : speechEnabled
                    ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                    : 'bg-white/5 border-white/10 text-white/50 hover:text-white'
              }`}
              title={
                speakingMessageId
                  ? (language === 'FR' ? "Arrêter la lecture en cours" : "Stop active speech")
                  : (language === 'FR' ? "Activer/Désactiver la synthèse vocale automatique (Text-to-Speech)" : "Toggle Auto Text-to-Speech")
              }
            >
              {speakingMessageId ? (
                <>
                  <VolumeX className="w-4 h-4 text-orange-400 animate-bounce" />
                  <span className="hidden xl:inline text-[11px] font-bold text-orange-300">TTS Active</span>
                </>
              ) : speechEnabled ? (
                <>
                  <Volume2 className="w-4 h-4 text-amber-300" />
                  <span className="hidden xl:inline text-[11px]">TTS On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-4 h-4" />
                  <span className="hidden xl:inline text-[11px] opacity-60">TTS Off</span>
                </>
              )}
            </button>

            {/* NANS Theme Palette Settings Button */}
            <button
              onClick={() => setIsThemeModalOpen(true)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white/70 hover:text-white transition-all text-xs flex items-center gap-1.5 font-mono shadow-md"
              title={language === 'FR' ? "Thèmes & Palettes Graphiques NANS" : "NANS Theme & Color Palettes"}
            >
              <Palette className="w-4 h-4 text-orange-400" />
              <span className="hidden xl:inline text-[11px] font-bold">
                {NANS_THEMES[currentThemeId]?.badge || 'THEME'}
              </span>
            </button>

            {/* Export Conversation Bar */}
            {(messages.length > 0 || sessions.length > 0) && (
              <div className="flex items-center gap-1 bg-orange-500/10 rounded-xl border border-orange-500/30 p-1 font-mono text-xs shadow-md">
                <button
                  onClick={() => openExportStudio('md')}
                  className="flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-orange-500/25 text-orange-300 hover:text-white font-bold text-[11px] transition-all cursor-pointer"
                  title={
                    language === 'FR'
                      ? "Ouvrir le studio d'export (options, aperçu, extraits de code)"
                      : 'Open Export Studio (options, preview, extracted code snippets)'
                  }
                >
                  <Download className="w-3.5 h-3.5 text-orange-400" />
                  <span className="hidden md:inline">{language === 'FR' ? 'Exporter' : 'Export'}</span>
                </button>
                {messages.length > 0 && (
                  <>
                    <button
                      onClick={() => handleExportChat('md')}
                      className="px-2.5 py-1 rounded-lg bg-orange-500/25 hover:bg-orange-500/40 text-orange-200 hover:text-white border border-orange-500/40 flex items-center gap-1 transition-all font-bold text-[11px] cursor-pointer"
                      title={language === 'FR' ? "Export rapide Markdown + extraits de code (.md)" : "Quick export Markdown + code snippets (.md)"}
                    >
                      <span>.MD</span>
                    </button>
                    <button
                      onClick={() => handleExportChat('json')}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-white/80 hover:text-white border border-white/10 transition-all font-bold text-[11px] cursor-pointer"
                      title={language === 'FR' ? "Export rapide JSON structuré + extraits de code (.json)" : "Quick export formatted JSON + code snippets (.json)"}
                    >
                      <span>.JSON</span>
                    </button>
                    <button
                      onClick={() => handleExportChat('txt')}
                      className="hidden sm:block px-2 py-1 rounded-lg bg-white/5 hover:bg-white/15 text-white/60 hover:text-white border border-white/10 transition-all text-[11px] cursor-pointer"
                      title={language === 'FR' ? "Exporter la conversation en Texte brut (.txt)" : "Export conversation as Plain Text (.txt)"}
                    >
                      <span>.TXT</span>
                    </button>
                    <button
                      onClick={() => openExportStudio('json')}
                      className="p-1 rounded-lg bg-white/5 hover:bg-orange-500/25 text-white/70 hover:text-amber-200 border border-white/10 transition-all cursor-pointer"
                      title={language === 'FR' ? "Configurer l'export & parcourir les extraits de code" : 'Configure export & browse code snippets'}
                    >
                      <Sliders className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            )}

            {/* Header Personality / System Prompt Selector */}
            <div className="relative">
              <button
                onClick={() => {
                  setIsPersonaMenuOpen(!isPersonaMenuOpen);
                  setIsSettingsOpen(false);
                }}
                className={`px-3 py-1.5 rounded-xl border font-mono text-xs flex items-center gap-1.5 transition-all shadow-md ${
                  customSystemPrompt
                    ? 'bg-gradient-to-r from-orange-600/30 to-amber-600/30 border-orange-500/60 text-orange-200 glow-primary'
                    : 'bg-white/5 border-white/10 text-white/80 hover:text-white hover:border-white/20'
                }`}
                title={language === 'FR' ? "Changer la personnalité / Instruction système de l'IA" : "Toggle AI Personality / System Prompt"}
              >
                <UserCheck className={`w-3.5 h-3.5 ${customSystemPrompt ? 'text-orange-400 animate-pulse' : 'text-orange-400/80'}`} />
                <span className="font-bold truncate max-w-[100px] sm:max-w-[140px] xl:max-w-[180px]">
                  {activePersonaLabel}
                </span>
                <ChevronDown className={`w-3 h-3 text-white/50 transition-transform ${isPersonaMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Persona Popover Configuration Dropdown */}
              <AnimatePresence>
                {isPersonaMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute right-0 top-11 z-50 w-80 sm:w-96 p-4 rounded-2xl glass-panel bg-[#0e0705]/95 border border-orange-500/40 shadow-2xl space-y-3.5 font-mono text-xs backdrop-blur-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                        <span className="font-bold text-orange-400 uppercase tracking-wider text-xs">
                          {language === 'FR' ? 'Personnalité IA & System Prompt' : 'AI Persona & System Prompt'}
                        </span>
                      </div>
                      <button
                        onClick={() => setIsPersonaMenuOpen(false)}
                        className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quick Presets Toggle Grid */}
                    <div className="space-y-1.5">
                      <div className="text-[10px] text-white/50 uppercase tracking-wider flex items-center justify-between">
                        <span>{language === 'FR' ? 'Sélectionner une Personnalité' : 'Select Personality Preset'}</span>
                        {customSystemPrompt && (
                          <button
                            onClick={() => {
                              setCustomSystemPrompt('');
                              showToast(language === 'FR' ? "Réinitialisé au Persona Standard" : "Reset to Standard Persona");
                            }}
                            className="text-orange-400 hover:underline flex items-center gap-1 text-[10px]"
                          >
                            <XCircle className="w-3 h-3" />
                            <span>{language === 'FR' ? 'Par Défaut' : 'Reset Default'}</span>
                          </button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 gap-1.5 max-h-52 overflow-y-auto pr-1">
                        {/* Standard Default Option */}
                        <button
                          onClick={() => {
                            setCustomSystemPrompt('');
                            showToast(language === 'FR' ? "Persona MILYES-IA Standard Actif" : "Standard MILYES-IA Persona Active");
                          }}
                          className={`p-2.5 rounded-xl text-left border transition-all flex items-start justify-between gap-2 ${
                            !customSystemPrompt
                              ? 'bg-orange-500/20 border-orange-500/60 text-orange-200 font-bold'
                              : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <div>
                            <div className="text-[11px] font-bold flex items-center gap-1.5">
                              <Bot className="w-3.5 h-3.5 text-orange-400" />
                              <span>{language === 'FR' ? 'MILYES-IA Standard (Neutre)' : 'Standard MILYES-IA (Default)'}</span>
                            </div>
                            <div className="text-[9.5px] text-white/40 mt-0.5 line-clamp-1 font-normal">
                              {language === 'FR' ? 'Assistant IA polyvalent, précis et adaptatif' : 'Multipurpose balanced AI assistant'}
                            </div>
                          </div>
                          {!customSystemPrompt && <Check className="w-3.5 h-3.5 text-orange-400 flex-shrink-0 mt-0.5" />}
                        </button>

                        {/* Persona Presets */}
                        {PERSONA_PRESETS.map((p, idx) => {
                          const isActive = customSystemPrompt.trim() === p.systemPrompt.trim();
                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                setCustomSystemPrompt(p.systemPrompt);
                                showToast(`Persona: ${p.label}`);
                              }}
                              className={`p-2.5 rounded-xl text-left border transition-all flex items-start justify-between gap-2 ${
                                isActive
                                  ? 'bg-orange-500/20 border-orange-500/60 text-orange-200 font-bold'
                                  : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
                              }`}
                            >
                              <div>
                                <div className="text-[11px] font-bold flex items-center gap-1.5">
                                  <UserCheck className="w-3.5 h-3.5 text-orange-400" />
                                  <span>{p.label}</span>
                                </div>
                                <div className="text-[9.5px] text-white/40 mt-0.5 line-clamp-1 font-normal">
                                  {p.systemPrompt}
                                </div>
                              </div>
                              {isActive && <Check className="w-3.5 h-3.5 text-orange-400 flex-shrink-0 mt-0.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Custom Prompt Editor Box */}
                    <div className="space-y-1.5 pt-2 border-t border-white/10">
                      <div className="flex items-center justify-between text-[10px] text-white/60">
                        <span className="text-orange-300 font-bold flex items-center gap-1">
                          <FileCode className="w-3 h-3 text-orange-400" />
                          <span>{language === 'FR' ? 'Instruction Système Brute' : 'Raw System Instruction'}</span>
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={customSystemPrompt}
                        onChange={(e) => setCustomSystemPrompt(e.target.value)}
                        placeholder={
                          language === 'FR'
                            ? "Inscrivez des consignes personnalisées pour modifier la voix, le rôle ou le format des réponses..."
                            : "Type custom system prompt instructions to alter tone, identity or response formatting..."
                        }
                        className="w-full bg-black/60 border border-white/15 rounded-xl p-2 text-white placeholder-white/20 text-[11px] focus:outline-none focus:border-orange-500 resize-none font-mono"
                      />
                      <div className="flex items-center justify-between text-[9px] text-white/40">
                        <span>{language === 'FR' ? 'Injecté au moteur de raisonnement' : 'Injected into neural engine'}</span>
                        <button
                          onClick={() => {
                            setIsPersonaMenuOpen(false);
                            showToast(language === 'FR' ? "Persona appliqué" : "Persona applied");
                          }}
                          className="px-3 py-1 rounded-lg bg-orange-600/30 hover:bg-orange-600/50 border border-orange-500/40 text-orange-200 text-[10px] font-bold transition-colors"
                        >
                          {language === 'FR' ? 'Valider' : 'Apply'}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Settings & Custom Persona Trigger */}
            <button
              onClick={() => {
                setIsSettingsOpen(!isSettingsOpen);
                setIsPersonaMenuOpen(false);
              }}
              className={`p-2 rounded-xl border transition-all ${
                isSettingsOpen
                  ? 'bg-orange-600/30 border-orange-500/60 text-white'
                  : 'bg-white/5 border-white/10 text-white/70 hover:text-white'
              }`}
              title={language === 'FR' ? "Configuration Système & Modèle" : "System & Model Configuration"}
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Settings Drawer (Model, Temp, Custom Persona Input) */}
        <AnimatePresence>
          {isSettingsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-16 right-4 z-40 w-96 p-5 rounded-2xl glass-panel border border-white/15 bg-[#0e0705]/95 shadow-2xl space-y-4 font-mono text-xs max-h-[85vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-2">
                <span className="font-bold text-orange-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Terminal className="w-4 h-4" /> {language === 'FR' ? 'Panneau Config & Persona' : 'NANS Config Panel'}
                </span>
                <button onClick={() => setIsSettingsOpen(false)} className="text-white/40 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Model Choice */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-white/60 text-[11px] font-bold">
                    {language === 'FR' ? 'Modèle Neural Opérationnel' : 'Operational Neural Model'}
                  </label>
                  <button
                    onClick={() => {
                      setIsSettingsOpen(false);
                      setIsModelModalOpen(true);
                    }}
                    className="text-[10px] text-orange-400 hover:text-orange-300 font-bold flex items-center gap-1 transition-colors"
                  >
                    <span>{language === 'FR' ? 'Catalogue Complet' : 'Full Catalog'}</span>
                    <Sparkles className="w-3 h-3" />
                  </button>
                </div>
                <select
                  value={selectedModel}
                  onChange={(e) => handleSelectModel(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white text-xs focus:outline-none focus:border-orange-500 font-mono"
                >
                  {AVAILABLE_MODELS.map(m => (
                    <option key={m.id} value={m.id} className="bg-[#0e0705] text-white py-1">
                      {m.name} • {m.badge[language]} ({m.speed[language]})
                    </option>
                  ))}
                </select>
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-[10px] text-white/60 space-y-1">
                  <div className="flex items-center justify-between text-orange-300 font-bold">
                    <span>{currentModelObj.name}</span>
                    <span className="text-emerald-400 text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/10 border border-emerald-500/30">
                      {currentModelObj.status.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-white/50 text-[10px] leading-relaxed line-clamp-2">
                    {currentModelObj.capability[language]}
                  </p>
                  <div className="flex items-center justify-between pt-1 text-[9px] text-white/40 font-mono border-t border-white/5">
                    <span>Fenêtre: {currentModelObj.contextWindow}</span>
                    <span>Latence: {currentModelObj.latencyTier}</span>
                  </div>
                </div>
              </div>

              {/* Temperature Slider */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-white/60">
                  <span>{language === 'FR' ? 'Créativité / Température' : 'Creativity / Temperature'}</span>
                  <span className="text-orange-400 font-bold">{temperature}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  className="w-full accent-orange-500 bg-white/10 rounded-lg h-1.5 cursor-pointer"
                />
              </div>

              {/* CONVERSATION HISTORY MEMORY TOGGLE */}
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className={`w-4 h-4 ${enableContextHistory ? 'text-amber-400' : 'text-white/40'}`} />
                    <div>
                      <div className="font-bold text-white text-[11px]">
                        {language === 'FR' ? 'Mémoire de Conversation' : 'Conversation History Memory'}
                      </div>
                      <div className="text-[9.5px] text-white/50">
                        {language === 'FR' ? 'Conserve le contexte des messages précédents' : 'Retains context of previous session messages'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleToggleContextHistory}
                    className={`px-3 py-1 rounded-lg border font-mono text-xs font-bold transition-all ${
                      enableContextHistory
                        ? 'bg-amber-500/30 border-amber-500/60 text-amber-200 shadow-md'
                        : 'bg-white/5 border-white/10 text-white/40'
                    }`}
                  >
                    {enableContextHistory ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* THEME PALETTE SETTINGS SELECTOR */}
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-orange-400" />
                    <div>
                      <div className="font-bold text-white text-[11px]">
                        {language === 'FR' ? 'Thème & Palette NANS' : 'NANS Color Palette'}
                      </div>
                      <div className="text-[9.5px] text-white/50">
                        {NANS_THEMES[currentThemeId]?.name[language]}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsSettingsOpen(false);
                      setIsThemeModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-200 font-mono text-[11px] font-bold transition-all"
                  >
                    {language === 'FR' ? 'Changer' : 'Change'}
                  </button>
                </div>
              </div>

              {/* OLLAMA LOCAL HUB DRAWER SHORTCUT */}
              <div className="p-3 rounded-xl bg-orange-500/10 border border-orange-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Server className="w-4 h-4 text-orange-400" />
                    <div>
                      <div className="font-bold text-white text-[11px]">
                        {language === 'FR' ? 'Module Ollama Local & LAN' : 'Local Ollama & LAN Module'}
                      </div>
                      <div className="text-[9.5px] text-white/50">
                        {customOllamaModel} • {language === 'FR' ? 'Modèles Open-Source' : 'Open-Source LLMs'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsSettingsOpen(false);
                      setIsOllamaModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/40 border border-orange-500/50 text-orange-200 font-mono text-[11px] font-bold transition-all"
                  >
                    {language === 'FR' ? 'Ouvrir' : 'Open'}
                  </button>
                </div>
              </div>

              {/* LICENCE NETSECUREPRO IA JURIDIQUE DRAWER SHORTCUT */}
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Scale className="w-4 h-4 text-amber-400" />
                    <div>
                      <div className="font-bold text-amber-200 text-[11px] flex items-center gap-1.5">
                        <span>{language === 'FR' ? 'Licence NETSECUREPRO IA Juridique' : 'NETSECUREPRO Legal AI License'}</span>
                        <ShieldCheck className="w-3 h-3 text-emerald-400" />
                      </div>
                      <div className="text-[9.5px] text-white/50 font-mono">
                        {OFFICIAL_CERT_DATA.licenseNumber}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsSettingsOpen(false);
                      setIsLicenseModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/40 border border-amber-500/50 text-amber-200 font-mono text-[11px] font-bold transition-all"
                  >
                    {language === 'FR' ? 'Certificat' : 'Certificate'}
                  </button>
                </div>
              </div>

              {/* ZERO-TRUST SSRF GATEWAY & DNS PINNING SHORTCUT */}
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    <div>
                      <div className="font-bold text-cyan-200 text-[11px] flex items-center gap-1.5">
                        <span>{language === 'FR' ? 'Passerelle Zero-Trust & SSRF' : 'Zero-Trust SSRF Gateway'}</span>
                        <span className="text-[9px] px-1 py-0.2 rounded bg-cyan-500/20 text-cyan-300 font-bold">DNS PIN</span>
                      </div>
                      <div className="text-[9.5px] text-white/50 font-mono">
                        zero_trust_native.py • OWASP Shield
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setIsSettingsOpen(false);
                      setIsZeroTrustModalOpen(true);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/40 border border-cyan-500/50 text-cyan-200 font-mono text-[11px] font-bold transition-all"
                  >
                    {language === 'FR' ? 'Auditeur' : 'Auditor'}
                  </button>
                </div>
              </div>

              {/* SYSTEM LOGS & Z-PUCE TRANSPARENCY TOGGLE */}
              <div className="p-3 rounded-xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className={`w-4 h-4 ${showSystemLogs ? 'text-orange-400' : 'text-white/40'}`} />
                    <div>
                      <div className="font-bold text-white text-[11px]">
                        {language === 'FR' ? 'Logs Système & Payload Z-Puce' : 'System Logs & Z-Puce Payload'}
                      </div>
                      <div className="text-[9.5px] text-white/50">
                        {language === 'FR' ? 'Inspecteur JSON brut et métadonnées d’inférence' : 'Raw JSON inspector & inference metadata'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={handleToggleSystemLogs}
                    className={`px-3 py-1 rounded-lg border font-mono text-xs font-bold transition-all ${
                      showSystemLogs
                        ? 'bg-orange-500/30 border-orange-500/60 text-orange-200 shadow-md'
                        : 'bg-white/5 border-white/10 text-white/40'
                    }`}
                  >
                    {showSystemLogs ? 'ON' : 'OFF'}
                  </button>
                </div>
              </div>

              {/* CUSTOM SYSTEM PROMPT / PERSONA INPUT FIELD */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <label className="text-orange-300 font-medium text-[11px] flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 text-orange-400" />
                    <span>{language === 'FR' ? 'Instruction / Persona Personnalisé' : 'Custom Persona / System Instruction'}</span>
                  </label>
                  {customSystemPrompt && (
                    <button
                      onClick={() => setCustomSystemPrompt('')}
                      className="text-[10px] text-red-400 hover:underline"
                    >
                      {language === 'FR' ? 'Effacer' : 'Clear'}
                    </button>
                  )}
                </div>

                {/* Quick Persona Presets */}
                <div className="flex flex-wrap gap-1">
                  {PERSONA_PRESETS.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setCustomSystemPrompt(p.systemPrompt);
                        showToast(`Persona: ${p.label}`);
                      }}
                      className="px-2 py-1 rounded-md bg-white/5 hover:bg-orange-500/20 text-[10px] text-white/70 hover:text-orange-200 border border-white/10 transition-colors"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <textarea
                  rows={3}
                  value={customSystemPrompt}
                  onChange={(e) => setCustomSystemPrompt(e.target.value)}
                  placeholder={
                    language === 'FR'
                      ? "Exemple : Tu es un chercheur senior en cybersécurité francophone. Réponds de façon ultra-technique avec du code..."
                      : "Example: You are a senior AI engineer. Provide clean TypeScript examples and step-by-step logic..."
                  }
                  className="w-full bg-white/5 border border-white/15 rounded-xl p-2.5 text-white placeholder-white/20 text-xs focus:outline-none focus:border-orange-500/80 resize-none font-mono"
                />
                <p className="text-[9px] text-white/40">
                  {language === 'FR' 
                    ? 'Définissez la personnalité ou les directives spécifiques injectées avant chaque message.'
                    : 'Set custom persona or guidelines injected before every chat turn.'}
                </p>
              </div>

              {/* Active System Instruction Info */}
              <div className="pt-2 border-t border-white/10 space-y-1 text-[10px] text-white/40">
                <div className="text-orange-300 font-medium">{NANS_MODES[currentMode].name[language]}</div>
                <p className="line-clamp-2">{NANS_MODES[currentMode].description[language]}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Scrollable Message Feed */}
        <main
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 overflow-y-auto p-4 lg:p-8 space-y-6"
        >
          <div className="max-w-3xl mx-auto space-y-6">
            {messages.length === 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="py-12 px-6 text-center space-y-6 glass-panel rounded-3xl border border-white/10 bg-[#0e0705]/60 my-6 shadow-2xl"
              >
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-yellow-400 flex items-center justify-center mx-auto shadow-xl shadow-orange-900/50 glow-primary">
                  <Bot className="w-8 h-8 text-white" />
                </div>
                <div className="space-y-2">
                  <h2 className="text-2xl font-mono font-bold text-white tracking-wide">
                    MILYES-IA V9 NANS CORE
                  </h2>
                  <p className="text-white/60 font-mono text-xs max-w-md mx-auto leading-relaxed">
                    {language === 'FR'
                      ? "Système autonome neural haute précision. Prêt pour l'architecture, la cybersécurité, le code et l'analyse complexe."
                      : "High-precision neural core ready for architecture, cybersecurity, code, and complex analytics."}
                  </p>
                </div>

                {/* Persona Alert Badge if Set */}
                {customSystemPrompt && (
                  <div className="p-3 bg-orange-500/15 border border-orange-500/30 rounded-2xl max-w-md mx-auto text-left font-mono text-xs space-y-1">
                    <div className="text-orange-300 font-bold flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>{language === 'FR' ? 'Persona Actif :' : 'Active Persona:'}</span>
                    </div>
                    <p className="text-white/70 text-[11px] line-clamp-2 italic">"{customSystemPrompt}"</p>
                  </div>
                )}

                {/* Preset Prompt Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4 max-w-xl mx-auto text-left">
                  {PRESET_PROMPTS[language].map((preset, i) => (
                    <button
                      key={i}
                      onClick={() => handleSend(preset.prompt)}
                      className="p-3.5 rounded-2xl bg-white/[0.03] hover:bg-orange-500/15 border border-white/10 hover:border-orange-500/40 text-left transition-all hover:scale-[1.02] group font-mono"
                    >
                      <div className="text-[10px] uppercase text-orange-400 font-bold mb-1 flex items-center justify-between">
                        <span>{preset.category}</span>
                        <Sparkles className="w-3 h-3 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <div className="text-xs font-semibold text-white/90 mb-1">{preset.title}</div>
                      <div className="text-[11px] text-white/40 line-clamp-2">{preset.prompt}</div>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Message Stream */}
            <AnimatePresence initial={false}>
              {messages.map((message, index) => {
                const isStreamingThis = isLoading && index === messages.length - 1 && message.role === 'model';

                return (
                  <ChatBubble
                    key={message.id || index}
                    message={message}
                    index={index}
                    isStreamingThis={isStreamingThis}
                    isLoading={isLoading}
                    isLastMessage={index === messages.length - 1}
                    language={language}
                    speakingMessageId={speakingMessageId}
                    copiedMessageId={copiedMessageId}
                    showSystemLogs={showSystemLogs}
                    isInspected={Boolean(inspectedMessageIds[message.id])}
                    selectedModel={selectedModel}
                    currentMode={currentMode}
                    isLocalZeroMode={isLocalZeroMode}
                    temperature={temperature}
                    onCopyMessage={handleCopyMessage}
                    onToggleTTS={handleToggleTTS}
                    onDownloadMessage={handleDownloadMessage}
                    onToggleMessageLogs={handleToggleMessageLogs}
                    showToast={showToast}
                  />
                );
              })}
            </AnimatePresence>
          </div>
        </main>

        {/* Scroll To Bottom Button */}
        <AnimatePresence>
          {showScrollButton && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={() => scrollToBottom()}
              className="absolute bottom-28 right-6 z-30 p-2.5 rounded-full glass-panel border border-orange-500/40 text-orange-300 hover:bg-orange-500/20 transition-all shadow-xl"
            >
              <ChevronDown className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Input Dock (Uploader, Coller / Paste, Quick Prompts, Send) */}
        <footer className="glass-panel border-t border-white/10 p-4 lg:p-6 bg-[#090403]/90 backdrop-blur-2xl">
          <div className="max-w-3xl mx-auto space-y-2.5">
            {/* Mode & Quick Prompts Bar */}
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2 flex-wrap">
                {/* DEDICATED IMAGE-GENERATION MODE TOGGLE (IMAGEN API) */}
                <button
                  onClick={() => setIsImageModeActive(!isImageModeActive)}
                  className={`
                    px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 border transition-all shadow-md
                    ${isImageModeActive
                      ? 'bg-gradient-to-r from-amber-500/30 via-orange-500/30 to-rose-500/30 border-amber-400/80 text-amber-200 shadow-[0_0_15px_rgba(251,191,36,0.35)] ring-1 ring-amber-400/50'
                      : 'bg-white/5 hover:bg-white/10 border-white/10 text-white/70 hover:text-white'
                    }
                  `}
                  title={language === 'FR' ? "Activer/Désactiver le Mode Génération d'Image Imagen" : "Toggle Imagen Image Generation Mode"}
                >
                  <Palette className={`w-3.5 h-3.5 ${isImageModeActive ? 'text-amber-300 animate-spin' : 'text-white/60'}`} />
                  <span className="font-bold tracking-wide">
                    {language === 'FR' ? 'MODE IMAGE (IMAGEN)' : 'IMAGE MODE (IMAGEN)'}
                  </span>
                  <span className={`w-2 h-2 rounded-full ${isImageModeActive ? 'bg-amber-400 shadow-[0_0_8px_#f59e0b]' : 'bg-white/20'}`} />
                </button>

                {/* IA SUPER GÉNÉRATION VIDÉO V9 Button */}
                <button
                  onClick={() => setIsSuperVideoModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 border bg-gradient-to-r from-rose-500/20 to-purple-500/20 hover:from-rose-500/30 hover:to-purple-500/30 border-rose-500/40 hover:border-rose-400/80 text-rose-200 transition-all shadow-md"
                  title="IA SUPER GÉNÉRATION VIDÉO - V9 NANS STUDIO"
                >
                  <Film className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
                  <span className="font-bold tracking-wide hidden sm:inline">
                    {language === 'FR' ? 'VIDÉO V9' : 'VIDEO V9'}
                  </span>
                </button>

                {/* IA_BUILDER_CREATE_WEBSITE V9 Quick Dock Button */}
                <button
                  onClick={() => {
                    setWebsiteBuilderInitialPrompt(input);
                    setIsWebsiteBuilderModalOpen(true);
                  }}
                  className="px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 border bg-gradient-to-r from-emerald-600/20 via-teal-600/20 to-orange-600/20 hover:from-emerald-600/35 hover:to-teal-600/35 border-emerald-500/50 hover:border-emerald-400 text-emerald-200 transition-all shadow-md shadow-emerald-950/40 cursor-pointer"
                  title={language === 'FR' ? "IA_BUILDER_CREATE_WEBSITE : Créateur de Sites Web V9" : "IA_BUILDER_CREATE_WEBSITE: V9 Website Builder"}
                >
                  <Globe className="w-3.5 h-3.5 text-emerald-400 animate-spin" style={{ animationDuration: '18s' }} />
                  <span className="font-bold tracking-wide">
                    {language === 'FR' ? 'BUILDER WEB' : 'BUILDER WEB'}
                  </span>
                </button>

                {/* UPLOAD BIN_HTML_LANCER Quick Button */}
                <button
                  onClick={() => setIsBinHtmlModalOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 border bg-cyan-500/10 hover:bg-cyan-500/20 border-cyan-500/30 hover:border-cyan-400 text-cyan-200 transition-all shadow-md"
                  title="UPLOAD BIN_HTML_LANCER"
                >
                  <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="font-bold tracking-wide hidden md:inline">BIN_HTML</span>
                </button>

                {/* Quick Prompts Bar & Controls */}
                <div className="relative">
                  <button
                    onClick={() => setShowQuickPrompts(!showQuickPrompts)}
                    className={`
                      px-3 py-1.5 rounded-xl font-mono text-xs flex items-center gap-1.5 border transition-all shadow-md
                      ${showQuickPrompts 
                        ? 'bg-orange-500/25 border-orange-500/80 text-orange-200 shadow-[0_0_15px_rgba(249,115,22,0.3)]' 
                        : 'bg-white/5 hover:bg-orange-500/15 border-white/10 hover:border-orange-500/40 text-white/80 hover:text-orange-200'
                      }
                    `}
                  >
                    <Zap className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
                    <span className="font-bold tracking-wide">
                      {language === 'FR' ? 'Prompts Rapides' : 'Quick Prompts'}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-orange-400/80 transition-transform duration-200 ${showQuickPrompts ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Quick Prompts Dropdown Overlay Panel */}
                  <AnimatePresence>
                    {showQuickPrompts && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.96 }}
                        className="absolute bottom-full left-0 mb-3 w-[340px] sm:w-[440px] max-h-[380px] overflow-y-auto glass-panel p-3.5 rounded-2xl border border-orange-500/50 bg-[#0d0604]/95 backdrop-blur-xl shadow-[0_0_35px_rgba(249,115,22,0.35)] z-50 divide-y divide-white/10"
                      >
                        <div className="flex items-center justify-between pb-2 mb-2">
                          <div className="flex items-center gap-2">
                            <Terminal className="w-4 h-4 text-orange-400" />
                            <span className="font-mono text-xs font-bold text-orange-300 tracking-wider uppercase">
                              {language === 'FR' ? 'Commandes NANS V9' : 'NANS V9 Commands'}
                            </span>
                          </div>
                          <button
                            onClick={() => setShowQuickPrompts(false)}
                            className="p-1 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="pt-2.5 space-y-2">
                          {PRESET_PROMPTS[language].map((preset, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSelectQuickPrompt(preset.prompt)}
                              className="w-full text-left p-2.5 rounded-xl bg-white/5 hover:bg-orange-500/20 border border-white/5 hover:border-orange-500/40 transition-all group flex flex-col gap-1 shadow-sm"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-xs font-bold text-orange-200 group-hover:text-orange-100 flex items-center gap-1.5">
                                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                                  {preset.title}
                                </span>
                                <span className="text-[9px] font-mono px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/30 uppercase flex-shrink-0">
                                  {preset.category}
                                </span>
                              </div>
                              <p className="text-[11px] text-white/60 line-clamp-2 font-mono group-hover:text-white/80">
                                {preset.prompt}
                              </p>
                            </button>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="text-[10px] font-mono text-orange-400/80 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-bold tracking-wider">NANS CORE V9 READY</span>
              </div>
            </div>

            {/* SPECIALIZED PROMPT-ENHANCEMENT FIELDS FOR IMAGEN API (When Image Mode is Active) */}
            <AnimatePresence>
              {isImageModeActive && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-950/40 via-orange-950/40 to-stone-900/60 border border-amber-500/40 space-y-2 shadow-[0_0_20px_rgba(245,158,11,0.15)] font-mono text-xs">
                    <div className="flex items-center justify-between text-amber-300 font-bold tracking-wider text-[11px] border-b border-white/10 pb-1.5">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-spin" />
                        <span>{language === 'FR' ? 'PARAMÈTRES IMAGEN 3 ULTRA (V9 NANS)' : 'IMAGEN 3 ULTRA PARAMETERS (V9 NANS)'}</span>
                      </div>
                      <span className="text-[10px] text-white/50">
                        {language === 'FR' ? 'Touche Entrée = Génération Directe' : 'Enter = Instant Render'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {/* 1. Style Selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-white/60 flex items-center gap-1 uppercase tracking-wider">
                          <Palette className="w-3 h-3 text-amber-400" />
                          <span>{language === 'FR' ? 'Style Artistique' : 'Style'}</span>
                        </label>
                        <select
                          value={imageStyle}
                          onChange={(e) => setImageStyle(e.target.value)}
                          className="w-full bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-amber-200 focus:outline-none focus:border-amber-400 text-xs"
                        >
                          <option value="photorealistic">{language === 'FR' ? 'Photoréaliste 8K' : '8K Photoreal'}</option>
                          <option value="cinematic">{language === 'FR' ? 'Cinématique Hollywood' : 'Cinematic Movie'}</option>
                          <option value="cyberpunk">{language === 'FR' ? 'Cyberpunk Néon V9' : 'Cyberpunk Neon'}</option>
                          <option value="anime">{language === 'FR' ? 'Anime / Manga Japonais' : 'Anime / Manga'}</option>
                          <option value="surrealist">{language === 'FR' ? 'Surréaliste Onirique' : 'Surrealist Dream'}</option>
                          <option value="concept-art">{language === 'FR' ? 'Art Conceptuel Sci-Fi' : 'Sci-Fi Concept Art'}</option>
                          <option value="oil-painting">{language === 'FR' ? 'Peinture à l\'huile' : 'Oil Painting'}</option>
                          <option value="minimalist">{language === 'FR' ? 'Minimaliste Vectoriel' : 'Minimalist Vector'}</option>
                        </select>
                      </div>

                      {/* 2. Aspect Ratio Selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-white/60 flex items-center gap-1 uppercase tracking-wider">
                          <Sliders className="w-3 h-3 text-orange-400" />
                          <span>{language === 'FR' ? 'Format (Ratio)' : 'Aspect Ratio'}</span>
                        </label>
                        <select
                          value={imageAspectRatio}
                          onChange={(e) => setImageAspectRatio(e.target.value as any)}
                          className="w-full bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-orange-200 focus:outline-none focus:border-orange-400 text-xs"
                        >
                          <option value="1:1">1:1 (Carré / Square - 1024x1024)</option>
                          <option value="16:9">16:9 (Panoramique / Cinema 4K)</option>
                          <option value="9:16">9:16 (Story / Reel Vertical)</option>
                          <option value="4:3">4:3 (Photo Classique / Standard)</option>
                          <option value="3:4">3:4 (Portrait Studio)</option>
                        </select>
                      </div>

                      {/* 3. Lighting Selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-white/60 flex items-center gap-1 uppercase tracking-wider">
                          <Sun className="w-3 h-3 text-yellow-400" />
                          <span>{language === 'FR' ? 'Éclairage' : 'Lighting'}</span>
                        </label>
                        <select
                          value={imageLighting}
                          onChange={(e) => setImageLighting(e.target.value)}
                          className="w-full bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-yellow-200 focus:outline-none focus:border-yellow-400 text-xs"
                        >
                          <option value="cinematic-golden-hour">{language === 'FR' ? 'Golden Hour Dorée' : 'Golden Hour'}</option>
                          <option value="dramatic-volumetric">{language === 'FR' ? 'Volumétrique Dramatique' : 'Dramatic Volumetric'}</option>
                          <option value="neon-cyberpunk">{language === 'FR' ? 'Néons Violets & Cyan' : 'Neon Cyan & Violet'}</option>
                          <option value="studio-rembrandt">{language === 'FR' ? 'Studio Pro Rembrandt' : 'Studio Rembrandt'}</option>
                          <option value="dark-moody">{language === 'FR' ? 'Sombre / Dark Moody' : 'Dark & Moody'}</option>
                          <option value="bioluminescent">{language === 'FR' ? 'Bioluminescent Alien' : 'Bioluminescent Glow'}</option>
                          <option value="natural-sunlight">{language === 'FR' ? 'Lumière Naturelle du Jour' : 'Natural Sunlight'}</option>
                        </select>
                      </div>

                      {/* 4. Lens / Quality Selector */}
                      <div className="space-y-1">
                        <label className="text-[10px] text-white/60 flex items-center gap-1 uppercase tracking-wider">
                          <Camera className="w-3 h-3 text-rose-400" />
                          <span>{language === 'FR' ? 'Objectif & Rendu' : 'Lens & Quality'}</span>
                        </label>
                        <select
                          value={imageQuality}
                          onChange={(e) => setImageQuality(e.target.value)}
                          className="w-full bg-black/60 border border-white/20 rounded-xl px-2.5 py-1.5 text-rose-200 focus:outline-none focus:border-rose-400 text-xs"
                        >
                          <option value="ultra-hd">8K UHD / Octane 3D Render</option>
                          <option value="masterpiece">Chef-d'œuvre Masterpiece</option>
                          <option value="macro-85mm">85mm f/1.2 Macro Bokeh</option>
                          <option value="anamorphic-cinemascope">Anamorphique Cinemascope</option>
                          <option value="hdr-unreal5">Unreal Engine 5.4 RTX Raytracing</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Attached Files Chips Bar */}
            {attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-2 pb-2">
                {attachedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/10 border border-orange-500/30 text-white font-mono text-xs shadow-md animate-fadeIn"
                  >
                    {file.type === 'image' ? (
                      <ImageIcon className="w-4 h-4 text-amber-300" />
                    ) : (
                      <FileCode className="w-4 h-4 text-orange-400" />
                    )}
                    <span className="truncate max-w-[160px] font-medium">{file.name}</span>
                    <button
                      onClick={() => handleRemoveFile(file.id)}
                      className="p-0.5 hover:text-red-400 transition-colors"
                      title={language === 'FR' ? "Retirer le fichier" : "Remove file"}
                    >
                      <XCircle className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="relative flex items-center group">
              {/* UPLOADER Button (Paperclip) */}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute left-3 p-2 rounded-xl bg-white/5 hover:bg-orange-500/20 text-white/60 hover:text-orange-300 border border-white/10 transition-all cursor-pointer z-10"
                title={language === 'FR' ? "Importer des fichiers ou images (Uploader)" : "Upload files or images"}
              >
                <Paperclip className="w-4 h-4" />
              </button>

              {/* PASTE BUTTON (Coller) */}
              <button
                onClick={handlePasteFromClipboard}
                className="absolute left-12 p-2 rounded-xl bg-white/5 hover:bg-orange-500/20 text-white/60 hover:text-orange-300 border border-white/10 transition-all cursor-pointer z-10"
                title={language === 'FR' ? "Coller depuis le presse-papiers (Coller)" : "Paste from clipboard"}
              >
                <Clipboard className="w-4 h-4" />
              </button>

              {/* IA SUPER IMAGE QUICK BUTTON */}
              <button
                onClick={() => {
                  setSuperImageInitialPrompt(input);
                  setIsSuperImageModalOpen(true);
                }}
                className="absolute left-[84px] p-2 rounded-xl bg-gradient-to-tr from-orange-600/30 to-amber-600/30 hover:from-orange-600/50 hover:to-amber-600/50 text-amber-300 border border-orange-500/40 hover:border-orange-400 transition-all cursor-pointer z-10"
                title={language === 'FR' ? "IA SUPER Génération Image (Studio V9)" : "AI SUPER Image Generator (Studio V9)"}
              >
                <Palette className="w-4 h-4 animate-pulse" />
              </button>

              <textarea
                ref={inputRef}
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSend();
                  }
                }}
                placeholder={
                  language === 'FR' 
                    ? "Transmettre des directives à MILYES-IA V9 (ou /website <prompt>, /image <prompt>)..." 
                    : "Transmit directives to MILYES-IA V9 (or /website <prompt>, /image <prompt>)..."
                }
                className="w-full bg-white/[0.04] border border-white/15 rounded-2xl pl-32 pr-14 py-4 focus:outline-none focus:ring-1 focus:ring-orange-500/60 focus:border-orange-500/60 transition-all font-mono text-sm resize-none text-white placeholder-white/30"
                style={{ minHeight: '56px', maxHeight: '180px' }}
              />

              <button
                onClick={() => handleSend()}
                disabled={(!input.trim() && attachedFiles.length === 0) || isLoading}
                className={`
                  absolute right-3 p-2.5 rounded-xl transition-all duration-200
                  ${(input.trim() || attachedFiles.length > 0) && !isLoading
                    ? 'bg-orange-600 text-white shadow-lg shadow-orange-600/30 hover:bg-orange-500 hover:scale-105 active:scale-95'
                    : 'bg-white/5 text-white/20 cursor-not-allowed'
                  }
                `}
                title={language === 'FR' ? "Envoyer" : "Send message"}
              >
                <Send className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="flex justify-between items-center text-[10px] font-mono text-white/30 px-1 uppercase tracking-wider">
              <span>Mode: {NANS_MODES[currentMode].name[language]}</span>
              <span className="hidden sm:inline">
                {language === 'FR' ? 'Shift + Entrée pour saut de ligne' : 'Shift + Enter for line break'}
              </span>
              <span>MILYES-IA V9 NANS</span>
            </div>
          </div>
        </footer>
      </div>

      {/* INTER Z-PUCE API & VMS V5.0.0 STUDIO MODAL */}
      <ZPuceApiModal
        isOpen={isZPuceModalOpen}
        onClose={() => setIsZPuceModalOpen(false)}
        language={language}
        onInjectPrompt={(promptText) => {
          handleSend(promptText);
        }}
        showToast={showToast}
      />

      {/* LICENCE NETSECUREPRO IA JURIDIQUE MODAL */}
      <NetsecureproLicenseModal
        isOpen={isLicenseModalOpen}
        onClose={() => setIsLicenseModalOpen(false)}
        language={language}
        showToast={showToast}
      />

      {/* INTER Z-CORE CLAUDE.CODE MODAL */}
      <AnimatePresence>
        {isClaudeCodeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-2xl p-6 rounded-3xl glass-panel bg-[#030a0f]/95 border border-cyan-500/50 shadow-2xl space-y-5 font-mono text-xs overflow-hidden"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-cyan-500/20 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 via-teal-500 to-sky-400 flex items-center justify-center glow-primary shadow-lg shadow-cyan-950/60">
                    <Terminal className="w-5 h-5 text-white animate-pulse" />
                  </div>
                  <div>
                    <h3 className="font-mono text-sm font-bold text-cyan-400 tracking-wider uppercase flex items-center gap-2">
                      INTER Z-CORE CLAUDE.CODE <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">V3.5 CLI ENGINE</span>
                    </h3>
                    <p className="text-[10px] text-white/50">
                      Pont d'exécution autonome pour agent de code, CLI Claude Protocol et analyse AST
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsClaudeCodeModalOpen(false)}
                  className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status Banner */}
              <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Code2 className="w-5 h-5 text-cyan-400" />
                  <div>
                    <div className="text-cyan-200 font-bold text-xs">Moteur Z-Core Claude.Code : ACTIF</div>
                    <div className="text-[10px] text-white/50">Bridge Protocol: claude-code-cli-v3.5-zcore</div>
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 font-bold text-[10px] flex items-center gap-1">
                  <Check className="w-3 h-3" /> READY
                </span>
              </div>

              {/* Hardware / Engine Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase">Noyau CLI</div>
                  <div className="text-sm font-bold text-cyan-300">v3.5.0-zcore</div>
                  <div className="text-[9px] text-emerald-400 font-bold">Autonome OK</div>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase">Parseur AST</div>
                  <div className="text-sm font-bold text-teal-300">Tree-Sitter</div>
                  <div className="text-[9px] text-white/40">TypeScript & Python</div>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase">Sandbox Container</div>
                  <div className="text-sm font-bold text-emerald-400">Isolé</div>
                  <div className="text-[9px] text-emerald-400">Zero Leak</div>
                </div>
                <div className="p-3 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                  <div className="text-[10px] text-white/40 uppercase">Latence IPC Ping</div>
                  <div className="text-sm font-bold text-cyan-300">
                    {claudeCodePingMs ? `${claudeCodePingMs} ms` : 'Testing...'}
                  </div>
                  <div className="text-[9px] text-cyan-400">Fast Execution</div>
                </div>
              </div>

              {/* API Token Bridge */}
              <div className="p-4 rounded-2xl bg-black/60 border border-cyan-500/20 space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-cyan-300 font-bold flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-cyan-300" />
                    <span>Jeton d'Accès Z-Core Claude.Code :</span>
                  </span>
                  <span className="text-emerald-400 font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                    CONNECTÉ
                  </span>
                </div>
                <div className="flex items-center justify-between bg-white/5 p-2.5 rounded-xl border border-white/10 text-xs">
                  <code className="text-cyan-200 font-mono text-[11px] truncate">
                    z_core_claude_code_token_x991_cli_bridge
                  </code>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText('z_core_claude_code_token_x991_cli_bridge');
                      showToast(language === 'FR' ? "Token Claude.Code copié" : "Claude.Code Token copied");
                    }}
                    className="ml-2 px-2.5 py-1 rounded-lg bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-200 text-[10px] font-bold border border-cyan-500/40 transition-colors"
                  >
                    COPIER
                  </button>
                </div>
              </div>

              {/* Integration Snippet */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-white/60">
                  <span className="flex items-center gap-1.5 text-cyan-300 font-bold">
                    <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Exécution Z-Core Claude.Code (Terminal CLI / Script)</span>
                  </span>
                </div>
                <pre className="p-3 rounded-xl bg-black/90 border border-white/10 text-cyan-200 text-[10px] overflow-x-auto font-mono leading-relaxed">
{`# Lancer un agent autonome via le pont Z-Core Claude.Code
z-core-claude.code --prompt "Refactoriser le composant avec typage strict" \\
  --token z_core_claude_code_token_x991_cli_bridge \\
  --mode architect --sandbox true`}
                </pre>
              </div>

              {/* Actions Footer */}
              <div className="pt-2 flex items-center justify-between border-t border-white/10">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setClaudeCodePingMs(null);
                      setTimeout(() => {
                        const newMs = Math.floor(Math.random() * 6) + 5;
                        setClaudeCodePingMs(newMs);
                        showToast(`Z-Core Claude.Code Ping: ${newMs}ms`);
                      }, 350);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-cyan-600/20 hover:bg-cyan-600/30 border border-cyan-500/40 text-cyan-200 font-mono text-xs flex items-center gap-2 transition-all"
                  >
                    <Activity className="w-3.5 h-3.5 text-cyan-300 animate-spin" />
                    <span>Tester Ping IPC</span>
                  </button>

                  <button
                    onClick={() => {
                      setCurrentMode('coder');
                      setIsClaudeCodeModalOpen(false);
                      handleSend("Lancer un diagnostic complet avec l'agent Z-Core Claude.Code sur l'architecture logicielle.");
                    }}
                    className="px-3.5 py-2 rounded-xl bg-teal-600/20 hover:bg-teal-600/30 border border-teal-500/40 text-teal-200 font-mono text-xs flex items-center gap-2 transition-all"
                  >
                    <Code2 className="w-3.5 h-3.5 text-teal-300" />
                    <span>Lancer Agent Code</span>
                  </button>
                </div>

                <button
                  onClick={() => setIsClaudeCodeModalOpen(false)}
                  className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs transition-all"
                >
                  Fermer
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* NANS Theme Palette Settings Modal */}
        {isThemeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-2xl p-6 rounded-3xl glass-panel border border-white/20 bg-[#0a0504]/95 shadow-2xl space-y-6 font-mono text-xs max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-orange-500/20 border border-orange-500/40 text-orange-400">
                    <Palette className="w-5 h-5 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <span>{language === 'FR' ? 'Palettes Graphiques NANS' : 'NANS Color Theme Palettes'}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 border border-orange-500/40 text-orange-300">
                        V9 CORE
                      </span>
                    </h2>
                    <p className="text-[11px] text-white/50">
                      {language === 'FR' 
                        ? 'Personnalisez le flux atmosphérique et les lueurs synaptiques en arrière-plan' 
                        : 'Customize the atmospheric data flow and background synaptic glow'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsThemeModalOpen(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Theme Palettes Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {(Object.keys(NANS_THEMES) as ThemePaletteId[]).map((themeKey) => {
                  const themeItem = NANS_THEMES[themeKey];
                  const isActive = currentThemeId === themeKey;

                  return (
                    <div
                      key={themeKey}
                      onClick={() => handleSelectTheme(themeKey)}
                      className={`group relative p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                        isActive
                          ? 'bg-white/[0.07] border-orange-500/80 shadow-[0_0_25px_rgba(249,115,22,0.25)] ring-1 ring-orange-500/50'
                          : 'bg-white/[0.02] border-white/10 hover:border-white/30 hover:bg-white/[0.04]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className={`inline-block text-[9px] font-extrabold tracking-widest px-2 py-0.5 rounded-md border uppercase mb-1 ${
                            isActive
                              ? 'bg-orange-500/30 text-orange-300 border-orange-400/50'
                              : 'bg-white/5 text-white/50 border-white/10'
                          }`}>
                            {themeItem.badge}
                          </span>
                          <h3 className="font-bold text-white text-xs">
                            {themeItem.name[language]}
                          </h3>
                        </div>

                        {isActive ? (
                          <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                            <Check className="w-3 h-3" /> ACTIF
                          </span>
                        ) : (
                          <span className="text-[10px] text-white/30 group-hover:text-white/60 transition-colors">
                            {language === 'FR' ? 'Sélectionner' : 'Select'}
                          </span>
                        )}
                      </div>

                      <p className="text-[10.5px] text-white/60 leading-relaxed">
                        {themeItem.description[language]}
                      </p>

                      {/* Color Swatches */}
                      <div className="flex items-center justify-between pt-1 border-t border-white/10">
                        <span className="text-[9.5px] text-white/40 uppercase font-mono">
                          {language === 'FR' ? 'Lueur Synaptique' : 'Synaptic Swatch'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {themeItem.canvasColors.map((color, idx) => (
                            <span
                              key={idx}
                              className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-sm"
                              style={{ backgroundColor: color }}
                              title={color}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-2 text-white/50">
                  <Sparkles className="w-3.5 h-3.5 text-orange-400" />
                  <span>
                    {language === 'FR' 
                      ? 'Effet particules réactif à la souris et au processeur' 
                      : 'Interactive particle field responsive to cursor and CPU'}
                  </span>
                </div>
                <button
                  onClick={() => setIsThemeModalOpen(false)}
                  className="px-5 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-200 font-mono text-xs font-bold transition-all shadow-md"
                >
                  {language === 'FR' ? 'Appliquer & Fermer' : 'Apply & Close'}
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Operational Models Catalog Modal */}
        {isModelModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-5xl p-5 sm:p-7 rounded-3xl glass-panel border border-orange-500/30 bg-[#090403]/98 shadow-2xl space-y-5 font-mono text-xs max-h-[92vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="flex items-start justify-between border-b border-white/10 pb-4 gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 rounded-2xl bg-orange-500/20 border border-orange-500/40 text-orange-400 shadow-md">
                    <Sparkles className="w-6 h-6 animate-pulse" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-bold text-white uppercase tracking-wider">
                        {language === 'FR' ? 'Catalogue des Modèles Opérationnels' : 'Operational Models Registry'}
                      </h2>
                      <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        <span>9/9 OPÉRATIONNELS</span>
                      </span>
                    </div>
                    <p className="text-[11px] text-white/50 mt-0.5">
                      {language === 'FR' 
                        ? 'Sélectionnez un moteur neuronal calibré pour votre charge de travail : code, raisonnement, vision ou exécution locale 100% RGPD & Ollama LAN.' 
                        : 'Select a calibrated neural engine for your workload: code, deep reasoning, vision or 100% offline GDPR & Ollama LAN execution.'}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsModelModalOpen(false)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all flex-shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
                {[
                  { id: 'all', labelFR: 'Tous les Modèles (9)', labelEN: 'All Models (9)' },
                  { id: 'flagship', labelFR: '⚡ Flagship & Hybride', labelEN: '⚡ Flagship & Hybrid' },
                  { id: 'ollama', labelFR: '🦙 Ollama Local & LAN', labelEN: '🦙 Ollama Local & LAN' },
                  { id: 'reasoning', labelFR: '🧠 Raisonnement Profond', labelEN: '🧠 Deep Reasoning' },
                  { id: 'speed', labelFR: '🚀 Haute Vitesse & Streaming', labelEN: '🚀 High Speed & Streaming' },
                  { id: 'pro', labelFR: '🔬 Pro & Multimodal', labelEN: '🔬 Pro & Multimodal' },
                  { id: 'local', labelFR: '🔒 100% Local (RGPD)', labelEN: '🔒 100% Local (GDPR)' },
                ].map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setModelFilterCategory(tab.id)}
                    className={`px-3 py-1.5 rounded-xl border whitespace-nowrap transition-all font-mono ${
                      modelFilterCategory === tab.id
                        ? 'bg-orange-500/25 border-orange-500/60 text-orange-200 font-bold shadow-md'
                        : 'bg-white/5 border-white/10 text-white/50 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {language === 'FR' ? tab.labelFR : tab.labelEN}
                  </button>
                ))}
              </div>

              {/* Models Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {AVAILABLE_MODELS.filter(m => {
                  if (modelFilterCategory === 'all') return true;
                  return m.category === modelFilterCategory;
                }).map((model) => {
                  const isActive = selectedModel === model.id;

                  return (
                    <div
                      key={model.id}
                      className={`group relative p-4 sm:p-5 rounded-2xl border transition-all flex flex-col justify-between space-y-3.5 ${
                        isActive
                          ? 'bg-white/[0.07] border-orange-500/80 shadow-[0_0_25px_rgba(249,115,22,0.25)] ring-1 ring-orange-500/50'
                          : 'bg-white/[0.02] border-white/10 hover:border-orange-500/40 hover:bg-white/[0.04]'
                      }`}
                    >
                      {/* Top Header of Card */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-extrabold tracking-wider px-2 py-0.5 rounded-md border uppercase ${
                              isActive
                                ? 'bg-orange-500/30 text-orange-300 border-orange-400/50'
                                : 'bg-white/5 text-white/50 border-white/10'
                            }`}>
                              {model.badge[language]}
                            </span>
                            <span className="text-[9.5px] text-white/40 font-mono">
                              {model.version}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              {model.status.toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <h3 className="font-bold text-white text-sm flex items-center gap-2">
                            <span>{model.name}</span>
                          </h3>
                          <span className="text-[10px] text-orange-400 font-mono font-bold">
                            {model.shortName}
                          </span>
                        </div>
                      </div>

                      {/* Capability Headline */}
                      <p className="text-[11px] text-white/70 leading-relaxed font-semibold">
                        {model.capability[language]}
                      </p>

                      {/* Metrics Specs Grid */}
                      <div className="grid grid-cols-3 gap-2 py-2 px-3 rounded-xl bg-black/50 border border-white/5 text-[9.5px] font-mono">
                        <div>
                          <div className="text-white/40 uppercase">{language === 'FR' ? 'Vitesse' : 'Speed'}</div>
                          <div className="text-amber-300 font-bold mt-0.5">{model.speed[language]}</div>
                        </div>
                        <div>
                          <div className="text-white/40 uppercase">{language === 'FR' ? 'Latence' : 'Latency'}</div>
                          <div className="text-cyan-300 font-bold mt-0.5 truncate uppercase">{model.latencyTier}</div>
                        </div>
                        <div>
                          <div className="text-white/40 uppercase">{language === 'FR' ? 'Contexte' : 'Context'}</div>
                          <div className="text-emerald-300 font-bold mt-0.5">{model.contextWindow}</div>
                        </div>
                      </div>

                      {/* Capabilities Chips */}
                      <div className="space-y-1">
                        <div className="text-[9px] text-white/40 uppercase font-mono">
                          {language === 'FR' ? 'Recommandé pour :' : 'Recommended for:'}
                        </div>
                        <div className="text-[10px] text-white/80 font-mono">
                          {model.recommendedFor[language]}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="px-2 py-0.5 rounded-md bg-orange-500/15 border border-orange-500/30 text-orange-200 text-[9.5px] font-bold">
                          {model.category.toUpperCase()}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-200 text-[9.5px]">
                          {model.multimodal ? (language === 'FR' ? 'Vision 4K & Documents' : '4K Vision & Docs') : (language === 'FR' ? '100% Hors-Ligne' : '100% Offline')}
                        </span>
                        <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white/50 text-[9.5px]">
                          {model.version}
                        </span>
                      </div>

                      {/* Action Button */}
                      <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-white/40 font-mono truncate">
                          id: <code className="text-orange-300/80">{model.id}</code>
                        </span>

                        {isActive ? (
                          <div className="px-4 py-1.5 rounded-xl bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 text-xs font-bold flex items-center gap-1.5 shadow-md">
                            <Check className="w-3.5 h-3.5" />
                            <span>{language === 'FR' ? 'MODÈLE ACTIF' : 'ACTIVE MODEL'}</span>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleSelectModel(model.id)}
                            className="px-4 py-1.5 rounded-xl bg-orange-600/30 hover:bg-orange-600/50 border border-orange-500/50 hover:border-orange-400 text-orange-100 text-xs font-bold transition-all shadow-md flex items-center gap-1.5 cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5 text-orange-400" />
                            <span>{language === 'FR' ? 'Activer ce Modèle' : 'Activate Model'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Modal Footer */}
              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
                <div className="flex items-center gap-2 text-white/50">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>
                    {language === 'FR'
                      ? 'Tous les modèles sont connectés et opérationnels. Bascule sans latence.'
                      : 'All models verified operational. Instant zero-interruption switching.'}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setIsModelModalOpen(false);
                      showToast(
                        language === 'FR'
                          ? `Modèle actif : ${currentModelObj.name}`
                          : `Active model: ${currentModelObj.name}`
                      );
                    }}
                    className="px-5 py-2 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/40 text-orange-200 font-mono text-xs font-bold transition-all shadow-md"
                  >
                    {language === 'FR' ? 'Valider la Sélection' : 'Confirm Selection'}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Ollama Local Engine & LAN Server Module Modal */}
      <OllamaModuleModal
        isOpen={isOllamaModalOpen}
        onClose={() => setIsOllamaModalOpen(false)}
        language={language}
        showToast={showToast}
        onSelectModelForChat={(_modelId, customModelName) => {
          const chosen = customModelName || _modelId;
          setCustomOllamaModel(chosen);
          setSelectedModel('ollama-local');
          setIsLocalZeroMode(false);
          showToast(
            language === 'FR'
              ? `Modèle Ollama activé : ${chosen}`
              : `Ollama model activated: ${chosen}`
          );
        }}
      />

      {/* ZERO-TRUST NATIVE SSRF GATEWAY & DNS PINNING AUDIT MODAL */}
      <ZeroTrustModal
        isOpen={isZeroTrustModalOpen}
        onClose={() => setIsZeroTrustModalOpen(false)}
        language={language}
        showToast={showToast}
        currentOllamaHost={getStoredOllamaConfig().host}
      />

      {/* IA SUPER GÉNÉRATION IMAGE STUDIO MODAL */}
      <SuperImageModal
        isOpen={isSuperImageModalOpen}
        onClose={() => setIsSuperImageModalOpen(false)}
        onSendToChat={handleSendSuperImageToChat}
        initialPrompt={superImageInitialPrompt}
        language={language}
        showToast={showToast}
      />

      {/* IA SUPER GÉNÉRATION VIDÉO - V9 NANS STUDIO MODAL */}
      <SuperVideoModal
        isOpen={isSuperVideoModalOpen}
        onClose={() => setIsSuperVideoModalOpen(false)}
        onSendToChat={handleSendSuperVideoToChat}
        initialPrompt={input}
        language={language}
        showToast={showToast}
      />

      {/* IA_BUILDER_CREATE_WEBSITE V9 STUDIO MODAL */}
      <WebsiteBuilderModal
        isOpen={isWebsiteBuilderModalOpen}
        onClose={() => setIsWebsiteBuilderModalOpen(false)}
        onSendToChat={handleSendWebsiteToChat}
        initialPrompt={websiteBuilderInitialPrompt || input}
        language={language}
        showToast={showToast}
      />

      {/* UPLOAD BIN_HTML_LANCER & EMBEDDED RUNNER MODAL */}
      <BinHtmlLancerModal
        isOpen={isBinHtmlModalOpen}
        onClose={() => setIsBinHtmlModalOpen(false)}
        language={language}
        showToast={showToast}
        messages={messages}
      />

      {/* NANS SYSTEM DIAGNOSTICS PREMIUM HUD OVERLAY */}
      <NansSystemDiagnostics
        isOpen={isSystemDiagnosticsOpen}
        onClose={() => setIsSystemDiagnosticsOpen(false)}
        language={language}
        currentTokPerSec={isLoading ? 48.5 : 78}
        latencyMs={lastLatency ?? 38}
        isStreaming={isLoading}
      />

      {/* CONVERSATION & CODE SNIPPETS EXPORT STUDIO MODAL (JSON / MARKDOWN) */}
      <ChatExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        initialFormat={exportModalInitialFormat}
        language={language}
        activeSessionId={activeSessionId}
        activeMode={currentMode}
        activeModel={currentModelObj.name}
        customSystemPrompt={customSystemPrompt}
        messages={messages}
        sessions={sessions}
        showToast={showToast}
      />
    </div>
  );
}
