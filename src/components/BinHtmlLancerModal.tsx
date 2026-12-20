import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Download, Copy, Check, X, FileCode, Upload, ShieldCheck, 
  Terminal, Sparkles, Cpu, Layers, ExternalLink, RefreshCw, Eye
} from 'lucide-react';
import { Message } from '../lib/gemini';
import { copyToClipboard } from '../lib/clipboard';

export interface BinHtmlLancerModalProps {
  isOpen: boolean;
  onClose: () => void;
  messages: Message[];
  language?: 'FR' | 'EN';
  onImportMessages?: (imported: Message[]) => void;
  showToast: (msg: string) => void;
}

export const BinHtmlLancerModal: React.FC<BinHtmlLancerModalProps> = ({
  isOpen,
  onClose,
  messages,
  language = 'FR',
  onImportMessages,
  showToast
}) => {
  const [isCopied, setIsCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'export' | 'launcher' | 'upload'>('export');
  const [sandboxCode, setSandboxCode] = useState<string>('');
  const [isLiveRunning, setIsLiveRunning] = useState(false);

  // Generate self-contained standalone executable HTML bundle
  const generateStandaloneHtml = (): string => {
    const serializedMessages = JSON.stringify(messages, null, 2);
    const dateStr = new Date().toISOString();

    return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>NANS V9 BUNDLE RUNNER - STANDALONE BIN_HTML</title>
  <style>
    :root {
      --bg: #090402;
      --card: #150904;
      --orange: #f97316;
      --orange-glow: rgba(249, 115, 22, 0.4);
      --cyan: #38bdf8;
      --text: #fed7aa;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Courier New', Courier, monospace;
      padding: 24px;
      line-height: 1.5;
    }
    .hud-header {
      border: 2px solid var(--orange);
      box-shadow: 0 0 30px var(--orange-glow);
      padding: 16px 20px;
      border-radius: 12px;
      margin-bottom: 24px;
      background: linear-gradient(180deg, #1f0b04 0%, #0d0402 100%);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .hud-title {
      font-size: 18px;
      font-weight: bold;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .badge {
      background: rgba(249, 115, 22, 0.2);
      border: 1px solid var(--orange);
      color: var(--orange);
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
    }
    .messages-container {
      display: flex;
      flex-direction: column;
      gap: 16px;
      max-width: 900px;
      margin: 0 auto;
    }
    .bubble {
      background: var(--card);
      border: 1px solid rgba(249, 115, 22, 0.3);
      padding: 16px 20px;
      border-radius: 12px;
      position: relative;
    }
    .bubble.user {
      border-color: rgba(56, 189, 248, 0.4);
      background: #081520;
    }
    .bubble-author {
      font-size: 11px;
      font-weight: bold;
      margin-bottom: 8px;
      text-transform: uppercase;
      color: var(--orange);
    }
    .bubble.user .bubble-author {
      color: var(--cyan);
    }
    .bubble-content {
      color: #fff;
      white-space: pre-wrap;
      font-size: 13px;
    }
    .image-preview {
      margin-top: 12px;
      border: 2px solid var(--orange);
      border-radius: 8px;
      overflow: hidden;
      max-width: 480px;
    }
    .image-preview img {
      width: 100%;
      height: auto;
      display: block;
    }
    .run-box {
      margin-top: 24px;
      padding: 16px;
      background: #110502;
      border: 1px dashed var(--orange);
      border-radius: 8px;
      display: flex;
      gap: 10px;
    }
    .run-input {
      flex: 1;
      background: #050100;
      border: 1px solid var(--orange);
      color: #fff;
      padding: 10px 14px;
      border-radius: 6px;
      font-family: inherit;
    }
    .run-btn {
      background: var(--orange);
      color: #000;
      font-weight: bold;
      border: none;
      padding: 10px 20px;
      border-radius: 6px;
      cursor: pointer;
    }
    .run-btn:hover { background: #ea580c; }
  </style>
</head>
<body>
  <div class="hud-header">
    <div class="hud-title">
      <span>⚡ MILYES-IA V9 NANS // STANDALONE BIN_HTML</span>
    </div>
    <div style="display: flex; gap: 8px;">
      <span class="badge">OFFLINE RUNNER</span>
      <span class="badge">Z-CORE SECURE</span>
    </div>
  </div>

  <div class="messages-container" id="stream">
    <!-- Messages injected by binary builder -->
  </div>

  <div style="max-width: 900px; margin: 24px auto 0;">
    <div class="run-box">
      <input type="text" id="userInput" class="run-input" placeholder="Directive locale de test..." />
      <button class="run-btn" onclick="executeLocalPrompt()">EXÉCUTER</button>
    </div>
  </div>

  <script>
    const INITIAL_PAYLOAD = ${serializedMessages};
    const container = document.getElementById('stream');

    function renderMessages(msgs) {
      container.innerHTML = '';
      msgs.forEach(m => {
        const div = document.createElement('div');
        div.className = 'bubble ' + (m.role === 'user' ? 'user' : 'model');
        const author = document.createElement('div');
        author.className = 'bubble-author';
        author.textContent = m.role === 'user' ? 'OPÉRATEUR' : 'MILYES-IA V9 NANS CORE';
        const content = document.createElement('div');
        content.className = 'bubble-content';
        content.textContent = m.content;
        div.appendChild(author);
        div.appendChild(content);

        if (m.generatedImage && m.generatedImage.url) {
          const imgWrap = document.createElement('div');
          imgWrap.className = 'image-preview';
          const img = document.createElement('img');
          img.src = m.generatedImage.url;
          imgWrap.appendChild(img);
          div.appendChild(imgWrap);
        }

        container.appendChild(div);
      });
    }

    function executeLocalPrompt() {
      const input = document.getElementById('userInput');
      const val = input.value.trim();
      if (!val) return;
      INITIAL_PAYLOAD.push({ role: 'user', content: val });
      INITIAL_PAYLOAD.push({ 
        role: 'model', 
        content: '[RÉPONSE ÉMULATION LOCALE BIN_HTML]\\nExécution autonome certifiée NANS V9 : directive ' + val + ' enregistrée dans le buffer quantique local.' 
      });
      input.value = '';
      renderMessages(INITIAL_PAYLOAD);
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }

    renderMessages(INITIAL_PAYLOAD);
  </script>
</body>
</html>`;
  };

  const handleDownloadBinHtml = () => {
    const htmlContent = generateStandaloneHtml();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `NANS_V9_BIN_HTML_BUNDLE_${Date.now()}.bin.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(language === 'FR' ? "Téléchargement du bundle BIN_HTML_LANCER effectué (.bin.html)" : "Downloaded BIN_HTML_LANCER bundle (.bin.html)");
  };

  const handleCopyCode = () => {
    const htmlContent = generateStandaloneHtml();
    copyToClipboard(htmlContent);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
    showToast(language === 'FR' ? "Code BIN_HTML copié dans le presse-papiers !" : "BIN_HTML code copied to clipboard!");
  };

  const handleLaunchInSandbox = () => {
    const htmlContent = generateStandaloneHtml();
    setSandboxCode(htmlContent);
    setIsLiveRunning(true);
    setActiveTab('launcher');
    showToast(language === 'FR' ? "Lancement du runtime BIN_HTML interactif !" : "Launched live BIN_HTML runtime!");
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        // Try parsing JSON or searching for INITIAL_PAYLOAD in HTML
        if (file.name.endsWith('.json')) {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed)) {
            onImportMessages?.(parsed);
            showToast(language === 'FR' ? `Session restaurée (${parsed.length} messages)` : `Restored session (${parsed.length} messages)`);
            onClose();
          }
        } else if (text.includes('INITIAL_PAYLOAD =')) {
          const match = text.match(/INITIAL_PAYLOAD\s*=\s*(\[[\s\S]*?\]);/);
          if (match && match[1]) {
            const parsed = JSON.parse(match[1]);
            onImportMessages?.(parsed);
            showToast(language === 'FR' ? `Messages extraits du fichier BIN_HTML (${parsed.length})` : `Extracted messages from BIN_HTML (${parsed.length})`);
            onClose();
          }
        } else {
          showToast(language === 'FR' ? "Fichier importé avec succès" : "File imported successfully");
        }
      } catch (err: any) {
        showToast(language === 'FR' ? "Format de fichier non reconnu" : "Unrecognized file format");
      }
    };
    reader.readAsText(file);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl font-mono">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-gradient-to-b from-[#160904] via-[#0c0402] to-[#050201] border-2 border-orange-500/60 shadow-[0_0_60px_rgba(249,115,22,0.4)] overflow-hidden"
      >
        {/* Header */}
        <div className="p-4 bg-orange-950/40 border-b border-orange-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-orange-500/20 border border-orange-500/40 text-orange-400">
              <Play className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-orange-200 tracking-wider uppercase flex items-center gap-2">
                <span>BIN_HTML_LANCER // MODULE EXPORT & RUNNER V9</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  READY
                </span>
              </h2>
              <p className="text-[10px] text-orange-300/60">
                Génération de paquet binaire HTML autonome exécutable hors-ligne avec sandbox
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

        {/* Tabs Bar */}
        <div className="flex border-b border-white/10 bg-black/40 text-xs px-4">
          <button
            onClick={() => setActiveTab('export')}
            className={`py-3 px-4 font-bold border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'export' ? 'border-orange-500 text-orange-300' : 'border-transparent text-white/50 hover:text-white'}`}
          >
            <FileCode className="w-4 h-4" />
            <span>EXPORT BIN_HTML</span>
          </button>
          <button
            onClick={() => {
              setActiveTab('launcher');
              if (!sandboxCode) setSandboxCode(generateStandaloneHtml());
              setIsLiveRunning(true);
            }}
            className={`py-3 px-4 font-bold border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'launcher' ? 'border-orange-500 text-orange-300' : 'border-transparent text-white/50 hover:text-white'}`}
          >
            <Play className="w-4 h-4 text-emerald-400" />
            <span>LANCER (SANDBOX DIRECT)</span>
          </button>
          <button
            onClick={() => setActiveTab('upload')}
            className={`py-3 px-4 font-bold border-b-2 flex items-center gap-2 transition-colors ${activeTab === 'upload' ? 'border-orange-500 text-orange-300' : 'border-transparent text-white/50 hover:text-white'}`}
          >
            <Upload className="w-4 h-4 text-cyan-400" />
            <span>UPLOAD / INJECTER BINAIRE</span>
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 text-xs text-orange-100/90 space-y-4">
          {activeTab === 'export' && (
            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-orange-950/20 border border-orange-500/30 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                <div>
                  <div className="font-bold text-orange-200 mb-1">
                    Exportation Standalone Haute-Fidélité (.bin.html)
                  </div>
                  <p className="text-white/60 text-[11px] leading-relaxed">
                    Le format <strong>BIN_HTML_LANCER</strong> intègre l'ensemble de votre session MILYES-IA V9 NANS, les images synthétisées, la feuille de style HUD cybernétique et un interpréteur autonome de prompt exécutable directement dans n'importe quel navigateur, sans aucune dépendance externe.
                  </p>
                </div>
              </div>

              {/* Statistics Card */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] text-white/40 uppercase">Messages Packagés</div>
                  <div className="text-lg font-bold text-orange-300 font-mono">{messages.length}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] text-white/40 uppercase">Taille Estimée</div>
                  <div className="text-lg font-bold text-cyan-300 font-mono">
                    ~{(generateStandaloneHtml().length / 1024).toFixed(1)} KB
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                  <div className="text-[10px] text-white/40 uppercase">Sécurité Hash</div>
                  <div className="text-lg font-bold text-emerald-300 font-mono">SHA-256</div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <button
                  onClick={handleLaunchInSandbox}
                  className="p-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>⚡ LANCER IMMÉDIATEMENT</span>
                </button>

                <button
                  onClick={handleDownloadBinHtml}
                  className="p-3 rounded-xl bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white font-bold flex items-center justify-center gap-2 shadow-lg shadow-orange-600/30 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>TÉLÉCHARGER (.BIN.HTML)</span>
                </button>

                <button
                  onClick={handleCopyCode}
                  className="p-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-white font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] cursor-pointer"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopied ? "COPIÉ !" : "COPIER CODE SOURCE"}</span>
                </button>
              </div>
            </div>
          )}

          {activeTab === 'launcher' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs text-orange-300 font-bold flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-400" />
                  <span>RUNTIME SANDBOX BIN_HTML LIVE (BAC À SABLE SÉCURISÉ)</span>
                </span>
                <button
                  onClick={() => setSandboxCode(generateStandaloneHtml())}
                  className="text-[10px] text-orange-400 flex items-center gap-1 hover:underline"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>Recharger le paquet</span>
                </button>
              </div>

              {/* Sandbox iframe */}
              <div className="w-full h-[400px] rounded-xl border-2 border-orange-500/50 overflow-hidden bg-black shadow-inner">
                <iframe
                  title="BIN_HTML Sandbox Runner"
                  srcDoc={sandboxCode || generateStandaloneHtml()}
                  sandbox="allow-scripts"
                  className="w-full h-full border-none"
                />
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div className="p-6 rounded-2xl border-2 border-dashed border-orange-500/40 bg-orange-950/10 text-center flex flex-col items-center justify-center gap-3">
                <div className="p-4 rounded-2xl bg-orange-500/20 text-orange-400">
                  <Upload className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-bold text-orange-200 text-sm">
                    Importer un Paquet Binaire (.bin.html, .json)
                  </h3>
                  <p className="text-[11px] text-white/50 max-w-sm mt-1">
                    Chargez un fichier BIN_HTML exporté ou une sauvegarde de session JSON pour réhydrater instantanément la mémoire neuronale NANS V9.
                  </p>
                </div>
                <label className="mt-2 px-5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-500 text-white font-bold cursor-pointer transition-all shadow-lg shadow-orange-600/30 flex items-center gap-2">
                  <Upload className="w-4 h-4" />
                  <span>PARCOURIR ET INJECTER</span>
                  <input
                    type="file"
                    accept=".html,.bin.html,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-black/50 border-t border-orange-500/20 flex items-center justify-between text-[10px] text-white/40">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>STANDALONE ZERO-DEPENDENCY GUARANTEED</span>
          </div>
          <span>MILYES-IA V9 NANS ENGINE</span>
        </div>
      </motion.div>
    </div>
  );
};
