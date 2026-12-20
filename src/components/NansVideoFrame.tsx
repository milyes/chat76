import React, { useState, useRef } from 'react';
import { 
  Play, Pause, Volume2, VolumeX, Maximize2, Download, Copy, Check, 
  Film, Sparkles, RefreshCw, Cpu, Activity, Video, ExternalLink
} from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';

export interface NansVideoFrameProps {
  videoUrl: string;
  prompt: string;
  model?: string;
  aspectRatio?: string;
  durationSeconds?: number;
  fps?: number;
  cameraMotion?: string;
  style?: string;
  seed?: number;
  latencyMs?: number;
  isSuperLocal?: boolean;
  onRegenerate?: () => void;
  showToast?: (msg: string) => void;
  language?: 'FR' | 'EN';
  className?: string;
}

export const NansVideoFrame: React.FC<NansVideoFrameProps> = ({
  videoUrl,
  prompt,
  model = 'veo-2.0-generate-001',
  aspectRatio = '16:9',
  durationSeconds = 5,
  fps = 30,
  cameraMotion,
  style,
  seed,
  latencyMs,
  isSuperLocal = false,
  onRegenerate,
  showToast,
  language = 'FR',
  className = ''
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleCopyPrompt = () => {
    copyToClipboard(prompt);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    showToast?.(language === 'FR' ? "Prompt vidéo copié !" : "Video prompt copied!");
  };

  const handleDownload = () => {
    try {
      const link = document.createElement('a');
      link.href = videoUrl;
      const cleanName = prompt.slice(0, 24).replace(/[^a-zA-Z0-9]/g, '_') || 'nans_video';
      link.download = `nans_video_${cleanName}_${Date.now()}.mp4`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast?.(language === 'FR' ? "Téléchargement de la vidéo NANS lancé" : "NANS video download started");
    } catch (e) {
      showToast?.(language === 'FR' ? "Erreur de téléchargement" : "Download error");
    }
  };

  const handleFullscreen = () => {
    if (!videoRef.current) return;
    if (videoRef.current.requestFullscreen) {
      videoRef.current.requestFullscreen();
    }
  };

  const displayModel = isSuperLocal 
    ? 'NANS V9 SYNTHESIZER (LOCAL)' 
    : model.includes('veo') 
      ? 'VEO 2.0 VIDEO API' 
      : model.toUpperCase();

  return (
    <div 
      className={`relative my-3 rounded-2xl bg-gradient-to-b from-[#110603]/98 via-[#090302]/98 to-[#050201] border-2 border-orange-500/60 shadow-[0_0_35px_rgba(234,88,12,0.28)] transition-all duration-300 hover:shadow-[0_0_50px_rgba(249,115,22,0.45)] hover:border-orange-400 overflow-hidden font-mono ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Corner Brackets / HUD Cybernetic Accents */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-orange-400 z-20 pointer-events-none" />
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-orange-400 z-20 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-orange-400 z-20 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-orange-400 z-20 pointer-events-none" />

      {/* Top HUD Status Bar */}
      <div className="p-2.5 px-3.5 bg-orange-950/40 border-b border-orange-500/30 flex items-center justify-between text-[10px] text-orange-200 select-none z-10 relative">
        <div className="flex items-center gap-2">
          <Film className="w-3.5 h-3.5 text-orange-400 animate-pulse" />
          <span className="font-bold tracking-wider uppercase text-amber-300">
            {displayModel}
          </span>
          <span className="text-white/40">•</span>
          <span className="text-cyan-300 font-mono">{durationSeconds}s @ {fps}fps</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold text-[9px]">
            RATIO {aspectRatio}
          </span>
          {latencyMs && (
            <span className="text-[9px] text-white/40 hidden sm:inline">
              {latencyMs}ms
            </span>
          )}
        </div>
      </div>

      {/* Video Viewport with Scanline overlay */}
      <div className="relative w-full bg-black flex items-center justify-center overflow-hidden group">
        <video
          ref={videoRef}
          src={videoUrl}
          loop
          muted={isMuted}
          playsInline
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          className="w-full max-h-[520px] object-contain cursor-pointer"
          onClick={togglePlay}
        />

        {/* Scanlines Effect */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.3)_51%)] bg-[length:100%_4px] opacity-25" />

        {/* Big Center Play Button when paused */}
        {!isPlaying && (
          <button
            onClick={togglePlay}
            className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-orange-600/80 hover:bg-orange-500 text-white flex items-center justify-center border-2 border-orange-300 shadow-[0_0_30px_rgba(249,115,22,0.6)] backdrop-blur-md transition-all hover:scale-110 active:scale-95 cursor-pointer z-10"
          >
            <Play className="w-7 h-7 fill-current ml-1" />
          </button>
        )}

        {/* Video Overlay Controls Bar */}
        <div className="absolute bottom-0 inset-x-0 p-2.5 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex items-center justify-between gap-2 text-white z-20">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-orange-500 text-white transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            </button>
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-orange-500 text-white transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyPrompt}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-orange-500 text-white transition-colors cursor-pointer"
              title="Copier le prompt"
            >
              {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            </button>
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-orange-500 text-white transition-colors cursor-pointer"
              title="Télécharger vidéo MP4"
            >
              <Download className="w-4 h-4" />
            </button>
            <button
              onClick={handleFullscreen}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-orange-500 text-white transition-colors cursor-pointer"
              title="Plein écran"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Video Prompt and Metadata Footer */}
      <div className="p-3 bg-black/60 border-t border-orange-500/20 text-xs">
        <div className="text-[11px] text-white/90 line-clamp-2 font-mono">
          <span className="text-orange-400 font-bold uppercase mr-1.5">PROMPT VIDÉO:</span>
          "{prompt}"
        </div>
        <div className="mt-2 pt-1.5 border-t border-white/5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/40">
          <div className="flex items-center gap-3">
            {style && <span className="text-amber-300/80">Style: {style}</span>}
            {cameraMotion && <span className="text-cyan-300/80">Caméra: {cameraMotion}</span>}
          </div>
          <span className="text-emerald-400 font-mono">NANS V9 STUDIO CERTIFIED</span>
        </div>
      </div>
    </div>
  );
};
