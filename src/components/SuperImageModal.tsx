import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Sparkles, X, Download, Copy, Check, RefreshCw, Zap, Image as ImageIcon,
  Sliders, ShieldCheck, Cpu, Camera, Palette, Layers, FileCode, Maximize2,
  Send, Trash2, Clock, Info, CheckCircle2, ChevronRight, ChevronDown
} from 'lucide-react';
import {
  SuperImageRequest, SuperImageResponse, SuperImageHistoryItem,
  SUPER_IMAGE_STYLES, ASPECT_RATIOS, PRESET_IMAGE_PROMPTS,
  enhancePromptWithSuperAI, generateSuperImage
} from '../lib/superImageGenerator';
import { copyToClipboard } from '../lib/clipboard';
import { NansImageFrame } from './NansImageFrame';

interface SuperImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendToChat?: (imageResponse: SuperImageResponse) => void;
  initialPrompt?: string;
  language: 'FR' | 'EN';
  showToast: (msg: string) => void;
}

const STORAGE_KEY = 'milyes_super_images_history';

export const SuperImageModal: React.FC<SuperImageModalProps> = ({
  isOpen,
  onClose,
  onSendToChat,
  initialPrompt = '',
  language,
  showToast
}) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [selectedStyle, setSelectedStyle] = useState('cyberpunk');
  const [selectedAspect, setSelectedAspect] = useState<'1:1' | '16:9' | '9:16' | '4:3' | '3:4'>('1:1');
  const [selectedModel, setSelectedModel] = useState<'imagen-3.0-generate-002' | 'gemini-3.1-flash-lite-image' | 'gemini-3.1-flash-image' | 'local-super-zero'>('imagen-3.0-generate-002');
  const [quality, setQuality] = useState<'standard' | 'hd' | 'ultra-4k'>('hd');
  const [negativePrompt, setNegativePrompt] = useState('');
  const [seed, setSeed] = useState<number | undefined>(undefined);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [activeTab, setActiveTab] = useState<'create' | 'gallery'>('create');

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [currentResult, setCurrentResult] = useState<SuperImageResponse | null>(null);
  const [history, setHistory] = useState<SuperImageHistoryItem[]>([]);
  const [isCopied, setIsCopied] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);

  // Sync initial prompt if passed
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setPrompt(initialPrompt);
    }
  }, [initialPrompt]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setHistory(parsed.slice(0, 30));
        }
      }
    } catch (e) {
      console.warn("Failed to load super image history:", e);
    }
  }, []);

  const saveToHistory = (res: SuperImageResponse) => {
    const item: SuperImageHistoryItem = {
      id: `img-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      url: res.imageUrl,
      prompt: res.prompt,
      style: res.style,
      aspectRatio: res.aspectRatio,
      model: res.model,
      timestamp: Date.now(),
      latencyMs: res.latencyMs,
      isSuperLocal: res.isSuperLocal
    };

    setHistory(prev => {
      const updated = [item, ...prev.filter(i => i.url !== res.imageUrl)].slice(0, 30);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (err) {
        console.warn("Could not save image to localStorage:", err);
      }
      return updated;
    });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
      showToast(language === 'FR' ? "Historique d'images effacé" : "Image history cleared");
    } catch (e) {}
  };

  const handleEnhancePrompt = () => {
    if (!prompt.trim()) {
      showToast(language === 'FR' ? "Veuillez d'abord saisir un mot-clé ou prompt" : "Please enter a prompt first");
      return;
    }
    const enhanced = enhancePromptWithSuperAI(prompt, selectedStyle);
    setPrompt(enhanced);
    showToast(language === 'FR' ? "✨ Super Meta-Prompt IA appliqué !" : "✨ Super Meta-Prompt applied!");
  };

  const handleGenerate = async (overridePrompt?: string, overrideStyle?: string, overrideAspect?: any) => {
    const targetPrompt = (overridePrompt ?? prompt).trim();
    if (!targetPrompt) {
      showToast(language === 'FR' ? "Veuillez entrer une description d'image" : "Please enter an image description");
      return;
    }

    setIsGenerating(true);
    setGenerationStep(language === 'FR' ? "Initialisation du Synthétiseur Neural V9..." : "Initializing Neural Synthesizer V9...");

    const req: SuperImageRequest = {
      prompt: targetPrompt,
      style: overrideStyle ?? selectedStyle,
      aspectRatio: overrideAspect ?? selectedAspect,
      model: selectedModel,
      quality,
      negativePrompt: negativePrompt.trim() || undefined,
      seed: seed || undefined,
      forceLocal: selectedModel === 'local-super-zero'
    };

    const stepTimer = setTimeout(() => {
      setGenerationStep(language === 'FR' ? "Calcul des tenseurs & rendu cinématique..." : "Computing tensors & cinematic render...");
    }, 600);

    const stepTimer2 = setTimeout(() => {
      setGenerationStep(language === 'FR' ? "Contrôle de sécurité Zero-Trust & encodage..." : "Zero-Trust security validation & encoding...");
    }, 1400);

    try {
      const res = await generateSuperImage(req);
      clearTimeout(stepTimer);
      clearTimeout(stepTimer2);
      setCurrentResult(res);
      saveToHistory(res);
      setActiveTab('create');
      showToast(language === 'FR' ? "Génération d'image IA réussie !" : "AI image generated successfully!");
    } catch (err: any) {
      clearTimeout(stepTimer);
      clearTimeout(stepTimer2);
      showToast(language === 'FR' ? `Erreur : ${err.message}` : `Error: ${err.message}`);
    } finally {
      setIsGenerating(false);
      setGenerationStep('');
    }
  };

  const handleDownload = (imgUrl: string, promptText: string) => {
    try {
      const link = document.createElement('a');
      link.href = imgUrl;
      const cleanName = promptText.slice(0, 30).replace(/[^a-zA-Z0-9]/g, '_') || 'milyes_super_image';
      link.download = `${cleanName}_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast(language === 'FR' ? "Téléchargement démarré" : "Download started");
    } catch (err) {
      showToast(language === 'FR' ? "Erreur de téléchargement" : "Download error");
    }
  };

  const handleCopyPrompt = (text: string) => {
    copyToClipboard(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    showToast(language === 'FR' ? "Prompt copié !" : "Prompt copied!");
  };

  const handleSendResultToChat = () => {
    if (!currentResult || !onSendToChat) return;
    onSendToChat(currentResult);
    showToast(language === 'FR' ? "Image insérée dans la discussion !" : "Image sent to chat!");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.22 }}
          className="relative w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl glass-panel bg-[#0d0705]/95 border border-orange-500/50 shadow-[0_0_50px_rgba(249,115,22,0.35)] overflow-hidden text-white"
        >
          {/* Header Bar */}
          <div className="px-5 py-4 border-b border-orange-500/20 bg-gradient-to-r from-orange-950/60 via-[#150a06] to-black/80 flex items-center justify-between flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-900/50 glow-primary">
                <Sparkles className="w-5 h-5 text-white animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="font-mono text-sm sm:text-base font-extrabold tracking-wide text-orange-200 uppercase">
                    IA SUPER GÉNÉRATION IMAGE
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-orange-500/20 text-orange-300 border border-orange-500/40">
                    V9 NANS STUDIO
                  </span>
                </div>
                <p className="text-[11px] text-white/50 font-mono">
                  {language === 'FR'
                    ? "Générateur d'images IA haute définition (Gemini 3.1 & Super Zéro Local V9)"
                    : "High-definition AI Image Generator (Gemini 3.1 & Super Zéro Local V9)"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Tab Switcher */}
              <div className="flex items-center p-1 rounded-xl bg-black/50 border border-white/10 font-mono text-xs">
                <button
                  onClick={() => setActiveTab('create')}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    activeTab === 'create'
                      ? 'bg-orange-600 text-white font-bold shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {language === 'FR' ? 'Créer' : 'Create'}
                </button>
                <button
                  onClick={() => setActiveTab('gallery')}
                  className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
                    activeTab === 'gallery'
                      ? 'bg-orange-600 text-white font-bold shadow-md'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  <span>{language === 'FR' ? 'Galerie' : 'Gallery'}</span>
                  {history.length > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20">
                      {history.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Close Button */}
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/5 hover:bg-orange-500/20 text-white/60 hover:text-white border border-white/10 transition-all"
                title="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Modal Body */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
            {activeTab === 'create' ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Prompting & Controls */}
                <div className="lg:col-span-6 space-y-5">
                  {/* Prompt Textarea */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between font-mono text-xs text-white/70">
                      <label className="flex items-center gap-1.5 font-bold text-orange-300">
                        <ImageIcon className="w-4 h-4 text-orange-400" />
                        <span>{language === 'FR' ? "PROMPT D'IMAGE IA :" : "AI IMAGE PROMPT:"}</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleEnhancePrompt}
                        disabled={isGenerating || !prompt.trim()}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/35 border border-orange-500/40 text-orange-200 text-[11px] font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:border-orange-400"
                        title="Enrichir automatiquement le prompt avec l'IA"
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                        <span>{language === 'FR' ? '✨ Super Meta-Prompt' : '✨ AI Enhance'}</span>
                      </button>
                    </div>

                    <div className="relative">
                      <textarea
                        value={prompt}
                        onChange={e => setPrompt(e.target.value)}
                        placeholder={
                          language === 'FR'
                            ? "Ex: Cœur quantique Z-Puce V9 avec microcircuits luminescents orange braise, chambre cryogénique, reflets cinématiques 8K..."
                            : "E.g. Futuristic quantum processor core with glowing orange circuits, volumetric lights, 8k resolution..."
                        }
                        rows={3}
                        className="w-full p-3.5 rounded-xl bg-black/60 border border-orange-500/30 text-white font-sans text-sm focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500/40 placeholder:text-white/30 transition-all resize-none shadow-inner"
                      />
                      {prompt && (
                        <button
                          onClick={() => setPrompt('')}
                          className="absolute right-3 bottom-3 p-1 rounded-md text-white/40 hover:text-white/80 transition-colors"
                          title="Effacer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Preset Prompt Inspiration Pills */}
                  <div className="space-y-1.5">
                    <span className="font-mono text-[11px] text-white/40 uppercase tracking-wider">
                      {language === 'FR' ? "Inspirations V9 NANS :" : "V9 Inspirations:"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {PRESET_IMAGE_PROMPTS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setPrompt(preset.prompt);
                            setSelectedStyle(preset.style);
                            setSelectedAspect(preset.aspectRatio);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-orange-500/20 border border-white/10 hover:border-orange-500/40 text-white/70 hover:text-orange-200 font-mono text-[10.5px] transition-all text-left"
                        >
                          {preset.title}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Style Selector Grid */}
                  <div className="space-y-2">
                    <label className="font-mono text-xs font-bold text-orange-300 flex items-center gap-1.5">
                      <Palette className="w-4 h-4 text-orange-400" />
                      <span>{language === 'FR' ? 'STYLE ARTISTIQUE :' : 'ARTISTIC STYLE:'}</span>
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {SUPER_IMAGE_STYLES.map(style => {
                        const isSelected = selectedStyle === style.id;
                        return (
                          <button
                            key={style.id}
                            type="button"
                            onClick={() => setSelectedStyle(style.id)}
                            className={`p-2.5 rounded-xl border text-left transition-all relative overflow-hidden group ${
                              isSelected
                                ? 'bg-gradient-to-br from-orange-600/30 to-amber-600/30 border-orange-500 text-white shadow-md shadow-orange-950/60 ring-1 ring-orange-500/60'
                                : 'bg-black/40 border-white/10 text-white/70 hover:border-orange-500/40 hover:text-white'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-white/10 text-orange-300">
                                {style.badge}
                              </span>
                              {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-orange-400" />}
                            </div>
                            <div className="text-xs font-bold truncate">{style.name}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Aspect Ratio Selector */}
                  <div className="space-y-2">
                    <label className="font-mono text-xs font-bold text-orange-300 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-orange-400" />
                      <span>{language === 'FR' ? 'RATIO & DIMENSIONS :' : 'ASPECT RATIO:'}</span>
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                      {ASPECT_RATIOS.map(ar => {
                        const isSelected = selectedAspect === ar.id;
                        return (
                          <button
                            key={ar.id}
                            type="button"
                            onClick={() => setSelectedAspect(ar.id)}
                            className={`p-2 rounded-xl border text-center transition-all ${
                              isSelected
                                ? 'bg-orange-600/30 border-orange-500 text-orange-200 font-bold shadow-md ring-1 ring-orange-500/40'
                                : 'bg-black/40 border-white/10 text-white/60 hover:text-white hover:border-white/20'
                            }`}
                          >
                            <div className="font-mono text-xs font-bold">{ar.label}</div>
                            <div className="text-[9.5px] text-white/40 truncate">{ar.width}x{ar.height}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Advanced Options Accordion */}
                  <div className="border border-white/10 rounded-xl bg-black/40 overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setShowAdvanced(!showAdvanced)}
                      className="w-full px-4 py-2.5 flex items-center justify-between font-mono text-xs text-white/70 hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-1.5 font-bold">
                        <Sliders className="w-3.5 h-3.5 text-orange-400" />
                        <span>{language === 'FR' ? 'PARAMÈTRES AVANCÉS & MOTEUR IA' : 'ADVANCED AI ENGINE SETTINGS'}</span>
                      </span>
                      {showAdvanced ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </button>

                    {showAdvanced && (
                      <div className="p-4 border-t border-white/10 space-y-3.5 font-mono text-xs">
                        {/* Model / Engine Selector */}
                        <div className="space-y-1.5">
                          <label className="text-white/60">Moteur Inférence :</label>
                          <select
                            value={selectedModel}
                            onChange={e => setSelectedModel(e.target.value as any)}
                            className="w-full p-2 rounded-lg bg-black/60 border border-white/15 text-white focus:outline-none focus:border-orange-500"
                          >
                            <option value="imagen-3.0-generate-002">Google Imagen 3.0 API (Génération d'images haute fidélité)</option>
                            <option value="gemini-3.1-flash-image">Gemini 3.1 Flash Image (Qualité Supérieure 4K / Google Vertex)</option>
                            <option value="gemini-3.1-flash-lite-image">Gemini 3.1 Flash Lite Image (Haute Vitesse / Cloud)</option>
                            <option value="local-super-zero">Super Zéro V9 (100% Local / Zéro Dépendance API)</option>
                          </select>
                        </div>

                        {/* Quality Tier */}
                        <div className="space-y-1.5">
                          <label className="text-white/60">Résolution / Qualité :</label>
                          <div className="grid grid-cols-3 gap-2">
                            {(['standard', 'hd', 'ultra-4k'] as const).map(q => (
                              <button
                                key={q}
                                type="button"
                                onClick={() => setQuality(q)}
                                className={`py-1.5 px-2 rounded-lg border text-center uppercase text-[11px] ${
                                  quality === q
                                    ? 'bg-orange-500/25 border-orange-500 text-orange-200 font-bold'
                                    : 'bg-black/40 border-white/10 text-white/50'
                                }`}
                              >
                                {q}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Negative Prompt */}
                        <div className="space-y-1">
                          <label className="text-white/60">Prompt Négatif (À exclure) :</label>
                          <input
                            type="text"
                            value={negativePrompt}
                            onChange={e => setNegativePrompt(e.target.value)}
                            placeholder="flou, déformation, basse qualité, texte indésirable"
                            className="w-full p-2 rounded-lg bg-black/60 border border-white/15 text-white placeholder:text-white/30 focus:outline-none focus:border-orange-500 text-xs"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Generate Button */}
                  <button
                    type="button"
                    onClick={() => handleGenerate()}
                    disabled={isGenerating || !prompt.trim()}
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-500 hover:via-amber-500 hover:to-orange-500 text-white font-mono text-sm font-extrabold uppercase tracking-wider flex items-center justify-center gap-2.5 transition-all shadow-lg shadow-orange-950/60 glow-primary border border-orange-400/50 disabled:opacity-50 disabled:cursor-not-allowed group cursor-pointer"
                  >
                    {isGenerating ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        <span>{language === 'FR' ? 'GÉNÉRATION EN COURS...' : 'GENERATING...'}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4 text-amber-200 group-hover:rotate-12 transition-transform" />
                        <span>{language === 'FR' ? "LANCER L'IA SUPER GÉNÉRATION" : "LAUNCH SUPER GENERATION"}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Right Column: Generation Visualizer & Result */}
                <div className="lg:col-span-6 flex flex-col items-center justify-center">
                  {isGenerating ? (
                    <div className="w-full h-full min-h-[380px] rounded-2xl border border-orange-500/40 bg-black/70 flex flex-col items-center justify-center p-6 text-center space-y-4 shadow-inner relative overflow-hidden">
                      {/* Animated Glow Backing */}
                      <div className="absolute inset-0 bg-gradient-to-tr from-orange-600/10 via-transparent to-cyan-600/10 animate-pulse pointer-events-none" />

                      <div className="relative">
                        <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-orange-600 to-amber-500 flex items-center justify-center shadow-xl shadow-orange-900/60 glow-primary animate-pulse">
                          <Cpu className="w-10 h-10 text-white animate-spin" style={{ animationDuration: '6s' }} />
                        </div>
                        <span className="absolute -top-1 -right-1 flex h-4 w-4">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-4 w-4 bg-orange-500"></span>
                        </span>
                      </div>

                      <div className="space-y-1 relative z-10">
                        <h3 className="font-mono text-sm font-bold text-orange-200 uppercase tracking-wide">
                          SYNTHÈSE NEURONALE EN COURS
                        </h3>
                        <p className="text-xs text-white/60 font-mono">
                          {generationStep}
                        </p>
                      </div>

                      {/* Progress Wave */}
                      <div className="w-64 h-1.5 bg-white/10 rounded-full overflow-hidden relative">
                        <div className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-cyan-400 rounded-full animate-nans-pulse" />
                      </div>
                    </div>
                  ) : currentResult ? (
                    /* Display Generated Image with authentic NANS Style Frame */
                    <div className="w-full space-y-3">
                      <NansImageFrame
                        imageUrl={currentResult.imageUrl}
                        prompt={currentResult.prompt}
                        model={currentResult.model}
                        aspectRatio={currentResult.aspectRatio}
                        style={currentResult.style}
                        seed={currentResult.seed}
                        latencyMs={currentResult.latencyMs}
                        isSuperLocal={currentResult.isSuperLocal}
                        onRegenerate={() => handleGenerate()}
                        showToast={showToast}
                        language={language}
                      />

                      {/* Action Bar for Result */}
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-black/50 border border-white/10 font-mono text-xs">
                        <div className="flex items-center gap-1.5">
                          {onSendToChat && (
                            <button
                              type="button"
                              onClick={handleSendResultToChat}
                              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-extrabold flex items-center gap-1.5 transition-all shadow-md shadow-orange-950/60 glow-primary cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{language === 'FR' ? 'Transmettre au Chat NANS' : 'Send to NANS Chat'}</span>
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-white/50 text-[11px]">
                          <span className="text-orange-300 font-bold">NANS FRAME APPLIED</span>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* Initial Empty State */
                    <div className="w-full h-full min-h-[380px] rounded-2xl border border-dashed border-white/15 bg-black/40 flex flex-col items-center justify-center p-6 text-center space-y-3">
                      <div className="w-16 h-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-orange-400/60">
                        <ImageIcon className="w-8 h-8" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="font-mono text-sm font-bold text-white/70">
                          {language === 'FR' ? 'Aperçu du Rendu Image' : 'Image Render Preview'}
                        </h4>
                        <p className="text-xs text-white/40 max-w-xs font-mono">
                          {language === 'FR'
                            ? "Saisissez votre prompt et cliquez sur 'Lancer l'IA Super Génération' pour créer un visuel cinématique."
                            : "Enter your prompt and click 'Launch Super Generation' to create a cinematic visual."}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              /* Gallery Tab */
              <div className="space-y-4">
                <div className="flex items-center justify-between font-mono text-xs text-white/70">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-orange-400" />
                    <span className="font-bold">
                      {language === 'FR' ? 'HISTORIQUE DES CRÉATIONS' : 'CREATION HISTORY'} ({history.length})
                    </span>
                  </div>
                  {history.length > 0 && (
                    <button
                      onClick={handleClearHistory}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-500/40 text-red-200 transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>{language === 'FR' ? 'Effacer tout' : 'Clear all'}</span>
                    </button>
                  )}
                </div>

                {history.length === 0 ? (
                  <div className="py-16 text-center text-white/40 font-mono text-sm">
                    {language === 'FR' ? "Aucune image générée pour le moment." : "No images generated yet."}
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                    {history.map(item => (
                      <div
                        key={item.id}
                        className="group relative rounded-xl overflow-hidden border border-white/10 hover:border-orange-500/50 bg-black/60 transition-all flex flex-col"
                      >
                        <div className="relative aspect-square overflow-hidden bg-black/80 flex items-center justify-center">
                          <img
                            src={item.url}
                            alt={item.prompt}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 p-2">
                            <button
                              onClick={() => {
                                setCurrentResult({
                                  success: true,
                                  imageUrl: item.url,
                                  prompt: item.prompt,
                                  style: item.style,
                                  aspectRatio: item.aspectRatio,
                                  model: item.model,
                                  seed: 0,
                                  width: 1024,
                                  height: 1024,
                                  latencyMs: item.latencyMs,
                                  isSuperLocal: item.isSuperLocal,
                                  telemetry: {
                                    tensorEngine: 'History Archive',
                                    resolution: item.aspectRatio,
                                    compression: 'Lossless',
                                    securityVerification: 'STORED',
                                    timestamp: new Date(item.timestamp).toISOString()
                                  }
                                });
                                setActiveTab('create');
                              }}
                              className="p-1.5 rounded-lg bg-orange-600 text-white hover:bg-orange-500"
                              title="Afficher"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDownload(item.url, item.prompt)}
                              className="p-1.5 rounded-lg bg-black/80 text-white hover:text-orange-300 border border-white/20"
                              title="Télécharger"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            {onSendToChat && (
                              <button
                                onClick={() => {
                                  onSendToChat({
                                    success: true,
                                    imageUrl: item.url,
                                    prompt: item.prompt,
                                    style: item.style,
                                    aspectRatio: item.aspectRatio,
                                    model: item.model,
                                    seed: 0,
                                    width: 1024,
                                    height: 1024,
                                    latencyMs: item.latencyMs,
                                    isSuperLocal: item.isSuperLocal,
                                    telemetry: {
                                      tensorEngine: 'History Archive',
                                      resolution: item.aspectRatio,
                                      compression: 'Lossless',
                                      securityVerification: 'STORED',
                                      timestamp: new Date(item.timestamp).toISOString()
                                    }
                                  });
                                  showToast(language === 'FR' ? "Image insérée dans la discussion !" : "Image sent to chat!");
                                  onClose();
                                }}
                                className="p-1.5 rounded-lg bg-black/80 text-white hover:text-orange-300 border border-white/20"
                                title="Insérer dans le chat"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="p-2 space-y-1 font-mono text-[10px] bg-black/40">
                          <p className="text-white/80 line-clamp-2">{item.prompt}</p>
                          <div className="flex items-center justify-between text-white/40">
                            <span>{item.aspectRatio}</span>
                            <span className="text-orange-400 font-bold">{item.style}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer Bar */}
          <div className="px-5 py-3 border-t border-orange-500/20 bg-black/70 flex flex-wrap items-center justify-between gap-3 font-mono text-xs text-white/50">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span>
                {language === 'FR'
                  ? "Moteur Z-Puce & Gemini Image Connecté"
                  : "Z-Puce & Gemini Image Engine Connected"}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-orange-300/80">
                ZERO-TRUST CERTIFIED NSP-2026
              </span>
            </div>
          </div>
        </motion.div>

        {/* Lightbox Modal */}
        {isLightboxOpen && currentResult && (
          <div
            className="fixed inset-0 z-[60] bg-black/95 flex flex-col items-center justify-center p-4"
            onClick={() => setIsLightboxOpen(false)}
          >
            <div className="relative max-w-5xl max-h-[90vh] flex flex-col items-center">
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="absolute -top-10 right-0 p-2 text-white/70 hover:text-white"
              >
                <X className="w-6 h-6" />
              </button>
              <img
                src={currentResult.imageUrl}
                alt={currentResult.prompt}
                referrerPolicy="no-referrer"
                className="max-h-[82vh] max-w-full object-contain rounded-xl border border-orange-500/40 shadow-2xl"
                onClick={e => e.stopPropagation()}
              />
              <div
                className="mt-3 p-3 rounded-xl bg-black/70 border border-white/10 font-mono text-xs text-white/80 max-w-2xl text-center"
                onClick={e => e.stopPropagation()}
              >
                "{currentResult.prompt}" — {currentResult.aspectRatio} | {currentResult.style}
              </div>
            </div>
          </div>
        )}
      </div>
    </AnimatePresence>
  );
};
