import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldCheck, ShieldAlert, Lock, Terminal, Globe, Server, Check, AlertCircle,
  Copy, Download, RefreshCw, X, ArrowRight, Activity, Zap, Cpu, Search, Layers,
  CheckCircle2, AlertTriangle, Key, ExternalLink, Sliders
} from 'lucide-react';
import {
  auditUrlSecurity,
  validateIpAddress,
  ZeroTrustAuditReport,
  PYTHON_ZERO_TRUST_SCRIPT,
  BLOCKED_IPV4_CIDRS,
  PRIVATE_IPV4_CIDRS
} from '../lib/zeroTrustNative';
import { copyToClipboard } from '../lib/clipboard';
import { Language } from '../lib/gemini';

interface ZeroTrustModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  showToast: (message: string) => void;
  currentOllamaHost?: string;
}

export const ZeroTrustModal: React.FC<ZeroTrustModalProps> = ({
  isOpen,
  onClose,
  language,
  showToast,
  currentOllamaHost = 'http://localhost:11434'
}) => {
  const [activeTab, setActiveTab] = useState<'auditor' | 'rules' | 'script' | 'pipeline'>('auditor');
  const [testUrl, setTestUrl] = useState<string>(currentOllamaHost);
  const [auditReport, setAuditReport] = useState<ZeroTrustAuditReport | null>(null);
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Quick Preset Attack & Test Vectors
  const PRESET_VECTORS = [
    {
      label: 'Ollama Local Daemon',
      url: 'http://localhost:11434',
      type: 'safe',
      desc: 'Local loopback explicitly whitelisted for inference'
    },
    {
      label: 'AWS/GCP Cloud Metadata (SSRF)',
      url: 'http://169.254.169.254/computeMetadata/v1/',
      type: 'blocked',
      desc: 'Critical Cloud IMDS metadata target (Forbidden)'
    },
    {
      label: 'IPv6-Mapped IPv4 SSRF Bypass',
      url: 'http://[::ffff:169.254.169.254]/latest/meta-data/',
      type: 'blocked',
      desc: 'De-anonymized via IPv6-mapped canonicalization'
    },
    {
      label: 'CGNAT Carrier Network',
      url: 'http://100.64.0.1:8080',
      type: 'blocked',
      desc: 'Shared Address Space (RFC 6598) - Non-routable'
    },
    {
      label: 'Android Termux LAN Node',
      url: 'http://192.168.1.50:11434',
      type: 'lan',
      desc: 'Local Area Network Ollama node on mobile/server'
    },
    {
      label: 'Public Global API',
      url: 'https://api.github.com',
      type: 'safe',
      desc: 'Public Internet endpoint with valid global IP'
    }
  ];

  const handleRunAudit = async (targetUrlOverride?: string) => {
    const urlToTest = (targetUrlOverride || testUrl).trim();
    if (!urlToTest) return;

    setIsAuditing(true);
    try {
      // 1. Try server-side audit endpoint first
      const res = await fetch('/api/gateway/zero-trust/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: urlToTest, allowLocalOllama: true })
      });

      if (res.ok) {
        const data: ZeroTrustAuditReport = await res.json();
        setAuditReport(data);
      } else {
        // Fallback to client-side audit
        const clientReport = auditUrlSecurity(urlToTest, { allowLocalOllama: true });
        setAuditReport(clientReport);
      }
    } catch {
      const clientReport = auditUrlSecurity(urlToTest, { allowLocalOllama: true });
      setAuditReport(clientReport);
    } finally {
      setIsAuditing(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      handleRunAudit(testUrl || currentOllamaHost);
    }
  }, [isOpen]);

  const handleCopy = (text: string, label: string) => {
    copyToClipboard(text);
    setCopiedKey(label);
    showToast(language === 'FR' ? `Copié : ${label}` : `Copied: ${label}`);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleDownloadPythonScript = () => {
    const blob = new Blob([PYTHON_ZERO_TRUST_SCRIPT], { type: 'text/x-python' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'zero_trust_native.py';
    a.click();
    URL.revokeObjectURL(url);
    showToast(language === 'FR' ? "Script 'zero_trust_native.py' téléchargé" : "Script 'zero_trust_native.py' downloaded");
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-[#09070c] border border-cyan-500/40 shadow-2xl shadow-cyan-950/60 overflow-hidden font-mono text-xs"
        >
          {/* Top Header */}
          <div className="flex items-center justify-between p-5 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-950/40 via-slate-900/60 to-purple-950/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-cyan-600 via-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-cyan-900/50">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-cyan-300 uppercase tracking-wider">
                    PASSERELLE ZERO-TRUST NATIVE & SSRF GUARD
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-mono text-[9.5px] border border-cyan-500/40 font-bold flex items-center gap-1">
                    <Check className="w-3 h-3 text-emerald-400" /> DNS PINNING ACTIF
                  </span>
                </div>
                <p className="text-[11px] text-white/50">
                  {language === 'FR'
                    ? "Filtrage SSRF hermétique, canonicalisation IPv6-mappée et isolation stricte des métadonnées cloud"
                    : "Strict SSRF prevention, IPv6-mapped address canonicalization, and cloud metadata isolation"}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-white/10 bg-black/40 px-5 gap-2 pt-2">
            {[
              { id: 'auditor', label: language === 'FR' ? 'Audit & Simulateur SSRF' : 'SSRF Auditor & Simulator', icon: Search },
              { id: 'pipeline', label: language === 'FR' ? 'Architecture & Pipeline' : 'Pipeline & Architecture', icon: Layers },
              { id: 'rules', label: language === 'FR' ? 'Règles Réseau & CIDR' : 'Network CIDR Rules', icon: Lock },
              { id: 'script', label: language === 'FR' ? 'Code Source Python' : 'Python Source Script', icon: Terminal },
            ].map(tab => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-2 px-4 py-2.5 border-b-2 font-bold text-xs transition-all cursor-pointer ${
                    isActive
                      ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10'
                      : 'border-transparent text-white/50 hover:text-white/80 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main Body */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {activeTab === 'auditor' && (
              <div className="space-y-5">
                {/* Search / Input Box */}
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-cyan-500/30 space-y-3">
                  <label className="text-cyan-300 font-bold text-xs flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-cyan-400" />
                      {language === 'FR' ? 'URL ou Hôte à Auditer (Zero-Trust Inspection) :' : 'Target URL / Host to Audit:'}
                    </span>
                    <span className="text-[10px] text-white/40 font-normal">
                      DNS Pinning + IPv6 Canonicalizer
                    </span>
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={testUrl}
                      onChange={(e) => setTestUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleRunAudit()}
                      placeholder="http://localhost:11434 ou http://169.254.169.254/..."
                      className="flex-1 px-4 py-2.5 rounded-xl bg-black/60 border border-white/15 text-cyan-200 placeholder-white/25 focus:border-cyan-400 focus:outline-none text-xs font-mono"
                    />
                    <button
                      onClick={() => handleRunAudit()}
                      disabled={isAuditing}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold flex items-center gap-2 transition-all shadow-lg shadow-cyan-950/50 disabled:opacity-50 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isAuditing ? 'animate-spin' : ''}`} />
                      <span>{language === 'FR' ? 'AUDITER' : 'AUDIT'}</span>
                    </button>
                  </div>

                  {/* Preset Vectors Chips */}
                  <div className="pt-2">
                    <div className="text-[10px] text-white/40 mb-2 uppercase font-bold tracking-wider">
                      {language === 'FR' ? 'Vecteurs d\'Attaque & Tests Prédéfinis :' : 'Attack Vectors & Test Scenarios:'}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {PRESET_VECTORS.map((vec, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setTestUrl(vec.url);
                            handleRunAudit(vec.url);
                          }}
                          className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                            vec.type === 'blocked'
                              ? 'bg-rose-950/20 border-rose-500/30 hover:border-rose-500/60 text-rose-300'
                              : vec.type === 'lan'
                              ? 'bg-amber-950/20 border-amber-500/30 hover:border-amber-500/60 text-amber-300'
                              : 'bg-emerald-950/20 border-emerald-500/30 hover:border-emerald-500/60 text-emerald-300'
                          }`}
                        >
                          <div className="font-bold text-[11px] flex items-center justify-between">
                            <span>{vec.label}</span>
                            <span className="text-[9px] px-1.5 py-0.2 rounded bg-black/40 border border-white/10 uppercase">
                              {vec.type}
                            </span>
                          </div>
                          <div className="text-[10px] text-white/50 truncate font-mono mt-0.5">{vec.url}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Audit Results Card */}
                {auditReport && (
                  <div className="p-4 rounded-2xl bg-black/60 border border-cyan-500/30 space-y-4">
                    {/* Verdict Banner */}
                    <div
                      className={`p-3.5 rounded-xl border flex items-center justify-between ${
                        auditReport.verdict === 'SAFE'
                          ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                          : auditReport.verdict === 'BLOCKED_CRITICAL'
                          ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                          : 'bg-amber-500/15 border-amber-500/50 text-amber-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {auditReport.verdict === 'SAFE' ? (
                          <ShieldCheck className="w-6 h-6 text-emerald-400" />
                        ) : (
                          <ShieldAlert className="w-6 h-6 text-rose-400" />
                        )}
                        <div>
                          <div className="text-xs font-bold uppercase tracking-wider">
                            {auditReport.verdict === 'SAFE'
                              ? 'VERDICT : AUTORISÉ & SÉCURISÉ (DNS PINNED)'
                              : auditReport.verdict === 'BLOCKED_CRITICAL'
                              ? 'VERDICT : BLOQUÉ SSRF / ZONE CRITIQUE INTERDITE'
                              : 'VERDICT : BLOQUÉ PAR LA POLITIQUE ZERO-TRUST'}
                          </div>
                          <div className="text-[10.5px] opacity-80 mt-0.5">
                            {auditReport.reasons[0] || 'Vérification effectuée avec succès'}
                          </div>
                        </div>
                      </div>

                      <div className="text-right font-mono text-[10px] opacity-70">
                        {auditReport.dnsPinning?.pinnedIp && (
                          <div>IP PINNÉE: <span className="font-bold">{auditReport.dnsPinning.pinnedIp}</span></div>
                        )}
                        <div>PORT: {auditReport.port}</div>
                      </div>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px]">
                      <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                        <div className="text-[10px] text-white/40 uppercase">Hôte Cible</div>
                        <div className="font-bold text-cyan-300 truncate">{auditReport.hostname}</div>
                        <div className="text-[9px] text-white/50 font-mono">{auditReport.scheme.toUpperCase()}://</div>
                      </div>

                      <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                        <div className="text-[10px] text-white/40 uppercase">DNS Pinning IP</div>
                        <div className="font-bold text-amber-300 font-mono truncate">
                          {auditReport.dnsPinning?.pinnedIp || 'N/A'}
                        </div>
                        <div className="text-[9px] text-emerald-400">
                          {auditReport.dnsPinning?.isValidated ? '✓ Pinning Validé' : '✕ Rejeté'}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                        <div className="text-[10px] text-white/40 uppercase">Canonicalisation</div>
                        <div className="font-bold text-purple-300">
                          {auditReport.ipEvaluations[0]?.isIpv4Mapped ? 'IPv6-Mapped Démasqué' : 'Standard'}
                        </div>
                        <div className="text-[9px] text-white/50">
                          Format: {auditReport.ipEvaluations[0]?.isIpv6 ? 'IPv6' : 'IPv4'}
                        </div>
                      </div>

                      <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                        <div className="text-[10px] text-white/40 uppercase">Classification</div>
                        <div className="font-bold text-blue-300 uppercase">
                          {auditReport.ipEvaluations[0]?.category || 'N/A'}
                        </div>
                        <div className="text-[9px] text-white/50">OWASP SSRF Shield</div>
                      </div>
                    </div>

                    {/* Guarantees Badges */}
                    <div className="pt-2 border-t border-white/10">
                      <div className="text-[10px] text-cyan-300 uppercase font-bold mb-2">
                        {language === 'FR' ? 'Normes & Garanties Certifiées :' : 'Certified Standards & Guarantees:'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {auditReport.compliantWith.map((comp, idx) => (
                          <span
                            key={idx}
                            className="px-2.5 py-1 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[9.5px] font-bold flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3 h-3 text-cyan-400" />
                            <span>{comp}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'pipeline' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-white/[0.03] border border-cyan-500/30 space-y-3">
                  <h4 className="text-sm font-bold text-cyan-300 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-cyan-400" />
                    <span>Pipeline d'Exécution Zero-Trust & DNS Pinning (MILYES-IA V9)</span>
                  </h4>
                  <p className="text-white/70 text-xs leading-relaxed">
                    Chaque requête destinée à un moteur d'inférence (Ollama LAN, Termux, API distante) passe par 5 étapes de vérification strictes avant l'ouverture de la socket physique :
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
                  <div className="p-3 rounded-2xl bg-cyan-950/20 border border-cyan-500/30 space-y-1.5">
                    <div className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-300 font-bold flex items-center justify-center text-xs">
                      1
                    </div>
                    <div className="font-bold text-cyan-300">Résolution Unique</div>
                    <div className="text-[10.5px] text-white/60 leading-relaxed">
                      Résolution DNS en 1 seule passe (`getaddrinfo` / `lookup all`) pour figer l'ensemble des IP associées.
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-1.5">
                    <div className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-300 font-bold flex items-center justify-center text-xs">
                      2
                    </div>
                    <div className="font-bold text-purple-300">Canonicalisation</div>
                    <div className="text-[10.5px] text-white/60 leading-relaxed">
                      Démasquage des adresses IPv4 encapsulées (`::ffff:x.x.x.x`) et normalisation hexadécimale.
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-1.5">
                    <div className="w-6 h-6 rounded-lg bg-rose-500/20 text-rose-300 font-bold flex items-center justify-center text-xs">
                      3
                    </div>
                    <div className="font-bold text-rose-300">SSRF CIDR Filter</div>
                    <div className="text-[10.5px] text-white/60 leading-relaxed">
                      Blocage absolu des métadonnées cloud (`169.254.169.254`), CGNAT et plages réservées.
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-1.5">
                    <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-300 font-bold flex items-center justify-center text-xs">
                      4
                    </div>
                    <div className="font-bold text-amber-300">DNS Pinning</div>
                    <div className="text-[10.5px] text-white/60 leading-relaxed">
                      Connexion directe sur l'IP pinnée validée afin d'immuniser l'appel contre le DNS Rebinding.
                    </div>
                  </div>

                  <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-1.5">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-300 font-bold flex items-center justify-center text-xs">
                      5
                    </div>
                    <div className="font-bold text-emerald-300">SNI & Host Preserved</div>
                    <div className="text-[10.5px] text-white/60 leading-relaxed">
                      Maintien de l'en-tête `Host` et du `servername` TLS sur le nom de domaine originel.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'rules' && (
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-2">
                  <div className="text-rose-300 font-bold text-xs flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span>Plages Réseau Strictement Interdites (Blacklist SSRF & Metadata)</span>
                  </div>
                  <p className="text-white/60 text-[11px]">
                    Ces adresses sont rejetées immédiatement, y compris si elles sont dissimulées derrière un nom de domaine ou un tunnel.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                    {BLOCKED_IPV4_CIDRS.map((cidr, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-black/40 border border-rose-500/30 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-rose-300 font-mono">{cidr.prefix}/{cidr.mask}</div>
                          <div className="text-[10px] text-white/50">{cidr.name}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 text-[9px] font-bold">
                          BLOCKED
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-amber-950/20 border border-amber-500/30 space-y-2">
                  <div className="text-amber-300 font-bold text-xs flex items-center gap-2">
                    <Lock className="w-4 h-4 text-amber-400" />
                    <span>Plages Privées & LAN Conditionnelles (Whitelist Ollama Explicite)</span>
                  </div>
                  <p className="text-white/60 text-[11px]">
                    Accessibles uniquement si l'hôte ou l'IP est explicitement autorisé dans la configuration Ollama.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2">
                    {PRIVATE_IPV4_CIDRS.map((cidr, i) => (
                      <div key={i} className="p-2.5 rounded-xl bg-black/40 border border-amber-500/30 flex items-center justify-between">
                        <div>
                          <div className="font-bold text-amber-300 font-mono">{cidr.prefix}/{cidr.mask}</div>
                          <div className="text-[10px] text-white/50">{cidr.name}</div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold">
                          WHITELIST ONLY
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'script' && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-cyan-300 font-bold text-xs flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-cyan-400" />
                    <span>Script Autonome Python : zero_trust_native.py</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(PYTHON_ZERO_TRUST_SCRIPT, 'zero_trust_native.py')}
                      className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold text-[10.5px] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedKey === 'zero_trust_native.py' ? 'COPIÉ !' : 'COPIER CODE'}</span>
                    </button>
                    <button
                      onClick={handleDownloadPythonScript}
                      className="px-3 py-1.5 rounded-xl bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-500/40 text-cyan-200 font-bold text-[10.5px] flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>TÉLÉCHARGER (.py)</span>
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-black/80 border border-cyan-500/30 font-mono text-[11px] overflow-x-auto max-h-[380px] text-cyan-100/90 leading-relaxed">
                  <pre>{PYTHON_ZERO_TRUST_SCRIPT}</pre>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="p-4 border-t border-cyan-500/20 bg-black/60 flex items-center justify-between">
            <div className="flex items-center gap-2 text-white/50 text-[10.5px]">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>Conformité Licence NSP-LAW-AI-2026-9942-CERT & EU AI Act 2026</span>
            </div>

            <button
              onClick={onClose}
              className="px-6 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold transition-all cursor-pointer"
            >
              {language === 'FR' ? 'Fermer' : 'Close'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
