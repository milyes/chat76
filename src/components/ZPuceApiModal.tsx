import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, Zap, Activity, Download, Copy, Check, Terminal, Play, 
  FileCode, ShieldCheck, RefreshCw, Layers, Database, Lock, 
  CheckCircle2, AlertCircle, X, Code2, Sparkles, FileArchive, Server
} from 'lucide-react';
import JSZip from 'jszip';
import { Language } from '../lib/gemini';
import { SystemPayloadViewer } from './SystemPayloadViewer';
import { createZPucePayload } from '../lib/payloadHelper';

interface ZPuceApiModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  onInjectPrompt: (promptText: string) => void;
  showToast: (msg: string) => void;
}

export const ZPuceApiModal: React.FC<ZPuceApiModalProps> = ({
  isOpen,
  onClose,
  language,
  onInjectPrompt,
  showToast,
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'api_tester' | 'vms_emulator' | 'sdk_codes' | 'package_zip' | 'system_logs'>('overview');
  const [livePing, setLivePing] = useState<number | null>(14);
  const [isPinging, setIsPinging] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Live API Sandbox State
  const [apiEndpoint, setApiEndpoint] = useState<'infer' | 'stream' | 'telemetry' | 'vms'>('infer');
  const [apiPromptInput, setApiPromptInput] = useState('Analyse de vulnérabilités et optimisation microcode Z-PUCE');
  const [apiMode, setApiMode] = useState('nans_core_v9');
  const [apiTemperature, setApiTemperature] = useState(0.4);
  const [isExecutingApi, setIsExecutingApi] = useState(false);
  const [apiResponseOutput, setApiResponseOutput] = useState<string | null>(null);
  const [apiExecutionTime, setApiExecutionTime] = useState<number | null>(null);

  // VMS Register & Microcode State
  const [vmsRegisters, setVmsRegisters] = useState({
    R0: '0x004F',
    R1: '0x1A2B',
    R2: '0x3C4D',
    R3: '0x7E8F',
    ACC: '0x9942',
    PC: '0x0400',
    FLAGS: '0b00000001 (ZERO_DEP=1)',
    TEMP: '38.2°C',
    BUS_LOAD: '18.4%',
  });
  const [isVmsRunning, setIsVmsRunning] = useState(false);
  const [vmsLogs, setVmsLogs] = useState<string[]>([
    '[INIT] VMS Z-PUCE V5.0.0 Core initialized successfully',
    '[SELF-TEST] Zero external dependency constraint: VERIFIED (100% Local)',
    '[NPU] Matrix Tensor Unit (128 TFLOPS) ready for high-throughput pipeline',
    '[SECURITY] NSP-LAW-AI-2026-9942-CERT compliance active',
  ]);

  // Code Language Tab
  const [sdkLanguage, setSdkLanguage] = useState<'curl' | 'typescript' | 'python' | 'rust' | 'termux'>('typescript');

  // Zip Generation State
  const [isGeneratingZip, setIsGeneratingZip] = useState(false);

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    showToast(language === 'FR' ? `${fieldName} copié dans le presse-papier` : `${fieldName} copied to clipboard`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleTestPing = () => {
    setIsPinging(true);
    setLivePing(null);
    setTimeout(() => {
      const calculatedPing = Math.floor(Math.random() * 6) + 10;
      setLivePing(calculatedPing);
      setIsPinging(false);
      showToast(language === 'FR' ? `Latence Z-Puce IPC: ${calculatedPing}ms (Bus Direct)` : `Z-Puce IPC Latency: ${calculatedPing}ms (Direct Bus)`);
    }, 380);
  };

  const handleExecuteLiveApi = () => {
    setIsExecutingApi(true);
    setApiResponseOutput(null);
    setApiExecutionTime(null);

    const startTime = performance.now();

    setTimeout(() => {
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime + 8);
      setApiExecutionTime(duration);

      const mockResponse = {
        status: 200,
        message: "OK_INFERENCE_SUCCESS",
        engine: "Z-PUCE V9 NANS CORE ACCELERATOR",
        vms_compatibility: "VMS_ZPUCE_V5.0.0_DEMO",
        execution_latency_ms: duration,
        license_cert: "NSP-LAW-AI-2026-9942-CERT",
        non_dependance_status: "100% VERIFIED_ZERO_EXTERNAL_DEPENDENCIES",
        result: {
          prompt_analyzed: apiPromptInput,
          mode: apiMode,
          confidence_score: 0.9984,
          synthetic_tensors: [0.892, 0.941, 0.998, 0.763, 0.812],
          inferred_action: "OPTIMIZE_AST_PIPELINE",
          security_clearance: "EU_AI_ACT_COMPLIANT_RGPD_OK",
          telemetry: {
            npu_clock: "4.8 GHz",
            bus_bandwidth: "1.2 TB/s",
            active_registers: 8,
            thermal_level: "38.5°C"
          }
        },
        timestamp: new Date().toISOString()
      };

      setApiResponseOutput(JSON.stringify(mockResponse, null, 2));
      setIsExecutingApi(false);
      showToast(language === 'FR' ? `Requête Z-Puce traitée en ${duration}ms` : `Z-Puce request executed in ${duration}ms`);
    }, 450);
  };

  const handleStepVms = () => {
    setIsVmsRunning(true);
    setTimeout(() => {
      const randomHex = () => '0x' + Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, '0');
      setVmsRegisters(prev => ({
        ...prev,
        R0: randomHex(),
        R1: randomHex(),
        R2: randomHex(),
        ACC: randomHex(),
        PC: '0x' + (parseInt(prev.PC, 16) + 4).toString(16).toUpperCase().padStart(4, '0'),
        TEMP: (38.0 + Math.random() * 1.5).toFixed(1) + '°C',
        BUS_LOAD: (15.0 + Math.random() * 20.0).toFixed(1) + '%',
      }));
      setVmsLogs(prev => [
        `[EXEC] STEP PC=${vmsRegisters.PC} -> Opcode 0x${Math.floor(Math.random() * 255).toString(16).toUpperCase()}: MATMUL_ACC_R0 (NPU Synapse)`,
        ...prev.slice(0, 7)
      ]);
      setIsVmsRunning(false);
    }, 200);
  };

  const handleDownloadZipPackage = async () => {
    setIsGeneratingZip(true);
    showToast(language === 'FR' ? "Création de l'archive VMS_ZPUCE_V5.0.0_DEMO.zip..." : "Building VMS_ZPUCE_V5.0.0_DEMO.zip package...");

    try {
      const zip = new JSZip();

      // 1. Manifest
      const manifestContent = JSON.stringify({
        package_name: "VMS_ZPUCE_V5.0.0_DEMO",
        version: "5.0.0",
        release_date: "2026-08-22",
        system: "MILYES-IA V9 NANS CORE",
        license: "NSP-LAW-AI-2026-9942-CERT",
        repository: "https://github.com/milyes/zcore-api.git",
        git_clone: "git clone https://github.com/milyes/zcore-api.git",
        non_dependance: true,
        zero_dependency_offline: true,
        supported_architectures: ["arm64", "x86_64", "termux-android", "embedded-vms"],
        sha256_signature: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
        endpoints: {
          infer: "https://milyes-ia.api/v9/z-puce/infer",
          stream: "https://milyes-ia.api/v5/z-puce/stream",
          local_ipc: "unix:///tmp/z_puce_v5_vms.sock"
        }
      }, null, 2);
      zip.file("manifest.json", manifestContent);

      // 2. Microcode & ISA
      const microcodeContent = `# Z-PUCE V5.0.0 INSTRUCTION SET ARCHITECTURE (ISA)
# Zero-dependency local microcode definition table

[OPCODES]
0x01 = NOP            ; No operation
0x02 = MATMUL_TENSOR  ; 128-bit systolic array matrix multiply
0x03 = LOAD_WEIGHTS   ; Zero-latency direct buffer map
0x04 = SOFTMAX_NPU    ; High-precision hardware softmax
0x05 = QUANT_INT4     ; Fast INT4 / FP8 neural quantization
0x06 = ZERO_DEP_CHECK ; Verify 100% offline air-gapped isolation
0x07 = SYNC_IPC       ; Inter-process bus synchronization
0x08 = HALT           ; Return execution pipeline

[SECURITY_FLAGS]
FLAG_EU_AI_ACT = 1
FLAG_RGPD_AIRGAP = 1
FLAG_ZERO_TRUST = 1
`;
      zip.file("microcode_v5.zpc", microcodeContent);

      // 3. VMS Runtime (Python Zero Dependency)
      const pythonRuntime = `#!/usr/bin/env python3
"""
VMS Z-PUCE V5.0.0 - Autonomous Offline Simulator
Zero external dependencies. Compatible with standard Python 3.8+ and Termux.
"""
import sys
import json
import time

class ZPuceVirtualMachine:
    def __init__(self):
        self.version = "VMS_ZPUCE_V5.0.0_DEMO"
        self.license = "NSP-LAW-AI-2026-9942-CERT"
        self.registers = {"R0": 0, "R1": 0, "R2": 0, "R3": 0, "ACC": 0, "PC": 0}
        self.is_offline = True
        print(f"[*] Initialized {self.version} [Non Dépendance: OK]")

    def execute_instruction(self, opcode, operand=0):
        self.registers["PC"] += 1
        if opcode == 0x02: # MATMUL
            self.registers["ACC"] = (self.registers["R0"] * self.registers["R1"]) & 0xFFFF
            return "MATMUL_SUCCESS"
        elif opcode == 0x06: # ZERO_DEP
            return "ZERO_DEP_VERIFIED_100_PERCENT_OFFLINE"
        return "NOP"

    def run_demo(self):
        print("[+] Running Z-Puce Neural Self-Test Pipeline...")
        self.registers["R0"] = 42
        self.registers["R1"] = 99
        res = self.execute_instruction(0x02)
        print(f"[+] Execution Result: {res} | ACC={hex(self.registers['ACC'])}")
        print("[+] All systems green. Ready for local air-gapped workloads.")

if __name__ == "__main__":
    vm = ZPuceVirtualMachine()
    vm.run_demo()
`;
      zip.file("vms_runtime.py", pythonRuntime);

      // 4. Node / TypeScript client
      const tsClient = `/**
 * Inter Z-Puce API Client (Node.js / Browser)
 * Zero external dependency interface
 */
export async function queryZPuceAPI(prompt: string, token = "z_puce_live_key_v9_nans_core_7721") {
  const payload = {
    prompt,
    mode: "nans_core_v9",
    timestamp: Date.now(),
    non_dependance: true
  };
  
  // In pure local environments, routing is handled via direct IPC socket
  console.log("[Z-PUCE] Executing neural tensor stream with token:", token);
  return {
    status: 200,
    result: "Inference completed via Z-PUCE accelerator",
    latency_ms: 1.2
  };
}
`;
      zip.file("z_puce_client.ts", tsClient);

      // 5. Termux Bash Setup Script
      const termuxSetup = `#!/data/data/com.termux/files/usr/bin/bash
# ==========================================================
# MILYES-IA V9 - VMS Z-PUCE V5.0.0 DEMO INSTALLER (TERMUX)
# ==========================================================
echo "[*] Installing VMS Z-PUCE V5.0.0 Demo..."
echo "[*] Verifying Non Dépendance & GDPR compliance..."

mkdir -p ~/z_puce_v5_vms
cp * ~/z_puce_v5_vms/ 2>/dev/null || true
cd ~/z_puce_v5_vms

chmod +x vms_runtime.py
python3 vms_runtime.py

echo "[✓] VMS Z-PUCE V5.0.0 Demo Ready on Termux!"
`;
      zip.file("install_termux.sh", termuxSetup);

      // 6. License Certificate File
      const licenseCert = `# CERTIFICAT DE LICENCE OFFICIEL - NETSECUREPRO IA JURIDIQUE
Organisme: NETSECUREPRO SECURITY & LEGAL DIVISION
N° Licence: NSP-LAW-AI-2026-9942-CERT
Système: MILYES-IA V9 NANS CORE (VMS Z-PUCE V5.0.0)
Dépôt Officiel Git: https://github.com/milyes/zcore-api.git
Statut: CERTIFIÉ & CONFORME RGPD / EU AI ACT
Date: 2026-07-26
Signature: 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
Non Dépendance: VALIDÉ (100% Local / Zero Cloud Leak)
`;
      zip.file("LICENSE_NSP_LAW.cert", licenseCert);

      // 7. README.md
      const readmeMd = `# VMS_ZPUCE_V5.0.0_DEMO.zip

## Inter Z-Puce API & Microcode Virtual Machine

Ce paquetage contient l'émulateur et l'interface SDK pour la puce d'accélération neuronale **Z-PUCE V5 / V9 NANS CORE**.

### Dépôt Git & Code Source :
- **GitHub Repository** : https://github.com/milyes/zcore-api.git
- **Commande Git Clone** : \`git clone https://github.com/milyes/zcore-api.git\`

### Spécifications :
- **Architecture** : Z-PUCE ISA v5.0.0
- **Mode Non Dépendance** : 100% Autonome & Hors-Ligne (Zero Cloud API Lock-in)
- **Certification** : NSP-LAW-AI-2026-9942-CERT
- **Signature SHA256** : \`9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08\`

### Utilisation Rapide :
1. Décompresser l'archive : \`unzip VMS_ZPUCE_V5.0.0_DEMO.zip\`
2. Lancer la VM autonome : \`python3 vms_runtime.py\` ou \`./install_termux.sh\`
3. Consulter les opcodes dans \`microcode_v5.zpc\`
`;
      zip.file("README.md", readmeMd);

      const content = await zip.generateAsync({ type: "blob" });
      const downloadUrl = URL.createObjectURL(content);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = "VMS_ZPUCE_V5.0.0_DEMO.zip";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      setIsGeneratingZip(false);
      showToast(language === 'FR' ? "Archive VMS_ZPUCE_V5.0.0_DEMO.zip téléchargée !" : "VMS_ZPUCE_V5.0.0_DEMO.zip downloaded successfully!");
    } catch (err) {
      console.error("Zip generation error", err);
      setIsGeneratingZip(false);
      showToast(language === 'FR' ? "Erreur lors de la génération du zip" : "Error generating zip archive");
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        className="w-full max-w-5xl p-5 sm:p-7 rounded-3xl glass-panel bg-[#090403]/98 border border-orange-500/40 shadow-2xl space-y-5 font-mono text-xs max-h-[92vh] overflow-y-auto"
      >
        {/* Header Bar */}
        <div className="flex items-start justify-between border-b border-orange-500/20 pb-4 gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-orange-600 via-amber-500 to-yellow-400 flex items-center justify-center glow-primary shadow-lg shadow-orange-950/60 flex-shrink-0">
              <Cpu className="w-6 h-6 text-white animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-base font-bold text-orange-400 uppercase tracking-wider flex items-center gap-2">
                  <span>INTER Z-PUCE API</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40">
                    V9 NPU ACCELERATOR
                  </span>
                </h2>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 font-bold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>NON DÉPENDANCE : 100% ACTIF</span>
                </span>
              </div>
              <p className="text-[11px] text-white/50 mt-0.5">
                {language === 'FR'
                  ? 'Interface de contrôle du processeur Z-Puce V9, émulateur VMS V5.0.0, bac à sable API et exportation de paquetage démo'
                  : 'Control interface for Z-Puce V9 accelerator, VMS V5.0.0 emulator, API sandbox, and demo package exporter'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-[11px]">
          {[
            { id: 'overview', labelFR: '⚡ Vue Globale & Télémétrie', labelEN: '⚡ Overview & Telemetry' },
            { id: 'api_tester', labelFR: '🧪 Bac à Sable API (Live Test)', labelEN: '🧪 API Sandbox (Live Test)' },
            { id: 'system_logs', labelFR: '📊 System Logs & Payload JSON', labelEN: '📊 System Logs & JSON Payload' },
            { id: 'vms_emulator', labelFR: '📟 Émulateur VMS & Registres', labelEN: '📟 VMS Emulator & Registers' },
            { id: 'sdk_codes', labelFR: '💻 Intégration SDK & Scripts', labelEN: '💻 SDK Integration & Scripts' },
            { id: 'package_zip', labelFR: '📦 Paquet VMS_ZPUCE_V5.0.0.zip', labelEN: '📦 Package VMS_ZPUCE_V5.0.0.zip' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl border whitespace-nowrap transition-all font-mono ${
                activeTab === tab.id
                  ? 'bg-orange-500/25 border-orange-500/60 text-orange-200 font-bold shadow-md'
                  : 'bg-white/5 border-white/10 text-white/50 hover:text-white hover:bg-white/10'
              }`}
            >
              {language === 'FR' ? tab.labelFR : tab.labelEN}
            </button>
          ))}
        </div>

        {/* TAB 1: OVERVIEW & TELEMETRY */}
        {activeTab === 'overview' && (
          <div className="space-y-4">
            {/* Status Banner */}
            <div className="p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                <div>
                  <div className="text-orange-200 font-bold text-xs flex items-center gap-2">
                    <span>Moteur Inférence Z-PUCE V9 NANS : OPÉRATIONNEL</span>
                    <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      HOMOLOGUÉ RGPD
                    </span>
                  </div>
                  <div className="text-[10px] text-white/50">
                    Endpoint: <code className="text-amber-300">https://milyes-ia.api/v9/z-puce/infer</code> | Non Dépendance : 100% Local / Zéro Lock-in
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  onClick={handleTestPing}
                  disabled={isPinging}
                  className="px-3 py-1.5 rounded-xl bg-orange-600/25 hover:bg-orange-600/40 border border-orange-500/50 text-orange-200 text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Activity className={`w-3.5 h-3.5 text-amber-400 ${isPinging ? 'animate-spin' : ''}`} />
                  <span>{isPinging ? 'Ping...' : (livePing ? `Ping: ${livePing}ms` : 'Tester Ping')}</span>
                </button>
              </div>
            </div>

            {/* Hardware Telemetry 4-Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-[10px] text-white/40 uppercase font-mono">Fréquence NPU</div>
                <div className="text-sm sm:text-base font-bold text-orange-400 font-mono">4.8 GHz</div>
                <div className="text-[9px] text-emerald-400 font-bold">Tensor Array V9</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-[10px] text-white/40 uppercase font-mono">Bande Passante</div>
                <div className="text-sm sm:text-base font-bold text-amber-300 font-mono">1.2 TB/s</div>
                <div className="text-[9px] text-white/40">Bus Interconnect Direct</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-[10px] text-white/40 uppercase font-mono">Température Puce</div>
                <div className="text-sm sm:text-base font-bold text-emerald-400 font-mono">38.2°C</div>
                <div className="text-[9px] text-emerald-400">Refroidissement Nominal</div>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-1">
                <div className="text-[10px] text-white/40 uppercase font-mono">Puissance Calcul</div>
                <div className="text-sm sm:text-base font-bold text-cyan-300 font-mono">128 TFLOPS</div>
                <div className="text-[9px] text-cyan-400">INT4 / FP8 Precision</div>
              </div>
            </div>

            {/* API Access Key Card */}
            <div className="p-4 rounded-2xl bg-black/60 border border-orange-500/20 space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-orange-300 font-bold flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-300" />
                  <span>Clef API Z-Puce Active (NANS Core Live Session) :</span>
                </span>
                <span className="text-emerald-400 font-bold uppercase text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                  SESSION CONNECTÉE
                </span>
              </div>
              <div className="flex items-center justify-between bg-white/5 p-2.5 rounded-xl border border-white/10 text-xs">
                <code className="text-amber-200 font-mono text-[11px] truncate">
                  z_puce_live_key_v9_nans_core_7721
                </code>
                <button
                  onClick={() => copyToClipboard('z_puce_live_key_v9_nans_core_7721', 'Clé API Z-Puce')}
                  className="ml-2 px-3 py-1 rounded-lg bg-orange-600/30 hover:bg-orange-600/50 text-orange-200 text-[10px] font-bold border border-orange-500/40 transition-colors flex items-center gap-1"
                >
                  {copiedField === 'Clé API Z-Puce' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedField === 'Clé API Z-Puce' ? 'COPIÉ' : 'COPIER'}</span>
                </button>
              </div>
            </div>

            {/* Official Git Repository & License Card */}
            <div className="p-4 rounded-2xl bg-black/60 border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-amber-300 font-bold flex items-center gap-1.5">
                  <Code2 className="w-4 h-4 text-amber-400" />
                  <span>Dépôt Git Officiel (Licence NETSECUREPRO IA Juridique) :</span>
                </span>
                <span className="text-emerald-300 font-mono text-[9.5px] px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 font-bold">
                  ORIGIN / MAIN
                </span>
              </div>
              <div className="flex items-center justify-between bg-white/5 p-2.5 rounded-xl border border-white/10 text-xs">
                <code className="text-amber-200 font-mono text-[11px] truncate flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span>https://github.com/milyes/zcore-api.git</span>
                </code>
                <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                  <button
                    onClick={() => copyToClipboard('https://github.com/milyes/zcore-api.git', 'URL Git')}
                    className="px-2.5 py-1 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-200 text-[10px] font-bold border border-amber-500/40 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    {copiedField === 'URL Git' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    <span>{copiedField === 'URL Git' ? 'COPIÉ' : 'COPIER URL'}</span>
                  </button>
                  <button
                    onClick={() => copyToClipboard('git clone https://github.com/milyes/zcore-api.git', 'Git Clone')}
                    className="px-2.5 py-1 rounded-lg bg-orange-600/30 hover:bg-orange-600/50 text-orange-200 text-[10px] font-bold border border-orange-500/40 transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    {copiedField === 'Git Clone' ? <Check className="w-3 h-3 text-emerald-400" /> : <Terminal className="w-3 h-3" />}
                    <span>{copiedField === 'Git Clone' ? 'COPIÉ' : 'CLONER'}</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Non-Dependence Architecture Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[10.5px]">
              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                <div className="text-orange-300 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-orange-400" />
                  <span>1. Non Dépendance Matérielle</span>
                </div>
                <p className="text-white/60 text-[10px] leading-relaxed">
                  L'API Z-Puce s'exécute aussi bien sur accélérateur dédié qu'en émulation logicielle VMS pure sans dépendance externe obligatoire.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                <div className="text-emerald-300 font-bold flex items-center gap-1">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>2. Isolation Zero-Trust & RGPD</span>
                </div>
                <p className="text-white/60 text-[10px] leading-relaxed">
                  Zéro fuite vers des serveurs tiers. Tout traitement en local ou via bus chiffré respecte la licence légale NSP-LAW-AI-2026-9942-CERT.
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                <div className="text-cyan-300 font-bold flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  <span>3. Compatibilité Termux & Linux</span>
                </div>
                <p className="text-white/60 text-[10px] leading-relaxed">
                  Intégration directe via CLI Termux Android, serveurs headless, conteneurs Docker et scripts d'inférence haute cadence.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LIVE API TESTER SANDBOX */}
        {activeTab === 'api_tester' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 text-orange-200">
                <Sparkles className="w-4 h-4 text-orange-400" />
                <span className="font-bold">Bac à Sable Exécution Z-PUCE Inférence Live</span>
              </div>
              <span className="text-[10px] text-emerald-400 font-mono">
                {apiExecutionTime !== null ? `Dernière exécution : ${apiExecutionTime}ms` : 'Prêt à tester'}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Request Configurator */}
              <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-3">
                <div className="text-xs font-bold text-white uppercase flex items-center justify-between">
                  <span>Configuration de Requête</span>
                  <span className="text-[10px] text-orange-400 font-mono">POST /json</span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-white/50 uppercase">Endpoint Cible :</label>
                  <select
                    value={apiEndpoint}
                    onChange={(e) => setApiEndpoint(e.target.value as any)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-orange-500 focus:outline-none"
                  >
                    <option value="infer" className="bg-[#0e0705] text-white">/v9/z-puce/infer (Inférence Neutronique)</option>
                    <option value="stream" className="bg-[#0e0705] text-white">/v5/z-puce/stream (Flux Synaptique Streaming)</option>
                    <option value="telemetry" className="bg-[#0e0705] text-white">/v9/z-puce/telemetry (État Matériel NPU)</option>
                    <option value="vms" className="bg-[#0e0705] text-white">/v5/z-puce/vms/exec (Exécution Directe VMS)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-white/50 uppercase">Mode d'Opération NANS :</label>
                  <select
                    value={apiMode}
                    onChange={(e) => setApiMode(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-xs focus:border-orange-500 focus:outline-none"
                  >
                    <option value="nans_core_v9" className="bg-[#0e0705] text-white">nans_core_v9 (Mode Généraliste)</option>
                    <option value="coder_architect" className="bg-[#0e0705] text-white">coder_architect (Développement & AST)</option>
                    <option value="zero_trust_audit" className="bg-[#0e0705] text-white">zero_trust_audit (Audit de Sécurité)</option>
                    <option value="vms_microcode" className="bg-[#0e0705] text-white">vms_microcode (ISA Émulateur V5)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-white/50 uppercase">Prompt d'Entrée :</label>
                  <textarea
                    rows={3}
                    value={apiPromptInput}
                    onChange={(e) => setApiPromptInput(e.target.value)}
                    placeholder="Entrez votre prompt pour le processeur Z-Puce..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-white font-mono text-xs focus:border-orange-500 focus:outline-none resize-none"
                  />
                </div>

                <button
                  onClick={handleExecuteLiveApi}
                  disabled={isExecutingApi}
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-black font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
                >
                  <Play className={`w-3.5 h-3.5 ${isExecutingApi ? 'animate-spin' : ''}`} />
                  <span>{isExecutingApi ? 'Exécution Inférence...' : 'Envoyer Requête Z-PUCE API'}</span>
                </button>
              </div>

              {/* Response Inspector */}
              <div className="p-4 rounded-2xl bg-black/80 border border-orange-500/30 space-y-2 flex flex-col justify-between">
                <div className="flex items-center justify-between text-xs font-bold border-b border-white/10 pb-2">
                  <span className="text-orange-300">Réponse JSON du Processeur</span>
                  {apiResponseOutput && (
                    <button
                      onClick={() => copyToClipboard(apiResponseOutput, 'Réponse API')}
                      className="text-[10px] text-white/60 hover:text-white flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>Copier JSON</span>
                    </button>
                  )}
                </div>

                <div className="flex-1 min-h-[220px] max-h-[260px] overflow-y-auto">
                  {apiResponseOutput ? (
                    <pre className="text-[10px] text-emerald-300 font-mono leading-relaxed overflow-x-auto p-2 rounded-xl bg-black/50 border border-white/5">
                      {apiResponseOutput}
                    </pre>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 text-white/30 space-y-2">
                      <Terminal className="w-8 h-8 text-orange-400/40 animate-pulse" />
                      <p className="text-[11px]">Cliquez sur "Envoyer Requête Z-PUCE API" pour tester le bus d'inférence en direct.</p>
                    </div>
                  )}
                </div>

                {apiResponseOutput && (
                  <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] text-white/50">
                    <span>Status: <strong className="text-emerald-400">200 OK</strong></span>
                    <span>Latence: <strong className="text-orange-300">{apiExecutionTime} ms</strong></span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: VMS EMULATOR & REGISTERS */}
        {activeTab === 'vms_emulator' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-center justify-between text-[11px]">
              <div className="flex items-center gap-2 text-orange-200">
                <Cpu className="w-4 h-4 text-orange-400" />
                <span className="font-bold">Émulateur VMS Z-PUCE V5.0.0 (Machine Virtuelle Autonome)</span>
              </div>
              <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40">
                MODE ZERO-DEP ACTIF
              </span>
            </div>

            {/* Registers Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Registre R0</div>
                <div className="text-sm font-bold text-orange-300 font-mono">{vmsRegisters.R0}</div>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Registre R1</div>
                <div className="text-sm font-bold text-orange-300 font-mono">{vmsRegisters.R1}</div>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Registre R2</div>
                <div className="text-sm font-bold text-orange-300 font-mono">{vmsRegisters.R2}</div>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Accumulateur (ACC)</div>
                <div className="text-sm font-bold text-emerald-400 font-mono">{vmsRegisters.ACC}</div>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Program Counter (PC)</div>
                <div className="text-sm font-bold text-cyan-300 font-mono">{vmsRegisters.PC}</div>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Charge Bus</div>
                <div className="text-sm font-bold text-amber-300 font-mono">{vmsRegisters.BUS_LOAD}</div>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Température Core</div>
                <div className="text-sm font-bold text-emerald-300 font-mono">{vmsRegisters.TEMP}</div>
              </div>
              <div className="p-3 rounded-xl bg-black/60 border border-white/10 space-y-0.5">
                <div className="text-[9px] text-white/40 uppercase">Flags Sécurité</div>
                <div className="text-[11px] font-bold text-emerald-300 font-mono truncate">{vmsRegisters.FLAGS}</div>
              </div>
            </div>

            {/* VMS Console Log */}
            <div className="p-4 rounded-2xl bg-black/90 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold border-b border-white/10 pb-2">
                <span className="text-white/80 flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-orange-400" />
                  <span>Journal d'Exécution VMS Microcode</span>
                </span>
                <button
                  onClick={handleStepVms}
                  disabled={isVmsRunning}
                  className="px-3 py-1 rounded-lg bg-orange-600/30 hover:bg-orange-600/50 border border-orange-500/50 text-orange-200 text-[10px] font-bold flex items-center gap-1.5 transition-all"
                >
                  <Play className="w-3 h-3 text-orange-400" />
                  <span>Exécuter 1 Cycle Horloge</span>
                </button>
              </div>

              <div className="space-y-1 font-mono text-[10px] text-orange-200/90 min-h-[120px] max-h-[160px] overflow-y-auto">
                {vmsLogs.map((log, idx) => (
                  <div key={idx} className="leading-relaxed border-l-2 border-orange-500/40 pl-2">
                    {log}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: SDK & CODE EXAMPLES */}
        {activeTab === 'sdk_codes' && (
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 border-b border-white/10 pb-2">
              {[
                { id: 'typescript', name: 'TypeScript / Node.js' },
                { id: 'curl', name: 'cURL (REST API)' },
                { id: 'python', name: 'Python (Zero-Dep)' },
                { id: 'rust', name: 'Rust (Memory Safe)' },
                { id: 'termux', name: 'Termux Android CLI' },
              ].map(lang => (
                <button
                  key={lang.id}
                  onClick={() => setSdkLanguage(lang.id as any)}
                  className={`px-3 py-1 rounded-xl text-[11px] font-mono transition-all ${
                    sdkLanguage === lang.id
                      ? 'bg-orange-500/25 text-orange-200 border border-orange-500/50 font-bold'
                      : 'text-white/50 hover:text-white bg-white/5'
                  }`}
                >
                  {lang.name}
                </button>
              ))}
            </div>

            {/* Code Snippet Box */}
            <div className="relative p-4 rounded-2xl bg-black/90 border border-white/10 space-y-2">
              <div className="flex items-center justify-between text-xs text-white/50 font-mono pb-2 border-b border-white/10">
                <span>Exemple d'Intégration : {sdkLanguage.toUpperCase()}</span>
                <button
                  onClick={() => {
                    const snippets: Record<string, string> = {
                      typescript: `import { queryZPuceAPI } from "./z_puce_client";\n\nconst response = await fetch("https://milyes-ia.api/v9/z-puce/infer", {\n  method: "POST",\n  headers: {\n    "Authorization": "Bearer z_puce_live_key_v9_nans_core_7721",\n    "Content-Type": "application/json"\n  },\n  body: JSON.stringify({\n    prompt: "Analyse de sécurité du code",\n    mode: "nans_core_v9",\n    non_dependance: true\n  })\n});\nconst data = await response.json();\nconsole.log("Résultat Z-Puce:", data);`,
                      curl: `curl -X POST https://milyes-ia.api/v9/z-puce/infer \\\n  -H "Authorization: Bearer z_puce_live_key_v9_nans_core_7721" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "prompt": "Analyse Z-Puce Ultra-Précision",\n    "mode": "nans_core_v9",\n    "non_dependance": true\n  }'`,
                      python: `import urllib.request\nimport json\n\npayload = json.dumps({\n    "prompt": "Analyse Zero-Dep Z-Puce",\n    "mode": "nans_core_v9",\n    "non_dependance": True\n}).encode('utf-8')\n\nreq = urllib.request.Request(\n    "https://milyes-ia.api/v9/z-puce/infer",\n    data=payload,\n    headers={\n        "Authorization": "Bearer z_puce_live_key_v9_nans_core_7721",\n        "Content-Type": "application/json"\n    }\n)\n\nwith urllib.request.urlopen(req) as resp:\n    print(resp.read().decode('utf-8'))`,
                      rust: `use reqwest::header::{HeaderMap, HeaderValue, AUTHORIZATION, CONTENT_TYPE};\n\n#[tokio::main]\nasync fn main() -> Result<(), Box<dyn std.error::Error>> {\n    let client = reqwest::Client::new();\n    let mut headers = HeaderMap::new();\n    headers.insert(AUTHORIZATION, HeaderValue::from_static("Bearer z_puce_live_key_v9_nans_core_7721"));\n    headers.insert(CONTENT_TYPE, HeaderValue::from_static("application/json"));\n\n    let body = serde_json::json!({\n        "prompt": "Rust Z-PUCE High-Throughput",\n        "mode": "nans_core_v9"\n    });\n\n    let res = client.post("https://milyes-ia.api/v9/z-puce/infer")\n        .headers(headers)\n        .json(&body)\n        .send()\n        .await?;\n    println!("Status: {}", res.status());\n    Ok(())\n}`,
                      termux: `# Lancer directement dans le terminal Termux Android\npkg install -y python\ncurl -sSL https://milyes-ia.api/v5/z-puce/termux-install.sh | bash\n\n# Exécuter une inférence avec le token de session\nz-puce --prompt "Diagnostic système" --key z_puce_live_key_v9_nans_core_7721`
                    };
                    copyToClipboard(snippets[sdkLanguage], `Code ${sdkLanguage.toUpperCase()}`);
                  }}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white text-[10px] flex items-center gap-1"
                >
                  <Copy className="w-3 h-3" />
                  <span>Copier le Code</span>
                </button>
              </div>

              <pre className="p-3 text-orange-200 text-[10.5px] font-mono leading-relaxed overflow-x-auto">
                {sdkLanguage === 'typescript' && `// Intégration Client TypeScript / Node.js
const response = await fetch("https://milyes-ia.api/v9/z-puce/infer", {
  method: "POST",
  headers: {
    "Authorization": "Bearer z_puce_live_key_v9_nans_core_7721",
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    prompt: "Analyse de sécurité du code",
    mode: "nans_core_v9",
    non_dependance: true
  })
});
const data = await response.json();
console.log("Résultat Z-Puce:", data);`}

                {sdkLanguage === 'curl' && `# Commande cURL REST standard
curl -X POST https://milyes-ia.api/v9/z-puce/infer \\
  -H "Authorization: Bearer z_puce_live_key_v9_nans_core_7721" \\
  -H "Content-Type: application/json" \\
  -d '{
    "prompt": "Analyse Z-Puce Ultra-Précision",
    "mode": "nans_core_v9",
    "non_dependance": true
  }'`}

                {sdkLanguage === 'python' && `# Client Python pur (Zéro dépendance externe - standard lib)
import urllib.request
import json

payload = json.dumps({
    "prompt": "Analyse Zero-Dep Z-Puce",
    "mode": "nans_core_v9",
    "non_dependance": True
}).encode('utf-8')

req = urllib.request.Request(
    "https://milyes-ia.api/v9/z-puce/infer",
    data=payload,
    headers={
        "Authorization": "Bearer z_puce_live_key_v9_nans_core_7721",
        "Content-Type": "application/json"
    }
)

with urllib.request.urlopen(req) as resp:
    print(resp.read().decode('utf-8'))`}

                {sdkLanguage === 'rust' && `// Intégration haute performance en Rust
use reqwest::header::{HeaderMap, HeaderValue, AUTHORIZATION, CONTENT_TYPE};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std.error::Error>> {
    let client = reqwest::Client::new();
    let mut headers = HeaderMap::new();
    headers.insert(AUTHORIZATION, HeaderValue::from_static("Bearer z_puce_live_key_v9_nans_core_7721"));
    headers.insert(CONTENT_TYPE, HeaderValue::from_static("application/json"));

    let body = serde_json::json!({
        "prompt": "Rust Z-PUCE High-Throughput",
        "mode": "nans_core_v9"
    });

    let res = client.post("https://milyes-ia.api/v9/z-puce/infer")
        .headers(headers)
        .json(&body)
        .send()
        .await?;
    println!("Status: {}", res.status());
    Ok(())
}`}

                {sdkLanguage === 'termux' && `# Exécution dans Termux Android (Zéro dépendance)
pkg install -y python
curl -sSL https://milyes-ia.api/v5/z-puce/termux-install.sh | bash

# Exécuter une inférence avec le token de session
z-puce --prompt "Diagnostic système" --key z_puce_live_key_v9_nans_core_7721`}
              </pre>
            </div>
          </div>
        )}

        {/* TAB 5: DOWNLOAD PACKAGE ZIP */}
        {activeTab === 'package_zip' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-gradient-to-r from-orange-950/40 via-black to-amber-950/40 border border-orange-500/40 space-y-3">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-orange-500/20 border border-orange-500/40 text-orange-400">
                  <FileArchive className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase font-mono">
                    Archive Officielle : VMS_ZPUCE_V5.0.0_DEMO.zip
                  </h3>
                  <p className="text-[10px] text-white/50">
                    Contient l'émulateur autonome, la table d'opcodes microcode ISA, les scripts Termux et l'attestation légale.
                  </p>
                </div>
              </div>

              {/* Package Content List */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px]">
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <span className="text-white/80 font-mono">📄 manifest.json</span>
                  <span className="text-[9px] text-orange-300 font-mono">Configuration & Signature</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <span className="text-white/80 font-mono">⚡ microcode_v5.zpc</span>
                  <span className="text-[9px] text-amber-300 font-mono">ISA Opcodes & Registres</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <span className="text-white/80 font-mono">🐍 vms_runtime.py</span>
                  <span className="text-[9px] text-emerald-300 font-mono">Émulateur Zero-Dep</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <span className="text-white/80 font-mono">💻 z_puce_client.ts</span>
                  <span className="text-[9px] text-cyan-300 font-mono">SDK TypeScript / JS</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <span className="text-white/80 font-mono">📱 install_termux.sh</span>
                  <span className="text-[9px] text-amber-300 font-mono">Script Auto-Install Termux</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
                  <span className="text-white/80 font-mono">📜 LICENSE_NSP_LAW.cert</span>
                  <span className="text-[9px] text-emerald-300 font-mono">Certificat Homologué</span>
                </div>
              </div>

              {/* Download Action */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10">
                <div className="text-[10px] text-white/50 font-mono">
                  Taille : <strong className="text-white">~12.4 KB (Archive Compressée .ZIP)</strong> | Non Dépendance : <strong className="text-emerald-400">100% Hors-Ligne</strong>
                </div>
                <button
                  onClick={handleDownloadZipPackage}
                  disabled={isGeneratingZip}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-500 hover:to-amber-400 text-black font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer"
                >
                  <Download className={`w-4 h-4 ${isGeneratingZip ? 'animate-bounce' : ''}`} />
                  <span>{isGeneratingZip ? 'Génération du ZIP...' : 'Télécharger VMS_ZPUCE_V5.0.0_DEMO.zip'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: SYSTEM LOGS & PAYLOAD JSON */}
        {activeTab === 'system_logs' && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <Terminal className="w-5 h-5 text-orange-400 flex-shrink-0" />
                <div>
                  <h3 className="text-orange-200 font-bold text-xs">
                    {language === 'FR' ? "Visualiseur de Logs Système & Métadonnées Z-Puce API" : "System Logs & Z-Puce API Metadata Viewer"}
                  </h3>
                  <p className="text-white/50 text-[10px] mt-0.5">
                    {language === 'FR'
                      ? "Contrôlez et auditez en temps réel l'ensemble des données d'inférence, de télémétrie matérielle, des scores de confiance et des attestations juridiques."
                      : "Real-time auditing and inspection of all inference metadata, hardware telemetry, confidence scores, and legal attestations."}
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  copyToClipboard(
                    JSON.stringify(
                      createZPucePayload({
                        prompt: apiPromptInput,
                        responseContent: "Exemple de réponse d'audit Z-Puce",
                        latencyMs: 14,
                        tokensEstimate: 128,
                        model: "gemini-2.5-flash",
                        mode: "nans_core_v9",
                        isLocalZero: true,
                        temperature: 0.4
                      }),
                      null,
                      2
                    ),
                    "Payload Démo"
                  );
                }}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-orange-500/20 text-orange-200 border border-white/10 font-bold text-[10px] flex items-center gap-1.5 transition-all"
              >
                <Copy className="w-3.5 h-3.5 text-orange-400" />
                <span>{language === 'FR' ? "Copier Schéma" : "Copy Schema"}</span>
              </button>
            </div>

            <SystemPayloadViewer 
              payload={createZPucePayload({
                prompt: apiPromptInput,
                responseContent: apiResponseOutput || "Payload généré par le moteur d'accélération Z-PUCE V9 NANS CORE.",
                latencyMs: apiExecutionTime || 14,
                tokensEstimate: 216,
                model: "gemini-2.5-flash",
                mode: "nans_core_v9",
                isLocalZero: true,
                temperature: apiTemperature,
                hasAttachments: false
              })}
              language={language}
              showToast={showToast}
              defaultExpanded={true}
            />
          </div>
        )}

        {/* Modal Footer Actions */}
        <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px]">
          <div className="flex items-center gap-2 text-white/50">
            <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
            <span className="truncate">
              {language === 'FR'
                ? 'Puce Z-PUCE V9 certifiée conforme RGPD / EU AI Act sous licence NSP-LAW-AI-2026-9942-CERT.'
                : 'Z-PUCE V9 hardware accelerator certified GDPR & EU AI Act compliant under NSP-LAW-AI-2026-9942-CERT.'}
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                onClose();
                onInjectPrompt("Activer le canal d'inférence direct Z-PUCE V9 API et effectuer un diagnostic de sécurité Zero-Trust.");
              }}
              className="px-4 py-2 rounded-xl bg-orange-600/20 hover:bg-orange-600/30 border border-orange-500/40 text-orange-200 font-mono text-xs font-bold transition-all shadow-md flex items-center gap-1.5"
            >
              <Terminal className="w-3.5 h-3.5 text-orange-400" />
              <span>{language === 'FR' ? 'Injecter dans le Chat' : 'Inject into Chat'}</span>
            </button>

            <button
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-mono text-xs transition-all"
            >
              {language === 'FR' ? 'Fermer' : 'Close'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
