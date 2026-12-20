export type ThemePaletteId =
  | 'deep-space-orange'
  | 'neural-cyber-blue'
  | 'clinical-monochrome'
  | 'emerald-quantum'
  | 'violet-event';

export interface NansTheme {
  id: ThemePaletteId;
  name: { FR: string; EN: string };
  description: { FR: string; EN: string };
  badge: string;
  canvasColors: string[];
  particleRgb: string;
  particleGlowRgb: string;
  accentHex: string;
  accentTailwind: {
    text: string;
    bg: string;
    border: string;
    badgeBg: string;
    glow: string;
  };
}

export const NANS_THEMES: Record<ThemePaletteId, NansTheme> = {
  'deep-space-orange': {
    id: 'deep-space-orange',
    name: { FR: 'Espace Profond Orange', EN: 'Deep Space Orange' },
    description: { FR: 'Palette thermique classique NANS Core V9 avec lueur solaire orange.', EN: 'Classic NANS Core V9 thermal palette with solar orange glow.' },
    badge: 'V9 ORANGE',
    canvasColors: ['#f97316', '#fbbf24', '#ea580c', '#fdba74'],
    particleRgb: '249, 115, 22',
    particleGlowRgb: '234, 88, 12',
    accentHex: '#f97316',
    accentTailwind: {
      text: 'text-orange-400',
      bg: 'bg-orange-500/20',
      border: 'border-orange-500/50',
      badgeBg: 'bg-orange-500',
      glow: 'glow-primary'
    }
  },
  'neural-cyber-blue': {
    id: 'neural-cyber-blue',
    name: { FR: 'Cyber-Réseau Bleu', EN: 'Neural Cyber Blue' },
    description: { FR: 'Thème synaptique haute fréquence bleu néon et cyan sub-atomique.', EN: 'High-frequency synaptic theme with neon blue and cyan glow.' },
    badge: 'CYBER BLUE',
    canvasColors: ['#0ea5e9', '#38bdf8', '#0284c7', '#7dd3fc'],
    particleRgb: '14, 165, 233',
    particleGlowRgb: '2, 132, 199',
    accentHex: '#0ea5e9',
    accentTailwind: {
      text: 'text-sky-400',
      bg: 'bg-sky-500/20',
      border: 'border-sky-500/50',
      badgeBg: 'bg-sky-500',
      glow: 'shadow-[0_0_20px_rgba(14,165,233,0.4)]'
    }
  },
  'clinical-monochrome': {
    id: 'clinical-monochrome',
    name: { FR: 'Monochrome Clinique', EN: 'Clinical Monochrome' },
    description: { FR: 'Esthétique épurée haute précision à contraste argenté et blanc pur.', EN: 'Ultra-clean high-precision silver contrast aesthetic.' },
    badge: 'SILVER CORE',
    canvasColors: ['#f8fafc', '#cbd5e1', '#94a3b8', '#e2e8f0'],
    particleRgb: '226, 232, 240',
    particleGlowRgb: '148, 163, 184',
    accentHex: '#cbd5e1',
    accentTailwind: {
      text: 'text-slate-200',
      bg: 'bg-slate-300/20',
      border: 'border-slate-300/50',
      badgeBg: 'bg-slate-300',
      glow: 'shadow-[0_0_20px_rgba(203,213,225,0.3)]'
    }
  },
  'emerald-quantum': {
    id: 'emerald-quantum',
    name: { FR: 'Matrice Quantique Émeraude', EN: 'Emerald Quantum Matrix' },
    description: { FR: 'Flux de données quantiques vert émeraude et matrice cryptographique.', EN: 'Emerald green quantum data stream and cryptographic matrix.' },
    badge: 'QUANTUM MATRIX',
    canvasColors: ['#10b981', '#34d399', '#059669', '#6ee7b7'],
    particleRgb: '16, 185, 129',
    particleGlowRgb: '5, 150, 105',
    accentHex: '#10b981',
    accentTailwind: {
      text: 'text-emerald-400',
      bg: 'bg-emerald-500/20',
      border: 'border-emerald-500/50',
      badgeBg: 'bg-emerald-500',
      glow: 'shadow-[0_0_20px_rgba(16,185,129,0.4)]'
    }
  },
  'violet-event': {
    id: 'violet-event',
    name: { FR: 'Horizon Violet', EN: 'Violet Event Horizon' },
    description: { FR: 'Processeur nébuleux violet profond et lueur plasmique quantique.', EN: 'Deep violet nebular processor and plasma glow.' },
    badge: 'EVENT HORIZON',
    canvasColors: ['#a855f7', '#c084fc', '#9333ea', '#e9d5ff'],
    particleRgb: '168, 85, 247',
    particleGlowRgb: '147, 51, 234',
    accentHex: '#a855f7',
    accentTailwind: {
      text: 'text-purple-400',
      bg: 'bg-purple-500/20',
      border: 'border-purple-500/50',
      badgeBg: 'bg-purple-500',
      glow: 'shadow-[0_0_20px_rgba(168,85,247,0.4)]'
    }
  }
};
