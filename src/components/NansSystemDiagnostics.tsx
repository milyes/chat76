import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, Thermometer, HardDrive, Zap, Activity, ShieldCheck, 
  Maximize2, Minimize2, X, RefreshCw, Layers, Gauge, Wifi, Radio
} from 'lucide-react';

export interface NansSystemDiagnosticsProps {
  currentTokPerSec?: number;
  latencyMs?: number;
  isStreaming?: boolean;
  isOpen: boolean;
  onClose: () => void;
  language?: 'FR' | 'EN';
  className?: string;
}

export const NansSystemDiagnostics: React.FC<NansSystemDiagnosticsProps> = ({
  currentTokPerSec = 78,
  latencyMs = 38,
  isStreaming = false,
  isOpen,
  onClose,
  language = 'FR',
  className = ''
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  
  // Real-time fluctuating telemetry state
  const [cpuTemp, setCpuTemp] = useState(54.2);
  const [ramUsedGb, setRamUsedGb] = useState(6.42);
  const [ramTotalGb] = useState(32.0);
  const [vramUsedGb, setVramUsedGb] = useState(14.8);
  const [busClockGhz, setBusClockGhz] = useState(4.85);
  const [quantumCoherence, setQuantumCoherence] = useState(99.84);
  const [fanRpm, setFanRpm] = useState(2450);
  const [historySparkline, setHistorySparkline] = useState<number[]>([40, 52, 65, 58, 70, 84, 78, 88, 92, 85, 78, 80]);

  useEffect(() => {
    const interval = setInterval(() => {
      // Natural oscillating fluctuations based on streaming load
      const streamBoost = isStreaming ? 6 : 0;
      setCpuTemp((prev) => {
        const next = Math.max(48, Math.min(82, prev + (Math.random() * 1.6 - 0.7) + (isStreaming ? 0.3 : -0.2)));
        return Number(next.toFixed(1));
      });

      setRamUsedGb((prev) => {
        const next = Math.max(5.8, Math.min(11.4, prev + (Math.random() * 0.1 - 0.05)));
        return Number(next.toFixed(2));
      });

      setVramUsedGb((prev) => {
        const next = Math.max(12.0, Math.min(22.0, prev + (Math.random() * 0.2 - 0.1)));
        return Number(next.toFixed(1));
      });

      setBusClockGhz((prev) => {
        const next = Math.max(4.2, Math.min(5.1, 4.85 + (Math.random() * 0.2 - 0.1)));
        return Number(next.toFixed(2));
      });

      setQuantumCoherence((prev) => {
        const next = Math.max(99.4, Math.min(99.99, 99.85 + (Math.random() * 0.08 - 0.04)));
        return Number(next.toFixed(2));
      });

      setFanRpm((prev) => {
        const target = isStreaming ? 3100 : 2300;
        return Math.round(prev + (target - prev) * 0.1 + (Math.random() * 60 - 30));
      });

      setHistorySparkline((prev) => {
        const val = Math.round(currentTokPerSec + (Math.random() * 14 - 7) + streamBoost * 4);
        return [...prev.slice(1), Math.max(20, Math.min(160, val))];
      });
    }, 700);

    return () => clearInterval(interval);
  }, [isStreaming, currentTokPerSec]);

  if (!isOpen) return null;

  // Temperature color coding
  const tempColor = cpuTemp > 75 ? 'text-red-400' : cpuTemp > 65 ? 'text-amber-400' : 'text-emerald-400';
  const tempBg = cpuTemp > 75 ? 'bg-red-500/20 border-red-500/40' : cpuTemp > 65 ? 'bg-amber-500/20 border-amber-500/40' : 'bg-emerald-500/20 border-emerald-500/40';

  // SVG sparkline generator
  const maxSpark = Math.max(...historySparkline, 120);
  const minSpark = Math.min(...historySparkline, 20);
  const sparkPoints = historySparkline.map((val, idx) => {
    const x = (idx / (historySparkline.length - 1)) * 140;
    const y = 32 - ((val - minSpark) / (maxSpark - minSpark || 1)) * 26;
    return `${x},${y}`;
  }).join(' ');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -15, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -15, scale: 0.96 }}
        className={`fixed z-40 top-20 right-4 sm:right-8 w-[92vw] sm:w-[420px] rounded-2xl bg-gradient-to-b from-[#130703]/98 via-[#0b0402]/98 to-[#050201] border-2 border-orange-500/60 shadow-[0_0_50px_rgba(234,88,12,0.35)] backdrop-blur-2xl font-mono text-orange-200 overflow-hidden ${className}`}
      >
        {/* Cybernetic HUD Frame Reticles */}
        <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-orange-400" />
        <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-orange-400" />
        <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-orange-400" />
        <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-orange-400" />

        {/* Scanline Overlay */}
        <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(to_bottom,transparent_50%,rgba(0,0,0,0.35)_51%)] bg-[length:100%_4px] opacity-40 z-10" />

        {/* HUD Top Bar */}
        <div className="p-3 px-4 bg-orange-950/40 border-b border-orange-500/30 flex items-center justify-between select-none relative z-20">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-orange-500"></span>
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-orange-200 tracking-wider flex items-center gap-1.5 uppercase">
                <Gauge className="w-3.5 h-3.5 text-orange-400" />
                <span>{language === 'FR' ? 'DIAGNOSTICS SYSTÈME NANS' : 'NANS SYSTEM DIAGNOSTICS'}</span>
              </span>
              <span className="text-[9px] text-orange-400/70">Z-CORE V9 • HUD TELEMETRY</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setIsMinimized(!isMinimized)}
              className="p-1 rounded-lg hover:bg-white/10 text-orange-300/80 hover:text-white transition-colors"
              title={isMinimized ? "Agrandir" : "Réduire"}
            >
              {isMinimized ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-white/10 text-orange-300/80 hover:text-white transition-colors"
              title="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Diagnostics Body */}
        {!isMinimized && (
          <div className="p-4 space-y-3.5 text-xs relative z-20">
            {/* Primary Triad: CPU Temp, Memory Usage, Token Processing Speed */}
            <div className="grid grid-cols-3 gap-2.5">
              {/* 1. CPU TEMPERATURE */}
              <div className={`p-2.5 rounded-xl border flex flex-col justify-between ${tempBg}`}>
                <div className="flex items-center justify-between text-[10px] text-white/50 uppercase">
                  <span>CPU TEMP</span>
                  <Thermometer className={`w-3.5 h-3.5 ${tempColor}`} />
                </div>
                <div className="my-1">
                  <div className={`text-base font-bold ${tempColor}`}>
                    {cpuTemp}°C
                  </div>
                  <div className="text-[9px] text-white/50">
                    {cpuTemp > 75 ? 'THROTTLE' : 'NOMINAL'}
                  </div>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className={`h-full transition-all duration-500 ${cpuTemp > 75 ? 'bg-red-400' : cpuTemp > 65 ? 'bg-amber-400' : 'bg-emerald-400'}`} 
                    style={{ width: `${Math.min(100, (cpuTemp / 90) * 100)}%` }}
                  />
                </div>
              </div>

              {/* 2. MEMORY USAGE */}
              <div className="p-2.5 rounded-xl border border-cyan-500/30 bg-cyan-950/20 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[10px] text-white/50 uppercase">
                  <span>RAM/VRAM</span>
                  <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="my-1">
                  <div className="text-base font-bold text-cyan-300">
                    {ramUsedGb} <span className="text-[10px] text-white/40">/32G</span>
                  </div>
                  <div className="text-[9px] text-cyan-400/80">
                    {((ramUsedGb / ramTotalGb) * 100).toFixed(0)}% ALLOC
                  </div>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="h-full bg-cyan-400 transition-all duration-500" 
                    style={{ width: `${(ramUsedGb / ramTotalGb) * 100}%` }}
                  />
                </div>
              </div>

              {/* 3. TOKEN PROCESSING SPEED */}
              <div className="p-2.5 rounded-xl border border-orange-500/40 bg-orange-950/25 flex flex-col justify-between">
                <div className="flex items-center justify-between text-[10px] text-white/50 uppercase">
                  <span>SPEED</span>
                  <Zap className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                </div>
                <div className="my-1">
                  <div className="text-base font-bold text-amber-300">
                    {currentTokPerSec.toFixed(0)} <span className="text-[9px]">t/s</span>
                  </div>
                  <div className="text-[9px] text-amber-400/70">
                    {isStreaming ? 'STREAMING' : 'IDLE READY'}
                  </div>
                </div>
                <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-orange-500 to-amber-400 transition-all duration-500" 
                    style={{ width: `${Math.min(100, (currentTokPerSec / 120) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Real-time Oscilloscope Sparkline */}
            <div className="p-2.5 rounded-xl bg-black/60 border border-orange-500/30">
              <div className="flex items-center justify-between text-[10px] text-orange-300/80 mb-1">
                <span className="flex items-center gap-1">
                  <Activity className="w-3 h-3 text-orange-400 animate-pulse" />
                  <span>FLUX D'EXÉCUTION NEURALE (TOKENS/S DYNAMIQUE)</span>
                </span>
                <span className="text-cyan-300 font-mono">{latencyMs}ms ping</span>
              </div>
              <div className="h-9 w-full flex items-center justify-center">
                <svg viewBox="0 0 140 32" className="w-full h-full overflow-visible">
                  <polyline
                    fill="none"
                    stroke="#f97316"
                    strokeWidth="1.7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={sparkPoints}
                  />
                  {historySparkline.map((val, i) => {
                    const x = (i / (historySparkline.length - 1)) * 140;
                    const y = 32 - ((val - minSpark) / (maxSpark - minSpark || 1)) * 26;
                    return (
                      <circle
                        key={i}
                        cx={x}
                        cy={y}
                        r={i === historySparkline.length - 1 ? 2.5 : 1}
                        fill={i === historySparkline.length - 1 ? '#38bdf8' : '#fb923c'}
                      />
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* System Breakdown Row */}
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              <div className="p-2 rounded-lg bg-white/5 border border-white/5 space-y-1">
                <div className="text-white/40 uppercase">CRYOGENIC HEATSINK</div>
                <div className="flex justify-between font-bold text-orange-200">
                  <span>Fan: {fanRpm} RPM</span>
                  <span className="text-emerald-400">ACTIVE</span>
                </div>
                <div className="text-[9px] text-white/30">Bus: {busClockGhz} GHz</div>
              </div>

              <div className="p-2 rounded-lg bg-white/5 border border-white/5 space-y-1">
                <div className="text-white/40 uppercase">COHÉRENCE QUANTIQUE</div>
                <div className="flex justify-between font-bold text-cyan-300">
                  <span>{quantumCoherence}%</span>
                  <span className="text-emerald-400">LOCK</span>
                </div>
                <div className="text-[9px] text-white/30">VRAM: {vramUsedGb} GB alloc</div>
              </div>
            </div>

            {/* Footer Status */}
            <div className="pt-1 flex items-center justify-between text-[9px] text-white/40 border-t border-white/10">
              <span className="flex items-center gap-1 text-emerald-400">
                <ShieldCheck className="w-3 h-3" />
                <span>NANS V9 SECURE PROTOCOL</span>
              </span>
              <span>SHA-256: 0x9AFE...8C1B</span>
            </div>
          </div>
        )}

        {/* Minimized Quick Pill Bar */}
        {isMinimized && (
          <div className="p-2 px-3 flex items-center justify-between text-xs text-orange-300 font-mono">
            <div className="flex items-center gap-3">
              <span className={`font-bold ${tempColor}`}>{cpuTemp}°C</span>
              <span className="text-cyan-300">{ramUsedGb}G RAM</span>
              <span className="text-amber-300 font-bold">{currentTokPerSec.toFixed(0)} tok/s</span>
            </div>
            <button 
              onClick={() => setIsMinimized(false)}
              className="text-[10px] text-orange-400 underline ml-2"
            >
              Détails
            </button>
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
};
