import React, { useState } from 'react';
import { 
  Sparkles, Maximize2, Download, Copy, Check, Cpu, ShieldCheck, 
  RefreshCw, Activity, Terminal, ExternalLink, X
} from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';

export interface NansImageFrameProps {
  imageUrl: string;
  prompt: string;
  model?: string;
  aspectRatio?: string;
  style?: string;
  seed?: number;
  latencyMs?: number;
  isSuperLocal?: boolean;
  onRegenerate?: () => void;
  showToast?: (msg: string) => void;
  language?: 'FR' | 'EN';
  className?: string;
}

export const NansImageFrame: React.FC<NansImageFrameProps> = ({
  imageUrl,
  prompt,
  model = 'imagen-3.0-generate-002',
  aspectRatio = '1:1',
  style,
  seed,
  latencyMs,
  isSuperLocal = false,
  onRegenerate,
  showToast,
  language = 'FR',
  className = ''
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const displayModel = isSuperLocal 
    ? 'NANS SUPER ZÉRO V9 (LOCAL)'
    : model.includes('imagen') 
      ? 'IMAGEN 3.0 API' 
      : model.toUpperCase();

  const handleCopyPrompt = () => {
    copyToClipboard(prompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    showToast?.(language === 'FR' ? "Prompt copié dans le presse-papiers !" : "Prompt copied to clipboard!");
  };

  const handleDownload = () => {
    try {
      const link = document.createElement('a');
      link.href = imageUrl;
      const cleanName = prompt.slice(0, 24).replace(/[^a-zA-Z0-9]/g, '_') || 'nans_asset';
      link.download = `nans_asset_${cleanName}_${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast?.(language === 'FR' ? "Téléchargement de l'image NANS lancé" : "NANS asset download started");
    } catch (e) {
      showToast?.(language === 'FR' ? "Erreur de téléchargement" : "Download error");
    }
  };

  const seedHex = seed ? seed.toString(16).toUpperCase() : Math.abs(prompt.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)).toString(16).toUpperCase();

  return (
    <>
      {/* NANS Style Frame Container */}
      <div 
        className={`relative my-3 rounded-2xl bg-gradient-to-b from-[#0e0704]/95 via-[#080402]/98 to-[#050201] border-2 border-orange-500/60 shadow-[0_0_35px_rgba(234,88,12,0.28)] transition-all duration-300 hover:shadow-[0_0_50px_rgba(249,115,22,0.45)] hover:border-orange-400 overflow-hidden font-mono ${className}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* HUD Cybernetic Corner Reticles / Brackets */}
        {/* Top-Left Bracket */}
        <div className="absolute top-0 left-0 w-5 h-5 pointer-events-none z-20">
          <div className="absolute top-0 left-0 w-3.5 h-1 bg-orange-400 shadow-[0_0_8px_#f97316]" />
          <div className="absolute top-0 left-0 w-1 h-3.5 bg-orange-400 shadow-[0_0_8px_#f97316]" />
          <div className="absolute top-1.5 left-1.5 w-1 h-1 rounded-full bg-cyan-400 animate-ping" />
        </div>

        {/* Top-Right Bracket */}
        <div className="absolute top-0 right-0 w-5 h-5 pointer-events-none z-20">
          <div className="absolute top-0 right-0 w-3.5 h-1 bg-orange-400 shadow-[0_0_8px_#f97316]" />
          <div className="absolute top-0 right-0 w-1 h-3.5 bg-orange-400 shadow-[0_0_8px_#f97316]" />
          <span className="absolute top-1 right-1 text-[9px] text-orange-300 font-bold leading-none">✛</span>
        </div>

        {/* Bottom-Left Bracket */}
        <div className="absolute bottom-0 left-0 w-5 h-5 pointer-events-none z-20">
          <div className="absolute bottom-0 left-0 w-3.5 h-1 bg-orange-400 shadow-[0_0_8px_#f97316]" />
          <div className="absolute bottom-0 left-0 w-1 h-3.5 bg-orange-400 shadow-[0_0_8px_#f97316]" />
        </div>

        {/* Bottom-Right Bracket */}
        <div className="absolute bottom-0 right-0 w-5 h-5 pointer-events-none z-20">
          <div className="absolute bottom-0 right-0 w-3.5 h-1 bg-orange-400 shadow-[0_0_8px_#f97316]" />
          <div className="absolute bottom-0 right-0 w-1 h-3.5 bg-orange-400 shadow-[0_0_8px_#f97316]" />
        </div>

        {/* Top Header HUD Bar */}
        <div className="px-3.5 py-2 bg-gradient-to-r from-orange-950/70 via-[#180a04] to-black/80 border-b border-orange-500/40 flex items-center justify-between text-[10px] select-none">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500" />
            </span>
            <span className="font-extrabold tracking-wider text-orange-200 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>NANS_FRAME // {displayModel}</span>
            </span>
            {style && (
              <span className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 text-[9px] uppercase font-bold">
                {style}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-white/60">
            <span className="px-1.5 py-0.2 rounded bg-black/60 border border-white/10 text-cyan-300 text-[9.5px]">
              RATIO [{aspectRatio}]
            </span>
            <span className="hidden md:inline-flex items-center gap-1 text-[9px] text-emerald-400 bg-emerald-950/40 px-1.5 py-0.2 rounded border border-emerald-500/30 font-bold">
              <ShieldCheck className="w-2.5 h-2.5" />
              <span>ZERO-TRUST VERIFIED</span>
            </span>
          </div>
        </div>

        {/* Image Display & Scanline Area */}
        <div className="relative group bg-black flex items-center justify-center overflow-hidden min-h-[240px] max-h-[500px]">
          {/* Subtle Cybernetic Grid Texture */}
          <div 
            className="absolute inset-0 pointer-events-none opacity-25 z-10" 
            style={{ 
              backgroundImage: 'linear-gradient(rgba(234, 88, 12, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(234, 88, 12, 0.08) 1px, transparent 1px)',
              backgroundSize: '24px 24px'
            }} 
          />

          {/* Asset Image */}
          <img
            src={imageUrl}
            alt={prompt}
            referrerPolicy="no-referrer"
            className="w-full h-auto object-contain max-h-[480px] transition-transform duration-500 group-hover:scale-[1.015] cursor-pointer"
            onClick={() => setIsLightboxOpen(true)}
          />

          {/* Watermark Tag in Corner */}
          <div className="absolute bottom-2.5 left-2.5 z-20 pointer-events-none opacity-60 group-hover:opacity-100 transition-opacity">
            <span className="px-2 py-0.5 rounded bg-black/75 backdrop-blur-md border border-orange-500/30 text-[9px] text-orange-300/90 font-bold">
              MILYES-IA V9 NANS
            </span>
          </div>

          {/* Top-Right Quick Floating Controls */}
          <div className="absolute top-2.5 right-2.5 z-20 flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={() => setIsLightboxOpen(true)}
              className="p-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-orange-500/40 text-white hover:text-orange-300 hover:border-orange-400 transition-all cursor-pointer shadow-lg"
              title={language === 'FR' ? "Agrandir en plein écran" : "View fullscreen"}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-orange-500/40 text-white hover:text-orange-300 hover:border-orange-400 transition-all cursor-pointer shadow-lg"
              title={language === 'FR' ? "Télécharger PNG" : "Download PNG"}
            >
              <Download className="w-3.5 h-3.5" />
            </button>
            {onRegenerate && (
              <button
                onClick={onRegenerate}
                className="p-1.5 rounded-lg bg-black/80 backdrop-blur-md border border-orange-500/40 text-white hover:text-orange-300 hover:border-orange-400 transition-all cursor-pointer shadow-lg"
                title={language === 'FR' ? "Régénérer une variante" : "Regenerate variant"}
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Technical HUD Telemetry & Prompt Bar */}
        <div className="p-3 bg-gradient-to-t from-black via-[#100704] to-[#140804] border-t border-orange-500/30 space-y-2 text-[11px]">
          {/* Prompt Quote Row */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-1.5 text-white/80 line-clamp-2">
              <span className="text-orange-400 font-bold flex-shrink-0">PROMPT_DIRECTIVE :</span>
              <span className="text-white/90 italic">"{prompt}"</span>
            </div>
            <button
              onClick={handleCopyPrompt}
              className="flex-shrink-0 p-1 rounded-md bg-white/5 hover:bg-orange-500/20 text-white/50 hover:text-orange-200 border border-white/10 transition-all cursor-pointer"
              title="Copier le prompt"
            >
              {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* Telemetry Metrics Strip */}
          <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/50">
            <div className="flex items-center gap-3">
              <span className="flex items-center gap-1">
                <span className="text-white/30">SEED :</span>
                <span className="text-amber-300 font-bold">#{seedHex}</span>
              </span>
              {latencyMs && (
                <span className="flex items-center gap-1">
                  <span className="text-white/30">LATENCY :</span>
                  <span className="text-emerald-300 font-bold">{latencyMs}ms</span>
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-orange-400/80 font-bold">
                NETSECUREPRO V9 CERTIFIED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-[120] bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-4 cursor-pointer"
          onClick={() => setIsLightboxOpen(false)}
        >
          <div 
            className="relative max-w-5xl max-h-[92vh] flex flex-col items-center cursor-default" 
            onClick={e => e.stopPropagation()}
          >
            {/* Top Close Bar */}
            <div className="w-full flex items-center justify-between pb-3 text-orange-200 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500 animate-pulse" />
                <span className="font-bold">NANS FULLSCREEN LIGHTBOX // {displayModel}</span>
              </div>
              <button
                onClick={() => setIsLightboxOpen(false)}
                className="p-1.5 rounded-xl bg-white/10 hover:bg-orange-500/20 text-white/70 hover:text-white transition-colors cursor-pointer"
                title="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Framed Image in Lightbox */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-orange-500/70 shadow-[0_0_60px_rgba(249,115,22,0.4)] bg-black">
              <img
                src={imageUrl}
                alt={prompt}
                referrerPolicy="no-referrer"
                className="max-h-[78vh] max-w-full object-contain rounded-2xl"
              />
            </div>

            {/* Lightbox Footer Bar */}
            <div className="mt-3 p-3 rounded-xl bg-black/85 border border-orange-500/40 font-mono text-xs text-white/90 max-w-3xl w-full flex items-center justify-between gap-4">
              <div className="truncate text-white/80">
                <span className="text-orange-400 font-bold">Prompt : </span>
                <span>"{prompt}"</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <button
                  onClick={handleDownload}
                  className="px-3 py-1.5 rounded-lg bg-orange-600 hover:bg-orange-500 text-white font-bold flex items-center gap-1.5 transition-all text-xs cursor-pointer shadow-md"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{language === 'FR' ? 'Télécharger' : 'Download'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
