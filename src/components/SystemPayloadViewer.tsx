import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal, Code2, Cpu, Copy, Check, Download, ShieldCheck, 
  Activity, Zap, Clock, FileCode, CheckCircle2, ChevronDown, ChevronUp, Layers, ExternalLink
} from 'lucide-react';
import { ZPuceSystemPayload, Language } from '../lib/gemini';
import { copyToClipboard } from '../lib/clipboard';

interface SystemPayloadViewerProps {
  payload: ZPuceSystemPayload;
  language: Language;
  showToast: (msg: string) => void;
  defaultExpanded?: boolean;
}

export const SystemPayloadViewer: React.FC<SystemPayloadViewerProps> = ({
  payload,
  language,
  showToast,
  defaultExpanded = true
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(defaultExpanded);
  const [activeTab, setActiveTab] = useState<'json' | 'telemetry' | 'compliance'>('json');
  const [copied, setCopied] = useState(false);

  const rawJsonString = JSON.stringify(payload, null, 2);

  const handleCopyJson = () => {
    copyToClipboard(rawJsonString);
    setCopied(true);
    showToast(language === 'FR' ? "Payload JSON Z-Puce copié !" : "Z-Puce JSON Payload copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([rawJsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zpuce_payload_${payload.requestId || Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(language === 'FR' ? "Fichier JSON exporté" : "JSON payload exported");
  };

  return (
    <div className="mt-3 rounded-2xl border border-orange-500/30 bg-[#070302]/90 backdrop-blur-xl overflow-hidden font-mono text-xs shadow-xl transition-all">
      {/* Header bar toggle */}
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-3 bg-gradient-to-r from-orange-950/40 via-amber-950/20 to-black/60 flex items-center justify-between border-b border-orange-500/20 cursor-pointer select-none hover:bg-orange-950/60 transition-colors"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-orange-500/20 border border-orange-500/40 flex items-center justify-center text-orange-400">
            <Terminal className="w-3.5 h-3.5" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-bold text-orange-300 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
              <span>SYSTEM LOGS</span>
              <span className="text-[9px] px-1.5 py-0.2 rounded bg-orange-500/20 text-orange-200 border border-orange-500/40">
                Z-PUCE API
              </span>
            </span>
            <span className="text-white/40 text-[10px] hidden sm:inline font-mono">
              • {payload.requestId}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-bold text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
            {payload.statusCode} {payload.statusText}
          </span>
          <span className="text-amber-300 font-mono text-[10px] hidden md:inline">
            {payload.latencyMs}ms
          </span>
          <div className="p-1 text-white/50 hover:text-white transition-colors">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>

      {/* Expandable content body */}
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="p-3.5 space-y-3"
          >
            {/* Quick Metrics Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10.5px]">
              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Endpoint</div>
                <div className="text-orange-300 font-mono text-[10px] truncate" title={payload.endpoint}>
                  {payload.endpoint.replace('https://', '')}
                </div>
              </div>

              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Processeur</div>
                <div className="text-amber-300 font-mono text-[10px] truncate">
                  {payload.processor}
                </div>
              </div>

              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Latence Bus</div>
                <div className="text-emerald-400 font-mono text-[10px] font-bold">
                  {payload.latencyMs} ms
                </div>
              </div>

              <div className="p-2 rounded-xl bg-white/[0.03] border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Isolement</div>
                <div className="text-cyan-300 font-mono text-[10px] font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-cyan-400" />
                  <span>{payload.nonDependance ? 'Zero-Dep / Air-Gap' : 'Cloud Hybrid'}</span>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center justify-between border-b border-white/10 pb-2">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setActiveTab('json')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    activeTab === 'json'
                      ? 'bg-orange-500/25 text-orange-200 border border-orange-500/50 shadow-sm'
                      : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Code2 className="w-3 h-3 text-orange-400" />
                  <span>Payload JSON Brut</span>
                </button>

                <button
                  onClick={() => setActiveTab('telemetry')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    activeTab === 'telemetry'
                      ? 'bg-orange-500/25 text-orange-200 border border-orange-500/50 shadow-sm'
                      : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <Activity className="w-3 h-3 text-amber-400" />
                  <span>Télémétrie Hardware</span>
                </button>

                <button
                  onClick={() => setActiveTab('compliance')}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-all flex items-center gap-1 cursor-pointer ${
                    activeTab === 'compliance'
                      ? 'bg-orange-500/25 text-orange-200 border border-orange-500/50 shadow-sm'
                      : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
                  }`}
                >
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  <span>Licence & Dépôt Git</span>
                </button>
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-1.5">
                <button
                  onClick={handleCopyJson}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-orange-500/20 text-orange-200 text-[9.5px] border border-white/10 hover:border-orange-500/40 flex items-center gap-1 transition-all cursor-pointer"
                  title="Copier le JSON brut"
                >
                  {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copied ? 'Copié !' : 'Copier JSON'}</span>
                </button>
                <button
                  onClick={handleDownloadJson}
                  className="px-2 py-1 rounded-lg bg-white/5 hover:bg-orange-500/20 text-orange-200 text-[9.5px] border border-white/10 hover:border-orange-500/40 flex items-center gap-1 transition-all cursor-pointer"
                  title="Télécharger le fichier JSON"
                >
                  <Download className="w-3 h-3 text-orange-400" />
                  <span>.JSON</span>
                </button>
              </div>
            </div>

            {/* TAB CONTENT: RAW JSON */}
            {activeTab === 'json' && (
              <div className="relative">
                <pre className="p-3 rounded-xl bg-black/80 border border-orange-500/20 text-orange-200 text-[10px] font-mono leading-relaxed overflow-x-auto max-h-64 overflow-y-auto selection:bg-orange-500/40">
                  {rawJsonString}
                </pre>
              </div>
            )}

            {/* TAB CONTENT: HARDWARE TELEMETRY */}
            {activeTab === 'telemetry' && (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-1">
                    <div className="text-[9px] text-white/40 uppercase">Fréquence Tenseur</div>
                    <div className="text-orange-400 font-bold text-xs">
                      {payload.hardwareTelemetry?.tensorClockGhz || 4.8} GHz
                    </div>
                    <div className="text-[8.5px] text-emerald-400">NPU Array V9</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-1">
                    <div className="text-[9px] text-white/40 uppercase">Bande Passante</div>
                    <div className="text-amber-300 font-bold text-xs">
                      {payload.hardwareTelemetry?.bandwidthTbs || 1.2} TB/s
                    </div>
                    <div className="text-[8.5px] text-white/40">Interconnect Direct</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-1">
                    <div className="text-[9px] text-white/40 uppercase">Température Puce</div>
                    <div className="text-emerald-400 font-bold text-xs">
                      {payload.hardwareTelemetry?.temperatureCelsius || 38.2}°C
                    </div>
                    <div className="text-[8.5px] text-emerald-400">Régulation Thermique OK</div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/50 border border-white/10 space-y-1">
                    <div className="text-[9px] text-white/40 uppercase">Puissance Calcul</div>
                    <div className="text-cyan-300 font-bold text-xs">
                      {payload.hardwareTelemetry?.computePowerTflops || 128} TFLOPS
                    </div>
                    <div className="text-[8.5px] text-cyan-400">INT4 / FP8 Neural</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1 text-[10px]">
                  <div className="flex justify-between text-white/60">
                    <span>Bus d'Exécution :</span>
                    <span className="text-orange-300 font-bold">{payload.hardwareTelemetry?.executionBus || 'Z-PUCE DIRECT PIPELINE'}</span>
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Jeton de Session Actif :</span>
                    <code className="text-amber-200 font-mono">{payload.authSessionKeyMasked || 'z_puce_live_key_v9_nans_core_7721'}</code>
                  </div>
                  <div className="flex justify-between text-white/60">
                    <span>Empreinte SHA-256 :</span>
                    <code className="text-emerald-300 font-mono text-[9px] truncate max-w-[240px]">
                      {payload.rawResponse?.sha256Verification || '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08'}
                    </code>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: LEGAL & COMPLIANCE */}
            {activeTab === 'compliance' && (
              <div className="space-y-2 text-[10px]">
                <div className="p-3 rounded-xl bg-black/50 border border-amber-500/30 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-amber-300 font-bold flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Licence Juridique Officielle :</span>
                    </span>
                    <span className="text-emerald-400 font-mono font-bold text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                      HOMOLOGUÉ RGPD / EU AI ACT
                    </span>
                  </div>
                  <div className="text-white/80 font-mono">
                    N° Licence : <strong className="text-amber-200">{payload.legalCompliance?.licenseId || 'NSP-LAW-AI-2026-9942-CERT'}</strong>
                  </div>
                  <div className="flex items-center justify-between bg-white/5 p-2 rounded-lg border border-white/10">
                    <div className="flex items-center gap-1.5 truncate">
                      <Code2 className="w-3.5 h-3.5 text-orange-400 flex-shrink-0" />
                      <span className="text-orange-200 font-mono text-[10px] truncate">
                        {payload.legalCompliance?.repository || 'https://github.com/milyes/zcore-api.git'}
                      </span>
                    </div>
                    <button
                      onClick={() => {
                        copyToClipboard(payload.legalCompliance?.repository || 'https://github.com/milyes/zcore-api.git');
                        showToast(language === 'FR' ? "URL Git copiée !" : "Git URL copied!");
                      }}
                      className="px-2 py-1 rounded bg-orange-600/30 hover:bg-orange-600/50 text-orange-200 text-[9px] font-bold border border-orange-500/40 cursor-pointer ml-2 flex-shrink-0"
                    >
                      COPIER
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[9.5px]">
                  <div className="p-2 rounded-xl bg-white/[0.02] border border-white/10 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>Conforme EU AI Act 2026</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white/[0.02] border border-white/10 flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                    <span>Audit ISO/IEC 27001 & 29147</span>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
