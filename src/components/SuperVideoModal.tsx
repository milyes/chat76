import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Film, Sparkles, X, Play, Download, Copy, Check, RefreshCw, 
  Layers, Camera, Sliders, ShieldCheck, Cpu, Clapperboard, Video
} from 'lucide-react';
import { 
  VIDEO_STYLES, CAMERA_MOTIONS, SuperVideoResponse, generateSuperVideo 
} from '../lib/superVideoGenerator';
import { NansVideoFrame } from './NansVideoFrame';

export interface SuperVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPrompt?: string;
  onSendToChat?: (videoData: SuperVideoResponse) => void;
  language?: 'FR' | 'EN';
  showToast: (msg: string) => void;
}

export const SuperVideoModal: React.FC<SuperVideoModalProps> = ({
  isOpen,
  onClose,
  initialPrompt = '',
  onSendToChat,
  language = 'FR',
  showToast
}) => {
  const [prompt, setPrompt] = useState(initialPrompt);
  const [selectedStyle, setSelectedStyle] = useState('cinematic');
  const [selectedCamera, setSelectedCamera] = useState('pan_right');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16' | '1:1' | '21:9'>('16:9');
  const [duration, setDuration] = useState<number>(5);
  const [fps, setFps] = useState<number>(30);
  const [resolution, setResolution] = useState<'720p' | '1080p' | '4k'>('1080p');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedVideo, setGeneratedVideo] = useState<SuperVideoResponse | null>(null);

  const handleEnhancePrompt = () => {
    if (!prompt.trim()) {
      showToast(language === 'FR' ? "Entrez d'abord une ébauche de prompt" : "Enter a prompt first");
      return;
    }
    const currentStyle = VIDEO_STYLES.find((s) => s.id === selectedStyle);
    const camera = CAMERA_MOTIONS.find((c) => c.id === selectedCamera);
    const enhanced = `${prompt.trim()}, ${camera?.nameEn || 'cinematic camera motion'}, ultra-detailed photorealistic 4k, ${currentStyle?.promptSuffix || 'volumetric cinematic lighting'}, masterpiece award-winning CGI`;
    setPrompt(enhanced);
    showToast(language === 'FR' ? "Prompt vidéo enrichi par Meta-Prompt V9 !" : "Video prompt enhanced by Meta-Prompt V9!");
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast(language === 'FR' ? "Veuillez saisir une directive de vidéo" : "Please enter a video directive");
      return;
    }

    setIsGenerating(true);
    showToast(language === 'FR' ? "Synthèse vidéo NANS Studio en cours..." : "NANS Studio video synthesis in progress...");

    try {
      const result = await generateSuperVideo({
        prompt: prompt.trim(),
        style: selectedStyle,
        cameraMotion: selectedCamera,
        aspectRatio,
        durationSeconds: duration,
        fps,
        resolution
      });

      setGeneratedVideo(result);
      showToast(language === 'FR' ? "Vidéo synthétisée avec succès !" : "Video synthesized successfully!");
    } catch (err: any) {
      showToast(language === 'FR' ? `Erreur de génération: ${err.message}` : `Generation error: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleInsertChat = () => {
    if (!generatedVideo) return;
    onSendToChat?.(generatedVideo);
    showToast(language === 'FR' ? "Vidéo insérée dans la session de chat !" : "Video inserted into chat session!");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-xl font-mono">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl bg-gradient-to-b from-[#160904] via-[#0d0502] to-[#050201] border-2 border-orange-500/60 shadow-[0_0_60px_rgba(249,115,22,0.45)] overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 bg-orange-950/40 border-b border-orange-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-400">
              <Clapperboard className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-bold text-orange-200 tracking-wider uppercase">
                  IA SUPER GÉNÉRATION VIDÉO - V9 NANS STUDIO
                </h2>
                <span className="text-[9px] px-2 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold uppercase">
                  VEO 2.0 / NEURAL ENGINE
                </span>
              </div>
              <p className="text-[10px] text-orange-300/60">
                Synthèse vidéo neuronale autonome ultra-haute fidélité & cinématique quantique
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 text-white/60 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 text-xs text-orange-100/90 space-y-4">
          {/* Prompt Section */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-orange-300 uppercase flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-orange-400" />
                <span>Directive Scénario Vidéo (Prompt)</span>
              </label>
              <button
                onClick={handleEnhancePrompt}
                className="text-[10px] text-amber-300 hover:text-amber-200 flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/30 transition-all cursor-pointer"
              >
                <Sparkles className="w-3 h-3 text-amber-400" />
                <span>Meta-Prompt Vidéo V9</span>
              </button>
            </div>
            <textarea
              rows={3}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ex: Drone survolant une cité cyberpunk sous une pluie néon avec réverbération sur l'asphalte et hologrammes flottants..."
              className="w-full p-3 rounded-xl bg-black/60 border border-orange-500/40 text-white font-mono text-xs focus:outline-none focus:ring-1 focus:ring-orange-400 focus:border-orange-400 placeholder-white/30 resize-none"
            />
          </div>

          {/* Quick Video Presets Chips */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-white/50 uppercase">Styles Cinématographiques</label>
            <div className="flex flex-wrap gap-2">
              {VIDEO_STYLES.map((st) => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStyle(st.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${selectedStyle === st.id ? 'bg-orange-600 text-white border-orange-400 shadow-md shadow-orange-600/30' : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10 hover:text-white'}`}
                >
                  {language === 'FR' ? st.name : st.nameEn}
                </button>
              ))}
            </div>
          </div>

          {/* Camera Motion & Controls Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Camera Motion */}
            <div className="p-3 rounded-xl bg-black/40 border border-orange-500/30 space-y-2">
              <label className="text-[10px] font-bold text-orange-300 uppercase flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-orange-400" />
                <span>Mouvement de Caméra</span>
              </label>
              <select
                value={selectedCamera}
                onChange={(e) => setSelectedCamera(e.target.value)}
                className="w-full p-2 rounded-lg bg-black/80 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-orange-400"
              >
                {CAMERA_MOTIONS.map((cm) => (
                  <option key={cm.id} value={cm.id}>
                    {language === 'FR' ? cm.name : cm.nameEn} - {cm.desc}
                  </option>
                ))}
              </select>
            </div>

            {/* Format & Dimensions */}
            <div className="p-3 rounded-xl bg-black/40 border border-orange-500/30 space-y-2">
              <label className="text-[10px] font-bold text-cyan-300 uppercase flex items-center gap-1">
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Format Ratio & Résolution</span>
              </label>
              <div className="flex gap-2">
                {(['16:9', '9:16', '1:1', '21:9'] as const).map((r) => (
                  <button
                    key={r}
                    onClick={() => setAspectRatio(r)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-bold border ${aspectRatio === r ? 'bg-cyan-600 text-white border-cyan-400' : 'bg-white/5 text-white/60 border-white/10 hover:bg-white/10'}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Secondary Controls: Duration, FPS, Resolution */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/40 uppercase mb-1">Durée Vidéo</div>
              <div className="flex justify-center gap-1">
                {[3, 5, 8, 10].map((d) => (
                  <button
                    key={d}
                    onClick={() => setDuration(d)}
                    className={`px-2 py-1 rounded text-[11px] font-bold ${duration === d ? 'bg-orange-500 text-white' : 'text-white/60 hover:text-white'}`}
                  >
                    {d}s
                  </button>
                ))}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/40 uppercase mb-1">Fréquence FPS</div>
              <div className="flex justify-center gap-1">
                {[24, 30, 60].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFps(f)}
                    className={`px-2 py-1 rounded text-[11px] font-bold ${fps === f ? 'bg-orange-500 text-white' : 'text-white/60 hover:text-white'}`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/40 uppercase mb-1">Qualité Sortie</div>
              <div className="flex justify-center gap-1">
                {(['720p', '1080p', '4k'] as const).map((res) => (
                  <button
                    key={res}
                    onClick={() => setResolution(res)}
                    className={`px-2 py-1 rounded text-[11px] font-bold ${resolution === res ? 'bg-cyan-500 text-white' : 'text-white/60 hover:text-white'}`}
                  >
                    {res.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isGenerating || !prompt.trim()}
            className={`w-full py-3.5 rounded-xl font-bold flex items-center justify-center gap-2 shadow-xl transition-all ${isGenerating ? 'bg-orange-900/60 text-white/50 cursor-wait' : 'bg-gradient-to-r from-orange-600 via-amber-600 to-orange-600 hover:from-orange-500 hover:to-amber-500 text-white hover:scale-[1.01] shadow-orange-600/30 cursor-pointer'}`}
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-amber-300" />
                <span>SYNTHÈSE NEURONALE VIDÉO EN COURS...</span>
              </>
            ) : (
              <>
                <Video className="w-4 h-4" />
                <span>⚡ SYNTHÉTISER LA VIDÉO NANS V9 STUDIO</span>
              </>
            )}
          </button>

          {/* Result Preview Viewport if generated */}
          {generatedVideo && (
            <div className="space-y-3 pt-2 border-t border-orange-500/30">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>RÉSULTAT DU RENDU VIDÉO NANS STUDIO</span>
                </span>
                <button
                  onClick={handleInsertChat}
                  className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-emerald-600/30 transition-all cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>INSÉRER DANS LA SESSION DE CHAT</span>
                </button>
              </div>

              <NansVideoFrame
                videoUrl={generatedVideo.videoUrl}
                prompt={generatedVideo.prompt}
                model={generatedVideo.model}
                durationSeconds={generatedVideo.durationSeconds}
                fps={generatedVideo.fps}
                aspectRatio={generatedVideo.aspectRatio}
                style={generatedVideo.style}
                cameraMotion={generatedVideo.cameraMotion}
                latencyMs={generatedVideo.latencyMs}
                isSuperLocal={generatedVideo.isSuperLocal}
                showToast={showToast}
                language={language}
              />
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-black/60 border-t border-orange-500/20 flex items-center justify-between text-[10px] text-white/40">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>NANS V9 STUDIO CERTIFIED SYNTHESIS</span>
          </div>
          <span>GOOGLE VEO & NANS MATRIX POWERED</span>
        </div>
      </motion.div>
    </div>
  );
};
