import React, { useState, useEffect, useCallback } from 'react';
import {
  Server, Cpu, Activity, Check, Copy, RefreshCw, Terminal, ExternalLink,
  Zap, Download, ShieldCheck, ArrowRight, Play, Settings, Sparkles,
  HelpCircle, AlertCircle, HardDrive, Sliders, CheckCircle2, Box, ChevronRight, X
} from 'lucide-react';
import {
  OllamaModel, OllamaConfig, OllamaHealthResult, OLLAMA_POPULAR_MODELS,
  getStoredOllamaConfig, saveStoredOllamaConfig, testOllamaConnection, streamOllamaChat
} from '../lib/ollama';
import { copyToClipboard } from '../lib/clipboard';
import { Language } from '../lib/gemini';

interface OllamaModuleModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onSelectModelForChat: (modelId: string, customModelName?: string) => void;
  showToast: (message: string) => void;
}

export const OllamaModuleModal: React.FC<OllamaModuleModalProps> = ({
  isOpen,
  onClose,
  language,
  onSelectModelForChat,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<'models' | 'catalog' | 'sandbox' | 'termux_setup' | 'settings'>('models');
  const [config, setConfig] = useState<OllamaConfig>(getStoredOllamaConfig);
  const [health, setHealth] = useState<OllamaHealthResult | null>(null);
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Sandbox testing states
  const [testPrompt, setTestPrompt] = useState<string>("Explique en 2 phrases simples le principe du zero-trust computing.");
  const [testOutput, setTestOutput] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStats, setGenerationStats] = useState<{
    latencyMs?: number;
    evalCount?: number;
    tokensPerSec?: number;
  }>({});

  const handleCopy = (text: string, label: string) => {
    copyToClipboard(text);
    setCopiedKey(label);
    showToast(language === 'FR' ? `Copié : ${label}` : `Copied: ${label}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleTestConnection = useCallback(async (hostToTest?: string) => {
    setIsTesting(true);
    const targetHost = hostToTest || config.host;
    const result = await testOllamaConnection(targetHost);
    setHealth(result);
    setIsTesting(false);

    if (result.ok) {
      showToast(
        language === 'FR'
          ? `Connecté à Ollama (${result.models.length} modèles détectés)`
          : `Connected to Ollama (${result.models.length} models detected)`
      );
      if (result.models.length > 0 && (!config.selectedModel || !result.models.some(m => m.name === config.selectedModel))) {
        const nextConfig = { ...config, selectedModel: result.models[0].name };
        setConfig(nextConfig);
        saveStoredOllamaConfig(nextConfig);
      }
    } else {
      showToast(
        language === 'FR'
          ? `Erreur de connexion Ollama : ${result.error}`
          : `Ollama Connection error: ${result.error}`
      );
    }
  }, [config, language, showToast]);

  useEffect(() => {
    if (isOpen) {
      handleTestConnection();
    }
  }, [isOpen]);

  const handleSaveConfig = (newConfig: OllamaConfig) => {
    setConfig(newConfig);
    saveStoredOllamaConfig(newConfig);
    showToast(language === 'FR' ? "Configuration Ollama enregistrée" : "Ollama configuration saved");
  };

  const handleSelectModel = (modelName: string) => {
    const next = { ...config, selectedModel: modelName };
    handleSaveConfig(next);
    onSelectModelForChat('ollama-local', modelName);
    showToast(
      language === 'FR'
        ? `Modèle actif : ${modelName} (Ollama)`
        : `Active model: ${modelName} (Ollama)`
    );
    onClose();
  };

  const handleRunSandbox = async () => {
    if (!testPrompt.trim()) return;
    setIsGenerating(true);
    setTestOutput("");
    setGenerationStats({});
    const startTime = Date.now();

    try {
      if (health?.ok) {
        const res = await streamOllamaChat({
          host: config.host,
          model: config.selectedModel || 'llama3.2:3b',
          messages: [{ role: 'user', content: testPrompt }],
          systemPrompt: config.systemPrompt,
          temperature: config.temperature,
          numCtx: config.numCtx,
          onChunk: (_chunk, full) => {
            setTestOutput(full);
          }
        });

        const latency = Date.now() - startTime;
        const tokens = res.evalCount || Math.ceil(res.fullContent.length / 4);
        const durationSec = (res.evalDuration ? res.evalDuration / 1e9 : latency / 1000) || 0.1;
        const tps = Math.round((tokens / durationSec) * 10) / 10;

        setGenerationStats({
          latencyMs: latency,
          evalCount: tokens,
          tokensPerSec: tps
        });
      } else {
        // Simulated local fallback for preview environment
        let streamed = "";
        const mockText = language === 'FR'
          ? `[SIMULATION OLLAMA / ${config.selectedModel || 'Llama-3.2'}]\nLe Zero-Trust Computing repose sur le principe fondamental « Ne jamais faire confiance, toujours vérifier ». Chaque requête d'accès, processus interne ou flux réseau est authentifié, chiffré et audité en continu de manière étanche, même au sein du périmètre local.`
          : `[OLLAMA SIMULATION / ${config.selectedModel || 'Llama-3.2'}]\nZero-Trust Computing operates on the core principle of "Never trust, always verify." Every access request, internal process, and network stream is continuously authenticated, encrypted, and strictly audited even within the local perimeter.`;

        const words = mockText.split(' ');
        for (let i = 0; i < words.length; i++) {
          streamed += (i === 0 ? '' : ' ') + words[i];
          setTestOutput(streamed);
          await new Promise(r => setTimeout(r, 35));
        }

        const latency = Date.now() - startTime;
        setGenerationStats({
          latencyMs: latency,
          evalCount: Math.ceil(streamed.length / 4),
          tokensPerSec: 32.4
        });
      }
    } catch (err: any) {
      setTestOutput(`❌ Erreur d'exécution Ollama : ${err.message}\n\nAstuce : Vérifiez que Ollama est lancé avec la variable OLLAMA_ORIGINS="*" pour autoriser les requêtes cross-origin depuis votre navigateur.`);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-5xl max-h-[92vh] bg-[#0c0704] border border-orange-500/40 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col glow-box">
        
        {/* Modal Top Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-orange-500/20 bg-gradient-to-r from-orange-950/40 via-amber-950/20 to-black">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-orange-500/20 border border-orange-500/40 shadow-inner">
              <Server className="w-6 h-6 text-orange-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white font-mono flex items-center gap-2">
                  <span>MODULE OLLAMA LOCAL & SERVEUR LAN</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-gradient-to-r from-orange-500 to-amber-500 text-black">
                    V9 BRIDGE
                  </span>
                </h2>
              </div>
              <p className="text-xs text-white/60 mt-0.5">
                {language === 'FR' 
                  ? "Connecteur de modèles open-source haute performance (Llama 3, DeepSeek, Mistral, Qwen) 100% privé"
                  : "High-performance private open-source model connector (Llama 3, DeepSeek, Mistral, Qwen)"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Live Connection Status Badge */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono">
              <span className={`w-2 h-2 rounded-full ${health?.ok ? 'bg-emerald-400 animate-pulse' : health?.zeroTrustStatus === 'BLOCKED_SSRF' ? 'bg-rose-500' : 'bg-rose-400'}`} />
              <span className={health?.ok ? 'text-emerald-300 font-bold' : 'text-rose-300'}>
                {health?.ok ? `ONLINE (${health.version || 'v0.5+'})` : health?.zeroTrustStatus === 'BLOCKED_SSRF' ? 'SSRF BLOCKED' : 'OFFLINE / DISCONNECTED'}
              </span>
              {health?.ok && (
                <span className="text-white/40 text-[10px]">
                  • {health.latencyMs}ms
                </span>
              )}
              {health?.pinning?.pinnedIp && (
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[9.5px] border border-cyan-500/40 font-bold">
                  DNS PIN: {health.pinning.pinnedIp}
                </span>
              )}
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Connection Bar */}
        <div className="p-3 sm:px-5 bg-black/40 border-b border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1 min-w-[260px]">
            <span className="text-white/50 font-mono text-[11px] whitespace-nowrap">HOST OLLAMA:</span>
            <input
              type="text"
              value={config.host}
              onChange={(e) => setConfig({ ...config, host: e.target.value })}
              placeholder="http://localhost:11434 ou http://192.168.1.X:11434"
              className="flex-1 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-orange-200 font-mono text-xs focus:outline-none focus:border-orange-500/50"
            />
            <button
              onClick={() => handleTestConnection(config.host)}
              disabled={isTesting}
              className="px-3 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-200 border border-orange-500/40 font-mono font-bold flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Test...' : 'Tester'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy('OLLAMA_ORIGINS="*" ollama serve', 'CORS Command')}
              className="px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 font-mono text-[11px] flex items-center gap-1.5 transition-all"
              title="Copier la commande pour activer CORS et autoriser le navigateur"
            >
              <Terminal className="w-3.5 h-3.5 text-orange-400" />
              <span className="hidden md:inline">OLLAMA_ORIGINS="*"</span>
              {copiedKey === 'CORS Command' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 p-2 px-4 sm:px-5 border-b border-white/10 bg-white/[0.02] overflow-x-auto text-xs font-mono">
          {[
            { id: 'models', labelFR: `🗂️ Modèles Locaux (${health?.models?.length || 0})`, labelEN: `🗂️ Local Models (${health?.models?.length || 0})` },
            { id: 'catalog', labelFR: '🚀 Catalogue & 1-Clic Run', labelEN: '🚀 Catalog & 1-Click Run' },
            { id: 'sandbox', labelFR: '🧪 Bac à Sable & Test Live', labelEN: '🧪 Sandbox & Live Test' },
            { id: 'termux_setup', labelFR: '📱 Guide Termux & Android', labelEN: '📱 Termux & Android Guide' },
            { id: 'settings', labelFR: '⚙️ Réglages Inférence', labelEN: '⚙️ Inference Settings' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-2 rounded-xl whitespace-nowrap font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-orange-500/20 text-orange-200 border border-orange-500/40 shadow-sm font-bold'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              {language === 'FR' ? tab.labelFR : tab.labelEN}
            </button>
          ))}
        </div>

        {/* Modal Body / Tab Contents */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          
          {/* TAB 1: LOCAL INSTALLED MODELS */}
          {activeTab === 'models' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20">
                <div className="flex items-start gap-3">
                  <Cpu className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-sm font-bold text-orange-200">
                      {language === 'FR' ? "Modèles Installés sur votre Instance Ollama" : "Installed Models on your Ollama Daemon"}
                    </h3>
                    <p className="text-xs text-white/60 mt-0.5">
                      {health?.ok
                        ? (language === 'FR' ? `${health.models.length} modèles disponibles prêts à l'inférence immédiate.` : `${health.models.length} ready-to-use models detected.`)
                        : (language === 'FR' ? "Aucun démon Ollama détecté en ligne. Démarrez 'ollama serve' ou consultez le guide." : "No local Ollama daemon detected. Start 'ollama serve' or check the guide.")}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleTestConnection()}
                    className="px-3 py-1.5 rounded-xl bg-orange-500/20 hover:bg-orange-500/30 text-orange-200 border border-orange-500/30 text-xs font-mono flex items-center gap-1.5"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                    <span>{language === 'FR' ? "Actualiser la liste" : "Refresh List"}</span>
                  </button>
                </div>
              </div>

              {health?.ok && health.models.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {health.models.map((model) => {
                    const isSelected = config.selectedModel === model.name;
                    const sizeGB = model.size ? (model.size / (1024 * 1024 * 1024)).toFixed(2) + ' GB' : 'Inconnu';
                    return (
                      <div
                        key={model.name}
                        className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'bg-orange-500/15 border-orange-500/60 shadow-[0_0_15px_rgba(249,115,22,0.2)]'
                            : 'bg-white/[0.02] border-white/10 hover:border-white/20'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-sm font-bold text-white flex items-center gap-2">
                              <Box className="w-4 h-4 text-orange-400" />
                              {model.name}
                            </span>
                            {isSelected && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                ACTIF
                              </span>
                            )}
                          </div>

                          <div className="flex flex-wrap gap-2 text-[11px] font-mono text-white/50">
                            <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                              Taille: {sizeGB}
                            </span>
                            {model.details?.family && (
                              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 uppercase">
                                {model.details.family}
                              </span>
                            )}
                            {model.details?.parameter_size && (
                              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-orange-300">
                                {model.details.parameter_size}
                              </span>
                            )}
                            {model.details?.quantization_level && (
                              <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10">
                                {model.details.quantization_level}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-2 border-t border-white/10">
                          <button
                            onClick={() => handleCopy(`ollama run ${model.name}`, `CLI Run ${model.name}`)}
                            className="text-[11px] font-mono text-white/40 hover:text-white flex items-center gap-1"
                          >
                            <Terminal className="w-3 h-3" />
                            <span>ollama run {model.name}</span>
                          </button>

                          <button
                            onClick={() => handleSelectModel(model.name)}
                            className={`px-3 py-1.5 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-1.5 ${
                              isSelected
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 cursor-default'
                                : 'bg-orange-500 hover:bg-orange-600 text-black'
                            }`}
                          >
                            {isSelected ? <Check className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                            <span>{isSelected ? (language === 'FR' ? "Sélectionné" : "Selected") : (language === 'FR' ? "Activer dans le Chat" : "Use in Chat")}</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 rounded-2xl bg-white/[0.01] border border-white/10 text-center space-y-3">
                  <HardDrive className="w-10 h-10 text-white/30 mx-auto" />
                  <h4 className="text-sm font-bold text-white/80">
                    {language === 'FR' ? "Aucun modèle local détecté" : "No local models found"}
                  </h4>
                  <p className="text-xs text-white/50 max-w-md mx-auto">
                    {language === 'FR'
                      ? "Pour installer votre premier modèle, ouvrez votre terminal ou consultez l'onglet Catalogue pour copier les commandes en 1 clic."
                      : "To install your first model, open your terminal or check the Catalog tab for 1-click commands."}
                  </p>
                  <button
                    onClick={() => setActiveTab('catalog')}
                    className="px-4 py-2 rounded-xl bg-orange-500 text-black font-mono font-bold text-xs inline-flex items-center gap-2 shadow-lg"
                  >
                    <span>{language === 'FR' ? "Explorer le Catalogue des Modèles" : "Explore Model Catalog"}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: POPULAR MODELS CATALOG & 1-CLICK COMMANDS */}
          {activeTab === 'catalog' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-500/10 via-amber-500/5 to-transparent border border-orange-500/20 flex items-start gap-3">
                <Sparkles className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-orange-200">
                    {language === 'FR' ? "Catalogue des Modèles Open-Source Recommandés" : "Recommended Open-Source Models Catalog"}
                  </h3>
                  <p className="text-xs text-white/60 mt-0.5">
                    {language === 'FR'
                      ? "Copiez la commande 'ollama run <modèle>' et collez-la dans votre terminal (Termux, Linux, Mac ou Windows) pour l'installer instantanément."
                      : "Copy 'ollama run <model>' and paste into your terminal (Termux, Linux, Mac, or Windows) for instant installation."}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {OLLAMA_POPULAR_MODELS.map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 hover:border-orange-500/40 transition-all flex flex-col justify-between gap-3 group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm font-bold text-white group-hover:text-orange-300 transition-colors">
                          {item.name}
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 border border-white/10 text-white/60">
                          {item.size} • {item.vram}
                        </span>
                      </div>

                      <p className="text-xs text-white/70 leading-relaxed">
                        {item.description[language]}
                      </p>
                    </div>

                    <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 flex items-center justify-between gap-2">
                      <code className="text-[11px] font-mono text-orange-300 truncate">
                        {item.command}
                      </code>
                      <button
                        onClick={() => handleCopy(item.command, item.name)}
                        className="px-2.5 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/40 text-orange-200 text-[10px] font-mono font-bold flex items-center gap-1 flex-shrink-0 transition-all"
                      >
                        {copiedKey === item.name ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedKey === item.name ? 'Copié !' : 'Copier'}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: SANDBOX & LIVE TEST */}
          {activeTab === 'sandbox' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Left controls */}
                <div className="space-y-3 lg:col-span-1">
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
                    <h4 className="text-xs font-mono font-bold text-orange-300 uppercase">
                      {language === 'FR' ? "Paramètres de Test" : "Test Settings"}
                    </h4>

                    <div>
                      <label className="text-[11px] text-white/50 block mb-1">
                        {language === 'FR' ? "Modèle Cible:" : "Target Model:"}
                      </label>
                      <select
                        value={config.selectedModel}
                        onChange={(e) => setConfig({ ...config, selectedModel: e.target.value })}
                        className="w-full p-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white focus:outline-none focus:border-orange-500/50"
                      >
                        {health?.models && health.models.length > 0 ? (
                          health.models.map(m => (
                            <option key={m.name} value={m.name}>{m.name}</option>
                          ))
                        ) : (
                          <option value="llama3.2:3b">llama3.2:3b (Défaut)</option>
                        )}
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] text-white/50 mb-1">
                        <span>Température:</span>
                        <span className="font-mono text-orange-300">{config.temperature}</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1.5"
                        step="0.05"
                        value={config.temperature}
                        onChange={(e) => setConfig({ ...config, temperature: parseFloat(e.target.value) })}
                        className="w-full accent-orange-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] text-white/50 block mb-1">
                        Context Window (num_ctx):
                      </label>
                      <input
                        type="number"
                        value={config.numCtx}
                        onChange={(e) => setConfig({ ...config, numCtx: parseInt(e.target.value) || 2048 })}
                        className="w-full p-2 rounded-xl bg-black/60 border border-white/10 text-xs font-mono text-white"
                      />
                    </div>
                  </div>

                  {generationStats.latencyMs && (
                    <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20 font-mono text-xs space-y-1.5">
                      <div className="text-[11px] text-orange-300 font-bold">⚡ TÉLÉMÉTRIE D'INFÉRENCE</div>
                      <div className="flex justify-between text-white/70">
                        <span>Latence globale:</span>
                        <span className="font-bold text-white">{generationStats.latencyMs} ms</span>
                      </div>
                      <div className="flex justify-between text-white/70">
                        <span>Jetons générés:</span>
                        <span className="font-bold text-white">{generationStats.evalCount} tok</span>
                      </div>
                      {generationStats.tokensPerSec && (
                        <div className="flex justify-between text-white/70">
                          <span>Débit estimé:</span>
                          <span className="font-bold text-emerald-400">{generationStats.tokensPerSec} tok/s</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Right interactive area */}
                <div className="space-y-3 lg:col-span-2 flex flex-col">
                  <div>
                    <label className="text-[11px] font-mono text-white/50 block mb-1">
                      PROMPT DE TEST:
                    </label>
                    <textarea
                      rows={3}
                      value={testPrompt}
                      onChange={(e) => setTestPrompt(e.target.value)}
                      placeholder="Saisissez une question ou une instruction..."
                      className="w-full p-3 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-white focus:outline-none focus:border-orange-500/50 resize-none font-sans"
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-[11px] text-white/40 font-mono">
                      {health?.ok ? "Prêt pour inférence directe" : "Mode prévisualisation / simulation active"}
                    </span>
                    <button
                      onClick={handleRunSandbox}
                      disabled={isGenerating}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-black font-mono font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
                    >
                      <Play className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : 'fill-current'}`} />
                      <span>{isGenerating ? 'Génération...' : 'Exécuter le Test'}</span>
                    </button>
                  </div>

                  <div className="flex-1 min-h-[220px] p-4 rounded-2xl bg-[#070302] border border-white/10 font-mono text-xs text-white/90 overflow-y-auto space-y-2">
                    <div className="flex items-center justify-between text-[10px] text-white/40 pb-2 border-b border-white/10">
                      <span>RÉSULTAT DU FLUX (STREAMING):</span>
                      {testOutput && (
                        <button
                          onClick={() => handleCopy(testOutput, 'Sandbox Output')}
                          className="hover:text-orange-200 flex items-center gap-1"
                        >
                          <Copy className="w-3 h-3" />
                          <span>Copier</span>
                        </button>
                      )}
                    </div>
                    {testOutput ? (
                      <div className="whitespace-pre-wrap leading-relaxed">
                        {testOutput}
                      </div>
                    ) : (
                      <div className="text-white/30 italic">
                        Le flux de réponse du modèle Ollama s'affichera ici en temps réel...
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: TERMUX & ANDROID SETUP GUIDE */}
          {activeTab === 'termux_setup' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-start gap-3">
                <Terminal className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-orange-200">
                    {language === 'FR' ? "Guide de Déploiement Ollama sur Android / Termux" : "Ollama on Android / Termux Deployment Guide"}
                  </h3>
                  <p className="text-xs text-white/60 mt-0.5 leading-relaxed">
                    {language === 'FR'
                      ? "Faites tourner des LLMs locaux directement sur votre smartphone Android via Termux et proot-distro Ubuntu, ou connectez votre application web à un serveur Ollama local sur le même réseau Wi-Fi."
                      : "Run local LLMs on Android via Termux + proot-distro Ubuntu, or bridge to your local LAN Ollama daemon over Wi-Fi."}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {[
                  {
                    step: "1",
                    title: language === 'FR' ? "Préparation de l'environnement Termux" : "Termux Environment Setup",
                    desc: language === 'FR' ? "Installez proot-distro et préparez un conteneur Ubuntu complet sur Android :" : "Install proot-distro and prepare an Ubuntu container on Android:",
                    cmd: "pkg update -y && pkg install proot-distro git curl -y && proot-distro install ubuntu && proot-distro login ubuntu"
                  },
                  {
                    step: "2",
                    title: language === 'FR' ? "Installation d'Ollama dans le conteneur" : "Install Ollama in Container",
                    desc: language === 'FR' ? "Téléchargez et installez les binaires ARM64 officiels d'Ollama :" : "Download and install official ARM64 Ollama binaries:",
                    cmd: "curl -fsSL https://ollama.com/install.sh | sh"
                  },
                  {
                    step: "3",
                    title: language === 'FR' ? "Lancement du serveur avec CORS activé" : "Start Server with CORS Enabled",
                    desc: language === 'FR' ? "Autorisez les requêtes du navigateur en démarrant le démon :" : "Allow browser origins by starting the Ollama daemon:",
                    cmd: "export OLLAMA_ORIGINS=\"*\"\nexport OLLAMA_HOST=\"0.0.0.0:11434\"\nollama serve"
                  },
                  {
                    step: "4",
                    title: language === 'FR' ? "Téléchargement d'un modèle ultra-léger pour mobile" : "Pull Lightweight Mobile Model",
                    desc: language === 'FR' ? "Dans un second terminal Termux, téléchargez Llama 3.2 (3B) ou Qwen 2.5 (1.5B) :" : "In a second terminal, pull lightweight models:",
                    cmd: "ollama run llama3.2:3b"
                  }
                ].map((item) => (
                  <div key={item.step} className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-orange-500 text-black font-mono font-bold text-xs flex items-center justify-center">
                        {item.step}
                      </span>
                      <h4 className="text-xs font-bold text-white font-mono">{item.title}</h4>
                    </div>
                    <p className="text-xs text-white/60">{item.desc}</p>
                    <div className="p-2.5 rounded-xl bg-black/60 border border-white/10 flex items-center justify-between gap-2">
                      <code className="text-[11px] font-mono text-orange-300 whitespace-pre-wrap break-all">
                        {item.cmd}
                      </code>
                      <button
                        onClick={() => handleCopy(item.cmd, `Étape ${item.step}`)}
                        className="px-2.5 py-1 rounded-lg bg-orange-500/20 hover:bg-orange-500/40 text-orange-200 text-[10px] font-mono flex items-center gap-1 flex-shrink-0"
                      >
                        {copiedKey === `Étape ${item.step}` ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copier</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: ADVANCED INFERENCE SETTINGS */}
          {activeTab === 'settings' && (
            <div className="space-y-4 max-w-2xl">
              <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/10 space-y-4">
                <h4 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-orange-400" />
                  <span>{language === 'FR' ? "Configuration Générale Ollama" : "General Ollama Configuration"}</span>
                </h4>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-white/60 block mb-1 font-mono">
                      URL de l'hôte Ollama (Host Endpoint):
                    </label>
                    <input
                      type="text"
                      value={config.host}
                      onChange={(e) => setConfig({ ...config, host: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono focus:border-orange-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-white/60 block mb-1 font-mono">
                      Modèle par Défaut (Default Model Tag):
                    </label>
                    <input
                      type="text"
                      value={config.selectedModel}
                      onChange={(e) => setConfig({ ...config, selectedModel: e.target.value })}
                      placeholder="llama3.2:3b"
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono focus:border-orange-500/50"
                    />
                  </div>

                  <div>
                    <label className="text-white/60 block mb-1 font-mono">
                      Prompt Système par Défaut:
                    </label>
                    <textarea
                      rows={3}
                      value={config.systemPrompt}
                      onChange={(e) => setConfig({ ...config, systemPrompt: e.target.value })}
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-white/60 block mb-1 font-mono">
                        Keep Alive Duration:
                      </label>
                      <input
                        type="text"
                        value={config.keepAlive}
                        onChange={(e) => setConfig({ ...config, keepAlive: e.target.value })}
                        placeholder="5m"
                        className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-white/60 block mb-1 font-mono">
                        Context Window (num_ctx):
                      </label>
                      <input
                        type="number"
                        value={config.numCtx}
                        onChange={(e) => setConfig({ ...config, numCtx: parseInt(e.target.value) || 4096 })}
                        className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex justify-end">
                  <button
                    onClick={() => handleSaveConfig(config)}
                    className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-black font-mono font-bold text-xs flex items-center gap-2 shadow-lg"
                  >
                    <Check className="w-4 h-4" />
                    <span>{language === 'FR' ? "Enregistrer les Réglages" : "Save Settings"}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Bar */}
        <div className="p-4 border-t border-white/10 bg-black/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-white/50">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>
              {language === 'FR'
                ? "Inférence 100% Locale & Privée • Zéro fuite de données vers le Cloud"
                : "100% Local & Private Inference • Zero data leaks to Cloud"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onSelectModelForChat('ollama-local', config.selectedModel);
                onClose();
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-black font-mono font-bold text-xs flex items-center gap-2 shadow-lg transition-all"
            >
              <span>{language === 'FR' ? `Utiliser ${config.selectedModel || 'Ollama'} dans le Chat` : `Use ${config.selectedModel || 'Ollama'} in Chat`}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
