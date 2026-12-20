// NansWebsiteFrame.tsx
// Embedded live preview frame & code inspector for generated websites in MILYES-IA V9 NANS STUDIO
import React, { useState } from 'react';
import { 
  Globe, Code, Eye, Download, Copy, Check, ExternalLink, 
  RefreshCw, Laptop, Smartphone, Tablet, Sparkles, ShieldCheck, Maximize2 
} from 'lucide-react';
import { copyToClipboard } from '../lib/clipboard';

export interface NansWebsiteFrameProps {
  title: string;
  htmlContent: string;
  engine?: string;
  latencyMs?: number;
  tokensEstimate?: number;
  isLocalZero?: boolean;
  language?: 'FR' | 'EN';
  showToast: (msg: string) => void;
  className?: string;
}

export const NansWebsiteFrame: React.FC<NansWebsiteFrameProps> = ({
  title,
  htmlContent,
  engine = 'IA_BUILDER_CREATE_WEBSITE V9',
  latencyMs = 1240,
  tokensEstimate = 3200,
  isLocalZero = false,
  language = 'FR',
  showToast,
  className = ''
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'code'>('preview');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [isCopied, setIsCopied] = useState(false);
  const [iframeKey, setIframeKey] = useState(0);

  const handleCopyCode = async () => {
    const success = await copyToClipboard(htmlContent);
    if (success) {
      setIsCopied(true);
      showToast(language === 'FR' ? "Code HTML5 copié dans le presse-papiers !" : "HTML5 code copied to clipboard!");
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleDownloadHtml = () => {
    const filename = `${title.toLowerCase().replace(/[^a-z0-9]/g, '_') || 'website'}_v9.html`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(language === 'FR' ? `Fichier "${filename}" téléchargé !` : `File "${filename}" downloaded!`);
  };

  const handleOpenNewTab = () => {
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (win) {
      showToast(language === 'FR' ? "Ouvert dans un nouvel onglet" : "Opened in new tab");
    } else {
      showToast(language === 'FR' ? "Popup bloqué par le navigateur" : "Popup blocked by browser");
    }
  };

  return (
    <div className={`mt-3 rounded-2xl overflow-hidden border border-orange-500/40 bg-[#0c0604]/95 shadow-[0_0_35px_rgba(249,115,22,0.2)] font-mono ${className}`}>
      {/* Top Cybernetic HUD Header Bar */}
      <div className="p-3 bg-gradient-to-r from-[#170a05] via-[#240e06] to-[#170a05] border-b border-orange-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          <div className="flex items-center gap-1.5 font-bold text-orange-200">
            <Globe className="w-4 h-4 text-orange-400" />
            <span className="uppercase tracking-wider truncate max-w-[200px] sm:max-w-xs">{title}</span>
          </div>
          <span className="text-[10px] px-2 py-0.5 rounded-md bg-orange-500/20 text-orange-300 border border-orange-500/40 hidden sm:inline">
            IA_BUILDER V9
          </span>
        </div>

        {/* Viewport & View Mode Controls */}
        <div className="flex items-center gap-1.5">
          {/* Viewport Switcher (Preview Mode Only) */}
          {activeTab === 'preview' && (
            <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/10 mr-1 hidden sm:flex">
              <button
                onClick={() => setViewport('desktop')}
                className={`p-1.5 rounded-lg transition-colors ${viewport === 'desktop' ? 'bg-orange-600/40 text-orange-200 border border-orange-500/40' : 'text-white/40 hover:text-white'}`}
                title="Desktop View (100%)"
              >
                <Laptop className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewport('tablet')}
                className={`p-1.5 rounded-lg transition-colors ${viewport === 'tablet' ? 'bg-orange-600/40 text-orange-200 border border-orange-500/40' : 'text-white/40 hover:text-white'}`}
                title="Tablet View (768px)"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewport('mobile')}
                className={`p-1.5 rounded-lg transition-colors ${viewport === 'mobile' ? 'bg-orange-600/40 text-orange-200 border border-orange-500/40' : 'text-white/40 hover:text-white'}`}
                title="Mobile View (375px)"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Tab Switcher: Preview vs Raw HTML */}
          <div className="flex items-center bg-black/40 rounded-xl p-0.5 border border-white/10">
            <button
              onClick={() => setActiveTab('preview')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                activeTab === 'preview'
                  ? 'bg-orange-600/40 text-orange-200 border border-orange-500/50 shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Eye className="w-3 h-3 text-orange-400" />
              <span>{language === 'FR' ? 'Aperçu Direct' : 'Live Preview'}</span>
            </button>
            <button
              onClick={() => setActiveTab('code')}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                activeTab === 'code'
                  ? 'bg-orange-600/40 text-orange-200 border border-orange-500/50 shadow-md'
                  : 'text-white/50 hover:text-white'
              }`}
            >
              <Code className="w-3 h-3 text-cyan-400" />
              <span>{language === 'FR' ? 'Code HTML5' : 'HTML5 Code'}</span>
            </button>
          </div>

          {/* Action Buttons */}
          <button
            onClick={() => setIframeKey(k => k + 1)}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 transition-colors"
            title={language === 'FR' ? "Recharger l'aperçu" : "Reload preview"}
          >
            <RefreshCw className="w-3.5 h-3.5 text-orange-400" />
          </button>
          <button
            onClick={handleCopyCode}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-orange-500/20 text-white/60 hover:text-orange-200 border border-white/10 transition-colors"
            title={language === 'FR' ? "Copier le code complet" : "Copy full code"}
          >
            {isCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-orange-400" />}
          </button>
          <button
            onClick={handleDownloadHtml}
            className="p-1.5 rounded-lg bg-orange-600/30 hover:bg-orange-600/50 text-orange-200 border border-orange-500/50 transition-colors"
            title={language === 'FR' ? "Télécharger le site (.html autonome)" : "Download standalone website (.html)"}
          >
            <Download className="w-3.5 h-3.5 text-amber-300" />
          </button>
          <button
            onClick={handleOpenNewTab}
            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/60 hover:text-white border border-white/10 transition-colors"
            title={language === 'FR' ? "Ouvrir en plein écran" : "Open in new window"}
          >
            <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'preview' ? (
        <div className="bg-[#050201] p-2 sm:p-4 flex justify-center items-center overflow-x-auto min-h-[440px]">
          <div 
            className="transition-all duration-300 rounded-xl overflow-hidden border border-white/15 shadow-2xl bg-black"
            style={{
              width: viewport === 'mobile' ? '375px' : viewport === 'tablet' ? '768px' : '100%',
              height: '460px'
            }}
          >
            <iframe
              key={iframeKey}
              srcDoc={htmlContent}
              title={title}
              sandbox="allow-scripts allow-modals allow-forms allow-same-origin"
              className="w-full h-full border-none bg-white"
            />
          </div>
        </div>
      ) : (
        <div className="p-3 bg-[#050201] max-h-[460px] overflow-y-auto">
          <pre className="text-[11px] font-mono text-orange-200/90 whitespace-pre-wrap leading-relaxed select-all">
            {htmlContent}
          </pre>
        </div>
      )}

      {/* Cybernetic Telemetry Footer Bar */}
      <div className="p-2.5 px-4 bg-black/70 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/50">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-amber-400" />
            <span className="text-white/80">{engine}</span>
          </span>
          <span>•</span>
          <span>{latencyMs}ms</span>
          <span>•</span>
          <span>~{tokensEstimate} tokens</span>
        </div>

        <div className="flex items-center gap-2 font-bold">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span className="text-emerald-400">
            {isLocalZero ? '100% LOCAL ZERO COMPILER' : 'GEMINI PRO 3.1 NEURAL SYNTHESIS'}
          </span>
        </div>
      </div>
    </div>
  );
};
